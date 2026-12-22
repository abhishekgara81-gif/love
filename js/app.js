// =========================================================================
// ABHISHEK & MUSKAN — HAMARI PYAARI DUNIYA (LIFE APP V2.0)
// Core Frontend Engine: Server-Side Auth, Safe Sync, Accessibility & UX
// =========================================================================
// Zero hardcoded passwords, hashes, secret tokens, or cloud master keys.

const CLOUD_NAME = "pmyght66";
const UPLOAD_PRESET = "yx0vmjjc";

const AUTH_API = "/api/auth";
const CONTENT_API = "/api/content";
const GALLERY_API = "/api/gallery";

const COUNT_RESET_CYCLE = "v1";
const DEFAULT_HEARTBEATS = 0;
const DEFAULT_LIKES = [2, 2, 2, 2];

const LOCAL_PHOTOS_KEY = "abhishek-muskan-cloud-photos-v1";
const LOCAL_BUCKET_KEY = "abhishek-muskan-bucket-list-v2";
const LOCAL_NOTES_KEY = "abhishek-muskan-love-notes-v1";
const LOCAL_PULSE_KEY = `abhishek-muskan-pulse-${COUNT_RESET_CYCLE}`;
const LOCAL_REACTIONS_KEY = `abhishek-muskan-reactions-${COUNT_RESET_CYCLE}`;
const LOCAL_SEALED_VOWS_KEY = "abhishek-muskan-sealed-vows-v2";
const CLOUD_CONTENT_CACHE_KEY = "abhishek-muskan-cloud-content";
const CUSTOM_QUIZ_CACHE_KEY = "abhishek-muskan-custom-quiz";
const THEME_STORAGE_KEY = "abhishek-muskan-theme-v2";
const SPARKLE_STORAGE_KEY = "abhishek-muskan-sparkles-v2";

// Runtime state (never used as proof of server authorization)
let isSessionAuthenticated = false;
let cloudSyncTimer = null;
let liveClockInterval = null;
let ambienceRafId = null;
let skyRafId = null;
let skyResizeBound = null;
let ambienceResizeBound = null;
let appInitialized = false;
let deferredInstallPrompt = null;
let pendingSwWorker = null;
let catchRafId = null;
let catchLastFrameTime = 0;
let lastCloudUpdatedAt = null;
let editingNoteId = null;

const prefersReducedMotionQuery =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

function shouldReduceMotion() {
  return Boolean(prefersReducedMotionQuery && prefersReducedMotionQuery.matches);
}

// ==========================================
// 1. SAFE UTILITIES & FEEDBACK TOAST
// ==========================================
function safeEscape(str) {
  if (typeof window.escapeHtml === "function") return window.escapeHtml(str);
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function parseLocalDate(value, fallbackYear, fallbackMonthZeroIdx, fallbackDay) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [y, m, d] = value.trim().split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0);
  }
  const parsed = value ? new Date(value) : null;
  if (parsed && !isNaN(parsed.getTime())) return parsed;
  return new Date(fallbackYear, fallbackMonthZeroIdx, fallbackDay, 0, 0, 0);
}

function isAllowedImageSource(src) {
  if (typeof src !== "string" || !src.trim()) return false;
  const trimmed = src.trim();
  if (trimmed.startsWith("https://")) return true;
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/") ||
    trimmed.toLowerCase().startsWith("javascript:") ||
    trimmed.toLowerCase().startsWith("data:")
  ) {
    return false;
  }
  return !trimmed.split("/").includes("..");
}

let toastHideTimer = null;
function showToast(message, type = "info") {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "app-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = String(message || "");
  toast.dataset.type = type;
  toast.classList.add("show");
  clearTimeout(toastHideTimer);
  toastHideTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3600);
}
window.showToast = showToast;

function updateSyncBadge(elementId, text, state = "saved") {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = text;
  el.dataset.state = state;
}

function updateOnlineBanner() {
  const banner = document.getElementById("app-offline-banner");
  if (!banner) return;
  if (navigator.onLine === false) {
    banner.style.display = "flex";
  } else {
    banner.style.display = "none";
  }
}
window.addEventListener("online", () => {
  updateOnlineBanner();
  if (isSessionAuthenticated) {
    showToast("Back online. Syncing updates…", "info");
    syncAdminCloudContent();
  }
});
window.addEventListener("offline", () => {
  updateOnlineBanner();
  showToast("You are offline. Changes save locally until reconnected.", "warning");
});

// ==========================================
// 2. WEB AUDIO SYNTHESIZER (ROMANTIC CHIMES)
// ==========================================
let audioCtx = null;
function getAudioContext() {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  } catch {}
  return audioCtx;
}

function playRomanticChime(type = "glissando") {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === "glissando") {
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.48);
      });
    } else if (type === "bell") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    }
  } catch {}
}

// ==========================================
// 3. STEP 1: SERVER-SIDE AUTHENTICATION & LOGOUT
// ==========================================
function setLockError(msg) {
  const lockErr = document.getElementById("lock-err");
  if (!lockErr) return;
  if (!msg) {
    lockErr.textContent = "";
    lockErr.style.display = "none";
  } else {
    lockErr.textContent = msg;
    lockErr.style.display = "block";
  }
}

function showLockScreen() {
  const lockScreen = document.getElementById("lock-screen");
  const permissionScreen = document.getElementById("permission-screen");
  const mainContent = document.getElementById("main-content");
  if (mainContent) mainContent.style.display = "none";
  if (permissionScreen) {
    permissionScreen.style.display = "none";
    permissionScreen.style.opacity = "1";
  }
  if (lockScreen) {
    lockScreen.style.display = "flex";
    lockScreen.style.opacity = "1";
  }
  const passInput = document.getElementById("site-pass");
  if (passInput) {
    passInput.value = "";
    passInput.disabled = false;
  }
}

function showPermissionScreen() {
  const lockScreen = document.getElementById("lock-screen");
  const permissionScreen = document.getElementById("permission-screen");
  if (!lockScreen || !permissionScreen) return;
  lockScreen.style.transition = "opacity 0.35s ease";
  lockScreen.style.opacity = "0";
  setTimeout(() => {
    lockScreen.style.display = "none";
    permissionScreen.style.display = "flex";
    permissionScreen.style.opacity = "1";
    startRosePetals();
  }, 350);
}

async function checkServerSession() {
  try {
    const res = await fetch(`${AUTH_API}?scope=app`, {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data && data.authenticated) {
      isSessionAuthenticated = true;
      return true;
    }
    if (data && data.configured === false) {
      setLockError("Server authentication is not configured yet. Please set environment variables.");
    }
  } catch {}
  return false;
}

async function doUnlock() {
  const passInput = document.getElementById("site-pass");
  const rememberChk = document.getElementById("remember-me-chk");
  const unlockBtn = document.getElementById("unlock-btn");

  if (!passInput) return;
  const entered = passInput.value;
  if (!entered || !entered.trim()) {
    setLockError("Please enter your passcode.");
    passInput.focus();
    return;
  }

  setLockError("");
  if (unlockBtn) {
    unlockBtn.disabled = true;
    unlockBtn.textContent = "Verifying…";
  }

  try {
    const res = await fetch(AUTH_API, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "login",
        scope: "app",
        password: entered,
        remember: Boolean(rememberChk && rememberChk.checked)
      })
    });

    const payload = await res.json().catch(() => ({}));

    if (res.ok && payload.authenticated) {
      isSessionAuthenticated = true;
      passInput.value = "";
      playRomanticChime("glissando");
      showPermissionScreen();
      syncAdminCloudContent();
      return;
    }

    if (res.status === 429) {
      setLockError(payload.error || "Too many attempts. Please wait before trying again.");
    } else if (res.status === 503) {
      setLockError(payload.error || "Server authentication is not configured yet.");
    } else {
      setLockError("Invalid credentials. Please try again.");
    }

    const card = document.querySelector(".lock-card");
    if (card && !shouldReduceMotion()) {
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
    }
    passInput.value = "";
    passInput.focus();
  } catch {
    setLockError("Unable to reach the server. Please check your connection and try again.");
  } finally {
    if (unlockBtn) {
      unlockBtn.disabled = false;
      unlockBtn.textContent = "Hamari Duniya Kholein";
    }
  }
}

async function doLogout() {
  if (!confirm("Kya aap logout karna chahte hain? Aapka saved data safe rahega.")) return;
  try {
    await fetch(AUTH_API, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout", scope: "app" })
    });
  } catch {}

  isSessionAuthenticated = false;
  stopBackgroundLoops();
  const bgAudio = document.getElementById("bg-audio");
  if (bgAudio && !bgAudio.paused) {
    bgAudio.pause();
  }
  updateMusicUI(false);
  showLockScreen();
  showToast("Signed out safely.", "info");
}

function stopBackgroundLoops() {
  if (cloudSyncTimer) {
    clearInterval(cloudSyncTimer);
    cloudSyncTimer = null;
  }
  if (liveClockInterval) {
    clearInterval(liveClockInterval);
    liveClockInterval = null;
  }
  if (ambienceRafId) {
    cancelAnimationFrame(ambienceRafId);
    ambienceRafId = null;
  }
  if (skyRafId) {
    cancelAnimationFrame(skyRafId);
    skyRafId = null;
  }
  if (catchRafId) {
    cancelAnimationFrame(catchRafId);
    catchRafId = null;
  }
  if (matchTimerInterval) {
    clearInterval(matchTimerInterval);
    matchTimerInterval = null;
  }
  if (window.CreativeStudio && typeof window.CreativeStudio.stopCamera === "function") {
    window.CreativeStudio.stopCamera();
  }
}

document.getElementById("toggle-pass-btn")?.addEventListener("click", () => {
  const passInput = document.getElementById("site-pass");
  const btn = document.getElementById("toggle-pass-btn");
  if (!passInput || !btn) return;
  const showing = passInput.type === "text";
  passInput.type = showing ? "password" : "text";
  btn.textContent = showing ? "👁️" : "🙈";
  btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
});

// ==========================================
// 4. STEP 2: ROSE PETALS GENERATOR
// ==========================================
function startRosePetals() {
  if (shouldReduceMotion()) return;
  const box = document.getElementById("petals-canvas-box");
  if (!box || box.children.length > 0) return;
  for (let i = 0; i < 14; i++) {
    const petal = document.createElement("span");
    petal.textContent = ["🌸", "🌹", "✨"][i % 3];
    petal.style.position = "absolute";
    petal.style.left = Math.random() * 100 + "%";
    petal.style.top = "-40px";
    petal.style.fontSize = (Math.random() * 0.9 + 0.85) + "rem";
    petal.style.opacity = "0.75";
    petal.style.animation = `floatUpward ${Math.random() * 4 + 5.5}s linear infinite`;
    petal.style.animationDirection = "reverse";
    box.appendChild(petal);
  }
}

// ==========================================
// 5. STEP 3: ENTER MAIN SITE FROM PERMISSION
// ==========================================
function enterMainSite() {
  if (!isSessionAuthenticated) {
    showLockScreen();
    setLockError("Session expired. Please sign in again.");
    return;
  }
  const permissionScreen = document.getElementById("permission-screen");
  const mainContent = document.getElementById("main-content");
  playRomanticChime("glissando");

  if (permissionScreen) {
    permissionScreen.style.transition = "opacity 0.35s ease";
    permissionScreen.style.opacity = "0";
  }

  setTimeout(() => {
    if (permissionScreen) permissionScreen.style.display = "none";
    if (mainContent) mainContent.style.display = "block";
    window.scrollTo({ top: 0, behavior: shouldReduceMotion() ? "auto" : "smooth" });
    updateOnlineBanner();
    startAudioPlay();
    initLiveLoveClock();
    initAmbienceParticles();
    if (typeof window.initScratchCardsGrid === "function") window.initScratchCardsGrid();
    if (typeof window.renderSharedLetter === "function") window.renderSharedLetter();
    initBucketList();
    initLoveNotes();
    initMatchGame();
    initConstellationSky();
    initLoveWheel();
    initStoryReactions();
    initVowSeals();
    startCloudSyncPolling();
    if (!appInitialized) {
      appInitialized = true;
    }
    if (window.loadCloudMedia) window.loadCloudMedia();
    if (window.CreativeStudio && typeof window.CreativeStudio.refreshGallery === "function") {
      window.CreativeStudio.refreshGallery();
    }
    syncAdminCloudContent();
  }, 350);
}

// ==========================================
// 6. UNIFIED MUSIC PLAYER & CASSETTE MIXTAPE
// ==========================================
let isSideA = true;
function updateMusicUI(isPlaying) {
  const musicBtn = document.getElementById("music-btn");
  const musicLabel = document.getElementById("music-label");
  const cassette = document.getElementById("retro-cassette");
  const tapeBtn = document.getElementById("tape-play-btn");

  musicBtn?.setAttribute("aria-pressed", isPlaying ? "true" : "false");
  musicBtn?.classList.toggle("playing", isPlaying);
  cassette?.classList.toggle("playing", isPlaying);
  if (musicLabel) musicLabel.textContent = isPlaying ? "Playing" : "Music";
  if (tapeBtn) tapeBtn.textContent = isPlaying ? "Pause Mixtape" : "Play Mixtape";
}

function startAudioPlay() {
  const bgAudio = document.getElementById("bg-audio");
  if (bgAudio && bgAudio.paused) {
    bgAudio.volume = 0.35;
    bgAudio.play()
      .then(() => updateMusicUI(true))
      .catch(() => updateMusicUI(false));
  }
}

function toggleMusicPlayback() {
  const bgAudio = document.getElementById("bg-audio");
  if (!bgAudio) return;
  if (bgAudio.paused) {
    bgAudio.play()
      .then(() => updateMusicUI(true))
      .catch(() => {
        updateMusicUI(false);
        showToast("Tap again or check audio file availability.", "warning");
      });
  } else {
    bgAudio.pause();
    updateMusicUI(false);
  }
}

function switchMixtapeSide() {
  isSideA = !isSideA;
  const sideLbl = document.getElementById("tape-side-label");
  const titleLbl = document.getElementById("tape-song-title");
  playRomanticChime("bell");
  if (isSideA) {
    if (sideLbl) sideLbl.textContent = "SIDE A";
    if (titleLbl) titleLbl.textContent = window.mixtapeSideAText || "“Hamari Dhadkan — Abhishek & Muskan”";
  } else {
    if (sideLbl) sideLbl.textContent = "SIDE B";
    if (titleLbl) titleLbl.textContent = window.mixtapeSideBText || "“Tere Sang Zindagi — Meri Muskan”";
  }
}

// ==========================================
// 7. THEME & SPARKLE TOGGLES (PERSISTED)
// ==========================================
const themes = ["wine", "midnight", "champagne"];
let currentThemeIdx = 0;

function applySavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && themes.includes(saved)) {
      currentThemeIdx = themes.indexOf(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch {}
}
applySavedTheme();

document.getElementById("theme-btn")?.addEventListener("click", () => {
  currentThemeIdx = (currentThemeIdx + 1) % themes.length;
  const newTheme = themes[currentThemeIdx];
  document.documentElement.setAttribute("data-theme", newTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  } catch {}
  showToast(`Theme: ${newTheme[0].toUpperCase() + newTheme.slice(1)}`, "info");
  playRomanticChime("bell");
});

const isCoarsePointer =
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
let sparklesEnabled = (() => {
  try {
    const saved = localStorage.getItem(SPARKLE_STORAGE_KEY);
    if (saved !== null) return saved === "true";
  } catch {}
  return !isCoarsePointer && !shouldReduceMotion();
})();

function updateSparkleBtn() {
  const btn = document.getElementById("sparkle-toggle");
  if (!btn) return;
  btn.style.opacity = sparklesEnabled ? "1" : "0.5";
  btn.setAttribute("aria-pressed", sparklesEnabled ? "true" : "false");
}
updateSparkleBtn();

document.getElementById("sparkle-toggle")?.addEventListener("click", () => {
  sparklesEnabled = !sparklesEnabled;
  try {
    localStorage.setItem(SPARKLE_STORAGE_KEY, String(sparklesEnabled));
  } catch {}
  updateSparkleBtn();
  showToast(sparklesEnabled ? "Sparkles enabled" : "Sparkles paused", "info");
});

let lastSparkleTime = 0;
function spawnSparkle(x, y) {
  if (!sparklesEnabled || shouldReduceMotion()) return;
  const now = Date.now();
  if (now - lastSparkleTime < 90) return;
  lastSparkleTime = now;

  const dot = document.createElement("div");
  dot.className = "sparkle-dot";
  dot.textContent = "✨";
  dot.style.left = x + "px";
  dot.style.top = y + "px";
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 800);
}
window.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") spawnSparkle(e.clientX, e.clientY);
}, { passive: true });

// ==========================================
// 8. AMBIENCE BACKGROUND PARTICLES (LIGHTWEIGHT)
// ==========================================
function initAmbienceParticles() {
  const canvas = document.getElementById("ambience-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (ambienceRafId) {
    cancelAnimationFrame(ambienceRafId);
    ambienceRafId = null;
  }

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  if (!ambienceResizeBound) {
    ambienceResizeBound = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", ambienceResizeBound, { passive: true });
  }

  if (shouldReduceMotion()) {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  const count = window.innerWidth < 600 ? 10 : 18;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.8 + 0.8,
    speedY: Math.random() * 0.28 + 0.1,
    speedX: (Math.random() - 0.5) * 0.18,
    opacity: Math.random() * 0.35 + 0.15
  }));

  function animate() {
    if (!isSessionAuthenticated || document.visibilityState === "hidden") {
      ambienceRafId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -5) {
        p.y = height + 5;
        p.x = Math.random() * width;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${p.opacity})`;
      ctx.fill();
    }
    ambienceRafId = requestAnimationFrame(animate);
  }
  ambienceRafId = requestAnimationFrame(animate);
}

// ==========================================
// 9. LIVE LOVE CLOCK & 5-YEAR WEDDING COUNTDOWN
// ==========================================
function initLiveLoveClock() {
  if (liveClockInterval) {
    clearInterval(liveClockInterval);
    liveClockInterval = null;
  }

  function getLiveDates() {
    const startDate =
      window.appStartDate && !isNaN(window.appStartDate.getTime())
        ? window.appStartDate
        : new Date(2024, 5, 1, 0, 0, 0);
    const targetDate =
      window.appTargetDate && !isNaN(window.appTargetDate.getTime())
        ? window.appTargetDate
        : new Date(2029, 5, 1, 0, 0, 0);
    return { startDate, targetDate };
  }

  function updateClocks() {
    const { startDate, targetDate } = getLiveDates();
    const now = new Date();
    const diffMs = Math.max(0, now - startDate);

    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs / 3600000) % 24);
    const minutes = Math.floor((diffMs / 60000) % 60);
    const seconds = Math.floor((diffMs / 1000) % 60);

    const daysEl = document.getElementById("clock-days");
    const hrsEl = document.getElementById("clock-hours");
    const minEl = document.getElementById("clock-minutes");
    const secEl = document.getElementById("clock-seconds");

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hrsEl) hrsEl.textContent = String(hours).padStart(2, "0");
    if (minEl) minEl.textContent = String(minutes).padStart(2, "0");
    if (secEl) secEl.textContent = String(seconds).padStart(2, "0");

    const shaadiDiff = targetDate - now;
    const shaadiEl = document.getElementById("shaadi-clock");
    if (shaadiEl) {
      if (shaadiDiff <= 0) {
        shaadiEl.textContent = "Milestone Reached!";
      } else {
        const sDays = Math.floor(shaadiDiff / 86400000);
        const sMonths = Math.floor(sDays / 30.4375);
        shaadiEl.textContent = `${sDays} Days (${sMonths} Months) Remaining`;
      }
    }
  }
  updateClocks();
  liveClockInterval = setInterval(updateClocks, 1000);
}

// ==========================================
// 10. CELEBRATION BOX & ACCESSIBLE MODAL HELPERS
// ==========================================
function triggerBalloonsAndButterflies() {
  if (shouldReduceMotion()) return;
  const box = document.getElementById("celebration-box");
  if (!box) return;
  const icons = ["🌸", "💖", "✨", "🌹"];
  for (let i = 0; i < 10; i++) {
    const el = document.createElement("div");
    el.className = "flyer";
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 90 + 4 + "%";
    el.style.animationDuration = Math.random() * 1.5 + 2.8 + "s";
    box.appendChild(el);
    setTimeout(() => el.remove(), 4400);
  }
}

function openModal(symbol, title, body) {
  const modal = document.getElementById("site-modal");
  const modalSymbol = document.getElementById("modal-symbol");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  if (!modal || !modalTitle || !modalBody) return;

  if (modalSymbol) modalSymbol.textContent = String(symbol || "💌");
  modalTitle.textContent = String(title || "");
  modalBody.innerHTML = "";
  if (body instanceof Node) {
    modalBody.appendChild(body);
  } else {
    const paragraph = document.createElement("p");
    paragraph.textContent = String(body ?? "");
    modalBody.appendChild(paragraph);
  }
  playRomanticChime("bell");
  if (!modal.open && typeof modal.showModal === "function") {
    modal.showModal();
  }
}

document.getElementById("modal-close")?.addEventListener("click", () => {
  const modal = document.getElementById("site-modal");
  if (modal && modal.open) modal.close();
});
document.getElementById("site-modal")?.addEventListener("click", (e) => {
  const modal = document.getElementById("site-modal");
  if (e.target === modal && modal.open) modal.close();
});

// ==========================================
// 11. TIMELINE REACTIONS (PERSISTED)
// ==========================================
function readStoryReactions() {
  try {
    let raw = localStorage.getItem(LOCAL_REACTIONS_KEY);
    if (!raw) {
      raw =
        localStorage.getItem("abhishek-muskan-story-reactions-v1") ||
        localStorage.getItem("abhishek-muskan-story-reactions");
      if (raw) localStorage.setItem(LOCAL_REACTIONS_KEY, raw);
    }
    if (raw) {
      const val = JSON.parse(raw);
      if (Array.isArray(val) && val.length > 0) return val;
    }
  } catch {}
  return [...DEFAULT_LIKES];
}

function initStoryReactions() {
  const reactions = readStoryReactions();
  document.querySelectorAll(".react-count").forEach((span, i) => {
    span.textContent = String(reactions[i] ?? 0);
  });
}

function sendHeartReaction(btn, idx) {
  const reactions = readStoryReactions();
  const safeIdx = typeof idx === "number" && idx >= 0 ? idx : 0;
  reactions[safeIdx] = (Number(reactions[safeIdx]) || 0) + 1;
  try {
    localStorage.setItem(LOCAL_REACTIONS_KEY, JSON.stringify(reactions));
  } catch {}

  const countSpan = btn?.querySelector(".react-count");
  if (countSpan) countSpan.textContent = String(reactions[safeIdx]);
  if (btn) {
    btn.classList.add("reacted");
    if (!shouldReduceMotion()) {
      btn.style.transform = "scale(1.08)";
      setTimeout(() => {
        btn.style.transform = "";
      }, 160);
    }
  }
  playRomanticChime("bell");
}

function resetStoryReactions() {
  const zeroes = readStoryReactions().map(() => 0);
  try {
    localStorage.setItem(LOCAL_REACTIONS_KEY, JSON.stringify(zeroes));
  } catch {}
  document.querySelectorAll(".react-count").forEach((span) => {
    span.textContent = "0";
  });
}

// ==========================================
// 12. 7 SACRED WAADE (PERSISTED SEAL STATE)
// ==========================================
function readSealedVows() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_SEALED_VOWS_KEY) || "[]");
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

function initVowSeals() {
  const sealed = readSealedVows();
  document.querySelectorAll(".vow-card .seal-btn").forEach((btn, idx) => {
    const vowId = btn.dataset.vowId || `vow-${idx}`;
    btn.dataset.vowId = vowId;
    const isSealed = sealed.has(vowId);
    btn.classList.toggle("sealed", isSealed);
    btn.setAttribute("aria-pressed", isSealed ? "true" : "false");
    btn.textContent = isSealed ? "Sealed With Love" : "Seal With My Heart";
  });
}

function sealVow(btn) {
  if (!btn) return;
  const vowId = btn.dataset.vowId || "vow-0";
  const sealed = readSealedVows();
  if (sealed.has(vowId)) {
    sealed.delete(vowId);
    btn.classList.remove("sealed");
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Seal With My Heart";
  } else {
    sealed.add(vowId);
    btn.classList.add("sealed");
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Sealed With Love";
    playRomanticChime("glissando");
    triggerBalloonsAndButterflies();
  }
  try {
    localStorage.setItem(LOCAL_SEALED_VOWS_KEY, JSON.stringify([...sealed]));
  } catch {}
}

// ==========================================
// 13. REASONS I CHOOSE YOU (20 REASONS)
// ==========================================
const reasonsData = [
  "Aap bina bole meri thakaan aur mera dukh samajh leti hain. 🌸",
  "Aapki muskurahat mere kharab se kharab din ko roshan kar deti hai. ✨",
  "Aap mere sapnon par mujhse zyada bharosa karti hain. 💖",
  "Aap jab mera haath thamein, tab duniya ka har darr chhota lagta hai. 🤝",
  "Aap meri sabse achhi dost aur sabse pyaari guide hain. 🌷",
  "Aapki care bilkul mummy ke dulaar jaisi shanti deti hai. 🤍",
  "Aapke saath har aam pal bhi yaadgaar ban jaata hai. 💫",
  "Main aapse aadhi raat ko bhi dil ki baat bina dare keh sakta hoon. 💌",
  "Hum chahe kitne bhi chup rahein, wo khamoshi bhi pyari lagti hai. 🕊️",
  "Aapki har dua mein sabse pehla hissa mera hota hai. 🌹",
  "Aapki masoom zidd mujhe har baar jeet leti hai. 🥰",
  "Aapne mujhe sikhaya ki sachi mohabbat kya hoti hai. 💕",
  "Aapke saath shaadi karke apna parivaar basana mera sabse bada sapna hai. 💍",
  "Aap meri har safalta par mujhse zyada khush hoti hain. 🏆",
  "Aapki awaz sunte hi mere dil ka har bojh halka ho jata hai. 🎶",
  "Aap meri har choti pasand aur na-pasand ka khayal rakhti hain. 🍓",
  "Aap jab sharmane lagti hain, tab aapse khoobsurat kuch nahi lagta. 😳",
  "Aapne mujhe ek behtar insaan aur sachcha humsafar banaya. 🌟",
  "Hamari ladai chahe 5 minute chale, par bina baat kiye hum reh nahi sakte. 🫂",
  "The Ultimate Truth: Meri har saans aur aakhri heartbeat sirf Muskan ji ke naam hai. ❤️"
];

function renderReasonsVault(list = reasonsData) {
  const reasonsGrid = document.getElementById("reasons-vault");
  if (!reasonsGrid) return;
  reasonsGrid.innerHTML = "";
  list.forEach((reason, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "reason-card";
    card.setAttribute("aria-label", `Open reason ${i + 1}`);
    const icon = document.createElement("span");
    icon.textContent = "💌";
    icon.setAttribute("aria-hidden", "true");
    const label = document.createElement("small");
    label.textContent = `Reason #${i + 1}`;
    card.append(icon, label);
    card.addEventListener("click", () => {
      openModal("💌", `Reason #${i + 1}`, `“${reason}”`);
    });
    reasonsGrid.appendChild(card);
  });
}
renderReasonsVault();

// ==========================================
// 14. OPEN WHEN... LETTERS
// ==========================================
const openWhenContent = {
  night: {
    title: "Jab Aadhi Raat Ko Neend Na Aaye",
    symbol: "🌙",
    letter: "“Meri Pyaari Muskan, agar abhi raat ke 2 baj rahe hain aur aapko neend nahi aa rahi, toh sabse pehle thoda paani pijiye aur lambi saans lijiye. Aankhein band karke mehsoos kijiye ki main aapke bilkul kareeb hoon—'Sab theek ho jayega meri jaan, so jaao, kal ek naya aur khoobsurat din hoga.' Main hamesha aapke saath hoon.”"
  },
  angry: {
    title: "Jab Aap Mujhse Naraz Hon",
    symbol: "🥺",
    letter: "“Muskan Ji, agar meri kisi nadani, baat ya galti se aapka dil dukha hai, toh main haath jodkar aapse maafi maangta hoon. Mera maqsad kabhi aapki aankhon mein aansu lana nahi ho sakta. Ek baar phone karke mujhe daant lijiye, par apni muskurahat mat chhupaiye.”"
  },
  low: {
    title: "Jab Dil Thaka Hua Aur Pareshan Ho",
    symbol: "🌧️",
    letter: "“Muskan, aap meri sabse mazboot taqat hain. Zindagi aur padhai kabhi kabhi insaan ko thaka deti hai, par yaad rakhiye aap akele nahi hain. Thoda sa aaram kijiye, hum dono milkar har mushkil ko jeet lenge.”"
  },
  doubt: {
    title: "Jab Jaan-na Ho Ki Main Kitna Pyaar Karta Hoon",
    symbol: "💖",
    letter: "“Agar aasmaan ke taare gin sakte ho, ya samandar ki boondein gin sakte ho, toh hi mera pyaar naap sakogi. Maine aapko apni poori rooh, apni zindagi aur apna aane wala har pal sonp diya hai. You are my forever.”"
  },
  proud: {
    title: "Jab Aapne Kuch Bada Haasil Kiya Ho",
    symbol: "🎉",
    letter: "“Mujhe hamesha se pata tha ki meri Muskan kuch bhi kar sakti hai! Aapki is kamiyabi par duniya mein agar koi sabse zyada khush aur proud hai, toh wo main hoon. Aap hamesha isi tarah unchaiyan chhuyein!”"
  },
  hug: {
    title: "Jab Ek Tight Virtual Hug Ki Zaroorat Ho",
    symbol: "🤗",
    letter: "“Apni dono baazuon ko apne ird-gird kasein aur aankhein band karein... Ye Abhishek ki taraf se ek sabse warm, tight aur pyaar bhari jhappi hai. I love you, meri gudiya.”"
  }
};

function openWhenLetter(key) {
  const item = openWhenContent[key];
  if (!item) return;
  const contentDiv = document.createElement("div");
  const letterP = document.createElement("p");
  letterP.textContent = item.letter;
  letterP.style.cssText = "font-family:var(--font-serif); font-size:1.18rem; line-height:1.8; color:#3b1725; font-style:italic;";
  const signP = document.createElement("p");
  signP.textContent = "— Hamesha Aapka, Abhishek";
  signP.style.cssText = "margin-top:1.1rem; font-family:var(--font-script); font-size:1.55rem; color:#8e2b4f; text-align:right;";
  contentDiv.append(letterP, signP);
  openModal(item.symbol, item.title, contentDiv);
}

// ==========================================
// 14.5 PROTECTED CLOUD SYNC ENGINE
// ==========================================
async function syncLiveSectionToCloud(key, value) {
  if (!isSessionAuthenticated) return false;
  try {
    const res = await fetch(CONTENT_API, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: value })
    });
    if (res.status === 401) {
      isSessionAuthenticated = false;
      showToast("Session expired. Please sign in again.", "warning");
      return false;
    }
    if (!res.ok) return false;
    const result = await res.json().catch(() => ({}));
    if (result.lastUpdated) lastCloudUpdatedAt = result.lastUpdated;
    return true;
  } catch {
    return false;
  }
}
window.syncLiveSectionToCloud = syncLiveSectionToCloud;

function normalizeVowItem(vow, idx) {
  const defaultVows =
    window.APP_DEFAULTS && Array.isArray(window.APP_DEFAULTS.vows) ? window.APP_DEFAULTS.vows : [];
  const fallback = defaultVows[idx] || {
    num: idx + 1,
    icon: "💍",
    title: `Waada #${idx + 1}`,
    text: "“Main hamesha sirf aur sirf aapka hoon.”"
  };
  if (typeof vow === "string") {
    const parts = vow.split("—");
    const title = (parts[0] || "").replace(/^\d+[.)]\s*/, "").trim();
    let text = (parts.slice(1).join("—") || parts[0]).trim();
    if (!text.startsWith("“") && !text.startsWith('"')) text = `“${text}”`;
    return {
      num: idx + 1,
      icon: fallback.icon || "💍",
      title: title || fallback.title,
      text: text || fallback.text
    };
  }
  if (vow && typeof vow === "object") {
    return {
      num: vow.num || idx + 1,
      icon: vow.icon || fallback.icon || "💍",
      title: vow.title || fallback.title,
      text: vow.text || fallback.text
    };
  }
  return fallback;
}

function applyCloudContent(cloud) {
  if (!cloud || typeof cloud !== "object") return;
  if (typeof cloud._lastUpdated === "string") {
    lastCloudUpdatedAt = cloud._lastUpdated;
  }

  // 1. Settings (NO sitePin!)
  if (cloud.settings && typeof cloud.settings === "object") {
    const s = cloud.settings;
    if (s.heroHeadline) {
      const el = document.querySelector(".hero-title");
      if (el) el.textContent = String(s.heroHeadline);
    }
    if (s.heroSubtext) {
      const el = document.querySelector(".hero-subtext");
      if (el) el.textContent = String(s.heroSubtext);
    }
    if (s.heroEyebrow) {
      const el = document.querySelector(".luxury-eyebrow");
      if (el) el.textContent = String(s.heroEyebrow);
    }
    if (s.shaadiTag) {
      const el = document.querySelector(".shaadi-tag");
      if (el) el.textContent = String(s.shaadiTag);
    }
    if (s.mixtapeSideA) {
      window.mixtapeSideAText = String(s.mixtapeSideA);
      const el = document.getElementById("tape-song-title");
      if (el && isSideA) el.textContent = window.mixtapeSideAText;
    }
    if (s.mixtapeSideB) {
      window.mixtapeSideBText = String(s.mixtapeSideB);
      const el = document.getElementById("tape-song-title");
      if (el && !isSideA) el.textContent = window.mixtapeSideBText;
    }
    if (s.anniversaryDate) {
      window.appStartDate = parseLocalDate(s.anniversaryDate, 2024, 5, 1);
    }
    if (s.weddingTargetDate) {
      window.appTargetDate = parseLocalDate(s.weddingTargetDate, 2029, 5, 1);
    }
  }

  // 2. Permission Screen
  if (cloud.permission && typeof cloud.permission === "object") {
    const p = cloud.permission;
    if (p.title) {
      const el = document.querySelector(".permission-card h2");
      if (el) el.textContent = String(p.title);
    }
    const lines = [p.shayari1, p.shayari2, p.shayari3, p.shayari4];
    document.querySelectorAll(".shayari-line").forEach((el, idx) => {
      if (lines[idx]) el.textContent = String(lines[idx]);
    });
    if (p.btnText) {
      const el = document.getElementById("grant-permission-btn");
      if (el) el.textContent = String(p.btnText);
    }
  }

  // 3. Hamari Kahani (Timeline) — Safe DOM rendering
  if (Array.isArray(cloud.timeline) && cloud.timeline.length > 0) {
    const container = document.querySelector(".timeline-container");
    if (container) {
      container.innerHTML = "";
      cloud.timeline.forEach((item, idx) => {
        if (!item || typeof item !== "object") return;
        const card = document.createElement("div");
        card.className = "timeline-card";

        const badge = document.createElement("span");
        badge.className = "timeline-badge";
        badge.textContent = String(item.badge || `0${idx + 1} — Milestone`);

        const h3 = document.createElement("h3");
        h3.textContent = String(item.title || "");

        const p = document.createElement("p");
        p.textContent = String(item.desc || "");

        const media = document.createElement("div");
        media.className = "timeline-media";
        const imgSrc = isAllowedImageSource(item.img) ? item.img : "love1.jpeg";
        const img = document.createElement("img");
        img.src = imgSrc;
        img.alt = String(item.title || "Story memory");
        img.loading = "lazy";
        img.addEventListener("error", () => {
          img.alt = "Photo unavailable";
          img.classList.add("image-load-error");
        });
        media.appendChild(img);

        const action = document.createElement("div");
        action.className = "timeline-action";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reaction-pill";
        btn.innerHTML = `Pyaari Yaad ❤️ <span class="react-count">0</span>`;
        btn.addEventListener("click", () => sendHeartReaction(btn, idx));
        action.appendChild(btn);

        card.append(badge, h3, p, media, action);
        container.appendChild(card);
      });
      initStoryReactions();
    }
  }

  // 4. 7 Sacred Waade — Safe DOM rendering + persisted seals
  const rawVows =
    Array.isArray(cloud.vows) && cloud.vows.length > 0
      ? cloud.vows
      : window.APP_DEFAULTS?.vows || [];
  const vowsToRender = rawVows.map((v, idx) => normalizeVowItem(v, idx));
  const vowsGrid = document.querySelector(".vows-grid");
  if (vowsGrid && vowsToRender.length > 0) {
    vowsGrid.innerHTML = "";
    vowsToRender.forEach((vow, idx) => {
      const card = document.createElement("div");
      card.className = "vow-card";

      const header = document.createElement("div");
      header.className = "vow-header";
      const num = document.createElement("span");
      num.className = "vow-number";
      num.textContent = `Waada #${vow.num || idx + 1}`;
      const icon = document.createElement("span");
      icon.className = "vow-icon";
      icon.textContent = String(vow.icon || "💍");
      header.append(num, icon);

      const title = document.createElement("h3");
      title.className = "vow-title";
      title.textContent = String(vow.title || `Waada #${idx + 1}`);

      const text = document.createElement("p");
      text.className = "vow-text";
      text.textContent = String(vow.text || "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seal-btn";
      btn.dataset.vowId = `vow-${vow.num || idx + 1}`;
      btn.textContent = "Seal With My Heart";
      btn.addEventListener("click", () => sealVow(btn));

      card.append(header, title, text, btn);
      vowsGrid.appendChild(card);
    });
    initVowSeals();
  }

  // 5. Reasons I Choose You
  if (Array.isArray(cloud.reasons) && cloud.reasons.length > 0) {
    reasonsData.length = 0;
    cloud.reasons.forEach((r) => {
      if (typeof r === "string" && r.trim()) reasonsData.push(r.trim());
    });
    renderReasonsVault(reasonsData);
  }

  // 6. Open When Letters
  if (cloud.openWhen && typeof cloud.openWhen === "object") {
    Object.entries(cloud.openWhen).forEach(([k, v]) => {
      if (v && typeof v === "object" && openWhenContent[k]) {
        openWhenContent[k] = {
          ...openWhenContent[k],
          title: typeof v.title === "string" && v.title.trim() ? v.title.trim() : openWhenContent[k].title,
          letter: typeof v.letter === "string" && v.letter.trim() ? v.letter.trim() : openWhenContent[k].letter
        };
      }
    });
  }

  // 7. Mood Messages
  if (cloud.moods && typeof cloud.moods === "object") {
    Object.entries(cloud.moods).forEach(([k, v]) => {
      if (v && typeof v === "object" && moodData[k]) {
        moodData[k] = {
          title: typeof v.title === "string" && v.title.trim() ? v.title.trim() : moodData[k].title,
          text: typeof v.text === "string" && v.text.trim() ? v.text.trim() : moodData[k].text
        };
      }
    });
    const activeBtn = document.querySelector(".mood-pill.active");
    if (activeBtn && moodData[activeBtn.dataset.mood]) {
      const k = activeBtn.dataset.mood;
      const t = document.getElementById("mood-title");
      const b = document.getElementById("mood-text");
      if (t) t.textContent = moodData[k].title;
      if (b) b.textContent = moodData[k].text;
    }
  }

  // 8. Chits Jar
  if (Array.isArray(cloud.chits) && cloud.chits.length > 0) {
    const cleanChits = cloud.chits.filter((c) => typeof c === "string" && c.trim());
    if (cleanChits.length > 0) {
      jarChits.length = 0;
      jarChits.push(...cleanChits);
    }
  }

  // 9. Love Quiz
  if (Array.isArray(cloud.quiz) && cloud.quiz.length > 0) {
    window.quizQuestions = cloud.quiz;
    try {
      localStorage.setItem(CUSTOM_QUIZ_CACHE_KEY, JSON.stringify(cloud.quiz));
    } catch {}
  }
  const customReward = cloud.secretRoom?.quizRewardLetter || cloud.quizRewardLetter;
  if (customReward) {
    const rewardEl = document.querySelector("#quiz-reward-view .secret-paper p");
    if (rewardEl) rewardEl.textContent = String(customReward);
  }

  // 10. Scratch Cards
  if (Array.isArray(cloud.scratchCards) && cloud.scratchCards.length > 0) {
    window.surpriseCouponsPool = cloud.scratchCards;
    if (typeof window.initScratchCardsGrid === "function") window.initScratchCardsGrid();
  }

  // 11. Love Wheel
  if (Array.isArray(cloud.wheelSlices) && cloud.wheelSlices.length > 0) {
    const validSlices = cloud.wheelSlices.filter((s) => typeof s === "string" && s.trim());
    if (validSlices.length > 0) {
      wheelSlices.length = 0;
      wheelSlices.push(...validSlices);
      initLoveWheel();
    }
  }

  // 12. Bucket List — Cloud is authoritative when present (prevents resurrecting deleted items!)
  if (Array.isArray(cloud.bucketList)) {
    const normalizedBucket = cloud.bucketList
      .filter((b) => b && typeof b.text === "string" && b.text.trim())
      .map((b, i) => ({
        id: typeof b.id === "string" && b.id.trim() ? b.id.trim() : `dream-${i}-${b.text.slice(0, 12)}`,
        text: b.text.trim(),
        done: Boolean(b.done)
      }));
    try {
      localStorage.setItem(LOCAL_BUCKET_KEY, JSON.stringify(normalizedBucket));
    } catch {}
    renderBucketList();
    updateSyncBadge("bucket-sync-status", "Synced with cloud", "saved");
  }

  // 12.5 Love Notes — Cloud is authoritative when present
  if (Array.isArray(cloud.notes)) {
    const normalizedNotes = cloud.notes
      .filter((n) => n && typeof n.text === "string" && n.text.trim())
      .map((n, i) => ({
        id: typeof n.id === "string" && n.id.trim() ? n.id.trim() : `note-${i}-${n.text.slice(0, 12)}`,
        text: n.text.trim(),
        author: typeof n.author === "string" && n.author.trim() ? n.author.trim() : "Abhishek",
        color: ["note-pink", "note-yellow", "note-blue", "note-green"].includes(n.color) ? n.color : "note-pink",
        date: typeof n.date === "string" ? n.date : "",
        createdAt: typeof n.createdAt === "string" && n.createdAt.trim() ? n.createdAt : null,
        updatedAt: typeof n.updatedAt === "string" && n.updatedAt.trim() ? n.updatedAt : null
      }));
    try {
      localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(normalizedNotes));
    } catch {}
    renderLoveNotes();
    updateSyncBadge("notes-sync-status", "Synced with cloud", "saved");
  }

  // 12.6 Shared Prem Patra — Cloud is authoritative when present
  if (cloud.sharedLetter && typeof cloud.sharedLetter === "object") {
    const normalized =
      typeof window.normalizeSharedLetter === "function"
        ? window.normalizeSharedLetter(cloud.sharedLetter)
        : cloud.sharedLetter;
    try {
      localStorage.setItem(window.LOCAL_SHARED_LETTER_KEY || "abhishek-muskan-shared-digital-letter-v1", JSON.stringify(normalized));
    } catch {}
    if (typeof window.renderSharedLetter === "function") window.renderSharedLetter();
    updateSyncBadge("shared-letter-status", "Synced to cloud", "saved");
  }

  // 13. Goodnight Message
  if (cloud.goodnight && typeof cloud.goodnight === "object") {
    const gn = cloud.goodnight;
    const card = document.querySelector(".goodnight-card");
    if (card) {
      if (gn.title) {
        const h3 = card.querySelector("h3");
        if (h3) h3.textContent = String(gn.title);
      }
      if (gn.quote) {
        const q = card.querySelector(".gn-quote");
        if (q) q.textContent = String(gn.quote);
      }
      if (gn.sign) {
        const s = card.querySelector(".gn-sign");
        if (s) s.textContent = String(gn.sign);
      }
    }
  }

  // 14. Secret Room & Certificate — Safe textContent rendering (zero innerHTML XSS)
  if (cloud.secretRoom && typeof cloud.secretRoom === "object") {
    const sr = cloud.secretRoom;
    if (sr.message) {
      const el = document.querySelector(".secret-main-text");
      if (el) el.textContent = String(sr.message);
    }
    if (sr.certRegNo) {
      const el = document.querySelector(".royal-cert-header-meta .cert-meta-item:last-child");
      if (el) {
        el.innerHTML = "";
        const label = document.createElement("span");
        label.textContent = "REG NO: ";
        el.append(label, document.createTextNode(String(sr.certRegNo)));
      }
    }
    if (sr.certSanctityDate) {
      const el = document.querySelector(".royal-cert-header-meta .cert-meta-item:first-child");
      if (el) {
        el.innerHTML = "";
        const label = document.createElement("span");
        label.textContent = "SANCTITY DATE: ";
        el.append(label, document.createTextNode(String(sr.certSanctityDate)));
      }
    }
    if (sr.certQuote) {
      const el = document.querySelector(".cert-sacred-quote-box p");
      if (el) el.textContent = String(sr.certQuote);
    }
    if (sr.certDeclaration) {
      const el = document.querySelector(".royal-cert-declaration");
      if (el) el.textContent = String(sr.certDeclaration);
    }
  }
}

async function syncAdminCloudContent() {
  if (!isSessionAuthenticated) return;
  try {
    const res = await fetch(CONTENT_API, {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (res.status === 401) {
      isSessionAuthenticated = false;
      return;
    }
    if (!res.ok) return;
    const cloud = await res.json();
    if (!cloud || typeof cloud !== "object") return;
    try {
      localStorage.setItem(CLOUD_CONTENT_CACHE_KEY, JSON.stringify(cloud));
    } catch {}
    applyCloudContent(cloud);
  } catch {
    updateSyncBadge("shared-letter-status", "Offline — showing cached copy", "local");
    updateSyncBadge("notes-sync-status", "Offline — showing cached copy", "local");
    updateSyncBadge("bucket-sync-status", "Offline — showing cached copy", "local");
  }
}

function startCloudSyncPolling() {
  if (cloudSyncTimer) clearInterval(cloudSyncTimer);
  cloudSyncTimer = setInterval(() => {
    if (isSessionAuthenticated && document.visibilityState === "visible" && navigator.onLine !== false) {
      syncAdminCloudContent();
    }
  }, 60000);
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && isSessionAuthenticated) {
    initAmbienceParticles();
    initConstellationSky();
    syncAdminCloudContent();
  }
});

// ==========================================
// 15. 50 QUESTIONS QUIZ DRIVER (WITH SCORE & PREV/NEXT)
// ==========================================
let currentQuizStep = 0;
let quizAnswers = new Map();

const quizIntroView = document.getElementById("quiz-intro-view");
const quizPlayView = document.getElementById("quiz-play-view");
const quizRewardView = document.getElementById("quiz-reward-view");
const quizStartBtn = document.getElementById("quiz-start-btn");
const quizQuestionText = document.getElementById("quiz-question-text");
const quizOptionsGrid = document.getElementById("quiz-options-grid");
const quizFeedbackBox = document.getElementById("quiz-feedback-box");
const quizFeedbackText = document.getElementById("quiz-feedback-text");
const quizPrevBtn = document.getElementById("quiz-prev-btn");
const quizNextBtn = document.getElementById("quiz-next-btn");
const quizProgressBar = document.getElementById("quiz-progress-bar");
const quizStepLabel = document.getElementById("quiz-step-label");
const quizReplayBtn = document.getElementById("quiz-replay-btn");
const quizScoreSummary = document.getElementById("quiz-score-summary");

function getQuizQuestionsList() {
  if (Array.isArray(window.quizQuestions) && window.quizQuestions.length > 0) {
    return window.quizQuestions;
  }
  if (typeof quizQuestions !== "undefined" && Array.isArray(quizQuestions) && quizQuestions.length > 0) {
    return quizQuestions;
  }
  return [];
}

quizStartBtn?.addEventListener("click", () => {
  const list = getQuizQuestionsList();
  if (list.length === 0) {
    showToast("Quiz questions could not be loaded.", "error");
    return;
  }
  quizIntroView.style.display = "none";
  quizRewardView.style.display = "none";
  quizPlayView.style.display = "block";
  currentQuizStep = 0;
  quizAnswers = new Map();
  renderQuizQuestion();
});

function renderQuizQuestion() {
  const questionsList = getQuizQuestionsList();
  if (questionsList.length === 0 || !quizQuestionText || !quizOptionsGrid) return;
  if (currentQuizStep < 0) currentQuizStep = 0;
  if (currentQuizStep >= questionsList.length) currentQuizStep = questionsList.length - 1;

  const qData = questionsList[currentQuizStep];
  const savedIdx = quizAnswers.get(currentQuizStep);

  quizQuestionText.textContent = String(qData.q || "");
  if (quizStepLabel) {
    quizStepLabel.textContent = `Question ${currentQuizStep + 1} of ${questionsList.length}`;
  }
  if (quizProgressBar) {
    const pct = ((currentQuizStep + 1) / questionsList.length) * 100;
    quizProgressBar.style.width = `${pct}%`;
  }
  if (quizPrevBtn) quizPrevBtn.disabled = currentQuizStep === 0;
  if (quizNextBtn) {
    quizNextBtn.disabled = savedIdx === undefined;
    quizNextBtn.textContent =
      currentQuizStep === questionsList.length - 1 ? "Finish Quiz" : "Next Question";
  }

  if (savedIdx !== undefined && quizFeedbackBox && quizFeedbackText) {
    quizFeedbackText.textContent = String(qData.feedback || "");
    quizFeedbackBox.style.display = "block";
  } else if (quizFeedbackBox) {
    quizFeedbackBox.style.display = "none";
  }

  quizOptionsGrid.innerHTML = "";
  const options = Array.isArray(qData.options) ? qData.options : [];
  options.forEach((opt, optIdx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = savedIdx === optIdx ? "quiz-opt-btn selected" : "quiz-opt-btn";
    btn.textContent = String(opt || "");
    btn.setAttribute("aria-pressed", savedIdx === optIdx ? "true" : "false");
    btn.addEventListener("click", () => {
      quizAnswers.set(currentQuizStep, optIdx);
      quizOptionsGrid.querySelectorAll(".quiz-opt-btn").forEach((b) => {
        b.classList.remove("selected");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("selected");
      btn.setAttribute("aria-pressed", "true");
      if (quizFeedbackText) quizFeedbackText.textContent = String(qData.feedback || "");
      if (quizFeedbackBox) quizFeedbackBox.style.display = "block";
      if (quizNextBtn) quizNextBtn.disabled = false;
      playRomanticChime("bell");
    });
    quizOptionsGrid.appendChild(btn);
  });
}

quizPrevBtn?.addEventListener("click", () => {
  if (currentQuizStep > 0) {
    currentQuizStep--;
    renderQuizQuestion();
  }
});

quizNextBtn?.addEventListener("click", () => {
  if (quizNextBtn.disabled) return;
  const questionsList = getQuizQuestionsList();
  currentQuizStep++;
  if (currentQuizStep < questionsList.length) {
    renderQuizQuestion();
  } else {
    quizPlayView.style.display = "none";
    quizRewardView.style.display = "block";
    if (quizScoreSummary) {
      let gradedCount = 0;
      let correctCount = 0;
      questionsList.forEach((q, idx) => {
        if (typeof q.correct === "number") {
          gradedCount++;
          if (quizAnswers.get(idx) === q.correct) correctCount++;
        }
      });
      if (gradedCount > 0) {
        quizScoreSummary.textContent = `Score: ${correctCount} / ${gradedCount} right (${quizAnswers.size} answered)`;
      } else {
        quizScoreSummary.textContent = `All ${quizAnswers.size} of ${questionsList.length} love questions answered.`;
      }
    }
    playRomanticChime("glissando");
    triggerBalloonsAndButterflies();
  }
});

quizReplayBtn?.addEventListener("click", () => {
  currentQuizStep = 0;
  quizAnswers = new Map();
  if (quizProgressBar) quizProgressBar.style.width = "0%";
  quizRewardView.style.display = "none";
  quizIntroView.style.display = "block";
});

// ==========================================
// 16. DAILY LOVE CHIT JAR
// ==========================================
const jarChits = [
  "Aapki muskurahat mere din ka sabse khoobsurat hissa hai! ✨",
  "Duniya ki har khushi ek taraf, aur aapka 'haanji' kehna ek taraf. 💖",
  "Aapki aankhon mein jo masoomiyat hai, wo mujhe har roz jeet leti hai. 🌸",
  "Abhishek sirf Muskan ka hai, ye baat patthar par lakeer hai! 💍",
  "Jab aap baal baandh kar aati hain, tab meri jaan nikal jaati hai! 🥰",
  "Aane wale 50 saal baad bhi main aapse isi tarah be-panah mohabbat karunga. 🕊️",
  "Aap mere liye bhagwan ka sabse anmol vardaan hain. 🤍",
  "Aap jab khulkar hasti hain, toh poora kamra roshan ho jata hai! ☀️",
  "Kabhi khud ko kamzor mat samajhna, meri taqat aap se hi hai. 🛡️",
  "Ek din hamara apna pyara sa ghar hoga jahan sirf hamari khushiyan hongi. 🏡",
  "Aaj meri taraf se aapse ek extra tight hug claimable hai! 🤗",
  "Aapki awaz mein jo mithaas hai, wo duniya ki kisi dhun mein nahi. 🎶"
];
let lastChitIndex = -1;

document.getElementById("pull-chit-btn")?.addEventListener("click", () => {
  const chitBox = document.getElementById("chit-result");
  const chitBody = document.getElementById("chit-body");
  if (jarChits.length === 0) {
    if (chitBody) chitBody.textContent = "Abhi koi chit available nahi hai.";
    if (chitBox) chitBox.style.display = "block";
    return;
  }
  let idx = Math.floor(Math.random() * jarChits.length);
  if (jarChits.length > 1 && idx === lastChitIndex) {
    idx = (idx + 1) % jarChits.length;
  }
  lastChitIndex = idx;
  if (chitBody) chitBody.textContent = `“${jarChits[idx]}”`;
  if (chitBox) {
    chitBox.style.display = "block";
    chitBox.classList.remove("chit-pop");
    void chitBox.offsetWidth;
    chitBox.classList.add("chit-pop");
  }
  playRomanticChime("bell");
});

// ==========================================
// 17. WHEN YOU NEED ME (16 MOODS)
// ==========================================
const moodData = {
  miss: {
    title: "Jab Meri Yaad Sataye",
    text: "“Agar abhi main paas nahi hoon, toh bhi meri har saans aur khayal sirf aapke ird-gird ghoomte hain. Apni aankhein band kijiye aur mehsoos kijiye—main kahin door nahi hoon.”"
  },
  low: {
    title: "Jab Dil Pareshan Ho",
    text: "“Muskan, khud par kabhi shaq mat karna. Aap meri sabse badi taqat hain. Ye bura din guzar jayega, aur hum dono har mushkil ko has kar jeet lenge.”"
  },
  smile: {
    title: "Chehre Par Muskan Ke Liye",
    text: "“Aap janti hain duniya ka sabse pyara nazara kya hai? Jab aap khilkhilakar hasti hain. Aapki us muskan ki hifazat karna meri zindagi ka mission hai!”"
  },
  remind: {
    title: "Hamare Rishte Ka Ehsaas",
    text: "“1 June 2024 se shuru hua hamara safar, aur aane wale 50 saal bhi aapke saath bitane ka sapna hai. Aap meri thi, hain aur hamesha rahengi.”"
  },
  hug: {
    title: "Ek Sukoon Bhari Jhappi",
    text: "“Apni aankhein band karein aur dono baazuon ko seene se lagaayein. Ye Abhishek ki taraf se ek sabse warm, tight aur comforting jhappi hai.”"
  },
  anxious: {
    title: "Ghabrahat Ke Waqt Shanti",
    text: "“Ek gehri saans lijiye meri jaan. Kuch bhi bura nahi hone dunga. Main aapke aage dhal bankar khada hoon. Sab theek ho jayega.”"
  },
  angry: {
    title: "Jab Mujh Par Gussa Aaye",
    text: "“Agar meri kisi baat ya nadani se aapka dil dukha hai, toh main haath jodkar maafi maangta hoon. Chahe daant lijiye, par gusse me khana mat chhodiye!”"
  },
  sleep: {
    title: "Jab Neend Na Aa Rahi Ho",
    text: "“Saari fikar aur thakan ko side mein rakh dijiye. Sochiye 1 June 2024 ke us khoobsurat din ke baare mein. So jaao meri gudiya, kal ek naya aur haseen din hoga.”"
  },
  cry: {
    title: "Jab Rone Ka Dil Kare",
    text: "“Apne aansu mat chhupaiye. Ro lijiye, apna dil halka kijiye, par uske baad muskurakar mujhe batayiye ki main kya karoon aapko hasane ke liye.”"
  },
  insecure: {
    title: "Jab Khud Par Shaq Ho",
    text: "“Muskan, aap bhagwan ka sabse anmol tohfa hain. Aap jaisi masoom, sachchi aur pyari ladki is poori duniya me doosri nahi hai.”"
  },
  tired: {
    title: "Jab Padhai Ya Kaam Se Thak Gayi Hon",
    text: "“Ab bas kitaab ya phone rakh dijiye aur thoda aaram kijiye. Aapne bohot mehnat ki hai. Aapka Abhishek aap par bohot proud karta hai!”"
  },
  proud: {
    title: "Jab Aapne Kuch Bada Haasil Kiya Ho",
    text: "“Mujhe hamesha se pata tha ki meri Muskan kuch bhi kar sakti hai! Aapki kamiyabi par agar duniya me koi sabse zyada jhoom raha hai, toh wo main hoon!”"
  },
  "first-meet": {
    title: "1 June 2024 Ki Pyaari Mulaqat",
    text: "“Wo pehla din... wo pehli jhijhak aur wo pehla ehsaas jab humne ek dusre ko dekha tha. Tab se lekar aaj tak meri har saans me sirf Muskan ka naam hai.”"
  },
  future: {
    title: "Hamare Naye Ghar Ka Sapna",
    text: "“Ek chota sa pyara sa ghar, subah ki chai ek saath, sham ki balcony baatein, aur 5 saalon me aapko dulhan bana kar us ghar me lana.”"
  },
  lonely: {
    title: "Jab Akela-pan Mehsoos Ho",
    text: "“Aap kabhi akeli nahi ho sakti Muskan. Meri har dua, meri har heartbeat aur mera har khayal har waqt aapke saath rehta hai.”"
  },
  fight: {
    title: "Choti Si Ladai Ke Baad",
    text: "“Hum lad sakte hain, gussa ho sakte hain, par ek doosre ke bina ek pal bhi nahi jee sakte. Aayiye gale lag jaayiye aur is ladai ko bhula dein!”"
  }
};

document.querySelectorAll(".mood-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood-pill").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    const key = btn.dataset.mood;
    const t = document.getElementById("mood-title");
    const b = document.getElementById("mood-text");
    if (moodData[key]) {
      if (t) t.textContent = moodData[key].title;
      if (b) b.textContent = moodData[key].text;
      playRomanticChime("bell");
    } else {
      if (t) t.textContent = "Message unavailable";
      if (b) b.textContent = "Is mood ka sandesh abhi update nahi hua hai.";
    }
  });
});

// ==========================================
// 18. COUPLE BUCKET LIST & DREAMS (ADD, COMPLETE, DELETE)
// ==========================================
const defaultBucket = [
  { id: "dream-1", text: "Kedarnath aur Vaishno Devi mein haath jodkar saath darshan 🕉️", done: false },
  { id: "dream-2", text: "Pahadon ki thand mein subah ek pyali garam chai share karna ☕", done: false },
  { id: "dream-3", text: "Raat ko 2 baje highway par driving with romantic slow songs 🚗", done: false },
  { id: "dream-4", text: "Shaadi ke pavitra phere aur sindoor ka anmol lamha 💍", done: false },
  { id: "dream-5", text: "Apna pyara sa ghar basana aur room sajayein 🏡", done: false },
  { id: "dream-6", text: "Ek doosre ke liye bina jalaye favourite dish banana 🍳", done: false }
];

function readBucketList() {
  try {
    const raw = localStorage.getItem(LOCAL_BUCKET_KEY);
    if (!raw) return [...defaultBucket];
    const val = JSON.parse(raw);
    if (Array.isArray(val)) return val;
  } catch {}
  return [...defaultBucket];
}

async function saveBucketList(list) {
  try {
    localStorage.setItem(LOCAL_BUCKET_KEY, JSON.stringify(list));
  } catch {
    updateSyncBadge("bucket-sync-status", "Local save failed", "error");
    return false;
  }
  updateSyncBadge("bucket-sync-status", "Syncing…", "syncing");
  const synced = await syncLiveSectionToCloud("bucketList", list);
  updateSyncBadge(
    "bucket-sync-status",
    synced ? "Synced with cloud" : "Saved locally (sync pending)",
    synced ? "saved" : "local"
  );
  return synced;
}

function initBucketList() {
  renderBucketList();
}

function renderBucketList() {
  const list = readBucketList();
  const ul = document.getElementById("bucket-items-list");
  if (!ul) return;
  ul.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state-msg";
    empty.textContent = "Abhi koi sapna listed nahi hai. Neeche se naya sapna jodein.";
    ul.appendChild(empty);
  }

  let doneCount = 0;
  list.forEach((item, idx) => {
    if (item.done) doneCount++;
    const li = document.createElement("li");
    li.className = `bucket-item ${item.done ? "completed" : ""}`;

    const leftDiv = document.createElement("label");
    leftDiv.className = "bucket-left";

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = Boolean(item.done);
    chk.addEventListener("change", async () => {
      list[idx].done = chk.checked;
      try { localStorage.setItem(LOCAL_BUCKET_KEY, JSON.stringify(list)); } catch {}
      renderBucketList();
      const synced = await saveBucketList(list);
      playRomanticChime("bell");
      if (chk.checked) triggerBalloonsAndButterflies();
      showToast(synced ? "Progress saved & synced." : "Progress saved locally.", "info");
    });

    const span = document.createElement("span");
    span.textContent = String(item.text || "");
    leftDiv.append(chk, span);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "item-icon-del";
    delBtn.textContent = "×";
    delBtn.setAttribute("aria-label", `Remove dream ${item.text}`);
    delBtn.addEventListener("click", async () => {
      if (!confirm("Is sapne ko bucket list se hataana hai?")) return;
      list.splice(idx, 1);
      try { localStorage.setItem(LOCAL_BUCKET_KEY, JSON.stringify(list)); } catch {}
      renderBucketList();
      const synced = await saveBucketList(list);
      showToast(synced ? "Removed & synced." : "Removed locally.", "info");
    });

    li.append(leftDiv, delBtn);
    ul.appendChild(li);
  });

  const pct = list.length > 0 ? Math.round((doneCount / list.length) * 100) : 0;
  const pctEl = document.getElementById("bucket-percentage");
  const barFill = document.getElementById("bucket-prog-fill");
  if (pctEl) pctEl.textContent = `${pct}% (${doneCount}/${list.length})`;
  if (barFill) barFill.style.width = `${pct}%`;
}

async function addCustomDream() {
  const input = document.getElementById("new-dream-input");
  if (!input) return;
  const text = input.value.trim();
  if (!text) {
    showToast("Kripya pehle ek sapna likhein.", "warning");
    input.focus();
    return;
  }
  if (text.length > 180) {
    showToast("Dream text 180 characters se chhota rakhein.", "warning");
    return;
  }
  const list = readBucketList();
  list.push({ id: `dream-${Date.now()}`, text, done: false });
  try { localStorage.setItem(LOCAL_BUCKET_KEY, JSON.stringify(list)); } catch {}
  input.value = "";
  renderBucketList();
  const synced = await saveBucketList(list);
  playRomanticChime("glissando");
  showToast(synced ? "Sapna saved & synced." : "Sapna saved locally.", synced ? "success" : "info");
}

// ==========================================
// 19. MUSEUM GALLERY (LIGHTBOX, DEDUP, CONFIRM DELETE)
// ==========================================
const defaultGallery = [
  { src: "love1.jpeg", caption: "Mandir ki pavitra shuruaat" },
  { src: "love2.jpeg", caption: "Wo khoobsurat shaam ki baatein" },
  { src: "love3.jpeg", caption: "Hamari ek aur pyaari yaad" },
  { src: "love4.jpeg", caption: "Aapke saath har pal sukoon" },
  { src: "love5.jpeg", caption: "Pyaari si muskurahat" },
  { src: "love6.jpeg", caption: "Aapki aankhon mein mera jahan" },
  { src: "love7.jpg", caption: "Aap meri khushi ki wajah hain" },
  { src: "love8.jpg", caption: "Haath mein haath hamesha ke liye" },
  { src: "love9.jpeg", caption: "Aapka ehsaas, sabse anmol yaad" }
];

const galleryGrid = document.getElementById("museum-gallery-grid");
const uploadBtn = document.getElementById("open-uploader-btn");
const syncStatus = document.getElementById("cloud-sync-status");

function readLocalPhotos() {
  try {
    const value = JSON.parse(localStorage.getItem(LOCAL_PHOTOS_KEY) || "[]");
    return Array.isArray(value)
      ? value.filter((p) => p && typeof p.url === "string" && typeof p.id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveLocalPhotos(photos) {
  try {
    localStorage.setItem(LOCAL_PHOTOS_KEY, JSON.stringify(photos));
    return true;
  } catch {
    return false;
  }
}

function renderPhotoItem(src, caption, isCloud = false, cloudId = "") {
  if (!galleryGrid || !isAllowedImageSource(src)) return;
  const div = document.createElement("div");
  div.className = "museum-item";
  if (isCloud) div.dataset.cloudPhotoId = cloudId;

  const img = document.createElement("img");
  img.src = src;
  img.alt = typeof caption === "string" && caption.trim() ? caption : "Gallery photo";
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => {
    img.alt = "Photo could not load";
    img.classList.add("image-load-error");
  });
  img.addEventListener("click", () => {
    const content = document.createElement("div");
    const modalImg = document.createElement("img");
    modalImg.src = src;
    modalImg.alt = img.alt;
    modalImg.style.cssText =
      "width:100%;height:auto;max-height:68vh;object-fit:contain;border-radius:10px;margin-bottom:0.9rem;";
    const para = document.createElement("p");
    para.textContent = String(caption || "Hamari yaad");
    content.append(modalImg, para);
    openModal("🖼️", "Photo Memory", content);
  });
  div.appendChild(img);

  if (isCloud) {
    const del = document.createElement("button");
    del.type = "button";
    del.className = "cloud-delete-btn";
    del.dataset.deleteId = cloudId;
    del.textContent = "Delete";
    del.setAttribute("aria-label", `Delete photo ${caption || ""}`);
    div.appendChild(del);
  }

  const overlay = document.createElement("div");
  overlay.className = "museum-overlay";
  const span = document.createElement("span");
  span.textContent = String(caption || "Hamari yaad");
  overlay.appendChild(span);
  div.appendChild(overlay);
  galleryGrid.appendChild(div);
}

function renderAllPhotos(cloudPhotos = readLocalPhotos()) {
  if (!galleryGrid) return;
  galleryGrid.innerHTML = "";
  defaultGallery.forEach((item) => renderPhotoItem(item.src, item.caption));
  cloudPhotos.forEach((item) => renderPhotoItem(item.url, item.caption, true, item.id));
}

async function getSharedPhotosStrict() {
  const response = await fetch(GALLERY_API, {
    credentials: "same-origin",
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`Gallery fetch failed (${response.status})`);
  }
  const result = await response.json();
  const photos = Array.isArray(result) ? result : result?.photos || [];
  return photos.filter(
    (p) => p && typeof p.id === "string" && typeof p.url === "string" && p.url.startsWith("https://")
  );
}

async function saveSharedPhotos(photos) {
  const response = await fetch(GALLERY_API, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ photos })
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Gallery save failed (${response.status})`);
  }
  return response.json();
}

window.loadCloudMedia = async function () {
  if (syncStatus) {
    syncStatus.textContent = "Loading shared gallery…";
    syncStatus.dataset.state = "syncing";
  }
  try {
    const cloudPhotos = await getSharedPhotosStrict();
    saveLocalPhotos(cloudPhotos);
    renderAllPhotos(cloudPhotos);
    if (syncStatus) {
      syncStatus.textContent = `Gallery synced (${cloudPhotos.length} cloud photos)`;
      syncStatus.dataset.state = "saved";
    }
  } catch {
    renderAllPhotos(readLocalPhotos());
    if (syncStatus) {
      syncStatus.textContent = "Showing locally cached photos (cloud unavailable)";
      syncStatus.dataset.state = "local";
    }
  }
};

renderAllPhotos();

let uploadWidgetInstance = null;
function initCloudinaryUpload() {
  if (!window.cloudinary || uploadWidgetInstance) return uploadWidgetInstance;
  uploadWidgetInstance = window.cloudinary.createUploadWidget(
    {
      cloudName: CLOUD_NAME,
      uploadPreset: UPLOAD_PRESET,
      multiple: true,
      resourceType: "image",
      clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
      maxFileSize: 10000000
    },
    async (error, result) => {
      if (error) {
        showToast("Upload failed. Please check your Cloudinary preset.", "error");
        return;
      }
      if (!result || result.event !== "success" || !result.info?.secure_url || !result.info?.public_id) return;

      const caption = (prompt("Photo ke liye caption likhein:", "Hamari yaad") || "Nayi Yaad")
        .trim()
        .slice(0, 200);
      const newPhoto = {
        id: result.info.public_id,
        url: result.info.secure_url,
        caption,
        createdAt: new Date().toISOString()
      };

      const existing = await getSharedPhotosStrict().catch(() => readLocalPhotos());
      if (existing.some((p) => p.id === newPhoto.id || p.url === newPhoto.url)) {
        showToast("This photo is already in your gallery.", "info");
        return;
      }
      const nextPhotos = [newPhoto, ...existing];
      try {
        await saveSharedPhotos(nextPhotos);
        saveLocalPhotos(nextPhotos);
        renderAllPhotos(nextPhotos);
        if (syncStatus) syncStatus.textContent = "Photo uploaded and synced to cloud.";
        showToast("Photo uploaded & synced.", "success");
      } catch (err) {
        saveLocalPhotos(nextPhotos);
        renderAllPhotos(nextPhotos);
        if (syncStatus) syncStatus.textContent = "Uploaded locally; cloud sync failed.";
        showToast(err.message || "Cloud sync failed.", "error");
      }
    }
  );
  return uploadWidgetInstance;
}

uploadBtn?.addEventListener("click", () => {
  if (!isSessionAuthenticated) {
    showToast("Please sign in first.", "warning");
    return;
  }
  const widget = initCloudinaryUpload();
  if (!widget) {
    showToast("Upload widget is still loading. Try again in a moment.", "warning");
    return;
  }
  widget.open();
});

if (galleryGrid) {
  galleryGrid.addEventListener("click", async (e) => {
    const delBtn = e.target.closest(".cloud-delete-btn");
    if (!delBtn) return;
    if (!confirm("Is photo ko shared gallery se permanent delete karna hai?")) return;
    const id = delBtn.dataset.deleteId;
    try {
      const cloudPhotos = await getSharedPhotosStrict();
      const updated = cloudPhotos.filter((p) => p.id !== id);
      await saveSharedPhotos(updated);
      saveLocalPhotos(updated);
      renderAllPhotos(updated);
      if (syncStatus) syncStatus.textContent = "Photo removed from shared gallery.";
      showToast("Photo deleted.", "info");
    } catch {
      showToast("Could not delete photo from cloud right now. Please try again.", "error");
    }
  });
}

// ==========================================
// 20. GAME 3: MEMORY MATCH (FISHER-YATES + LAZY TIMER)
// ==========================================
const matchIcons = ["🌹", "💍", "💌", "🧸", "🕊️", "💖", "👑", "✨"];
let matchCards = [];
let flippedCards = [];
let matchMoves = 0;
let matchedPairs = 0;
let matchTimerInterval = null;
let matchTimerStarted = false;
let matchSeconds = 0;
let matchLocked = false;

function fisherYatesShuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initMatchGame() {
  const grid = document.getElementById("match-grid");
  if (!grid) return;
  grid.innerHTML = "";
  flippedCards = [];
  matchMoves = 0;
  matchedPairs = 0;
  matchSeconds = 0;
  matchTimerStarted = false;
  matchLocked = false;

  const movesEl = document.getElementById("match-moves");
  const pairsEl = document.getElementById("match-pairs");
  const timerEl = document.getElementById("match-timer");
  if (movesEl) movesEl.textContent = "0";
  if (pairsEl) pairsEl.textContent = "0";
  if (timerEl) timerEl.textContent = "00:00";
  clearInterval(matchTimerInterval);
  matchTimerInterval = null;

  matchCards = fisherYatesShuffle([...matchIcons, ...matchIcons]);

  matchCards.forEach((icon, idx) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "match-card";
    card.dataset.icon = icon;
    card.dataset.index = String(idx);
    card.textContent = "?";
    card.setAttribute("aria-label", `Hidden card ${idx + 1}`);
    card.addEventListener("click", () => handleCardFlip(card, icon));
    grid.appendChild(card);
  });
}

function ensureMatchTimerRunning() {
  if (matchTimerStarted) return;
  matchTimerStarted = true;
  clearInterval(matchTimerInterval);
  matchTimerInterval = setInterval(() => {
    matchSeconds++;
    const timerEl = document.getElementById("match-timer");
    if (!timerEl) return;
    const m = String(Math.floor(matchSeconds / 60)).padStart(2, "0");
    const s = String(matchSeconds % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  }, 1000);
}

function handleCardFlip(card, icon) {
  if (
    matchLocked ||
    card.classList.contains("flipped") ||
    card.classList.contains("matched") ||
    flippedCards.length >= 2
  ) {
    return;
  }

  ensureMatchTimerRunning();
  card.classList.add("flipped");
  card.textContent = icon;
  card.setAttribute("aria-label", `Revealed ${icon}`);
  playRomanticChime("bell");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    matchMoves++;
    const movesEl = document.getElementById("match-moves");
    if (movesEl) movesEl.textContent = String(matchMoves);
    const [c1, c2] = flippedCards;

    if (c1.dataset.icon === c2.dataset.icon) {
      c1.classList.add("matched");
      c2.classList.add("matched");
      c1.disabled = true;
      c2.disabled = true;
      matchedPairs++;
      const pairsEl = document.getElementById("match-pairs");
      if (pairsEl) pairsEl.textContent = String(matchedPairs);
      flippedCards = [];
      playRomanticChime("glissando");

      if (matchedPairs === matchIcons.length) {
        clearInterval(matchTimerInterval);
        matchTimerInterval = null;
        setTimeout(() => {
          openModal(
            "🏆",
            "All Pairs Matched!",
            `Finished in ${matchMoves} moves (${document.getElementById("match-timer")?.textContent || "00:00"}).`
          );
        }, 300);
      }
    } else {
      matchLocked = true;
      setTimeout(() => {
        c1.classList.remove("flipped");
        c2.classList.remove("flipped");
        c1.textContent = "?";
        c2.textContent = "?";
        c1.setAttribute("aria-label", `Hidden card ${Number(c1.dataset.index) + 1}`);
        c2.setAttribute("aria-label", `Hidden card ${Number(c2.dataset.index) + 1}`);
        flippedCards = [];
        matchLocked = false;
      }, 750);
    }
  }
}

// ==========================================
// 21. LOVE NOTES CORKBOARD (ADD, EDIT, DELETE)
// ==========================================
const defaultNotes = [
  { id: "note-def-1", text: "Aapki smile meri favourite cheez hai!", author: "Abhishek", color: "note-pink" },
  { id: "note-def-2", text: "Hamesha khayal rakhna, aap bohot anmol hain.", author: "Abhishek", color: "note-yellow" },
  { id: "note-def-3", text: "Coffee date par kab chal rahe hain?", author: "Muskan", color: "note-blue" }
];

function readLoveNotes() {
  try {
    const raw = localStorage.getItem(LOCAL_NOTES_KEY);
    if (!raw) return [...defaultNotes];
    const val = JSON.parse(raw);
    if (Array.isArray(val)) return val;
  } catch {}
  return [...defaultNotes];
}

async function saveLoveNotes(notes) {
  try {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
  } catch {
    updateSyncBadge("notes-sync-status", "Local save failed", "error");
    return false;
  }
  updateSyncBadge("notes-sync-status", "Syncing…", "syncing");
  const synced = await syncLiveSectionToCloud("notes", notes);
  updateSyncBadge(
    "notes-sync-status",
    synced ? "Synced with cloud" : "Saved locally (sync pending)",
    synced ? "saved" : "local"
  );
  return synced;
}

function initLoveNotes() {
  renderLoveNotes();
}

function startEditStickyNote(noteId) {
  const notes = readLoveNotes();
  const found = notes.find((n) => n.id === noteId);
  if (!found) return;
  editingNoteId = noteId;
  const input = document.getElementById("new-note-txt");
  const authorSel = document.getElementById("note-author-sel");
  const colorSel = document.getElementById("note-color-sel");
  const submitBtn = document.getElementById("post-note-btn");
  if (input) {
    input.value = found.text || "";
    input.focus();
  }
  if (authorSel && found.author) authorSel.value = found.author;
  if (colorSel && found.color) colorSel.value = found.color;
  if (submitBtn) submitBtn.textContent = "Update Note";
}

function cancelEditStickyNote() {
  editingNoteId = null;
  const input = document.getElementById("new-note-txt");
  const submitBtn = document.getElementById("post-note-btn");
  if (input) input.value = "";
  if (submitBtn) submitBtn.textContent = "Board Par Pin Karein";
}

async function deleteStickyNote(idxOrId) {
  if (!confirm("Is love note ko delete karna hai?")) return;
  let notes = readLoveNotes();
  if (typeof idxOrId === "string") {
    notes = notes.filter((n) => n.id !== idxOrId);
  } else {
    notes.splice(idxOrId, 1);
  }
  if (editingNoteId === idxOrId) cancelEditStickyNote();
  try { localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes)); } catch {}
  renderLoveNotes();
  const synced = await saveLoveNotes(notes);
  showToast(synced ? "Note deleted & synced." : "Note deleted locally.", "info");
}

function renderLoveNotes() {
  const board = document.getElementById("corkboard-notes");
  if (!board) return;
  board.innerHTML = "";
  const notes = readLoveNotes();

  if (notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state-msg";
    empty.style.color = "#fff7eb";
    empty.textContent = "Abhi koi note nahi hai. Neeche se pehla note pin karein.";
    board.appendChild(empty);
    return;
  }

  notes.forEach((note, idx) => {
    const id = note.id || `note-${idx}`;
    const div = document.createElement("div");
    const colorClass = ["note-pink", "note-yellow", "note-blue", "note-green"].includes(note.color)
      ? note.color
      : "note-pink";
    div.className = `sticky-note ${colorClass}`;

    const pin = document.createElement("span");
    pin.className = "note-pin";
    pin.setAttribute("aria-hidden", "true");
    pin.textContent = "📌";

    const textP = document.createElement("p");
    textP.className = "note-text";
    textP.textContent = String(note.text || "");

    const timeRow = document.createElement("div");
    timeRow.className = "note-timestamp-row";
    const fmtFn = typeof window.formatRomanticDateTime === "function"
      ? window.formatRomanticDateTime
      : (v) => new Date(v).toLocaleString();
    const createdLabel = note.createdAt
      ? fmtFn(note.createdAt)
      : (typeof note.date === "string" && note.date.trim() ? note.date.trim() : "");
    if (createdLabel) {
      const tsEl = document.createElement("small");
      tsEl.className = "note-created-ts";
      tsEl.textContent = createdLabel;
      timeRow.appendChild(tsEl);
    }
    if (note.updatedAt) {
      const updEl = document.createElement("small");
      updEl.className = "note-updated-ts";
      updEl.textContent = `Edited: ${fmtFn(note.updatedAt)}`;
      timeRow.appendChild(updEl);
    }

    const footer = document.createElement("div");
    footer.className = "note-footer";

    const author = document.createElement("span");
    author.className = "note-author";
    author.textContent = `— ${String(note.author || "Abhishek")}`;

    const actions = document.createElement("div");
    actions.className = "note-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-note-btn";
    editBtn.textContent = "Edit";
    editBtn.setAttribute("aria-label", `Edit note ${idx + 1}`);
    editBtn.addEventListener("click", () => startEditStickyNote(id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "del-note-btn";
    delBtn.textContent = "×";
    delBtn.setAttribute("aria-label", `Delete note ${idx + 1}`);
    delBtn.addEventListener("click", () => deleteStickyNote(note.id || idx));

    actions.append(editBtn, delBtn);
    footer.append(author, actions);
    div.append(pin, textP, timeRow, footer);
    board.appendChild(div);
  });
}

async function postStickyNote() {
  const input = document.getElementById("new-note-txt");
  const authorSel = document.getElementById("note-author-sel");
  const colorSel = document.getElementById("note-color-sel");
  if (!input) return;

  const text = input.value.trim();
  if (!text) {
    showToast("Kripya pehle note likhein.", "warning");
    input.focus();
    return;
  }
  if (text.length > 140) {
    showToast("Note 140 characters se chhota rakhein.", "warning");
    return;
  }

  const author = authorSel ? authorSel.value : "Abhishek";
  const color = colorSel ? colorSel.value : "note-pink";
  const notes = readLoveNotes();

  const nowIso = new Date().toISOString();
  const fmtFn = typeof window.formatRomanticDateTime === "function"
    ? window.formatRomanticDateTime
    : (v) => new Date(v).toLocaleString();

  if (editingNoteId) {
    const target = notes.find((n) => n.id === editingNoteId);
    if (target) {
      target.text = text;
      target.author = author;
      target.color = color;
      // Preserve original creation timestamp; only set updatedAt when edited!
      target.updatedAt = nowIso;
      if (!target.date && target.createdAt) {
        target.date = fmtFn(target.createdAt);
      }
    }
    cancelEditStickyNote();
  } else {
    notes.unshift({
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      author,
      color,
      date: fmtFn(nowIso),
      createdAt: nowIso,
      updatedAt: null
    });
    input.value = "";
  }

  try { localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes)); } catch {}
  renderLoveNotes();
  const synced = await saveLoveNotes(notes);
  playRomanticChime("bell");
  showToast(
    synced ? "Note saved & synced to cloud." : "Note saved locally (sync pending).",
    synced ? "success" : "info"
  );
}

// ==========================================
// 22. GAME 2: CATCH THE HEARTS (RAF DELTA LOOP + NO DOUBLE TAP)
// ==========================================
let catchScore = 0;
let catchTarget = 150;
let catchLevel = 1;
let catchTimer = 45;
let catchPlaying = false;
let catchSpawnAccum = 0;
let catchTimerAccum = 0;
let catchTargets = [];

const scoreEl = document.getElementById("catch-score");
const targetEl = document.getElementById("catch-target");
const levelEl = document.getElementById("catch-level");
const timerEl = document.getElementById("catch-timer");
const catchArena = document.getElementById("catch-arena");
const catchStartBtn = document.getElementById("catch-start-btn");
const catchStartOverlay = document.getElementById("catch-start-overlay");
const catchFinishOverlay = document.getElementById("catch-finish-overlay");
const catchRestartBtn = document.getElementById("catch-restart-btn");
const catchWinTitle = document.getElementById("catch-win-title");
const catchWinMsg = document.getElementById("catch-win-msg");

catchStartBtn?.addEventListener("click", startCatchGame);
catchRestartBtn?.addEventListener("click", startCatchGame);

function clearCatchTargets() {
  catchTargets.forEach((t) => t.el.remove());
  catchTargets = [];
}

function startCatchGame() {
  if (!catchArena) return;
  if (catchRafId) {
    cancelAnimationFrame(catchRafId);
    catchRafId = null;
  }
  clearCatchTargets();

  catchStartOverlay.style.display = "none";
  catchFinishOverlay.style.display = "none";
  catchScore = 0;
  catchTimer = 45;
  catchSpawnAccum = 0;
  catchTimerAccum = 0;
  catchPlaying = true;
  catchLastFrameTime = performance.now();

  if (scoreEl) scoreEl.textContent = "0";
  if (timerEl) timerEl.textContent = "45";
  if (targetEl) targetEl.textContent = String(catchTarget);
  if (levelEl) levelEl.textContent = String(catchLevel);

  catchRafId = requestAnimationFrame(stepCatchGame);
}

function spawnHeartTarget() {
  if (!catchArena) return;
  const arenaWidth = catchArena.clientWidth || 320;
  const el = document.createElement("button");
  el.type = "button";
  el.className = "falling-target";

  const types = [
    { char: "❤️", pts: 10 },
    { char: "💖", pts: 20 },
    { char: "🌹", pts: 30 },
    { char: "⭐", pts: 50 }
  ];
  const picked = types[Math.floor(Math.random() * types.length)];
  el.textContent = picked.char;
  el.setAttribute("aria-label", `Catch ${picked.pts} points`);

  const obj = {
    el,
    y: -24,
    speed: (Math.random() * 65 + (catchLevel === 1 ? 105 : 145)), // px/sec
    caught: false,
    pts: picked.pts
  };

  el.style.left = Math.max(28, Math.random() * Math.max(30, arenaWidth - 56)) + "px";
  el.style.top = `${obj.y}px`;

  el.addEventListener(
    "pointerdown",
    (e) => {
      e.preventDefault();
      if (!catchPlaying || obj.caught) return;
      obj.caught = true;
      catchScore += obj.pts;
      if (scoreEl) scoreEl.textContent = String(catchScore);
      playRomanticChime("bell");
      el.textContent = "✨";
      el.disabled = true;
      setTimeout(() => el.remove(), 160);
      if (catchScore >= catchTarget) {
        endCatchGame(true);
      }
    },
    { once: true }
  );

  catchTargets.push(obj);
  catchArena.appendChild(el);
}

function stepCatchGame(now) {
  if (!catchPlaying || !catchArena || document.visibilityState === "hidden") {
    catchRafId = null;
    if (catchPlaying && document.visibilityState === "hidden") {
      endCatchGame(false);
    }
    return;
  }

  const dt = Math.min(0.05, Math.max(0, (now - catchLastFrameTime) / 1000));
  catchLastFrameTime = now;

  catchSpawnAccum += dt;
  const spawnIntervalSec = catchLevel === 1 ? 0.85 : 0.65;
  if (catchSpawnAccum >= spawnIntervalSec) {
    catchSpawnAccum = 0;
    spawnHeartTarget();
  }

  catchTimerAccum += dt;
  if (catchTimerAccum >= 1) {
    catchTimerAccum -= 1;
    catchTimer--;
    if (timerEl) timerEl.textContent = String(Math.max(0, catchTimer));
    if (catchTimer <= 0) {
      endCatchGame(false);
      return;
    }
  }

  const arenaHeight = catchArena.clientHeight || 420;
  for (let i = catchTargets.length - 1; i >= 0; i--) {
    const t = catchTargets[i];
    if (t.caught) {
      catchTargets.splice(i, 1);
      continue;
    }
    t.y += t.speed * dt;
    t.el.style.top = `${t.y}px`;
    if (t.y > arenaHeight + 40) {
      t.el.remove();
      catchTargets.splice(i, 1);
    }
  }

  catchRafId = requestAnimationFrame(stepCatchGame);
}

function endCatchGame(won = false) {
  catchPlaying = false;
  if (catchRafId) {
    cancelAnimationFrame(catchRafId);
    catchRafId = null;
  }
  clearCatchTargets();

  if (catchFinishOverlay) catchFinishOverlay.style.display = "flex";
  if (won) {
    if (catchWinTitle) catchWinTitle.textContent = `Level ${catchLevel} Complete!`;
    if (catchWinMsg) catchWinMsg.textContent = `Score: ${catchScore} points.`;
    if (catchRestartBtn) catchRestartBtn.textContent = "Next Level";
    playRomanticChime("glissando");
    triggerBalloonsAndButterflies();
    catchLevel++;
    catchTarget += 100;
  } else {
    if (catchWinTitle) catchWinTitle.textContent = "Time's Up";
    if (catchWinMsg) catchWinMsg.textContent = `You scored ${catchScore} / ${catchTarget}. Try again.`;
    if (catchRestartBtn) catchRestartBtn.textContent = "Retry Level";
  }
}

// ==========================================
// 23. CONSTELLATION SKY (RESPONSIVE + REDUCED MOTION)
// ==========================================
function initConstellationSky() {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (skyRafId) {
    cancelAnimationFrame(skyRafId);
    skyRafId = null;
  }

  let stars = [];
  let heartPoints = [];
  let meteors = [];
  let logicalW = 800;
  let logicalH = 380;

  function resizeSky() {
    const rect = canvas.getBoundingClientRect();
    logicalW = Math.max(260, Math.round(rect.width || 800));
    logicalH = Math.max(220, Math.round(rect.height || 380));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * logicalW,
      y: Math.random() * logicalH,
      r: Math.random() * 1.4 + 0.6,
      baseAlpha: Math.random() * 0.6 + 0.3,
      phase: Math.random() * Math.PI * 2
    }));

    const cx = logicalW / 2;
    const cy = logicalH / 2 - 12;
    const scale = Math.min(1, logicalW / 320);
    heartPoints = [
      { x: cx, y: cy + 50 * scale },
      { x: cx - 45 * scale, y: cy + 10 * scale },
      { x: cx - 60 * scale, y: cy - 30 * scale },
      { x: cx - 30 * scale, y: cy - 55 * scale },
      { x: cx, y: cy - 25 * scale },
      { x: cx + 30 * scale, y: cy - 55 * scale },
      { x: cx + 60 * scale, y: cy - 30 * scale },
      { x: cx + 45 * scale, y: cy + 10 * scale }
    ];
  }

  resizeSky();
  if (!skyResizeBound) {
    skyResizeBound = resizeSky;
    window.addEventListener("resize", skyResizeBound, { passive: true });
  }

  function drawSkyFrame(staticOnly = false) {
    ctx.clearRect(0, 0, logicalW, logicalH);
    const time = staticOnly ? 0 : Date.now() * 0.002;

    for (const s of stars) {
      const alpha = staticOnly ? s.baseAlpha : s.baseAlpha + Math.sin(time + s.phase) * 0.22;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.12, alpha)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    heartPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.stroke();

    heartPoints.forEach((pt, i) => {
      ctx.fillStyle = "#FFD700";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, i === 0 || i === 4 ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = "italic 16px 'Cormorant Garamond', Georgia, serif";
    ctx.fillStyle = "#FFF7EB";
    ctx.textAlign = "center";
    ctx.fillText("Abhishek & Muskan", logicalW / 2, logicalH / 2 - 8);

    if (!staticOnly) {
      meteors = meteors.filter((m) => m.life > 0);
      for (const m of meteors) {
        ctx.strokeStyle = `rgba(255, 240, 200, ${m.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
        ctx.stroke();
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.025;
      }
    }
  }

  if (shouldReduceMotion()) {
    drawSkyFrame(true);
  } else {
    function loop() {
      if (!isSessionAuthenticated || document.visibilityState === "hidden") {
        skyRafId = null;
        return;
      }
      drawSkyFrame(false);
      skyRafId = requestAnimationFrame(loop);
    }
    skyRafId = requestAnimationFrame(loop);
  }

  window.triggerStarWish = function () {
    if (!shouldReduceMotion()) {
      for (let i = 0; i < 3; i++) {
        meteors.push({
          x: Math.random() * (logicalW * 0.65),
          y: Math.random() * (logicalH * 0.35),
          vx: Math.random() * 5 + 6,
          vy: Math.random() * 3 + 3,
          life: 1.0
        });
      }
    }
    const wishes = [
      "“Aane wale 5 saalon mein aap Abhishek ke ghar ki dulhan banengi.”",
      "“Muskan ji ke chehre par hamesha khilkhilati muskurahat rahegi.”",
      "“Har janam mein Abhishek aur Muskan ki jodi amar rahegi.”",
      "“Hamari har subah ek saath aur har shaam sukoon bhari hogi.”"
    ];
    const resp = document.getElementById("wish-response");
    if (resp) resp.textContent = wishes[Math.floor(Math.random() * wishes.length)];
    playRomanticChime("glissando");
  };
}

// ==========================================
// 24. PYAAR KA PAHIYA (RESPONSIVE WHEEL)
// ==========================================
const wheelSlices = [
  "Unlimited Hugs",
  "Romantic Song",
  "Ice Cream Date",
  "Head Massage",
  "Late Drive & Chai",
  "Abhishek Says YES",
  "100 Photoshoot",
  "Surprise Gift"
];
let currentWheelAngle = 0;
let isSpinningWheel = false;

function initLoveWheel() {
  const canvas = document.getElementById("wheel-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const size = 320;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const numSlices = wheelSlices.length;
  if (numSlices === 0) return;
  const sliceAngle = (Math.PI * 2) / numSlices;
  const colors = ["#3B0D20", "#D4AF37", "#641B32", "#E8A0B0", "#2E0919", "#C49A2C", "#52162B", "#F5B0C0"];
  const textColors = ["#FFF7EB", "#240713", "#FFF7EB", "#240713", "#FFF7EB", "#240713", "#FFF7EB", "#240713"];

  function drawWheel() {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const radius = cx - 8;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(currentWheelAngle);

    for (let i = 0; i < numSlices; i++) {
      const startA = i * sliceAngle;
      const endA = startA + sliceAngle;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startA, endA);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#D4AF37";
      ctx.stroke();

      ctx.save();
      ctx.rotate(startA + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = textColors[i % textColors.length];
      ctx.font = "600 12px 'Inter', sans-serif";
      ctx.fillText(String(wheelSlices[i]).slice(0, 20), radius - 14, 4);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = "#D4AF37";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.restore();
  }
  drawWheel();

  window.spinLoveWheel = function () {
    if (isSpinningWheel) return;
    isSpinningWheel = true;
    const spinBtn = document.getElementById("spin-wheel-btn");
    const resultLabel = document.getElementById("wheel-result-label");
    if (spinBtn) spinBtn.disabled = true;
    if (resultLabel) resultLabel.textContent = "Spinning…";

    const totalRotation = Math.PI * 2 * (shouldReduceMotion() ? 2 : 5 + Math.random() * 3);
    const duration = shouldReduceMotion() ? 200 : 3800;
    const startTime = performance.now();
    const startAngle = currentWheelAngle;

    function animateSpin(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(1, elapsed / duration);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      currentWheelAngle = startAngle + totalRotation * easeOut;
      drawWheel();

      if (progress < 1) {
        requestAnimationFrame(animateSpin);
      } else {
        isSpinningWheel = false;
        if (spinBtn) spinBtn.disabled = false;
        const normalized = ((currentWheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const topAngle = (Math.PI * 1.5 - normalized + Math.PI * 2) % (Math.PI * 2);
        const winningIndex = Math.floor(topAngle / sliceAngle) % numSlices;
        const wonPrize = wheelSlices[winningIndex];

        if (resultLabel) resultLabel.textContent = `Won: “${wonPrize}”`;
        playRomanticChime("glissando");
        setTimeout(() => {
          openModal("🎡", "Pyaar Ka Pahiya Result", `Aapne jeeta: “${wonPrize}”.`);
        }, 250);
      }
    }
    requestAnimationFrame(animateSpin);
  };
}

// ==========================================
// 25. POLAROID MEMORIES BOOTH (MOBILE BLOB DOWNLOAD)
// ==========================================
function selectPolaroidImg(src, caption, thumbEl) {
  if (!isAllowedImageSource(src)) return;
  const img = document.getElementById("polaroid-main-img");
  const lbl = document.getElementById("polaroid-text-label");
  if (img) img.src = src;
  if (lbl) lbl.textContent = caption;
  document.querySelectorAll(".p-thumb").forEach((t) => {
    t.classList.remove("active");
    t.setAttribute("aria-pressed", "false");
  });
  if (thumbEl) {
    thumbEl.classList.add("active");
    thumbEl.setAttribute("aria-pressed", "true");
  }
  playRomanticChime("bell");
}

function downloadPolaroidCard() {
  const img = document.getElementById("polaroid-main-img");
  const lbl = document.getElementById("polaroid-text-label");
  if (!img || !img.complete || img.naturalWidth === 0) {
    showToast("Photo abhi load nahi hui hai. Thodi der baad try karein.", "warning");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 780;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF8F5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#E8D8DE";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  try {
    ctx.drawImage(img, 40, 40, 560, 560);
  } catch {
    showToast("Could not export this photo due to browser security restrictions.", "error");
    return;
  }

  ctx.fillStyle = "rgba(232, 160, 176, 0.75)";
  ctx.fillRect(canvas.width / 2 - 80, 15, 160, 30);
  ctx.fillStyle = "#260514";
  ctx.font = "italic 30px 'Marck Script', Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(lbl ? lbl.textContent : "Muskan & Abhishek — 1 June 2024", canvas.width / 2, 660);
  ctx.font = "bold 15px 'Inter', sans-serif";
  ctx.fillStyle = "#8E2B4F";
  ctx.fillText("EST. 1 JUNE 2024 • FOREVER APPROVED", canvas.width / 2, 715);

  const triggerDownload = (href, revokeLater = false) => {
    const link = document.createElement("a");
    link.download = "Muskan-Abhishek-Polaroid.png";
    link.href = href;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (revokeLater) setTimeout(() => URL.revokeObjectURL(href), 15000);
    showToast("Polaroid downloaded.", "success");
    playRomanticChime("glissando");
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(URL.createObjectURL(blob), true);
      else triggerDownload(canvas.toDataURL("image/png"));
    }, "image/png");
  } else {
    triggerDownload(canvas.toDataURL("image/png"));
  }
}

// ==========================================
// 26. SUKOON-E-SHAB (GOODNIGHT LULLABY)
// ==========================================
function toggleGoodnightLullaby() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [329.63, 392.0, 440.0, 493.88, 659.25, 493.88, 392.0, 329.63];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + i * 0.45);
    gain.gain.setValueAtTime(0.001, now + i * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.1, now + i * 0.45 + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.45 + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.45);
    osc.stop(now + i * 0.45 + 0.9);
  });
  showToast("Playing soothing lullaby chime…", "info");
}

// ==========================================
// 27. CERTIFICATE OF ETERNAL LOVE DOWNLOAD (2400x1650)
// ==========================================
function downloadLoveCertificate() {
  playRomanticChime("glissando");
  const sigImg = new Image();
  sigImg.src = "abhishek_signature.png";
  const onReady = () => generateHighResCertificate(sigImg);
  if (sigImg.complete && sigImg.naturalWidth > 0) onReady();
  else {
    sigImg.onload = onReady;
    sigImg.onerror = () => generateHighResCertificate(null);
  }
}

function generateHighResCertificate(sigImg) {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1650;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, W * 0.78);
  bgGrad.addColorStop(0, "#FFFDF8");
  bgGrad.addColorStop(0.5, "#FAF2DF");
  bgGrad.addColorStop(1, "#E8D5B0");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#B8860B";
  ctx.lineWidth = 16;
  ctx.strokeRect(50, 50, W - 100, H - 100);
  ctx.strokeStyle = "#721C3B";
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 84, W - 168, H - 168);

  const regNoText =
    document.querySelector(".royal-cert-header-meta .cert-meta-item:last-child")?.textContent ||
    "REG NO: AM-20240601-ETERNAL-∞";
  const dateText =
    document.querySelector(".royal-cert-header-meta .cert-meta-item:first-child")?.textContent ||
    "SANCTITY DATE: 01 JUNE 2024";
  const quoteText =
    document.querySelector(".cert-sacred-quote-box p")?.textContent ||
    "“जहाँ अटूट विश्वास हो, सच्चा सम्मान हो और हर धड़कन में एक-दूसरे का नाम हो — वही हमारा अमर प्रेम है।”";

  ctx.fillStyle = "#6B4226";
  ctx.font = "bold 20px 'Inter', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(dateText, 130, 140);
  ctx.textAlign = "right";
  ctx.fillText(regNoText, W - 130, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = "#4A0E23";
  ctx.font = "bold 70px 'Cinzel', Georgia, serif";
  ctx.fillText("CERTIFICATE OF ETERNAL LOVE", W / 2, 290);

  ctx.fillStyle = "#7A4A28";
  ctx.font = "italic bold 26px 'Playfair Display', Georgia, serif";
  ctx.fillText("॥ श्री राधा-कृष्ण साक्षी • अमर प्रेम एवं अखंड समर्पण का पवित्र प्रमाण पत्र ॥", W / 2, 345);

  ctx.fillStyle = "#5E122D";
  ctx.font = "italic bold 96px 'Great Vibes', Georgia, serif";
  ctx.fillText("Abhishek Singh  &  Muskan Ji", W / 2, 560);

  ctx.fillStyle = "#2D1820";
  ctx.font = "26px 'Playfair Display', Georgia, serif";
  ctx.fillText("Bound in unconditional love, respect, and lifelong devotion.", W / 2, 680);
  ctx.fillText("Commenced 1st June 2024 • Sanctified for eternity.", W / 2, 725);

  ctx.fillStyle = "#6B1D38";
  ctx.font = "italic bold 24px 'Playfair Display', serif";
  ctx.fillText(quoteText.slice(0, 110), W / 2, 865);

  const sigY = 1200;
  if (sigImg && sigImg.complete && sigImg.naturalWidth > 0) {
    const sigW = 340;
    const sigH = (sigImg.naturalHeight / sigImg.naturalWidth) * sigW;
    ctx.drawImage(sigImg, 520 - sigW / 2, sigY - sigH - 12, sigW, sigH);
  }
  ctx.strokeStyle = "#5E122D";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(310, sigY);
  ctx.lineTo(730, sigY);
  ctx.moveTo(W - 730, sigY);
  ctx.lineTo(W - 310, sigY);
  ctx.stroke();

  ctx.fillStyle = "#33101C";
  ctx.font = "bold 24px 'Cinzel', serif";
  ctx.fillText("ABHISHEK SINGH", 520, sigY + 38);
  ctx.fillText("MUSKAN JI", W - 520, sigY + 38);

  canvas.toBlob(
    (blob) => {
      if (!blob) {
        showToast("Certificate export failed on this browser.", "error");
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = "Abhishek_Muskan_Official_Love_Certificate.png";
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      showToast("Certificate downloaded.", "success");
    },
    "image/png",
    0.96
  );
}

// ==========================================
// 28. SECRET ROOM, HEARTBEAT COUNTER & DATA EXPORT
// ==========================================
const unlockSecretBtn = document.getElementById("unlock-secret-btn");
const secretContent = document.getElementById("secret-content");
unlockSecretBtn?.addEventListener("click", () => {
  if (!isSessionAuthenticated) {
    showToast("Please sign in first.", "warning");
    return;
  }
  unlockSecretBtn.style.display = "none";
  if (secretContent) secretContent.style.display = "block";
  playRomanticChime("glissando");
});

let pulseCount = parseInt(localStorage.getItem(LOCAL_PULSE_KEY), 10);
if (isNaN(pulseCount) || pulseCount < 0) pulseCount = DEFAULT_HEARTBEATS;
const pulseText = document.getElementById("pulse-count-text");
if (pulseText) pulseText.textContent = `Heartbeats sent to Abhishek: ${pulseCount}`;

function sendHeartbeatPulse() {
  pulseCount++;
  try {
    localStorage.setItem(LOCAL_PULSE_KEY, String(pulseCount));
  } catch {}
  if (pulseText) pulseText.textContent = `Heartbeats sent to Abhishek: ${pulseCount}`;
  playRomanticChime("bell");
}

function resetHeartbeatPulse() {
  pulseCount = 0;
  try {
    localStorage.setItem(LOCAL_PULSE_KEY, "0");
  } catch {}
  if (pulseText) pulseText.textContent = "Heartbeats sent to Abhishek: 0";
}

function exportLocalBackupData() {
  try {
    const backup = {
      exportedAt: new Date().toISOString(),
      version: "2.0.0",
      bucketList: readBucketList(),
      notes: readLoveNotes(),
      sharedLetter: JSON.parse(
        localStorage.getItem(window.LOCAL_SHARED_LETTER_KEY || "abhishek-muskan-shared-digital-letter-v1") || "null"
      ),
      storyReactions: readStoryReactions(),
      heartbeats: pulseCount,
      sealedVows: [...readSealedVows()]
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `LIFE-App-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast("Backup JSON exported.", "success");
  } catch {
    showToast("Could not export backup.", "error");
  }
}

// ==========================================
// 29. SERVICE WORKER UPDATE & PWA INSTALL
// ==========================================
function showUpdateBanner(worker) {
  pendingSwWorker = worker;
  const banner = document.getElementById("sw-update-banner");
  if (banner) banner.style.display = "flex";
}

document.getElementById("sw-reload-btn")?.addEventListener("click", () => {
  if (pendingSwWorker) {
    pendingSwWorker.postMessage({ type: "SKIP_WAITING" });
  } else {
    window.location.reload();
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => {
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateBanner(newWorker);
            }
          });
        });
      })
      .catch(() => {});
  });

  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const installBtn = document.getElementById("pwa-install-btn");
  if (installBtn) {
    installBtn.style.display = "inline-flex";
    installBtn.onclick = () => {
      installBtn.style.display = "none";
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.finally(() => {
        deferredInstallPrompt = null;
      });
    };
  }
});

// ==========================================
// 30. NAVIGATION & SCROLLSPY
// ==========================================
function scrollToAppSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const header = document.querySelector(".app-header");
  const offset = (header ? header.offsetHeight : 112) + 12;
  const top = Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - offset);
  window.scrollTo({ top, behavior: shouldReduceMotion() ? "auto" : "smooth" });

  document.querySelectorAll(".b-nav-link").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("data-target") === sectionId);
  });
}

window.addEventListener(
  "scroll",
  () => {
    if (!isSessionAuthenticated) return;
    const header = document.querySelector(".app-header");
    const scrollPos = window.scrollY + (header ? header.offsetHeight : 112) + 90;
    const sections = [
      "secret",
      "game-quiz",
      "museum",
      "shared-letter",
      "story",
      "home"
    ];
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        document.querySelectorAll(".b-nav-link").forEach((link) => {
          link.classList.toggle("active", link.getAttribute("data-target") === id);
        });
        break;
      }
    }
  },
  { passive: true }
);

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='#']");
  if (!link) return;
  const href = link.getAttribute("href");
  if (!href || href === "#") return;
  const targetId = href.slice(1);
  if (document.getElementById(targetId)) {
    e.preventDefault();
    scrollToAppSection(targetId);
  }
});

// Unified Music Button Binding
document.getElementById("music-btn")?.addEventListener("click", toggleMusicPlayback);
document.getElementById("logout-btn")?.addEventListener("click", doLogout);

// Global Exports for HTML onclick compatibility
window.doUnlock = doUnlock;
window.doLogout = doLogout;
window.enterMainSite = enterMainSite;
window.toggleGoodnightLullaby = toggleGoodnightLullaby;
window.toggleMusicPlayback = toggleMusicPlayback;
window.initMatchGame = initMatchGame;
window.switchMixtapeSide = switchMixtapeSide;
window.sealVow = sealVow;
window.downloadLoveCertificate = downloadLoveCertificate;
window.downloadPolaroidCard = downloadPolaroidCard;
window.selectPolaroidImg = selectPolaroidImg;
window.postStickyNote = postStickyNote;
window.cancelEditStickyNote = cancelEditStickyNote;
window.addCustomDream = addCustomDream;
window.sendHeartbeatPulse = sendHeartbeatPulse;
window.resetHeartbeatPulse = resetHeartbeatPulse;
window.sendHeartReaction = sendHeartReaction;
window.resetStoryReactions = resetStoryReactions;
window.openWhenLetter = openWhenLetter;
window.openModal = openModal;
window.playRomanticChime = playRomanticChime;
window.triggerBalloonsAndButterflies = triggerBalloonsAndButterflies;
window.scrollToAppSection = scrollToAppSection;
window.exportLocalBackupData = exportLocalBackupData;
window.switchAppTab = function (tabId, sectionId) {
  scrollToAppSection(sectionId || (tabId ? tabId.replace("tab-", "") : "home"));
};

// Bootstrap on DOM Ready — Check server session cleanly before showing content!
document.addEventListener("DOMContentLoaded", async () => {
  updateOnlineBanner();
  const hasSession = await checkServerSession();
  if (hasSession) {
    const lockScreen = document.getElementById("lock-screen");
    const permissionScreen = document.getElementById("permission-screen");
    if (lockScreen) lockScreen.style.display = "none";
    if (permissionScreen) {
      permissionScreen.style.display = "flex";
      startRosePetals();
    }
    syncAdminCloudContent();
  } else {
    showLockScreen();
  }
});
