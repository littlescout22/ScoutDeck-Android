package ru.littlescout.unimusic

import android.app.Activity
import android.app.Dialog
import android.content.ComponentName
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import androidx.webkit.ProxyConfig
import androidx.webkit.ProxyController
import androidx.webkit.WebViewFeature
import java.util.concurrent.Executor
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import com.google.common.util.concurrent.MoreExecutors

@InvokeArg
class LoadArgs {
    lateinit var url: String
    var proxy: String? = null
    var userAgent: String? = null
}

@InvokeArg
class PauseArgs {
    var paused: Boolean = false
}

@InvokeArg
class SeekArgs {
    var position: Double = 0.0
}

@InvokeArg
class VolumeArgs {
    var volume: Double = 85.0
}

@InvokeArg
class EqArgs {
    var bands: List<Double> = emptyList()
    var normalize: Boolean = false
}

@InvokeArg
class MetadataArgs {
    var title: String = ""
    var artist: String = ""
    var coverUrl: String? = null
}

@InvokeArg
class OpenUrlArgs {
    lateinit var url: String
}

@InvokeArg
class InstallApkArgs {
    lateinit var path: String
}

@InvokeArg
class AuthWebArgs {
    lateinit var mode: String
    var proxyPort: Int = 0
}

@InvokeArg
class ResolveYtArgs {
    lateinit var videoId: String
}

private object YtResolveState {
    @Volatile var inProgress: Boolean = false
    @Volatile var generation: Int = 0
    @Volatile var streamUrl: String? = null
    @Volatile var userAgent: String? = null
    @Volatile var error: String? = null
    @Volatile var activeWebView: WebView? = null

    fun reset(): Int {
        generation += 1
        inProgress = true
        streamUrl = null
        userAgent = null
        error = null
        return generation
    }
}

private object AuthState {
    @Volatile var inProgress: Boolean = false
    @Volatile var authType: String? = null
    @Volatile var token: String? = null
    @Volatile var cookie: String? = null
    @Volatile var sapisid: String? = null
    @Volatile var error: String? = null
    @Volatile var activeDialog: Dialog? = null

    fun reset(mode: String) {
        inProgress = true
        authType = mode
        token = null
        cookie = null
        sapisid = null
        error = null
    }
}

@TauriPlugin
class AudioPlugin(private val activity: Activity) : Plugin(activity) {
    private var controllerStarted = false
    private var controllerFuture: com.google.common.util.concurrent.ListenableFuture<MediaController>? = null
    private var ytResolveTimeoutRunnable: Runnable? = null
    private var proxyOverrideGen = 0

    private fun ensureServiceRunning(onReady: (AudioService) -> Unit) {
        val existing = AudioBridge.service
        if (existing != null) {
            AudioBridge.mainHandler.post { onReady(existing) }
            return
        }

        val intent = Intent(activity, AudioService::class.java)
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                activity.startForegroundService(intent)
            } else {
                activity.startService(intent)
            }
        }.onFailure { err ->
            android.util.Log.w("ScoutDeckAudio", "startForegroundService failed: ${err.message}")
            runCatching { activity.startService(intent) }
        }

        if (!controllerStarted) {
            controllerStarted = true
            val token = SessionToken(activity, ComponentName(activity, AudioService::class.java))
            controllerFuture = MediaController.Builder(activity, token).buildAsync().also { future ->
                future.addListener({ /* keeps MediaSessionService bound */ }, MoreExecutors.directExecutor())
            }
        }

        fun waitAndRun(tries: Int) {
            val svc = AudioBridge.service
            if (svc != null) {
                onReady(svc)
            } else if (tries > 0) {
                AudioBridge.mainHandler.postDelayed({ waitAndRun(tries - 1) }, 50L)
            }
        }
        AudioBridge.mainHandler.postDelayed({ waitAndRun(40) }, 50L)
    }

    @Command
    fun load(invoke: Invoke) {
        val args = invoke.parseArgs(LoadArgs::class.java)
        if (args.url.startsWith("webview-yt://")) {
            val vid = args.url.removePrefix("webview-yt://").trim()
            ensureServiceRunning { svc ->
                svc.startYtWebViewPlayer(vid)
            }
        } else {
            ensureServiceRunning { svc ->
                svc.loadTrack(args.url, args.proxy, args.userAgent)
            }
        }
        invoke.resolve()
    }

    @Command
    fun setPause(invoke: Invoke) {
        val args = invoke.parseArgs(PauseArgs::class.java)
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post {
                if (AudioBridge.externalWebViewMode) {
                    svc.setWebViewPaused(args.paused)
                } else {
                    svc.setPaused(args.paused)
                }
            }
        }
        invoke.resolve()
    }

    @Command
    fun seek(invoke: Invoke) {
        val args = invoke.parseArgs(SeekArgs::class.java)
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post {
                if (AudioBridge.externalWebViewMode) {
                    svc.seekWebView(args.position)
                } else {
                    svc.seekTo(args.position)
                }
            }
        }
        invoke.resolve()
    }

    @Command
    fun setVolume(invoke: Invoke) {
        val args = invoke.parseArgs(VolumeArgs::class.java)
        val v = (args.volume / 100.0).toFloat().coerceIn(0f, 1f)
        AudioBridge.currentVolume = v
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post {
                if (AudioBridge.externalWebViewMode) {
                    svc.setWebViewVolume(v)
                } else {
                    svc.setVolumeLevel(args.volume)
                }
            }
        }
        invoke.resolve()
    }

    @Command
    fun setEq(invoke: Invoke) {
        val args = invoke.parseArgs(EqArgs::class.java)
        AudioBridge.eqBands = args.bands
        AudioBridge.eqNormalize = args.normalize
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post { svc.applyEq(args.bands, args.normalize) }
        }
        invoke.resolve()
    }

    @Command
    fun setMetadata(invoke: Invoke) {
        val args = invoke.parseArgs(MetadataArgs::class.java)
        AudioBridge.currentTitle = args.title
        AudioBridge.currentArtist = args.artist
        AudioBridge.currentCoverUrl = args.coverUrl
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post { svc.updateMetadata(args.title, args.artist, args.coverUrl) }
        }
        invoke.resolve()
    }

    @Command
    fun stop(invoke: Invoke) {
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post {
                svc.stopYtWebViewPlayer()
                svc.stopPlayback()
            }
        }
        invoke.resolve()
    }

    @Command
    fun getState(invoke: Invoke) {
        val res = JSObject()
        res.put("position", AudioBridge.positionSec)
        res.put("duration", AudioBridge.durationSec)
        res.put("paused", AudioBridge.isPaused)
        res.put("buffering", AudioBridge.isBuffering)
        res.put("ended", AudioBridge.isEnded)
        val act = AudioBridge.consumeAction()
        if (act != null) {
            res.put("pendingAction", act)
        }
        val err = AudioBridge.consumeError()
        if (err != null) {
            res.put("error", err)
        }
        invoke.resolve(res)
    }

    @Command
    fun openUrl(invoke: Invoke) {
        val args = invoke.parseArgs(OpenUrlArgs::class.java)
        runCatching {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(args.url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
        }.onSuccess {
            invoke.resolve()
        }.onFailure { err ->
            invoke.reject("Не удалось открыть ссылку: ${err.message}")
        }
    }

    @Command
    fun installApk(invoke: Invoke) {
        val args = invoke.parseArgs(InstallApkArgs::class.java)
        val file = java.io.File(args.path)
        if (!file.exists() || file.length() < 4096L) {
            invoke.reject("Файл APK не найден или повреждён")
            return
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !activity.packageManager.canRequestPackageInstalls()) {
            runCatching {
                val permIntent = Intent(
                    android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:${activity.packageName}")
                ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
                activity.startActivity(permIntent)
            }
            invoke.reject("Разрешите установку из неизвестных источников и нажмите «Обновить» ещё раз")
            return
        }
        runCatching {
            val apkUri = androidx.core.content.FileProvider.getUriForFile(
                activity,
                "${activity.packageName}.fileprovider",
                file
            )
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(apkUri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
        }.onSuccess {
            invoke.resolve()
        }.onFailure { err ->
            invoke.reject("Не удалось запустить установщик APK: ${err.message}")
        }
    }

    @Command
    fun startYtStreamResolve(invoke: Invoke) {
        val args = invoke.parseArgs(ResolveYtArgs::class.java)
        val videoId = args.videoId.trim()
        if (videoId.isEmpty()) {
            invoke.reject("empty videoId")
            return
        }
        val gen = YtResolveState.reset()
        val ua = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"

        activity.runOnUiThread {
            fun cleanupWebView(wv: WebView?) {
                if (wv == null) return
                try {
                    wv.stopLoading()
                    wv.loadUrl("about:blank")
                    (wv.parent as? ViewGroup)?.removeView(wv)
                    wv.destroy()
                } catch (_: Exception) {}
                if (YtResolveState.activeWebView === wv) {
                    YtResolveState.activeWebView = null
                }
            }

            cleanupWebView(YtResolveState.activeWebView)

            val wv = WebView(activity).apply {
                alpha = 0f
                layoutParams = ViewGroup.LayoutParams(1, 1)
            }
            YtResolveState.activeWebView = wv

            val cm = CookieManager.getInstance()
            cm.setAcceptCookie(true)
            cm.setAcceptThirdPartyCookies(wv, true)

            wv.settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                mediaPlaybackRequiresUserGesture = false
                userAgentString = ua
            }

            wv.webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): android.webkit.WebResourceResponse? {
                    val u = request?.url?.toString() ?: return null
                    if (
                        YtResolveState.generation == gen &&
                        YtResolveState.inProgress &&
                        u.contains("googlevideo.com/videoplayback") &&
                        (u.contains("mime=audio") || u.contains("itag=140") || u.contains("itag=251") || u.contains("itag=250") || u.contains("itag=249") || u.contains("itag=139"))
                    ) {
                        android.util.Log.i("ScoutDeckYT", "Intercepted [${request.method}] $u")
                        val isUmpOrPost = request.method.equals("POST", ignoreCase = true) || u.contains("ump=1")
                        if (isUmpOrPost) {
                            YtResolveState.streamUrl = "webview-yt://$videoId"
                            YtResolveState.userAgent = ua
                            YtResolveState.inProgress = false
                            AudioBridge.mainHandler.post { cleanupWebView(wv) }
                        } else {
                            val cleaned = u
                                .replace(Regex("([?&])range=[^&]*&?"), "$1")
                                .replace(Regex("([?&])rn=[^&]*&?"), "$1")
                                .replace(Regex("([?&])rbuf=[^&]*&?"), "$1")
                                .replace("?&", "?")
                                .trimEnd('&', '?')
                            YtResolveState.streamUrl = cleaned
                            YtResolveState.userAgent = ua
                            YtResolveState.inProgress = false
                            AudioBridge.mainHandler.post { cleanupWebView(wv) }
                        }
                    }
                    return null
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (YtResolveState.generation != gen || !YtResolveState.inProgress) return
                    val js = "(function(){try{var m=function(){document.querySelectorAll('video,audio').forEach(function(v){v.muted=true;v.volume=0;if(v.paused)v.play().catch(function(){});});};m();setTimeout(m,700);setTimeout(m,1600);var b=document.querySelector('#play-pause-button,.ytmusic-player-bar tp-yt-paper-icon-button,button.ytp-large-play-button');if(b)b.click();}catch(e){}})();"
                    view?.evaluateJavascript(js, null)
                }
            }

            val root = activity.window?.decorView as? ViewGroup
            root?.addView(wv)
            wv.loadUrl("https://music.youtube.com/watch?v=$videoId")

            ytResolveTimeoutRunnable?.let { AudioBridge.mainHandler.removeCallbacks(it) }
            val timeoutRunnable = Runnable {
                if (YtResolveState.generation == gen && YtResolveState.inProgress) {
                    YtResolveState.error = "WebView stream timeout"
                    YtResolveState.inProgress = false
                    cleanupWebView(wv)
                }
            }
            ytResolveTimeoutRunnable = timeoutRunnable
            AudioBridge.mainHandler.postDelayed(timeoutRunnable, 14000)
        }
        invoke.resolve()
    }

    @Command
    fun pollYtStreamResolve(invoke: Invoke) {
        val res = JSObject()
        res.put("inProgress", YtResolveState.inProgress)
        res.put("url", YtResolveState.streamUrl ?: "")
        res.put("userAgent", YtResolveState.userAgent ?: "")
        res.put("error", YtResolveState.error ?: "")
        invoke.resolve(res)
    }

    @Command
    fun startAuthWebView(invoke: Invoke) {
        val args = invoke.parseArgs(AuthWebArgs::class.java)
        val mode = args.mode
        val proxyPort = args.proxyPort
        AuthState.reset(mode)

        activity.runOnUiThread {
            try {
                AuthState.activeDialog?.dismiss()
            } catch (_: Exception) {}

            val dialog = Dialog(activity, android.R.style.Theme_Black_NoTitleBar_Fullscreen)
            AuthState.activeDialog = dialog

            val root = LinearLayout(activity).apply {
                orientation = LinearLayout.VERTICAL
                setBackgroundColor(Color.parseColor("#0B0D13"))
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }

            val header = LinearLayout(activity).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setBackgroundColor(Color.parseColor("#121520"))
                setPadding(36, 48, 24, 24)
            }

            val titleView = TextView(activity).apply {
                text = if (mode == "vk") "Вход в VK Музыку" else "Вход в YouTube Music"
                setTextColor(Color.WHITE)
                textSize = 16f
                layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
            }

            val closeBtn = Button(activity).apply {
                text = "Закрыть"
                setTextColor(Color.WHITE)
                setBackgroundColor(Color.parseColor("#2A2F42"))
                setOnClickListener {
                    if (AuthState.inProgress) {
                        AuthState.error = "Вход отменён пользователем"
                        AuthState.inProgress = false
                    }
                    dialog.dismiss()
                }
            }

            header.addView(titleView)
            header.addView(closeBtn)

            val statusView = TextView(activity).apply {
                setBackgroundColor(Color.parseColor("#1B1F2E"))
                setTextColor(Color.parseColor("#FBBF24"))
                textSize = 12f
                setPadding(36, 16, 36, 16)
                visibility = View.GONE
            }

            val webView = WebView(activity).apply {
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    0,
                    1f
                )
            }

            val cm = CookieManager.getInstance()
            cm.setAcceptCookie(true)
            cm.setAcceptThirdPartyCookies(webView, true)

            webView.settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                javaScriptCanOpenWindowsAutomatically = true
                setSupportMultipleWindows(false)
                useWideViewPort = true
                loadWithOverviewMode = true
                // Omit "; wv" so Google Sign-In does not reject with disallowed_useragent
                userAgentString = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
            }

            val uiExecutor = Executor { cmd -> AudioBridge.mainHandler.post(cmd) }
            var proxyApplied = false
            var closed = false
            val pollHandler = Handler(Looper.getMainLooper())
            var vkSidSeenTicks = 0
            var currentPageUrl: String? = null

            fun tryExtractVkCookie(): Boolean {
                if (closed || !AuthState.inProgress) return false
                cm.flush()
                // Older vk.com first so fresh vk.ru cookies always take precedence
                val vkUrls = arrayOf(
                    "https://login.vk.com",
                    "https://vk.com",
                    "https://id.vk.ru",
                    "https://login.vk.ru",
                    "https://m.vk.ru",
                    "https://vk.ru"
                )
                val map = LinkedHashMap<String, String>()
                for (u in vkUrls) {
                    val raw = cm.getCookie(u) ?: continue
                    for (part in raw.split(';')) {
                        val kv = part.trim().split('=', limit = 2)
                        if (kv.size == 2) {
                            val k = kv[0].trim()
                            val v = kv[1].trim()
                            if (k.isNotEmpty() && v.isNotEmpty()) {
                                map[k] = v
                            }
                        }
                    }
                }
                if (map.containsKey("remixsid") || map.containsKey("remixnsid")) {
                    vkSidSeenTicks += 1
                    val cur = currentPageUrl ?: ""
                    val stillOnAuthRedirect = cur.startsWith("https://id.vk.ru") || cur.startsWith("https://login.vk.ru")
                    if (stillOnAuthRedirect && vkSidSeenTicks < 3) {
                        return false
                    }
                    val cookieStr = map.entries.joinToString("; ") { "${it.key}=${it.value}" }
                    AuthState.cookie = cookieStr
                    AuthState.authType = "vk"
                    AuthState.inProgress = false
                    closed = true
                    dialog.dismiss()
                    return true
                }
                return false
            }

            fun tryExtractYtCookie(url: String?): Boolean {
                if (closed || !AuthState.inProgress) return false
                val targetUrl = url ?: currentPageUrl ?: ""
                if (!targetUrl.startsWith("https://music.youtube.com") && cm.getCookie("https://music.youtube.com") == null) {
                    return false
                }
                cm.flush()
                val raw = cm.getCookie("https://music.youtube.com") ?: return false
                val map = LinkedHashMap<String, String>()
                var sapisid: String? = null
                for (part in raw.split(';')) {
                    val kv = part.trim().split('=', limit = 2)
                    if (kv.size == 2) {
                        val k = kv[0].trim()
                        val v = kv[1].trim()
                        if (k.isNotEmpty() && v.isNotEmpty()) {
                            map[k] = v
                            if (k == "SAPISID" || k == "__Secure-3PAPISID" || k == "__Secure-1PAPISID") {
                                if (sapisid == null || k == "SAPISID") {
                                    sapisid = v
                                }
                            }
                        }
                    }
                }
                if (sapisid != null && targetUrl.startsWith("https://music.youtube.com")) {
                    val cookieStr = map.entries.joinToString("; ") { "${it.key}=${it.value}" }
                    AuthState.cookie = cookieStr
                    AuthState.sapisid = sapisid
                    AuthState.authType = "yt"
                    AuthState.inProgress = false
                    closed = true
                    dialog.dismiss()
                    return true
                }
                return false
            }

            val pollRunnable = object : Runnable {
                override fun run() {
                    if (closed || !AuthState.inProgress) return
                    val done = if (mode == "vk") {
                        tryExtractVkCookie()
                    } else {
                        tryExtractYtCookie(currentPageUrl)
                    }
                    if (!done && !closed && AuthState.inProgress) {
                        pollHandler.postDelayed(this, 800)
                    }
                }
            }

            webView.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val u = request?.url?.toString() ?: return false
                    if (u.startsWith("intent://")) {
                        try {
                            val intent = Intent.parseUri(u, Intent.URI_INTENT_SCHEME).apply {
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            }
                            try {
                                activity.startActivity(intent)
                                return true
                            } catch (_: Exception) {
                                val fallback = intent.getStringExtra("browser_fallback_url")
                                if (!fallback.isNullOrBlank()) {
                                    view?.loadUrl(fallback)
                                } else {
                                    statusView.text = "Клиент VK не найден. Войдите по номеру телефона или паролю."
                                    statusView.visibility = View.VISIBLE
                                }
                                return true
                            }
                        } catch (_: Exception) {
                            return true
                        }
                    }
                    if (!u.startsWith("http://") && !u.startsWith("https://")) {
                        try {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(u)).apply {
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            }
                            activity.startActivity(intent)
                        } catch (_: Exception) {
                            statusView.text = "Не удалось открыть клиент VK. Войдите по номеру телефона или паролю."
                            statusView.visibility = View.VISIBLE
                        }
                        return true
                    }
                    currentPageUrl = u
                    return false
                }

                override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                    super.onPageStarted(view, url, favicon)
                    currentPageUrl = url
                    statusView.visibility = View.GONE
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    currentPageUrl = url
                    if (mode == "vk") {
                        tryExtractVkCookie()
                    } else if (mode == "yt") {
                        tryExtractYtCookie(url)
                    }
                }

                override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                    super.onReceivedError(view, request, error)
                    if (request?.isForMainFrame == true) {
                        val desc = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) error?.description?.toString() ?: "" else ""
                        val code = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) error?.errorCode ?: 0 else 0
                        statusView.text = "Сеть: $desc ($code). Если вход не открывается — включите VPN или вставьте cookie вручную."
                        statusView.visibility = View.VISIBLE
                    }
                }
            }

            dialog.setOnCancelListener {
                closed = true
                pollHandler.removeCallbacks(pollRunnable)
                if (AuthState.inProgress) {
                    AuthState.error = "Вход отменён"
                    AuthState.inProgress = false
                }
            }

            val myProxyGen = ++proxyOverrideGen

            dialog.setOnDismissListener {
                closed = true
                pollHandler.removeCallbacks(pollRunnable)
                if (proxyApplied && myProxyGen == proxyOverrideGen && WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
                    try {
                        ProxyController.getInstance().clearProxyOverride(uiExecutor) {}
                    } catch (_: Exception) {}
                }
                webView.destroy()
                if (AuthState.activeDialog === dialog) {
                    AuthState.activeDialog = null
                }
            }

            root.addView(header)
            root.addView(statusView)
            root.addView(webView)
            dialog.setContentView(root)
            dialog.show()

            val startUrl = if (mode == "vk") {
                "https://vk.ru/"
            } else {
                "https://accounts.google.com/ServiceLogin?continue=https://music.youtube.com/"
            }

            if (mode == "yt" && proxyPort > 0 && WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
                try {
                    val proxyConfig = ProxyConfig.Builder()
                        .addProxyRule("127.0.0.1:$proxyPort")
                        .addBypassRule("localhost")
                        .addBypassRule("127.0.0.1")
                        .addBypassRule("*.localhost")
                        .addBypassRule("<-loopback>")
                        .build()
                    proxyApplied = true
                    ProxyController.getInstance().setProxyOverride(proxyConfig, uiExecutor) {
                        if (!closed) {
                            webView.loadUrl(startUrl)
                        }
                    }
                } catch (_: Exception) {
                    proxyApplied = false
                    webView.loadUrl(startUrl)
                }
            } else {
                webView.loadUrl(startUrl)
            }

            pollHandler.postDelayed(pollRunnable, 1000)
        }

        invoke.resolve()
    }

    @Command
    fun pollAuthResult(invoke: Invoke) {
        val res = JSObject()
        res.put("inProgress", AuthState.inProgress)
        if (!AuthState.inProgress) {
            AuthState.authType?.let { res.put("type", it) }
            AuthState.token?.let { res.put("token", it) }
            AuthState.cookie?.let { res.put("cookie", it) }
            AuthState.sapisid?.let { res.put("sapisid", it) }
            AuthState.error?.let { res.put("error", it) }
            AuthState.token = null
            AuthState.cookie = null
            AuthState.sapisid = null
            AuthState.error = null
        }
        invoke.resolve(res)
    }
}
