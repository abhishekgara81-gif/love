package com.aistudio.abhishekmuskan.ui.screens

import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas as AndroidCanvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Paint
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.widget.VideoView
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AddPhotoAlternate
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RotateRight
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix as ComposeColorMatrix
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import com.aistudio.abhishekmuskan.R
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.GalleryPhoto
import com.aistudio.abhishekmuskan.ui.components.GoldOutlineButton
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.components.PhotoContent
import com.aistudio.abhishekmuskan.ui.components.SectionHeader
import com.aistudio.abhishekmuskan.ui.theme.AbhiMuskanColors
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.MarckScriptFont
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont

@Composable
fun MuseumSection(
    photos: List<GalleryPhoto>,
    onAddPhoto: (Uri, String, String, String) -> Unit,
    onDeleteUserPhoto: (String) -> Unit,
    onToggleFavorite: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val context = LocalContext.current
    var viewerPhoto by remember { mutableStateOf<GalleryPhoto?>(null) }
    var isVideoPlaying by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            onAddPhoto(uri, "Hamari nayi pyaari yaad 💕", "Uploaded", "Memories")
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        SectionHeader(
            symbol = "🏛️",
            title = "Our Private Museum",
            subtitle = "Aam gallery nahi, ye hamari yaadon ka khazana hai. Phone se nayi photos add karein!",
            darkSurface = true
        )

        LuxuryGoldButton(
            text = "📸 Hamari Nayi Photo Jodein",
            onClick = {
                picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
            },
            modifier = Modifier.fillMaxWidth(),
            testTag = "add_gallery_photo_btn"
        )

        photos.chunked(2).forEach { pair ->
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                pair.forEach { photo ->
                    Surface(
                        onClick = { viewerPhoto = photo },
                        shape = RoundedCornerShape(16.dp),
                        color = palette.cardBg,
                        border = BorderStroke(1.dp, palette.luxuryGoldGlow.copy(alpha = 0.6f)),
                        modifier = Modifier.weight(1f)
                    ) {
                        Column {
                            Box {
                                PhotoContent(
                                    photo = photo,
                                    contentDescription = photo.caption,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .aspectRatio(1f)
                                )
                                IconButton(
                                    onClick = { onToggleFavorite(photo.id) },
                                    modifier = Modifier.align(Alignment.TopEnd)
                                ) {
                                    Icon(
                                        imageVector = if (photo.isFavorite) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                                        contentDescription = "Favorite photo",
                                        tint = if (photo.isFavorite) Color(0xFFFF5C8D) else Color.White
                                    )
                                }
                            }
                            Text(
                                text = photo.caption,
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.ivoryText,
                                maxLines = 2,
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }
                }
                if (pair.size == 1) Spacer(modifier = Modifier.weight(1f))
            }
        }

        // Video Exhibit (love9.mp4)
        Spacer(modifier = Modifier.height(6.dp))
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = palette.cardBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(14.dp)
            ) {
                Text(
                    text = "🎥 Moving Memory Exhibit",
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    color = palette.luxuryGold
                )
                Spacer(modifier = Modifier.height(10.dp))
                val videoUri = remember { Uri.parse("android.resource://${context.packageName}/${R.raw.love9}") }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(230.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.Black)
                ) {
                    AndroidView(
                        factory = { ctx ->
                            VideoView(ctx).apply {
                                setVideoURI(videoUri)
                                setOnPreparedListener { mp -> mp.isLooping = true }
                                setOnCompletionListener { isVideoPlaying = false }
                            }
                        },
                        update = { vv ->
                            if (isVideoPlaying && !vv.isPlaying) vv.start()
                            else if (!isVideoPlaying && vv.isPlaying) vv.pause()
                        },
                        modifier = Modifier.fillMaxSize()
                    )
                    Surface(
                        onClick = { isVideoPlaying = !isVideoPlaying },
                        shape = CircleShape,
                        color = palette.primaryBg.copy(alpha = 0.72f),
                        border = BorderStroke(1.5.dp, palette.luxuryGold),
                        modifier = Modifier
                            .align(Alignment.Center)
                            .size(56.dp)
                            .testTag("video_play_toggle")
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (isVideoPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                contentDescription = if (isVideoPlaying) "Pause video" else "Play video",
                                tint = palette.luxuryGold,
                                modifier = Modifier.size(30.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "“A moving memory, captures the pure love we share.” 🎥",
                    fontFamily = CormorantGaramondFont,
                    fontStyle = FontStyle.Italic,
                    fontSize = 16.sp,
                    color = palette.mutedText,
                    textAlign = TextAlign.Center
                )
            }
        }
    }

    viewerPhoto?.let { photo ->
        Dialog(onDismissRequest = { viewerPhoto = null }) {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = palette.cardBg,
                border = BorderStroke(1.5.dp, palette.luxuryGold),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = photo.album,
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.luxuryGold
                        )
                        Row {
                            if (photo.isUserAdded) {
                                IconButton(onClick = {
                                    onDeleteUserPhoto(photo.id)
                                    viewerPhoto = null
                                }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Delete photo", tint = AbhiMuskanColors.DangerRed)
                                }
                            }
                            IconButton(onClick = { viewerPhoto = null }) {
                                Icon(Icons.Rounded.Close, contentDescription = "Close viewer", tint = palette.ivoryText)
                            }
                        }
                    }
                    PhotoContent(
                        photo = photo,
                        contentDescription = photo.caption,
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(340.dp)
                            .clip(RoundedCornerShape(14.dp))
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = photo.caption,
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontSize = 19.sp,
                        color = palette.ivoryText,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }
}

@Composable
fun PolaroidBoothSection(
    photos: List<GalleryPhoto>,
    onShowToast: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val context = LocalContext.current
    var selectedPhoto by remember { mutableStateOf(photos.firstOrNull() ?: AppDefaults.bundledGallery.first()) }
    var caption by remember(selectedPhoto) { mutableStateOf(selectedPhoto.polaroidCaption) }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp)
    ) {
        SectionHeader(
            symbol = "📷",
            title = "Hamari Polaroid Photo Booth",
            subtitle = "Apni favourite photo chuniye, vintage polaroid frame lagayein aur phone mein save karein! 🖼️💕",
            darkSurface = true
        )

        // Vintage Polaroid Frame
        Surface(
            shape = RoundedCornerShape(6.dp),
            color = Color(0xFFFFFCF6),
            shadowElevation = 12.dp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp)
                .rotate(-1.2f)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 18.dp, bottom = 22.dp)
            ) {
                Box(
                    modifier = Modifier
                        .width(84.dp)
                        .height(16.dp)
                        .clip(RoundedCornerShape(3.dp))
                        .background(Color(0x88F3D17A))
                )
                Spacer(modifier = Modifier.height(10.dp))
                PhotoContent(
                    photo = selectedPhoto,
                    contentDescription = caption,
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(1f)
                        .clip(RoundedCornerShape(4.dp))
                )
                Spacer(modifier = Modifier.height(14.dp))
                Text(
                    text = caption,
                    fontFamily = MarckScriptFont,
                    fontSize = 22.sp,
                    color = palette.primaryBg,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(6.dp))
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = Color.Transparent,
                    border = BorderStroke(1.5.dp, palette.roseDeep)
                ) {
                    Text(
                        text = "APPROVED BY LOVE 💍",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.roseDeep,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Photo selector strip
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            photos.forEach { photo ->
                val isSel = photo.id == selectedPhoto.id
                PhotoContent(
                    photo = photo,
                    contentDescription = photo.caption,
                    modifier = Modifier
                        .size(64.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .border(
                            width = if (isSel) 3.dp else 1.dp,
                            color = if (isSel) palette.luxuryGold else Color.White.copy(alpha = 0.4f),
                            shape = RoundedCornerShape(10.dp)
                        )
                        .clickable { selectedPhoto = photo }
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))
        OutlinedTextField(
            value = caption,
            onValueChange = { caption = it },
            label = { Text("Polaroid Caption") },
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = Color.White,
                unfocusedContainerColor = Color.White,
                focusedTextColor = palette.primaryBg,
                unfocusedTextColor = palette.primaryBg
            ),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(14.dp))
        LuxuryGoldButton(
            text = "📥 Save Polaroid to Gallery",
            onClick = {
                val ok = savePolaroidToMediaStore(context, selectedPhoto, caption)
                onShowToast(if (ok) "Polaroid saved to Pictures/AbhiMuskan! 💕" else "Save failed — try another photo.")
            },
            modifier = Modifier.fillMaxWidth(),
            testTag = "save_polaroid_btn"
        )
    }
}

@Composable
fun CreativeStudioSection(
    photos: List<GalleryPhoto>,
    albums: List<String>,
    onAddAlbum: (String) -> Unit,
    onToggleFavorite: (String) -> Unit,
    onShowToast: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val context = LocalContext.current
    var activeTab by remember { mutableIntStateOf(0) }
    var selectedPhoto by remember { mutableStateOf(photos.firstOrNull() ?: AppDefaults.bundledGallery.first()) }
    var selectedFilterIdx by remember { mutableIntStateOf(0) }
    var brightness by remember { mutableFloatStateOf(0f) }
    var contrast by remember { mutableFloatStateOf(1f) }
    var saturation by remember { mutableFloatStateOf(1f) }
    var rotation by remember { mutableFloatStateOf(0f) }
    var selectedTemplateIdx by remember { mutableIntStateOf(0) }
    var memSearch by remember { mutableStateOf("") }
    var memFavOnly by remember { mutableStateOf(false) }
    var newAlbumName by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        SectionHeader(
            symbol = "🎬",
            title = "Creative Studio",
            subtitle = "10 live filters, 12 romantic collage templates & memories organizer.",
            darkSurface = true
        )

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            listOf("🎨 Editor", "🧩 Collage", "🖼️ Memories").forEachIndexed { idx, label ->
                Surface(
                    onClick = { activeTab = idx },
                    shape = RoundedCornerShape(999.dp),
                    color = if (activeTab == idx) palette.luxuryGold else palette.cardBg,
                    border = BorderStroke(1.dp, palette.luxuryGoldGlow),
                    modifier = Modifier
                        .weight(1f)
                        .minimumInteractiveComponentSize()
                ) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = if (activeTab == idx) palette.onGold else palette.ivoryText,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(vertical = 10.dp)
                    )
                }
            }
        }

        when (activeTab) {
            0 -> {
                val filter = AppDefaults.studioFilters[selectedFilterIdx]
                val finalSat = (filter.saturation * saturation).coerceIn(0f, 2f)
                val finalCon = (filter.contrast * contrast).coerceIn(0.4f, 2f)
                val finalBri = filter.brightness + brightness
                val composeFilter = remember(finalSat, finalCon, finalBri) {
                    val cm = ComposeColorMatrix().apply { setToSaturation(finalSat) }
                    val vals = cm.values
                    vals[0] *= finalCon; vals[6] *= finalCon; vals[12] *= finalCon
                    val offset = (1f - finalCon) * 128f + finalBri
                    vals[4] += offset; vals[9] += offset; vals[14] += offset
                    ColorFilter.colorMatrix(cm)
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(1f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(Color.Black)
                        .border(1.5.dp, palette.luxuryGold, RoundedCornerShape(18.dp))
                ) {
                    PhotoContent(
                        photo = selectedPhoto,
                        contentDescription = "Edited preview",
                        colorFilter = composeFilter,
                        modifier = Modifier
                            .fillMaxSize()
                            .rotate(rotation)
                    )
                    if (filter.tintAlpha > 0f) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color(filter.tintHex).copy(alpha = filter.tintAlpha))
                        )
                    }
                }

                // Filter chips
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    AppDefaults.studioFilters.forEachIndexed { idx, f ->
                        Surface(
                            onClick = { selectedFilterIdx = idx },
                            shape = RoundedCornerShape(999.dp),
                            color = if (selectedFilterIdx == idx) palette.luxuryGold else palette.cardBg,
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Text(
                                text = f.name,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (selectedFilterIdx == idx) palette.onGold else palette.ivoryText,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp)
                            )
                        }
                    }
                }

                // Photo chooser
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    photos.forEach { photo ->
                        PhotoContent(
                            photo = photo,
                            contentDescription = photo.caption,
                            modifier = Modifier
                                .size(54.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .border(
                                    if (photo.id == selectedPhoto.id) 2.5.dp else 1.dp,
                                    if (photo.id == selectedPhoto.id) palette.luxuryGold else Color.White.copy(0.3f),
                                    RoundedCornerShape(8.dp)
                                )
                                .clickable { selectedPhoto = photo }
                        )
                    }
                }

                // Sliders
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = palette.cardBg,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        SliderRow("Brightness", brightness, -60f..60f) { brightness = it }
                        SliderRow("Contrast", contrast, 0.5f..1.8f) { contrast = it }
                        SliderRow("Saturation", saturation, 0f..2f) { saturation = it }
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            GoldOutlineButton(
                                text = "Rotate 90°",
                                onClick = { rotation = (rotation + 90f) % 360f },
                                modifier = Modifier.weight(1f)
                            )
                            LuxuryGoldButton(
                                text = "Reset",
                                onClick = {
                                    brightness = 0f; contrast = 1f; saturation = 1f; rotation = 0f; selectedFilterIdx = 0
                                    onShowToast("Editor reset!")
                                },
                                modifier = Modifier.weight(0.75f)
                            )
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        LuxuryGoldButton(
                            text = "Save Edited Copy",
                            onClick = {
                                val ok = saveFilteredCopy(context, selectedPhoto, finalSat, finalCon, finalBri, rotation)
                                onShowToast(if (ok) "Edited photo saved to gallery! ✨" else "Could not save copy.")
                            },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            1 -> {
                val template = AppDefaults.collageTemplates[selectedTemplateIdx]
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = palette.primaryBg,
                    border = BorderStroke(2.dp, palette.luxuryGold),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.padding(14.dp)
                    ) {
                        Text(
                            text = template.defaultTitle,
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 20.sp,
                            color = palette.luxuryGold
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        val collagePhotos = photos.take(template.maxPhotos.coerceAtMost(6))
                        collagePhotos.chunked(if (collagePhotos.size <= 2) 2 else 3).forEach { row ->
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 6.dp)
                            ) {
                                row.forEach { p ->
                                    PhotoContent(
                                        photo = p,
                                        contentDescription = p.caption,
                                        modifier = Modifier
                                            .weight(1f)
                                            .aspectRatio(1f)
                                            .clip(
                                                if (template.id.contains("heart")) CircleShape
                                                else RoundedCornerShape(10.dp)
                                            )
                                            .border(
                                                1.5.dp,
                                                palette.luxuryGold.copy(alpha = 0.7f),
                                                if (template.id.contains("heart")) CircleShape else RoundedCornerShape(10.dp)
                                            )
                                    )
                                }
                            }
                        }
                        Text(
                            text = "1 June 2024 • Forever Together",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.rosePink
                        )
                    }
                }
                Text(
                    text = "12 Romantic Collage Templates:",
                    style = MaterialTheme.typography.titleSmall,
                    color = palette.luxuryGold
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    AppDefaults.collageTemplates.forEachIndexed { idx, tpl ->
                        Surface(
                            onClick = { selectedTemplateIdx = idx },
                            shape = RoundedCornerShape(999.dp),
                            color = if (selectedTemplateIdx == idx) palette.luxuryGold else palette.cardBg,
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Text(
                                text = tpl.label,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (selectedTemplateIdx == idx) palette.onGold else palette.ivoryText,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp)
                            )
                        }
                    }
                }
            }

            2 -> {
                OutlinedTextField(
                    value = memSearch,
                    onValueChange = { memSearch = it },
                    placeholder = { Text("Search memories...") },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = palette.primaryBg,
                        unfocusedTextColor = palette.primaryBg
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Surface(
                        onClick = { memFavOnly = !memFavOnly },
                        shape = RoundedCornerShape(999.dp),
                        color = if (memFavOnly) palette.luxuryGold else palette.cardBg,
                        modifier = Modifier.minimumInteractiveComponentSize()
                    ) {
                        Text(
                            text = if (memFavOnly) "❤️ Favourites Only" else "All Photos (${photos.size})",
                            style = MaterialTheme.typography.labelMedium,
                            color = if (memFavOnly) palette.onGold else palette.ivoryText,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp)
                        )
                    }
                }
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    albums.forEach { alb ->
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = palette.secondaryBg,
                            border = BorderStroke(1.dp, palette.luxuryGoldGlow)
                        ) {
                            Text(
                                text = "📁 $alb",
                                style = MaterialTheme.typography.labelSmall,
                                color = palette.ivoryText,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                            )
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = newAlbumName,
                        onValueChange = { newAlbumName = it },
                        placeholder = { Text("New album name") },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color.White,
                            unfocusedContainerColor = Color.White,
                            focusedTextColor = palette.primaryBg,
                            unfocusedTextColor = palette.primaryBg
                        ),
                        modifier = Modifier.weight(1f)
                    )
                    LuxuryGoldButton(text = "+ Add", onClick = {
                        if (newAlbumName.isNotBlank()) {
                            onAddAlbum(newAlbumName)
                            newAlbumName = ""
                        }
                    })
                }
                val filtered = photos.filter {
                    (!memFavOnly || it.isFavorite) &&
                        (memSearch.isBlank() || it.caption.contains(memSearch, ignoreCase = true) || it.album.contains(memSearch, ignoreCase = true))
                }
                filtered.chunked(3).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        row.forEach { p ->
                            Box(modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(10.dp)).clickable { onToggleFavorite(p.id) }) {
                                PhotoContent(photo = p, contentDescription = p.caption, modifier = Modifier.fillMaxSize())
                                if (p.isFavorite) {
                                    Text("❤️", fontSize = 14.sp, modifier = Modifier.align(Alignment.TopEnd).padding(4.dp))
                                }
                            }
                        }
                        repeat(3 - row.size) { Spacer(modifier = Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun SliderRow(label: String, value: Float, range: ClosedFloatingPointRange<Float>, onChange: (Float) -> Unit) {
    val palette = LocalRomanticPalette.current
    Column {
        Text(text = label, style = MaterialTheme.typography.labelSmall, color = palette.mutedText)
        Slider(
            value = value,
            onValueChange = onChange,
            valueRange = range,
            colors = SliderDefaults.colors(thumbColor = palette.luxuryGold, activeTrackColor = palette.luxuryGold)
        )
    }
}

private fun savePolaroidToMediaStore(context: Context, photo: GalleryPhoto, caption: String): Boolean {
    return try {
        val src = loadBitmapForPhoto(context, photo) ?: return false
        val outW = 900
        val outH = 1120
        val bmp = Bitmap.createBitmap(outW, outH, Bitmap.Config.ARGB_8888)
        val canvas = AndroidCanvas(bmp)
        canvas.drawColor(android.graphics.Color.parseColor("#FFFCF6"))
        val pad = 48
        val dst = android.graphics.Rect(pad, pad, outW - pad, outW - pad)
        canvas.drawBitmap(src, null, dst, Paint(Paint.ANTI_ALIAS_FLAG))
        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = android.graphics.Color.parseColor("#3B0D20")
            textSize = 36f
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(caption.take(40), outW / 2f, outH - 110f, textPaint)
        val stampPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = android.graphics.Color.parseColor("#B33959")
            textSize = 22f
            textAlign = Paint.Align.CENTER
            isFakeBoldText = true
        }
        canvas.drawText("APPROVED BY LOVE • 1 JUNE 2024", outW / 2f, outH - 54f, stampPaint)
        writeBitmapToGallery(context, bmp, "polaroid_${System.currentTimeMillis()}.png")
    } catch (_: Exception) {
        false
    }
}

private fun saveFilteredCopy(
    context: Context,
    photo: GalleryPhoto,
    saturation: Float,
    contrast: Float,
    brightness: Float,
    rotation: Float
): Boolean {
    return try {
        val src = loadBitmapForPhoto(context, photo) ?: return false
        val out = Bitmap.createBitmap(src.width, src.height, Bitmap.Config.ARGB_8888)
        val canvas = AndroidCanvas(out)
        val cm = ColorMatrix().apply { setSaturation(saturation) }
        val arr = cm.array
        arr[0] *= contrast; arr[6] *= contrast; arr[12] *= contrast
        val off = (1f - contrast) * 128f + brightness
        arr[4] += off; arr[9] += off; arr[14] += off
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { colorFilter = ColorMatrixColorFilter(cm) }
        if (rotation != 0f) {
            canvas.rotate(rotation, src.width / 2f, src.height / 2f)
        }
        canvas.drawBitmap(src, 0f, 0f, paint)
        writeBitmapToGallery(context, out, "studio_${System.currentTimeMillis()}.png")
    } catch (_: Exception) {
        false
    }
}

private fun loadBitmapForPhoto(context: Context, photo: GalleryPhoto): Bitmap? {
    return if (photo.imageRes != null) {
        BitmapFactory.decodeResource(context.resources, photo.imageRes)
    } else if (photo.uriString != null) {
        context.contentResolver.openInputStream(Uri.parse(photo.uriString))?.use {
            BitmapFactory.decodeStream(it)
        }
    } else null
}

private fun writeBitmapToGallery(context: Context, bitmap: Bitmap, filename: String): Boolean {
    val values = ContentValues().apply {
        put(MediaStore.Images.Media.DISPLAY_NAME, filename)
        put(MediaStore.Images.Media.MIME_TYPE, "image/png")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AbhiMuskan")
        }
    }
    val uri = context.contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return false
    context.contentResolver.openOutputStream(uri)?.use { stream ->
        bitmap.compress(Bitmap.CompressFormat.PNG, 95, stream)
    } ?: return false
    return true
}
