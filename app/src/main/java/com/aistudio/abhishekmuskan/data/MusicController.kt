package com.aistudio.abhishekmuskan.data

import android.content.Context
import android.media.MediaPlayer
import com.aistudio.abhishekmuskan.R

class MusicController(private val context: Context) {
    private var mediaPlayer: MediaPlayer? = null
    private var isSoftMode: Boolean = false

    fun togglePlayback(): Boolean {
        val player = ensurePlayer() ?: return false
        return if (player.isPlaying) {
            player.pause()
            false
        } else {
            isSoftMode = false
            player.setVolume(0.85f, 0.85f)
            player.start()
            true
        }
    }

    fun toggleLullaby(): Boolean {
        val player = ensurePlayer() ?: return false
        return if (player.isPlaying && isSoftMode) {
            player.pause()
            isSoftMode = false
            false
        } else {
            isSoftMode = true
            player.setVolume(0.32f, 0.32f)
            if (!player.isPlaying) {
                player.start()
            }
            true
        }
    }

    fun playIfNotPlaying(): Boolean {
        val player = ensurePlayer() ?: return false
        if (!player.isPlaying) {
            player.setVolume(0.75f, 0.75f)
            player.start()
        }
        return true
    }

    fun isPlaying(): Boolean = mediaPlayer?.isPlaying == true

    fun release() {
        try {
            mediaPlayer?.stop()
            mediaPlayer?.release()
        } catch (_: Exception) {
        } finally {
            mediaPlayer = null
        }
    }

    private fun ensurePlayer(): MediaPlayer? {
        if (mediaPlayer != null) return mediaPlayer
        return try {
            MediaPlayer.create(context.applicationContext, R.raw.music1)?.apply {
                isLooping = true
                setVolume(0.8f, 0.8f)
                mediaPlayer = this
            }
        } catch (_: Exception) {
            null
        }
    }
}
