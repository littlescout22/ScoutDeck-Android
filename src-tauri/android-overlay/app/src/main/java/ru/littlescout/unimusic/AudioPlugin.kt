package ru.littlescout.unimusic

import android.app.Activity
import android.app.Dialog
import android.content.ComponentName
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.view.Gravity
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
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
class AuthWebArgs {
    lateinit var mode: String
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

    private fun ensureServiceRunning(onReady: (AudioService) -> Unit) {
        val existing = AudioBridge.service
        if (existing != null) {
            AudioBridge.mainHandler.post { onReady(existing) }
            return
        }

        val intent = Intent(activity, AudioService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            activity.startForegroundService(intent)
        } else {
            activity.startService(intent)
        }

        if (!controllerStarted) {
            controllerStarted = true
            val token = SessionToken(activity, ComponentName(activity, AudioService::class.java))
            val future = MediaController.Builder(activity, token).buildAsync()
            future.addListener({ /* keeps MediaSessionService bound */ }, MoreExecutors.directExecutor())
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
        ensureServiceRunning { svc ->
            svc.loadTrack(args.url, args.proxy, args.userAgent)
        }
        invoke.resolve()
    }

    @Command
    fun setPause(invoke: Invoke) {
        val args = invoke.parseArgs(PauseArgs::class.java)
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post { svc.setPaused(args.paused) }
        }
        invoke.resolve()
    }

    @Command
    fun seek(invoke: Invoke) {
        val args = invoke.parseArgs(SeekArgs::class.java)
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post { svc.seekTo(args.position) }
        }
        invoke.resolve()
    }

    @Command
    fun setVolume(invoke: Invoke) {
        val args = invoke.parseArgs(VolumeArgs::class.java)
        AudioBridge.service?.let { svc ->
            AudioBridge.mainHandler.post { svc.setVolumeLevel(args.volume) }
        }
        invoke.resolve()
    }

    @Command
    fun setEq(invoke: Invoke) {
        val args = invoke.parseArgs(EqArgs::class.java)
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
            AudioBridge.mainHandler.post { svc.stopPlayback() }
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
        invoke.resolve(res)
    }

    @Command
    fun openUrl(invoke: Invoke) {
        val args = invoke.parseArgs(OpenUrlArgs::class.java)
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(args.url)).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        activity.startActivity(intent)
        invoke.resolve()
    }

    @Command
    fun startAuthWebView(invoke: Invoke) {
        val args = invoke.parseArgs(AuthWebArgs::class.java)
        val mode = args.mode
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
                useWideViewPort = true
                loadWithOverviewMode = true
                // Omit "; wv" so Google Sign-In does not reject with disallowed_useragent
                userAgentString = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
            }

            fun tryExtractVkToken(url: String?): Boolean {
                if (url == null) return false
                val idx = url.indexOf("access_token=")
                if (idx == -1) return false
                val after = url.substring(idx + "access_token=".length)
                val tok = after.split('&', '#', ' ').firstOrNull()?.trim() ?: ""
                if (tok.isNotEmpty()) {
                    AuthState.token = tok
                    AuthState.authType = "vk"
                    AuthState.inProgress = false
                    dialog.dismiss()
                    return true
                }
                return false
            }

            fun tryExtractYtCookie(url: String?): Boolean {
                if (url == null) return false
                if (!url.startsWith("https://music.youtube.com")) return false
                cm.flush()
                val cookieStr = cm.getCookie("https://music.youtube.com") ?: return false
                val parts = cookieStr.split(';')
                var sapisid: String? = null
                for (p in parts) {
                    val kv = p.trim().split('=', limit = 2)
                    if (kv.size == 2) {
                        val k = kv[0].trim()
                        val v = kv[1].trim()
                        if ((k == "SAPISID" || k == "__Secure-3PAPISID" || k == "__Secure-1PAPISID") && v.isNotEmpty()) {
                            sapisid = v
                            break
                        }
                    }
                }
                if (sapisid != null) {
                    AuthState.cookie = cookieStr
                    AuthState.sapisid = sapisid
                    AuthState.authType = "yt"
                    AuthState.inProgress = false
                    dialog.dismiss()
                    return true
                }
                return false
            }

            webView.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val u = request?.url?.toString()
                    if (mode == "vk" && tryExtractVkToken(u)) {
                        return true
                    }
                    return false
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (mode == "vk") {
                        tryExtractVkToken(url)
                    } else if (mode == "yt") {
                        tryExtractYtCookie(url)
                    }
                }
            }

            dialog.setOnCancelListener {
                if (AuthState.inProgress) {
                    AuthState.error = "Вход отменён"
                    AuthState.inProgress = false
                }
            }

            dialog.setOnDismissListener {
                webView.destroy()
                if (AuthState.activeDialog === dialog) {
                    AuthState.activeDialog = null
                }
            }

            root.addView(header)
            root.addView(webView)
            dialog.setContentView(root)
            dialog.show()

            val startUrl = if (mode == "vk") {
                "https://oauth.vk.com/authorize?client_id=6121396&scope=audio,offline&redirect_uri=https://oauth.vk.com/blank.html&display=mobile&response_type=token"
            } else {
                "https://accounts.google.com/ServiceLogin?continue=https://music.youtube.com/"
            }
            webView.loadUrl(startUrl)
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
