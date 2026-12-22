// =========================================================================
// LIFE APP — REAL MEDIAPIPE FACE LANDMARKER TRACKING ENGINE (SELF-HOSTED)
// Uses locally bundled @mediapipe/tasks-vision + face_landmarker.task
// inside ./vendor/mediapipe/ — zero paid APIs, zero external CDN dependency.
// Maps 468 landmarks to mirrored object-fit:cover coordinates & roll angle.
// =========================================================================

(function (global) {
  "use strict";

  const MEDIAPIPE_BUNDLE = "./vendor/mediapipe/vision_bundle.mjs";
  const MEDIAPIPE_WASM_DIR = "./vendor/mediapipe/wasm";
  const MEDIAPIPE_MODEL_PATH = "./vendor/mediapipe/face_landmarker.task";

  // High-resolution vector SVG face accessories (rendered crisp on live overlay AND export canvas)
  function svgToDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const ACCESSORY_SPECS = [
    {
      id: "glasses",
      label: "Glasses",
      icon: "👓",
      anchor: "eyes",
      widthFactor: 1.95,
      yOffsetFactor: 0.0,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 95">
        <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8df95"/><stop offset="100%" stop-color="#b8871c"/></linearGradient></defs>
        <path d="M12 36 Q20 12 66 12 Q112 12 114 40 Q114 78 66 78 Q16 78 12 36 Z" fill="rgba(255,248,235,0.16)" stroke="url(#g1)" stroke-width="6.5"/>
        <path d="M248 36 Q240 12 194 12 Q148 12 146 40 Q146 78 194 78 Q244 78 248 36 Z" fill="rgba(255,248,235,0.16)" stroke="url(#g1)" stroke-width="6.5"/>
        <path d="M114 36 Q130 22 146 36" fill="none" stroke="url(#g1)" stroke-width="6"/>
        <line x1="2" y1="32" x2="14" y2="34" stroke="url(#g1)" stroke-width="6" stroke-linecap="round"/>
        <line x1="246" y1="34" x2="258" y2="32" stroke="url(#g1)" stroke-width="6" stroke-linecap="round"/>
        <path d="M28 28 Q45 20 62 24" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/>
        <path d="M164 28 Q181 20 198 24" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/>
      </svg>`)
    },
    {
      id: "sunglasses",
      label: "Sunglasses",
      icon: "🕶️",
      anchor: "eyes",
      widthFactor: 2.05,
      yOffsetFactor: 0.02,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 95">
        <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#26131c"/><stop offset="100%" stop-color="#070205"/></linearGradient>
        <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7dc88"/><stop offset="100%" stop-color="#b27e18"/></linearGradient></defs>
        <path d="M10 24 Q18 14 68 14 Q118 14 118 38 Q112 80 64 80 Q14 80 10 24 Z" fill="url(#sg)" stroke="url(#fr)" stroke-width="5"/>
        <path d="M250 24 Q242 14 192 14 Q142 14 142 38 Q148 80 196 80 Q246 80 250 24 Z" fill="url(#sg)" stroke="url(#fr)" stroke-width="5"/>
        <path d="M116 26 Q130 16 144 26" fill="none" stroke="url(#fr)" stroke-width="6"/>
        <path d="M24 24 L54 24 L30 56 Z" fill="rgba(255,255,255,0.16)"/>
        <path d="M158 24 L188 24 L164 56 Z" fill="rgba(255,255,255,0.16)"/>
      </svg>`)
    },
    {
      id: "crown",
      label: "Crown",
      icon: "👑",
      anchor: "crown",
      widthFactor: 1.9,
      yOffsetFactor: -0.25,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 130">
        <defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe899"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="#8f6510"/></linearGradient></defs>
        <path d="M18 104 L8 36 L68 68 L120 12 L172 68 L232 36 L222 104 Z" fill="url(#cr)" stroke="#5c3c05" stroke-width="4" stroke-linejoin="round"/>
        <rect x="18" y="96" width="204" height="24" rx="10" fill="url(#cr)" stroke="#5c3c05" stroke-width="4"/>
        <circle cx="120" cy="108" r="7" fill="#c2294d" stroke="#fff3c4" stroke-width="2"/>
        <circle cx="70" cy="108" r="5" fill="#fff3c4"/>
        <circle cx="170" cy="108" r="5" fill="#fff3c4"/>
        <circle cx="120" cy="14" r="7" fill="#ffe899" stroke="#5c3c05" stroke-width="2"/>
        <circle cx="8" cy="36" r="6" fill="#ffe899" stroke="#5c3c05" stroke-width="2"/>
        <circle cx="232" cy="36" r="6" fill="#ffe899" stroke="#5c3c05" stroke-width="2"/>
      </svg>`)
    },
    {
      id: "cat-ears",
      label: "Cat Ears",
      icon: "🐱",
      anchor: "crown",
      widthFactor: 2.35,
      yOffsetFactor: -0.18,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 120">
        <path d="M22 110 L42 12 L106 86 Z" fill="#2b0c1a" stroke="#d4af37" stroke-width="5" stroke-linejoin="round"/>
        <path d="M36 96 L48 34 L88 82 Z" fill="#f3a4be"/>
        <path d="M258 110 L238 12 L174 86 Z" fill="#2b0c1a" stroke="#d4af37" stroke-width="5" stroke-linejoin="round"/>
        <path d="M244 96 L232 34 L192 82 Z" fill="#f3a4be"/>
        <path d="M88 94 Q140 72 192 94" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round"/>
      </svg>`)
    },
    {
      id: "bunny-ears",
      label: "Bunny Ears",
      icon: "🐰",
      anchor: "crown",
      widthFactor: 2.15,
      yOffsetFactor: -0.62,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
        <path d="M68 188 Q36 95 54 20 Q72 4 86 24 Q102 88 98 188 Z" fill="#fff8f0" stroke="#d4af37" stroke-width="4"/>
        <path d="M72 174 Q54 102 64 40 Q74 28 80 42 Q88 96 86 174 Z" fill="#f5b2c8"/>
        <path d="M172 188 Q204 95 186 20 Q168 4 154 24 Q138 88 142 188 Z" fill="#fff8f0" stroke="#d4af37" stroke-width="4"/>
        <path d="M168 174 Q186 102 176 40 Q166 28 160 42 Q152 96 154 174 Z" fill="#f5b2c8"/>
      </svg>`)
    },
    {
      id: "top-hat",
      label: "Top Hat",
      icon: "🎩",
      anchor: "crown",
      widthFactor: 2.15,
      yOffsetFactor: -0.58,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 175">
        <rect x="64" y="16" width="132" height="114" rx="10" fill="#180811" stroke="#d4af37" stroke-width="4"/>
        <rect x="64" y="102" width="132" height="22" fill="#9c2649"/>
        <rect x="64" y="100" width="132" height="4" fill="#f3d17a"/>
        <ellipse cx="130" cy="134" rx="116" ry="20" fill="#12050c" stroke="#d4af37" stroke-width="4"/>
      </svg>`)
    },
    {
      id: "halo",
      label: "Halo",
      icon: "😇",
      anchor: "crown",
      widthFactor: 1.85,
      yOffsetFactor: -0.78,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70">
        <defs><filter id="hg"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <ellipse cx="110" cy="35" rx="92" ry="18" fill="none" stroke="#ffe58f" stroke-width="10" filter="url(#hg)"/>
        <ellipse cx="110" cy="35" rx="92" ry="18" fill="none" stroke="#fffdf0" stroke-width="4"/>
      </svg>`)
    },
    {
      id: "stars",
      label: "Stars",
      icon: "✨",
      anchor: "forehead",
      widthFactor: 2.35,
      yOffsetFactor: -0.1,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 110">
        <path d="M52 14 L59 38 L83 45 L59 52 L52 76 L45 52 L21 45 L45 38 Z" fill="#f7dc88" stroke="#fffdf0" stroke-width="2"/>
        <path d="M130 6 L139 36 L169 45 L139 54 L130 84 L121 54 L91 45 L121 36 Z" fill="#ffe899" stroke="#d4af37" stroke-width="2"/>
        <path d="M208 20 L215 42 L237 49 L215 56 L208 78 L201 56 L179 49 L201 42 Z" fill="#f7dc88" stroke="#fffdf0" stroke-width="2"/>
        <circle cx="90" cy="82" r="4" fill="#fff3c4"/><circle cx="172" cy="86" r="4" fill="#fff3c4"/>
      </svg>`)
    },
    {
      id: "hearts",
      label: "Hearts",
      icon: "💖",
      anchor: "crown",
      widthFactor: 2.4,
      yOffsetFactor: -0.32,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 110">
        <path d="M50 82 C20 56 14 26 36 22 C45 20 50 30 50 30 C50 30 55 20 64 22 C86 26 80 56 50 82 Z" fill="#e85b86" stroke="#f7dc88" stroke-width="3"/>
        <path d="M130 70 C96 40 90 12 114 8 C124 6 130 18 130 18 C130 18 136 6 146 8 C170 12 164 40 130 70 Z" fill="#ff749b" stroke="#f7dc88" stroke-width="3"/>
        <path d="M210 82 C180 56 174 26 196 22 C205 20 210 30 210 30 C210 30 215 20 224 22 C246 26 240 56 210 82 Z" fill="#e85b86" stroke="#f7dc88" stroke-width="3"/>
      </svg>`)
    },
    {
      id: "bow",
      label: "Bow",
      icon: "🎀",
      anchor: "crown",
      widthFactor: 1.5,
      yOffsetFactor: -0.22,
      svgUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">
        <path d="M100 58 C64 12 12 14 16 58 C20 100 66 96 100 58 Z" fill="#d94473" stroke="#f7dc88" stroke-width="4"/>
        <path d="M100 58 C136 12 188 14 184 58 C180 100 134 96 100 58 Z" fill="#d94473" stroke="#f7dc88" stroke-width="4"/>
        <path d="M90 66 L58 112 L82 106 L100 72 Z" fill="#b32a57"/>
        <path d="M110 66 L142 112 L118 106 L100 72 Z" fill="#b32a57"/>
        <circle cx="100" cy="58" r="16" fill="#f0719a" stroke="#f7dc88" stroke-width="4"/>
      </svg>`)
    }
  ];

  const state = {
    landmarker: null,
    initPromise: null,
    status: "idle", // idle | loading | ready | error
    errorMsg: "",
    delegateUsed: null,
    lastLandmarks: null,
    lastVideoTime: -1,
    imgCache: new Map()
  };

  function getAccessorySpec(id) {
    return ACCESSORY_SPECS.find((a) => a.id === id) || null;
  }

  function preloadAccessoryImages() {
    ACCESSORY_SPECS.forEach((spec) => {
      if (!state.imgCache.has(spec.id)) {
        const img = new Image();
        img.src = spec.svgUrl;
        state.imgCache.set(spec.id, img);
      }
    });
  }

  async function ensureLandmarker(onStatus) {
    if (state.landmarker) return state.landmarker;
    if (state.initPromise) return state.initPromise;

    state.status = "loading";
    if (onStatus) onStatus("loading", "Loading local MediaPipe face tracking model…");
    preloadAccessoryImages();

    state.initPromise = (async () => {
      try {
        const vision = await import(MEDIAPIPE_BUNDLE);
        const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_DIR);
        let landmarker;
        try {
          landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: MEDIAPIPE_MODEL_PATH, delegate: "GPU" },
            runningMode: "VIDEO",
            numFaces: 2,
            minFaceDetectionConfidence: 0.45,
            minFacePresenceConfidence: 0.45,
            minTrackingConfidence: 0.45
          });
          state.delegateUsed = "GPU";
        } catch {
          // Graceful CPU fallback when WebGL GPU delegate isn't available
          landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: MEDIAPIPE_MODEL_PATH, delegate: "CPU" },
            runningMode: "VIDEO",
            numFaces: 2,
            minFaceDetectionConfidence: 0.45,
            minFacePresenceConfidence: 0.45,
            minTrackingConfidence: 0.45
          });
          state.delegateUsed = "CPU";
        }
        state.landmarker = landmarker;
        state.status = "ready";
        state.errorMsg = "";
        if (onStatus) onStatus("ready", `Face tracking ready (${state.delegateUsed}) — waiting for face`);
        return landmarker;
      } catch (err) {
        state.status = "error";
        state.errorMsg = err?.message || "Could not load MediaPipe face tracking model.";
        state.initPromise = null;
        if (onStatus) onStatus("error", `Automatic tracking unavailable (${state.errorMsg}). Manual drag fallback active.`);
        throw err;
      }
    })();

    return state.initPromise;
  }

  // Convert a normalized video landmark (0..1) into stage CSS % accounting for object-fit: cover + optional mirroring
  function mapLandmarkToCoverPct(lm, videoW, videoH, stageW, stageH, mirror) {
    const vidAspect = videoW / Math.max(1, videoH);
    const stgAspect = stageW / Math.max(1, stageH);
    let drawW = stageW, drawH = stageH, offsetX = 0, offsetY = 0;
    if (vidAspect > stgAspect) {
      drawH = stageH;
      drawW = stageH * vidAspect;
      offsetX = (stageW - drawW) / 2;
    } else {
      drawW = stageW;
      drawH = stageW / vidAspect;
      offsetY = (stageH - drawH) / 2;
    }
    const nx = mirror ? 1 - lm.x : lm.x;
    const sx = offsetX + nx * drawW;
    const sy = offsetY + lm.y * drawH;
    return { xPct: (sx / stageW) * 100, yPct: (sy / stageH) * 100, px: sx, py: sy };
  }

  // Compute exact anchor position, pixel width, and roll degrees for an accessory from a MediaPipe face landmark array
  function computeAccessoryPose(landmarks, spec, vw, vh, targetW, targetH, mirror, coverMode) {
    if (!landmarks || landmarks.length < 455 || !spec) return null;
    const mapPt = (idx) => {
      const lm = landmarks[idx];
      if (!lm) return { px: 0, py: 0, xPct: 50, yPct: 50 };
      if (coverMode) return mapLandmarkToCoverPct(lm, vw, vh, targetW, targetH, mirror);
      const nx = mirror ? 1 - lm.x : lm.x;
      return { px: nx * targetW, py: lm.y * targetH, xPct: nx * 100, yPct: lm.y * 100 };
    };

    const leftEye = mapPt(33);
    const rightEye = mapPt(263);
    const noseBridge = mapPt(168);
    const forehead = mapPt(10);
    const chin = mapPt(152);

    // Ensure consistent left-to-right ordering for roll calculation even when mirrored
    const pA = leftEye.px <= rightEye.px ? leftEye : rightEye;
    const pB = leftEye.px <= rightEye.px ? rightEye : leftEye;
    const dx = pB.px - pA.px;
    const dy = pB.py - pA.py;
    const eyeDistPx = Math.max(24, Math.hypot(dx, dy));
    const rollRad = Math.atan2(dy, dx);
    const rollDeg = (rollRad * 180) / Math.PI;

    const faceHeightPx = Math.max(eyeDistPx * 1.4, Math.hypot(chin.px - forehead.px, chin.py - forehead.py));
    const eyeMidPx = { x: (leftEye.px + rightEye.px) / 2, y: (leftEye.py + rightEye.py) / 2 };

    // Upward head unit vector (perpendicular to eye line)
    const upX = Math.sin(rollRad);
    const upY = -Math.cos(rollRad);

    let ax = eyeMidPx.x;
    let ay = eyeMidPx.y;
    if (spec.anchor === "forehead") {
      ax = forehead.px;
      ay = forehead.py;
    } else if (spec.anchor === "crown") {
      ax = forehead.px + upX * (faceHeightPx * 0.22);
      ay = forehead.py + upY * (faceHeightPx * 0.22);
    } else if (spec.anchor === "eyes") {
      ax = (eyeMidPx.x + noseBridge.px) / 2;
      ay = (eyeMidPx.y + noseBridge.py) / 2;
    }

    // Apply per-accessory vertical offset along the tilted head axis
    ax += upX * (-spec.yOffsetFactor * faceHeightPx * 0.45);
    ay += upY * (-spec.yOffsetFactor * faceHeightPx * 0.45);

    const widthPx = eyeDistPx * spec.widthFactor;
    return {
      px: ax,
      py: ay,
      xPct: (ax / targetW) * 100,
      yPct: (ay / targetH) * 100,
      widthPx,
      rotDeg: rollDeg
    };
  }

  function detectVideoFrame(videoEl, timestampMs) {
    if (!state.landmarker || !videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) {
      return [];
    }
    if (videoEl.currentTime === state.lastVideoTime) {
      return state.lastLandmarks || [];
    }
    state.lastVideoTime = videoEl.currentTime;
    try {
      const result = state.landmarker.detectForVideo(videoEl, timestampMs || performance.now());
      const faces = Array.isArray(result?.faceLandmarks) ? result.faceLandmarks : [];
      state.lastLandmarks = faces;
      return faces;
    } catch {
      return [];
    }
  }

  function drawAccessoryOnCanvas(ctx, spec, pose) {
    if (!spec || !pose) return;
    const img = state.imgCache.get(spec.id);
    if (!img || !img.complete || !img.naturalWidth) return;
    const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
    const w = pose.widthPx;
    const h = w * aspect;
    ctx.save();
    ctx.translate(pose.px, pose.py);
    ctx.rotate((pose.rotDeg * Math.PI) / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  global.StudioFaceTracking = {
    ACCESSORY_SPECS,
    getAccessorySpec,
    preloadAccessoryImages,
    ensureLandmarker,
    detectVideoFrame,
    computeAccessoryPose,
    drawAccessoryOnCanvas,
    getStatus: () => ({ status: state.status, delegate: state.delegateUsed, error: state.errorMsg })
  };
})(typeof window !== "undefined" ? window : globalThis);
