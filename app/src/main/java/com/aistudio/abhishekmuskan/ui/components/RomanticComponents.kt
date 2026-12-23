package com.aistudio.abhishekmuskan.ui.components

import android.net.Uri
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.MailOutline
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.PhotoLibrary
import androidx.compose.material.icons.rounded.ArrowBackIosNew
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.LockOpen
import androidx.compose.material.icons.rounded.Mail
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.NightsStay
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import com.aistudio.abhishekmuskan.R
import com.aistudio.abhishekmuskan.data.AppHub
import com.aistudio.abhishekmuskan.data.AppSection
import com.aistudio.abhishekmuskan.data.GalleryPhoto
import com.aistudio.abhishekmuskan.data.ModalMessage
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont
import kotlin.math.sin
import kotlin.random.Random

private data class SparkleParticle(val x: Float, val y: Float, val radius: Float, val speed: Float, val phase: Float)

@Composable
fun SparkleAmbienceBackground(
    enabled: Boolean,
    modifier: Modifier = Modifier
) {
    val palette = LocalRomanticPalette.current
    val particles = remember {
        val rng = Random(42)
        List(20) {
            SparkleParticle(
                x = rng.nextFloat(),
                y = rng.nextFloat(),
                radius = rng.nextFloat() * 2.4f + 1.0f,
                speed = rng.nextFloat() * 0.25f + 0.12f,
                phase = rng.nextFloat() * 6.28f
            )
        }
    }

    val transition = rememberInfiniteTransition(label = "ambience")
    val tick by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 15000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "sparkleTick"
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(palette.primaryBg, palette.secondaryBg.copy(alpha = 0.58f), palette.primaryBg)
                )
            )
    ) {
        if (enabled) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                particles.forEach { p ->
                    val driftY = (p.y - tick * p.speed + 1f) % 1f
                    val driftX = (p.x + sin((tick * 6.28f + p.phase).toDouble()).toFloat() * 0.012f).coerceIn(0f, 1f)
                    val alpha = (0.14f + 0.32f * kotlin.math.abs(sin((tick * 10f + p.phase).toDouble()).toFloat()))
                    drawCircle(
                        color = palette.luxuryGold.copy(alpha = alpha),
                        radius = p.radius * density * 0.6f,
                        center = Offset(driftX * size.width, driftY * size.height)
                    )
                }
            }
        }
    }
}

@Composable
fun LuxuryGoldButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    testTag: String? = null
) {
    val palette = LocalRomanticPalette.current
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(999.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = palette.luxuryGold,
            contentColor = palette.onGold,
            disabledContainerColor = palette.luxuryGold.copy(alpha = 0.4f),
            disabledContentColor = palette.onGold.copy(alpha = 0.6f)
        ),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
        modifier = modifier
            .height(48.dp)
            .let { if (testTag != null) it.testTag(testTag) else it }
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun GoldOutlineButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    darkSurface: Boolean = true,
    testTag: String? = null
) {
    val palette = LocalRomanticPalette.current
    val fg = if (darkSurface) palette.luxuryGold else palette.primaryBg
    OutlinedButton(
        onClick = onClick,
        shape = RoundedCornerShape(999.dp),
        border = BorderStroke(1.25.dp, fg.copy(alpha = 0.85f)),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = fg),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 10.dp),
        modifier = modifier
            .height(48.dp)
            .let { if (testTag != null) it.testTag(testTag) else it }
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun SectionHeader(
    symbol: String,
    title: String,
    subtitle: String,
    darkSurface: Boolean = true,
    modifier: Modifier = Modifier
) {
    val palette = LocalRomanticPalette.current
    Column(
        horizontalAlignment = Alignment.Start,
        modifier = modifier
            .fillMaxWidth()
            .padding(bottom = 14.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(
                modifier = Modifier
                    .width(20.dp)
                    .height(2.dp)
                    .background(palette.luxuryGold, RoundedCornerShape(2.dp))
            )
            Text(
                text = symbol,
                fontSize = 15.sp
            )
            Text(
                text = title,
                fontFamily = PlayfairDisplayFont,
                fontWeight = FontWeight.Bold,
                fontSize = 24.sp,
                lineHeight = 30.sp,
                color = if (darkSurface) palette.luxuryGold else palette.primaryBg,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodyMedium,
            color = if (darkSurface) palette.mutedText else palette.lightMuted,
            lineHeight = 20.sp
        )
    }
}

@Composable
fun RomanticAppHeader(
    activeSection: AppSection,
    isMusicPlaying: Boolean,
    sparklesEnabled: Boolean,
    secretUnlocked: Boolean,
    onSelectSection: (AppSection) -> Unit,
    onToggleSparkles: () -> Unit,
    onCycleTheme: () -> Unit,
    onToggleMusic: () -> Unit,
    onSignOut: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    var menuExpanded by remember { mutableStateOf(false) }
    val isFocusedHomeSub = activeSection in listOf(AppSection.STAR_SKY, AppSection.GOODNIGHT, AppSection.SECRET)

    Surface(
        color = palette.headerBg,
        tonalElevation = 4.dp,
        modifier = Modifier
            .fillMaxWidth()
            .windowInsetsPadding(WindowInsets.statusBars)
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .clickable { onSelectSection(AppSection.HOME) }
                        .padding(end = 8.dp)
                ) {
                    if (isFocusedHomeSub) {
                        IconButton(
                            onClick = { onSelectSection(AppSection.HOME) },
                            modifier = Modifier.testTag("header_back_home_btn")
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.ArrowBackIosNew,
                                contentDescription = "Back to Home",
                                tint = palette.luxuryGold,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    } else {
                        Image(
                            painter = painterResource(id = R.drawable.couple_emblem),
                            contentDescription = "Abhishek and Muskan Emblem",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .border(1.5.dp, palette.luxuryGold, CircleShape)
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                    }

                    Column {
                        Text(
                            text = if (isFocusedHomeSub) activeSection.label else "Abhi & Muskan",
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                            color = palette.luxuryGold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (isFocusedHomeSub) activeSection.eyebrow else activeSection.hub.subtitle,
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.mutedText,
                            letterSpacing = 0.6.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    // Music action
                    IconButton(
                        onClick = onToggleMusic,
                        modifier = Modifier.testTag("music_toggle_btn")
                    ) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(
                                    if (isMusicPlaying) palette.luxuryGold.copy(alpha = 0.22f)
                                    else Color.White.copy(alpha = 0.08f)
                                )
                                .border(
                                    1.dp,
                                    if (isMusicPlaying) palette.luxuryGold else palette.luxuryGoldGlow,
                                    CircleShape
                                )
                        ) {
                            Icon(
                                imageVector = if (isMusicPlaying) Icons.Rounded.Pause else Icons.Rounded.MusicNote,
                                contentDescription = if (isMusicPlaying) "Pause Music" else "Play Music",
                                tint = palette.luxuryGold,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }

                    // Secret Vault shortcut
                    IconButton(
                        onClick = { onSelectSection(AppSection.SECRET) },
                        modifier = Modifier.testTag("header_vault_btn")
                    ) {
                        Icon(
                            imageVector = if (secretUnlocked) Icons.Rounded.LockOpen else Icons.Rounded.Lock,
                            contentDescription = "Secret Vault",
                            tint = if (activeSection == AppSection.SECRET) palette.luxuryGold else palette.rosePink,
                            modifier = Modifier.size(21.dp)
                        )
                    }

                    // Overflow menu for Theme, Sparkles, Night Rituals & Lock
                    Box {
                        IconButton(
                            onClick = { menuExpanded = true },
                            modifier = Modifier.testTag("header_more_menu_btn")
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.MoreVert,
                                contentDescription = "More options",
                                tint = palette.ivoryText,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        DropdownMenu(
                            expanded = menuExpanded,
                            onDismissRequest = { menuExpanded = false },
                            containerColor = palette.cardBg
                        ) {
                            DropdownMenuItem(
                                text = { Text("Switch Theme", color = palette.ivoryText) },
                                leadingIcon = { Icon(Icons.Rounded.Palette, null, tint = palette.luxuryGold) },
                                onClick = {
                                    menuExpanded = false
                                    onCycleTheme()
                                }
                            )
                            DropdownMenuItem(
                                text = {
                                    Text(
                                        if (sparklesEnabled) "Pause Sparkles" else "Enable Sparkles",
                                        color = palette.ivoryText
                                    )
                                },
                                leadingIcon = { Icon(Icons.Rounded.AutoAwesome, null, tint = palette.luxuryGold) },
                                onClick = {
                                    menuExpanded = false
                                    onToggleSparkles()
                                }
                            )
                            HorizontalDivider(color = palette.luxuryGoldGlow.copy(alpha = 0.3f))
                            DropdownMenuItem(
                                text = { Text("Goodnight Mode", color = palette.ivoryText) },
                                leadingIcon = { Icon(Icons.Rounded.Bedtime, null, tint = palette.rosePink) },
                                onClick = {
                                    menuExpanded = false
                                    onSelectSection(AppSection.GOODNIGHT)
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("Our Star Sky", color = palette.ivoryText) },
                                leadingIcon = { Icon(Icons.Rounded.NightsStay, null, tint = palette.rosePink) },
                                onClick = {
                                    menuExpanded = false
                                    onSelectSection(AppSection.STAR_SKY)
                                }
                            )
                            HorizontalDivider(color = palette.luxuryGoldGlow.copy(alpha = 0.3f))
                            DropdownMenuItem(
                                text = { Text("Lock App", color = palette.rosePink) },
                                leadingIcon = { Icon(Icons.Rounded.PowerSettingsNew, null, tint = palette.rosePink) },
                                onClick = {
                                    menuExpanded = false
                                    onSignOut()
                                }
                            )
                        }
                    }
                }
            }
            HorizontalDivider(thickness = 0.75.dp, color = palette.luxuryGoldGlow.copy(alpha = 0.55f))
        }
    }
}

@Composable
fun HubSubNavigationBar(
    activeSection: AppSection,
    onSelectSection: (AppSection) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val tabs = remember(activeSection.hub) {
        when (activeSection.hub) {
            AppHub.STORY -> listOf(AppSection.STORY, AppSection.VOWS, AppSection.REASONS, AppSection.BUCKET)
            AppHub.LETTERS -> listOf(AppSection.LETTER, AppSection.OPEN_WHEN, AppSection.NOTES, AppSection.MOODS, AppSection.CHITS)
            AppHub.GALLERY -> listOf(AppSection.MUSEUM, AppSection.STUDIO, AppSection.POLAROID)
            AppHub.PLAY -> listOf(AppSection.QUIZ, AppSection.SCRATCH, AppSection.WHEEL, AppSection.MATCH, AppSection.CATCH)
            AppHub.HOME -> emptyList()
        }
    }
    if (tabs.isEmpty()) return

    val scroll = rememberScrollState()
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.headerBg.copy(alpha = 0.68f))
            .horizontalScroll(scroll)
            .padding(horizontal = 16.dp, vertical = 10.dp)
    ) {
        tabs.forEach { tab ->
            val selected = tab == activeSection
            val bgColor by animateColorAsState(
                if (selected) palette.luxuryGold else palette.cardBg.copy(alpha = 0.9f),
                label = "hubTabBg"
            )
            val fgColor by animateColorAsState(
                if (selected) palette.onGold else palette.ivoryText,
                label = "hubTabFg"
            )
            Surface(
                onClick = { onSelectSection(tab) },
                shape = RoundedCornerShape(999.dp),
                color = bgColor,
                border = BorderStroke(1.dp, if (selected) palette.luxuryGold else palette.luxuryGoldGlow.copy(alpha = 0.45f)),
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag("subtab_${tab.name.lowercase()}")
            ) {
                Text(
                    text = tab.tabLabel,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    color = fgColor,
                    maxLines = 1,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }
        }
    }
}

private data class NavHubSpec(
    val hub: AppHub,
    val activeIcon: ImageVector,
    val inactiveIcon: ImageVector
)

@Composable
fun RomanticBottomBar(
    activeSection: AppSection,
    onSelectHub: (AppHub) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val navSpecs = remember {
        listOf(
            NavHubSpec(AppHub.HOME, Icons.Rounded.Home, Icons.Outlined.Home),
            NavHubSpec(AppHub.STORY, Icons.Rounded.MenuBook, Icons.Outlined.MenuBook),
            NavHubSpec(AppHub.LETTERS, Icons.Rounded.Mail, Icons.Outlined.MailOutline),
            NavHubSpec(AppHub.GALLERY, Icons.Rounded.PhotoLibrary, Icons.Outlined.PhotoLibrary),
            NavHubSpec(AppHub.PLAY, Icons.Rounded.AutoAwesome, Icons.Outlined.AutoAwesome)
        )
    }

    Surface(
        color = palette.headerBg,
        tonalElevation = 8.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column {
            HorizontalDivider(thickness = 0.75.dp, color = palette.luxuryGoldGlow.copy(alpha = 0.5f))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .windowInsetsPadding(WindowInsets.navigationBars)
                    .padding(horizontal = 6.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                navSpecs.forEach { spec ->
                    val selected = activeSection.hub == spec.hub
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onSelectHub(spec.hub) }
                            .padding(vertical = 4.dp)
                            .testTag("bottom_nav_${spec.hub.label.lowercase()}")
                    ) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .width(52.dp)
                                .height(30.dp)
                                .clip(RoundedCornerShape(999.dp))
                                .background(
                                    if (selected) palette.luxuryGold.copy(alpha = 0.22f)
                                    else Color.Transparent
                                )
                        ) {
                            Icon(
                                imageVector = if (selected) spec.activeIcon else spec.inactiveIcon,
                                contentDescription = spec.hub.label,
                                tint = if (selected) palette.luxuryGold else palette.mutedText,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(3.dp))
                        Text(
                            text = spec.hub.label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            color = if (selected) palette.luxuryGold else palette.mutedText,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun LuxuryModalDialog(
    message: ModalMessage,
    onDismiss: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = palette.cardBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold.copy(alpha = 0.7f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(24.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    IconButton(onClick = onDismiss, modifier = Modifier.testTag("modal_close_btn")) {
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Close dialog",
                            tint = palette.ivoryText
                        )
                    }
                }
                Text(text = message.symbol, fontSize = 40.sp)
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = message.title,
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 22.sp,
                    color = palette.luxuryGold,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = message.body,
                    style = MaterialTheme.typography.bodyLarge,
                    color = palette.ivoryText,
                    textAlign = TextAlign.Center,
                    lineHeight = 24.sp
                )
                Spacer(modifier = Modifier.height(20.dp))
                LuxuryGoldButton(text = "OK", onClick = onDismiss)
            }
        }
    }
}

@Composable
fun PhotoContent(
    photo: GalleryPhoto,
    contentDescription: String,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Crop,
    colorFilter: ColorFilter? = null
) {
    if (photo.imageRes != null) {
        Image(
            painter = painterResource(id = photo.imageRes),
            contentDescription = contentDescription,
            contentScale = contentScale,
            colorFilter = colorFilter,
            modifier = modifier
        )
    } else if (photo.uriString != null) {
        AsyncImage(
            model = Uri.parse(photo.uriString),
            contentDescription = contentDescription,
            contentScale = contentScale,
            colorFilter = colorFilter,
            modifier = modifier
        )
    }
}
