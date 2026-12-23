package com.aistudio.abhishekmuskan.ui.screens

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
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.R
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.ui.components.LuxuryGoldButton
import com.aistudio.abhishekmuskan.ui.theme.CormorantGaramondFont
import com.aistudio.abhishekmuskan.ui.theme.LocalRomanticPalette
import com.aistudio.abhishekmuskan.ui.theme.PlayfairDisplayFont
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun LockScreen(
    hasPasscodeSet: Boolean,
    errorMessage: String?,
    onUnlock: (String, Boolean) -> Unit,
    onContinueWithoutLock: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    var passcode by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var rememberDevice by remember { mutableStateOf(true) }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Color(0xFF4D142D), Color(0xFF14020A)),
                    radius = 1200f
                )
            )
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .padding(20.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = palette.cardBg.copy(alpha = 0.96f),
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            shadowElevation = 18.dp,
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 460.dp)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 30.dp)
            ) {
                Image(
                    painter = painterResource(id = R.drawable.couple_emblem),
                    contentDescription = "Abhishek and Muskan Emblem",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(86.dp)
                        .clip(CircleShape)
                        .border(2.dp, palette.luxuryGold, CircleShape)
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(text = "🔐", fontSize = 24.sp)
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Only for Muskan Ji & Abhishek",
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 24.sp,
                    color = palette.luxuryGold,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = if (hasPasscodeSet) {
                        "Hamari private duniya mein aane ke liye passcode darj karein:"
                    } else {
                        "Apni private duniya ke liye apna passcode set karein (ya seedha aage badhein):"
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = palette.mutedText,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(18.dp))

                OutlinedTextField(
                    value = passcode,
                    onValueChange = { passcode = it },
                    singleLine = true,
                    placeholder = {
                        Text(
                            if (hasPasscodeSet) "Enter passcode…" else "Create passcode (min 4 chars)…",
                            color = Color(0xFF6D4B57)
                        )
                    },
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(
                            onClick = { showPassword = !showPassword },
                            modifier = Modifier.testTag("toggle_pass_eye")
                        ) {
                            Icon(
                                imageVector = if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                contentDescription = if (showPassword) "Hide passcode" else "Show passcode",
                                tint = Color(0xFF6D4B57)
                            )
                        }
                    },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = Color(0xFF1A050F),
                        unfocusedTextColor = Color(0xFF1A050F),
                        focusedBorderColor = palette.luxuryGold,
                        unfocusedBorderColor = palette.rosePink
                    ),
                    shape = RoundedCornerShape(999.dp),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { onUnlock(passcode, rememberDevice) }),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("passcode_input")
                )

                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Checkbox(
                        checked = rememberDevice,
                        onCheckedChange = { rememberDevice = it },
                        colors = CheckboxDefaults.colors(
                            checkedColor = palette.luxuryGold,
                            checkmarkColor = palette.onGold,
                            uncheckedColor = palette.rosePink
                        )
                    )
                    Text(
                        text = "Remember this device (7 days)",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.ivoryText
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))
                LuxuryGoldButton(
                    text = if (hasPasscodeSet) "Hamari Duniya Kholein" else "Set Passcode & Enter",
                    onClick = { onUnlock(passcode, rememberDevice) },
                    modifier = Modifier.fillMaxWidth(),
                    testTag = "unlock_button"
                )

                if (!errorMessage.isNullOrBlank()) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = errorMessage,
                        color = Color(0xFFFF859D),
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.SemiBold,
                        textAlign = TextAlign.Center
                    )
                }

                if (!hasPasscodeSet) {
                    Spacer(modifier = Modifier.height(8.dp))
                    TextButton(
                        onClick = onContinueWithoutLock,
                        modifier = Modifier.testTag("skip_lock_button")
                    ) {
                        Text(
                            text = "Enter Without Passcode →",
                            color = palette.rosePink,
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }
        }
    }
}

private data class PetalSpec(val x: Float, val speed: Float, val size: Float, val sway: Float, val phase: Float, val color: Color)

@Composable
fun PermissionScreen(
    onEnter: () -> Unit
) {
    val palette = LocalRomanticPalette.current
    val petals = remember {
        val rng = Random(99)
        val petalColors = listOf(Color(0xFFE05279), Color(0xFFF08DA8), Color(0xFFC22D58), Color(0xFFFFB6C9))
        List(22) {
            PetalSpec(
                x = rng.nextFloat(),
                speed = rng.nextFloat() * 0.45f + 0.25f,
                size = rng.nextFloat() * 14f + 10f,
                sway = rng.nextFloat() * 0.06f + 0.02f,
                phase = rng.nextFloat() * 6.28f,
                color = petalColors[rng.nextInt(petalColors.size)].copy(alpha = 0.72f)
            )
        }
    }
    val infinite = rememberInfiniteTransition(label = "petals")
    val fallProgress by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(9000, easing = LinearEasing), RepeatMode.Restart),
        label = "fall"
    )
    val pulse by infinite.animateFloat(
        initialValue = 1f,
        targetValue = 1.045f,
        animationSpec = infiniteRepeatable(tween(1100), RepeatMode.Reverse),
        label = "pulse"
    )

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Color(0xFF51172B), Color(0xFF19030C)),
                    radius = 1200f
                )
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            petals.forEach { p ->
                val y = ((fallProgress * p.speed + p.phase / 6.28f) % 1.1f) * size.height - 20f
                val x = (p.x + sin((fallProgress * 6.28f + p.phase).toDouble()).toFloat() * p.sway) * size.width
                rotate(degrees = (fallProgress * 360f + p.phase * 57f), pivot = Offset(x, y)) {
                    drawOval(
                        color = p.color,
                        topLeft = Offset(x - p.size * 0.6f, y - p.size),
                        size = Size(p.size * 1.2f, p.size * 1.7f)
                    )
                }
            }
        }

        Surface(
            shape = RoundedCornerShape(24.dp),
            color = palette.cardBg.copy(alpha = 0.94f),
            border = BorderStroke(1.dp, palette.luxuryGoldGlow),
            shadowElevation = 20.dp,
            modifier = Modifier
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(20.dp)
                .fillMaxWidth()
                .widthIn(max = 500.dp)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 24.dp, vertical = 30.dp)
            ) {
                Text(text = "🌹", fontSize = 48.sp)
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "✦ IJAZAT-E-ISHQ ✦",
                    style = MaterialTheme.typography.labelMedium,
                    color = palette.luxuryGold,
                    letterSpacing = 2.5.sp
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = AppDefaults.PERMISSION_TITLE,
                    fontFamily = PlayfairDisplayFont,
                    fontWeight = FontWeight.Bold,
                    fontSize = 23.sp,
                    lineHeight = 31.sp,
                    color = Color.White,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(18.dp))

                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xD9240813),
                    border = BorderStroke(1.dp, palette.luxuryGold.copy(alpha = 0.7f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        AppDefaults.permissionShayari.forEach { line ->
                            Text(
                                text = line,
                                fontFamily = CormorantGaramondFont,
                                fontStyle = FontStyle.Italic,
                                fontSize = 18.sp,
                                lineHeight = 25.sp,
                                color = palette.ivoryText,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(22.dp))
                LuxuryGoldButton(
                    text = AppDefaults.PERMISSION_BTN,
                    onClick = onEnter,
                    modifier = Modifier
                        .fillMaxWidth()
                        .scale(pulse),
                    testTag = "grant_permission_btn"
                )
            }
        }
    }
}
