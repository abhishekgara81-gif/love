// =========================================================================
// LIFE APP V3.1 — COMPLETE PREMIUM FULL-SCREEN CREATIVE STUDIO ENGINE
// Four completely separate full-screen experiences:
//   1. Camera  (Snapchat-inspired live viewfinder, 10 distinct filters,
//               swipeable live thumbnail carousel, Effects drawer,
//               manual + experimental FaceDetector tracking, Auto Header)
//   2. Collage (Phone Gallery multi-picker + LIFE Memories multi-picker,
//               separate Collage Editor with 9 layouts, drag pan/freestyle)
//   3. Editor  (Separate darkroom, 7-category toolbar, undo/redo, live
//               text/sticker drag, Export Preview modal before saving copy)
//   4. Memories (Dedicated gallery, albums CRUD, favourites, search/sort,
//                full-screen viewer with prev/next, details & safe delete)
// Zero paid APIs. Zero external dependencies. Preserves all existing data.
// =========================================================================

(function (global) {
  "use strict";

  // -----------------------------------------------------------------------
  // 1. EXACT 10 DISTINCT PRIMARY CAMERA & EDITOR FILTERS
  // Each filter combines CSS filter string (instant video/thumbnail preview)
  // AND optional gradient/solid tint overlay + blendMode + vignette/flash
  // so every filter looks genuinely distinct in preview AND exported image.
  // -----------------------------------------------------------------------
  const CAMERA_FILTERS = [
    {
      id: "natural-glow",
      name: "Natural Glow",
      shortName: "Natural Glow",
      css: "brightness(1.06) contrast(1.05) saturate(1.1)",
      tint: "radial-gradient(circle at 50% 42%, rgba(255,244,230,0.12), transparent 72%)",
      blend: "screen",
      vignette: 0
    },
    {
      id: "golden-hour",
      name: "Golden Hour",
      shortName: "Golden Hour",
      css: "brightness(1.08) contrast(1.06) saturate(1.28) sepia(0.24) hue-rotate(-8deg)",
      tint: "linear-gradient(145deg, rgba(255,176,66,0.28), rgba(255,108,52,0.16) 55%, rgba(92,28,12,0.14))",
      blend: "soft-light",
      vignette: 0.14
    },
    {
      id: "dreamy-pink",
      name: "Dreamy Pink",
      shortName: "Dreamy Pink",
      css: "brightness(1.1) contrast(0.95) saturate(1.22) hue-rotate(-14deg)",
      tint: "linear-gradient(160deg, rgba(255,160,204,0.34), rgba(235,112,175,0.16) 60%, rgba(160,92,190,0.18))",
      blend: "screen",
      vignette: 0.08
    },
    {
      id: "cinematic",
      name: "Cinematic",
      shortName: "Cinematic",
      css: "brightness(0.96) contrast(1.22) saturate(0.86) sepia(0.1)",
      tint: "linear-gradient(180deg, rgba(16,66,86,0.24), rgba(0,0,0,0.02) 50%, rgba(196,118,48,0.22))",
      blend: "overlay",
      vignette: 0.34
    },
    {
      id: "vintage-film",
      name: "Vintage Film",
      shortName: "Vintage Film",
      css: "brightness(0.98) contrast(0.92) saturate(0.76) sepia(0.38)",
      tint: "linear-gradient(135deg, rgba(212,178,124,0.22), rgba(74,48,26,0.18))",
      blend: "multiply",
      vignette: 0.28,
      grain: 0.08
    },
    {
      id: "classic-bw",
      name: "Classic Black & White",
      shortName: "Classic B&W",
      css: "grayscale(1) contrast(1.24) brightness(1.03)",
      tint: "linear-gradient(180deg, rgba(255,255,255,0.05), rgba(0,0,0,0.16))",
      blend: "overlay",
      vignette: 0.22
    },
    {
      id: "arctic-blue",
      name: "Arctic Blue",
      shortName: "Arctic Blue",
      css: "brightness(1.05) contrast(1.08) saturate(0.88) hue-rotate(14deg)",
      tint: "linear-gradient(160deg, rgba(112,208,255,0.3), rgba(40,122,204,0.2))",
      blend: "soft-light",
      vignette: 0.16
    },
    {
      id: "retro-flash",
      name: "Retro Flash",
      shortName: "Retro Flash",
      css: "brightness(1.18) contrast(1.32) saturate(1.18) sepia(0.12)",
      tint: "radial-gradient(circle at 50% 45%, rgba(255,252,235,0.28), rgba(20,10,16,0.38) 85%)",
      blend: "hard-light",
      vignette: 0.42
    },
    {
      id: "pastel-mood",
      name: "Pastel Mood",
      shortName: "Pastel Mood",
      css: "brightness(1.14) contrast(0.84) saturate(0.92) hue-rotate(6deg)",
      tint: "linear-gradient(135deg, rgba(255,214,224,0.24), rgba(206,238,255,0.22))",
      blend: "screen",
      vignette: 0.05
    },
    {
      id: "luxury-gold",
      name: "Luxury Gold",
      shortName: "Luxury Gold",
      css: "brightness(1.03) contrast(1.18) saturate(1.16) sepia(0.28) hue-rotate(-6deg)",
      tint: "linear-gradient(145deg, rgba(243,209,122,0.34), rgba(164,116,24,0.18) 52%, rgba(56,12,28,0.28))",
      blend: "overlay",
      vignette: 0.26
    }
  ];

  // Separate Effects category overlays (manual drag/scale/rotate + experimental FaceDetector)
  const EFFECT_STICKERS = [
    { id: "glasses", emoji: "🕶️", label: "Shades", anchor: "eyes" },
    { id: "specs", emoji: "🤓", label: "Glasses", anchor: "eyes" },
    { id: "crown", emoji: "👑", label: "Crown", anchor: "forehead" },
    { id: "cat", emoji: "🐱", label: "Cat Ears", anchor: "forehead" },
    { id: "bunny", emoji: "🐰", label: "Bunny", anchor: "forehead" },
    { id: "hat", emoji: "🎩", label: "Top Hat", anchor: "forehead" },
    { id: "stars", emoji: "✨", label: "Stars", anchor: "center" },
    { id: "hearts", emoji: "💖", label: "Hearts", anchor: "center" },
    { id: "bow", emoji: "🎀", label: "Bow", anchor: "forehead" },
    { id: "rose", emoji: "🌹", label: "Rose", anchor: "cheek" },
    { id: "sparkle", emoji: "💫", label: "Halo", anchor: "forehead" },
    { id: "party", emoji: "🥳", label: "Party", anchor: "center" }
  ];

  const COLLAGE_LAYOUTS = [
    { id: "2-side", label: "2 Side-by-Side", slots: 2, cells: [[0,0,0.5,1],[0.5,0,0.5,1]] },
    { id: "2-vert", label: "2 Vertical", slots: 2, cells: [[0,0,1,0.5],[0,0.5,1,0.5]] },
    { id: "3-feature", label: "3 Feature", slots: 3, cells: [[0,0,0.58,1],[0.58,0,0.42,0.5],[0.58,0.5,0.42,0.5]] },
    { id: "3-horiz", label: "3 Horizontal", slots: 3, cells: [[0,0,1,0.333],[0,0.333,1,0.334],[0,0.667,1,0.333]] },
    { id: "4-grid", label: "4 Grid (2×2)", slots: 4, cells: [[0,0,0.5,0.5],[0.5,0,0.5,0.5],[0,0.5,0.5,0.5],[0.5,0.5,0.5,0.5]] },
    { id: "5-feature", label: "5 Feature", slots: 5, cells: [[0,0,0.5,0.5],[0.5,0,0.5,0.5],[0,0.5,0.333,0.5],[0.333,0.5,0.334,0.5],[0.667,0.5,0.333,0.5]] },
    { id: "6-grid", label: "6 Grid (3×2)", slots: 6, cells: [[0,0,0.333,0.5],[0.333,0,0.334,0.5],[0.667,0,0.333,0.5],[0,0.5,0.333,0.5],[0.333,0.5,0.334,0.5],[0.667,0.5,0.333,0.5]] },
    { id: "9-grid", label: "9 Grid (3×3)", slots: 9, cells: [[0,0,0.333,0.333],[0.333,0,0.334,0.333],[0.667,0,0.333,0.333],[0,0.333,0.333,0.334],[0.333,0.333,0.334,0.334],[0.667,0.333,0.333,0.334],[0,0.667,0.333,0.333],[0.333,0.667,0.334,0.333],[0.667,0.667,0.333,0.333]] },
    { id: "freestyle", label: "Freestyle", slots: 9, cells: [] }
  ];

  const COLLAGE_GRADIENTS = [
    { id: "none", label: "Solid Color", css: null },
    { id: "wine-gold", label: "Wine & Gold", colors: ["#2E0718", "#5E1632", "#C99B2C"] },
    { id: "midnight", label: "Midnight Rose", colors: ["#0D0207", "#3A0C20", "#1E0410"] },
    { id: "sunset", label: "Golden Sunset", colors: ["#3A0A1B", "#A13D4A", "#E3A757"] },
    { id: "champagne", label: "Champagne", colors: ["#3C2B1A", "#8B6F47", "#E6CA82"] },
    { id: "velvet", label: "Royal Velvet", colors: ["#1C0616", "#4A1238", "#7B2848"] }
  ];

  const DEFAULT_THUMB_SRC = "love1.jpeg";
  const STUDIO_VIEW_TITLES = {
    camera: "Camera Studio",
    collage: "Collage Maker",
    editor: "Photo Editor",
    memories: "Memories Gallery"
  };

  // -----------------------------------------------------------------------
  // 2. STATE
  // -----------------------------------------------------------------------
  const state = {
    open: false,
    activeView: "camera",
    initialized: false,

    // Camera
    stream: null,
    videoTrack: null,
    facingMode: "user",
    torchOn: false,
    resolution: "720p",
    timerSec: 0,
    countdownActive: false,
    activeFilterId: "natural-glow",
    stickers: [],
    selectedStickerId: null,
    faceDetector: null,
    faceSupportText: "",
    faceFollowEnabled: false,
    faceRafId: null,
    thumbTimerId: null,
    lastCapturedMeta: null,
    lastCapturedDataUrl: null,
    lastCapturedOriginalDataUrl: null,
    headerOpts: {
      enabled: true,
      showDate: true,
      showTime: true,
      showLocation: true,
      position: "bottom",
      style: "glass-wine",
      dateFormat: "DD MMMM YYYY",
      timeFormat: "12h",
      locationLabel: "Location not shared",
      locationSource: "none"
    },

    // Collage
    collageStep: "picker", // 'picker' | 'workspace'
    collageItems: [], // { id, name, src, img, zoom, panX, panY, fx, fy, fw, fh, rot, capturedAt }
    collageSelectedIdx: 0,
    collageLayoutId: "heart-shape",
    collageSpacing: 14,
    collageBorder: 18,
    collageRadius: 14,
    collageBgColor: "#240713",
    collageGradient: "wine-gold",
    collageBgImg: null,
    collageTitle: "",
    collageMessage: "",
    collageTextColor: "#F3D17A",
    collageDecor: true,
    collageHeaderEnabled: false,
    collageHeaderLoc: "Location not shared",
    collageHitboxes: [],
    collageDrag: null,
    faceFollowEnabled: true,
    faceLastFaces: [],

    // Editor
    editorStep: "picker", // 'picker' | 'workspace'
    editorSourceId: null,
    editorSourceName: "Edited Memory",
    editorSourceCapturedAt: null,
    editorSourceLocation: "Location not shared",
    editorImg: null,
    editorState: null,
    editorUndo: [],
    editorRedo: [],
    editorPendingExport: null,
    editorDrag: null,

    // Memories Picker Modal
    pickerMode: "collage", // 'collage' | 'editor'
    pickerSelectedIds: new Set(),

    // Memories Gallery
    galleryFilter: "all",
    galleryAlbumId: null,
    gallerySearch: "",
    gallerySort: "newest",
    mergedPhotos: [],
    albums: [],
    viewerList: [],
    viewerIdx: 0
  };

  function makeDefaultEditorState() {
    return {
      filterId: "natural-glow",
      brightness: 100,
      contrast: 100,
      saturation: 100,
      warmth: 0,
      sharpness: 0,
      blur: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      cropX: 0,
      cropY: 0,
      cropW: 100,
      cropH: 100,
      frame: "none",
      borderWidth: 0,
      borderColor: "#D4AF37",
      headerEnabled: false,
      headerLoc: "Location not shared",
      texts: [],    // { id, text, color, size, xPct, yPct }
      stickers: []  // { id, emoji, size, xPct, yPct, rot }
    };
  }

  // -----------------------------------------------------------------------
  // 3. HELPERS
  // -----------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    if (typeof global.showCelebrationToast === "function") {
      global.showCelebrationToast(msg);
      return;
    }
    const statusEl = $("cam-status-msg");
    if (statusEl) {
      statusEl.textContent = msg;
      setTimeout(() => { if (statusEl.textContent === msg) statusEl.textContent = ""; }, 3500);
    }
  }

  function getFilterById(id) {
    return CAMERA_FILTERS.find((f) => f.id === id) || CAMERA_FILTERS[0];
  }

  function loadImageFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (/^https?:\/\//i.test(src) && !src.startsWith(location.origin)) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not load image"));
      img.src = src;
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read selected file"));
      reader.readAsDataURL(file);
    });
  }

  function downloadDataUrl(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function dataUrlToFile(dataUrl, filename) {
    try {
      const [meta, b64] = dataUrl.split(",");
      const mime = (meta.match(/:(.*?);/) || [])[1] || "image/jpeg";
      const bin = atob(b64);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new File([arr], filename, { type: mime });
    } catch {
      return null;
    }
  }

  async function shareDataUrl(dataUrl, title, filename) {
    const file = dataUrlToFile(dataUrl, filename);
    if (navigator.share && file && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      try {
        await navigator.share({ title, files: [file] });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    downloadDataUrl(dataUrl, filename);
    showToast("Downloaded image (direct sharing not supported on this device).");
  }

  // Draw a filter's distinct tint gradient, vignette, and optional film grain onto Canvas
  function applyFilterOverlayToCanvas(ctx, width, height, filter) {
    if (!filter) return;

    // 1. Color / atmospheric tint gradient
    if (filter.id === "natural-glow") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.42, Math.max(width, height) * 0.65);
      g.addColorStop(0, "rgba(255,244,230,0.13)");
      g.addColorStop(1, "rgba(255,244,230,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "golden-hour") {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(255,176,66,0.42)");
      g.addColorStop(0.55, "rgba(255,108,52,0.22)");
      g.addColorStop(1, "rgba(92,28,12,0.2)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "dreamy-pink") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(255,160,204,0.34)");
      g.addColorStop(0.6, "rgba(235,112,175,0.16)");
      g.addColorStop(1, "rgba(160,92,190,0.2)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "cinematic") {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, "rgba(16,86,108,0.32)");
      g.addColorStop(0.5, "rgba(0,0,0,0.02)");
      g.addColorStop(1, "rgba(208,122,42,0.30)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "vintage-film") {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(218,188,136,0.28)");
      g.addColorStop(1, "rgba(104,72,42,0.24)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "arctic-blue") {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(112,212,255,0.42)");
      g.addColorStop(1, "rgba(32,110,204,0.34)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "retro-flash") {
      ctx.save();
      ctx.globalCompositeOperation = "hard-light";
      const g = ctx.createRadialGradient(width * 0.5, height * 0.45, Math.min(width, height) * 0.12, width * 0.5, height * 0.5, Math.max(width, height) * 0.7);
      g.addColorStop(0, "rgba(255,252,235,0.34)");
      g.addColorStop(1, "rgba(18,8,16,0.48)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "pastel-mood") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(255,214,226,0.28)");
      g.addColorStop(1, "rgba(202,236,255,0.26)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (filter.id === "luxury-gold") {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(243,209,122,0.42)");
      g.addColorStop(0.55, "rgba(164,116,24,0.22)");
      g.addColorStop(1, "rgba(56,12,28,0.36)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 2. Subtle vignette
    if (filter.vignette > 0) {
      ctx.save();
      const vg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.34, width / 2, height / 2, Math.max(width, height) * 0.72);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, `rgba(10,2,8,${filter.vignette})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 3. Light film grain for Vintage Film
    if (filter.grain > 0 && width <= 1600) {
      ctx.save();
      ctx.fillStyle = `rgba(255,248,230,${filter.grain})`;
      const step = Math.max(12, Math.round(width / 65));
      for (let i = 0; i < 180; i++) {
        const gx = (i * 97) % width;
        const gy = (i * 173 + Math.floor(i / 7) * 31) % height;
        ctx.fillRect(gx, gy, Math.max(1, step * 0.14), Math.max(1, step * 0.14));
      }
      ctx.restore();
    }
  }

  // -----------------------------------------------------------------------
  // 4. FULL-SCREEN STUDIO OVERLAY NAVIGATION
  // -----------------------------------------------------------------------
  function openStudio(viewName = "camera") {
    if (!state.initialized) initCreativeStudio();
    const overlay = $("studio-app-overlay");
    if (!overlay) return;
    state.open = true;
    overlay.classList.add("open");
    document.body.classList.add("studio-open");
    switchStudioView(viewName);
  }

  function closeStudio() {
    const overlay = $("studio-app-overlay");
    if (overlay) overlay.classList.remove("open");
    document.body.classList.remove("studio-open");
    state.open = false;
    stopCamera();
    closeAllCameraSheets();
  }

  function switchStudioView(viewName) {
    const valid = ["camera", "collage", "editor", "memories"];
    const target = valid.includes(viewName) ? viewName : "camera";
    state.activeView = target;

    document.querySelectorAll(".cs-view").forEach((el) => {
      el.classList.toggle("active", el.id === `cs-view-${target}`);
    });
    document.querySelectorAll(".cs-nav-pill, .cs-bnav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.csView === target);
    });

    const topbar = $("cs-shared-topbar");
    const titleEl = $("cs-topbar-title");
    if (topbar) topbar.style.display = target === "camera" ? "none" : "flex";
    if (titleEl) titleEl.textContent = STUDIO_VIEW_TITLES[target] || "Creative Studio";

    closeAllCameraSheets();

    if (target === "camera") {
      // Auto-update live filter thumbnails and header preview
      updateLiveHeaderPreview();
      if (!state.stream) {
        updateCameraFallback(true, "Tap Start Camera to open the full-screen viewfinder, or pick a photo from your device.");
      }
    } else {
      stopCamera();
    }

    if (target === "collage") {
      if (state.collageItems.length > 0 && state.collageStep === "workspace") {
        renderCollageWorkspace();
      } else {
        setCollageStep("picker");
      }
    } else if (target === "editor") {
      if (state.editorImg && state.editorStep === "workspace") {
        setEditorStep("workspace");
        renderEditorCanvas();
      } else {
        setEditorStep("picker");
      }
    } else if (target === "memories") {
      refreshGallery();
    }
  }

  function closeAllCameraSheets() {
    $("cam-effects-sheet")?.classList.remove("open");
    $("cam-header-sheet")?.classList.remove("open");
  }

  // -----------------------------------------------------------------------
  // 5. CAMERA EXPERIENCE (SNAPCHAT-INSPIRED)
  // -----------------------------------------------------------------------
  function checkFaceTrackingSupport() {
    const statusEl = $("cam-face-status");
    const toggle = $("cam-face-follow-chk");
    if (global.StudioFaceTracking) {
      if (toggle) {
        toggle.disabled = false;
        toggle.checked = state.faceFollowEnabled;
      }
      if (statusEl) {
        const st = global.StudioFaceTracking.getStatus();
        statusEl.textContent = st.status === "ready"
          ? `Face tracking ready (${st.delegate}) — waiting for face`
          : st.status === "error"
            ? `Face tracking unavailable (${st.error}). Manual drag active.`
            : "MediaPipe local face tracking ready to load when Effects opens.";
      }
    } else if (statusEl) {
      statusEl.textContent = "Face tracking module unavailable — manual drag fallback active.";
      if (toggle) toggle.disabled = true;
    }
  }

  async function initAndStartFaceTracking() {
    const statusEl = $("cam-face-status");
    if (!global.StudioFaceTracking) return;
    if (!state.faceFollowEnabled) return;
    try {
      await global.StudioFaceTracking.ensureLandmarker((kind, msg) => {
        if (statusEl) statusEl.textContent = msg;
      });
      if (state.stream && state.faceFollowEnabled && !state.faceRafId) {
        startFaceTrackingLoop();
      }
    } catch {
      if (statusEl) statusEl.textContent = "Automatic tracking failed to initialize. Drag accessories manually.";
    }
  }

  function buildFilterCarousel() {
    const carousel = $("cam-filter-carousel");
    if (!carousel) return;
    carousel.innerHTML = CAMERA_FILTERS.map((f) => {
      const active = f.id === state.activeFilterId ? "active" : "";
      return `
        <button type="button" class="cs-filter-thumb-btn ${active}" data-filter-id="${esc(f.id)}" aria-label="${esc(f.name)} filter" aria-pressed="${active ? "true" : "false"}">
          <span class="cs-filter-circle">
            <img class="cs-filter-thumb-img" src="${DEFAULT_THUMB_SRC}" alt="${esc(f.shortName)}" style="filter:${esc(f.css)};">
            <span style="position:absolute;inset:0;background:${esc(f.tint)};mix-blend-mode:${esc(f.blend)};pointer-events:none;"></span>
          </span>
          <span>${esc(f.shortName)}</span>
        </button>`;
    }).join("");

    carousel.querySelectorAll(".cs-filter-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectCameraFilter(btn.dataset.filterId, true);
      });
    });

    applyCameraFilterVisual();
  }

  function selectCameraFilter(filterId, scrollIntoView = false) {
    const f = getFilterById(filterId);
    state.activeFilterId = f.id;
    applyCameraFilterVisual();
    document.querySelectorAll(".cs-filter-thumb-btn").forEach((btn) => {
      const isActive = btn.dataset.filterId === f.id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (isActive && scrollIntoView) {
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
    const resetBtn = $("cam-reset-filter-btn");
    if (resetBtn) resetBtn.style.opacity = f.id === "natural-glow" ? "0.45" : "1";
  }

  function applyCameraFilterVisual() {
    const f = getFilterById(state.activeFilterId);
    const video = $("cam-video");
    const tint = $("cam-tint-overlay");
    if (video) video.style.filter = f.css;
    if (tint) {
      tint.style.background = f.tint;
      tint.style.mixBlendMode = f.blend;
      tint.style.opacity = state.stream ? "1" : "0.55";
    }
    const label = $("cam-active-filter-label");
    if (label) label.textContent = f.name;
  }

  function updateLiveFilterThumbnails() {
    const video = $("cam-video");
    if (!video || !state.stream || video.readyState < 2 || !video.videoWidth) return;
    try {
      const c = document.createElement("canvas");
      c.width = 96;
      c.height = 96;
      const ctx = c.getContext("2d");
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const size = Math.min(vw, vh);
      const sx = (vw - size) / 2;
      const sy = (vh - size) / 2;
      if (state.facingMode === "user") {
        ctx.translate(96, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, size, size, 0, 0, 96, 96);
      const thumbUrl = c.toDataURL("image/jpeg", 0.6);
      document.querySelectorAll(".cs-filter-thumb-img").forEach((img) => {
        img.src = thumbUrl;
      });
    } catch {}
  }

  function getAvailableAccessories() {
    return (global.StudioFaceTracking && Array.isArray(global.StudioFaceTracking.ACCESSORY_SPECS))
      ? global.StudioFaceTracking.ACCESSORY_SPECS
      : EFFECT_STICKERS.map((e) => ({ id: e.id, label: e.label, icon: e.emoji, anchor: e.anchor, svgUrl: null }));
  }

  function buildEffectsGrid() {
    const grid = $("cam-effects-grid");
    if (!grid) return;
    const specs = getAvailableAccessories();
    grid.innerHTML = specs.map((s) => `
      <button type="button" class="cs-effect-tile" data-sticker-id="${esc(s.id)}" aria-label="Toggle ${esc(s.label)}">
        ${s.svgUrl ? `<img src="${s.svgUrl}" alt="" style="width:40px;height:28px;object-fit:contain;">` : `<span>${s.icon || "✨"}</span>`}
        <small>${esc(s.label)}</small>
      </button>`).join("");
    grid.querySelectorAll(".cs-effect-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const spec = specs.find((x) => x.id === btn.dataset.stickerId);
        if (!spec) return;
        // Toggle off if the same accessory is already on screen (supports multiple distinct accessories!)
        const existingIdx = state.stickers.findIndex((x) => x.specId === spec.id);
        if (existingIdx !== -1) {
          state.stickers.splice(existingIdx, 1);
          btn.classList.remove("active");
          state.selectedStickerId = state.stickers[0]?.id || null;
          renderCameraStickers();
          updateStickerControls();
          return;
        }
        const item = {
          id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          specId: spec.id,
          svgUrl: spec.svgUrl || null,
          emoji: spec.icon || "✨",
          anchor: spec.anchor,
          xPct: 50,
          yPct: spec.anchor === "crown" ? 22 : spec.anchor === "forehead" ? 28 : spec.anchor === "eyes" ? 41 : 38,
          size: 130,
          widthPx: 140,
          rot: 0,
          manual: false
        };
        state.stickers.push(item);
        state.selectedStickerId = item.id;
        btn.classList.add("active");
        renderCameraStickers();
        updateStickerControls();
        if (state.faceFollowEnabled && state.stream) initAndStartFaceTracking();
      });
    });
  }

  function renderCameraStickers() {
    const layer = $("cam-sticker-layer");
    if (!layer) return;
    // Reuse DOM nodes smoothly during live 30fps tracking to prevent flicker!
    const activeIds = new Set(state.stickers.map((s) => s.id));
    Array.from(layer.children).forEach((el) => {
      if (!activeIds.has(el.dataset.stkId)) el.remove();
    });

    state.stickers.forEach((stk) => {
      let node = layer.querySelector(`[data-stk-id="${stk.id}"]`);
      if (!node) {
        node = document.createElement("div");
        node.dataset.stkId = stk.id;
        if (stk.svgUrl) {
          const img = document.createElement("img");
          img.src = stk.svgUrl;
          img.alt = stk.specId || "";
          img.draggable = false;
          img.style.width = "100%";
          img.style.height = "auto";
          img.style.display = "block";
          img.style.pointerEvents = "none";
          node.appendChild(img);
        } else {
          node.textContent = stk.emoji;
        }
        let dragging = false;
        node.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          dragging = true;
          stk.manual = true;
          state.selectedStickerId = stk.id;
          layer.querySelectorAll(".cs-sticker-node").forEach((n) => n.classList.remove("selected"));
          node.classList.add("selected");
          updateStickerControls();
          node.setPointerCapture(e.pointerId);
        });
        node.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          const rect = layer.getBoundingClientRect();
          stk.xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
          stk.yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
          node.style.left = `${stk.xPct}%`;
          node.style.top = `${stk.yPct}%`;
        });
        node.addEventListener("pointerup", () => { dragging = false; });
        layer.appendChild(node);
      }
      node.className = "cs-sticker-node" + (stk.id === state.selectedStickerId && !state.faceRafId ? " selected" : "");
      node.style.left = `${stk.xPct}%`;
      node.style.top = `${stk.yPct}%`;
      if (stk.svgUrl) {
        node.style.width = `${Math.max(48, Math.round(stk.widthPx || stk.size || 130))}px`;
        node.style.fontSize = "";
      } else {
        node.style.width = "";
        node.style.fontSize = `${stk.size}px`;
      }
      node.style.transform = `translate(-50%, -50%) rotate(${stk.rot}deg)`;
    });
  }

  function updateStickerControls() {
    const row = $("cam-sticker-controls");
    const sizeInp = $("cam-sticker-size");
    const rotInp = $("cam-sticker-rotate");
    const sel = state.stickers.find((s) => s.id === state.selectedStickerId);
    if (!row) return;
    row.style.display = state.stickers.length > 0 ? "flex" : "none";
    if (sel && sizeInp && rotInp) {
      sizeInp.value = sel.size;
      rotInp.value = sel.rot;
    }
  }

  function syncHeaderOptsFromUI() {
    state.headerOpts.enabled = Boolean($("cam-hdr-enable")?.checked);
    state.headerOpts.showDate = Boolean($("cam-hdr-date")?.checked);
    state.headerOpts.showTime = Boolean($("cam-hdr-time")?.checked);
    state.headerOpts.showLocation = Boolean($("cam-hdr-loc-show")?.checked);
    state.headerOpts.position = $("cam-hdr-pos")?.value || "bottom";
    state.headerOpts.style = $("cam-hdr-style")?.value || "glass-wine";
    state.headerOpts.dateFormat = $("cam-hdr-date-fmt")?.value || "DD MMMM YYYY";
    state.headerOpts.timeFormat = $("cam-hdr-time-fmt")?.value || "12h";
    const manualLoc = ($("cam-location-input")?.value || "").trim();
    if (manualLoc) {
      state.headerOpts.locationLabel = manualLoc;
      if (state.headerOpts.locationSource === "none") state.headerOpts.locationSource = "manual";
    }
    updateLiveHeaderPreview();
  }

  function updateLiveHeaderPreview() {
    const el = $("cam-live-header");
    if (!el) return;
    // Hide floating header overlay when live camera isn't active (fallback screen visible)
    if (!state.headerOpts.enabled || !state.stream) {
      el.style.display = "none";
      return;
    }
    const now = new Date();
    const lines = global.StudioHeader.buildHeaderLines(
      {
        capturedAt: now.toISOString(),
        displayDateText: global.StudioHeader.formatDateDisplay(now, state.headerOpts.dateFormat),
        displayTimeText: global.StudioHeader.formatTimeDisplay(now, state.headerOpts.timeFormat),
        locationLabel: state.headerOpts.locationLabel || "Location not shared"
      },
      state.headerOpts
    );
    if (lines.length === 0) {
      el.style.display = "none";
      return;
    }
    el.className = `cs-cam-live-hdr pos-${state.headerOpts.position} style-${state.headerOpts.style}`;
    el.innerHTML = lines.map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return `<div>${esc(line)}</div>`;
      return `<div><strong style="color:#f3d17a;">${esc(line.slice(0, idx + 1))}</strong> ${esc(line.slice(idx + 1).trim())}</div>`;
    }).join("");
    el.style.display = "block";
  }

  function updateCameraFallback(show, message) {
    const fb = $("cam-fallback-box");
    const msg = $("cam-fallback-msg");
    const video = $("cam-video");
    if (msg && message) msg.textContent = message;
    if (fb) fb.style.display = show ? "flex" : "none";
    if (video) video.style.display = show ? "none" : "block";
  }

  function getResolutionConstraints() {
    if (state.resolution === "1080p") return { width: { ideal: 1920 }, height: { ideal: 1080 } };
    if (state.resolution === "480p") return { width: { ideal: 854 }, height: { ideal: 480 } };
    return { width: { ideal: 1280 }, height: { ideal: 720 } };
  }

  async function startCamera() {
    const video = $("cam-video");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      updateCameraFallback(true, "Camera API is unavailable on this browser or non-HTTPS connection. You can still upload a photo below.");
      showToast("Camera not available — use Upload Photo.");
      return;
    }
    stopCamera();
    try {
      const res = getResolutionConstraints();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: state.facingMode, ...res }
      });
      state.stream = stream;
      state.videoTrack = stream.getVideoTracks()[0] || null;
      if (video) {
        video.srcObject = stream;
        video.style.transform = state.facingMode === "user" ? "scaleX(-1)" : "none";
        await video.play();
      }
      updateCameraFallback(false);
      applyCameraFilterVisual();
      setupCameraCapabilities();
      updateLiveHeaderPreview();

      // Paint live video thumbnails smoothly every 1.4s while viewfinder is active
      setTimeout(updateLiveFilterThumbnails, 350);
      if (state.thumbTimerId) clearInterval(state.thumbTimerId);
      state.thumbTimerId = setInterval(() => {
        if (state.open && state.activeView === "camera" && state.stream) {
          updateLiveFilterThumbnails();
        }
      }, 1400);

      const effectsOpen = $("cam-effects-sheet")?.classList.contains("open");
      if (state.faceFollowEnabled && (effectsOpen || state.stickers.length > 0)) {
        initAndStartFaceTracking();
      }
    } catch (err) {
      const denied = err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      const text = denied
        ? "Camera permission denied. Allow camera access in browser settings or upload a photo from your device."
        : "Could not access camera device. Make sure no other app is using it, or upload a photo instead.";
      updateCameraFallback(true, text);
    }
  }

  function stopCamera() {
    if (state.thumbTimerId) {
      clearInterval(state.thumbTimerId);
      state.thumbTimerId = null;
    }
    if (state.faceRafId) {
      cancelAnimationFrame(state.faceRafId);
      state.faceRafId = null;
    }
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
      state.videoTrack = null;
    }
    state.torchOn = false;
    const video = $("cam-video");
    if (video) video.srcObject = null;
    const flashBtn = $("cam-flash-btn");
    if (flashBtn) {
      flashBtn.classList.remove("active");
      flashBtn.disabled = true;
    }
  }

  function setupCameraCapabilities() {
    const flashBtn = $("cam-flash-btn");
    const zoomWrap = $("cam-zoom-wrap");
    const zoomRange = $("cam-zoom-range");
    if (!state.videoTrack || typeof state.videoTrack.getCapabilities !== "function") return;
    try {
      const caps = state.videoTrack.getCapabilities();
      if (flashBtn) flashBtn.disabled = !caps.torch;
      if (zoomWrap && zoomRange && caps.zoom) {
        zoomWrap.style.display = "flex";
        zoomRange.min = caps.zoom.min || 1;
        zoomRange.max = caps.zoom.max || 3;
        zoomRange.step = caps.zoom.step || 0.1;
        zoomRange.value = caps.zoom.min || 1;
      } else if (zoomWrap) {
        zoomWrap.style.display = "none";
      }
    } catch {}
  }

  function startFaceTrackingLoop() {
    if (!global.StudioFaceTracking || !state.stream || !state.faceFollowEnabled) return;
    const video = $("cam-video");
    const layer = $("cam-sticker-layer");
    const statusEl = $("cam-face-status");
    const tick = (ts) => {
      if (!state.stream || !state.faceFollowEnabled) {
        state.faceRafId = null;
        return;
      }
      // Pause CPU/GPU work when Effects sheet is closed AND no accessory is active
      const effectsOpen = $("cam-effects-sheet")?.classList.contains("open");
      if (!effectsOpen && state.stickers.length === 0) {
        state.faceRafId = null;
        return;
      }
      if (video && video.readyState >= 2 && layer) {
        const faces = global.StudioFaceTracking.detectVideoFrame(video, ts);
        state.faceLastFaces = faces;
        const rect = layer.getBoundingClientRect();
        const stgW = Math.max(1, rect.width);
        const stgH = Math.max(1, rect.height);
        const vw = video.videoWidth || 1;
        const vh = video.videoHeight || 1;
        const mirror = state.facingMode === "user";

        if (faces && faces.length > 0) {
          if (statusEl) {
            const st = global.StudioFaceTracking.getStatus();
            statusEl.textContent = `Face tracking active (${faces.length} face${faces.length > 1 ? "s" : ""} · ${st.delegate || "live"})`;
          }
          const lm = faces[0];
          state.stickers.forEach((stk) => {
            if (stk.manual) return;
            const spec = global.StudioFaceTracking.getAccessorySpec(stk.specId);
            if (!spec) return;
            const pose = global.StudioFaceTracking.computeAccessoryPose(lm, spec, vw, vh, stgW, stgH, mirror, true);
            if (pose) {
              stk.xPct = pose.xPct;
              stk.yPct = pose.yPct;
              stk.widthPx = pose.widthPx;
              stk.size = Math.round(pose.widthPx);
              stk.rot = pose.rotDeg;
            }
          });
          renderCameraStickers();
        } else if (statusEl) {
          statusEl.textContent = "Face tracking ready — no face detected yet. Look into camera.";
        }
      }
      state.faceRafId = requestAnimationFrame(tick);
    };
    if (state.faceRafId) cancelAnimationFrame(state.faceRafId);
    state.faceRafId = requestAnimationFrame(tick);
  }

  async function renderCapturedFrame(sourceEl, sourceWidth, sourceHeight, mirror = false) {
    const now = new Date();
    const filter = getFilterById(state.activeFilterId);
    const maxEdge = 1600;
    const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
    const w = Math.max(1, Math.round(sourceWidth * scale));
    const h = Math.max(1, Math.round(sourceHeight * scale));

    // 1. Preserve original UNFILTERED copy separately
    const origCanvas = document.createElement("canvas");
    origCanvas.width = w;
    origCanvas.height = h;
    const octx = origCanvas.getContext("2d");
    octx.save();
    if (mirror) { octx.translate(w, 0); octx.scale(-1, 1); }
    octx.drawImage(sourceEl, 0, 0, w, h);
    octx.restore();
    state.lastCapturedOriginalDataUrl = origCanvas.toDataURL("image/jpeg", 0.9);

    // 2. Render filtered + sticker + metadata header image
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.save();
    ctx.filter = filter.css;
    if (mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(sourceEl, 0, 0, w, h);
    ctx.restore();

    // Distinct filter tint/vignette/grain pass
    applyFilterOverlayToCanvas(ctx, w, h, filter);

    // Draw positioned effect stickers / vector AR accessories
    const trackedLm = (state.faceFollowEnabled && state.faceLastFaces && state.faceLastFaces.length > 0) ? state.faceLastFaces[0] : null;
    for (const stk of state.stickers) {
      if (stk.svgUrl && global.StudioFaceTracking) {
        const spec = global.StudioFaceTracking.getAccessorySpec(stk.specId);
        if (trackedLm && spec && !stk.manual) {
          const pose = global.StudioFaceTracking.computeAccessoryPose(trackedLm, spec, sourceWidth, sourceHeight, w, h, mirror, false);
          if (pose) {
            global.StudioFaceTracking.drawAccessoryOnCanvas(ctx, spec, pose);
            continue;
          }
        }
        const img = new Image();
        img.src = stk.svgUrl;
        await new Promise((res) => { if (img.complete) res(); else { img.onload = res; img.onerror = res; } });
        if (img.naturalWidth) {
          const drawW = Math.max(60, (stk.widthPx || stk.size || 130) * (w / 390));
          const drawH = drawW * (img.naturalHeight / img.naturalWidth);
          ctx.save();
          ctx.translate((stk.xPct / 100) * w, (stk.yPct / 100) * h);
          ctx.rotate((stk.rot * Math.PI) / 180);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
          continue;
        }
      }
      const px = (stk.xPct / 100) * w;
      const py = (stk.yPct / 100) * h;
      const fontSize = Math.round(stk.size * (w / 390) * 0.72);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((stk.rot * Math.PI) / 180);
      ctx.font = `${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(stk.emoji, 0, 0);
      ctx.restore();
    }

    const meta = {
      capturedAt: now.toISOString(),
      displayDateText: global.StudioHeader.formatDateDisplay(now, state.headerOpts.dateFormat),
      displayTimeText: global.StudioHeader.formatTimeDisplay(now, state.headerOpts.timeFormat),
      locationLabel: state.headerOpts.locationLabel || "Location not shared",
      locationSource: state.headerOpts.locationSource || "none",
      hasHeader: state.headerOpts.enabled,
      filterUsed: filter.name,
      width: w,
      height: h
    };

    if (state.headerOpts.enabled) {
      global.StudioHeader.renderPhotoHeaderOnCanvas(ctx, w, h, meta, state.headerOpts);
    }

    state.lastCapturedMeta = meta;
    state.lastCapturedDataUrl = canvas.toDataURL("image/jpeg", 0.92);

    const img = $("cam-captured-img");
    if (img) img.src = state.lastCapturedDataUrl;
    $("cam-review-overlay")?.classList.add("open");
    closeAllCameraSheets();
  }

  function triggerCameraCapture() {
    if (state.countdownActive) return;
    const video = $("cam-video");
    if (!state.stream || !video || video.readyState < 2) {
      showToast("Start the camera first, or tap Gallery Upload.");
      return;
    }
    syncHeaderOptsFromUI();
    const wait = state.timerSec || 0;
    if (wait <= 0) {
      renderCapturedFrame(video, video.videoWidth, video.videoHeight, state.facingMode === "user");
      return;
    }
    state.countdownActive = true;
    const badge = $("cam-countdown");
    let left = wait;
    if (badge) { badge.style.display = "flex"; badge.textContent = String(left); }
    const iv = setInterval(() => {
      left--;
      if (left > 0) {
        if (badge) badge.textContent = String(left);
      } else {
        clearInterval(iv);
        state.countdownActive = false;
        if (badge) badge.style.display = "none";
        renderCapturedFrame(video, video.videoWidth, video.videoHeight, state.facingMode === "user");
      }
    }, 1000);
  }

  async function saveCapturedPhoto(saveBothOriginal = true) {
    if (!state.lastCapturedDataUrl || !state.lastCapturedMeta) return;
    try {
      let originalId = null;
      const filterName = state.lastCapturedMeta.filterUsed || "Natural Glow";
      if (saveBothOriginal && state.lastCapturedOriginalDataUrl && filterName !== "Natural Glow") {
        const origRec = await global.StudioStorage.savePhoto({
          name: `Original ${state.lastCapturedMeta.displayDateText}`,
          type: "original",
          dataUrl: state.lastCapturedOriginalDataUrl,
          mimeType: "image/jpeg",
          width: state.lastCapturedMeta.width,
          height: state.lastCapturedMeta.height,
          capturedAt: state.lastCapturedMeta.capturedAt,
          displayDateText: state.lastCapturedMeta.displayDateText,
          displayTimeText: state.lastCapturedMeta.displayTimeText,
          locationLabel: state.lastCapturedMeta.locationLabel,
          locationSource: state.lastCapturedMeta.locationSource,
          hasHeader: false,
          filterUsed: "Natural Glow"
        });
        originalId = origRec.id;
      }

      await global.StudioStorage.savePhoto({
        name: `Shot (${filterName}) ${state.lastCapturedMeta.displayDateText}`,
        type: originalId ? "edited" : "original",
        originalPhotoId: originalId,
        dataUrl: state.lastCapturedDataUrl,
        mimeType: "image/jpeg",
        width: state.lastCapturedMeta.width,
        height: state.lastCapturedMeta.height,
        capturedAt: state.lastCapturedMeta.capturedAt,
        displayDateText: state.lastCapturedMeta.displayDateText,
        displayTimeText: state.lastCapturedMeta.displayTimeText,
        locationLabel: state.lastCapturedMeta.locationLabel,
        locationSource: state.lastCapturedMeta.locationSource,
        hasHeader: state.lastCapturedMeta.hasHeader,
        filterUsed: filterName
      });

      showToast(originalId ? "Saved filtered shot & preserved original separately!" : "Saved to Memories Gallery!");
      await refreshGallery();
    } catch (err) {
      showToast(err.message || "Could not save photo.");
    }
  }

  function bindCameraEvents() {
    $("cam-close-btn")?.addEventListener("click", closeStudio);
    $("cam-start-btn")?.addEventListener("click", startCamera);
    $("cam-capture-btn")?.addEventListener("click", triggerCameraCapture);

    $("cam-switch-btn")?.addEventListener("click", () => {
      state.facingMode = state.facingMode === "user" ? "environment" : "user";
      startCamera();
    });

    $("cam-flash-btn")?.addEventListener("click", async () => {
      if (!state.videoTrack) return;
      state.torchOn = !state.torchOn;
      try {
        await state.videoTrack.applyConstraints({ advanced: [{ torch: state.torchOn }] });
        $("cam-flash-btn")?.classList.toggle("active", state.torchOn);
      } catch {
        showToast("Flash is not supported by this camera.");
      }
    });

    $("cam-timer-btn")?.addEventListener("click", () => {
      const cycle = [0, 3, 10];
      const next = cycle[(cycle.indexOf(state.timerSec) + 1) % cycle.length];
      state.timerSec = next;
      const btn = $("cam-timer-btn");
      if (btn) btn.textContent = next === 0 ? "Off" : `${next}s`;
    });

    $("cam-res-select")?.addEventListener("change", (e) => {
      state.resolution = e.target.value;
      if (state.stream) startCamera();
    });

    $("cam-zoom-range")?.addEventListener("input", async (e) => {
      if (!state.videoTrack) return;
      const z = Number(e.target.value) || 1;
      try { await state.videoTrack.applyConstraints({ advanced: [{ zoom: z }] }); } catch {}
    });

    $("cam-reset-filter-btn")?.addEventListener("click", () => selectCameraFilter("natural-glow", true));

    // Floating sheets
    $("cam-effects-open-btn")?.addEventListener("click", () => {
      $("cam-header-sheet")?.classList.remove("open");
      const openNow = $("cam-effects-sheet")?.classList.toggle("open");
      if (openNow && state.faceFollowEnabled && state.stream) initAndStartFaceTracking();
    });
    $("cam-header-open-btn")?.addEventListener("click", () => {
      $("cam-effects-sheet")?.classList.remove("open");
      $("cam-header-sheet")?.classList.toggle("open");
    });
    $("cam-effects-close-btn")?.addEventListener("click", () => $("cam-effects-sheet")?.classList.remove("open"));
    $("cam-header-close-btn")?.addEventListener("click", () => $("cam-header-sheet")?.classList.remove("open"));

    $("cam-face-follow-chk")?.addEventListener("change", (e) => {
      state.faceFollowEnabled = Boolean(e.target.checked);
      if (state.faceFollowEnabled && state.stream) {
        state.stickers.forEach((s) => { s.manual = false; });
        initAndStartFaceTracking();
      } else if (state.faceRafId) {
        cancelAnimationFrame(state.faceRafId);
        state.faceRafId = null;
        if ($("cam-face-status")) $("cam-face-status").textContent = "Manual accessory mode active — drag, resize & rotate overlays.";
      }
    });

    $("cam-sticker-size")?.addEventListener("input", (e) => {
      const sel = state.stickers.find((s) => s.id === state.selectedStickerId);
      if (sel) { sel.manual = true; sel.size = Number(e.target.value); sel.widthPx = Number(e.target.value) * 1.4; renderCameraStickers(); }
    });
    $("cam-sticker-rotate")?.addEventListener("input", (e) => {
      const sel = state.stickers.find((s) => s.id === state.selectedStickerId);
      if (sel) { sel.manual = true; sel.rot = Number(e.target.value); renderCameraStickers(); }
    });
    $("cam-sticker-clear")?.addEventListener("click", () => {
      state.stickers = [];
      state.selectedStickerId = null;
      document.querySelectorAll("#cam-effects-grid .cs-effect-tile").forEach((b) => b.classList.remove("active"));
      renderCameraStickers();
      updateStickerControls();
    });

    ["cam-hdr-enable", "cam-hdr-date", "cam-hdr-time", "cam-hdr-loc-show", "cam-hdr-pos", "cam-hdr-style", "cam-hdr-date-fmt", "cam-hdr-time-fmt", "cam-location-input"].forEach((id) => {
      $(id)?.addEventListener("change", syncHeaderOptsFromUI);
      $(id)?.addEventListener("input", syncHeaderOptsFromUI);
    });

    $("cam-get-location-btn")?.addEventListener("click", async () => {
      const st = $("cam-loc-status");
      if (st) st.textContent = "Requesting location permission…";
      const loc = await global.StudioHeader.requestUserLocation();
      state.headerOpts.locationLabel = loc.label;
      state.headerOpts.locationSource = loc.source;
      const inp = $("cam-location-input");
      if (inp) inp.value = loc.label;
      if (st) st.textContent = loc.source === "denied"
        ? "Location permission denied. Displaying: Location not shared"
        : `Location status: ${loc.label}`;
      updateLiveHeaderPreview();
    });

    $("cam-file-fallback")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const img = await loadImageFromSrc(dataUrl);
        syncHeaderOptsFromUI();
        await renderCapturedFrame(img, img.naturalWidth, img.naturalHeight, false);
      } catch {
        showToast("Could not load selected image.");
      } finally {
        e.target.value = "";
      }
    });

    // Review bar actions
    $("cam-retake-btn")?.addEventListener("click", () => {
      $("cam-review-overlay")?.classList.remove("open");
    });
    $("cam-save-btn")?.addEventListener("click", () => saveCapturedPhoto(true));
    $("cam-edit-btn")?.addEventListener("click", async () => {
      if (!state.lastCapturedDataUrl) return;
      const src = state.lastCapturedOriginalDataUrl || state.lastCapturedDataUrl;
      $("cam-review-overlay")?.classList.remove("open");
      await loadImageIntoEditor(src, {
        id: null,
        name: "Camera Capture",
        capturedAt: state.lastCapturedMeta?.capturedAt || new Date().toISOString(),
        locationLabel: state.headerOpts.locationLabel || "Location not shared"
      });
      switchStudioView("editor");
    });
    $("cam-download-btn")?.addEventListener("click", () => {
      if (state.lastCapturedDataUrl) downloadDataUrl(state.lastCapturedDataUrl, `life-shot-${Date.now()}.jpg`);
    });
  }

  // -----------------------------------------------------------------------
  // 6. COLLAGE MAKER (CLEAN SOURCE PICKER + SEPARATE COLLAGE WORKSPACE)
  // -----------------------------------------------------------------------
  function setCollageStep(step) {
    state.collageStep = step;
    $("col-picker-screen")?.classList.toggle("active", step === "picker");
    $("col-workspace")?.classList.toggle("active", step === "workspace");
    if ($("col-picker-screen")) $("col-picker-screen").style.display = step === "picker" ? "flex" : "none";
    if ($("col-workspace")) $("col-workspace").classList.toggle("active", step === "workspace");
    if (step === "picker") renderCollageSelectedTray();
    else renderCollageWorkspace();
  }

  function getCollageTemplatesList() {
    return (global.CollageTemplates && Array.isArray(global.CollageTemplates.ROMANTIC_TEMPLATES))
      ? global.CollageTemplates.ROMANTIC_TEMPLATES
      : COLLAGE_LAYOUTS;
  }

  function buildCollageControls() {
    const layoutGrid = $("col-layout-chips");
    const tpls = getCollageTemplatesList();
    if (layoutGrid) {
      layoutGrid.innerHTML = tpls.map((l) => `
        <button type="button" class="cs-chip ${l.id === state.collageLayoutId ? "active" : ""}" data-layout-id="${esc(l.id)}">${esc(l.label)}</button>
      `).join("");
      layoutGrid.querySelectorAll(".cs-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.collageLayoutId = btn.dataset.layoutId;
          layoutGrid.querySelectorAll(".cs-chip").forEach((b) => b.classList.toggle("active", b === btn));
          if (state.collageLayoutId === "our-beautiful-moments" || state.collageLayoutId === "love-scrapbook") {
            seedFreestylePositions();
          }
          renderCollageCanvas();
        });
      });
    }

    const gradSel = $("col-gradient-select");
    if (gradSel) {
      gradSel.innerHTML = COLLAGE_GRADIENTS.map((g) => `<option value="${esc(g.id)}">${esc(g.label)}</option>`).join("");
      gradSel.value = state.collageGradient;
    }
  }

  function seedFreestylePositions() {
    state.collageItems.forEach((it, idx) => {
      if (typeof it.fx !== "number") {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        it.fx = 0.06 + col * 0.3;
        it.fy = 0.08 + row * 0.28;
        it.fw = 0.34;
        it.fh = 0.34;
        it.rot = (idx % 2 === 0 ? -1 : 1) * (3 + (idx % 3) * 2);
      }
    });
  }

  function renderCollageSelectedTray() {
    const tray = $("col-selected-tray");
    const strip = $("col-picker-strip");
    const count = $("col-picker-count");
    const openBtn = $("col-open-editor-btn");
    if (!tray || !strip) return;
    tray.classList.toggle("open", state.collageItems.length > 0);
    if (count) count.textContent = `${state.collageItems.length} / 9 photos selected`;
    if (openBtn) openBtn.disabled = state.collageItems.length < 2;

    strip.innerHTML = state.collageItems.map((it, idx) => `
      <div class="cs-strip-item ${idx === state.collageSelectedIdx ? "selected" : ""}">
        <img src="${esc(it.src)}" alt="${esc(it.name)}" data-col-idx="${idx}">
        <div class="cs-strip-ctrls">
          <button type="button" data-col-move="${idx}" data-dir="-1" aria-label="Move left">◀</button>
          <button type="button" data-col-move="${idx}" data-dir="1" aria-label="Move right">▶</button>
          <button type="button" data-col-del="${idx}" aria-label="Remove">×</button>
        </div>
      </div>`).join("");

    strip.querySelectorAll("img[data-col-idx]").forEach((img) => {
      img.addEventListener("click", () => {
        state.collageSelectedIdx = Number(img.dataset.colIdx);
        renderCollageSelectedTray();
      });
    });
    strip.querySelectorAll("[data-col-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.colMove);
        const dir = Number(btn.dataset.dir);
        const j = i + dir;
        if (j < 0 || j >= state.collageItems.length) return;
        const tmp = state.collageItems[i];
        state.collageItems[i] = state.collageItems[j];
        state.collageItems[j] = tmp;
        state.collageSelectedIdx = j;
        renderCollageSelectedTray();
        if (state.collageStep === "workspace") renderCollageCanvas();
      });
    });
    strip.querySelectorAll("[data-col-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.colDel);
        state.collageItems.splice(i, 1);
        state.collageSelectedIdx = Math.max(0, Math.min(state.collageSelectedIdx, state.collageItems.length - 1));
        renderCollageSelectedTray();
        if (state.collageStep === "workspace") {
          if (state.collageItems.length === 0) setCollageStep("picker");
          else renderCollageWorkspace();
        }
      });
    });
  }

  function renderCollageWorkspace() {
    renderCollageSelectedTray();
    renderCollagePhotosStripInWorkspace();
    syncCollageCellSliders();
    renderCollageCanvas();
  }

  function renderCollagePhotosStripInWorkspace() {
    const strip = $("col-ws-strip");
    if (!strip) return;
    strip.innerHTML = state.collageItems.map((it, idx) => `
      <div class="cs-strip-item ${idx === state.collageSelectedIdx ? "selected" : ""}">
        <img src="${esc(it.src)}" alt="${esc(it.name)}" data-ws-idx="${idx}">
        <div class="cs-strip-ctrls">
          <button type="button" data-ws-move="${idx}" data-dir="-1" aria-label="Move left">◀</button>
          <button type="button" data-ws-move="${idx}" data-dir="1" aria-label="Move right">▶</button>
          <button type="button" data-ws-del="${idx}" aria-label="Remove">×</button>
        </div>
      </div>`).join("");
    strip.querySelectorAll("img[data-ws-idx]").forEach((img) => {
      img.addEventListener("click", () => {
        state.collageSelectedIdx = Number(img.dataset.wsIdx);
        renderCollagePhotosStripInWorkspace();
        syncCollageCellSliders();
        renderCollageCanvas();
      });
    });
    strip.querySelectorAll("[data-ws-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.wsMove);
        const j = i + Number(btn.dataset.dir);
        if (j < 0 || j >= state.collageItems.length) return;
        const tmp = state.collageItems[i];
        state.collageItems[i] = state.collageItems[j];
        state.collageItems[j] = tmp;
        state.collageSelectedIdx = j;
        renderCollageWorkspace();
      });
    });
    strip.querySelectorAll("[data-ws-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.wsDel);
        state.collageItems.splice(i, 1);
        state.collageSelectedIdx = Math.max(0, Math.min(state.collageSelectedIdx, state.collageItems.length - 1));
        if (state.collageItems.length === 0) setCollageStep("picker");
        else renderCollageWorkspace();
      });
    });
  }

  function syncCollageCellSliders() {
    const it = state.collageItems[state.collageSelectedIdx];
    if (!it) return;
    if ($("col-cell-zoom")) $("col-cell-zoom").value = it.zoom || 1;
    if ($("col-cell-rot")) $("col-cell-rot").value = it.rot || 0;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, x, y, w, h, zoom = 1, panX = 0, panY = 0) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const cellAspect = w / h;
    const imgAspect = iw / ih;
    let sw = iw, sh = ih;
    if (imgAspect > cellAspect) {
      sw = ih * cellAspect;
    } else {
      sh = iw / cellAspect;
    }
    sw = sw / Math.max(1, zoom);
    sh = sh / Math.max(1, zoom);
    const maxShiftX = (iw - sw) / 2;
    const maxShiftY = (ih - sh) / 2;
    const sx = Math.max(0, Math.min(iw - sw, maxShiftX + panX * maxShiftX));
    const sy = Math.max(0, Math.min(ih - sh, maxShiftY + panY * maxShiftY));
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function getCollageCellRects(W, H) {
    const layout = COLLAGE_LAYOUTS.find((l) => l.id === state.collageLayoutId) || COLLAGE_LAYOUTS[4];
    const border = state.collageBorder;
    const gap = state.collageSpacing;
    const innerX = border;
    const innerY = border;
    const innerW = W - border * 2;
    const innerH = H - border * 2;

    if (layout.id === "freestyle") {
      return state.collageItems.map((it) => ({
        x: innerX + (it.fx ?? 0.1) * innerW,
        y: innerY + (it.fy ?? 0.1) * innerH,
        w: (it.fw ?? 0.36) * innerW,
        h: (it.fh ?? 0.36) * innerH,
        rot: it.rot || 0
      }));
    }

    return layout.cells.slice(0, state.collageItems.length).map((c) => ({
      x: innerX + c[0] * innerW + gap / 2,
      y: innerY + c[1] * innerH + gap / 2,
      w: Math.max(20, c[2] * innerW - gap),
      h: Math.max(20, c[3] * innerH - gap),
      rot: 0
    }));
  }

  function renderCollageCanvas() {
    const canvas = $("collage-canvas");
    if (!canvas) return;
    if (global.CollageTemplates && typeof global.CollageTemplates.renderRomanticCollage === "function") {
      const gradSpec = COLLAGE_GRADIENTS.find((g) => g.id === state.collageGradient);
      const now = new Date();
      state.collageHitboxes = global.CollageTemplates.renderRomanticCollage(canvas, state.collageItems, {
        templateId: state.collageLayoutId,
        spacing: state.collageSpacing,
        border: state.collageBorder,
        radius: state.collageRadius,
        bgColor: state.collageBgColor,
        gradientColors: gradSpec && gradSpec.colors ? gradSpec.colors : null,
        bgImg: state.collageBgImg,
        title: state.collageTitle,
        message: state.collageMessage,
        textColor: state.collageTextColor,
        decor: state.collageDecor,
        showDate: state.collageHeaderEnabled,
        dateStr: global.StudioHeader.formatDateDisplay(now, state.headerOpts.dateFormat),
        timeStr: global.StudioHeader.formatTimeDisplay(now, state.headerOpts.timeFormat),
        selectedIdx: state.collageSelectedIdx
      }) || [];
      return;
    }
  }

  function autoPickBestCollageLayout() {
    const n = state.collageItems.length;
    if (n <= 2) state.collageLayoutId = "two-hearts";
    else if (n <= 4) state.collageLayoutId = "romantic-polaroid";
    else state.collageLayoutId = "heart-shape";
    document.querySelectorAll("#col-layout-chips .cs-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.layoutId === state.collageLayoutId);
    });
  }

  async function addFilesToCollage(files) {
    const list = Array.from(files || []).filter((f) => /image\/(jpe?g|png|webp)/i.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name));
    if (list.length === 0) {
      showToast("Please select JPG, JPEG, PNG, or WEBP images.");
      return;
    }
    const remaining = Math.max(0, 9 - state.collageItems.length);
    for (const file of list.slice(0, remaining)) {
      try {
        const src = await readFileAsDataUrl(file);
        const img = await loadImageFromSrc(src);
        state.collageItems.push({
          id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name || "Photo",
          src,
          img,
          capturedAt: file.lastModified ? new Date(file.lastModified).toISOString() : null,
          zoom: 1,
          panX: 0,
          panY: 0,
          rot: 0
        });
      } catch {}
    }
    autoPickBestCollageLayout();
    renderCollageSelectedTray();
    if (state.collageStep === "workspace") renderCollageWorkspace();
    showToast(`${state.collageItems.length} photo(s) ready for collage.`);
  }

  async function saveCollageToMemories(mime = "image/jpeg") {
    const canvas = $("collage-canvas");
    if (!canvas || state.collageItems.length < 2) {
      showToast("Add at least 2 photos to create a collage.");
      return null;
    }
    renderCollageCanvas();
    // Redraw cleanly without gold selection outline for export
    const prevSel = state.collageSelectedIdx;
    state.collageSelectedIdx = -1;
    renderCollageCanvas();
    const dataUrl = canvas.toDataURL(mime, 0.92);
    state.collageSelectedIdx = prevSel;
    renderCollageCanvas();

    const now = new Date();
    const rec = await global.StudioStorage.savePhoto({
      name: `Collage (${state.collageItems.length} photos)`,
      type: "collage",
      dataUrl,
      mimeType: mime,
      width: canvas.width,
      height: canvas.height,
      capturedAt: now.toISOString(),
      displayDateText: global.StudioHeader.formatDateDisplay(now, state.headerOpts.dateFormat),
      displayTimeText: global.StudioHeader.formatTimeDisplay(now, state.headerOpts.timeFormat),
      locationLabel: state.collageHeaderEnabled ? (state.collageHeaderLoc || "Location not shared") : "Location not shared",
      hasHeader: state.collageHeaderEnabled,
      filterUsed: state.collageLayoutId
    });
    await refreshGallery();
    return rec;
  }

  function bindCollageEvents() {
    $("col-phone-files")?.addEventListener("change", async (e) => {
      await addFilesToCollage(e.target.files);
      e.target.value = "";
    });
    $("col-ws-add-files")?.addEventListener("change", async (e) => {
      await addFilesToCollage(e.target.files);
      e.target.value = "";
    });
    $("col-open-memories-btn")?.addEventListener("click", () => openMemoriesPicker("collage"));
    $("col-ws-memories-btn")?.addEventListener("click", () => openMemoriesPicker("collage"));
    $("col-open-editor-btn")?.addEventListener("click", () => {
      if (state.collageItems.length < 2) {
        showToast("Select at least 2 photos for a collage.");
        return;
      }
      setCollageStep("workspace");
    });
    $("col-back-picker-btn")?.addEventListener("click", () => setCollageStep("picker"));
    $("col-clear-btn")?.addEventListener("click", () => {
      state.collageItems = [];
      state.collageSelectedIdx = 0;
      setCollageStep("picker");
    });

    $("col-replace-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      const it = state.collageItems[state.collageSelectedIdx];
      if (!file || !it) return;
      try {
        const src = await readFileAsDataUrl(file);
        it.src = src;
        it.img = await loadImageFromSrc(src);
        it.name = file.name || it.name;
        renderCollageWorkspace();
      } catch {} finally { e.target.value = ""; }
    });

    // Collage bottom category tabs
    document.querySelectorAll("[data-col-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = tab.dataset.colTab;
        document.querySelectorAll("[data-col-tab]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll("[data-col-panel]").forEach((p) => p.classList.toggle("active", p.dataset.colPanel === name));
      });
    });

    $("col-spacing")?.addEventListener("input", (e) => { state.collageSpacing = Number(e.target.value); renderCollageCanvas(); });
    $("col-border")?.addEventListener("input", (e) => { state.collageBorder = Number(e.target.value); renderCollageCanvas(); });
    $("col-radius")?.addEventListener("input", (e) => { state.collageRadius = Number(e.target.value); renderCollageCanvas(); });
    $("col-bg-color")?.addEventListener("input", (e) => { state.collageBgColor = e.target.value; state.collageGradient = "none"; if ($("col-gradient-select")) $("col-gradient-select").value = "none"; renderCollageCanvas(); });
    $("col-gradient-select")?.addEventListener("change", (e) => { state.collageGradient = e.target.value; renderCollageCanvas(); });
    $("col-bg-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try { state.collageBgImg = await loadImageFromSrc(await readFileAsDataUrl(file)); renderCollageCanvas(); } catch {}
      e.target.value = "";
    });
    $("col-bg-clear")?.addEventListener("click", () => { state.collageBgImg = null; renderCollageCanvas(); });

    $("col-cell-zoom")?.addEventListener("input", (e) => {
      const it = state.collageItems[state.collageSelectedIdx];
      if (it) { it.zoom = Number(e.target.value); renderCollageCanvas(); }
    });
    $("col-cell-rot")?.addEventListener("input", (e) => {
      const it = state.collageItems[state.collageSelectedIdx];
      if (it) { it.rot = Number(e.target.value); renderCollageCanvas(); }
    });

    $("col-hdr-enable")?.addEventListener("change", (e) => { state.collageHeaderEnabled = e.target.checked; renderCollageCanvas(); });
    $("col-hdr-loc")?.addEventListener("input", (e) => { state.collageHeaderLoc = e.target.value.trim() || "Location not shared"; renderCollageCanvas(); });
    $("col-title-input")?.addEventListener("input", (e) => { state.collageTitle = e.target.value; renderCollageCanvas(); });
    $("col-message-input")?.addEventListener("input", (e) => { state.collageMessage = e.target.value; renderCollageCanvas(); });
    $("col-caption-preset")?.addEventListener("change", (e) => {
      state.collageTitle = e.target.value;
      if ($("col-title-input")) $("col-title-input").value = e.target.value;
      renderCollageCanvas();
    });
    $("col-text-color")?.addEventListener("input", (e) => { state.collageTextColor = e.target.value; renderCollageCanvas(); });
    $("col-decor-chk")?.addEventListener("change", (e) => { state.collageDecor = e.target.checked; renderCollageCanvas(); });

    // Direct drag pan / freestyle reposition on canvas using romantic template hitboxes
    const canvas = $("collage-canvas");
    if (canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const boxes = state.collageHitboxes || [];
        for (let i = boxes.length - 1; i >= 0; i--) {
          const r = boxes[i];
          if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
            state.collageSelectedIdx = r.idx;
            state.collageDrag = { idx: r.idx, startX: cx, startY: cy, it: state.collageItems[r.idx] };
            canvas.setPointerCapture(e.pointerId);
            syncCollageCellSliders();
            renderCollagePhotosStripInWorkspace();
            renderCollageCanvas();
            break;
          }
        }
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!state.collageDrag || !state.collageDrag.it) return;
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const dx = cx - state.collageDrag.startX;
        const dy = cy - state.collageDrag.startY;
        state.collageDrag.startX = cx;
        state.collageDrag.startY = cy;
        const it = state.collageDrag.it;
        if (state.collageLayoutId === "our-beautiful-moments") {
          it.fx = Math.max(-0.05, Math.min(0.75, (it.fx ?? 0.1) + dx / canvas.width));
          it.fy = Math.max(-0.05, Math.min(0.75, (it.fy ?? 0.1) + dy / canvas.height));
        } else {
          it.panX = Math.max(-1, Math.min(1, (it.panX || 0) - dx / 180));
          it.panY = Math.max(-1, Math.min(1, (it.panY || 0) - dy / 180));
        }
        renderCollageCanvas();
      });
      canvas.addEventListener("pointerup", () => { state.collageDrag = null; });
    }

    $("col-export-jpg")?.addEventListener("click", () => {
      const c = $("collage-canvas");
      if (!c || state.collageItems.length < 2) return;
      const prev = state.collageSelectedIdx; state.collageSelectedIdx = -1; renderCollageCanvas();
      downloadDataUrl(c.toDataURL("image/jpeg", 0.94), `life-collage-${Date.now()}.jpg`);
      state.collageSelectedIdx = prev; renderCollageCanvas();
    });
    $("col-export-png")?.addEventListener("click", () => {
      const c = $("collage-canvas");
      if (!c || state.collageItems.length < 2) return;
      const prev = state.collageSelectedIdx; state.collageSelectedIdx = -1; renderCollageCanvas();
      downloadDataUrl(c.toDataURL("image/png"), `life-collage-${Date.now()}.png`);
      state.collageSelectedIdx = prev; renderCollageCanvas();
    });
    $("col-save-gallery")?.addEventListener("click", async () => {
      const rec = await saveCollageToMemories("image/jpeg");
      if (rec) showToast("Collage saved to Memories Gallery!");
    });
    $("col-share-btn")?.addEventListener("click", async () => {
      const c = $("collage-canvas");
      if (!c || state.collageItems.length < 2) return;
      const prev = state.collageSelectedIdx; state.collageSelectedIdx = -1; renderCollageCanvas();
      await shareDataUrl(c.toDataURL("image/jpeg", 0.92), "LIFE App Collage", `life-collage-${Date.now()}.jpg`);
      state.collageSelectedIdx = prev; renderCollageCanvas();
    });
  }

  // -----------------------------------------------------------------------
  // 7. INDEPENDENT PHOTO EDITOR (7-CATEGORY TOOLBAR + PREVIEW EXPORT MODAL)
  // -----------------------------------------------------------------------
  function setEditorStep(step) {
    state.editorStep = step;
    if ($("ed-picker-screen")) $("ed-picker-screen").style.display = step === "picker" ? "flex" : "none";
    $("ed-workspace")?.classList.toggle("active", step === "workspace");
  }

  function pushEditorHistory() {
    if (!state.editorState) return;
    state.editorUndo.push(JSON.stringify(state.editorState));
    if (state.editorUndo.length > 25) state.editorUndo.shift();
    state.editorRedo = [];
    updateEditorHistoryBtns();
  }

  function updateEditorHistoryBtns() {
    if ($("ed-undo-btn")) $("ed-undo-btn").disabled = state.editorUndo.length === 0;
    if ($("ed-redo-btn")) $("ed-redo-btn").disabled = state.editorRedo.length === 0;
  }

  function syncEditorInputs() {
    const es = state.editorState;
    if (!es) return;
    if ($("ed-brightness")) $("ed-brightness").value = es.brightness;
    if ($("ed-contrast")) $("ed-contrast").value = es.contrast;
    if ($("ed-saturation")) $("ed-saturation").value = es.saturation;
    if ($("ed-warmth")) $("ed-warmth").value = es.warmth;
    if ($("ed-sharpness")) $("ed-sharpness").value = es.sharpness;
    if ($("ed-blur")) $("ed-blur").value = es.blur;
    if ($("ed-crop-x")) $("ed-crop-x").value = es.cropX;
    if ($("ed-crop-y")) $("ed-crop-y").value = es.cropY;
    if ($("ed-crop-w")) $("ed-crop-w").value = es.cropW;
    if ($("ed-crop-h")) $("ed-crop-h").value = es.cropH;
    if ($("ed-frame-select")) $("ed-frame-select").value = es.frame;
    if ($("ed-border-width")) $("ed-border-width").value = es.borderWidth;
    if ($("ed-border-color")) $("ed-border-color").value = es.borderColor;
    if ($("ed-hdr-enable")) $("ed-hdr-enable").checked = es.headerEnabled;
    if ($("ed-hdr-loc")) $("ed-hdr-loc").value = es.headerLoc;
    document.querySelectorAll("#ed-filter-chips .cs-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.edFilter === es.filterId);
    });
  }

  async function loadImageIntoEditor(src, meta = {}) {
    try {
      const img = await loadImageFromSrc(src);
      state.editorImg = img;
      state.editorSourceId = meta.id || null;
      state.editorSourceName = meta.name || "Edited Memory";
      state.editorSourceCapturedAt = meta.capturedAt || new Date().toISOString();
      state.editorSourceLocation = meta.locationLabel || "Location not shared";
      state.editorState = makeDefaultEditorState();
      state.editorState.headerLoc = state.editorSourceLocation;
      state.editorUndo = [];
      state.editorRedo = [];
      syncEditorInputs();
      updateEditorHistoryBtns();
      setEditorStep("workspace");
      renderEditorCanvas();
    } catch {
      showToast("Could not load photo into Editor.");
    }
  }

  function applySimpleSharpness(ctx, w, h, amount) {
    if (amount <= 0 || w * h > 1300000) return;
    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      const src = new Uint8ClampedArray(imgData.data);
      const d = imgData.data;
      const mix = Math.min(0.65, amount / 140);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            const sharp = 5 * src[i + c] - src[i - 4 + c] - src[i + 4 + c] - src[i - w * 4 + c] - src[i + w * 4 + c];
            d[i + c] = Math.max(0, Math.min(255, src[i + c] * (1 - mix) + sharp * mix));
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    } catch {}
  }

  function renderEditorCanvas() {
    const canvas = $("editor-canvas");
    const img = state.editorImg;
    const es = state.editorState;
    if (!canvas || !img || !es) return;

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const sx = Math.round((es.cropX / 100) * iw);
    const sy = Math.round((es.cropY / 100) * ih);
    const sw = Math.max(40, Math.round((es.cropW / 100) * iw));
    const sh = Math.max(40, Math.round((es.cropH / 100) * ih));
    const safeSw = Math.min(sw, iw - sx);
    const safeSh = Math.min(sh, ih - sy);

    const rot = ((es.rotation % 360) + 360) % 360;
    const swap = rot === 90 || rot === 270;
    const maxDim = 1080;
    const scale = Math.min(1, maxDim / Math.max(safeSw, safeSh));
    const baseW = Math.round((swap ? safeSh : safeSw) * scale);
    const baseH = Math.round((swap ? safeSw : safeSh) * scale);

    const framePad = es.frame === "polaroid" ? 36 : es.frame === "none" ? 0 : 22;
    const extraBottom = es.frame === "polaroid" ? 76 : framePad;
    const border = es.borderWidth || 0;

    canvas.width = baseW + (framePad + border) * 2;
    canvas.height = baseH + framePad + extraBottom + border * 2;
    const ctx = canvas.getContext("2d");

    // Frame backdrop
    if (es.frame === "polaroid" || es.frame === "minimal-white") ctx.fillStyle = "#fffdf8";
    else if (es.frame === "luxury-gold") ctx.fillStyle = "#c99b2c";
    else if (es.frame === "wine-royal") ctx.fillStyle = "#3a0b1d";
    else if (es.frame === "film-strip") ctx.fillStyle = "#111012";
    else ctx.fillStyle = es.borderColor || "#0d0207";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const px = framePad + border;
    const py = framePad + border;

    const filter = getFilterById(es.filterId);
    const warmSepia = es.warmth > 0 ? es.warmth / 120 : 0;
    const coolHue = es.warmth < 0 ? Math.abs(es.warmth) * 0.45 : 0;
    const combinedFilter = [
      filter.css,
      `brightness(${es.brightness / 100})`,
      `contrast(${es.contrast / 100})`,
      `saturate(${es.saturation / 100})`,
      warmSepia > 0 ? `sepia(${warmSepia.toFixed(2)})` : "",
      coolHue > 0 ? `hue-rotate(${coolHue.toFixed(1)}deg)` : "",
      es.blur > 0 ? `blur(${es.blur}px)` : ""
    ].filter(Boolean).join(" ");

    // Draw image with crop + rotate + flip + filter
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, baseW, baseH);
    ctx.clip();
    ctx.translate(px + baseW / 2, py + baseH / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(es.flipH ? -1 : 1, es.flipV ? -1 : 1);
    ctx.filter = combinedFilter;
    const drawW = swap ? baseH : baseW;
    const drawH = swap ? baseW : baseH;
    ctx.drawImage(img, sx, sy, safeSw, safeSh, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Apply distinct filter overlay inside photo frame
    ctx.save();
    ctx.translate(px, py);
    ctx.beginPath();
    ctx.rect(0, 0, baseW, baseH);
    ctx.clip();
    applyFilterOverlayToCanvas(ctx, baseW, baseH, filter);
    ctx.restore();

    if (es.sharpness > 0) applySimpleSharpness(ctx, canvas.width, canvas.height, es.sharpness);

    // Decorative gold inner stroke for wine-royal / luxury-gold
    if (es.frame === "luxury-gold" || es.frame === "wine-royal") {
      ctx.strokeStyle = "#f3d17a";
      ctx.lineWidth = 4;
      ctx.strokeRect(px - 6, py - 6, baseW + 12, baseH + 12);
    }

    // Film strip sprockets
    if (es.frame === "film-strip") {
      ctx.fillStyle = "#fffdf8";
      for (let x = 24; x < canvas.width - 24; x += 48) {
        ctx.fillRect(x, 6, 18, 10);
        ctx.fillRect(x, canvas.height - 16, 18, 10);
      }
    }

    // Texts
    es.texts.forEach((t) => {
      ctx.save();
      ctx.font = `700 ${t.size}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = t.color || "#FFF8F0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 6;
      ctx.fillText(t.text, (t.xPct / 100) * canvas.width, (t.yPct / 100) * canvas.height);
      ctx.restore();
    });

    // Stickers
    es.stickers.forEach((s) => {
      ctx.save();
      ctx.font = `${s.size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.translate((s.xPct / 100) * canvas.width, (s.yPct / 100) * canvas.height);
      ctx.rotate(((s.rot || 0) * Math.PI) / 180);
      ctx.fillText(s.emoji, 0, 0);
      ctx.restore();
    });

    // Optional Date/Time/Location header
    if (es.headerEnabled) {
      const cap = state.editorSourceCapturedAt || new Date().toISOString();
      global.StudioHeader.renderPhotoHeaderOnCanvas(
        ctx, canvas.width, canvas.height,
        {
          capturedAt: cap,
          displayDateText: global.StudioHeader.formatDateDisplay(cap, state.headerOpts.dateFormat),
          displayTimeText: global.StudioHeader.formatTimeDisplay(cap, state.headerOpts.timeFormat),
          locationLabel: es.headerLoc || state.editorSourceLocation || "Location not shared"
        },
        { enabled: true, position: "bottom", style: "glass-wine", showDate: true, showTime: true, showLocation: true }
      );
    }
  }

  function buildEditorControls() {
    const filterStrip = $("ed-filter-chips");
    if (filterStrip) {
      filterStrip.innerHTML = CAMERA_FILTERS.map((f) => `
        <button type="button" class="cs-chip ${f.id === "natural-glow" ? "active" : ""}" data-ed-filter="${esc(f.id)}">${esc(f.name)}</button>
      `).join("");
      filterStrip.querySelectorAll(".cs-chip").forEach((b) => {
        b.addEventListener("click", () => {
          if (!state.editorState) return;
          pushEditorHistory();
          state.editorState.filterId = b.dataset.edFilter;
          syncEditorInputs();
          renderEditorCanvas();
        });
      });
    }

    const stkSel = $("ed-sticker-select");
    if (stkSel) {
      stkSel.innerHTML = EFFECT_STICKERS.map((s) => `<option value="${s.emoji}">${s.emoji} ${esc(s.label)}</option>`).join("");
    }
  }

  function openEditorExportPreview() {
    const canvas = $("editor-canvas");
    if (!canvas || !state.editorImg) return;
    renderEditorCanvas();
    const previewUrl = canvas.toDataURL("image/png");
    state.editorPendingExport = previewUrl;
    const img = $("ed-export-preview-img");
    if (img) img.src = previewUrl;
    const modal = $("ed-export-modal");
    if (modal?.showModal) modal.showModal();
  }

  function bindEditorEvents() {
    $("ed-phone-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await loadImageIntoEditor(await readFileAsDataUrl(file), { name: file.name || "Photo" });
      e.target.value = "";
    });
    $("ed-open-memories-btn")?.addEventListener("click", () => openMemoriesPicker("editor"));
    $("ed-change-photo-btn")?.addEventListener("click", () => setEditorStep("picker"));

    // 7-Category Toolbar Tabs
    document.querySelectorAll("[data-ed-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = tab.dataset.edTab;
        document.querySelectorAll("[data-ed-tab]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll("[data-ed-panel]").forEach((p) => p.classList.toggle("active", p.dataset.edPanel === name));
      });
    });

    const sliderBind = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener("pointerdown", () => pushEditorHistory());
      el.addEventListener("input", (e) => {
        if (!state.editorState) return;
        state.editorState[key] = Number(e.target.value);
        renderEditorCanvas();
      });
    };
    sliderBind("ed-brightness", "brightness");
    sliderBind("ed-contrast", "contrast");
    sliderBind("ed-saturation", "saturation");
    sliderBind("ed-warmth", "warmth");
    sliderBind("ed-sharpness", "sharpness");
    sliderBind("ed-blur", "blur");
    sliderBind("ed-crop-x", "cropX");
    sliderBind("ed-crop-y", "cropY");
    sliderBind("ed-crop-w", "cropW");
    sliderBind("ed-crop-h", "cropH");
    sliderBind("ed-border-width", "borderWidth");

    document.querySelectorAll("[data-ed-crop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.editorState || !state.editorImg) return;
        pushEditorHistory();
        const val = btn.dataset.edCrop;
        if (val === "free") {
          Object.assign(state.editorState, { cropX: 0, cropY: 0, cropW: 100, cropH: 100 });
        } else {
          const target = Number(val);
          const iw = state.editorImg.naturalWidth || 1;
          const ih = state.editorImg.naturalHeight || 1;
          const nat = iw / ih;
          if (nat > target) {
            const wPct = Math.max(25, Math.round((target / nat) * 100));
            Object.assign(state.editorState, { cropX: Math.round((100 - wPct) / 2), cropY: 0, cropW: wPct, cropH: 100 });
          } else {
            const hPct = Math.max(25, Math.round((nat / target) * 100));
            Object.assign(state.editorState, { cropX: 0, cropY: Math.round((100 - hPct) / 2), cropW: 100, cropH: hPct });
          }
        }
        syncEditorInputs();
        renderEditorCanvas();
      });
    });

    $("ed-rot-left")?.addEventListener("click", () => { if (!state.editorState) return; pushEditorHistory(); state.editorState.rotation -= 90; renderEditorCanvas(); });
    $("ed-rot-right")?.addEventListener("click", () => { if (!state.editorState) return; pushEditorHistory(); state.editorState.rotation += 90; renderEditorCanvas(); });
    $("ed-flip-h")?.addEventListener("click", () => { if (!state.editorState) return; pushEditorHistory(); state.editorState.flipH = !state.editorState.flipH; renderEditorCanvas(); });
    $("ed-flip-v")?.addEventListener("click", () => { if (!state.editorState) return; pushEditorHistory(); state.editorState.flipV = !state.editorState.flipV; renderEditorCanvas(); });

    $("ed-add-text-btn")?.addEventListener("click", () => {
      const txt = ($("ed-text-input")?.value || "").trim();
      if (!txt || !state.editorState) return;
      pushEditorHistory();
      state.editorState.texts.push({
        id: `txt-${Date.now()}`,
        text: txt,
        color: $("ed-text-color")?.value || "#FFF8F0",
        size: Number($("ed-text-size")?.value || 42),
        xPct: Number($("ed-text-x")?.value || 50),
        yPct: Number($("ed-text-y")?.value || 50)
      });
      if ($("ed-text-input")) $("ed-text-input").value = "";
      renderEditorCanvas();
    });

    $("ed-add-sticker-btn")?.addEventListener("click", () => {
      const emoji = $("ed-sticker-select")?.value;
      if (!emoji || !state.editorState) return;
      pushEditorHistory();
      state.editorState.stickers.push({ id: `es-${Date.now()}`, emoji, size: 72, xPct: 50, yPct: 45, rot: 0 });
      renderEditorCanvas();
    });

    $("ed-frame-select")?.addEventListener("change", (e) => { if (!state.editorState) return; pushEditorHistory(); state.editorState.frame = e.target.value; renderEditorCanvas(); });
    $("ed-border-color")?.addEventListener("input", (e) => { if (!state.editorState) return; state.editorState.borderColor = e.target.value; renderEditorCanvas(); });
    $("ed-hdr-enable")?.addEventListener("change", (e) => { if (!state.editorState) return; pushEditorHistory(); state.editorState.headerEnabled = e.target.checked; renderEditorCanvas(); });
    $("ed-hdr-loc")?.addEventListener("input", (e) => { if (!state.editorState) return; state.editorState.headerLoc = e.target.value.trim() || "Location not shared"; renderEditorCanvas(); });

    $("ed-undo-btn")?.addEventListener("click", () => {
      if (!state.editorUndo.length) return;
      state.editorRedo.push(JSON.stringify(state.editorState));
      state.editorState = JSON.parse(state.editorUndo.pop());
      syncEditorInputs(); updateEditorHistoryBtns(); renderEditorCanvas();
    });
    $("ed-redo-btn")?.addEventListener("click", () => {
      if (!state.editorRedo.length) return;
      state.editorUndo.push(JSON.stringify(state.editorState));
      state.editorState = JSON.parse(state.editorRedo.pop());
      syncEditorInputs(); updateEditorHistoryBtns(); renderEditorCanvas();
    });
    $("ed-reset-btn")?.addEventListener("click", () => {
      if (!state.editorState) return;
      pushEditorHistory();
      state.editorState = makeDefaultEditorState();
      state.editorState.headerLoc = state.editorSourceLocation;
      syncEditorInputs(); renderEditorCanvas();
    });

    // Drag latest text or sticker directly on Editor canvas
    const edCanvas = $("editor-canvas");
    if (edCanvas) {
      edCanvas.addEventListener("pointerdown", (e) => {
        if (!state.editorState) return;
        const rect = edCanvas.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const pool = [
          ...state.editorState.stickers.map((o) => ({ kind: "sticker", o })),
          ...state.editorState.texts.map((o) => ({ kind: "text", o }))
        ];
        const nearest = pool
          .map((p) => ({ ...p, dist: Math.hypot(p.o.xPct - xPct, p.o.yPct - yPct) }))
          .sort((a, b) => a.dist - b.dist)[0];
        if (nearest && nearest.dist < 18) {
          pushEditorHistory();
          state.editorDrag = nearest.o;
          edCanvas.setPointerCapture(e.pointerId);
        }
      });
      edCanvas.addEventListener("pointermove", (e) => {
        if (!state.editorDrag) return;
        const rect = edCanvas.getBoundingClientRect();
        state.editorDrag.xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
        state.editorDrag.yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
        renderEditorCanvas();
      });
      edCanvas.addEventListener("pointerup", () => { state.editorDrag = null; });
    }

    // Export Preview Modal
    $("ed-preview-save-btn")?.addEventListener("click", openEditorExportPreview);
    $("ed-export-close-btn")?.addEventListener("click", () => $("ed-export-modal")?.close?.());
    $("ed-confirm-save-btn")?.addEventListener("click", async () => {
      const canvas = $("editor-canvas");
      if (!canvas) return;
      const dataUrl = canvas.toDataURL("image/png");
      const cap = state.editorSourceCapturedAt || new Date().toISOString();
      await global.StudioStorage.savePhoto({
        name: `${state.editorSourceName} (Edited)`,
        type: "edited",
        originalPhotoId: state.editorSourceId,
        dataUrl,
        mimeType: "image/png",
        width: canvas.width,
        height: canvas.height,
        capturedAt: cap,
        displayDateText: global.StudioHeader.formatDateDisplay(cap, state.headerOpts.dateFormat),
        displayTimeText: global.StudioHeader.formatTimeDisplay(cap, state.headerOpts.timeFormat),
        locationLabel: state.editorState?.headerLoc || "Location not shared",
        hasHeader: Boolean(state.editorState?.headerEnabled),
        filterUsed: getFilterById(state.editorState?.filterId).name
      });
      $("ed-export-modal")?.close?.();
      await refreshGallery();
      showToast("Saved edited copy! Original photo kept untouched.");
    });
    $("ed-confirm-png-btn")?.addEventListener("click", () => {
      const c = $("editor-canvas");
      if (c) downloadDataUrl(c.toDataURL("image/png"), `life-edited-${Date.now()}.png`);
    });
    $("ed-confirm-jpg-btn")?.addEventListener("click", () => {
      const c = $("editor-canvas");
      if (c) downloadDataUrl(c.toDataURL("image/jpeg", 0.94), `life-edited-${Date.now()}.jpg`);
    });
  }

  // -----------------------------------------------------------------------
  // 8. DEDICATED LIFE MEMORIES MULTI-SELECT PICKER MODAL
  // -----------------------------------------------------------------------
  async function openMemoriesPicker(mode) {
    state.pickerMode = mode;
    state.pickerSelectedIds = new Set();
    await loadAllMergedPhotos();

    const modal = $("cs-memories-picker-modal");
    const grid = $("cs-picker-grid");
    const title = $("cs-picker-modal-title");
    const count = $("cs-picker-sel-count");
    if (title) title.textContent = mode === "collage" ? "Choose Photos from LIFE Memories (2–9)" : "Choose a Photo to Edit";
    if (count) count.textContent = mode === "collage" ? "0 selected" : "Tap a photo";

    if (grid) {
      if (state.mergedPhotos.length === 0) {
        grid.innerHTML = `<p class="sg-empty-state">No saved memories yet.</p>`;
      } else {
        grid.innerHTML = state.mergedPhotos.map((p) => `
          <button type="button" class="cs-pick-tile" data-pick-id="${esc(p.id)}" aria-label="${esc(p.name)}">
            <img src="${esc(p.dataUrl)}" alt="${esc(p.name)}" loading="lazy">
            <span class="cs-pick-check">✓</span>
          </button>`).join("");

        grid.querySelectorAll(".cs-pick-tile").forEach((tile) => {
          tile.addEventListener("click", () => {
            const id = tile.dataset.pickId;
            if (mode === "editor") {
              state.pickerSelectedIds = new Set([id]);
              grid.querySelectorAll(".cs-pick-tile").forEach((t) => t.classList.toggle("selected", t === tile));
              if (count) count.textContent = "1 selected";
            } else {
              if (state.pickerSelectedIds.has(id)) {
                state.pickerSelectedIds.delete(id);
                tile.classList.remove("selected");
              } else if (state.collageItems.length + state.pickerSelectedIds.size < 9) {
                state.pickerSelectedIds.add(id);
                tile.classList.add("selected");
              } else {
                showToast("Collage supports up to 9 photos.");
              }
              if (count) count.textContent = `${state.pickerSelectedIds.size} selected`;
            }
          });
        });
      }
    }
    if (modal?.showModal) modal.showModal();
  }

  async function confirmMemoriesPicker() {
    const ids = [...state.pickerSelectedIds];
    $("cs-memories-picker-modal")?.close?.();
    if (ids.length === 0) return;

    if (state.pickerMode === "editor") {
      const p = state.mergedPhotos.find((x) => x.id === ids[0]);
      if (p) await loadImageIntoEditor(p.dataUrl, p);
      return;
    }

    for (const id of ids) {
      if (state.collageItems.length >= 9) break;
      const p = state.mergedPhotos.find((x) => x.id === id);
      if (!p) continue;
      try {
        const img = await loadImageFromSrc(p.dataUrl);
        state.collageItems.push({
          id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: p.name,
          src: p.dataUrl,
          img,
          capturedAt: p.capturedAt || p.createdAt || null,
          zoom: 1, panX: 0, panY: 0, rot: 0
        });
      } catch {}
    }
    autoPickBestCollageLayout();
    renderCollageSelectedTray();
    if (state.collageStep === "workspace") renderCollageWorkspace();
    showToast(`Added ${ids.length} photo(s) from LIFE Memories.`);
  }

  // -----------------------------------------------------------------------
  // 9. ADVANCED MEMORIES GALLERY
  // -----------------------------------------------------------------------
  function collectExistingAppPhotos() {
    const defaults = [
      { id: "builtin-love1", name: "Pehli Mulaqat", dataUrl: "love1.jpeg" },
      { id: "builtin-love2", name: "Pyari Si Shaam", dataUrl: "love2.jpeg" },
      { id: "builtin-love3", name: "Hamari Meethi Yaad", dataUrl: "love3.jpeg" },
      { id: "builtin-love4", name: "Sukoon Bhara Pal", dataUrl: "love4.jpeg" },
      { id: "builtin-love5", name: "Aapki Muskan", dataUrl: "love5.jpeg" },
      { id: "builtin-love6", name: "Aankhon Mein Jahan", dataUrl: "love6.jpeg" },
      { id: "builtin-love7", name: "Meri Khushi Ki Wajah", dataUrl: "love7.jpg" },
      { id: "builtin-love8", name: "Haath Mein Haath", dataUrl: "love8.jpg" },
      { id: "builtin-love9", name: "Anmol Ehsaas", dataUrl: "love9.jpeg" }
    ];
    const items = defaults.map((d) => {
      const ext = global.StudioStorage.getExternalPhotoMeta(d.id);
      return {
        ...d,
        type: "original",
        source: "builtin",
        favorite: Boolean(ext.favorite),
        albumId: ext.albumId || null,
        createdAt: "2024-06-01T12:00:00.000Z",
        capturedAt: "2024-06-01T12:00:00.000Z",
        locationLabel: "LIFE App Archive",
        width: 0, height: 0, sizeBytes: 0
      };
    });

    try {
      const cloudRaw = localStorage.getItem("abhi-muskan-cloud-photos-v1");
      if (cloudRaw) {
        const parsed = JSON.parse(cloudRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((p, i) => {
            if (!p || typeof p.url !== "string" || !p.url.startsWith("https://")) return;
            const id = `cloud-${p.id || i}`;
            const ext = global.StudioStorage.getExternalPhotoMeta(id);
            items.push({
              id, name: p.caption || "Shared Memory", dataUrl: p.url, type: "original", source: "cloud",
              favorite: Boolean(ext.favorite), albumId: ext.albumId || null,
              createdAt: p.date || "2024-06-02T12:00:00.000Z", capturedAt: p.date || "2024-06-02T12:00:00.000Z",
              locationLabel: "Shared Cloud Gallery", width: 0, height: 0, sizeBytes: 0
            });
          });
        }
      }
    } catch {}
    return items;
  }

  async function loadAllMergedPhotos() {
    const studioPhotos = await global.StudioStorage.getAllPhotos();
    const external = collectExistingAppPhotos();
    state.mergedPhotos = [
      ...studioPhotos.map((p) => ({ ...p, source: "studio" })),
      ...external
    ];
    state.albums = await global.StudioStorage.getAllAlbums();
  }

  async function refreshGallery() {
    await loadAllMergedPhotos();
    renderAlbumsBar();
    renderGalleryGrid();
    const est = await global.StudioStorage.getStorageEstimate();
    const info = $("sg-storage-info");
    if (info) {
      info.textContent = `${state.mergedPhotos.length} total memories • ${est.photoCount} local Studio saves (${est.studioBytesFormatted})`;
    }
  }

  function renderAlbumsBar() {
    const bar = $("sg-albums-bar");
    if (!bar) return;
    if (state.albums.length === 0) {
      bar.innerHTML = `<span class="sg-empty-hint" style="padding:0.2rem 0;">No albums yet. Tap + Album to organize memories.</span>`;
      return;
    }
    bar.innerHTML = state.albums.map((a) => `
      <span class="sg-album-chip ${state.galleryAlbumId === a.id ? "active" : ""}">
        <button type="button" data-album-select="${esc(a.id)}">${esc(a.name)}</button>
        <button type="button" data-album-rename="${esc(a.id)}" aria-label="Rename ${esc(a.name)}">✎</button>
        <button type="button" data-album-delete="${esc(a.id)}" aria-label="Delete ${esc(a.name)}">×</button>
      </span>`).join("");

    bar.querySelectorAll("[data-album-select]").forEach((b) => {
      b.addEventListener("click", () => {
        state.galleryFilter = "albums";
        state.galleryAlbumId = state.galleryAlbumId === b.dataset.albumSelect ? null : b.dataset.albumSelect;
        document.querySelectorAll("[data-sg-filter]").forEach((c) => c.classList.toggle("active", c.dataset.sgFilter === "albums"));
        renderAlbumsBar(); renderGalleryGrid();
      });
    });
    bar.querySelectorAll("[data-album-rename]").forEach((b) => {
      b.addEventListener("click", async () => {
        const album = state.albums.find((x) => x.id === b.dataset.albumRename);
        if (!album) return;
        const next = prompt("Rename album:", album.name);
        if (next && next.trim()) {
          await global.StudioStorage.saveAlbum({ ...album, name: next.trim() });
          await refreshGallery();
        }
      });
    });
    bar.querySelectorAll("[data-album-delete]").forEach((b) => {
      b.addEventListener("click", async () => {
        const album = state.albums.find((x) => x.id === b.dataset.albumDelete);
        if (!album || !confirm(`Delete album "${album.name}"? Photos inside will stay safe.`)) return;
        await global.StudioStorage.deleteAlbum(album.id);
        if (state.galleryAlbumId === album.id) state.galleryAlbumId = null;
        await refreshGallery();
      });
    });
  }

  function getFilteredGalleryPhotos() {
    let list = [...state.mergedPhotos];
    if (state.galleryFilter === "favorites") list = list.filter((p) => p.favorite);
    else if (state.galleryFilter === "edited") list = list.filter((p) => p.type === "edited");
    else if (state.galleryFilter === "collages") list = list.filter((p) => p.type === "collage");
    else if (state.galleryFilter === "recent") list = list.slice(0, 12);
    else if (state.galleryFilter === "albums" && state.galleryAlbumId) list = list.filter((p) => p.albumId === state.galleryAlbumId);

    if (state.gallerySearch.trim()) {
      const q = state.gallerySearch.trim().toLowerCase();
      list = list.filter((p) => String(p.name).toLowerCase().includes(q) || String(p.locationLabel || "").toLowerCase().includes(q));
    }

    if (state.gallerySort === "oldest") list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    else if (state.gallerySort === "name") list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    else list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return list;
  }

  function renderGalleryGrid() {
    const grid = $("sg-photos-grid");
    if (!grid) return;
    const list = getFilteredGalleryPhotos();
    state.viewerList = list;
    if (list.length === 0) {
      grid.innerHTML = `<p class="sg-empty-state">No photos match this filter yet.</p>`;
      return;
    }
    grid.innerHTML = list.map((p, idx) => `
      <div class="sg-photo-card">
        <img src="${esc(p.dataUrl)}" alt="${esc(p.name)}" loading="lazy" data-viewer-idx="${idx}">
        <div class="sg-photo-meta">
          <span class="sg-photo-title" title="${esc(p.name)}">${esc(p.name)}</span>
          <span class="sg-type-badge type-${esc(p.type)}">${esc(p.type)}</span>
          <button type="button" class="sg-fav-btn ${p.favorite ? "active" : ""}" data-fav-id="${esc(p.id)}" aria-label="Toggle favourite">${p.favorite ? "★" : "☆"}</button>
        </div>
      </div>`).join("");

    grid.querySelectorAll("img[data-viewer-idx]").forEach((img) => {
      img.addEventListener("click", () => openViewer(Number(img.dataset.viewerIdx)));
    });
    grid.querySelectorAll("[data-fav-id]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const item = state.mergedPhotos.find((x) => x.id === btn.dataset.favId);
        if (!item) return;
        const nextFav = !item.favorite;
        if (item.source === "studio") await global.StudioStorage.updatePhoto(item.id, { favorite: nextFav });
        else global.StudioStorage.setExternalPhotoMeta(item.id, { favorite: nextFav });
        await refreshGallery();
      });
    });
  }

  function openViewer(idx) {
    if (!state.viewerList.length) return;
    state.viewerIdx = ((idx % state.viewerList.length) + state.viewerList.length) % state.viewerList.length;
    const item = state.viewerList[state.viewerIdx];
    const modal = $("sg-viewer-modal");
    const img = $("sg-viewer-img");
    const details = $("sg-viewer-details");
    const albSel = $("sg-viewer-album-select");
    if (img) { img.src = item.dataUrl; img.alt = item.name; }
    if (details) {
      const capDate = item.displayDateText || global.StudioHeader.formatDateDisplay(item.capturedAt, "DD MMMM YYYY");
      const capTime = item.displayTimeText || global.StudioHeader.formatTimeDisplay(item.capturedAt, "12h");
      const dims = item.width && item.height ? `${item.width} × ${item.height} px` : "Archive image";
      const size = item.sizeBytes ? global.StudioStorage.formatBytes(item.sizeBytes) : "Original asset";
      details.innerHTML = `
        <div><strong>Name:</strong> ${esc(item.name)}</div>
        <div><strong>Date:</strong> ${esc(capDate)}</div>
        <div><strong>Time:</strong> ${esc(capTime)}</div>
        <div><strong>Location:</strong> ${esc(item.locationLabel || "Location not shared")}</div>
        <div><strong>Dimensions:</strong> ${esc(dims)}</div>
        <div><strong>Size:</strong> ${esc(size)}</div>
        <div><strong>Status:</strong> ${esc(item.type)}</div>
      `;
    }
    if (albSel) {
      albSel.innerHTML = `<option value="">No Album</option>` +
        state.albums.map((a) => `<option value="${esc(a.id)}" ${item.albumId === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("");
    }
    if ($("sg-viewer-delete")) $("sg-viewer-delete").style.display = item.source === "studio" ? "inline-flex" : "none";
    if (modal?.showModal && !modal.open) modal.showModal();
  }

  function bindGalleryEvents() {
    $("sg-search-input")?.addEventListener("input", (e) => { state.gallerySearch = e.target.value; renderGalleryGrid(); });
    $("sg-sort-select")?.addEventListener("change", (e) => { state.gallerySort = e.target.value; renderGalleryGrid(); });
    document.querySelectorAll("[data-sg-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galleryFilter = btn.dataset.sgFilter;
        if (state.galleryFilter !== "albums") state.galleryAlbumId = null;
        document.querySelectorAll("[data-sg-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderAlbumsBar(); renderGalleryGrid();
      });
    });
    $("sg-create-album-btn")?.addEventListener("click", async () => {
      const name = prompt("New album name:");
      if (!name || !name.trim()) return;
      await global.StudioStorage.saveAlbum({ name: name.trim() });
      await refreshGallery();
    });
    $("sg-viewer-close")?.addEventListener("click", () => $("sg-viewer-modal")?.close?.());
    $("sg-viewer-prev")?.addEventListener("click", () => openViewer(state.viewerIdx - 1));
    $("sg-viewer-next")?.addEventListener("click", () => openViewer(state.viewerIdx + 1));
    $("sg-viewer-album-select")?.addEventListener("change", async (e) => {
      const item = state.viewerList[state.viewerIdx];
      if (!item) return;
      const val = e.target.value || null;
      if (item.source === "studio") await global.StudioStorage.updatePhoto(item.id, { albumId: val });
      else global.StudioStorage.setExternalPhotoMeta(item.id, { albumId: val });
      await refreshGallery();
      showToast("Album updated.");
    });
    $("sg-viewer-edit")?.addEventListener("click", async () => {
      const item = state.viewerList[state.viewerIdx];
      if (!item) return;
      $("sg-viewer-modal")?.close?.();
      await loadImageIntoEditor(item.dataUrl, item);
      switchStudioView("editor");
    });
    $("sg-viewer-download")?.addEventListener("click", () => {
      const item = state.viewerList[state.viewerIdx];
      if (item) downloadDataUrl(item.dataUrl, `${item.name.replace(/[^a-z0-9_-]/gi, "_")}.jpg`);
    });
    $("sg-viewer-share")?.addEventListener("click", async () => {
      const item = state.viewerList[state.viewerIdx];
      if (item) await shareDataUrl(item.dataUrl, item.name, "life-memory.jpg");
    });
    $("sg-viewer-delete")?.addEventListener("click", async () => {
      const item = state.viewerList[state.viewerIdx];
      if (!item || item.source !== "studio") return;
      if (!confirm(`Delete "${item.name}"? Original archive photos remain safe.`)) return;
      await global.StudioStorage.deletePhoto(item.id);
      $("sg-viewer-modal")?.close?.();
      await refreshGallery();
      showToast("Deleted from local Studio Memories.");
    });

    // Picker Modal controls
    $("cs-picker-close-btn")?.addEventListener("click", () => $("cs-memories-picker-modal")?.close?.());
    $("cs-picker-cancel-btn")?.addEventListener("click", () => $("cs-memories-picker-modal")?.close?.());
    $("cs-picker-confirm-btn")?.addEventListener("click", confirmMemoriesPicker);
  }

  // -----------------------------------------------------------------------
  // 10. INIT & GLOBAL API
  // -----------------------------------------------------------------------
  function initCreativeStudio() {
    if (state.initialized) return;
    state.initialized = true;

    // Top bar & bottom nav switches
    $("cs-exit-studio-btn")?.addEventListener("click", closeStudio);
    document.querySelectorAll("[data-cs-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchStudioView(btn.dataset.csView));
    });

    buildFilterCarousel();
    buildEffectsGrid();
    buildCollageControls();
    buildEditorControls();
    checkFaceTrackingSupport();
    bindCameraEvents();
    bindCollageEvents();
    bindEditorEvents();
    bindGalleryEvents();
    updateLiveHeaderPreview();

    global.addEventListener("keydown", (e) => {
      const viewer = $("sg-viewer-modal");
      if (viewer?.open) {
        if (e.key === "ArrowLeft") openViewer(state.viewerIdx - 1);
        if (e.key === "ArrowRight") openViewer(state.viewerIdx + 1);
        return;
      }
      if (e.key === "Escape" && state.open) closeStudio();
    });
  }

  global.CreativeStudio = {
    open: openStudio,
    close: closeStudio,
    switchView: switchStudioView,
    stopCamera,
    refreshGallery,
    CAMERA_FILTERS,
    EFFECT_STICKERS,
    COLLAGE_LAYOUTS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCreativeStudio);
  } else {
    initCreativeStudio();
  }
})(typeof window !== "undefined" ? window : globalThis);
