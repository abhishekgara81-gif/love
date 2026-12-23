package com.aistudio.abhishekmuskan.data

import androidx.annotation.DrawableRes
import kotlinx.serialization.Serializable

data class TimelineItem(
    val id: Int,
    val badge: String,
    val title: String,
    val desc: String,
    @DrawableRes val imageRes: Int,
    val reactionLabel: String
)

data class VowItem(
    val num: Int,
    val icon: String,
    val title: String,
    val text: String
)

data class OpenWhenLetter(
    val key: String,
    val icon: String,
    val cardTitle: String,
    val cardPreview: String,
    val modalTitle: String,
    val letter: String
)

data class MoodItem(
    val key: String,
    val label: String,
    val title: String,
    val text: String
)

data class ScratchCoupon(
    val id: Int,
    val icon: String,
    val title: String,
    val subtitle: String
)

data class QuizQuestion(
    val q: String,
    val options: List<String>,
    val feedback: String
)

@Serializable
data class BucketItem(
    val id: String,
    val text: String,
    val done: Boolean = false
)

@Serializable
data class LetterPoint(
    val id: String,
    val text: String,
    val date: String,
    val createdAt: String? = null,
    val updatedAt: String? = null
)

@Serializable
data class SharedLetterData(
    val createdAt: String? = "2024-06-01T12:00:00.000Z",
    val updatedAt: String? = null,
    val abhishekPoints: List<LetterPoint> = emptyList(),
    val muskanPoints: List<LetterPoint> = emptyList()
)

@Serializable
data class LoveNote(
    val id: String,
    val text: String,
    val author: String,
    val color: String,
    val date: String
)

@Serializable
data class UserPhoto(
    val id: String,
    val uriString: String,
    val caption: String,
    val album: String = "Memories",
    val isFavorite: Boolean = false,
    val tag: String = "Uploaded",
    val createdAt: String = ""
)

data class GalleryPhoto(
    val id: String,
    @DrawableRes val imageRes: Int? = null,
    val uriString: String? = null,
    val caption: String,
    val polaroidCaption: String,
    val album: String = "Memories",
    val isFavorite: Boolean = false,
    val tag: String = "Archive",
    val isUserAdded: Boolean = false
)

data class StudioFilter(
    val id: String,
    val name: String,
    val saturation: Float = 1f,
    val contrast: Float = 1f,
    val brightness: Float = 0f,
    val tintHex: Long = 0x00000000L,
    val tintAlpha: Float = 0f
)

data class CollageTemplate(
    val id: String,
    val label: String,
    val maxPhotos: Int,
    val defaultTitle: String
)

@Serializable
data class PersistedAppData(
    val themeId: String = "wine",
    val passcodeHash: String? = null,
    val passcodeSalt: String? = null,
    val rememberedUntilMs: Long = 0L,
    val sealedVowNums: Set<Int> = emptySet(),
    val timelineReactions: Map<Int, Int> = emptyMap(),
    val heartbeatPulseCount: Int = 0,
    val sharedLetter: SharedLetterData = SharedLetterData(),
    val notes: List<LoveNote> = emptyList(),
    val bucketList: List<BucketItem> = emptyList(),
    val userPhotos: List<UserPhoto> = emptyList(),
    val favoritePhotoIds: Set<String> = emptySet(),
    val customAlbums: List<String> = listOf("Favorites", "First Meet", "Future Dreams"),
    val sparklesEnabled: Boolean = true
)

data class ModalMessage(
    val symbol: String,
    val title: String,
    val body: String
)

enum class AppHub(val label: String, val subtitle: String, val defaultSection: AppSection) {
    HOME("Home", "Hamari Pyaari Duniya", AppSection.HOME),
    STORY("Story", "Journey & Promises", AppSection.STORY),
    LETTERS("Letters", "Words From The Heart", AppSection.LETTER),
    GALLERY("Gallery", "Memories & Studio", AppSection.MUSEUM),
    PLAY("Play", "Games & Surprises", AppSection.QUIZ)
}

enum class AppSection(
    val label: String,
    val tabLabel: String,
    val eyebrow: String,
    val hub: AppHub,
    val emoji: String
) {
    HOME("Home", "Home", "OUR WORLD", AppHub.HOME, "🏠"),
    CHITS("Chits Jar", "Chits", "DAILY NOTE", AppHub.LETTERS, "🏺"),
    MOODS("Moods", "Moods", "COMFORT", AppHub.LETTERS, "🫂"),
    STORY("Our Story", "Timeline", "OUR JOURNEY", AppHub.STORY, "📖"),
    VOWS("7 Sacred Vows", "7 Vows", "PROMISES", AppHub.STORY, "📜"),
    REASONS("20 Reasons", "Reasons", "WHY I LOVE YOU", AppHub.STORY, "💌"),
    BUCKET("Bucket List", "Dreams", "FUTURE GOALS", AppHub.STORY, "✨"),
    LETTER("Prem Patra", "Letter", "SHARED LETTER", AppHub.LETTERS, "✍️"),
    OPEN_WHEN("Open When", "Open When", "FOR EVERY MOMENT", AppHub.LETTERS, "📬"),
    NOTES("Love Notes", "Notes", "STICKY BOARD", AppHub.LETTERS, "📌"),
    MUSEUM("Private Museum", "Museum", "PHOTO ARCHIVE", AppHub.GALLERY, "📸"),
    STUDIO("Creative Studio", "Studio", "EDITOR & COLLAGE", AppHub.GALLERY, "🎬"),
    POLAROID("Polaroid Booth", "Polaroid", "VINTAGE PRINTS", AppHub.GALLERY, "🖼️"),
    QUIZ("50Q Love Quiz", "50Q Quiz", "GAME 01", AppHub.PLAY, "🧩"),
    SCRATCH("Scratch Cards", "Scratch", "GAME 02", AppHub.PLAY, "🎟️"),
    WHEEL("Love Wheel", "Wheel", "GAME 03", AppHub.PLAY, "🎡"),
    MATCH("Memory Match", "Match", "GAME 04", AppHub.PLAY, "🃏"),
    CATCH("Catch Hearts", "Catch", "GAME 05", AppHub.PLAY, "🏹"),
    STAR_SKY("Our Star Sky", "Star Sky", "CELESTIAL", AppHub.HOME, "🌌"),
    GOODNIGHT("Goodnight Mode", "Sukoon", "NIGHT RITUAL", AppHub.HOME, "🌙"),
    SECRET("Secret Vault", "Vault", "PRIVATE KEEPSAKE", AppHub.HOME, "🗝️")
}
