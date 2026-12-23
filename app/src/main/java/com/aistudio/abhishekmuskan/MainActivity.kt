package com.aistudio.abhishekmuskan

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.aistudio.abhishekmuskan.data.AppHub
import com.aistudio.abhishekmuskan.data.AppSection
import com.aistudio.abhishekmuskan.ui.AppGate
import com.aistudio.abhishekmuskan.ui.AppViewModel
import com.aistudio.abhishekmuskan.ui.components.HubSubNavigationBar
import com.aistudio.abhishekmuskan.ui.components.LuxuryModalDialog
import com.aistudio.abhishekmuskan.ui.components.RomanticAppHeader
import com.aistudio.abhishekmuskan.ui.components.RomanticBottomBar
import com.aistudio.abhishekmuskan.ui.components.SparkleAmbienceBackground
import com.aistudio.abhishekmuskan.ui.screens.BucketListSection
import com.aistudio.abhishekmuskan.ui.screens.CatchHeartsSection
import com.aistudio.abhishekmuskan.ui.screens.ChitsJarSection
import com.aistudio.abhishekmuskan.ui.screens.ComfortMoodsSection
import com.aistudio.abhishekmuskan.ui.screens.CreativeStudioSection
import com.aistudio.abhishekmuskan.ui.screens.GoodnightSection
import com.aistudio.abhishekmuskan.ui.screens.HomeSection
import com.aistudio.abhishekmuskan.ui.screens.LockScreen
import com.aistudio.abhishekmuskan.ui.screens.LoveNotesSection
import com.aistudio.abhishekmuskan.ui.screens.LoveWheelSection
import com.aistudio.abhishekmuskan.ui.screens.MemoryMatchSection
import com.aistudio.abhishekmuskan.ui.screens.MuseumSection
import com.aistudio.abhishekmuskan.ui.screens.OpenWhenSection
import com.aistudio.abhishekmuskan.ui.screens.PermissionScreen
import com.aistudio.abhishekmuskan.ui.screens.PolaroidBoothSection
import com.aistudio.abhishekmuskan.ui.screens.QuizSection
import com.aistudio.abhishekmuskan.ui.screens.ReasonsSection
import com.aistudio.abhishekmuskan.ui.screens.ScratchCardsSection
import com.aistudio.abhishekmuskan.ui.screens.SecretVaultSection
import com.aistudio.abhishekmuskan.ui.screens.SharedLetterSection
import com.aistudio.abhishekmuskan.ui.screens.StarSkySection
import com.aistudio.abhishekmuskan.ui.screens.StorySection
import com.aistudio.abhishekmuskan.ui.screens.VowsSection
import com.aistudio.abhishekmuskan.ui.theme.AbhiMuskanTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            AbhiMuskanApp()
        }
    }
}

@Composable
private fun AbhiMuskanApp(viewModel: AppViewModel = viewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }
    val lastHubSection = remember { mutableStateMapOf<AppHub, AppSection>() }

    LaunchedEffect(state.activeSection) {
        if (state.activeSection.hub != AppHub.HOME) {
            lastHubSection[state.activeSection.hub] = state.activeSection
        }
    }

    LaunchedEffect(state.toastMessage) {
        state.toastMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            viewModel.clearToast()
        }
    }

    AbhiMuskanTheme(themeMode = state.themeMode) {
        when (state.gate) {
            AppGate.LOCK -> LockScreen(
                hasPasscodeSet = state.hasPasscodeSet,
                errorMessage = state.lockError,
                onUnlock = { pass, remember -> viewModel.submitPasscode(pass, remember) },
                onContinueWithoutLock = { viewModel.enterWithoutPasscode() }
            )

            AppGate.PERMISSION -> PermissionScreen(
                onEnter = { viewModel.enterMainSite() }
            )

            AppGate.MAIN -> {
                if (state.activeSection != AppSection.HOME) {
                    BackHandler {
                        viewModel.selectSection(AppSection.HOME)
                    }
                }

                Box(modifier = Modifier.fillMaxSize()) {
                    SparkleAmbienceBackground(enabled = state.sparklesEnabled)

                    Scaffold(
                        containerColor = Color.Transparent,
                        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
                        topBar = {
                            RomanticAppHeader(
                                activeSection = state.activeSection,
                                isMusicPlaying = state.isMusicPlaying,
                                sparklesEnabled = state.sparklesEnabled,
                                secretUnlocked = state.secretUnlocked,
                                onSelectSection = viewModel::selectSection,
                                onToggleSparkles = viewModel::toggleSparkles,
                                onCycleTheme = viewModel::cycleTheme,
                                onToggleMusic = viewModel::toggleMusic,
                                onSignOut = viewModel::signOut
                            )
                        },
                        bottomBar = {
                            RomanticBottomBar(
                                activeSection = state.activeSection,
                                onSelectHub = { hub ->
                                    val target = if (hub == AppHub.HOME) {
                                        AppSection.HOME
                                    } else {
                                        lastHubSection[hub] ?: hub.defaultSection
                                    }
                                    viewModel.selectSection(target)
                                }
                            )
                        }
                    ) { innerPadding ->
                        val scrollState = rememberScrollState()
                        LaunchedEffect(state.activeSection) {
                            scrollState.scrollTo(0)
                        }

                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(innerPadding)
                        ) {
                            HubSubNavigationBar(
                                activeSection = state.activeSection,
                                onSelectSection = viewModel::selectSection
                            )

                            AnimatedContent(
                                targetState = state.activeSection,
                                transitionSpec = {
                                    fadeIn(animationSpec = tween(180)) togetherWith fadeOut(animationSpec = tween(130))
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .weight(1f),
                                label = "sectionSwitch"
                            ) { section ->
                                Box(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .verticalScroll(scrollState),
                                    contentAlignment = Alignment.TopCenter
                                ) {
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .widthIn(max = 680.dp)
                                    ) {
                                        when (section) {
                                            AppSection.HOME -> HomeSection(
                                                isMusicPlaying = state.isMusicPlaying,
                                                mixtapeSideB = state.mixtapeSideB,
                                                sealedVowCount = state.sealedVowNums.size,
                                                bucketDoneCount = state.bucketList.count { it.done },
                                                bucketTotalCount = state.bucketList.size,
                                                notesCount = state.notes.size,
                                                heartbeatCount = state.heartbeatPulseCount,
                                                secretUnlocked = state.secretUnlocked,
                                                onNavigate = viewModel::selectSection,
                                                onToggleMusic = viewModel::toggleMusic,
                                                onFlipSide = viewModel::flipMixtapeSide
                                            )

                                            AppSection.CHITS -> ChitsJarSection(
                                                currentChit = state.currentChit,
                                                onPullChit = viewModel::pullRandomChit
                                            )

                                    AppSection.MOODS -> ComfortMoodsSection(
                                        selectedMoodKey = state.selectedMoodKey,
                                        onSelectMood = viewModel::selectMood
                                    )

                                    AppSection.STORY -> StorySection(
                                        reactions = state.timelineReactions,
                                        onReact = viewModel::sendTimelineReaction
                                    )

                                    AppSection.VOWS -> VowsSection(
                                        sealedVowNums = state.sealedVowNums,
                                        onToggleSeal = viewModel::toggleSealVow
                                    )

                                    AppSection.REASONS -> ReasonsSection(
                                        onOpenReason = { num, text ->
                                            viewModel.showModal("💌", "Reason #$num", text)
                                        }
                                    )

                                    AppSection.OPEN_WHEN -> OpenWhenSection(
                                        onOpenLetter = { icon, title, body ->
                                            viewModel.showModal(icon, title, body)
                                        }
                                    )

                                    AppSection.LETTER -> SharedLetterSection(
                                        letter = state.sharedLetter,
                                        formattedCopyText = viewModel.formatSharedLetterText(),
                                        onAddPoint = viewModel::addLetterPoint,
                                        onEditPoint = viewModel::editLetterPoint,
                                        onDeletePoint = viewModel::deleteLetterPoint,
                                        onShowToast = viewModel::showToast
                                    )

                                    AppSection.NOTES -> LoveNotesSection(
                                        notes = state.notes,
                                        onAddNote = viewModel::addNote,
                                        onEditNote = viewModel::editNote,
                                        onDeleteNote = viewModel::deleteNote
                                    )

                                    AppSection.MUSEUM -> MuseumSection(
                                        photos = state.allGalleryPhotos,
                                        onAddPhoto = viewModel::addUserPhoto,
                                        onDeleteUserPhoto = viewModel::deleteUserPhoto,
                                        onToggleFavorite = viewModel::toggleFavoritePhoto
                                    )

                                    AppSection.STUDIO -> CreativeStudioSection(
                                        photos = state.allGalleryPhotos,
                                        albums = state.customAlbums,
                                        onAddAlbum = viewModel::addCustomAlbum,
                                        onToggleFavorite = viewModel::toggleFavoritePhoto,
                                        onShowToast = viewModel::showToast
                                    )

                                    AppSection.POLAROID -> PolaroidBoothSection(
                                        photos = state.allGalleryPhotos,
                                        onShowToast = viewModel::showToast
                                    )

                                    AppSection.STAR_SKY -> StarSkySection()

                                    AppSection.QUIZ -> QuizSection()

                                    AppSection.SCRATCH -> ScratchCardsSection(
                                        onShowModal = viewModel::showModal
                                    )

                                    AppSection.WHEEL -> LoveWheelSection(
                                        onShowModal = viewModel::showModal
                                    )

                                    AppSection.MATCH -> MemoryMatchSection(
                                        onShowModal = viewModel::showModal
                                    )

                                    AppSection.CATCH -> CatchHeartsSection()

                                    AppSection.BUCKET -> BucketListSection(
                                        items = state.bucketList,
                                        onAddDream = viewModel::addBucketDream,
                                        onToggleDream = viewModel::toggleBucketDream,
                                        onDeleteDream = viewModel::deleteBucketDream
                                    )

                                    AppSection.GOODNIGHT -> GoodnightSection(
                                        isLullabyPlaying = state.isLullabyPlaying,
                                        onToggleLullaby = viewModel::toggleLullaby
                                    )

                                    AppSection.SECRET -> SecretVaultSection(
                                        secretUnlocked = state.secretUnlocked,
                                        heartbeatCount = state.heartbeatPulseCount,
                                        onUnlock = viewModel::unlockSecretRoom,
                                        onSendPulse = viewModel::sendHeartbeatPulse,
                                        onExportBackupJson = viewModel::exportBackupText,
                                        onShowToast = viewModel::showToast
                                    )
                                }

                                        Spacer(modifier = Modifier.height(24.dp))
                                    }
                                }
                            }
                        }
                    }

                    state.modalMessage?.let { modal ->
                        LuxuryModalDialog(message = modal, onDismiss = viewModel::dismissModal)
                    }
                }
            }
        }
    }
}
