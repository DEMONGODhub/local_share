package com.localshare.app

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.net.wifi.WifiNetworkSpecifier
import android.os.Build
import android.os.Handler
import android.os.Looper

/** One QR that joins the Wi-Fi and opens the page: `localshare://join?s=<name>&p=<password>&u=<address>`. Only the LocalShare app understands it. */
object WifiJoin {
    data class Code(val ssid: String, val pass: String, val url: String)

    private val main = Handler(Looper.getMainLooper())
    private var cb: ConnectivityManager.NetworkCallback? = null

    fun make(ssid: String, pass: String, url: String): String =
        "localshare://join?s=${Uri.encode(ssid)}&p=${Uri.encode(pass)}&u=${Uri.encode(url)}"

    fun parse(text: String): Code? {
        if (!text.startsWith("localshare://join")) return null
        val u = Uri.parse(text)
        val s = u.getQueryParameter("s")?.takeIf { it.isNotBlank() && it.length <= 32 } ?: return null
        val url = u.getQueryParameter("u")?.takeIf { it.startsWith("http://") || it.startsWith("https://") } ?: return null
        return Code(s, u.getQueryParameter("p") ?: "", url)
    }

    /** Asks Android to join the network (it shows its own "Connect?" box), then calls [done] on the main thread. */
    fun join(ctx: Context, c: Code, done: (Boolean, String) -> Unit) {
        if (Build.VERSION.SDK_INT < 29) {
            done(false, "Joining Wi-Fi by scan needs Android 10 or newer. Join the Wi-Fi yourself, then scan the second code.")
            return
        }
        leave(ctx)
        val spec = WifiNetworkSpecifier.Builder().setSsid(c.ssid).apply { if (c.pass.isNotEmpty()) setWpa2Passphrase(c.pass) }.build()
        val req = NetworkRequest.Builder().addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
            .removeCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).setNetworkSpecifier(spec).build()
        val cm = ctx.applicationContext.getSystemService(ConnectivityManager::class.java)
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(n: Network) { cm.bindProcessToNetwork(n); main.post { done(true, "") } }
            override fun onUnavailable() { main.post { done(false, "Could not join ${c.ssid}. Check the password with the host.") } }
        }
        cb = callback
        try { cm.requestNetwork(req, callback, 30000) } catch (e: Exception) { done(false, "Could not join the Wi-Fi: ${e.message}") }
    }

    /** Lets go of the network this app joined, so the phone's normal Wi-Fi and mobile data work again. */
    fun leave(ctx: Context) {
        val cm = ctx.applicationContext.getSystemService(ConnectivityManager::class.java)
        cb?.let { try { cm.unregisterNetworkCallback(it) } catch (e: Exception) { } }
        cb = null
        if (Build.VERSION.SDK_INT >= 23) cm.bindProcessToNetwork(null)
    }
}
