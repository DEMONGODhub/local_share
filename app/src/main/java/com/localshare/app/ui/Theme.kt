package com.localshare.app.ui

import androidx.compose.foundation.background
import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** The host's accent colour (yellow unless changed in Settings). Everything that was yellow follows it. */
object Accent {
    const val DEFAULT = 0xFFFFD60A.toInt()
    var argb by mutableIntStateOf(DEFAULT)
    /** Name of the chosen whole-app theme from [THEMES]; empty = the plain onyx look with [argb] as accent. */
    var theme by androidx.compose.runtime.mutableStateOf("")
    /** Tweaks of the chosen theme, like Discord's theme designer: gradient instead of picture, its direction (0 = left to right, clockwise), how strongly the picture/colours show (0..100), and five own colours as RRGGBB,RRGGBB,... (background, card, card 2, outline, accent; empty = the theme's own). */
    var grad by androidx.compose.runtime.mutableStateOf(false)
    var dir by mutableIntStateOf(135)
    var inten by mutableIntStateOf(50)
    var cols by androidx.compose.runtime.mutableStateOf("")
}

fun parseCols(s: String): List<Long>? = s.split(",").map { it.trim() }.takeIf { l -> l.size == 5 && l.all { it.matches(Regex("[0-9A-Fa-f]{6}")) } }?.map { 0xFF000000 or it.toLong(16) }

/** The theme with the user's own five colours applied. */
fun Pal.eff(): Pal { val c = parseCols(Accent.cols) ?: return this; return Pal(name, title, c[4], c[0], c[1], c[2], c[3], text, muted, img) }

class Pal(val name: String, val title: String, val primary: Long, val bg: Long, val surface: Long, val surface2: Long, val outline: Long, val text: Long, val muted: Long, @androidx.annotation.DrawableRes val img: Int) {
    /** bg, surface, surface2, outline, text, muted as #RRGGBB, then the picture name, for the guests' page. */
    val web get() = listOf(bg, surface, surface2, outline, text, muted).joinToString(",") { "#%06X".format(it and 0xFFFFFF) } + "," + name.lowercase()
}

/** Whole-app colour themes: an accent plus the dark tones around it. Order: name, title, primary, background, surface, surface2, outline, text, muted. */
val THEMES = listOf(
    Pal("Amethyst", "Amethyst Noir", 0xFFC6B6DD, 0xFF2A123F, 0xFF4B1F6F, 0xFF5E3A85, 0xFF7A5BA0, 0xFFF1EDF7, 0xFFC6B6DD, com.localshare.app.R.drawable.theme_amethyst),
    Pal("Ruby", "Ruby Night", 0xFFD23B4E, 0xFF19171B, 0xFF2B0307, 0xFF51080D, 0xFF75020F, 0xFFF2E9EA, 0xFFB8949A, com.localshare.app.R.drawable.theme_ruby),
    Pal("Iris", "Iris Slate", 0xFF8575CC, 0xFF1E202C, 0xFF31323E, 0xFF3F4152, 0xFF60519B, 0xFFE6E7F0, 0xFFBFC0D1, com.localshare.app.R.drawable.theme_iris),
    Pal("Galaxy", "Galaxy", 0xFFA305A6, 0xFF00010D, 0xFF010326, 0xFF2D0140, 0xFF660273, 0xFFF3E8F6, 0xFFC79BCB, com.localshare.app.R.drawable.theme_galaxy),
    Pal("Aurora", "Aurora Teal", 0xFF0F8C8C, 0xFF021826, 0xFF012840, 0xFF05384D, 0xFF025959, 0xFFE6F4F4, 0xFF8FB8BA, com.localshare.app.R.drawable.theme_aurora),
)


/** Black or white text, whichever reads better on [c]. */
fun onAccent(c: Color): Color = if (c.luminance() > 0.5f) Color.Black else Color.White

// Onyx plus one accent colour. The web page uses the same family (assets/web/index.html).
private fun dark(a: Color): androidx.compose.material3.ColorScheme {
    val p = (THEMES.firstOrNull { it.name == Accent.theme } ?: return onyx(a)).eff()
    return onyx(a).copy(
        background = Color.Transparent, surface = Color(p.surface), onBackground = Color(p.text), onSurface = Color(p.text),
        surfaceVariant = Color(p.surface2), onSurfaceVariant = Color(p.muted),
        surfaceContainerLowest = Color.Transparent, surfaceContainerLow = Color(p.surface), surfaceContainer = Color(p.surface2),
        surfaceContainerHigh = lerp(Color(p.surface2), Color(p.outline), 0.35f), surfaceContainerHighest = lerp(Color(p.surface2), Color(p.outline), 0.7f),
        outline = Color(p.outline), outlineVariant = lerp(Color(p.surface2), Color(p.outline), 0.5f),
        primaryContainer = lerp(Color(p.surface), a, 0.25f),
    )
}

private fun onyx(a: Color) = darkColorScheme(
    primary = a, onPrimary = onAccent(a),
    primaryContainer = lerp(Color(0xFF111113), a, 0.2f), onPrimaryContainer = lerp(a, Color.White, 0.5f),
    secondary = a, onSecondary = onAccent(a),
    background = Color(0xFF0C0C0D), onBackground = Color(0xFFF2F2F0),
    surface = Color(0xFF111113), onSurface = Color(0xFFF2F2F0),
    surfaceVariant = Color(0xFF1E1E21), onSurfaceVariant = Color(0xFF9B9BA2),
    surfaceContainerLowest = Color(0xFF0C0C0D), surfaceContainerLow = Color(0xFF111113),
    surfaceContainer = Color(0xFF19191B), surfaceContainerHigh = Color(0xFF222225), surfaceContainerHighest = Color(0xFF2C2C30),
    outline = Color(0xFF38383D), outlineVariant = Color(0xFF2A2A2E),
    error = Color(0xFFF0745F), onError = Color(0xFF2A0A05),
)

private val Type = Typography(
    headlineMedium = TextStyle(fontWeight = FontWeight.ExtraBold, fontSize = 30.sp, lineHeight = 36.sp, letterSpacing = (-0.6).sp),
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.2).sp),
    titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 24.sp),
    bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 21.sp),
    bodySmall = TextStyle(fontSize = 12.5.sp, lineHeight = 18.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 14.sp, letterSpacing = 0.2.sp),
)

@Composable
fun LocalShareTheme(content: @Composable () -> Unit) {
    // a new accent colour fades in over a third of a second instead of snapping
    val acc by androidx.compose.animation.animateColorAsState(Color(Accent.argb), androidx.compose.animation.core.tween(if (Perf.light) 0 else 320), label = "accent")
    MaterialTheme(
        colorScheme = remember(acc, Accent.theme, Accent.cols) { dark(acc) },
        typography = Type,
        shapes = Shapes(
            small = RoundedCornerShape(14.dp),
            medium = RoundedCornerShape(20.dp),
            large = RoundedCornerShape(28.dp),
            extraLarge = RoundedCornerShape(34.dp),
        ),
    ) {
        val p = THEMES.firstOrNull { it.name == Accent.theme }?.eff()
        androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize()) {
            // a theme has a picture or a gradient behind everything; the intensity slider sets how strongly it shows
            if (p != null) {
                val k = Accent.inten / 100f
                if (Accent.grad) {
                    val cs = listOf(p.bg, p.surface, p.surface2, p.outline, p.primary).map { lerp(Color(p.bg), Color(it), k) }
                    val a = Math.toRadians(Accent.dir.toDouble())
                    androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize().drawBehind {
                        val r = Math.hypot(size.width.toDouble(), size.height.toDouble()).toFloat() / 2
                        val c = androidx.compose.ui.geometry.Offset(size.width / 2, size.height / 2)
                        val d = androidx.compose.ui.geometry.Offset((Math.cos(a) * r).toFloat(), (Math.sin(a) * r).toFloat())
                        drawRect(androidx.compose.ui.graphics.Brush.linearGradient(cs, c - d, c + d))
                    })
                } else {
                    androidx.compose.foundation.Image(androidx.compose.ui.res.painterResource(p.img), null, androidx.compose.ui.Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                    androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize().background(Color(p.bg).copy(alpha = 0.85f - 0.7f * k)))
                }
            }
            content()
        }
    }
}
