package com.aistudio.abhishekmuskan.ui.screens

import androidx.compose.animation.AnimatedContent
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
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForwardIos
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.CardGiftcard
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Flip
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.NightsStay
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.R
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.AppSection
import com.aistudio.abhishekmuskan.ui.components.GoldOutlineButton
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.components.SectionHeader
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont
import kotlinx.coroutines.delay
import java.util.Calendar
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun HomeSection(
    isMusicPlaying: Boolean,
    mixtapeSideB: Boolean,
    sealedVowCount: Int,
    bucketDoneCount: Int,
    bucketTotalCount: Int,
    notesCount: Int,
    heartbeatCount: Int,
    secretUnlocked: Boolean,
    onNavigate: (AppSection) -> Unit,
    onToggleMusic: () -> Unit,
    onFlipSide: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(Unit) {
        while (true) {
            nowMs = System.currentTimeMillis()
            delay(1000L)
        }
    }

    val startMs = remember {
        Calendar.getInstance().apply {
            set(AppDefaults.ANNIVERSARY_YEAR, AppDefaults.ANNIVERSARY_MONTH_ZERO_BASED, AppDefaults.ANNIVERSARY_DAY, 0, 0, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
    }
    val weddingMs = remember {
        Calendar.getInstance().apply {
            set(AppDefaults.WEDDING_YEAR, AppDefaults.WEDDING_MONTH_ZERO_BASED, AppDefaults.WEDDING_DAY, 0, 0, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
    }

    val elapsedSec = max(0L, (nowMs - startMs) / 1000L)
    val days = elapsedSec / 86400L
    val hours = (elapsedSec % 86400L) / 3600L
    val minutes = (elapsedSec % 3600L) / 60L
    val seconds = elapsedSec % 60L

    val totalSpan = max(1L, weddingMs - startMs)
    val journeyProgress = ((nowMs - startMs).toFloat() / totalSpan.toFloat()).coerceIn(0f, 1f)
    val remainDays = max(0L, (weddingMs - nowMs) / 86_400_000L)
    val remainYears = remainDays / 365L
    val remainMonths = (remainDays % 365L) / 30L
    val remainExtraDays = (remainDays % 365L) % 30L

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. EDITORIAL HERO BANNER CARD (with real couple photo + luxury wine scrim)
        Surface(
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.2.dp, palette.luxuryGold.copy(alpha = 0.65f)),
            shadowElevation = 10.dp,
            modifier = Modifier
                .fillMaxWidth()
                .height(310.dp)
        ) {
            Box(modifier = Modifier.fillMaxSize()) {
                Image(
                    painter = painterResource(id = R.drawable.love8),
                    contentDescription = "Abhishek and Muskan featured memory",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    palette.primaryBg.copy(alpha = 0.35f),
                                    palette.primaryBg.copy(alpha = 0.72f),
                                    palette.primaryBg.copy(alpha = 0.96f)
                                )
                            )
                        )
                )
                Column(
                    verticalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(20.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = palette.primaryBg.copy(alpha = 0.78f),
                        border = BorderStroke(1.dp, palette.luxuryGold.copy(alpha = 0.8f))
                    ) {
                        Text(
                            text = "SINCE 01 JUNE 2024",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.luxuryGold,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.6.sp,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }

                    Column {
                        Text(
                            text = "Abhishek & Muskan",
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 30.sp,
                            lineHeight = 36.sp,
                            color = palette.luxuryGold
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = AppDefaults.HERO_HEADLINE,
                            fontFamily = CormorantGaramondFont,
                            fontStyle = FontStyle.Italic,
                            fontSize = 19.sp,
                            lineHeight = 25.sp,
                            color = palette.ivoryText,
                            maxLines = 3,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            LuxuryGoldButton(
                                text = "Our Story",
                                onClick = { onNavigate(AppSection.STORY) },
                                modifier = Modifier.weight(1f),
                                testTag = "hero_story_btn"
                            )
                            GoldOutlineButton(
                                text = "7 Vows",
                                onClick = { onNavigate(AppSection.VOWS) },
                                modifier = Modifier.weight(1f),
                                testTag = "hero_vows_btn"
                            )
                        }
                    }
                }
            }
        }

        // 2. LIVE RELATIONSHIP CLOCK & WEDDING MILESTONE
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = palette.cardBg.copy(alpha = 0.94f),
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Time Together",
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 19.sp,
                        color = palette.luxuryGold
                    )
                    Text(
                        text = "LIVE",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.rosePink,
                        letterSpacing = 1.4.sp
                    )
                }
                Spacer(modifier = Modifier.height(12.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    ClockBox("$days", "Days", Modifier.weight(1f))
                    ClockBox(hours.toString().padStart(2, '0'), "Hours", Modifier.weight(1f))
                    ClockBox(minutes.toString().padStart(2, '0'), "Mins", Modifier.weight(1f))
                    ClockBox(seconds.toString().padStart(2, '0'), "Secs", Modifier.weight(1f))
                }
                Spacer(modifier = Modifier.height(14.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Road to 2029 Wedding",
                        style = MaterialTheme.typography.labelMedium,
                        color = palette.ivoryText,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "${remainYears}y ${remainMonths}m ${remainExtraDays}d left",
                        style = MaterialTheme.typography.labelMedium,
                        color = palette.luxuryGold
                    )
                }
                Spacer(modifier = Modifier.height(6.dp))
                LinearProgressIndicator(
                    progress = { journeyProgress },
                    color = palette.luxuryGold,
                    trackColor = palette.primaryBg,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(RoundedCornerShape(3.dp))
                )
            }
        }

        // 3. SLEEK NOW-PLAYING MIXTAPE BAR
        CompactMixtapeBar(
            isPlaying = isMusicPlaying,
            isSideB = mixtapeSideB,
            onTogglePlay = onToggleMusic,
            onFlip = onFlipSide
        )

        // 4. COUPLE STATS SUMMARY STRIP
        Surface(
            shape = RoundedCornerShape(18.dp),
            color = palette.cardBg.copy(alpha = 0.86f),
            border = BorderStroke(1.dp, palette.luxuryGoldGlow.copy(alpha = 0.45f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 14.dp, horizontal = 8.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                StatPill("$sealedVowCount/7", "Vows") { onNavigate(AppSection.VOWS) }
                StatPill("$bucketDoneCount/$bucketTotalCount", "Dreams") { onNavigate(AppSection.BUCKET) }
                StatPill("$notesCount", "Notes") { onNavigate(AppSection.NOTES) }
                StatPill("$heartbeatCount", "Pulses") { onNavigate(AppSection.SECRET) }
            }
        }

        // 5. DAILY RITUALS & SPECIALS (CLEAN 2x2 GRID)
        Text(
            text = "Daily Rituals & Keepsakes",
            fontFamily = PlayfairDisplayFont,
            fontWeight = FontWeight.SemiBold,
            fontSize = 18.sp,
            color = palette.luxuryGold,
            modifier = Modifier.padding(top = 4.dp)
        )

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            RitualTile(
                icon = Icons.Rounded.CardGiftcard,
                title = "Chits Jar",
                subtitle = "Pull today's sweet note",
                onClick = { onNavigate(AppSection.CHITS) },
                modifier = Modifier.weight(1f)
            )
            RitualTile(
                icon = Icons.Rounded.Psychology,
                title = "Comfort Moods",
                subtitle = "16 messages for your heart",
                onClick = { onNavigate(AppSection.MOODS) },
                modifier = Modifier.weight(1f)
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            RitualTile(
                icon = Icons.Rounded.Bedtime,
                title = "Goodnight Mode",
                subtitle = "Calm note & soft lullaby",
                onClick = { onNavigate(AppSection.GOODNIGHT) },
                modifier = Modifier.weight(1f)
            )
            RitualTile(
                icon = Icons.Rounded.NightsStay,
                title = "Our Star Sky",
                subtitle = "Make a wish on our star",
                onClick = { onNavigate(AppSection.STAR_SKY) },
                modifier = Modifier.weight(1f)
            )
        }

        // 6. FEATURED SECRET VAULT CARD
        Surface(
            onClick = { onNavigate(AppSection.SECRET) },
            shape = RoundedCornerShape(20.dp),
            color = Color(0xFF230815),
            border = BorderStroke(1.25.dp, palette.luxuryGold),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("home_secret_vault_card")
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(18.dp)
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(palette.luxuryGold.copy(alpha = 0.16f))
                        .border(1.dp, palette.luxuryGold, CircleShape)
                ) {
                    Icon(
                        imageVector = if (secretUnlocked) Icons.Rounded.Favorite else Icons.Rounded.Lock,
                        contentDescription = null,
                        tint = palette.luxuryGold,
                        modifier = Modifier.size(22.dp)
                    )
                }
                Spacer(modifier = Modifier.width(14.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "SECRET VAULT & CERTIFICATE",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.rosePink,
                        letterSpacing = 1.2.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "Official Certificate of Eternal Love",
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 17.sp,
                        color = palette.luxuryGold
                    )
                    Text(
                        text = "Abhishek's final message, royal seal & heartbeat sender",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.mutedText
                    )
                }
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowForwardIos,
                    contentDescription = "Open Secret Vault",
                    tint = palette.luxuryGold,
                    modifier = Modifier.size(16.dp)
                )
            }
        }
    }
}

@Composable
private fun StatPill(value: String, label: String, onClick: () -> Unit) {
    val palette = LocalRomanticPalette.current
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp)
    ) {
        Text(
            text = value,
            fontFamily = PlayfairDisplayFont,
            fontWeight = FontWeight.Bold,
            fontSize = 20.sp,
            color = palette.luxuryGold
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = palette.mutedText
        )
    }
}

@Composable
private fun RitualTile(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = LocalRomanticPalette.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = palette.cardBg.copy(alpha = 0.92f),
        border = BorderStroke(1.dp, palette.luxuryGoldGlow.copy(alpha = 0.45f)),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(palette.luxuryGold.copy(alpha = 0.14f))
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = palette.luxuryGold,
                    modifier = Modifier.size(20.dp)
                )
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = palette.ivoryText,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = palette.mutedText,
                maxLines = 2
            )
        }
    }
}

@Composable
private fun ClockBox(value: String, label: String, modifier: Modifier = Modifier) {
    val palette = LocalRomanticPalette.current
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = palette.primaryBg.copy(alpha = 0.9f),
        border = BorderStroke(1.dp, palette.luxuryGold.copy(alpha = 0.35f)),
        modifier = modifier
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 4.dp)
        ) {
            Text(
                text = value,
                fontFamily = PlayfairDisplayFont,
                fontWeight = FontWeight.Bold,
                fontSize = 22.sp,
                color = palette.luxuryGold
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = palette.mutedText
            )
        }
    }
}

@Composable
private fun CompactMixtapeBar(
    isPlaying: Boolean,
    isSideB: Boolean,
    onTogglePlay: () -> Unit,
    onFlip: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    val transition = rememberInfiniteTransition(label = "reel")
    val angle by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(2600, easing = LinearEasing), RepeatMode.Restart),
        label = "reelAngle"
    )
    val reelRotation = if (isPlaying) angle else 0f

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color(0xFF210813),
        border = BorderStroke(1.2.dp, palette.luxuryGold.copy(alpha = 0.75f)),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
        ) {
            CassetteReel(rotation = reelRotation, spokeColor = palette.luxuryGold)
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = if (isSideB) "MIXTAPE • SIDE B" else "MIXTAPE • SIDE A",
                    style = MaterialTheme.typography.labelSmall,
                    color = palette.rosePink,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.sp
                )
                Text(
                    text = if (isSideB) AppDefaults.MIXTAPE_SIDE_B else AppDefaults.MIXTAPE_SIDE_A,
                    fontFamily = CormorantGaramondFont,
                    fontStyle = FontStyle.Italic,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = palette.ivoryText,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            IconButton(
                onClick = onFlip,
                modifier = Modifier.testTag("cassette_flip_btn")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Flip,
                    contentDescription = "Flip cassette side",
                    tint = palette.mutedText,
                    modifier = Modifier.size(20.dp)
                )
            }
            Surface(
                onClick = onTogglePlay,
                shape = CircleShape,
                color = palette.luxuryGold,
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .size(42.dp)
                    .testTag("cassette_play_btn")
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = if (isPlaying) "Pause Mixtape" else "Play Mixtape",
                        tint = palette.onGold,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun CassetteReel(rotation: Float, spokeColor: Color) {
    Canvas(modifier = Modifier.size(42.dp)) {
        val c = Offset(size.width / 2, size.height / 2)
        val r = size.minDimension / 2 - 2f
        drawCircle(color = Color(0xFFFFF4E3).copy(alpha = 0.2f), radius = r)
        drawCircle(color = spokeColor, radius = r, style = Stroke(2.5f))
        rotate(rotation, pivot = c) {
            for (i in 0..2) {
                val rad = Math.toRadians(i * 120.0)
                drawLine(
                    color = spokeColor,
                    start = c,
                    end = Offset(c.x + (cos(rad) * r).toFloat(), c.y + (sin(rad) * r).toFloat()),
                    strokeWidth = 3.5f,
                    cap = StrokeCap.Round
                )
            }
        }
        drawCircle(color = Color(0xFF210813), radius = 6f)
    }
}

@Composable
fun ChitsJarSection(
    currentChit: String,
    onPullChit: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp)
    ) {
        SectionHeader(
            symbol = "🏺",
            title = "Hamara Pyaar Ka Chits Jar",
            subtitle = "Glass jar par tap karein aur payiye aaj ka ek mitha sa sandesh ya shayari.",
            darkSurface = true
        )

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(164.dp)
                .clip(RoundedCornerShape(36.dp))
                .background(
                    Brush.verticalGradient(
                        listOf(Color.White.copy(alpha = 0.22f), palette.rosePink.copy(alpha = 0.26f))
                    )
                )
                .border(2.dp, palette.luxuryGold, RoundedCornerShape(36.dp))
                .clickable(onClick = onPullChit)
                .testTag("chits_jar_tap")
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Box(
                    modifier = Modifier
                        .width(86.dp)
                        .height(14.dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(palette.luxuryGold)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(text = "💖", fontSize = 46.sp)
                Spacer(modifier = Modifier.height(4.dp))
                Text(text = "💌 ✨ 🌸", fontSize = 18.sp)
            }
        }

        Spacer(modifier = Modifier.height(18.dp))
        LuxuryGoldButton(
            text = "Pull Today's Chit",
            onClick = onPullChit,
            testTag = "pull_chit_btn"
        )
        Spacer(modifier = Modifier.height(18.dp))
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = palette.lightBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(22.dp)
            ) {
                Text(
                    text = "Aapke Liye Pyaara Sandesh",
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    color = palette.primaryBg
                )
                Spacer(modifier = Modifier.height(10.dp))
                AnimatedContent(targetState = currentChit, label = "chit") { text ->
                    Text(
                        text = text,
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 21.sp,
                        lineHeight = 28.sp,
                        color = palette.lightText,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ComfortMoodsSection(
    selectedMoodKey: String,
    onSelectMood: (String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val activeMood = AppDefaults.moods.firstOrNull { it.key == selectedMoodKey } ?: AppDefaults.moods.first()

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp)
    ) {
        SectionHeader(
            symbol = "🤍",
            title = "When You Need Me",
            subtitle = "Apna mood chuniye aur mera sandesh paaiye (16 feelings).",
            darkSurface = true
        )

        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            AppDefaults.moods.forEach { mood ->
                val selected = mood.key == selectedMoodKey
                Surface(
                    onClick = { onSelectMood(mood.key) },
                    shape = RoundedCornerShape(999.dp),
                    color = if (selected) palette.luxuryGold else palette.cardBg,
                    border = BorderStroke(1.dp, if (selected) palette.luxuryGold else palette.luxuryGoldGlow.copy(alpha = 0.5f)),
                    modifier = Modifier.minimumInteractiveComponentSize()
                ) {
                    Text(
                        text = mood.label,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                        color = if (selected) palette.onGold else palette.ivoryText,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(18.dp))

        Surface(
            shape = RoundedCornerShape(22.dp),
            color = palette.cardBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold.copy(alpha = 0.65f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            AnimatedContent(targetState = activeMood, label = "moodCard") { mood ->
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(22.dp)
                ) {
                    Text(
                        text = mood.title,
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 22.sp,
                        color = palette.luxuryGold,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = mood.text,
                        fontFamily = CormorantGaramondFont,
                        fontStyle = FontStyle.Italic,
                        fontSize = 20.sp,
                        lineHeight = 28.sp,
                        color = palette.ivoryText,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                    Text(
                        text = "— Abhishek",
                        style = MaterialTheme.typography.labelLarge,
                        color = palette.rosePink
                    )
                }
            }
        }
    }
}

@Composable
fun StarSkySection() {
    val palette = LocalRomanticPalette.current
    var wishText by remember { mutableStateOf("") }
    var wishBurst by remember { mutableStateOf(0) }
    val stars = remember {
        val rng = Random(2024)
        List(70) { Triple(rng.nextFloat(), rng.nextFloat(), rng.nextFloat() * 2.4f + 0.8f) }
    }
    val constellation = remember {
        listOf(
            Offset(0.28f, 0.34f), Offset(0.41f, 0.25f), Offset(0.55f, 0.32f),
            Offset(0.66f, 0.24f), Offset(0.72f, 0.45f), Offset(0.50f, 0.66f), Offset(0.28f, 0.34f)
        )
    }
    val infinite = rememberInfiniteTransition(label = "sky")
    val twinkle by infinite.animateFloat(0f, 6.28f, infiniteRepeatable(tween(4200, easing = LinearEasing)), label = "tw")

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp)
    ) {
        SectionHeader(
            symbol = "🌌",
            title = "Hamara Sitara & Night Sky",
            subtitle = "Aasmaan par ek sitara sirf Abhishek aur Muskan ke naam hai. Taaron par tap karein aur wish maangein.",
            darkSurface = true
        )

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(280.dp)
                .clip(RoundedCornerShape(22.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFF0A0618), Color(0xFF1F0C29), Color(0xFF31102A))))
                .border(1.5.dp, palette.luxuryGold, RoundedCornerShape(22.dp))
                .clickable {
                    wishBurst++
                    wishText = AppDefaults.starWishes.random()
                }
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                stars.forEachIndexed { idx, (fx, fy, r) ->
                    val alpha = (0.35f + 0.55f * kotlin.math.abs(sin((twinkle + idx * 0.7f).toDouble()).toFloat()))
                    drawCircle(Color.White.copy(alpha = alpha), radius = r * density * 0.65f, center = Offset(fx * size.width, fy * size.height))
                }
                for (i in 0 until constellation.lastIndex) {
                    val p1 = Offset(constellation[i].x * size.width, constellation[i].y * size.height)
                    val p2 = Offset(constellation[i + 1].x * size.width, constellation[i + 1].y * size.height)
                    drawLine(
                        color = palette.luxuryGold.copy(alpha = 0.65f),
                        start = p1,
                        end = p2,
                        strokeWidth = 2.5f,
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
                    )
                }
                constellation.forEach { pt ->
                    drawCircle(
                        color = palette.luxuryGold,
                        radius = 8f,
                        center = Offset(pt.x * size.width, pt.y * size.height)
                    )
                }
                if (wishBurst > 0) {
                    val t = (twinkle / 6.28f)
                    val sx = size.width * (0.15f + t * 0.65f)
                    val sy = size.height * (0.12f + t * 0.35f)
                    drawLine(Color.White, Offset(sx - 55f, sy - 25f), Offset(sx, sy), strokeWidth = 3.5f, cap = StrokeCap.Round)
                }
            }

            Surface(
                shape = RoundedCornerShape(14.dp),
                color = Color(0xB3120919),
                border = BorderStroke(1.dp, palette.luxuryGoldGlow),
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(12.dp)
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                ) {
                    Text("★ Star: Muskan-Abhishek-2024", style = MaterialTheme.typography.labelMedium, color = palette.luxuryGold, fontWeight = FontWeight.Bold)
                    Text("Coords: RA 01h 06m / Dec +20° 24′", style = MaterialTheme.typography.labelSmall, color = palette.ivoryText)
                    Text("Registered: 1 June 2024 • Forever Together", style = MaterialTheme.typography.labelSmall, color = palette.rosePink)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))
        LuxuryGoldButton(
            text = "Sitare Se Ek Wish Maangein",
            onClick = {
                wishBurst++
                wishText = AppDefaults.starWishes.random()
            },
            testTag = "make_wish_btn"
        )
        if (wishText.isNotEmpty()) {
            Spacer(modifier = Modifier.height(14.dp))
            Text(
                text = wishText,
                fontFamily = CormorantGaramondFont,
                fontStyle = FontStyle.Italic,
                fontSize = 20.sp,
                color = palette.luxuryGold,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun GoodnightSection(
    isLullabyPlaying: Boolean,
    onToggleLullaby: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp)
    ) {
        SectionHeader(
            symbol = "🌙",
            title = "Sukoon-e-Shab",
            subtitle = "Din bhar ki thakan ke baad aapki neend ke liye ek shaant sandesh aur soft lullaby.",
            darkSurface = true
        )
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color(0xFF1A0D25),
            border = BorderStroke(1.5.dp, palette.luxuryGoldGlow),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(26.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Bedtime,
                    contentDescription = null,
                    tint = palette.luxuryGold,
                    modifier = Modifier.size(48.dp)
                )
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = AppDefaults.GOODNIGHT_TITLE,
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 23.sp,
                    color = palette.luxuryGold,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(14.dp))
                Text(
                    text = AppDefaults.GOODNIGHT_QUOTE,
                    fontFamily = CormorantGaramondFont,
                    fontStyle = FontStyle.Italic,
                    fontSize = 20.sp,
                    lineHeight = 28.sp,
                    color = palette.ivoryText,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(14.dp))
                Text(
                    text = AppDefaults.GOODNIGHT_SIGN,
                    style = MaterialTheme.typography.labelLarge,
                    color = palette.rosePink
                )
                Spacer(modifier = Modifier.height(20.dp))
                GoldOutlineButton(
                    text = if (isLullabyPlaying) "Pause Lullaby" else "Soft Calming Lullaby",
                    onClick = onToggleLullaby,
                    testTag = "lullaby_btn"
                )
            }
        }
    }
}
