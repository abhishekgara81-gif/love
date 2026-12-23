package com.aistudio.abhishekmuskan.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.abhishekmuskan.R

val PlayfairDisplayFont = FontFamily(
    Font(R.font.playfair_display, FontWeight.Normal),
    Font(R.font.playfair_display, FontWeight.Medium),
    Font(R.font.playfair_display, FontWeight.SemiBold),
    Font(R.font.playfair_display, FontWeight.Bold)
)

val CormorantGaramondFont = FontFamily(
    Font(R.font.cormorant_garamond, FontWeight.Normal),
    Font(R.font.cormorant_garamond, FontWeight.Medium),
    Font(R.font.cormorant_garamond, FontWeight.SemiBold),
    Font(R.font.cormorant_garamond, FontWeight.Bold)
)

val InterFont = FontFamily(
    Font(R.font.inter, FontWeight.Light),
    Font(R.font.inter, FontWeight.Normal),
    Font(R.font.inter, FontWeight.Medium),
    Font(R.font.inter, FontWeight.SemiBold),
    Font(R.font.inter, FontWeight.Bold)
)

val MarckScriptFont = FontFamily(
    Font(R.font.marck_script, FontWeight.Normal)
)

enum class AppThemeMode(val id: String, val label: String) {
    WINE("wine", "Royal Wine"),
    MIDNIGHT("midnight", "Midnight Romance"),
    CHAMPAGNE("champagne", "Rose Champagne")
}

@Immutable
data class RomanticPalette(
    val mode: AppThemeMode,
    val primaryBg: Color,
    val secondaryBg: Color,
    val cardBg: Color,
    val cardBgSubtle: Color,
    val luxuryGold: Color,
    val luxuryGoldDark: Color,
    val luxuryGoldGlow: Color,
    val rosePink: Color,
    val roseDeep: Color,
    val ivoryText: Color,
    val mutedText: Color,
    val lightBg: Color,
    val lightCardBg: Color,
    val lightText: Color,
    val lightMuted: Color,
    val headerBg: Color,
    val onGold: Color
)

val WinePalette = RomanticPalette(
    mode = AppThemeMode.WINE,
    primaryBg = Color(0xFF3B0D20),
    secondaryBg = Color(0xFF641B32),
    cardBg = Color(0xFF51172B),
    cardBgSubtle = Color(0xBF51172B),
    luxuryGold = Color(0xFFD4AF37),
    luxuryGoldDark = Color(0xFFB38B1E),
    luxuryGoldGlow = Color(0x66D4AF37),
    rosePink = Color(0xFFE8A0B0),
    roseDeep = Color(0xFFB33959),
    ivoryText = Color(0xFFFFF7EB),
    mutedText = Color(0xFFE5C9D3),
    lightBg = Color(0xFFFDFAF6),
    lightCardBg = Color(0xFFFFFFFF),
    lightText = Color(0xFF2A131E),
    lightMuted = Color(0xFF6E4758),
    headerBg = Color(0xF51C050F),
    onGold = Color(0xFF240713)
)

val MidnightPalette = RomanticPalette(
    mode = AppThemeMode.MIDNIGHT,
    primaryBg = Color(0xFF120919),
    secondaryBg = Color(0xFF23122E),
    cardBg = Color(0xFF1D0F28),
    cardBgSubtle = Color(0xBF1D0F28),
    luxuryGold = Color(0xFFF4C430),
    luxuryGoldDark = Color(0xFFC99B1D),
    luxuryGoldGlow = Color(0x73F4C430),
    rosePink = Color(0xFFFF85A1),
    roseDeep = Color(0xFFDB2777),
    ivoryText = Color(0xFFF8F6FC),
    mutedText = Color(0xFFD7CCE3),
    lightBg = Color(0xFFF5EFF9),
    lightCardBg = Color(0xFFFFFFFF),
    lightText = Color(0xFF1D0F28),
    lightMuted = Color(0xFF5C4270),
    headerBg = Color(0xF5100716),
    onGold = Color(0xFF1D0F28)
)

val ChampagnePalette = RomanticPalette(
    mode = AppThemeMode.CHAMPAGNE,
    primaryBg = Color(0xFF4A1525),
    secondaryBg = Color(0xFF74253E),
    cardBg = Color(0xFF5F1C32),
    cardBgSubtle = Color(0xCC5F1C32),
    luxuryGold = Color(0xFFF3D17A),
    luxuryGoldDark = Color(0xFFC49D45),
    luxuryGoldGlow = Color(0x66F3D17A),
    rosePink = Color(0xFFF5B0C0),
    roseDeep = Color(0xFF9D2A4A),
    ivoryText = Color(0xFFFFFDFA),
    mutedText = Color(0xFFF0D4DC),
    lightBg = Color(0xFFFFFBF7),
    lightCardBg = Color(0xFFFFFFFF),
    lightText = Color(0xFF340C1A),
    lightMuted = Color(0xFF744253),
    headerBg = Color(0xF52D0B17),
    onGold = Color(0xFF2B0A16)
)

val LocalRomanticPalette = staticCompositionLocalOf { WinePalette }

val AppTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = PlayfairDisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 32.sp,
        lineHeight = 40.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineLarge = TextStyle(
        fontFamily = PlayfairDisplayFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 26.sp,
        lineHeight = 34.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = CormorantGaramondFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 30.sp
    ),
    titleLarge = TextStyle(
        fontFamily = PlayfairDisplayFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontFamily = CormorantGaramondFont,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    ),
    titleSmall = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelLarge = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 18.sp
    ),
    labelMedium = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelSmall = TextStyle(
        fontFamily = InterFont,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp
    )
)

val AppShapes = Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

fun paletteFor(mode: AppThemeMode): RomanticPalette = when (mode) {
    AppThemeMode.WINE -> WinePalette
    AppThemeMode.MIDNIGHT -> MidnightPalette
    AppThemeMode.CHAMPAGNE -> ChampagnePalette
}

@Composable
fun AbhiMuskanTheme(
    themeMode: AppThemeMode = AppThemeMode.WINE,
    content: @Composable () -> Unit
) {
    val palette = paletteFor(themeMode)
    val colorScheme = darkColorScheme(
        primary = palette.luxuryGold,
        onPrimary = palette.onGold,
        primaryContainer = palette.secondaryBg,
        onPrimaryContainer = palette.ivoryText,
        secondary = palette.rosePink,
        onSecondary = palette.onGold,
        secondaryContainer = palette.cardBg,
        onSecondaryContainer = palette.ivoryText,
        tertiary = palette.roseDeep,
        onTertiary = Color.White,
        background = palette.primaryBg,
        onBackground = palette.ivoryText,
        surface = palette.cardBg,
        onSurface = palette.ivoryText,
        surfaceVariant = palette.secondaryBg,
        onSurfaceVariant = palette.mutedText,
        outline = palette.luxuryGoldGlow,
        outlineVariant = palette.rosePink.copy(alpha = 0.25f)
    )

    CompositionLocalProvider(LocalRomanticPalette provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = AppTypography,
            shapes = AppShapes,
            content = content
        )
    }
}

object AbhiMuskanColors {
    val NotePink = Color(0xFFFFD6E0)
    val NoteYellow = Color(0xFFFFF3B8)
    val NoteBlue = Color(0xFFD6EEFF)
    val NoteGreen = Color(0xFFD8F5E3)
    val NoteText = Color(0xFF2B121D)
    val ParchmentBg = Color(0xFFFCF5E8)
    val ParchmentBorder = Color(0xFFD4AF37)
    val ParchmentInk = Color(0xFF3B1725)
    val SuccessGreen = Color(0xFF38A169)
    val DangerRed = Color(0xFFE55D77)
}
