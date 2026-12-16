package com.localshare.app

import com.localshare.app.ui.Button
import com.localshare.app.ui.OutlinedButton
import com.localshare.app.ui.TextButton
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.localshare.app.ui.SectionCard
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONArray

private data class Gamer(val id: String, val name: String, val hp: Int, val score: Int, val dead: Boolean, val spec: Boolean)

private val POWERS = listOf(
    "speed" to "Speed Surge (15 s)",
    "rapid" to "Rapid Fire (15 s, free shots)",
    "power" to "Power Shot (15 s, 15 damage)",
    "shield" to "Iron Shield (150 HP)",
    "invincible" to "Invincible (8 s)",
)

/** Games-hub entries: id, name, and whether a single-player version exists (false = needs two or more players). */
private val HUB_GAMES = listOf(
    Triple("hexgl", "HexGL Race", true), Triple("racer", "Retro Racer", true), Triple("plat3d", "Platformer 3D", true),
    Triple("chess", "Chess", false), Triple("ttt", "Tic-Tac-Toe", false), Triple("snake", "Snake Battle", false), Triple("draw", "Draw & Guess", false),
)

private fun parse(json: String): List<Gamer> = try {
    val a = JSONArray(json)
    (0 until a.length()).map {
        val o = a.getJSONObject(it)
        Gamer(o.getString("id"), o.getString("name"), o.optInt("hp"), o.optInt("score"), o.optBoolean("dead"), o.optBoolean("spec"))
    }
} catch (e: Exception) { emptyList() }

/** Three calm pages instead of one long scroll: Play (host, powers, players), Setup (modes, library, rules) and Scores. */
@Composable
fun GameScreen(st: UiState, onOpen: (String) -> Unit) {
    var players by remember { mutableStateOf<List<Gamer>>(emptyList()) }
    var note by remember { mutableStateOf("") }
    var tab by rememberSaveable { mutableStateOf(0) }
    LaunchedEffect(st.running) {
        while (true) {
            players = if (st.running) withContext(Dispatchers.Default) { parse(ShareController.gameRoster()) } else emptyList()
            delay(1500)
        }
    }
    LazyColumn(
        Modifier.fillMaxSize().statusBarsPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Games", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, modifier = Modifier.semantics { heading() })
            Text(
                if (!st.running) "Start sharing on the Share tab to play" else if (players.isEmpty()) "Nobody in the arena yet" else "${players.size} in the arena",
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        item {
            TabRow(tab, containerColor = Color.Transparent) {
                listOf("Play", "Setup", "Look", "Scores").forEachIndexed { i, l -> Tab(tab == i, { tab = i }, Modifier.heightIn(min = 48.dp), text = { Text(l) }) }
            }
        }
        when (tab) {
            0 -> {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button({ onOpen("play") }, Modifier.weight(1f).heightIn(min = 52.dp), enabled = st.running) { Text("Play") }
                        OutlinedButton({ onOpen("obs") }, Modifier.weight(1f).heightIn(min = 52.dp), enabled = st.running) { Text("Observe live") }
                    }
                }
                item {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Give everyone a power", fontWeight = FontWeight.SemiBold)
                            Text(if (note.isNotEmpty()) note else "Only you can give powers", color = if (note.isNotEmpty()) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
                        }
                        PowerMenu("Power", enabled = st.running && players.isNotEmpty()) { p -> note = if (ShareController.givePower("all", p) > 0) "Given to everyone" else "Nobody to give it to yet" }
                    }
                }
                if (players.isNotEmpty()) item { Text("Players", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.semantics { heading() }) }
                items(players, key = { it.id }) { p ->
                    SectionCard(Modifier.animateItem()) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(p.name, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(
                                    if (p.spec) "Spectating" else if (p.dead) "Out" else "${p.score} pumpkins · ${p.hp} HP",
                                    color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall,
                                )
                            }
                            PowerMenu("Power", enabled = !p.spec) { power -> note = if (ShareController.givePower(p.id, power) > 0) "Gave ${p.name} a power" else "Could not give it" }
                            Spacer(Modifier.width(6.dp))
                            OutlinedButton({ ShareController.setSpectator(p.id, !p.spec); players = players.map { if (it.id == p.id) it.copy(spec = !p.spec) else it } }, Modifier.heightIn(min = 40.dp)) {
                                Text(if (p.spec) "Let play" else "Spectator")
                            }
                        }
                    }
                }
            }
            1 -> {
                item {
                    SectionCard {
                        Head("Orb Arena")
                        Toggle("Orb Arena game", if (st.gameOnly) "Always on in game-only mode" else null, st.gameEnabled) { if (!st.gameOnly) ShareController.setGame(it) }
                        Toggle("Game-only mode", "Guests see only the game, never your files", st.gameOnly) { ShareController.setGameOnly(it) }
                        Choice("Mode", listOf("PvP", "Battle Royale"), st.gameMode) { ShareController.setGameMode(it) }
                        Text(
                            if (st.gameMode == 1) "Shrinking safe zone. Last player standing wins." else "Endless fights. You respawn after you are out.",
                            color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }
                item {
                    SectionCard {
                        Head("Games for guests")
                        Text("Switch a game off to hide it. Online lets guests play together; off means single-player.", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
                        HUB_GAMES.forEach { (id, name, canSolo) ->
                            val on = !(",${st.gamesOff},").contains(",$id,")
                            val multi = !(",${st.gamesSolo},").contains(",$id,")
                            Row(Modifier.fillMaxWidth().heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(name, Modifier.weight(1f), fontWeight = FontWeight.SemiBold)
                                if (on && canSolo) {
                                    FilterChip(multi, { ShareController.setHubGame(id, on, !multi) }, { Text("Online") })
                                    Spacer(Modifier.width(10.dp))
                                }
                                Switch(on, { ShareController.setHubGame(id, it, multi) }, Modifier.semantics { contentDescription = "$name visible to guests" })
                            }
                        }
                    }
                }
                item {
                    SectionCard {
                        val ru = st.rules
                        Head("Rules")
                        Toggle("Teams", "Red against blue. Teammates cannot hurt each other.", ru.teams) { ShareController.setRule("teams", if (it) 1 else 0) }
                        Toggle("Shooting", "Off for a peaceful eating contest", ru.shots) { ShareController.setRule("shots", if (it) 1 else 0) }
                        Choice("Sparring bots", listOf("None", "1", "2", "3"), ru.bots) { ShareController.setRule("bots", it) }
                        Choice("Health", listOf("Low", "Normal", "Tough"), ru.health) { ShareController.setRule("health", it) }
                        Choice("Zone shrinks (Battle Royale)", listOf("Fast", "Normal", "Slow"), ru.zone) { ShareController.setRule("zone", it) }
                    }
                }
            }
            2 -> item {
                val lk = st.gameLook.split(",").map { it.toIntOrNull() ?: 0 } + List(5) { 0 }
                val anim = listOf(0, 120, 260, 500)
                SectionCard {
                    Head("Look and controls")
                    Text("Defaults for guests. A guest who picks their own look in the browser keeps it.", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
                    Choice("Chess board", listOf("Green", "Wood", "Ocean", "Slate", "Royal", "Rose", "Night"), lk[0]) { ShareController.setLook(0, it) }
                    Choice("Chess pieces", listOf("Classic", "Neon", "Gold", "Ice", "Fire"), lk[1]) { ShareController.setLook(1, it) }
                    Choice("Move animation", listOf("Off", "Fast", "Normal", "Slow"), anim.indexOf(lk[2]).coerceAtLeast(0)) { ShareController.setLook(2, anim[it]) }
                    Toggle("On-screen touch pad", "Arrow and jump buttons on phones in racing and platform games", lk[3] != 0) { ShareController.setLook(3, if (it) 1 else 0) }
                    Toggle("Button vibration", "A short buzz when a pad key is pressed", lk[4] != 0) { ShareController.setLook(4, if (it) 1 else 0) }
                }
            }
            else -> item {
                SectionCard {
                    Head("Hall of fame")
                    Text("Saved on this phone between sessions", color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
                    if (st.hall.isEmpty()) Text("Nobody yet", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    st.hall.forEachIndexed { i, h ->
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Text("${i + 1}. ${h.name}", Modifier.weight(1f), fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text("${h.wins} wins · best ${h.best} · ${h.kills} kills", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    if (st.hall.isNotEmpty()) TextButton({ ShareController.clearHall() }, colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)) { Text("Clear the hall of fame") }
                }
            }
        }
        item { Spacer(Modifier.height(8.dp)) }
    }
}

@Composable
private fun Head(text: String) = Text(text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, modifier = Modifier.semantics { heading() })

@Composable
private fun Choice(label: String, options: List<String>, selected: Int, onPick: (Int) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(label, fontWeight = FontWeight.SemiBold)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { options.forEachIndexed { i, l -> FilterChip(selected == i, { onPick(i) }, { Text(l) }) } }
    }
}

@Composable
private fun PowerMenu(label: String, enabled: Boolean, onPick: (String) -> Unit) {
    var show by remember { mutableStateOf(false) }
    Box {
        OutlinedButton({ show = true }, Modifier.heightIn(min = 40.dp), enabled = enabled) { Text(label) }
        DropdownMenu(show, { show = false }) {
            POWERS.forEach { (id, text) -> DropdownMenuItem({ Text(text) }, { show = false; onPick(id) }) }
        }
    }
}

@Composable
private fun Toggle(title: String, sub: String?, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp).toggleable(checked, role = Role.Switch, onValueChange = onChange),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(title, fontWeight = FontWeight.SemiBold)
            if (sub != null) Text(sub, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
        }
        Spacer(Modifier.width(12.dp))
        Switch(checked, null)
    }
}
