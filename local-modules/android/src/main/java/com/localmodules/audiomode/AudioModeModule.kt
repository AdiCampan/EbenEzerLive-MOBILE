package com.localmodules.audiomode

import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class AudioModeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val audioManager: AudioManager =
        reactContext.getSystemService(Context.AUDIO_SERVICE) as AudioManager

    private val handler = Handler(Looper.getMainLooper())
    private var cleanupRunnable: Runnable? = null
    private var isMonitoring = false
    private val tag = "AudioModeModule"

    override fun getName(): String = "AudioModeModule"

    @ReactMethod
    fun setModeNormal() {
        audioManager.mode = AudioManager.MODE_NORMAL
    }

    @ReactMethod
    fun setModeInCall() {
        audioManager.mode = AudioManager.MODE_IN_COMMUNICATION
    }

    @ReactMethod
    fun setSpeakerOn(on: Boolean) {
        audioManager.isSpeakerphoneOn = on
    }

    @ReactMethod
    fun acquireKeepAlive() {
        KeepAliveLocks.acquire(reactApplicationContext)
    }

    @ReactMethod
    fun releaseKeepAlive() {
        KeepAliveLocks.release()
    }

    /**
     * true si Android NO aplica optimizacion de bateria a la app ("No restringido").
     * Con "Optimizado" (por defecto, sobre todo en Samsung) el sistema puede congelar
     * la app en segundo plano y la traduccion se corta hasta volver a abrirla.
     */
    @ReactMethod
    fun isIgnoringBatteryOptimizations(promise: Promise) {
        try {
            val pm = reactApplicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
            promise.resolve(pm.isIgnoringBatteryOptimizations(reactApplicationContext.packageName))
        } catch (e: Exception) {
            promise.reject("E_BATTERY_CHECK", e.message, e)
        }
    }

    /**
     * Abre la lista de optimizacion de bateria del sistema (no necesita permiso especial).
     * Si el fabricante no la tiene, abre los detalles de la app.
     */
    @ReactMethod
    fun openBatteryOptimizationSettings(promise: Promise) {
        val context = reactApplicationContext
        val candidates = listOf(
            Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
            Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}"))
        )
        for (intent in candidates) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                promise.resolve(true)
                return
            } catch (e: Exception) {
                Log.w(tag, "No se pudo abrir ${intent.action}: ${e.message}")
            }
        }
        promise.resolve(false)
    }

    @ReactMethod
    fun resetAudioState() {
        KeepAliveLocks.release()
        try {
            // Reset completo del estado de audio
            audioManager.mode = AudioManager.MODE_NORMAL
            audioManager.isSpeakerphoneOn = false
            audioManager.abandonAudioFocus(null)
        } catch (e: Exception) {
            // Log error pero no fallar
        }
    }

    @ReactMethod
    fun startAudioMonitoring() {
        handler.post {
            if (isMonitoring) return@post
            isMonitoring = true

            val monitorRunnable = Runnable {
                try {
                    audioManager.mode = AudioManager.MODE_NORMAL
                } catch (e: Exception) {
                    Log.w(tag, "Error updating audio mode during monitoring", e)
                }

                val currentRunnable = cleanupRunnable
                if (isMonitoring && currentRunnable != null) {
                    handler.postDelayed(currentRunnable, 2000)
                }
            }

            cleanupRunnable = monitorRunnable
            handler.postDelayed(monitorRunnable, 2000)
        }
    }

    @ReactMethod
    fun stopAudioMonitoring() {
        handler.post {
            isMonitoring = false
            cleanupRunnable?.let { handler.removeCallbacks(it) }
            cleanupRunnable = null
        }
    }

    @ReactMethod
    fun startCleanupService() {
        try {
            val intent = Intent(reactApplicationContext, AudioCleanupService::class.java)
            reactApplicationContext.startService(intent)
        } catch (e: Exception) {
            // Log error pero no fallar
        }
    }

    @ReactMethod
    fun stopCleanupService() {
        try {
            val intent = Intent(reactApplicationContext, AudioCleanupService::class.java)
            reactApplicationContext.stopService(intent)
        } catch (e: Exception) {
            // Log error pero no fallar
        }
    }

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        stopAudioMonitoring()
        resetAudioState()
    }
}
