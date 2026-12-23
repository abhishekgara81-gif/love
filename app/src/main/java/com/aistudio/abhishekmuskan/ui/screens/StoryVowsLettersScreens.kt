package com.aistudio.abhishekmuskan.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.LetterPoint
import com.aistudio.abhishekmuskan.data.LoveNote
import com.aistudio.abhishekmuskan.data.SharedLetterData
import com.aistudio.abhishekmuskan.ui.components.GoldOutlineButton
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.components.SectionHeader
import com.aistudio.abhishekmuskan.ui.theme.AbhiMuskanColors
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont

@Composable
fun StorySection(
    reactions: Map<Int, Int>,
    onReact: (Int) -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SectionHeader(
            symbol = "🪶",
            title = "Our Story",
            subtitle = "Pehli nazar se lekar aaj tak, hamari har ek heartbeat ka safar.",
            darkSurface = true
        )

        AppDefaults.timeline.forEach { item ->
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = palette.lightBg,
                border = BorderStroke(1.5.dp, palette.luxuryGold.copy(alpha = 0.65f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = palette.primaryBg.copy(alpha = 0.1f)
                    ) {
                        Text(
                            text = item.badge,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = palette.primaryBg,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = item.title,
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 21.sp,
                        color = palette.primaryBg
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = item.desc,
                        style = MaterialTheme.typography.bodyMedium,
                        color = palette.lightText,
                        lineHeight = 21.sp
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Image(
                        painter = painterResource(id = item.imageRes),
                        contentDescription = item.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(4f / 3f)
                            .clip(RoundedCornerShape(14.dp))
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Surface(
                        onClick = { onReact(item.id) },
                        shape = RoundedCornerShape(999.dp),
                        color = palette.primaryBg,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("story_react_${item.id}")
                    ) {
                        Text(
                            text = "${item.reactionLabel}  ${reactions[item.id] ?: 0}",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.luxuryGold,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun VowsSection(
    sealedVowNums: Set<Int>,
    onToggleSeal: (Int) -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        SectionHeader(
            symbol = "📜",
            title = "Abhishek Ke 7 Pavitra Waade",
            subtitle = "Muskan ji ke liye mere dil ke 7 atut waade. Har waade par apna dil seal karein! 💍✨ (${sealedVowNums.size}/7 Sealed)",
            darkSurface = true
        )

        AppDefaults.vows.forEach { vow ->
            val sealed = sealedVowNums.contains(vow.num)
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = if (sealed) palette.secondaryBg else palette.cardBg,
                border = BorderStroke(
                    width = if (sealed) 2.dp else 1.dp,
                    color = if (sealed) palette.luxuryGold else palette.luxuryGoldGlow.copy(alpha = 0.55f)
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Waada #${vow.num}",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.luxuryGold,
                            fontWeight = FontWeight.Bold
                        )
                        Text(text = vow.icon, fontSize = 24.sp)
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = vow.title,
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp,
                        color = palette.ivoryText
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = vow.text,
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontSize = 18.sp,
                        lineHeight = 25.sp,
                        color = palette.mutedText
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                    Surface(
                        onClick = { onToggleSeal(vow.num) },
                        shape = RoundedCornerShape(999.dp),
                        color = if (sealed) palette.luxuryGold else Color.Transparent,
                        border = BorderStroke(1.5.dp, palette.luxuryGold),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("seal_vow_${vow.num}")
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Favorite,
                                contentDescription = null,
                                tint = if (sealed) palette.onGold else palette.luxuryGold,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = if (sealed) "Sealed Forever 💍" else "Seal With My Heart 💕",
                                style = MaterialTheme.typography.labelLarge,
                                color = if (sealed) palette.onGold else palette.luxuryGold
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ReasonsSection(
    onOpenReason: (Int, String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp)
    ) {
        SectionHeader(
            symbol = "💌",
            title = "Reasons I Choose You",
            subtitle = "Kisi bhi envelope par tap karein aur dekhein pyara sa sandesh! 🦋🎈",
            darkSurface = true
        )

        AppDefaults.reasons.chunked(2).forEachIndexed { rowIdx, pair ->
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 10.dp)
            ) {
                pair.forEachIndexed { colIdx, text ->
                    val number = rowIdx * 2 + colIdx + 1
                    Surface(
                        onClick = { onOpenReason(number, text) },
                        shape = RoundedCornerShape(16.dp),
                        color = palette.lightBg,
                        border = BorderStroke(1.dp, palette.luxuryGold),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("reason_env_$number")
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.padding(16.dp)
                        ) {
                            Text(text = if (number == 20) "👑" else "✉️", fontSize = 28.sp)
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = if (number == 20) "Ultimate Truth" else "Reason #$number",
                                fontFamily = PlayfairDisplayFont,
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = palette.primaryBg,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                text = "Tap to open",
                                style = MaterialTheme.typography.labelSmall,
                                color = palette.lightMuted
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun OpenWhenSection(
    onOpenLetter: (String, String, String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SectionHeader(
            symbol = "📬",
            title = "Open When... Letters",
            subtitle = "Jab bhi aapko meri zaroorat mehsoos ho, wahi khat kholiye jo aapke dil ko sukoon de sake. 💌✨",
            darkSurface = true
        )

        AppDefaults.openWhenLetters.forEach { item ->
            Surface(
                onClick = { onOpenLetter(item.icon, item.modalTitle, item.letter) },
                shape = RoundedCornerShape(20.dp),
                color = palette.cardBg,
                border = BorderStroke(1.dp, palette.luxuryGoldGlow),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("open_when_${item.key}")
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(16.dp)
                ) {
                    Text(text = item.icon, fontSize = 32.sp)
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = item.cardTitle,
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                            color = palette.luxuryGold
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = item.cardPreview,
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.mutedText
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Khat Kholein ✉️",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.rosePink,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun SharedLetterSection(
    letter: SharedLetterData,
    formattedCopyText: String,
    onAddPoint: (Boolean, String) -> Unit,
    onEditPoint: (Boolean, String, String) -> Unit,
    onDeletePoint: (Boolean, String) -> Unit,
    onShowToast: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val context = LocalContext.current
    var abhishekDraft by remember { mutableStateOf("") }
    var muskanDraft by remember { mutableStateOf("") }
    var editingTarget by remember { mutableStateOf<Triple<Boolean, String, String>?>(null) }
    var editDraft by remember { mutableStateOf("") }
    var deleteTarget by remember { mutableStateOf<Pair<Boolean, String>?>(null) }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp)
    ) {
        SectionHeader(
            symbol = "📜",
            title = "Hamara Sanjha Prem Patra",
            subtitle = "Ek hi pavitra khat jisme Abhishek aur Muskan dono apne dil ki baat points mein likh sakte hain. ✍️💕",
            darkSurface = true
        )

        Surface(
            shape = RoundedCornerShape(22.dp),
            color = AbhiMuskanColors.ParchmentBg,
            border = BorderStroke(2.dp, palette.luxuryGold),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                // Dark Wine & Gold Header
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.primaryBg)
                        .padding(18.dp)
                ) {
                    Text(
                        text = "OUR SHARED LETTER",
                        style = MaterialTheme.typography.labelMedium,
                        color = palette.luxuryGold,
                        letterSpacing = 2.sp
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Do Jism, Ek Jaan — Abhishek & Muskan Ji",
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                        color = palette.ivoryText,
                        textAlign = TextAlign.Center
                    )
                    letter.updatedAt?.let {
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Last saved: ${it.take(16).replace('T', ' ')}",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.rosePink
                        )
                    }
                }

                Column(modifier = Modifier.padding(16.dp)) {
                    LetterAuthorBlock(
                        heading = "💖 Abhishek Ki Taraf Se",
                        bullet = "♡",
                        points = letter.abhishekPoints,
                        emptyText = "Abhishek ne abhi yahan kuch nahi likha hai.",
                        draft = abhishekDraft,
                        placeholder = "Abhishek apna naya point yahan likhein...",
                        onDraftChange = { abhishekDraft = it },
                        onAdd = {
                            if (abhishekDraft.isNotBlank()) {
                                onAddPoint(false, abhishekDraft)
                                abhishekDraft = ""
                            }
                        },
                        onEdit = { pt ->
                            editingTarget = Triple(false, pt.id, pt.text)
                            editDraft = pt.text
                        },
                        onDelete = { pt -> deleteTarget = false to pt.id }
                    )

                    Spacer(modifier = Modifier.height(16.dp))
                    HorizontalDivider(color = palette.luxuryGold.copy(alpha = 0.45f))
                    Spacer(modifier = Modifier.height(16.dp))

                    LetterAuthorBlock(
                        heading = "🌸 Muskan Ji Ki Taraf Se",
                        bullet = "✿",
                        points = letter.muskanPoints,
                        emptyText = "Muskan ji ne abhi yahan kuch nahi likha hai.",
                        draft = muskanDraft,
                        placeholder = "Muskan ji apna naya point yahan likhein...",
                        onDraftChange = { muskanDraft = it },
                        onAdd = {
                            if (muskanDraft.isNotBlank()) {
                                onAddPoint(true, muskanDraft)
                                muskanDraft = ""
                            }
                        },
                        onEdit = { pt ->
                            editingTarget = Triple(true, pt.id, pt.text)
                            editDraft = pt.text
                        },
                        onDelete = { pt -> deleteTarget = true to pt.id }
                    )

                    Spacer(modifier = Modifier.height(18.dp))
                    GoldOutlineButton(
                        text = "📋 Copy Poora Khat",
                        darkSurface = false,
                        onClick = {
                            val cb = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                            cb?.setPrimaryClip(ClipData.newPlainText("Shared Love Letter", formattedCopyText))
                            onShowToast("Poora khat copy ho gaya! 💕")
                        },
                        modifier = Modifier.fillMaxWidth(),
                        testTag = "copy_letter_btn"
                    )
                }
            }
        }
    }

    editingTarget?.let { (isMuskan, pointId, _) ->
        AlertDialog(
            onDismissRequest = { editingTarget = null },
            title = { Text("Edit Letter Entry") },
            text = {
                OutlinedTextField(
                    value = editDraft,
                    onValueChange = { editDraft = it },
                    modifier = Modifier.fillMaxWidth(),
                    maxLines = 4
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    onEditPoint(isMuskan, pointId, editDraft)
                    editingTarget = null
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { editingTarget = null }) { Text("Cancel") }
            }
        )
    }

    deleteTarget?.let { (isMuskan, pointId) ->
        AlertDialog(
            onDismissRequest = { deleteTarget = null },
            title = { Text("Remove Point?") },
            text = { Text("Is point ko prem patra se hataana hai?") },
            confirmButton = {
                TextButton(onClick = {
                    onDeletePoint(isMuskan, pointId)
                    deleteTarget = null
                }) { Text("Remove", color = AbhiMuskanColors.DangerRed) }
            },
            dismissButton = {
                TextButton(onClick = { deleteTarget = null }) { Text("Cancel") }
            }
        )
    }
}

@Composable
private fun LetterAuthorBlock(
    heading: String,
    bullet: String,
    points: List<LetterPoint>,
    emptyText: String,
    draft: String,
    placeholder: String,
    onDraftChange: (String) -> Unit,
    onAdd: () -> Unit,
    onEdit: (LetterPoint) -> Unit,
    onDelete: (LetterPoint) -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            text = heading,
            fontFamily = PlayfairDisplayFont,
            fontWeight = FontWeight.Bold,
            fontSize = 18.sp,
            color = palette.primaryBg
        )
        if (points.isEmpty()) {
            Text(text = emptyText, style = MaterialTheme.typography.bodySmall, color = palette.lightMuted)
        } else {
            points.forEach { pt ->
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, palette.luxuryGold.copy(alpha = 0.4f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Row(verticalAlignment = Alignment.Top) {
                            Text(text = bullet, color = palette.roseDeep, fontSize = 16.sp)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = pt.text,
                                style = MaterialTheme.typography.bodyMedium,
                                color = AbhiMuskanColors.ParchmentInk,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = if (pt.updatedAt != null) "${pt.date} (Edited)" else pt.date,
                                style = MaterialTheme.typography.labelSmall,
                                color = palette.lightMuted
                            )
                            Row {
                                IconButton(onClick = { onEdit(pt) }) {
                                    Icon(Icons.Rounded.Edit, contentDescription = "Edit entry", tint = palette.primaryBg, modifier = Modifier.size(18.dp))
                                }
                                IconButton(onClick = { onDelete(pt) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Remove entry", tint = AbhiMuskanColors.DangerRed, modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }
                }
            }
        }
        OutlinedTextField(
            value = draft,
            onValueChange = onDraftChange,
            placeholder = { Text(placeholder, color = palette.lightMuted) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = Color.White,
                unfocusedContainerColor = Color.White,
                focusedTextColor = AbhiMuskanColors.ParchmentInk,
                unfocusedTextColor = AbhiMuskanColors.ParchmentInk,
                focusedBorderColor = palette.luxuryGold,
                unfocusedBorderColor = palette.rosePink
            ),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )
        LuxuryGoldButton(text = "+ Point Jodein", onClick = onAdd)
    }
}

@Composable
fun LoveNotesSection(
    notes: List<LoveNote>,
    onAddNote: (String, String, String) -> Unit,
    onEditNote: (String, String) -> Unit,
    onDeleteNote: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    var draft by remember { mutableStateOf("") }
    var author by remember { mutableStateOf("Abhishek") }
    var colorKey by remember { mutableStateOf("note-pink") }
    var editingNote by remember { mutableStateOf<LoveNote?>(null) }
    var editDraft by remember { mutableStateOf("") }
    var deleteNote by remember { mutableStateOf<LoveNote?>(null) }

    val colorMap = listOf(
        "note-pink" to AbhiMuskanColors.NotePink,
        "note-yellow" to AbhiMuskanColors.NoteYellow,
        "note-blue" to AbhiMuskanColors.NoteBlue,
        "note-green" to AbhiMuskanColors.NoteGreen
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SectionHeader(
            symbol = "📌",
            title = "Hum Dono Ke Dil Ki Baatein",
            subtitle = "Is virtual board par Abhishek ya Muskan apne pyaar bhare sticky notes chhod sakte hain! 📝💕",
            darkSurface = true
        )

        // Notes Grid
        notes.chunked(2).forEach { pair ->
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                pair.forEach { note ->
                    val bg = colorMap.firstOrNull { it.first == note.color }?.second ?: AbhiMuskanColors.NotePink
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = bg,
                        shadowElevation = 4.dp,
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(
                                text = "📌",
                                fontSize = 14.sp,
                                modifier = Modifier.align(Alignment.CenterHorizontally)
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = note.text,
                                style = MaterialTheme.typography.bodyMedium,
                                color = AbhiMuskanColors.NoteText,
                                fontWeight = FontWeight.Medium
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "— ${note.author}",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = palette.primaryBg
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End
                            ) {
                                IconButton(onClick = {
                                    editingNote = note
                                    editDraft = note.text
                                }) {
                                    Icon(Icons.Rounded.Edit, contentDescription = "Edit note", tint = palette.primaryBg, modifier = Modifier.size(16.dp))
                                }
                                IconButton(onClick = { deleteNote = note }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Delete note", tint = AbhiMuskanColors.DangerRed, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }
                if (pair.size == 1) Spacer(modifier = Modifier.weight(1f))
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        // Add Note Card
        Surface(
            shape = RoundedCornerShape(18.dp),
            color = palette.cardBg,
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { if (it.length <= 140) draft = it },
                    placeholder = { Text("Yahan apna pyara sa note likhein...") },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = AbhiMuskanColors.NoteText,
                        unfocusedTextColor = AbhiMuskanColors.NoteText
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().testTag("new_note_input")
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Abhishek", "Muskan").forEach { name ->
                        Surface(
                            onClick = { author = name },
                            shape = RoundedCornerShape(999.dp),
                            color = if (author == name) palette.luxuryGold else palette.primaryBg,
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Text(
                                text = "From: $name",
                                style = MaterialTheme.typography.labelMedium,
                                color = if (author == name) palette.onGold else palette.ivoryText,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                            )
                        }
                    }
                }
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    colorMap.forEach { (key, col) ->
                        Box(
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .size(34.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(col)
                                .border(
                                    width = if (colorKey == key) 2.5.dp else 1.dp,
                                    color = if (colorKey == key) palette.luxuryGold else Color.Gray,
                                    shape = RoundedCornerShape(8.dp)
                                )
                                .clickable { colorKey = key }
                        )
                    }
                }
                LuxuryGoldButton(
                    text = "Board Par Pin Karein 📌",
                    onClick = {
                        if (draft.isNotBlank()) {
                            onAddNote(draft, author, colorKey)
                            draft = ""
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    testTag = "pin_note_btn"
                )
            }
        }
    }

    editingNote?.let { note ->
        AlertDialog(
            onDismissRequest = { editingNote = null },
            title = { Text("Edit Sticky Note") },
            text = {
                OutlinedTextField(value = editDraft, onValueChange = { if (it.length <= 140) editDraft = it })
            },
            confirmButton = {
                TextButton(onClick = {
                    onEditNote(note.id, editDraft)
                    editingNote = null
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { editingNote = null }) { Text("Cancel") }
            }
        )
    }

    deleteNote?.let { note ->
        AlertDialog(
            onDismissRequest = { deleteNote = null },
            title = { Text("Delete Note?") },
            text = { Text("Is sticky note ko board se hataana hai?") },
            confirmButton = {
                TextButton(onClick = {
                    onDeleteNote(note.id)
                    deleteNote = null
                }) { Text("Delete", color = AbhiMuskanColors.DangerRed) }
            },
            dismissButton = {
                TextButton(onClick = { deleteNote = null }) { Text("Cancel") }
            }
        )
    }
}
