package com.localshare.lite

import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.OpenableColumns
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import android.widget.Toast
import com.localshare.app.server.FileSource

/**
 * The whole app is one Activity made of plain Views: no Compose, no libraries.
 * That keeps start-up fast and memory low on 4 GB phones with weak processors.
 */
class LiteActivity : Activity() {
    private val BG = Color.parseColor("#141414")
    private val ROW = Color.parseColor("#1D1C1A")
    private val LINE = Color.parseColor("#D8D6CF")
    private val DIM = Color.parseColor("#8B8A85")
    private val FG = Color.parseColor("#F1EFE8")
    private val ACC = Color.parseColor("#FFD60A")
    private val BAD = Color.parseColor("#F0745F")

    private val ui = Handler(Looper.getMainLooper())
    private lateinit var title2: TextView
    private lateinit var content: FrameLayout
    private lateinit var bar: LinearLayout
    private lateinit var tabs: List<TextView>
    private var screen = 0 // 0 home, 1 files, 2 settings

    private val path = ArrayList<String>()
    private var all: List<FileSource.Entry> = emptyList()
    private var shown: List<FileSource.Entry> = emptyList()
    private var query = ""
    private var sort = 0 // 0 name, 1 size, 2 type
    private var note = ""
    private var loadedFor: List<String>? = null // the folder `all` belongs to, so an empty folder is not reloaded forever

    private val tick = object : Runnable {
        override fun run() { if (screen == 0) draw(); ui.postDelayed(this, 2500) }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        Lite.init(this)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(BG) }
        @Suppress("DEPRECATION")
        root.setOnApplyWindowInsetsListener { v, i ->
            v.setPadding(dp(16) + i.systemWindowInsetLeft, dp(12) + i.systemWindowInsetTop, dp(16) + i.systemWindowInsetRight, dp(12) + i.systemWindowInsetBottom); i
        }
        root.addView(label("LOCALSHARE LITE", FG, 15f, true))
        title2 = label("", DIM, 12f, false).also { root.addView(it) }
        root.addView(View(this).apply { setBackgroundColor(LINE) }, LinearLayout.LayoutParams(-1, 1).apply { topMargin = dp(10); bottomMargin = dp(10) })
        val tr = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        tabs = listOf("HOME", "FILES", "SETTINGS").mapIndexed { i, t -> button(t, false) { show(i) }.also { v -> tr.addView(v, LinearLayout.LayoutParams(0, -2, 1f).apply { if (i > 0) leftMargin = dp(8) }) } }
        root.addView(tr, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        content = FrameLayout(this)
        root.addView(content, LinearLayout.LayoutParams(-1, 0, 1f))
        bar = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        root.addView(bar, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        setContentView(root)
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
            requestPermissions(arrayOf("android.permission.POST_NOTIFICATIONS"), 0)
        show(0)
    }

    override fun onResume() { super.onResume(); ui.post(tick) }
    override fun onPause() { ui.removeCallbacks(tick); super.onPause() }

    // ---- screens ----

    private fun show(i: Int) { screen = i; draw() }

    private fun draw() {
        val urls = Lite.urls()
        title2.text = if (Lite.running) "● SHARING ON " + (urls.firstOrNull()?.removePrefix("http://") ?: "- NEED WI-FI") else "○ NOT SHARING"
        title2.setTextColor(if (Lite.running) ACC else BAD)
        tabs.forEachIndexed { i, t -> style(t, if (i == screen) ACC else DIM) }
        content.removeAllViews(); bar.removeAllViews()
        when (screen) { 0 -> home(urls); 1 -> files(); else -> settings() }
    }

    private fun home(urls: List<String>) {
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        col.addView(box("ADDRESS", if (Lite.running) urls.firstOrNull() ?: "Connect to Wi-Fi or turn on hotspot" else "Off", "Open it in a browser on the same Wi-Fi"))
        col.addView(box("PASSWORD", Lite.password.ifEmpty { "None" }, ""))
        col.addView(box("SHARED FOLDER", Lite.folderName().ifEmpty { "Not chosen" }, ""))
        content.addView(col)
        addBar(button(if (Lite.running) "STOP SHARING" else "START SHARING", true, if (Lite.running) BAD else ACC) {
            if (Lite.running) LiteService.stop(this) else if (Lite.folder == null) pickFolder() else LiteService.start(this)
            ui.postDelayed({ draw() }, 700); ui.postDelayed({ draw() }, 1800)
        })
        addBar(button("CHOOSE FOLDER", false) { pickFolder() })
        if (Lite.running && urls.isNotEmpty()) addBar(button("COPY LINK", false) { copy(urls[0]) })
    }

    private fun files() {
        if (Lite.folder == null) { content.addView(label("CHOOSE A FOLDER ON HOME FIRST", DIM, 13f, false)); return }
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        col.addView(label("/" + (listOf(Lite.folderName()) + path).joinToString("/"), DIM, 12f, false))
        val tools = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val q = EditText(this).apply {
            setText(query); hint = "SEARCH"; setHintTextColor(DIM); setTextColor(FG); setSingleLine(); typeface = Typeface.MONOSPACE
            textSize = 14f; setBackgroundColor(ROW); setPadding(dp(10), dp(10), dp(10), dp(10)); inputType = InputType.TYPE_CLASS_TEXT
            addTextChangedListener(object : TextWatcher {
                override fun afterTextChanged(s: Editable?) { query = s.toString(); filter(); (col.getChildAt(2) as? ListView)?.let { (it.adapter as BaseAdapter).notifyDataSetChanged() } }
                override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
                override fun onTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
            })
        }
        tools.addView(q, LinearLayout.LayoutParams(0, dp(48), 1f))
        tools.addView(button("SORT: " + listOf("NAME", "SIZE", "TYPE")[sort], false) { sort = (sort + 1) % 3; filter(); draw() }, LinearLayout.LayoutParams(-2, dp(48)).apply { leftMargin = dp(8) })
        col.addView(tools, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8); bottomMargin = dp(8) })
        val lv = ListView(this).apply { setBackgroundColor(ROW); divider = null; isVerticalScrollBarEnabled = false }
        lv.adapter = object : BaseAdapter() {
            override fun getCount() = shown.size
            override fun getItem(p: Int) = shown[p]
            override fun getItemId(p: Int) = p.toLong()
            override fun getView(p: Int, v: View?, g: ViewGroup?): View {
                val r = (v as? LinearLayout) ?: LinearLayout(this@LiteActivity).apply {
                    orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(10), dp(12), dp(10), dp(12)); minimumHeight = dp(48)
                    addView(label("", DIM, 12f, false).apply { tag = "n" }, LinearLayout.LayoutParams(dp(30), -2))
                    addView(label("", FG, 14f, false).apply { tag = "m"; setSingleLine(); ellipsize = android.text.TextUtils.TruncateAt.END; setAllCaps(false) }, LinearLayout.LayoutParams(0, -2, 1f))
                    addView(label("", DIM, 12f, false).apply { tag = "s" }, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(8) })
                }
                val e = shown[p]
                r.findViewWithTag<TextView>("n").text = "%02d".format(p + 1)
                r.findViewWithTag<TextView>("m").text = e.name
                r.findViewWithTag<TextView>("s").text = if (e.dir) "DIR" else size(e.size)
                return r
            }
        }
        lv.setOnItemClickListener { _, _, p, _ -> val e = shown[p]; if (e.dir) { path.add(e.name); query = ""; load() } else actions(e) }
        col.addView(lv, LinearLayout.LayoutParams(-1, 0, 1f))
        col.addView(label(if (note.isNotEmpty()) note else "${shown.size} OF ${all.size} ITEMS", DIM, 12f, false), LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(6) })
        content.addView(col)
        addBar(button("↑ UP FOLDER", false) { if (path.isNotEmpty()) { path.removeAt(path.size - 1); query = ""; load() } else toast("Already at the top") })
        addBar(button("UPLOAD ↑", true) { pickFiles() })
        if (loadedFor != path) load()
    }

    private fun settings() {
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        fun sw(name: String, hint: String, get: () -> Boolean, set: (Boolean) -> Unit) {
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(8), 0, dp(8)) }
            val t = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
            t.addView(label(name, FG, 14f, false)); t.addView(label(hint, DIM, 12f, false))
            r.addView(t, LinearLayout.LayoutParams(0, -2, 1f))
            r.addView(button(if (get()) "ON" else "OFF", false, if (get()) ACC else LINE) { set(!get()); draw() }, LinearLayout.LayoutParams(dp(72), dp(44)))
            col.addView(r)
        }
        sw("LOW RAM MODE", "Fewer connections, smaller buffers", { Lite.lowRam }, { Lite.lowRam = it })
        sw("GUESTS CAN UPLOAD", "Others may add files to your folder", { Lite.guestUploads }, { Lite.guestUploads = it })
        val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(0, dp(8), 0, dp(8)) }
        val t = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        t.addView(label("PASSWORD", FG, 14f, false)); t.addView(label("Guests type it to join", DIM, 12f, false))
        r.addView(t, LinearLayout.LayoutParams(0, -2, 1f))
        r.addView(EditText(this).apply {
            setText(Lite.password); setTextColor(FG); typeface = Typeface.MONOSPACE; textSize = 14f; setSingleLine(); setBackgroundColor(ROW); setPadding(dp(10), dp(10), dp(10), dp(10))
            addTextChangedListener(object : TextWatcher {
                override fun afterTextChanged(s: Editable?) { Lite.password = s.toString() }
                override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
                override fun onTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
            })
        }, LinearLayout.LayoutParams(dp(120), dp(46)))
        col.addView(r)
        col.addView(label("VERSION 0.1.0", DIM, 12f, false), LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) })
        content.addView(col)
        addBar(button("DONE", true) { show(0) })
    }

    // ---- files ----

    private fun load() {
        val fs = Lite.files() ?: return
        note = "LOADING..."; loadedFor = ArrayList(path); draw()
        val p = ArrayList(path)
        Thread {
            val r = try { fs.list(p) } catch (e: Exception) { null }
            ui.post { if (p == path) { all = r ?: emptyList(); note = if (r == null) "COULD NOT READ THIS FOLDER" else ""; filter(); draw() } }
        }.start()
    }

    private fun filter() {
        val q = query.trim().lowercase()
        val a = all.filter { q.isEmpty() || it.name.lowercase().contains(q) }
        shown = a.sortedWith(compareBy<FileSource.Entry>({ !it.dir }).thenComparator { x, y ->
            when (sort) { 1 -> y.size.compareTo(x.size); 2 -> x.name.substringAfterLast('.', "").compareTo(y.name.substringAfterLast('.', "")); else -> 0 }.let { if (it != 0) it else x.name.compareTo(y.name, true) }
        })
    }

    private fun actions(e: FileSource.Entry) {
        val link = (Lite.urls().firstOrNull() ?: "http://this-phone:" + Lite.PORT) + "/#/" + (listOf(Lite.mount) + path + e.name).joinToString("/") { Uri.encode(it) }
        AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert).setTitle(e.name)
            .setItems(arrayOf("COPY LINK", "RENAME", "DELETE")) { _, w ->
                when (w) { 0 -> copy(link); 1 -> rename(e); else -> delete(e) }
            }.show()
    }

    private fun rename(e: FileSource.Entry) {
        val et = EditText(this).apply { setText(e.name); setSingleLine(); setSelection(0, e.name.substringBeforeLast('.').length) }
        AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert).setTitle("RENAME").setView(et)
            .setPositiveButton("SAVE") { _, _ ->
                val n = et.text.toString().trim()
                if (n.isEmpty() || n.contains('/') || n.contains('\\')) return@setPositiveButton toast("Type a valid name")
                if (all.any { it.name == n && it !== e }) return@setPositiveButton toast("That name is already used")
                work("Renamed") { Lite.files()!!.rename(path + e.name, n) }
            }.setNegativeButton("CANCEL", null).show()
    }

    private fun delete(e: FileSource.Entry) {
        AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert).setTitle("DELETE ${e.name}?").setMessage("This removes it from your phone.")
            .setPositiveButton("DELETE") { _, _ -> work("Deleted") { Lite.files()!!.delete(path + e.name) } }
            .setNegativeButton("CANCEL", null).show()
    }

    private fun work(done: String, job: () -> Any?) {
        Thread {
            val ok = try { job() != false } catch (e: Exception) { false }
            ui.post { toast(if (ok) done else "Could not do that"); load() }
        }.start()
    }

    // ---- pickers ----

    private fun pickFolder() = startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), 1)

    private fun pickFiles() {
        if (Lite.files() == null) return toast("Choose a folder first")
        startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true), 2)
    }

    @Deprecated("simple result handling")
    override fun onActivityResult(req: Int, res: Int, d: Intent?) {
        super.onActivityResult(req, res, d)
        if (res != RESULT_OK || d == null) return
        if (req == 1) {
            val u = d.data ?: return
            try { contentResolver.takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION) } catch (e: Exception) { }
            path.clear(); all = emptyList(); note = ""; loadedFor = null
            Lite.folder = u.toString()
            draw()
        } else if (req == 2) {
            val uris = ArrayList<Uri>()
            d.clipData?.let { c -> for (i in 0 until c.itemCount) uris.add(c.getItemAt(i).uri) } ?: d.data?.let { uris.add(it) }
            val dir = ArrayList(path)
            val taken = all.map { it.name }.toHashSet()
            toast("Uploading ${uris.size}...")
            Thread {
                var n = 0
                for (u in uris) try {
                    var name = contentResolver.query(u, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } ?: "file"
                    val dot = name.lastIndexOf('.')
                    var k = 1
                    while (name in taken) { name = (if (dot > 0) name.substring(0, dot) + " ($k)" + name.substring(dot) else "${name.substringBeforeLast(" (")} ($k)"); k++ }
                    taken.add(name)
                    contentResolver.openInputStream(u)!!.use { i -> Lite.files()!!.create(dir, name).use { o -> i.copyTo(o, 64 * 1024) } }
                    n++
                } catch (e: Exception) { }
                ui.post { toast("$n of ${uris.size} uploaded"); load() }
            }.start()
        }
    }

    // ---- small helpers ----

    private fun dp(v: Int) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()
    private fun toast(m: String) = Toast.makeText(this, m, Toast.LENGTH_SHORT).show()
    private fun copy(t: String) { (getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("link", t)); toast("Link copied") }
    private fun size(b: Long) = if (b >= 1_000_000) "%.1f MB".format(b / 1e6) else if (b >= 1000) "${b / 1000} KB" else "$b B"

    private fun label(t: String, c: Int, sp: Float, bold: Boolean) = TextView(this).apply {
        text = t; setTextColor(c); textSize = sp; typeface = Typeface.create(Typeface.MONOSPACE, if (bold) Typeface.BOLD else Typeface.NORMAL); setAllCaps(true); letterSpacing = 0.03f
    }

    private fun style(v: TextView, c: Int) { v.setTextColor(c); (v.background as? GradientDrawable)?.setStroke(dp(1), c) }

    private fun button(t: String, big: Boolean, c: Int = if (big) ACC else DIM, onClick: () -> Unit) = TextView(this).apply {
        text = t; setTextColor(c); textSize = 13f; typeface = Typeface.MONOSPACE; gravity = Gravity.CENTER; setAllCaps(true); setPadding(dp(8), dp(12), dp(8), dp(12)); minHeight = dp(48)
        background = GradientDrawable().apply { setStroke(dp(1), c); setColor(Color.TRANSPARENT) }
        isClickable = true; isFocusable = true; setOnClickListener { onClick() }
    }

    private fun addBar(v: View) { bar.addView(v, LinearLayout.LayoutParams(0, -2, 1f).apply { if (bar.childCount > 0) leftMargin = dp(8) }) }

    private fun box(k: String, v: String, hint: String) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL; setPadding(dp(12), dp(12), dp(12), dp(12))
        background = GradientDrawable().apply { setStroke(dp(1), LINE); setColor(Color.TRANSPARENT) }
        addView(label(k, DIM, 12f, false))
        addView(label(v, FG, 18f, false).apply { setAllCaps(false) })
        if (hint.isNotEmpty()) addView(label(hint, DIM, 12f, false))
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) }
    }
}
