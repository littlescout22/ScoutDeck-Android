package ru.littlescout.unimusic

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.WebView
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : TauriActivity() {
  private var mainWebView: WebView? = null
  private val keepAliveRunnable = Runnable {
    if (!isFinishing && !isDestroyed) {
      mainWebView?.resumeTimers()
      AudioBridge.service?.keepWebViewAlive()
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
        ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1001)
      }
    }
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    mainWebView = webView
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        if (isFinishing || isDestroyed) return
        webView.evaluateJavascript("(function(){ return window.__scoutdeckHandleBack ? window.__scoutdeckHandleBack() : false; })()") { res ->
          if (res != "true" && !isFinishing && !isDestroyed) {
            moveTaskToBack(true)
          }
        }
      }
    })
  }

  private fun keepBackgroundPlaybackTimersAlive() {
    if (!AudioBridge.isPaused || AudioBridge.externalWebViewMode) {
      mainWebView?.resumeTimers()
      AudioBridge.service?.keepWebViewAlive()
      AudioBridge.mainHandler.removeCallbacks(keepAliveRunnable)
      AudioBridge.mainHandler.postDelayed(keepAliveRunnable, 80L)
    }
  }

  override fun onPause() {
    super.onPause()
    keepBackgroundPlaybackTimersAlive()
  }

  override fun onStop() {
    super.onStop()
    keepBackgroundPlaybackTimersAlive()
  }

  override fun onDestroy() {
    AudioBridge.mainHandler.removeCallbacks(keepAliveRunnable)
    super.onDestroy()
  }
}
