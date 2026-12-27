package com.localshare.lite

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.ComponentCallbacks2
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.content.res.Configuration
import android.net.wifi.WifiManager
import android.os.Build
import android.os.IBinder
import android.os.PowerManager

/** Keeps sharing alive with the screen off. One notification with a Stop button. */
class LiteService : Service() {
    private var wake: PowerManager.WakeLock? = null
    private var wifi: WifiManager.WifiLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        Lite.init(this)
        if (intent?.action == STOP) { end(); return START_NOT_STICKY }
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, note("Starting..."), if (Build.VERSION.SDK_INT >= 34) ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE else 0)
            else startForeground(1, note("Starting..."))
        } catch (e: Exception) { stopSelf(); return START_NOT_STICKY }
        if (Lite.start() != null) { end(); return START_NOT_STICKY }
        locks()
        (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).notify(1, note("Sharing at " + (Lite.urls().firstOrNull() ?: "Wi-Fi or hotspot needed")))
        return START_STICKY
    }

    private fun end() {
        Lite.stop()
        stopForeground(true)
        stopSelf()
    }

    @Suppress("DEPRECATION")
    private fun note(text: String): Notification {
        val nm = getSystemService(NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel(CHANNEL, "Sharing", NotificationManager.IMPORTANCE_LOW))
        val fl = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        val open = PendingIntent.getActivity(this, 0, Intent(this, LiteActivity::class.java), fl)
        val stop = PendingIntent.getService(this, 1, Intent(this, LiteService::class.java).setAction(STOP), fl)
        val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CHANNEL) else Notification.Builder(this)
        return b.setSmallIcon(android.R.drawable.ic_menu_share).setContentTitle("LocalShare Lite").setContentText(text)
            .setContentIntent(open).addAction(0, "Stop", stop).setOngoing(true).build()
    }

    @Suppress("DEPRECATION")
    private fun locks() {
        if (wake == null) wake = (getSystemService(POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "lite:server").apply { setReferenceCounted(false); acquire() }
        if (wifi == null) wifi = (applicationContext.getSystemService(WIFI_SERVICE) as WifiManager).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "lite:wifi").apply { setReferenceCounted(false); acquire() }
    }

    override fun onTrimMemory(level: Int) { if (level >= ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW) Lite.trim() }

    override fun onDestroy() {
        Lite.stop()
        wake?.takeIf { it.isHeld }?.release()
        wifi?.takeIf { it.isHeld }?.release()
        super.onDestroy()
    }

    companion object {
        const val CHANNEL = "share"
        const val STOP = "com.localshare.lite.STOP"
        fun start(c: Context) { val i = Intent(c, LiteService::class.java); if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i) else c.startService(i) }
        fun stop(c: Context) { c.startService(Intent(c, LiteService::class.java).setAction(STOP)) }
    }
}
