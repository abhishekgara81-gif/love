package com.aistudio.abhishekmuskan.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.lifecycle.AndroidViewModel
import com.aistudio.abhishekmuskan.data.AppDefaults
import com.aistudio.abhishekmuskan.data.AppSection
import com.aistudio.abhishekmuskan.data.BucketItem
import com.aistudio.abhishekmuskan.data.GalleryPhoto
import com.aistudio.abhishekmuskan.data.LetterPoint
import com.aistudio.abhishekmuskan.data.LocalRepository
import com.aistudio.abhishekmuskan.data.LoveNote
import com.aistudio.abhishekmuskan.data.ModalMessage
import com.aistudio.abhishekmuskan.data.MusicController
import com.aistudio.abhishekmuskan.data.PersistedAppData
import com.aistudio.abhishekmuskan.data.UserPhoto
import com.aistudio.abhishekmuskan.ui.theme.AppThemeMode
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.UUID

enum class AppGate {
    LOCK,
    PERMISSION,
    MAIN
}

data class AppUiState(
    val gate: AppGate = AppGate.LOCK,
    val activeSection: AppSection = AppSection.HOME,
    val hasPasscodeSet: Boolean = false,
    val lockError: String? = null,
    val themeMode: AppThemeMode = AppThemeMode.WINE,
    val isMusicPlaying: Boolean = false,
    val isLullabyPlaying: Boolean = false,
    val mixtapeSideB: Boolean = false,
    val sparklesEnabled: Boolean = true,
    val currentChit: String = "“Aapki muskurahat dekh kar mera poora din ban jata hai.”",
    val selectedMoodKey: String = "miss",
    val sealedVowNums: Set<Int> = emptySet(),
    val timelineReactions: Map<Int, Int> = emptyMap(),
    val sharedLetter: com.aistudio.abhishekmuskan.data.SharedLetterData = AppDefaults.defaultSharedLetter,
    val notes: List<LoveNote> = AppDefaults.defaultNotes,
    val bucketList: List<BucketItem> = AppDefaults.defaultBucketList,
    val userPhotos: List<UserPhoto> = emptyList(),
    val favoritePhotoIds: Set<String> = emptySet(),
    val customAlbums: List<String> = listOf("Favorites", "First Meet", "Future Dreams"),
    val heartbeatPulseCount: Int = 0,
    val secretUnlocked: Boolean = false,
    val modalMessage: ModalMessage? = null,
    val toastMessage: String? = null
) {
    val allGalleryPhotos: List<GalleryPhoto>
        get() {
            val bundled = AppDefaults.bundledGallery.map { photo ->
                photo.copy(isFavorite = favoritePhotoIds.contains(photo.id))
            }
            val uploaded = userPhotos.map { up ->
                GalleryPhoto(
                    id = up.id,
                    uriString = up.uriString,
                    caption = up.caption,
                    polaroidCaption = up.caption,
                    album = up.album,
                    isFavorite = favoritePhotoIds.contains(up.id) || up.isFavorite,
                    tag = up.tag,
                    isUserAdded = true
                )
            }
            return uploaded + bundled
        }
}

class AppViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = LocalRepository(application)
    private val music = MusicController(application)
    private var persisted: PersistedAppData = repo.load()

    private val _uiState = MutableStateFlow(buildInitialState(persisted))
    val uiState: StateFlow<AppUiState> = _uiState.asStateFlow()

    private fun buildInitialState(data: PersistedAppData): AppUiState {
        val hasPass = !data.passcodeHash.isNullOrBlank() && !data.passcodeSalt.isNullOrBlank()
        val isRemembered = System.currentTimeMillis() < data.rememberedUntilMs
        val initialGate = when {
            !hasPass -> AppGate.LOCK
            isRemembered -> AppGate.MAIN
            else -> AppGate.LOCK
        }
        val mode = AppThemeMode.entries.firstOrNull { it.id == data.themeId } ?: AppThemeMode.WINE
        return AppUiState(
            gate = initialGate,
            hasPasscodeSet = hasPass,
            themeMode = mode,
            sparklesEnabled = data.sparklesEnabled,
            sealedVowNums = data.sealedVowNums,
            timelineReactions = data.timelineReactions,
            sharedLetter = data.sharedLetter,
            notes = data.notes,
            bucketList = data.bucketList,
            userPhotos = data.userPhotos,
            favoritePhotoIds = data.favoritePhotoIds,
            customAlbums = data.customAlbums,
            heartbeatPulseCount = data.heartbeatPulseCount
        )
    }

    private fun persist(transform: (PersistedAppData) -> PersistedAppData) {
        persisted = transform(persisted)
        repo.save(persisted)
    }

    fun submitPasscode(input: String, rememberDevice: Boolean) {
        val trimmed = input.trim()
        val storedHash = persisted.passcodeHash
        val storedSalt = persisted.passcodeSalt

        if (storedHash.isNullOrBlank() || storedSalt.isNullOrBlank()) {
            if (trimmed.length < 4) {
                _uiState.update { it.copy(lockError = "Kam se kam 4 characters ka passcode banayein.") }
                return
            }
            val (hash, salt) = LocalRepository.hashPasscode(trimmed)
            val rememberUntil = if (rememberDevice) System.currentTimeMillis() + 7L * 24 * 60 * 60 * 1000 else 0L
            persist { it.copy(passcodeHash = hash, passcodeSalt = salt, rememberedUntilMs = rememberUntil) }
            _uiState.update { it.copy(gate = AppGate.PERMISSION, hasPasscodeSet = true, lockError = null) }
            showToast("Private passcode saved securely!")
        } else {
            if (LocalRepository.verifyPasscode(trimmed, storedHash, storedSalt)) {
                val rememberUntil = if (rememberDevice) System.currentTimeMillis() + 7L * 24 * 60 * 60 * 1000 else 0L
                persist { it.copy(rememberedUntilMs = rememberUntil) }
                _uiState.update { it.copy(gate = AppGate.PERMISSION, lockError = null) }
            } else {
                _uiState.update { it.copy(lockError = "Galat passcode! Kripya dobara koshish karein.") }
            }
        }
    }

    fun enterWithoutPasscode() {
        _uiState.update { it.copy(gate = AppGate.PERMISSION, lockError = null) }
    }

    fun enterMainSite() {
        _uiState.update { it.copy(gate = AppGate.MAIN, activeSection = AppSection.HOME) }
    }

    fun signOut() {
        persist { it.copy(rememberedUntilMs = 0L) }
        _uiState.update { it.copy(gate = AppGate.LOCK, lockError = null) }
    }

    fun selectSection(section: AppSection) {
        _uiState.update { it.copy(activeSection = section) }
    }

    fun cycleTheme() {
        val all = AppThemeMode.entries
        val next = all[(all.indexOf(_uiState.value.themeMode) + 1) % all.size]
        persist { it.copy(themeId = next.id) }
        _uiState.update { it.copy(themeMode = next) }
        showToast("Theme: ${next.label}")
    }

    fun toggleSparkles() {
        val next = !_uiState.value.sparklesEnabled
        persist { it.copy(sparklesEnabled = next) }
        _uiState.update { it.copy(sparklesEnabled = next) }
        showToast(if (next) "Sparkles enabled" else "Sparkles paused")
    }

    fun toggleMusic() {
        val playing = music.togglePlayback()
        _uiState.update { it.copy(isMusicPlaying = playing, isLullabyPlaying = false) }
    }

    fun toggleLullaby() {
        val playing = music.toggleLullaby()
        _uiState.update { it.copy(isMusicPlaying = playing, isLullabyPlaying = playing) }
        showToast(if (playing) "Soft lullaby playing 🎶" else "Lullaby paused")
    }

    fun flipMixtapeSide() {
        _uiState.update { it.copy(mixtapeSideB = !it.mixtapeSideB) }
    }

    fun pullRandomChit() {
        val options = AppDefaults.chits.filter { it != _uiState.value.currentChit }
        val next = options.randomOrNull() ?: AppDefaults.chits.first()
        _uiState.update { it.copy(currentChit = next) }
        gentleHaptic()
    }

    fun selectMood(moodKey: String) {
        _uiState.update { it.copy(selectedMoodKey = moodKey) }
    }

    fun sendTimelineReaction(itemId: Int) {
        val updated = _uiState.value.timelineReactions.toMutableMap()
        updated[itemId] = (updated[itemId] ?: 0) + 1
        persist { it.copy(timelineReactions = updated) }
        _uiState.update { it.copy(timelineReactions = updated) }
        gentleHaptic()
    }

    fun toggleSealVow(vowNum: Int) {
        val updated = _uiState.value.sealedVowNums.toMutableSet()
        val added = if (updated.contains(vowNum)) {
            updated.remove(vowNum)
            false
        } else {
            updated.add(vowNum)
            true
        }
        persist { it.copy(sealedVowNums = updated) }
        _uiState.update { it.copy(sealedVowNums = updated) }
        if (added) {
            gentleHaptic()
            showToast("Waada #$vowNum sealed with love! 💍")
        }
    }

    fun addLetterPoint(isMuskan: Boolean, text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        val nowIso = LocalRepository.formatIsoNow()
        val point = LetterPoint(
            id = "${if (isMuskan) "mus" else "abh"}-${System.currentTimeMillis()}",
            text = trimmed.take(600),
            date = LocalRepository.formatNowDateTime(),
            createdAt = nowIso
        )
        val cur = _uiState.value.sharedLetter
        val next = if (isMuskan) {
            cur.copy(createdAt = cur.createdAt ?: nowIso, updatedAt = nowIso, muskanPoints = cur.muskanPoints + point)
        } else {
            cur.copy(createdAt = cur.createdAt ?: nowIso, updatedAt = nowIso, abhishekPoints = cur.abhishekPoints + point)
        }
        persist { it.copy(sharedLetter = next) }
        _uiState.update { it.copy(sharedLetter = next) }
        showToast("Prem patra point saved!")
    }

    fun editLetterPoint(isMuskan: Boolean, pointId: String, newText: String) {
        val trimmed = newText.trim()
        if (trimmed.isEmpty()) return
        val nowIso = LocalRepository.formatIsoNow()
        val cur = _uiState.value.sharedLetter
        val mapper: (LetterPoint) -> LetterPoint = { pt ->
            if (pt.id == pointId) pt.copy(text = trimmed.take(600), updatedAt = nowIso) else pt
        }
        val next = if (isMuskan) {
            cur.copy(updatedAt = nowIso, muskanPoints = cur.muskanPoints.map(mapper))
        } else {
            cur.copy(updatedAt = nowIso, abhishekPoints = cur.abhishekPoints.map(mapper))
        }
        persist { it.copy(sharedLetter = next) }
        _uiState.update { it.copy(sharedLetter = next) }
        showToast("Entry updated!")
    }

    fun deleteLetterPoint(isMuskan: Boolean, pointId: String) {
        val nowIso = LocalRepository.formatIsoNow()
        val cur = _uiState.value.sharedLetter
        val next = if (isMuskan) {
            cur.copy(updatedAt = nowIso, muskanPoints = cur.muskanPoints.filterNot { it.id == pointId })
        } else {
            cur.copy(updatedAt = nowIso, abhishekPoints = cur.abhishekPoints.filterNot { it.id == pointId })
        }
        persist { it.copy(sharedLetter = next) }
        _uiState.update { it.copy(sharedLetter = next) }
        showToast("Point removed.")
    }

    fun addNote(text: String, author: String, color: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        val note = LoveNote(
            id = "note-${UUID.randomUUID().toString().take(8)}",
            text = trimmed.take(140),
            author = author,
            color = color,
            date = LocalRepository.formatNowDateTime()
        )
        val updated = listOf(note) + _uiState.value.notes
        persist { it.copy(notes = updated) }
        _uiState.update { it.copy(notes = updated) }
        showToast("Note pinned to board! 📌")
    }

    fun editNote(noteId: String, newText: String) {
        val trimmed = newText.trim()
        if (trimmed.isEmpty()) return
        val updated = _uiState.value.notes.map { if (it.id == noteId) it.copy(text = trimmed.take(140)) else it }
        persist { it.copy(notes = updated) }
        _uiState.update { it.copy(notes = updated) }
        showToast("Note updated!")
    }

    fun deleteNote(noteId: String) {
        val updated = _uiState.value.notes.filterNot { it.id == noteId }
        persist { it.copy(notes = updated) }
        _uiState.update { it.copy(notes = updated) }
        showToast("Note removed.")
    }

    fun addBucketDream(text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        val item = BucketItem(id = "b-${System.currentTimeMillis()}", text = trimmed, done = false)
        val updated = _uiState.value.bucketList + item
        persist { it.copy(bucketList = updated) }
        _uiState.update { it.copy(bucketList = updated) }
        showToast("Naya sapna add ho gaya! ✨")
    }

    fun toggleBucketDream(id: String) {
        val updated = _uiState.value.bucketList.map { if (it.id == id) it.copy(done = !it.done) else it }
        persist { it.copy(bucketList = updated) }
        _uiState.update { it.copy(bucketList = updated) }
        gentleHaptic()
    }

    fun deleteBucketDream(id: String) {
        val updated = _uiState.value.bucketList.filterNot { it.id == id }
        persist { it.copy(bucketList = updated) }
        _uiState.update { it.copy(bucketList = updated) }
        showToast("Sapna list se hataya gaya.")
    }

    fun addUserPhoto(uri: Uri, caption: String, tag: String = "Uploaded", album: String = "Memories") {
        val context = getApplication<Application>()
        try {
            context.contentResolver.takePersistableUriPermission(
                uri,
                Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        } catch (_: Exception) {
        }
        val photo = UserPhoto(
            id = "u-${System.currentTimeMillis()}",
            uriString = uri.toString(),
            caption = caption.ifBlank { "Hamari nayi pyaari yaad 💕" },
            album = album,
            tag = tag,
            createdAt = LocalRepository.formatNowDateTime()
        )
        val updated = listOf(photo) + _uiState.value.userPhotos
        persist { it.copy(userPhotos = updated) }
        _uiState.update { it.copy(userPhotos = updated) }
        showToast("Photo added to Our Private Museum! 📸")
    }

    fun deleteUserPhoto(id: String) {
        val updated = _uiState.value.userPhotos.filterNot { it.id == id }
        persist { it.copy(userPhotos = updated) }
        _uiState.update { it.copy(userPhotos = updated) }
        showToast("Photo removed.")
    }

    fun toggleFavoritePhoto(id: String) {
        val updated = _uiState.value.favoritePhotoIds.toMutableSet()
        if (updated.contains(id)) updated.remove(id) else updated.add(id)
        persist { it.copy(favoritePhotoIds = updated) }
        _uiState.update { it.copy(favoritePhotoIds = updated) }
    }

    fun addCustomAlbum(name: String) {
        val trimmed = name.trim()
        if (trimmed.isEmpty() || _uiState.value.customAlbums.contains(trimmed)) return
        val updated = _uiState.value.customAlbums + trimmed
        persist { it.copy(customAlbums = updated) }
        _uiState.update { it.copy(customAlbums = updated) }
        showToast("Album '$trimmed' created!")
    }

    fun unlockSecretRoom() {
        _uiState.update { it.copy(secretUnlocked = true) }
        gentleHaptic()
    }

    fun sendHeartbeatPulse() {
        val nextCount = _uiState.value.heartbeatPulseCount + 1
        persist { it.copy(heartbeatPulseCount = nextCount) }
        _uiState.update { it.copy(heartbeatPulseCount = nextCount) }
        gentleHaptic()
        showModal("💓", "Heartbeat Sent!", "Muskan ki dhadkan Abhishek tak pahunch gayi! Total heartbeats sent: $nextCount 💖")
    }

    fun exportBackupText(): String = repo.exportJson(persisted)

    fun showModal(symbol: String, title: String, body: String) {
        _uiState.update { it.copy(modalMessage = ModalMessage(symbol, title, body)) }
    }

    fun dismissModal() {
        _uiState.update { it.copy(modalMessage = null) }
    }

    fun showToast(msg: String) {
        _uiState.update { it.copy(toastMessage = msg) }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    fun formatSharedLetterText(): String {
        val data = _uiState.value.sharedLetter
        val sb = StringBuilder()
        sb.appendLine("OUR SHARED LETTER — ABHISHEK & MUSKAN")
        data.updatedAt?.let { sb.appendLine("Updated: $it") }
        sb.appendLine("\n=== ABHISHEK KI TARAF SE ===")
        if (data.abhishekPoints.isEmpty()) sb.appendLine("(Khali)")
        data.abhishekPoints.forEachIndexed { idx, p ->
            sb.appendLine("${idx + 1}. ${p.text} (${p.date})")
        }
        sb.appendLine("\n=== MUSKAN JI KI TARAF SE ===")
        if (data.muskanPoints.isEmpty()) sb.appendLine("(Khali)")
        data.muskanPoints.forEachIndexed { idx, p ->
            sb.appendLine("${idx + 1}. ${p.text} (${p.date})")
        }
        sb.appendLine("\n— 1 June 2024 to Forever")
        return sb.toString()
    }

    private fun gentleHaptic() {
        try {
            val ctx = getApplication<Application>()
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createOneShot(40, VibrationEffect.DEFAULT_AMPLITUDE))
            }
        } catch (_: Exception) {
        }
    }

    override fun onCleared() {
        music.release()
        super.onCleared()
    }
}
