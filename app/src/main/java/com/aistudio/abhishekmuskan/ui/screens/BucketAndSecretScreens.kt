package com.aistudio.abhishekmuskan.ui.screens

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.R
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.BucketItem
import com.aistudio.abhishekmuskan.ui.components.GoldOutlineButton
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.components.SectionHeader
import com.aistudio.abhishekmuskan.ui.theme.AbhiMuskanColors
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.MarckScriptFont
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont

@Composable
fun BucketListSection(
    items: List<BucketItem>,
    onAddDream: (String) -> Unit,
    onToggleDream: (String) -> Unit,
    onDeleteDream: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    var draft by remember { mutableStateOf("") }
    var deleteTarget by remember { mutableStateOf<BucketItem?>(null) }
    val doneCount = items.count { it.done }
    val pct = if (items.isEmpty()) 0 else (doneCount * 100 / items.size)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SectionHeader(
            symbol = "✈️",
            title = "Hamare Sapne & Bucket List",
            subtitle = "Wo saare khwab jo hum dono milkar sach karenge. Naya sapna jodiye aur jo poora ho use tick kijiye! 🏡💍",
            darkSurface = true
        )

        Surface(
            shape = RoundedCornerShape(18.dp),
            color = palette.lightBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Dreams Achieved Progress",
                        style = MaterialTheme.typography.titleSmall,
                        color = palette.primaryBg
                    )
                    Text(
                        text = "$pct%",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.roseDeep
                    )
                }
                LinearProgressIndicator(
                    progress = { pct / 100f },
                    color = palette.primaryBg,
                    trackColor = palette.rosePink.copy(alpha = 0.35f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(10.dp)
                        .clip(RoundedCornerShape(5.dp))
                )

                HorizontalDivider(color = palette.luxuryGold.copy(alpha = 0.35f))

                if (items.isEmpty()) {
                    Text(
                        text = "Abhi koi sapna nahi hai — neeche se apna pehla sapna jodein!",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.lightMuted
                    )
                } else {
                    items.forEach { item ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (item.done) Color(0xFFEAF7EE) else Color.White)
                                .padding(horizontal = 4.dp, vertical = 2.dp)
                        ) {
                            Checkbox(
                                checked = item.done,
                                onCheckedChange = { onToggleDream(item.id) },
                                colors = CheckboxDefaults.colors(
                                    checkedColor = AbhiMuskanColors.SuccessGreen,
                                    uncheckedColor = palette.primaryBg
                                )
                            )
                            Text(
                                text = item.text,
                                style = MaterialTheme.typography.bodyMedium,
                                color = palette.lightText,
                                textDecoration = if (item.done) TextDecoration.LineThrough else TextDecoration.None,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(onClick = { deleteTarget = item }) {
                                Icon(
                                    Icons.Rounded.Delete,
                                    contentDescription = "Delete dream",
                                    tint = AbhiMuskanColors.DangerRed,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = { Text("Hamara ek aur naya sapna likhein...") },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = palette.lightText,
                        unfocusedTextColor = palette.lightText
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().testTag("new_dream_input")
                )
                LuxuryGoldButton(
                    text = "+ Sapna Jodein",
                    onClick = {
                        if (draft.isNotBlank()) {
                            onAddDream(draft)
                            draft = ""
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    testTag = "add_dream_btn"
                )
            }
        }
    }

    deleteTarget?.let { item ->
        AlertDialog(
            onDismissRequest = { deleteTarget = null },
            title = { Text("Remove Dream?") },
            text = { Text("Is sapne ko bucket list se hataana hai?") },
            confirmButton = {
                TextButton(onClick = {
                    onDeleteDream(item.id)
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
fun SecretVaultSection(
    secretUnlocked: Boolean,
    heartbeatCount: Int,
    onUnlock: () -> Unit,
    onSendPulse: () -> Unit,
    onExportBackupJson: () -> String,
    onShowToast: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val context = LocalContext.current

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SectionHeader(
            symbol = "🗝️",
            title = "Our Secret Room",
            subtitle = "“Ek aakhri khazana jo sirf unke liye hai jo meri poori duniya hain.”",
            darkSurface = true
        )

        if (!secretUnlocked) {
            LuxuryGoldButton(
                text = "Tap to Unlock Abhishek’s Final Heartbeat 💖",
                onClick = onUnlock,
                modifier = Modifier.fillMaxWidth(),
                testTag = "unlock_secret_btn"
            )
        } else {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = palette.cardBg,
                border = BorderStroke(2.dp, palette.luxuryGold),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(20.dp)
                ) {
                    Text("❤️", fontSize = 38.sp)
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = AppDefaults.SECRET_MESSAGE,
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontSize = 19.sp,
                        lineHeight = 27.sp,
                        color = palette.ivoryText,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "— Forever Yours, Abhishek Singh",
                        style = MaterialTheme.typography.titleSmall,
                        color = palette.luxuryGold
                    )
                }
            }

            // Official Royal Certificate of Eternal Love
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = AbhiMuskanColors.ParchmentBg,
                border = BorderStroke(3.dp, palette.luxuryGold),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .padding(8.dp)
                        .border(1.dp, palette.luxuryGold.copy(alpha = 0.7f), RoundedCornerShape(12.dp))
                        .padding(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(AppDefaults.CERT_SANCTITY_DATE, style = MaterialTheme.typography.labelSmall, color = palette.primaryBg, fontWeight = FontWeight.Bold)
                        Text("👑 SACRED", style = MaterialTheme.typography.labelSmall, color = palette.roseDeep, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text("👑", fontSize = 30.sp)
                    Text(
                        text = "CERTIFICATE OF ETERNAL LOVE",
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                        color = palette.primaryBg,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = AppDefaults.CERT_HINDI_TITLE,
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.roseDeep,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "Abhishek Singh  ❦  Muskan Ji",
                        fontFamily = MarckScriptFont,
                        fontSize = 26.sp,
                        color = palette.primaryBg,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = AppDefaults.CERT_DECLARATION,
                        style = MaterialTheme.typography.bodySmall,
                        color = AbhiMuskanColors.ParchmentInk,
                        textAlign = TextAlign.Center,
                        lineHeight = 18.sp
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color(0xFFF6EBD5),
                        border = BorderStroke(1.dp, palette.luxuryGold.copy(0.6f))
                    ) {
                        Text(
                            text = AppDefaults.CERT_QUOTE,
                            style = MaterialTheme.typography.bodySmall,
                            fontStyle = FontStyle.Italic,
                            color = palette.primaryBg,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                    Spacer(modifier = Modifier.height(14.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                            Image(
                                painter = painterResource(id = R.drawable.abhishek_signature),
                                contentDescription = "Abhishek Singh Signature",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier.height(38.dp).fillMaxWidth()
                            )
                            HorizontalDivider(color = palette.primaryBg)
                            Text("ABHISHEK SINGH", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = palette.primaryBg)
                        }
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .padding(horizontal = 8.dp)
                                .size(58.dp)
                                .clip(CircleShape)
                                .background(palette.luxuryGold)
                                .border(2.dp, Color(0xFF7D5A0E), CircleShape)
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("❤️", fontSize = 14.sp)
                                Text("∞", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = palette.onGold)
                            }
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                            Text("Muskan Ji ♡", fontFamily = MarckScriptFont, fontSize = 20.sp, color = palette.primaryBg)
                            HorizontalDivider(color = palette.primaryBg)
                            Text("MUSKAN JI", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = palette.primaryBg)
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "REG NO: ${AppDefaults.CERT_REG_NO}",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.lightMuted
                    )
                }
            }

            LuxuryGoldButton(
                text = "📥 Download Official Certificate (HD)",
                onClick = {
                    val saved = saveCertificateToGallery(context)
                    onShowToast(if (saved) "Certificate saved to Pictures/AbhiMuskan! 👑" else "Could not save certificate.")
                },
                modifier = Modifier.fillMaxWidth(),
                testTag = "download_cert_btn"
            )

            LuxuryGoldButton(
                text = "💓 Muskan Ki Dhadkan Abhishek Ko Bhejein",
                onClick = onSendPulse,
                modifier = Modifier.fillMaxWidth(),
                testTag = "send_pulse_btn"
            )
            Text(
                text = "Heartbeats sent to Abhishek: $heartbeatCount",
                style = MaterialTheme.typography.labelLarge,
                color = palette.rosePink
            )

            GoldOutlineButton(
                text = "Export Local Backup (JSON)",
                onClick = {
                    val json = onExportBackupJson()
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "application/json"
                        putExtra(Intent.EXTRA_SUBJECT, "Abhi & Muskan Backup")
                        putExtra(Intent.EXTRA_TEXT, json)
                    }
                    context.startActivity(Intent.createChooser(intent, "Export Backup JSON"))
                },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

private fun saveCertificateToGallery(context: Context): Boolean {
    return try {
        val bmp = BitmapFactory.decodeResource(context.resources, R.drawable.official_love_certificate) ?: return false
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, "Abhishek_Muskan_Official_Love_Certificate.png")
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AbhiMuskan")
            }
        }
        val uri = context.contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return false
        context.contentResolver.openOutputStream(uri)?.use { stream ->
            bmp.compress(Bitmap.CompressFormat.PNG, 100, stream)
        } ?: return false
        true
    } catch (_: Exception) {
        false
    }
}
