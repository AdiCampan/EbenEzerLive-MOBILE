package com.localmodules.audiomode

import android.content.Context
import android.net.wifi.WifiManager
import android.os.Build
import android.os.PowerManager
import android.util.Log

/**
 * Mantiene CPU y WiFi despiertos mientras el usuario escucha la traduccion.
 *
 * Sin estos locks, con la pantalla apagada Android duerme la CPU y pone el WiFi en
 * ahorro: el JS (heartbeat, timers de reconexion) y los paquetes UDP de WebRTC se
 * congelan, ICE pasa a "disconnected" y la app se queda en "Reconectando" hasta que
 * vuelve a primer plano. Un foreground service por si solo NO mantiene la CPU despierta.
 */
object KeepAliveLocks {
    private const val TAG = "KeepAliveLocks"
    private const val WAKE_TAG = "ebenezerlive:listen"
    private const val WIFI_TAG = "ebenezerlive:listen-wifi"

    // Tope de seguridad por si JS muere sin llamar a release (un culto no pasa de 4 h).
    private const val MAX_HOLD_MS = 4L * 60 * 60 * 1000

    private var wakeLock: PowerManager.WakeLock? = null
    private var wifiLock: WifiManager.WifiLock? = null

    @Synchronized
    fun acquire(context: Context) {
        val app = context.applicationContext
        try {
            if (wakeLock == null) {
                val pm = app.getSystemService(Context.POWER_SERVICE) as PowerManager
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, WAKE_TAG).apply {
                    setReferenceCounted(false)
                }
            }
            // acquire con timeout renueva el tope cada vez que JS llama (AppState, etc.)
            wakeLock?.acquire(MAX_HOLD_MS)
        } catch (e: Exception) {
            Log.w(TAG, "No se pudo adquirir WakeLock: ${e.message}")
        }
        try {
            if (wifiLock == null) {
                val wm = app.getSystemService(Context.WIFI_SERVICE) as WifiManager
                val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                } else {
                    @Suppress("DEPRECATION")
                    WifiManager.WIFI_MODE_FULL_HIGH_PERF
                }
                wifiLock = wm.createWifiLock(mode, WIFI_TAG).apply {
                    setReferenceCounted(false)
                }
            }
            if (wifiLock?.isHeld == false) wifiLock?.acquire()
        } catch (e: Exception) {
            Log.w(TAG, "No se pudo adquirir WifiLock: ${e.message}")
        }
    }

    @Synchronized
    fun release() {
        try {
            if (wakeLock?.isHeld == true) wakeLock?.release()
        } catch (e: Exception) {
            Log.w(TAG, "Error liberando WakeLock: ${e.message}")
        }
        try {
            if (wifiLock?.isHeld == true) wifiLock?.release()
        } catch (e: Exception) {
            Log.w(TAG, "Error liberando WifiLock: ${e.message}")
        }
    }
}
