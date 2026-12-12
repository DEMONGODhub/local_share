package com.localshare.app

import android.content.Intent
import android.text.format.DateUtils
import android.text.format.Formatter
import android.webkit.MimeTypeMap
import android.widget.Toast
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import com.localshare.app.server.MiniServer
import com.localshare.app.ui.SectionCard
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.io.File

private data class Got(val file: File, val sender: String, val size: Long, val time: Long)

private fun listGot(root: File): List<Got> =
    (root.listFiles() ?: emptyArray()).filter { it.isDirectory }.flatMap { d ->
        (d.listFiles() ?: emptyArray()).filter { it.isFile }.map { Got(it, d.name, it.length(), it.lastModified()) }
    }.sortedByDescending { it.time }

private fun uri(ctx: android.content.Context, f: File) = FileProvider.getUriForFile(ctx, "${ctx.packageName}.files", f)
private fun mime(f: File) = MimeTypeMap.getSingleton().getMimeTypeFromExtension(f.extension.lowercase()) ?: "*/*"

/** Everything guests have sent: live progress while it arrives, then the files, newest first. */
@Composable
fun ReceiveScreen(st: UiState) {
    val ctx = LocalContext.current
    var live by remember { mutableStateOf<List<MiniServer.TransferInfo>>(emptyList()) }
    var files by remember { mutableStateOf<List<Got>>(emptyList()) }
    var del by remember { mutableStateOf<List<Got>?>(null) }
    LaunchedEffect(Unit) {
        while (true) {
            live = ShareController.transfers().filter { it.done < it.files }
            files = withContext(Dispatchers.IO) { listGot(ShareController.inboxDir()) }
            delay(700)
        }
    }
    del?.let { d ->
        AlertDialog(
            onDismissRequest = { del = null },
            title = { Text(if (d.size == 1) "Delete ${d[0].file.name}?" else "Delete ${d.size} files?") },
            text = { Text("They are removed from this phone for good.") },
            confirmButton = { TextButton({ d.forEach { it.file.delete() }; d.map { it.file.parentFile }.distinct().forEach { p -> if (p?.list()?.isEmpty() == true) p.delete() }; files = files - d.toSet(); del = null }) { Text("Delete") } },
            dismissButton = { TextButton({ del = null }) { Text("Cancel") } },
        )
    }
    LazyColumn(Modifier.fillMaxSize().statusBarsPadding(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text("Receive", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, modifier = Modifier.semantics { heading() })
            Text(
                if (files.isEmpty()) "Files guests send you are saved here, in one folder per sender. Only you can see them."
                else "${files.size} ${if (files.size == 1) "file" else "files"} · ${Formatter.formatShortFileSize(ctx, files.sumOf { it.size })} · only you can see them",
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        items(live, key = { it.id }) { t ->
            SectionCard(Modifier.animateItem()) {
                Text("Receiving from ${t.from}", fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                val p = if (t.bytes > 0) (t.got.toFloat() / t.bytes).coerceIn(0f, 1f) else 0f
                LinearProgressIndicator({ p }, Modifier.fillMaxWidth())
                Text(
                    "${t.done} of ${t.files} files · ${Formatter.formatShortFileSize(ctx, t.got)} of ${Formatter.formatShortFileSize(ctx, t.bytes)} · ${(p * 100).toInt()}%",
                    style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        if (files.isEmpty() && live.isEmpty()) item {
            Text(
                if (st.running) "Nothing yet. Guests send files from Control Room on their page, and you accept each request."
                else "Start sharing on the Share tab so guests can send you files.",
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        files.groupBy { it.sender }.forEach { (sender, list) ->
            item(key = "h$sender") {
                Row(Modifier.fillMaxWidth().animateItem(), verticalAlignment = Alignment.CenterVertically) {
                    Text(sender, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    TextButton({ del = list }, colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)) { Text("Delete all") }
                }
            }
            items(list, key = { it.file.path }) { g ->
                SectionCard(Modifier.animateItem()) {
                    Text(g.file.name, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(
                        "${Formatter.formatShortFileSize(ctx, g.size)} · ${DateUtils.getRelativeTimeSpanString(g.time, System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS)}",
                        style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        TextButton({
                            try { ctx.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri(ctx, g.file), mime(g.file)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)) }
                            catch (e: Exception) { Toast.makeText(ctx, "No app can open this file. Try Share.", Toast.LENGTH_LONG).show() }
                        }) { Text("Open") }
                        TextButton({
                            try {
                                val i = Intent(Intent.ACTION_SEND).setType(mime(g.file)).putExtra(Intent.EXTRA_STREAM, uri(ctx, g.file)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                ctx.startActivity(Intent.createChooser(i, g.file.name))
                            } catch (e: Exception) { Toast.makeText(ctx, "Cannot share this file", Toast.LENGTH_LONG).show() }
                        }) { Text("Share") }
                        TextButton({ del = listOf(g) }, colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)) { Text("Delete") }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(8.dp)) }
    }
}
