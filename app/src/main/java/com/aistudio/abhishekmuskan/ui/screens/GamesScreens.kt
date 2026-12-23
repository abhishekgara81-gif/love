package com.aistudio.abhishekmuskan.ui.screens

import android.graphics.Paint
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.AppSection
import com.aistudio.abhishekmuskan.data.QuizData
import com.aistudio.abhishekmuskan.data.ScratchCoupon
import com.aistudio.abhishekmuskan.ui.components.GoldOutlineButton
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.components.SectionHeader
import com.aistudio.abhishekmuskan.ui.theme.AbhiMuskanColors
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun QuizSection() {
    val palette = LocalRomanticPalette.current
    var started by remember { mutableStateOf(false) }
    var finished by remember { mutableStateOf(false) }
    var currentIndex by remember { mutableIntStateOf(0) }
    val selectedAnswers = remember { mutableStateMapOf<Int, Int>() }
    val questions = QuizData.questions

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        SectionHeader(
            symbol = "🧩",
            title = "Game 1: Unlock My Love (50 Questions)",
            subtitle = "A romantic 50-question quiz made just for Muskan ji. Answer them to unlock a secret letter! 💌",
            darkSurface = true
        )

        Surface(
            shape = RoundedCornerShape(22.dp),
            color = palette.lightBg,
            border = BorderStroke(1.5.dp, palette.luxuryGold),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(20.dp)
            ) {
                when {
                    !started -> {
                        Text("💖", fontSize = 48.sp)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Ready to Play, Meri Jaan?",
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 22.sp,
                            color = palette.primaryBg
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "50 khoobsurat sawal jo hamari pehli mulaqat (1 June 2024), yaadon, sapno aur feelings par bane hain.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = palette.lightMuted,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(18.dp))
                        LuxuryGoldButton(
                            text = "Begin Our Story (50 Questions) ✧",
                            onClick = { started = true; finished = false; currentIndex = 0 },
                            modifier = Modifier.fillMaxWidth(),
                            testTag = "quiz_start_btn"
                        )
                    }

                    finished -> {
                        Text("💌", fontSize = 48.sp)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Secret Love Letter Unlocked!",
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 22.sp,
                            color = palette.primaryBg,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Answered: ${selectedAnswers.size} / ${questions.size} • 100% Pure Love",
                            style = MaterialTheme.typography.labelLarge,
                            color = palette.roseDeep
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = AbhiMuskanColors.ParchmentBg,
                            border = BorderStroke(1.5.dp, palette.luxuryGold)
                        ) {
                            Text(
                                text = AppDefaults.QUIZ_REWARD_LETTER,
                                fontFamily = CormorantGaramondFont,
                                fontStyle = FontStyle.Italic,
                                fontSize = 18.sp,
                                lineHeight = 25.sp,
                                color = AbhiMuskanColors.ParchmentInk,
                                modifier = Modifier.padding(16.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                        GoldOutlineButton(
                            text = "Play Quiz Again",
                            darkSurface = false,
                            onClick = {
                                selectedAnswers.clear()
                                currentIndex = 0
                                finished = false
                                started = true
                            }
                        )
                    }

                    else -> {
                        val q = questions[currentIndex]
                        val chosen = selectedAnswers[currentIndex]
                        LinearProgressIndicator(
                            progress = { (currentIndex + 1).toFloat() / questions.size },
                            color = palette.primaryBg,
                            trackColor = palette.rosePink.copy(alpha = 0.35f),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(4.dp))
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Question ${currentIndex + 1} of ${questions.size}",
                            style = MaterialTheme.typography.labelMedium,
                            color = palette.roseDeep,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = q.q,
                            fontFamily = PlayfairDisplayFont,
                            fontWeight = FontWeight.Bold,
                            fontSize = 19.sp,
                            lineHeight = 26.sp,
                            color = palette.primaryBg,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        q.options.forEachIndexed { optIdx, optText ->
                            val isSelected = chosen == optIdx
                            Surface(
                                onClick = { selectedAnswers[currentIndex] = optIdx },
                                shape = RoundedCornerShape(14.dp),
                                color = if (isSelected) palette.primaryBg else Color.White,
                                border = BorderStroke(1.5.dp, if (isSelected) palette.luxuryGold else palette.rosePink.copy(0.6f)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 8.dp)
                            ) {
                                Text(
                                    text = optText,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                                    color = if (isSelected) palette.luxuryGold else palette.lightText,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
                                )
                            }
                        }

                        if (chosen != null) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = palette.luxuryGold.copy(alpha = 0.2f),
                                border = BorderStroke(1.dp, palette.luxuryGold),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = q.feedback,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = palette.primaryBg,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.padding(12.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            GoldOutlineButton(
                                text = "Previous",
                                darkSurface = false,
                                onClick = { if (currentIndex > 0) currentIndex-- },
                                modifier = Modifier.weight(1f)
                            )
                            LuxuryGoldButton(
                                text = if (currentIndex == questions.lastIndex) "Unlock Letter" else "Next",
                                enabled = chosen != null,
                                onClick = {
                                    if (currentIndex == questions.lastIndex) finished = true
                                    else currentIndex++
                                },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ScratchCardsSection(
    onShowModal: (String, String, String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    var shuffleSeed by remember { mutableIntStateOf(0) }
    val coupons = remember(shuffleSeed) { AppDefaults.scratchCoupons.shuffled() }
    val unlockedIds = remember(shuffleSeed) { mutableStateListOf<Int>() }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SectionHeader(
            symbol = "🎟️",
            title = "Surprise Date Scratch Cards",
            subtitle = "Golden foil par ungli ghis kar ya tap karke apna romantic surprise unlock karein! 💖",
            darkSurface = true
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "${unlockedIds.size} / ${coupons.size} Revealed",
                style = MaterialTheme.typography.titleSmall,
                color = palette.luxuryGold
            )
            GoldOutlineButton(
                text = "🔀 Reshuffle",
                onClick = { shuffleSeed++ },
                testTag = "scratch_reshuffle_btn"
            )
        }

        coupons.forEachIndexed { idx, coupon ->
            ScratchCouponCard(
                index = idx + 1,
                coupon = coupon,
                isRevealed = unlockedIds.contains(coupon.id),
                onReveal = {
                    if (!unlockedIds.contains(coupon.id)) {
                        unlockedIds.add(coupon.id)
                        if (unlockedIds.size == coupons.size) {
                            onShowModal("🎉", "All Coupons Unlocked!", "Saare 10 date coupons unlock ho gaye hain! Dobara khelne ke liye Reshuffle dabayein.")
                        }
                    }
                }
            )
        }
    }
}

@Composable
private fun ScratchCouponCard(
    index: Int,
    coupon: ScratchCoupon,
    isRevealed: Boolean,
    onReveal: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    val scratchedPoints = remember(coupon.id, isRevealed) { mutableStateListOf<Offset>() }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = palette.cardBg,
        border = BorderStroke(1.dp, palette.luxuryGoldGlow),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Coupon #$index",
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = palette.luxuryGold
                )
                Text(
                    text = if (isRevealed) "Unlocked" else "Scratch / Tap",
                    style = MaterialTheme.typography.labelSmall,
                    color = if (isRevealed) AbhiMuskanColors.SuccessGreen else palette.rosePink
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(palette.lightBg)
                    .border(1.5.dp, palette.luxuryGold, RoundedCornerShape(12.dp))
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(horizontal = 12.dp)
                ) {
                    Text(text = coupon.icon, fontSize = 26.sp)
                    Text(
                        text = coupon.title,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.primaryBg,
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = coupon.subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.lightMuted,
                        textAlign = TextAlign.Center
                    )
                }

                if (!isRevealed) {
                    Canvas(
                        modifier = Modifier
                            .fillMaxSize()
                            .pointerInput(coupon.id) {
                                detectDragGestures { change, _ ->
                                    change.consume()
                                    scratchedPoints.add(change.position)
                                    if (scratchedPoints.size >= 14) onReveal()
                                }
                            }
                            .clickable(onClick = onReveal)
                    ) {
                        drawRect(
                            brush = Brush.linearGradient(
                                listOf(Color(0xFFD4AF37), Color(0xFFF5DF98), Color(0xFFC89B2C), Color(0xFF8A6114))
                            )
                        )
                        drawRect(
                            color = Color.White.copy(alpha = 0.45f),
                            topLeft = Offset(10f, 10f),
                            size = Size(size.width - 20f, size.height - 20f),
                            style = Stroke(3f)
                        )
                        drawContext.canvas.nativeCanvas.drawText(
                            "Scratch Here or Tap to Reveal ✨",
                            size.width / 2f,
                            size.height / 2f + 10f,
                            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                                color = android.graphics.Color.parseColor("#260514")
                                textSize = 36f
                                textAlign = Paint.Align.CENTER
                                isFakeBoldText = true
                            }
                        )
                        scratchedPoints.forEach { pt ->
                            drawCircle(palette.lightBg, radius = 26f, center = pt)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun LoveWheelSection(
    onShowModal: (String, String, String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val scope = rememberCoroutineScope()
    val rotation = remember { Animatable(0f) }
    var spinning by remember { mutableStateOf(false) }
    var resultText by remember { mutableStateOf("") }
    val slices = AppDefaults.wheelSlices
    val sliceColors = listOf(
        Color(0xFF3B0D20), Color(0xFFD4AF37), Color(0xFF641B32), Color(0xFFE8A0B0),
        Color(0xFF2E0919), Color(0xFFC49A2C), Color(0xFF52162B), Color(0xFFF5B0C0)
    )
    val textColors = listOf(
        android.graphics.Color.parseColor("#FFF7EB"), android.graphics.Color.parseColor("#240713"),
        android.graphics.Color.parseColor("#FFF7EB"), android.graphics.Color.parseColor("#240713"),
        android.graphics.Color.parseColor("#FFF7EB"), android.graphics.Color.parseColor("#240713"),
        android.graphics.Color.parseColor("#FFF7EB"), android.graphics.Color.parseColor("#240713")
    )

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        SectionHeader(
            symbol = "🎡",
            title = "Game 4: Pyaar Ka Pahiya",
            subtitle = "Pahiya ghumayein aur dekhein Abhishek ki taraf se aaj aapko kaun sa romantic surprise milta hai! 💖",
            darkSurface = true
        )

        Box(contentAlignment = Alignment.TopCenter, modifier = Modifier.size(300.dp)) {
            Canvas(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 14.dp)
            ) {
                val radius = size.minDimension / 2f - 6f
                val center = Offset(size.width / 2f, size.height / 2f)
                val sweep = 360f / slices.size
                rotate(degrees = rotation.value, pivot = center) {
                    slices.forEachIndexed { idx, label ->
                        val startDeg = idx * sweep
                        drawArc(
                            color = sliceColors[idx % sliceColors.size],
                            startAngle = startDeg,
                            sweepAngle = sweep,
                            useCenter = true,
                            topLeft = Offset(center.x - radius, center.y - radius),
                            size = Size(radius * 2f, radius * 2f)
                        )
                        drawArc(
                            color = Color(0xFFD4AF37),
                            startAngle = startDeg,
                            sweepAngle = sweep,
                            useCenter = true,
                            topLeft = Offset(center.x - radius, center.y - radius),
                            size = Size(radius * 2f, radius * 2f),
                            style = Stroke(3f)
                        )
                        rotate(degrees = startDeg + sweep / 2f, pivot = center) {
                            drawContext.canvas.nativeCanvas.drawText(
                                label.take(15),
                                center.x + radius - 22f,
                                center.y + 8f,
                                Paint(Paint.ANTI_ALIAS_FLAG).apply {
                                    color = textColors[idx % textColors.size]
                                    textSize = 24f
                                    textAlign = Paint.Align.RIGHT
                                    isFakeBoldText = true
                                }
                            )
                        }
                    }
                    drawCircle(color = Color(0xFFD4AF37), radius = 24f, center = center)
                    drawCircle(color = Color.White, radius = 24f, center = center, style = Stroke(4f))
                }
            }
            Text(text = "▼", fontSize = 28.sp, color = palette.luxuryGold)
        }

        Spacer(modifier = Modifier.height(18.dp))
        LuxuryGoldButton(
            text = if (spinning) "Spinning…" else "🎡 Pahiya Ghumayein ✧",
            enabled = !spinning,
            onClick = {
                if (spinning) return@LuxuryGoldButton
                spinning = true
                scope.launch {
                    val delta = 360f * (5 + Random.nextInt(3)) + Random.nextFloat() * 360f
                    rotation.animateTo(
                        targetValue = rotation.value + delta,
                        animationSpec = tween(durationMillis = 3200, easing = FastOutSlowInEasing)
                    )
                    val norm = ((rotation.value % 360f) + 360f) % 360f
                    val topDeg = (270f - norm + 360f) % 360f
                    val winIdx = (floor(topDeg / (360f / slices.size)).toInt()) % slices.size
                    val prize = slices[winIdx]
                    resultText = "Won: “$prize”"
                    spinning = false
                    onShowModal("🎡", "Pyaar Ka Pahiya Result", "Aapne jeeta: “$prize” 💖")
                }
            },
            testTag = "spin_wheel_btn"
        )
        if (resultText.isNotEmpty()) {
            Spacer(modifier = Modifier.height(12.dp))
            Text(
                text = resultText,
                fontFamily = PlayfairDisplayFont,
                fontWeight = FontWeight.Bold,
                fontSize = 20.sp,
                color = palette.luxuryGold
            )
        }
    }
}

private data class MatchCardState(val id: Int, val icon: String, val flipped: Boolean = false, val matched: Boolean = false)

@Composable
fun MemoryMatchSection(
    onShowModal: (String, String, String) -> Unit
) {
    val palette = LocalRomanticPalette.current
    val scope = rememberCoroutineScope()
    var seed by remember { mutableIntStateOf(0) }
    val cards = remember(seed) {
        val deck = (AppDefaults.matchIcons + AppDefaults.matchIcons).shuffled()
        mutableStateListOf<MatchCardState>().apply {
            deck.forEachIndexed { i, ic -> add(MatchCardState(i, ic)) }
        }
    }
    var firstIdx by remember(seed) { mutableStateOf<Int?>(null) }
    var locked by remember(seed) { mutableStateOf(false) }
    var moves by remember(seed) { mutableIntStateOf(0) }
    var matchedPairs by remember(seed) { mutableIntStateOf(0) }
    var timerStarted by remember(seed) { mutableStateOf(false) }
    var seconds by remember(seed) { mutableIntStateOf(0) }

    LaunchedEffect(timerStarted, matchedPairs, seed) {
        while (timerStarted && matchedPairs < 8) {
            delay(1000L)
            seconds++
        }
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        SectionHeader(
            symbol = "🃏",
            title = "Game 3: Memory Match",
            subtitle = "Cards ko flip karein aur pyaar bhare symbols ki jodi dhoondhein! 🌹✨",
            darkSurface = true
        )

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = palette.cardBg,
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(14.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                Text("Moves: $moves", style = MaterialTheme.typography.labelLarge, color = palette.ivoryText)
                Text("Matched: $matchedPairs/8", style = MaterialTheme.typography.labelLarge, color = palette.luxuryGold)
                val mm = (seconds / 60).toString().padStart(2, '0')
                val ss = (seconds % 60).toString().padStart(2, '0')
                Text("Time: $mm:$ss", style = MaterialTheme.typography.labelLarge, color = palette.rosePink)
            }
        }
        Spacer(modifier = Modifier.height(14.dp))

        cards.chunked(4).forEachIndexed { rowIdx, row ->
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)
            ) {
                row.forEachIndexed { colIdx, card ->
                    val idx = rowIdx * 4 + colIdx
                    Surface(
                        onClick = {
                            if (locked || card.flipped || card.matched) return@Surface
                            timerStarted = true
                            cards[idx] = card.copy(flipped = true)
                            val prev = firstIdx
                            if (prev == null) {
                                firstIdx = idx
                            } else {
                                moves++
                                firstIdx = null
                                if (cards[prev].icon == card.icon) {
                                    cards[prev] = cards[prev].copy(matched = true)
                                    cards[idx] = cards[idx].copy(matched = true)
                                    matchedPairs++
                                    if (matchedPairs == 8) {
                                        onShowModal("🏆", "Memory Match Won!", "Mubarak ho Muskan ji! Aapne $moves moves mein saari jodiyan dhoondh li! 💕")
                                    }
                                } else {
                                    locked = true
                                    scope.launch {
                                        delay(650L)
                                        cards[prev] = cards[prev].copy(flipped = false)
                                        cards[idx] = cards[idx].copy(flipped = false)
                                        locked = false
                                    }
                                }
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        color = if (card.flipped || card.matched) palette.lightBg else palette.cardBg,
                        border = BorderStroke(1.5.dp, if (card.matched) AbhiMuskanColors.SuccessGreen else palette.luxuryGold),
                        modifier = Modifier.weight(1f).aspectRatio(1f)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = if (card.flipped || card.matched) card.icon else "❦",
                                fontSize = if (card.flipped || card.matched) 30.sp else 24.sp,
                                color = palette.luxuryGold
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))
        LuxuryGoldButton(text = "Khel Dobara Shuru Karein ↺", onClick = { seed++ }, testTag = "match_reset_btn")
    }
}

private data class FallingHeart(val id: Long, val xFraction: Float, val yFraction: Float, val emoji: String, val points: Int)

@Composable
fun CatchHeartsSection() {
    val palette = LocalRomanticPalette.current
    var playing by remember { mutableStateOf(false) }
    var finished by remember { mutableStateOf(false) }
    var score by remember { mutableIntStateOf(0) }
    var level by remember { mutableIntStateOf(1) }
    var target by remember { mutableIntStateOf(150) }
    var timeLeft by remember { mutableIntStateOf(45) }
    val hearts = remember { mutableStateListOf<FallingHeart>() }
    var idCounter by remember { mutableIntStateOf(0) }

    LaunchedEffect(playing, level) {
        if (!playing) return@LaunchedEffect
        var tick = 0
        while (playing && timeLeft > 0) {
            delay(100L)
            tick++
            if (tick % 10 == 0) {
                timeLeft--
            }
            if (tick % 6 == 0) {
                val isRose = Random.nextFloat() < 0.3f
                hearts.add(
                    FallingHeart(
                        id = (++idCounter).toLong(),
                        xFraction = 0.08f + Random.nextFloat() * 0.78f,
                        yFraction = 0f,
                        emoji = if (isRose) "🌹" else "💖",
                        points = if (isRose) 25 else 15
                    )
                )
            }
            val speed = 0.024f + level * 0.005f
            for (i in hearts.indices.reversed()) {
                val h = hearts[i]
                val nextY = h.yFraction + speed
                if (nextY > 1.05f) hearts.removeAt(i)
                else hearts[i] = h.copy(yFraction = nextY)
            }
            if (score >= target) {
                playing = false
                finished = true
            }
        }
        if (playing) {
            playing = false
            finished = true
        }
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp)
    ) {
        SectionHeader(
            symbol = "🏹",
            title = "Game 2: Catch the Hearts",
            subtitle = "Screen par aate hue dilon aur gulabon ko tap karein aur points kamayein! 🌹💖",
            darkSurface = true
        )

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = palette.cardBg,
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(14.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                Text("Score: $score", color = palette.luxuryGold, fontWeight = FontWeight.Bold)
                Text("Target: $target (Lv.$level)", color = palette.ivoryText)
                Text("${timeLeft}s", color = palette.rosePink, fontWeight = FontWeight.Bold)
            }
        }
        Spacer(modifier = Modifier.height(12.dp))

        BoxWithConstraints(
            modifier = Modifier
                .fillMaxWidth()
                .height(340.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFF280716), Color(0xFF4B122B))))
                .border(1.5.dp, palette.luxuryGold, RoundedCornerShape(20.dp))
        ) {
            val wPx = constraints.maxWidth.toFloat()
            val hPx = constraints.maxHeight.toFloat()

            if (!playing && !finished) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.align(Alignment.Center).padding(20.dp)
                ) {
                    Text("💖", fontSize = 48.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text("Collect Abhishek's Love", fontFamily = PlayfairDisplayFont, fontWeight = FontWeight.Bold, fontSize = 20.sp, color = palette.luxuryGold)
                    Text("Gir rahe hearts (+15) aur roses (+25) par tap kijiye!", style = MaterialTheme.typography.bodySmall, color = palette.mutedText, textAlign = TextAlign.Center)
                    Spacer(modifier = Modifier.height(14.dp))
                    LuxuryGoldButton(text = "Start Game ✧", onClick = {
                        hearts.clear(); score = 0; timeLeft = 45; finished = false; playing = true
                    }, testTag = "catch_start_btn")
                }
            } else if (finished) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.align(Alignment.Center).padding(20.dp)
                ) {
                    val won = score >= target
                    Text(if (won) "🏆" else "💕", fontSize = 48.sp)
                    Text(
                        if (won) "Level $level Completed!" else "Time Up!",
                        fontFamily = PlayfairDisplayFont,
                        fontWeight = FontWeight.Bold,
                        fontSize = 22.sp,
                        color = palette.luxuryGold
                    )
                    Text("Final Score: $score", style = MaterialTheme.typography.bodyLarge, color = palette.ivoryText)
                    Spacer(modifier = Modifier.height(14.dp))
                    LuxuryGoldButton(text = if (won) "Agla Level Khelein ↗" else "Try Again", onClick = {
                        if (won) { level++; target += 80 }
                        hearts.clear(); score = 0; timeLeft = 45; finished = false; playing = true
                    })
                }
            } else {
                hearts.forEach { h ->
                    Text(
                        text = h.emoji,
                        fontSize = 34.sp,
                        modifier = Modifier
                            .offset { IntOffset((h.xFraction * (wPx - 120f)).roundToInt(), (h.yFraction * (hPx - 100f)).roundToInt()) }
                            .minimumInteractiveComponentSize()
                            .clickable {
                                score += h.points
                                hearts.remove(h)
                            }
                    )
                }
            }
        }
    }
}
