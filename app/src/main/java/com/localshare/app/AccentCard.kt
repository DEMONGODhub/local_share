package com.localshare.app

import com.localshare.app.ui.pressFeel
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.localshare.app.ui.Accent
import com.localshare.app.ui.Pal
import com.localshare.app.ui.THEMES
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
    "Sand" to Color(0xFFCFB994), "Berry" to Color(0xFFAE267B),
) + THEMES.map { it.name to Color(it.primary) }

/** The colours offered, in this order. Every other entry of ICONS stays registered only so a phone that already uses it keeps a launcher icon. New colours: add to ICONS, SHOWN, the manifest and ic_launcher_colors.xml. */
private val SHOWN = listOf("Yellow", "White", "Purple", "Lime", "Orange", "Teal", "Violet", "Crimson", "Sand", "Berry").mapNotNull { n -> ICONS.firstOrNull { it.first == n } }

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

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Hint(t: String) = Text(t, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)

/** The Appearance tab: one list of colours. Tapping one changes the app colour and the home-screen icon together. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun AppearanceCard() {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val cur = Color(Accent.argb)
    SectionCard {
        Text("Themes", fontWeight = FontWeight.SemiBold)
        Hint("A theme changes the whole look: backgrounds, cards, text and the accent, in the app, on the guests' page and as the home-screen icon.")
        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            THEMES.forEach { p -> ThemeTile(p, Accent.theme == p.name) { ShareController.setTheme(p); setPendingIcon(ctx, p.name) } }
        }
    }
    SectionCard {
        Text("Colour", fontWeight = FontWeight.SemiBold)
        Hint("Tap a colour: the app, the logo, the guests' page, the games and the home-screen icon all change together. Your files and the live stream keep their own colours.")
        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SHOWN.forEach { (name, c) ->
                Swatch(c, RoundedCornerShape(14.dp), c.toArgb() == cur.toArgb() && Accent.theme.isEmpty(), name, logo = true) {
                    ShareController.setAccent(c.toArgb())
                    setPendingIcon(ctx, name)
                }
            }
        }
        Hint("Leave the app and the launcher icon changes (no extra shortcut). If it still shows the old one after a few seconds, long-press the old icon and remove it, then find LocalShare in your app drawer.")
        Text("Reset to yellow", color = MaterialTheme.colorScheme.primary, modifier = Modifier.clickable { ShareController.setAccent(Accent.DEFAULT); setPendingIcon(ctx, "Yellow") }.heightIn(min = 40.dp).padding(top = 8.dp))
    }
}

@Composable
private fun Swatch(c: Color, shape: androidx.compose.ui.graphics.Shape, on: Boolean, label: String, logo: Boolean = false, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).clip(shape).background(c)
            .border(if (on) 3.dp else 1.dp, if (on) MaterialTheme.colorScheme.onBackground else MaterialTheme.colorScheme.outline, shape)
            .pressFeel(haptic = true).clickable(onClick = onClick)
            .semantics { contentDescription = label + if (on) ", selected" else "" },
        contentAlignment = Alignment.Center,
    ) { if (logo) LogoMark(26.dp, onAccent(c), false) }
}

/** A theme preview: its background, a card and the accent, with the name underneath. */
@Composable
private fun ThemeTile(p: Pal, on: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    androidx.compose.foundation.layout.Column(
        Modifier.pressFeel(haptic = true).clickable(onClick = onClick).semantics { contentDescription = p.title + if (on) ", selected" else "" },
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            Modifier.size(width = 84.dp, height = 60.dp).clip(shape)
                .border(if (on) 3.dp else 1.dp, if (on) Color(p.primary) else Color(p.outline), shape),
        ) {
            androidx.compose.foundation.Image(androidx.compose.ui.res.painterResource(p.img), null, Modifier.matchParentSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
            Box(Modifier.align(Alignment.BottomStart).padding(8.dp).size(width = 44.dp, height = 28.dp).clip(RoundedCornerShape(8.dp)).background(Color(p.surface2)).border(1.dp, Color(p.outline), RoundedCornerShape(8.dp)))
            Box(Modifier.align(Alignment.TopEnd).padding(8.dp).size(16.dp).clip(androidx.compose.foundation.shape.CircleShape).background(Color(p.primary)))
        }
        Text(p.title, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp))
    }
}
