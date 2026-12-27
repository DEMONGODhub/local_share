package com.localshare.lite

import android.content.Context
import android.content.SharedPreferences
import android.net.Uri
import android.provider.DocumentsContract
import com.localshare.app.SafFileSource
import com.localshare.app.server.AssetProvider
import com.localshare.app.server.CompositeFileSource
import com.localshare.app.server.FileSource
import com.localshare.app.server.MiniServer
import com.localshare.app.server.ServerConfig
import java.io.File
import java.io.IOException
import java.net.Inet4Address
import java.net.NetworkInterface
import java.util.Collections

/** The whole state of the app in one place: the server, the shared folder and four settings. */
object Lite {
    private lateinit var app: Context
    private lateinit var sp: SharedPreferences
    private val cfg = ServerConfig()
    @Volatile private var server: MiniServer? = null
    @Volatile var fs: SafFileSource? = null
        private set
    private var ready = false

    fun init(c: Context) {
        if (ready) return
        ready = true
        app = c.applicationContext
        sp = app.getSharedPreferences("lite", Context.MODE_PRIVATE)
        cfg.password = password
        cfg.lowRam = lowRam
        cfg.reduceLoad = lowRam
        cfg.maxClients = if (lowRam) 3 else 5
        cfg.allowUploads = guestUploads
        cfg.gameEnabled = false // games are heavy and are not part of Lite
    }

    var folder: String?
        get() = sp.getString("folder", null)
        set(v) { sp.edit().putString("folder", v).apply(); fs = null; server?.setFileSource(source()) }
    var password: String
        get() = sp.getString("pw", "") ?: ""
        set(v) { sp.edit().putString("pw", v).apply(); cfg.password = v }
    var lowRam: Boolean
        get() = sp.getBoolean("low", true)
        set(v) { sp.edit().putBoolean("low", v).apply(); cfg.lowRam = v; cfg.reduceLoad = v; cfg.maxClients = if (v) 3 else 5 }
    var guestUploads: Boolean
        get() = sp.getBoolean("up", false)
        set(v) { sp.edit().putBoolean("up", v).apply(); cfg.allowUploads = v }

    val running get() = server != null

    /** Name guests see for the shared folder (also the first part of every link). */
    var mount = "Folder"
        private set

    private fun displayName(tree: Uri): String = try {
        val doc = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree))
        app.contentResolver.query(doc, arrayOf(DocumentsContract.Document.COLUMN_DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } ?: "Folder"
    } catch (e: Exception) { "Folder" }

    fun folderName(): String = folder?.let { displayName(Uri.parse(it)) } ?: ""

    /** The shared folder, one instance for the server and the Files screen so they never disagree. */
    fun files(): SafFileSource? {
        val f = folder ?: return null
        return fs ?: SafFileSource(app, Uri.parse(f)).also { fs = it }
    }

    private fun source(): FileSource {
        val f = Uri.parse(folder ?: throw IOException("No folder chosen"))
        val s = files()!!
        mount = CompositeFileSource.mountName(displayName(f), HashSet())
        return CompositeFileSource(linkedMapOf<String, FileSource>(mount to s))
    }

    /** @return an error message, or null when sharing started. */
    @Synchronized
    fun start(): String? {
        if (server != null) return null
        if (folder == null) return "Choose a folder first"
        return try {
            val s = MiniServer(cfg, source(), AssetProvider { name ->
                try { app.assets.open("web/$name").use { it.readBytes() } } catch (e: IOException) { null }
            })
            s.setInbox(File(app.filesDir, "Received").also { it.mkdirs() })
            s.start(PORT)
            server = s
            null
        } catch (e: Exception) { "Could not start on port $PORT: ${e.message}" }
    }

    @Synchronized
    fun stop() { server?.stop(); server = null }

    fun trim() { server?.trimMemory() }

    fun urls(): List<String> {
        val p = server?.port() ?: return emptyList()
        return ips().map { "http://$it:$p" }
    }

    private fun ips(): List<String> = try {
        Collections.list(NetworkInterface.getNetworkInterfaces())
            .filter { n -> n.isUp && !n.isLoopback && listOf("rmnet", "ccmni", "pdp").none { n.name.startsWith(it) } }
            .sortedBy { n -> if (listOf("wlan", "swlan", "ap", "eth").any { n.name.startsWith(it) }) 0 else 1 }
            .flatMap { Collections.list(it.inetAddresses) }
            .filter { it is Inet4Address && it.isSiteLocalAddress }
            .mapNotNull { it.hostAddress }
    } catch (e: Exception) { emptyList() }

    const val PORT = 8080
}
