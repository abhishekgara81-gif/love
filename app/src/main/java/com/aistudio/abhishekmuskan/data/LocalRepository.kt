package com.aistudio.abhishekmuskan.data

import android.content.Context
import android.util.Base64
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.security.MessageDigest
import java.security.SecureRandom
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class LocalRepository(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = true
    }

    private val storageFile: File
        get() = File(context.filesDir, "abhi_muskan_data_v1.json")

    fun load(): PersistedAppData {
        return try {
            if (!storageFile.exists()) {
                defaultData()
            } else {
                val raw = storageFile.readText()
                val decoded = json.decodeFromString<PersistedAppData>(raw)
                decoded.copy(
                    sharedLetter = if (decoded.sharedLetter.abhishekPoints.isEmpty() &&
                        decoded.sharedLetter.muskanPoints.isEmpty() &&
                        decoded.sharedLetter.updatedAt == null
                    ) {
                        AppDefaults.defaultSharedLetter
                    } else {
                        decoded.sharedLetter
                    },
                    bucketList = if (decoded.bucketList.isEmpty()) AppDefaults.defaultBucketList else decoded.bucketList,
                    notes = if (decoded.notes.isEmpty()) AppDefaults.defaultNotes else decoded.notes
                )
            }
        } catch (_: Exception) {
            defaultData()
        }
    }

    fun save(data: PersistedAppData) {
        try {
            storageFile.writeText(json.encodeToString(data))
        } catch (_: Exception) {
            // Keep running smoothly with in-memory state if disk write fails
        }
    }

    fun exportJson(data: PersistedAppData): String {
        return json.encodeToString(data.copy(passcodeHash = null, passcodeSalt = null))
    }

    private fun defaultData(): PersistedAppData = PersistedAppData(
        sharedLetter = AppDefaults.defaultSharedLetter,
        notes = AppDefaults.defaultNotes,
        bucketList = AppDefaults.defaultBucketList
    )

    companion object {
        fun hashPasscode(passcode: String, saltBase64: String? = null): Pair<String, String> {
            val saltBytes = if (saltBase64 != null) {
                Base64.decode(saltBase64, Base64.NO_WRAP)
            } else {
                ByteArray(16).also { SecureRandom().nextBytes(it) }
            }
            val digest = MessageDigest.getInstance("SHA-256")
            digest.update(saltBytes)
            val hashBytes = digest.digest(passcode.toByteArray(Charsets.UTF_8))
            return Base64.encodeToString(hashBytes, Base64.NO_WRAP) to
                Base64.encodeToString(saltBytes, Base64.NO_WRAP)
        }

        fun verifyPasscode(passcode: String, storedHash: String, storedSalt: String): Boolean {
            val (computedHash, _) = hashPasscode(passcode, storedSalt)
            return MessageDigest.isEqual(
                computedHash.toByteArray(Charsets.UTF_8),
                storedHash.toByteArray(Charsets.UTF_8)
            )
        }

        fun formatNowDateTime(): String {
            val fmt = SimpleDateFormat("d MMMM yyyy · hh:mm a", Locale.US)
            return fmt.format(Date())
        }

        fun formatIsoNow(): String {
            val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
            return fmt.format(Date())
        }
    }
}
