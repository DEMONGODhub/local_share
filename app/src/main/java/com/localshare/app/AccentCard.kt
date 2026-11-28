package com.localshare.app

import com.localshare.app.ui.Button
import com.localshare.app.ui.OutlinedButton
import com.localshare.app.ui.pressFeel
import com.localshare.app.ui.TextButton
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.localshare.app.ui.Accent
import com.localshare.app.ui.LogoMark
import com.localshare.app.ui.SectionCard
import com.localshare.app.ui.onAccent

private val ICONS = listOf(
    "Yellow" to Color(0xFFFFD60A), "White" to Color(0xFFFFFFFF), "Purple" to Color(0xFFA855F7),
    "Blue" to Color(0xFF3B82F6), "Silver" to Color(0xFFC0C0C8), "Green" to Color(0xFF22C55E),
    "Cyan" to Color(0xFF22D3EE), "Mint" to Color(0xFF34D399), "Lime" to Color(0xFFA3E635),
    "Red" to Color(0xFFEF4444), "Orange" to Color(0xFFFB923C), "Pink" to Color(0xFFEC4899),
    "Sky" to Color(0xFF7DD3FC), "LightGreen" to Color(0xFF86EFAC), "Indigo" to Color(0xFF6366F1),
    "Teal" to Color(0xFF14B8A6), "Crimson" to Color(0xFFE11D48), "Violet" to Color(0xFF7C3AED),
)

/** Silver stays registered (so phones that already use it keep a launcher icon) but is no longer offered. */
private val SHOWN = ICONS.filter { it.first != "Silver" }

private fun alias(ctx: android.content.Context, n: String) = android.content.ComponentName(ctx, "com.localshare.app.Icon$n")

private fun pendingIcon(ctx: android.content.Context): String = ctx.getSharedPreferences("icon", android.content.Context.MODE_PRIVATE).getString("pending", "") ?: ""
private fun setPendingIcon(ctx: android.content.Context, v: String) = ctx.getSharedPreferences("icon", android.content.Context.MODE_PRIVATE).edit().putString("pending", v).apply()

/** Applies an icon picked earlier once the app is in the background (like a store app's "change app icon"). */
internal fun applyPendingIcon(ctx: android.content.Context) {
    val n = pendingIcon(ctx)
    if (n.isEmpty()) return
    setPendingIcon(ctx, "")
    if (ICONS.any { it.first == n }) try { setIcon(ctx, n) } catch (_: Exception) {}
}

/** Enables the chosen launcher alias first, then disables the others, so the app never vanishes from the home screen. */
internal fun setIcon(ctx: android.content.Context, name: String) {
    val pm = ctx.packageManager
    pm.setComponentEnabledSetting(alias(ctx, name), android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP)
    ICONS.forEach { if (it.first != name) pm.setComponentEnabledSetting(alias(ctx, it.first), android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP) }
}

internal fun hexOf(c: Color) = "#%06X".format(c.toArgb() and 0xFFFFFF)

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Hint(t: String) = Text(t, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)

private fun dist(a: Color, b: Color) = (a.red - b.red).let { it * it } + (a.green - b.green).let { it * it } + (a.blue - b.blue).let { it * it }
private fun nearestIcon(c: Color) = SHOWN.minByOrNull { dist(it.second, c) }?.first ?: "Yellow"

/** The Appearance tab: one colour list. Tapping a colour sets the app colour and (unless switched off) the home-screen icon together. Colours can be added and removed. */
@OptIn(ExperimentalLayoutApi::class, ExperimentalFoundationApi::class)
@Composable
internal fun AppearanceCard() {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val cur = Color(Accent.argb)
    var saved by remember { mutableStateOf(ShareController.savedColors(false)) }
    var hidden by remember { mutableStateOf(ShareController.hiddenColors()) }
    var follow by remember { mutableStateOf(ShareController.iconFollows()) }
    var adding by remember { mutableStateOf(false) }
    fun parse(h: String) = Color(android.graphics.Color.parseColor(h))
    fun pick(c: Color) {
        ShareController.setAccent(c.toArgb())
        if (follow) setPendingIcon(ctx, nearestIcon(c))
    }
    fun toast(t: String) = android.widget.Toast.makeText(ctx, t, android.widget.Toast.LENGTH_SHORT).show()
    val palette = SHOWN.filter { it.first !in hidden }
    val count = palette.size + saved.size

    SectionCard {
        Text("Colour", fontWeight = FontWeight.SemiBold)
        Hint("Tap a colour: the app, the logo, the guests' page, the games and the home-screen icon all change together. Your files and the live stream keep their own colours.")
        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            palette.forEach { (name, c) ->
                Swatch(c, RoundedCornerShape(14.dp), c.toArgb() == cur.toArgb(), "$name. Long press to remove", logo = true, onLong = {
                    if (count <= 1) toast("Keep at least one colour") else { ShareController.hideColor(name); hidden = ShareController.hiddenColors() }
                }) { pick(c) }
            }
            saved.forEach { h ->
                val c = parse(h)
                Swatch(c, RoundedCornerShape(14.dp), c.toArgb() == cur.toArgb(), "Your colour $h. Long press to remove", logo = true, onLong = {
                    if (count <= 1) toast("Keep at least one colour") else { ShareController.forgetColor(false, h); saved = ShareController.savedColors(false) }
                }) { pick(c) }
            }
            PlusTile(RoundedCornerShape(14.dp), "Add a colour") { adding = true }
        }
        Hint("Long press any colour to remove it. Your own colours use the closest of the 12 icon colours for the home-screen icon.")
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(top = 4.dp)) {
            Text("Change the home-screen icon too", Modifier.weight(1f))
            androidx.compose.material3.Switch(follow, { on ->
                follow = on; ShareController.setIconFollows(on)
                if (on) setPendingIcon(ctx, nearestIcon(cur))
            })
        }
        if (follow) Hint("Leave the app and the launcher icon changes (no extra shortcut). If it still shows the old one after a few seconds, long-press the old icon and remove it, then find LocalShare in your app drawer.")
        Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
            Text("Reset to yellow", color = MaterialTheme.colorScheme.primary, modifier = Modifier.clickable { pick(Accent.DEFAULT.let { Color(it) }) }.heightIn(min = 40.dp).padding(top = 8.dp))
            if (hidden.isNotEmpty()) Text("Bring back removed colours", color = MaterialTheme.colorScheme.primary, modifier = Modifier.clickable { ShareController.restoreColors(); hidden = emptySet() }.heightIn(min = 40.dp).padding(top = 8.dp))
        }
    }
    if (adding) ColorPickerDialog(
        initial = cur,
        title = "New colour",
        confirm = "Save and use",
        onDismiss = { adding = false },
    ) { c ->
        ShareController.saveColor(false, hexOf(c)); saved = ShareController.savedColors(false); pick(c)
        adding = false
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Swatch(c: Color, shape: androidx.compose.ui.graphics.Shape, on: Boolean, label: String, logo: Boolean = false, onLong: (() -> Unit)? = null, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).clip(shape).background(c)
            .border(if (on) 3.dp else 1.dp, if (on) MaterialTheme.colorScheme.onBackground else MaterialTheme.colorScheme.outline, shape)
            .pressFeel(haptic = true).combinedClickable(onLongClick = onLong, onClick = onClick)
            .semantics { contentDescription = label + if (on) ", selected" else "" },
        contentAlignment = Alignment.Center,
    ) { if (logo) LogoMark(26.dp, onAccent(c), false) }
}

@Composable
private fun PlusTile(shape: androidx.compose.ui.graphics.Shape, label: String, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).clip(shape).border(1.5.dp, MaterialTheme.colorScheme.primary, shape).pressFeel(haptic = true).clickable(onClick = onClick).semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) { Icon(Icons.Filled.Add, null, tint = MaterialTheme.colorScheme.primary) }
}

/** A colour square, a hue bar and a hex box with a live preview. */
@Composable
private fun ColorPickerDialog(initial: Color, title: String, confirm: String, onDismiss: () -> Unit, onConfirm: (Color) -> Unit) {
    val hsv = remember(initial) { FloatArray(3).also { android.graphics.Color.colorToHSV(initial.toArgb(), it) } }
    var h by remember(initial) { mutableFloatStateOf(hsv[0]) }
    var s by remember(initial) { mutableFloatStateOf(hsv[1]) }
    var v by remember(initial) { mutableFloatStateOf(hsv[2]) }
    var hex by remember(initial) { mutableStateOf(hexOf(initial)) }
    val draft = Color.hsv(h, s, v)
    fun picked(hh: Float = h, ss: Float = s, vv: Float = v) { h = hh; s = ss; v = vv; hex = hexOf(Color.hsv(hh, ss, vv)) }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(
                    Modifier.fillMaxWidth().height(160.dp).clip(RoundedCornerShape(14.dp))
                        .pointerInput(Unit) { detectTapGestures { o -> picked(ss = (o.x / size.width).coerceIn(0f, 1f), vv = 1f - (o.y / size.height).coerceIn(0f, 1f)) } }
                        .pointerInput(Unit) { detectDragGestures { c, _ -> picked(ss = (c.position.x / size.width).coerceIn(0f, 1f), vv = 1f - (c.position.y / size.height).coerceIn(0f, 1f)) } }
                        .semantics { contentDescription = "Colour square: left to right is paler to stronger, top to bottom is brighter to darker" },
                ) {
                    Canvas(Modifier.matchParentSize()) {
                        drawRect(Brush.horizontalGradient(listOf(Color.White, Color.hsv(h, 1f, 1f))))
                        drawRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black)))
                        val p = Offset(s * size.width, (1f - v) * size.height)
                        drawCircle(Color.Black, 11.dp.toPx(), p)
                        drawCircle(Color.White, 9.dp.toPx(), p, style = androidx.compose.ui.graphics.drawscope.Stroke(3.dp.toPx()))
                    }
                }
                Box(
                    Modifier.fillMaxWidth().height(28.dp).clip(RoundedCornerShape(14.dp))
                        .pointerInput(Unit) { detectTapGestures { o -> picked(hh = (o.x / size.width).coerceIn(0f, 1f) * 360f) } }
                        .pointerInput(Unit) { detectDragGestures { c, _ -> picked(hh = (c.position.x / size.width).coerceIn(0f, 1f) * 360f) } }
                        .semantics { contentDescription = "Hue bar" },
                ) {
                    Canvas(Modifier.matchParentSize()) {
                        drawRect(Brush.horizontalGradient((0..6).map { Color.hsv(it * 60f, 1f, 1f) }))
                        drawCircle(Color.White, 11.dp.toPx(), Offset((h / 360f) * size.width, size.height / 2), style = androidx.compose.ui.graphics.drawscope.Stroke(3.dp.toPx()))
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(Modifier.size(48.dp).clip(RoundedCornerShape(14.dp)).background(draft), contentAlignment = Alignment.Center) { LogoMark(28.dp, onAccent(draft), false) }
                    OutlinedTextField(
                        hex, { t ->
                            hex = t.take(7)
                            if (Regex("#[0-9A-Fa-f]{6}").matches(hex)) {
                                val a = FloatArray(3); android.graphics.Color.colorToHSV(android.graphics.Color.parseColor(hex), a)
                                h = a[0]; s = a[1]; v = a[2]
                            }
                        },
                        singleLine = true, modifier = Modifier.weight(1f), label = { Text("Hex code, like #A855F7") },
                    )
                }
            }
        },
        confirmButton = { TextButton({ onConfirm(draft) }, Modifier.heightIn(min = 48.dp)) { Text(confirm) } },
        dismissButton = { TextButton(onDismiss, Modifier.heightIn(min = 48.dp)) { Text("Cancel") } },
    )
}
