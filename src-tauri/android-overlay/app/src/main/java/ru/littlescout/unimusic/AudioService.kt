package ru.littlescout.unimusic

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.audiofx.Equalizer
import android.media.audiofx.LoudnessEnhancer
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.webkit.CookieManager
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.annotation.OptIn
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.datasource.okhttp.OkHttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import androidx.media3.session.MediaStyleNotificationHelper
import okhttp3.OkHttpClient
import org.json.JSONArray
import java.net.InetSocketAddress
import java.net.Proxy
import java.net.URI
import java.util.concurrent.CopyOnWriteArraySet
import java.util.concurrent.TimeUnit
import kotlin.math.roundToInt

object AudioBridge {
    val mainHandler = Handler(Looper.getMainLooper())

    @Volatile var service: AudioService? = null
    @Volatile var positionSec: Double = 0.0
    @Volatile var durationSec: Double = 0.0
    @Volatile var isPaused: Boolean = true
    @Volatile var isBuffering: Boolean = false
    @Volatile var isEnded: Boolean = false
    @Volatile var pendingAction: String? = null
    @Volatile var lastError: String? = null
    @Volatile var externalWebViewMode: Boolean = false

    @Volatile var currentTitle: String = "ScoutDeck"
    @Volatile var currentArtist: String = ""
    @Volatile var currentCoverUrl: String? = null
    @Volatile var currentVolume: Float = 0.85f
    @Volatile var eqBands: List<Double> = emptyList()
    @Volatile var eqNormalize: Boolean = false

    fun consumeAction(): String? {
        val act = pendingAction
        pendingAction = null
        return act
    }

    fun consumeError(): String? {
        val err = lastError
        lastError = null
        return err
    }
}

class AudioService : MediaSessionService() {
    companion object {
        private const val CHANNEL_ID = "scoutdeck_playback"
        private const val NOTIFICATION_ID = 1042
        private const val ACTION_PLAY_PAUSE = "ru.littlescout.unimusic.ACTION_PLAY_PAUSE"
        private const val ACTION_NEXT = "ru.littlescout.unimusic.ACTION_NEXT"
        private const val ACTION_PREV = "ru.littlescout.unimusic.ACTION_PREV"
    }

    private var player: ExoPlayer? = null
    private var mediaSession: MediaSession? = null
    private var equalizer: Equalizer? = null
    private var loudness: LoudnessEnhancer? = null
    private var currentAudioSessionId: Int = C.AUDIO_SESSION_ID_UNSET
    private var wakeLock: PowerManager.WakeLock? = null
    private val pollHandler = Handler(Looper.getMainLooper())
    private val sessionListeners = CopyOnWriteArraySet<Player.Listener>()

    // Background-safe WebView owned by the Service (not attached to Activity decorView)
    private var ytPlayerWebView: WebView? = null
    private var ytPlayerGen: Int = 0
    private var ytPlayerPausedDesired: Boolean = false
    private var ytPollScheduled: Boolean = false
    private var lastExternalState: Int = Player.STATE_IDLE
    private var lastExternalPlaying: Boolean = false
    private var lastExternalDurMs: Long = 0L

    private val pollRunnable = object : Runnable {
        override fun run() {
            if (!AudioBridge.externalWebViewMode) {
                player?.let { p ->
                    AudioBridge.positionSec = (p.currentPosition.coerceAtLeast(0L)) / 1000.0
                    val dur = p.duration
                    if (dur != C.TIME_UNSET && dur > 0) {
                        AudioBridge.durationSec = dur / 1000.0
                    }
                    AudioBridge.isPaused = !p.playWhenReady || p.playbackState == Player.STATE_ENDED || p.playbackState == Player.STATE_IDLE
                    AudioBridge.isBuffering = p.playbackState == Player.STATE_BUFFERING
                    AudioBridge.isEnded = p.playbackState == Player.STATE_ENDED
                }
            }
            pollHandler.postDelayed(this, 300L)
        }
    }

    private val ytPollRunnable = object : Runnable {
        override fun run() {
            if (!AudioBridge.externalWebViewMode || ytPlayerWebView == null) {
                ytPollScheduled = false
                return
            }
            val wv = ytPlayerWebView ?: return
            wv.onResume()
            wv.resumeTimers()
            val vol = AudioBridge.currentVolume.coerceIn(0f, 1f)
            val wantPause = ytPlayerPausedDesired
            val js = "(function(){var v=document.querySelector('video,audio');if(!v)return '[]';v.muted=false;v.volume=$vol;if(!$wantPause&&v.paused&&!v.ended&&v.readyState>=2){v.play().catch(function(){});}return JSON.stringify([v.currentTime||0,isFinite(v.duration)?v.duration:0,!!v.paused,!!v.ended,v.readyState||0]);})();"
            wv.evaluateJavascript(js) { raw ->
                if (!AudioBridge.externalWebViewMode) return@evaluateJavascript
                runCatching {
                    val clean = raw?.trim()?.removeSurrounding("\"")?.replace("\\\"", "\"") ?: "[]"
                    if (clean.startsWith("[")) {
                        val arr = JSONArray(clean)
                        if (arr.length() >= 5) {
                            val pos = arr.optDouble(0, 0.0)
                            val dur = arr.optDouble(1, 0.0)
                            val paused = arr.optBoolean(2, true)
                            val ended = arr.optBoolean(3, false)
                            val rs = arr.optInt(4, 0)
                            AudioBridge.positionSec = pos
                            if (dur > 0) AudioBridge.durationSec = dur
                            AudioBridge.isPaused = paused
                            AudioBridge.isEnded = ended
                            AudioBridge.isBuffering = !ended && !ytPlayerPausedDesired && rs < 3 && pos <= 0.1

                            val curState = if (AudioBridge.isBuffering) Player.STATE_BUFFERING else Player.STATE_READY
                            val curPlaying = !paused && !ytPlayerPausedDesired && !ended
                            val curDurMs = (AudioBridge.durationSec * 1000.0).toLong().coerceAtLeast(0L)
                            if (curState != lastExternalState || curPlaying != lastExternalPlaying || kotlin.math.abs(curDurMs - lastExternalDurMs) > 900L) {
                                lastExternalState = curState
                                lastExternalPlaying = curPlaying
                                lastExternalDurMs = curDurMs
                                notifyExternalSessionState()
                            }
                        }
                    }
                }
            }
            AudioBridge.mainHandler.postDelayed(this, 350L)
        }
    }

    private fun buildCurrentMediaMetadata(): MediaMetadata {
        return MediaMetadata.Builder()
            .setTitle(AudioBridge.currentTitle.ifBlank { "ScoutDeck" })
            .setArtist(AudioBridge.currentArtist)
            .apply {
                AudioBridge.currentCoverUrl?.let { setArtworkUri(Uri.parse(it)) }
            }
            .build()
    }

    private fun buildExternalMediaItem(): MediaItem {
        return MediaItem.Builder()
            .setMediaId("yt_webview")
            .setMediaMetadata(buildCurrentMediaMetadata())
            .build()
    }

    private fun notifyExternalSessionState(itemChanged: Boolean = false) {
        if (!AudioBridge.externalWebViewMode) return
        val meta = buildCurrentMediaMetadata()
        val item = buildExternalMediaItem()
        val state = if (AudioBridge.isBuffering) Player.STATE_BUFFERING else Player.STATE_READY
        val playWhenReady = !ytPlayerPausedDesired
        val isPlaying = !AudioBridge.isPaused && playWhenReady && !AudioBridge.isEnded
        for (l in sessionListeners) {
            runCatching {
                if (itemChanged) {
                    l.onMediaItemTransition(item, Player.MEDIA_ITEM_TRANSITION_REASON_PLAYLIST_CHANGED)
                }
                l.onMediaMetadataChanged(meta)
                l.onPlaybackStateChanged(state)
                l.onPlayWhenReadyChanged(playWhenReady, Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST)
                l.onIsPlayingChanged(isPlaying)
            }
        }
        ensureForegroundNotification()
    }

    @OptIn(UnstableApi::class)
    override fun onCreate() {
        super.onCreate()
        AudioBridge.service = this
        ensureNotificationChannel()

        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ScoutDeck::PlaybackWakeLock")?.apply {
            setReferenceCounted(false)
        }

        val audioAttrs = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build()

        val exo = ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttrs, true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build()
        exo.volume = AudioBridge.currentVolume

        exo.addListener(object : Player.Listener {
            override fun onPlaybackStateChanged(playbackState: Int) {
                if (AudioBridge.externalWebViewMode) return
                AudioBridge.isBuffering = playbackState == Player.STATE_BUFFERING
                AudioBridge.isEnded = playbackState == Player.STATE_ENDED
                if (playbackState == Player.STATE_READY) {
                    val d = exo.duration
                    if (d != C.TIME_UNSET && d > 0) {
                        AudioBridge.durationSec = d / 1000.0
                    }
                    initAudioEffects(exo.audioSessionId)
                }
            }

            override fun onAudioSessionIdChanged(audioSessionId: Int) {
                initAudioEffects(audioSessionId)
            }

            override fun onIsPlayingChanged(isPlaying: Boolean) {
                if (AudioBridge.externalWebViewMode) return
                AudioBridge.isPaused = !isPlaying && !exo.playWhenReady
                if (isPlaying) {
                    acquireWakeLock()
                }
            }

            override fun onPlayerError(error: PlaybackException) {
                if (AudioBridge.externalWebViewMode) return
                exo.playWhenReady = false
                val msg = error.message ?: "Stream playback error"
                AudioBridge.lastError = "${error.errorCodeName}: $msg"
                AudioBridge.isBuffering = false
                AudioBridge.isPaused = true
            }
        })

        val forwardingPlayer = @UnstableApi object : ForwardingPlayer(exo) {
            override fun addListener(listener: Player.Listener) {
                sessionListeners.add(listener)
                super.addListener(listener)
            }

            override fun removeListener(listener: Player.Listener) {
                sessionListeners.remove(listener)
                super.removeListener(listener)
            }

            override fun getAvailableCommands(): Player.Commands {
                return super.getAvailableCommands().buildUpon()
                    .add(Player.COMMAND_PLAY_PAUSE)
                    .add(Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM)
                    .add(Player.COMMAND_SEEK_TO_NEXT)
                    .add(Player.COMMAND_SEEK_TO_PREVIOUS)
                    .add(Player.COMMAND_GET_CURRENT_MEDIA_ITEM)
                    .add(Player.COMMAND_GET_METADATA)
                    .build()
            }

            override fun isCommandAvailable(command: Int): Boolean {
                if (AudioBridge.externalWebViewMode) {
                    return when (command) {
                        Player.COMMAND_PLAY_PAUSE,
                        Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM,
                        Player.COMMAND_SEEK_TO_NEXT,
                        Player.COMMAND_SEEK_TO_PREVIOUS,
                        Player.COMMAND_GET_CURRENT_MEDIA_ITEM,
                        Player.COMMAND_GET_METADATA -> true
                        else -> super.isCommandAvailable(command)
                    }
                }
                return super.isCommandAvailable(command)
            }

            override fun getPlaybackState(): Int {
                return if (AudioBridge.externalWebViewMode) {
                    if (AudioBridge.isBuffering) Player.STATE_BUFFERING else Player.STATE_READY
                } else {
                    super.getPlaybackState()
                }
            }

            override fun getPlayWhenReady(): Boolean {
                return if (AudioBridge.externalWebViewMode) !ytPlayerPausedDesired else super.getPlayWhenReady()
            }

            override fun isPlaying(): Boolean {
                return if (AudioBridge.externalWebViewMode) {
                    !AudioBridge.isPaused && !ytPlayerPausedDesired && !AudioBridge.isEnded
                } else {
                    super.isPlaying()
                }
            }

            override fun getDuration(): Long {
                return if (AudioBridge.externalWebViewMode) {
                    val ms = (AudioBridge.durationSec * 1000.0).toLong()
                    if (ms > 0L) ms else C.TIME_UNSET
                } else {
                    super.getDuration()
                }
            }

            override fun getCurrentPosition(): Long {
                return if (AudioBridge.externalWebViewMode) {
                    (AudioBridge.positionSec * 1000.0).toLong().coerceAtLeast(0L)
                } else {
                    super.getCurrentPosition()
                }
            }

            override fun getBufferedPosition(): Long {
                return if (AudioBridge.externalWebViewMode) getCurrentPosition() else super.getBufferedPosition()
            }

            override fun getMediaMetadata(): MediaMetadata {
                return if (AudioBridge.externalWebViewMode) buildCurrentMediaMetadata() else super.getMediaMetadata()
            }

            override fun getCurrentMediaItem(): MediaItem? {
                return if (AudioBridge.externalWebViewMode) buildExternalMediaItem() else super.getCurrentMediaItem()
            }

            override fun getMediaItemCount(): Int {
                return if (AudioBridge.externalWebViewMode) 1 else super.getMediaItemCount()
            }

            override fun play() {
                if (AudioBridge.externalWebViewMode) setWebViewPaused(false)
                else super.play()
            }

            override fun pause() {
                if (AudioBridge.externalWebViewMode) setWebViewPaused(true)
                else super.pause()
            }

            override fun setPlayWhenReady(playWhenReady: Boolean) {
                if (AudioBridge.externalWebViewMode) setWebViewPaused(!playWhenReady)
                else super.setPlayWhenReady(playWhenReady)
            }

            override fun seekTo(positionMs: Long) {
                if (AudioBridge.externalWebViewMode) seekWebView((positionMs / 1000.0).coerceAtLeast(0.0))
                else super.seekTo(positionMs)
            }

            override fun seekToNext() {
                AudioBridge.pendingAction = "next"
            }

            override fun seekToNextMediaItem() {
                AudioBridge.pendingAction = "next"
            }

            override fun seekToPrevious() {
                AudioBridge.pendingAction = "prev"
            }

            override fun seekToPreviousMediaItem() {
                AudioBridge.pendingAction = "prev"
            }
        }

        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pendingIntent = if (launchIntent != null) {
            PendingIntent.getActivity(
                this,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        } else null

        val sessionBuilder = MediaSession.Builder(this, forwardingPlayer)
        if (pendingIntent != null) {
            sessionBuilder.setSessionActivity(pendingIntent)
        }
        mediaSession = sessionBuilder.build()
        player = exo
        pollHandler.post(pollRunnable)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ensureForegroundNotification()
        when (intent?.action) {
            ACTION_PLAY_PAUSE -> {
                if (AudioBridge.externalWebViewMode) {
                    setWebViewPaused(!ytPlayerPausedDesired)
                } else {
                    player?.let { p ->
                        p.playWhenReady = !p.playWhenReady
                    }
                }
                ensureForegroundNotification()
            }
            ACTION_NEXT -> AudioBridge.pendingAction = "next"
            ACTION_PREV -> AudioBridge.pendingAction = "prev"
        }
        super.onStartCommand(intent, flags, startId)
        return START_STICKY
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        if (AudioBridge.isPaused) {
            super.onTaskRemoved(rootIntent)
        }
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }

    override fun onDestroy() {
        pollHandler.removeCallbacks(pollRunnable)
        stopYtWebViewPlayer()
        releaseWakeLock()
        equalizer?.release()
        loudness?.release()
        mediaSession?.release()
        player?.release()
        AudioBridge.service = null
        super.onDestroy()
    }

    private fun acquireWakeLock() {
        runCatching {
            if (wakeLock?.isHeld == false) {
                wakeLock?.acquire(4 * 60 * 60 * 1000L)
            }
        }
    }

    private fun releaseWakeLock() {
        runCatching {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        }
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val mgr = getSystemService(NotificationManager::class.java)
            val ch = NotificationChannel(
                CHANNEL_ID,
                "ScoutDeck Playback",
                NotificationManager.IMPORTANCE_LOW
            )
            mgr?.createNotificationChannel(ch)
        }
    }

    private fun serviceActionPendingIntent(action: String, reqCode: Int): PendingIntent {
        val intent = Intent(this, AudioService::class.java).apply { this.action = action }
        return PendingIntent.getService(
            this,
            reqCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    @OptIn(UnstableApi::class)
    private fun buildPlaybackNotification(): Notification {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val contentIntent = if (launchIntent != null) {
            PendingIntent.getActivity(
                this,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        } else null

        val isPausedNow = if (AudioBridge.externalWebViewMode) ytPlayerPausedDesired else AudioBridge.isPaused
        val playPauseLabel = if (isPausedNow) "Воспроизвести" else "Пауза"
        val playPauseIcon = if (isPausedNow) android.R.drawable.ic_media_play else android.R.drawable.ic_media_pause

        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(AudioBridge.currentTitle.ifBlank { "ScoutDeck" })
            .setContentText(AudioBridge.currentArtist.ifBlank { "Фоновое воспроизведение" })
            .setOngoing(!isPausedNow)
            .setOnlyAlertOnce(true)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .addAction(android.R.drawable.ic_media_previous, "Назад", serviceActionPendingIntent(ACTION_PREV, 1))
            .addAction(playPauseIcon, playPauseLabel, serviceActionPendingIntent(ACTION_PLAY_PAUSE, 2))
            .addAction(android.R.drawable.ic_media_next, "Далее", serviceActionPendingIntent(ACTION_NEXT, 3))

        mediaSession?.let { session ->
            builder.setStyle(MediaStyleNotificationHelper.MediaStyle(session))
        }

        if (contentIntent != null) {
            builder.setContentIntent(contentIntent)
        }
        return builder.build()
    }

    private fun ensureForegroundNotification() {
        runCatching {
            ensureNotificationChannel()
            val notification = buildPlaybackNotification()
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ServiceCompat.startForeground(
                    this,
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                )
            } else {
                startForeground(NOTIFICATION_ID, notification)
            }
        }
    }

    private fun initAudioEffects(sessionId: Int) {
        if (sessionId == C.AUDIO_SESSION_ID_UNSET || sessionId == 0) return
        if (currentAudioSessionId != sessionId) {
            runCatching { equalizer?.release() }
            runCatching { loudness?.release() }
            equalizer = null
            loudness = null
            currentAudioSessionId = sessionId
        }
        if (equalizer == null) {
            runCatching {
                equalizer = Equalizer(0, sessionId).apply { enabled = true }
            }
        }
        if (loudness == null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            runCatching {
                loudness = LoudnessEnhancer(sessionId).apply { enabled = false }
            }
        }
        if (AudioBridge.eqBands.isNotEmpty() || AudioBridge.eqNormalize) {
            applyEq(AudioBridge.eqBands, AudioBridge.eqNormalize)
        }
    }

    fun startYtWebViewPlayer(videoId: String) {
        stopPlayback()
        val gen = ++ytPlayerGen
        ytPlayerPausedDesired = false
        AudioBridge.externalWebViewMode = true
        AudioBridge.lastError = null
        AudioBridge.isEnded = false
        AudioBridge.isBuffering = true
        AudioBridge.isPaused = false
        AudioBridge.positionSec = 0.0
        AudioBridge.durationSec = 0.0
        lastExternalState = Player.STATE_BUFFERING
        lastExternalPlaying = false
        lastExternalDurMs = 0L
        acquireWakeLock()
        notifyExternalSessionState(itemChanged = true)

        val ua = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
        AudioBridge.mainHandler.post {
            if (ytPlayerGen != gen) return@post
            val existing = ytPlayerWebView
            val wv = if (existing != null) {
                existing.stopLoading()
                existing
            } else {
                WebView(applicationContext).apply {
                    val cm = CookieManager.getInstance()
                    cm.setAcceptCookie(true)
                    cm.setAcceptThirdPartyCookies(this, true)
                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        databaseEnabled = true
                        mediaPlaybackRequiresUserGesture = false
                        userAgentString = ua
                    }
                }
            }
            wv.onResume()
            wv.resumeTimers()
            ytPlayerWebView = wv
            wv.webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (ytPlayerGen != gen) return
                    val js = "(function(){try{try{Object.defineProperty(document,'hidden',{get:function(){return false;},configurable:true});Object.defineProperty(document,'visibilityState',{get:function(){return 'visible';},configurable:true});window.addEventListener('visibilitychange',function(e){e.stopImmediatePropagation();},true);window.addEventListener('pagehide',function(e){e.stopImmediatePropagation();},true);}catch(_e){}var p=function(){var v=document.querySelector('video,audio');if(v){v.muted=false;v.volume=${AudioBridge.currentVolume.coerceIn(0f, 1f)};if(v.paused)v.play().catch(function(){});}var b=document.querySelector('#play-pause-button,.ytmusic-player-bar tp-yt-paper-icon-button,button.ytp-large-play-button');if(b&&(!v||v.paused))b.click();};p();setTimeout(p,400);setTimeout(p,1100);}catch(e){}})();"
                    view?.evaluateJavascript(js, null)
                }
            }
            wv.loadUrl("https://music.youtube.com/watch?v=$videoId")
            if (!ytPollScheduled) {
                ytPollScheduled = true
                AudioBridge.mainHandler.postDelayed(ytPollRunnable, 350L)
            }
        }
    }

    fun keepWebViewAlive() {
        ytPlayerWebView?.let { wv ->
            wv.onResume()
            wv.resumeTimers()
        }
    }

    fun stopYtWebViewPlayer() {
        ytPlayerGen += 1
        AudioBridge.externalWebViewMode = false
        ytPollScheduled = false
        AudioBridge.mainHandler.removeCallbacks(ytPollRunnable)
        AudioBridge.mainHandler.post {
            ytPlayerWebView?.let { wv ->
                runCatching {
                    wv.stopLoading()
                    wv.loadUrl("about:blank")
                    wv.destroy()
                }
            }
            ytPlayerWebView = null
        }
    }

    fun setWebViewPaused(paused: Boolean) {
        ytPlayerPausedDesired = paused
        AudioBridge.isPaused = paused
        if (!paused) acquireWakeLock()
        notifyExternalSessionState()
        AudioBridge.mainHandler.post {
            val cmd = if (paused) "v.pause()" else "v.play().catch(function(){})"
            ytPlayerWebView?.evaluateJavascript("(function(){var v=document.querySelector('video,audio');if(v){$cmd;}})();", null)
        }
    }

    fun seekWebView(posSec: Double) {
        AudioBridge.positionSec = posSec
        AudioBridge.mainHandler.post {
            ytPlayerWebView?.evaluateJavascript("(function(){var v=document.querySelector('video,audio');if(v)v.currentTime=$posSec;})();", null)
        }
    }

    fun setWebViewVolume(vol: Float) {
        AudioBridge.currentVolume = vol
        AudioBridge.mainHandler.post {
            ytPlayerWebView?.evaluateJavascript("(function(){var v=document.querySelector('video,audio');if(v)v.volume=$vol;})();", null)
        }
    }

    private val baseOkHttpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .build()
    }

    @OptIn(UnstableApi::class)
    fun loadTrack(url: String, proxyUrl: String?, userAgent: String?) {
        stopYtWebViewPlayer()
        val exo = player ?: return
        AudioBridge.externalWebViewMode = false
        AudioBridge.lastError = null
        AudioBridge.isEnded = false
        AudioBridge.positionSec = 0.0
        AudioBridge.durationSec = 0.0
        acquireWakeLock()
        ensureForegroundNotification()

        val okBuilder = baseOkHttpClient.newBuilder()

        if (!proxyUrl.isNullOrBlank()) {
            runCatching {
                val uri = URI(proxyUrl.trim())
                val host = uri.host ?: "127.0.0.1"
                val port = if (uri.port > 0) uri.port else 1080
                val pType = if (uri.scheme?.startsWith("socks", ignoreCase = true) == true) {
                    Proxy.Type.SOCKS
                } else {
                    Proxy.Type.HTTP
                }
                okBuilder.proxy(Proxy(pType, InetSocketAddress(host, port)))
            }
        }

        val ua = userAgent ?: "Mozilla/5.0 (Linux; Android 13) ScoutDeck/2.2"
        val httpFactory = OkHttpDataSource.Factory(okBuilder.build())
            .setUserAgent(ua)
        if (url.contains("googlevideo.com") && ua.startsWith("Mozilla/")) {
            httpFactory.setDefaultRequestProperties(
                mapOf(
                    "Origin" to "https://music.youtube.com",
                    "Referer" to "https://music.youtube.com/"
                )
            )
        }
        val dataSourceFactory = DefaultDataSource.Factory(this, httpFactory)
        val mediaSourceFactory = DefaultMediaSourceFactory(dataSourceFactory)

        val metadata = buildCurrentMediaMetadata()
        val item = MediaItem.Builder()
            .setUri(url)
            .setMediaMetadata(metadata)
            .build()

        exo.setMediaSource(mediaSourceFactory.createMediaSource(item))
        exo.prepare()
        exo.playWhenReady = true
    }

    fun setPaused(paused: Boolean) {
        if (!paused) acquireWakeLock() else if (!AudioBridge.externalWebViewMode) releaseWakeLock()
        player?.playWhenReady = !paused
        ensureForegroundNotification()
    }

    fun seekTo(posSec: Double) {
        player?.seekTo((posSec * 1000.0).toLong().coerceAtLeast(0L))
    }

    fun setVolumeLevel(volPercent: Double) {
        val v = (volPercent / 100.0).toFloat().coerceIn(0f, 1f)
        AudioBridge.currentVolume = v
        player?.volume = v
    }

    fun updateMetadata(title: String, artist: String, coverUrl: String?) {
        AudioBridge.currentTitle = title
        AudioBridge.currentArtist = artist
        AudioBridge.currentCoverUrl = coverUrl
        if (AudioBridge.externalWebViewMode) {
            notifyExternalSessionState(itemChanged = true)
            return
        }
        ensureForegroundNotification()
        val exo = player ?: return
        val idx = exo.currentMediaItemIndex
        val current = exo.currentMediaItem ?: return
        if (idx == C.INDEX_UNSET || idx < 0 || idx >= exo.mediaItemCount) return
        val meta = buildCurrentMediaMetadata()
        val updated = current.buildUpon().setMediaMetadata(meta).build()
        exo.replaceMediaItem(idx, updated)
    }

    fun applyEq(bands: List<Double>, normalize: Boolean) {
        AudioBridge.eqBands = bands
        AudioBridge.eqNormalize = normalize
        if (equalizer == null) {
            player?.audioSessionId?.let { sid ->
                if (sid != C.AUDIO_SESSION_ID_UNSET && sid != 0) {
                    currentAudioSessionId = sid
                    runCatching { equalizer = Equalizer(0, sid).apply { enabled = true } }
                    if (loudness == null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                        runCatching { loudness = LoudnessEnhancer(sid).apply { enabled = false } }
                    }
                }
            }
        }
        val eq = equalizer
        if (eq != null && bands.isNotEmpty()) {
            runCatching {
                eq.enabled = true
                val freqs10 = intArrayOf(32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)
                val numBands = eq.numberOfBands.toInt()
                val range = eq.bandLevelRange
                val minLvl = range[0].toInt()
                val maxLvl = range[1].toInt()
                for (b in 0 until numBands) {
                    val centerHz = eq.getCenterFreq(b.toShort()) / 1000
                    var bestIdx = 0
                    var bestDiff = Int.MAX_VALUE
                    for (i in freqs10.indices) {
                        val diff = kotlin.math.abs(freqs10[i] - centerHz)
                        if (diff < bestDiff) {
                            bestDiff = diff
                            bestIdx = i
                        }
                    }
                    val db = bands.getOrElse(bestIdx) { 0.0 }.coerceIn(-12.0, 12.0)
                    val mb = (db * 100.0).roundToInt().coerceIn(minLvl, maxLvl).toShort()
                    eq.setBandLevel(b.toShort(), mb)
                }
            }
        }
        loudness?.let { le ->
            runCatching {
                le.enabled = normalize
                if (normalize) {
                    le.setTargetGain(350)
                }
            }
        }
    }

    fun stopPlayback() {
        player?.stop()
        AudioBridge.isPaused = true
        if (!AudioBridge.externalWebViewMode) releaseWakeLock()
    }
}
