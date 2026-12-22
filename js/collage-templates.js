// =========================================================================
// LIFE APP — 12 PREMIUM ROMANTIC LOVE COLLAGE TEMPLATES (CANVAS ENGINE)
// Genuine distinct layouts & vector artwork: heart clips, polaroid frames,
// scrapbook tape, chronological timeline, luxury double-gold frames,
// rose corner garlands, and a parchment love-letter panel.
// =========================================================================

(function (global) {
  "use strict";

  const ROMANTIC_TEMPLATES = [
    { id: "heart-shape", label: "Heart Shape Collage", maxPhotos: 9, defaultTitle: "Our Love In One Heart" },
    { id: "our-love-story", label: "Our Love Story", maxPhotos: 6, defaultTitle: "Our Love Story" },
    { id: "two-hearts", label: "Two Hearts Together", maxPhotos: 2, defaultTitle: "Two Hearts, One Soul" },
    { id: "romantic-polaroid", label: "Romantic Polaroid", maxPhotos: 6, defaultTitle: "Sweetest Polaroids" },
    { id: "love-scrapbook", label: "Love Scrapbook", maxPhotos: 6, defaultTitle: "Our Love Scrapbook" },
    { id: "memories-timeline", label: "Memories Timeline", maxPhotos: 6, defaultTitle: "Memories Timeline" },
    { id: "forever-together", label: "Forever Together", maxPhotos: 5, defaultTitle: "Forever Together" },
    { id: "romantic-photo-grid", label: "Romantic Photo Grid", maxPhotos: 9, defaultTitle: "Our Beautiful Memories" },
    { id: "love-letter-collage", label: "Love Letter Collage", maxPhotos: 4, defaultTitle: "A Letter From My Heart" },
    { id: "golden-memories", label: "Golden Memories", maxPhotos: 6, defaultTitle: "Golden Memories" },
    { id: "rose-garden", label: "Rose Garden", maxPhotos: 6, defaultTitle: "In Our Rose Garden" },
    { id: "our-beautiful-moments", label: "Our Beautiful Moments", maxPhotos: 9, defaultTitle: "Our Beautiful Moments" }
  ];

  const OPTIONAL_CAPTIONS = [
    "",
    "Our Beautiful Memories",
    "Together Forever",
    "Every Moment Matters",
    "Our Little World",
    "Made of Memories"
  ];

  // ---- Vector Helpers ----
  function traceHeart(ctx, cx, cy, size) {
    const s = size;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.36);
    ctx.bezierCurveTo(cx - s * 0.56, cy - s * 0.02, cx - s * 0.58, cy - s * 0.54, cx, cy - s * 0.24);
    ctx.bezierCurveTo(cx + s * 0.58, cy - s * 0.54, cx + s * 0.56, cy - s * 0.02, cx, cy + s * 0.36);
    ctx.closePath();
  }

  function traceRounded(ctx, x, y, w, h, r) {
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

  function drawCover(ctx, img, x, y, w, h, zoom = 1, panX = 0, panY = 0) {
    if (!img) return;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const cellA = w / Math.max(1, h);
    const imgA = iw / Math.max(1, ih);
    let sw = iw, sh = ih;
    if (imgA > cellA) sw = ih * cellA;
    else sh = iw / cellA;
    sw /= Math.max(1, zoom);
    sh /= Math.max(1, zoom);
    const maxX = (iw - sw) / 2;
    const maxY = (ih - sh) / 2;
    const sx = Math.max(0, Math.min(iw - sw, maxX + panX * maxX));
    const sy = Math.max(0, Math.min(ih - sh, maxY + panY * maxY));
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawTinyHeart(ctx, cx, cy, s, fill) {
    ctx.save();
    traceHeart(ctx, cx, cy, s);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function drawTape(ctx, x, y, w, h, angleDeg, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.fillStyle = color || "rgba(243, 209, 122, 0.45)";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawRoseCluster(ctx, cx, cy, scale = 1, flipX = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale * flipX, scale);
    // Leaves
    ctx.fillStyle = "rgba(86, 130, 89, 0.72)";
    [[-34, 18, -0.6], [34, 18, 0.6], [0, 34, 1.5]].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    // Petals
    const petals = ["#8e2245", "#b8325c", "#e0648a", "#f5a4bc"];
    [28, 21, 14, 7].forEach((rad, i) => {
      ctx.fillStyle = petals[i];
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5 + i * 0.4;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * rad * 0.42, Math.sin(ang) * rad * 0.42, rad * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawTitleBanner(ctx, W, y, title, message, textColor, showDate, dateStr, timeStr, decor) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (title) {
      ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif';
      ctx.fillStyle = textColor || "#F3D17A";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 8;
      ctx.fillText(title, W / 2, y, W - 120);
      ctx.shadowBlur = 0;
    }
    if (decor) {
      ctx.strokeStyle = "rgba(243,209,122,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 140, y + 30);
      ctx.lineTo(W / 2 - 22, y + 30);
      ctx.moveTo(W / 2 + 22, y + 30);
      ctx.lineTo(W / 2 + 140, y + 30);
      ctx.stroke();
      drawTinyHeart(ctx, W / 2, y + 31, 16, "#E0648A");
    }
    if (message) {
      ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = "rgba(255, 248, 240, 0.9)";
      ctx.fillText(message, W / 2, y + 58, W - 140);
    }
    if (showDate && (dateStr || timeStr)) {
      ctx.font = '600 17px Inter, sans-serif';
      ctx.fillStyle = "rgba(243, 209, 122, 0.88)";
      const label = [dateStr, timeStr].filter(Boolean).join(" · ");
      ctx.fillText(label, W / 2, y + (message ? 86 : 56), W - 140);
    }
    ctx.restore();
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 8);
  }

  // ---- Main Render Entry ----
  function renderRomanticCollage(canvas, items, opts = {}) {
    if (!canvas) return [];
    const W = 1080, H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const tplId = opts.templateId || "heart-shape";
    const gap = Number(opts.spacing ?? 14);
    const border = Number(opts.border ?? 20);
    const radius = Number(opts.radius ?? 16);
    const decor = opts.decor !== false;
    const textColor = opts.textColor || "#F3D17A";
    const title = String(opts.title || "").trim();
    const message = String(opts.message || "").trim();
    const showDate = Boolean(opts.showDate);
    const dateStr = opts.dateStr || "";
    const timeStr = opts.timeStr || "";
    const selectedIdx = typeof opts.selectedIdx === "number" ? opts.selectedIdx : -1;

    // 1. Background
    if (opts.bgImg) {
      drawCover(ctx, opts.bgImg, 0, 0, W, H, 1, 0, 0);
      ctx.fillStyle = "rgba(18, 3, 10, 0.35)";
      ctx.fillRect(0, 0, W, H);
    } else if (opts.gradientColors && opts.gradientColors.length >= 2) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      opts.gradientColors.forEach((c, i) => g.addColorStop(i / (opts.gradientColors.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = opts.bgColor || "#240713";
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle luxury ambient glow
    const ag = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 620);
    ag.addColorStop(0, "rgba(212,175,55,0.10)");
    ag.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, W, H);

    // Track clickable hitboxes for direct drag/reposition
    const hitboxes = [];
    const safeItems = Array.isArray(items) ? items : [];
    const drawSelectedRing = (x, y, w, h, r) => {
      ctx.save();
      traceRounded(ctx, x, y, w, h, r);
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#F3D17A";
      ctx.stroke();
      ctx.restore();
    };

    const topPad = title ? 155 : border + 24;
    const botPad = (message || showDate) ? 95 : border + 24;
    const availH = H - topPad - botPad;
    const availW = W - border * 2 - 48;
    const startX = border + 24;

    if (title || message || showDate) {
      drawTitleBanner(ctx, W, 62, title, message, textColor, showDate, dateStr, timeStr, decor);
    }

    // ---- 1. HEART SHAPE COLLAGE ----
    if (tplId === "heart-shape") {
      if (decor) {
        traceHeart(ctx, W / 2, H / 2 + 52, 860);
        ctx.strokeStyle = "rgba(243,209,122,0.5)";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      const slotsByCount = {
        2: [[0.34, 0.45], [0.66, 0.45]],
        3: [[0.34, 0.37], [0.66, 0.37], [0.50, 0.63]],
        4: [[0.32, 0.37], [0.68, 0.37], [0.37, 0.60], [0.63, 0.60]],
        5: [[0.32, 0.35], [0.68, 0.35], [0.23, 0.56], [0.50, 0.52], [0.77, 0.56]],
        6: [[0.33, 0.32], [0.67, 0.32], [0.24, 0.52], [0.50, 0.49], [0.76, 0.52], [0.50, 0.72]]
      };
      const slots = slotsByCount[safeItems.length] || [
        [0.34, 0.28], [0.66, 0.28],
        [0.20, 0.46], [0.50, 0.42], [0.80, 0.46],
        [0.31, 0.64], [0.69, 0.64],
        [0.50, 0.78], [0.50, 0.56]
      ];
      const count = Math.min(safeItems.length, slots.length);
      const heartSize = count <= 2 ? 360 : count <= 4 ? 320 : count <= 6 ? 255 : 215;
      for (let i = 0; i < count; i++) {
        const it = safeItems[i];
        const cx = slots[i][0] * W;
        const cy = slots[i][1] * H + 40;
        ctx.save();
        traceHeart(ctx, cx, cy, heartSize);
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#3a0d20";
        ctx.fill();
        ctx.clip();
        drawCover(ctx, it.img, cx - heartSize * 0.6, cy - heartSize * 0.55, heartSize * 1.2, heartSize * 1.0, it.zoom || 1, it.panX || 0, it.panY || 0);
        ctx.restore();
        ctx.save();
        traceHeart(ctx, cx, cy, heartSize);
        ctx.lineWidth = i === selectedIdx ? 6 : 3;
        ctx.strokeStyle = i === selectedIdx ? "#F3D17A" : "rgba(243,209,122,0.75)";
        ctx.stroke();
        ctx.restore();
        hitboxes.push({ idx: i, x: cx - heartSize * 0.5, y: cy - heartSize * 0.45, w: heartSize, h: heartSize * 0.85 });
      }
      if (decor) {
        drawTinyHeart(ctx, 110, 220, 28, "rgba(224,100,138,0.65)");
        drawTinyHeart(ctx, W - 110, 220, 28, "rgba(224,100,138,0.65)");
        drawTinyHeart(ctx, 130, H - 150, 22, "rgba(243,209,122,0.55)");
        drawTinyHeart(ctx, W - 130, H - 150, 22, "rgba(243,209,122,0.55)");
      }
    }

    // ---- 2. TWO HEARTS TOGETHER ----
    else if (tplId === "two-hearts") {
      const hs = 490;
      const centers = [[W * 0.31, H * 0.56], [W * 0.69, H * 0.56]];
      for (let i = 0; i < Math.min(safeItems.length, 2); i++) {
        const it = safeItems[i];
        const [cx, cy] = centers[i];
        ctx.save();
        traceHeart(ctx, cx, cy, hs);
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#3a0b1d";
        ctx.fill();
        ctx.clip();
        drawCover(ctx, it.img, cx - hs * 0.58, cy - hs * 0.55, hs * 1.16, hs * 0.98, it.zoom || 1, it.panX || 0, it.panY || 0);
        ctx.restore();
        ctx.save();
        traceHeart(ctx, cx, cy, hs);
        ctx.lineWidth = i === selectedIdx ? 8 : 5;
        ctx.strokeStyle = i === selectedIdx ? "#fff2c6" : "#F3D17A";
        ctx.stroke();
        ctx.restore();
        hitboxes.push({ idx: i, x: cx - hs * 0.5, y: cy - hs * 0.45, w: hs, h: hs * 0.85 });
      }
      if (decor) {
        drawTinyHeart(ctx, W / 2, H * 0.56, 86, "#d4af37");
        drawTinyHeart(ctx, W / 2, H * 0.56, 62, "#9d1f49");
        drawTinyHeart(ctx, W / 2, H * 0.56, 30, "#fff2c6");
      }
    }

    // ---- 3. OUR LOVE STORY ----
    else if (tplId === "our-love-story") {
      const count = Math.min(safeItems.length, 6);
      const cols = count <= 2 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const cw = (availW - gap * (cols - 1)) / cols;
      const ch = (availH - gap * (rows - 1)) / rows;
      for (let i = 0; i < count; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = startX + c * (cw + gap);
        const y = topPad + r * (ch + gap);
        ctx.save();
        traceRounded(ctx, x, y, cw, ch, radius);
        ctx.fillStyle = "#fff8f0";
        ctx.fill();
        const pad = 10;
        traceRounded(ctx, x + pad, y + pad, cw - pad * 2, ch - 52, Math.max(4, radius - 4));
        ctx.clip();
        drawCover(ctx, safeItems[i].img, x + pad, y + pad, cw - pad * 2, ch - 52, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        // Story chapter caption strip
        ctx.fillStyle = "#3b0d20";
        ctx.font = 'italic 700 18px "Playfair Display", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText(`Chapter ${i + 1}`, x + cw / 2, y + ch - 20);
        if (i === selectedIdx) drawSelectedRing(x, y, cw, ch, radius);
        hitboxes.push({ idx: i, x, y, w: cw, h: ch });
      }
    }

    // ---- 4. ROMANTIC POLAROID ----
    else if (tplId === "romantic-polaroid") {
      const count = Math.min(safeItems.length, 6);
      const cols = count <= 2 ? 2 : count <= 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const slotW = availW / cols;
      const slotH = availH / rows;
      const pw = Math.min(slotW - 28, 360);
      const ph = Math.min(slotH - 22, pw * 1.16);
      for (let i = 0; i < count; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const cx = startX + c * slotW + slotW / 2;
        const cy = topPad + r * slotH + slotH / 2;
        const rot = ((i % 2 === 0 ? -1 : 1) * (3 + (i % 3) * 1.8));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.shadowColor = "rgba(0,0,0,0.48)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#fffcf6";
        ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        ctx.shadowBlur = 0;
        const ip = 14;
        const ih = ph - 68;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-pw / 2 + ip, -ph / 2 + ip, pw - ip * 2, ih);
        ctx.clip();
        drawCover(ctx, safeItems[i].img, -pw / 2 + ip, -ph / 2 + ip, pw - ip * 2, ih, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        if (decor) drawTape(ctx, 0, -ph / 2 - 2, 74, 22, -rot * 0.4, "rgba(243,209,122,0.52)");
        ctx.fillStyle = "#4c142c";
        ctx.font = 'italic 600 18px "Marck Script", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText(safeItems[i].caption || `Memory #${i + 1}`, 0, ph / 2 - 24, pw - 32);
        if (i === selectedIdx) {
          ctx.lineWidth = 4; ctx.strokeStyle = "#F3D17A";
          ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
        }
        ctx.restore();
        hitboxes.push({ idx: i, x: cx - pw / 2, y: cy - ph / 2, w: pw, h: ph });
      }
    }

    // ---- 5. LOVE SCRAPBOOK ----
    else if (tplId === "love-scrapbook") {
      // Soft craft paper frame
      ctx.save();
      traceRounded(ctx, startX - 8, topPad - 8, availW + 16, availH + 16, 18);
      ctx.fillStyle = "rgba(255, 244, 232, 0.08)";
      ctx.fill();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = "rgba(243,209,122,0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      const presets = [
        [0.06, 0.04, 0.46, 0.48, -4],
        [0.48, 0.02, 0.46, 0.46, 5],
        [0.08, 0.50, 0.42, 0.46, 4],
        [0.48, 0.48, 0.46, 0.46, -3],
        [0.28, 0.26, 0.44, 0.44, 2],
        [0.18, 0.14, 0.36, 0.36, -6]
      ];
      for (let i = 0; i < Math.min(safeItems.length, presets.length); i++) {
        const [fx, fy, fw, fh, rot] = presets[i];
        const x = startX + fx * availW;
        const y = topPad + fy * availH;
        const w = fw * availW;
        const h = fh * availH;
        const cx = x + w / 2, cy = y + h / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.shadowColor = "rgba(0,0,0,0.46)";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#fdf6eb";
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.shadowBlur = 0;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 42);
        ctx.clip();
        drawCover(ctx, safeItems[i].img, -w / 2 + 12, -h / 2 + 12, w - 24, h - 42, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        if (decor) {
          drawTape(ctx, -w / 2 + 24, -h / 2 + 4, 62, 18, -32, "rgba(243,209,122,0.58)");
          drawTape(ctx, w / 2 - 24, -h / 2 + 4, 62, 18, 32, "rgba(232,126,161,0.48)");
        }
        if (i === selectedIdx) { ctx.lineWidth = 4; ctx.strokeStyle = "#F3D17A"; ctx.strokeRect(-w / 2, -h / 2, w, h); }
        ctx.restore();
        hitboxes.push({ idx: i, x, y, w, h });
      }
    }

    // ---- 6. MEMORIES TIMELINE ----
    else if (tplId === "memories-timeline") {
      // Chronological sort when capturedAt exists
      const sorted = safeItems.map((it, origIdx) => ({ it, origIdx })).sort((a, b) =>
        String(a.it.capturedAt || "").localeCompare(String(b.it.capturedAt || ""))
      ).slice(0, 6);
      const count = sorted.length;
      const spineX = W / 2;
      if (decor) {
        ctx.strokeStyle = "rgba(243,209,122,0.75)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(spineX, topPad + 10);
        ctx.lineTo(spineX, topPad + availH - 10);
        ctx.stroke();
      }
      const rowH = count > 0 ? availH / count : availH;
      sorted.forEach(({ it, origIdx }, row) => {
        const leftSide = row % 2 === 0;
        const pw = availW * 0.41;
        const ph = Math.min(rowH - 16, 220);
        const x = leftSide ? spineX - 42 - pw : spineX + 42;
        const y = topPad + row * rowH + (rowH - ph) / 2;
        ctx.save();
        traceRounded(ctx, x, y, pw, ph, 14);
        ctx.clip();
        drawCover(ctx, it.img, x, y, pw, ph, it.zoom || 1, it.panX || 0, it.panY || 0);
        ctx.restore();
        ctx.save();
        traceRounded(ctx, x, y, pw, ph, 14);
        ctx.lineWidth = origIdx === selectedIdx ? 5 : 2.5;
        ctx.strokeStyle = "#F3D17A";
        ctx.stroke();
        ctx.restore();
        if (decor) {
          ctx.fillStyle = "#F3D17A";
          ctx.beginPath();
          ctx.arc(spineX, y + ph / 2, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        // Date label on opposite side
        const dLabel = it.capturedAt ? new Date(it.capturedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : `Moment ${row + 1}`;
        ctx.fillStyle = "#fff8f0";
        ctx.font = '600 20px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = leftSide ? "left" : "right";
        ctx.fillText(dLabel, leftSide ? spineX + 28 : spineX - 28, y + ph / 2 + 6);
        hitboxes.push({ idx: origIdx, x, y, w: pw, h: ph });
      });
    }

    // ---- 7. FOREVER TOGETHER ----
    else if (tplId === "forever-together") {
      const count = Math.min(safeItems.length, 5);
      if (count >= 1) {
        const heroH = availH * 0.66 - gap / 2;
        ctx.save();
        traceRounded(ctx, startX, topPad, availW, heroH, radius + 4);
        ctx.clip();
        drawCover(ctx, safeItems[0].img, startX, topPad, availW, heroH, safeItems[0].zoom || 1, safeItems[0].panX || 0, safeItems[0].panY || 0);
        ctx.restore();
        ctx.save();
        traceRounded(ctx, startX, topPad, availW, heroH, radius + 4);
        ctx.lineWidth = selectedIdx === 0 ? 6 : 3; ctx.strokeStyle = "#F3D17A"; ctx.stroke();
        ctx.restore();
        hitboxes.push({ idx: 0, x: startX, y: topPad, w: availW, h: heroH });

        const rest = count - 1;
        if (rest > 0) {
          const rw = (availW - gap * (rest - 1)) / rest;
          const ry = topPad + heroH + gap;
          const rh = availH - heroH - gap;
          for (let i = 1; i < count; i++) {
            const rx = startX + (i - 1) * (rw + gap);
            ctx.save();
            traceRounded(ctx, rx, ry, rw, rh, radius);
            ctx.clip();
            drawCover(ctx, safeItems[i].img, rx, ry, rw, rh, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
            ctx.restore();
            if (i === selectedIdx) drawSelectedRing(rx, ry, rw, rh, radius);
            hitboxes.push({ idx: i, x: rx, y: ry, w: rw, h: rh });
          }
        }
      }
    }

    // ---- 8. ROMANTIC PHOTO GRID ----
    else if (tplId === "romantic-photo-grid") {
      const count = Math.min(safeItems.length, 9);
      const cols = count <= 2 ? 2 : count <= 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const cw = (availW - gap * (cols - 1)) / cols;
      const ch = (availH - gap * (rows - 1)) / rows;
      for (let i = 0; i < count; i++) {
        const x = startX + (i % cols) * (cw + gap);
        const y = topPad + Math.floor(i / cols) * (ch + gap);
        ctx.save();
        traceRounded(ctx, x, y, cw, ch, radius);
        ctx.clip();
        drawCover(ctx, safeItems[i].img, x, y, cw, ch, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        ctx.save();
        traceRounded(ctx, x, y, cw, ch, radius);
        ctx.lineWidth = i === selectedIdx ? 5 : 2;
        ctx.strokeStyle = i === selectedIdx ? "#fff2c6" : "rgba(243,209,122,0.55)";
        ctx.stroke();
        ctx.restore();
        if (decor) drawTinyHeart(ctx, x + cw - 20, y + 22, 20, "rgba(224,100,138,0.85)");
        hitboxes.push({ idx: i, x, y, w: cw, h: ch });
      }
    }

    // ---- 9. LOVE LETTER COLLAGE ----
    else if (tplId === "love-letter-collage") {
      // Left: parchment letter card; Right: vertical stacked photo frames
      const lw = availW * 0.46;
      const lx = startX;
      ctx.save();
      traceRounded(ctx, lx, topPad, lw, availH, 16);
      ctx.fillStyle = "#fcf5e8";
      ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#4d1129";
      ctx.textAlign = "left";
      ctx.font = 'italic 700 28px "Playfair Display", Georgia, serif';
      ctx.fillText(title || "Dearest Love,", lx + 28, topPad + 54, lw - 56);
      ctx.strokeStyle = "rgba(212,175,55,0.65)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(lx + 28, topPad + 74); ctx.lineTo(lx + lw - 28, topPad + 74); ctx.stroke();
      ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = "#3b1725";
      const bodyMsg = message || "Every single photo here holds a quiet heartbeat we shared together. Thank you for being my home and my forever.";
      const lines = wrapLines(ctx, bodyMsg, lw - 56);
      lines.forEach((ln, idx) => ctx.fillText(ln, lx + 28, topPad + 118 + idx * 34));
      if (showDate && (dateStr || timeStr)) {
        ctx.font = '600 16px Inter, sans-serif';
        ctx.fillStyle = "#8e2b4f";
        ctx.fillText([dateStr, timeStr].filter(Boolean).join(" · "), lx + 28, topPad + availH - 72, lw - 56);
      }
      ctx.font = 'italic 700 22px "Marck Script", Georgia, serif';
      ctx.fillStyle = "#7a1f42";
      ctx.fillText("Always yours ♡", lx + 28, topPad + availH - 34);
      ctx.restore();

      const rx = startX + lw + gap + 8;
      const rw = availW - lw - gap - 8;
      const count = Math.min(safeItems.length, 4);
      const ph = count > 0 ? (availH - gap * (count - 1)) / count : availH;
      for (let i = 0; i < count; i++) {
        const py = topPad + i * (ph + gap);
        ctx.save();
        traceRounded(ctx, rx, py, rw, ph, 12);
        ctx.clip();
        drawCover(ctx, safeItems[i].img, rx, py, rw, ph, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        if (i === selectedIdx) drawSelectedRing(rx, py, rw, ph, 12);
        hitboxes.push({ idx: i, x: rx, y: py, w: rw, h: ph });
      }
    }

    // ---- 10. GOLDEN MEMORIES ----
    else if (tplId === "golden-memories") {
      if (decor) {
        ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 4;
        ctx.strokeRect(24, 24, W - 48, H - 48);
        ctx.strokeStyle = "rgba(243,209,122,0.55)"; ctx.lineWidth = 1.5;
        ctx.strokeRect(36, 36, W - 72, H - 72);
      }
      const count = Math.min(safeItems.length, 6);
      const cols = count <= 2 ? 2 : count <= 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const cw = (availW - gap * (cols - 1)) / cols;
      const ch = (availH - gap * (rows - 1)) / rows;
      for (let i = 0; i < count; i++) {
        const x = startX + (i % cols) * (cw + gap);
        const y = topPad + Math.floor(i / cols) * (ch + gap);
        ctx.save();
        ctx.fillStyle = "#19040d";
        ctx.fillRect(x, y, cw, ch);
        ctx.save();
        ctx.beginPath(); ctx.rect(x + 10, y + 10, cw - 20, ch - 20); ctx.clip();
        drawCover(ctx, safeItems[i].img, x + 10, y + 10, cw - 20, ch - 20, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        ctx.strokeStyle = i === selectedIdx ? "#fff2c6" : "#d4af37"; ctx.lineWidth = 4;
        ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
        ctx.strokeStyle = "rgba(243,209,122,0.6)"; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 9, y + 9, cw - 18, ch - 18);
        ctx.restore();
        hitboxes.push({ idx: i, x, y, w: cw, h: ch });
      }
    }

    // ---- 11. ROSE GARDEN ----
    else if (tplId === "rose-garden") {
      const count = Math.min(safeItems.length, 6);
      const cols = count <= 2 ? 2 : count <= 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const cw = (availW - gap * (cols - 1)) / cols;
      const ch = (availH - gap * (rows - 1)) / rows;
      for (let i = 0; i < count; i++) {
        const x = startX + (i % cols) * (cw + gap);
        const y = topPad + Math.floor(i / cols) * (ch + gap);
        ctx.save();
        traceRounded(ctx, x, y, cw, ch, 26);
        ctx.clip();
        drawCover(ctx, safeItems[i].img, x, y, cw, ch, safeItems[i].zoom || 1, safeItems[i].panX || 0, safeItems[i].panY || 0);
        ctx.restore();
        ctx.save();
        traceRounded(ctx, x, y, cw, ch, 26);
        ctx.lineWidth = i === selectedIdx ? 5 : 3;
        ctx.strokeStyle = i === selectedIdx ? "#fff2c6" : "#f2a7bf";
        ctx.stroke();
        ctx.restore();
        hitboxes.push({ idx: i, x, y, w: cw, h: ch });
      }
      if (decor) {
        drawRoseCluster(ctx, 72, 74, 0.95, 1);
        drawRoseCluster(ctx, W - 72, 74, 0.95, -1);
        drawRoseCluster(ctx, 72, H - 74, 0.95, 1);
        drawRoseCluster(ctx, W - 72, H - 74, 0.95, -1);
      }
    }

    // ---- 12. OUR BEAUTIFUL MOMENTS (FREESTYLE) ----
    else {
      safeItems.forEach((it, idx) => {
        const fx = typeof it.fx === "number" ? it.fx : 0.05 + (idx % 3) * 0.3;
        const fy = typeof it.fy === "number" ? it.fy : 0.05 + Math.floor(idx / 3) * 0.28;
        const fw = typeof it.fw === "number" ? it.fw : 0.36;
        const fh = typeof it.fh === "number" ? it.fh : 0.34;
        const x = startX + fx * availW;
        const y = topPad + fy * availH;
        const w = fw * availW;
        const h = fh * availH;
        const cx = x + w / 2, cy = y + h / 2;
        const rot = it.rot || 0;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14;
        traceRounded(ctx, -w / 2, -h / 2, w, h, radius);
        ctx.fillStyle = "#fff8f0"; ctx.fill();
        ctx.shadowBlur = 0;
        ctx.save();
        traceRounded(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, Math.max(4, radius - 4));
        ctx.clip();
        drawCover(ctx, it.img, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, it.zoom || 1, it.panX || 0, it.panY || 0);
        ctx.restore();
        if (idx === selectedIdx) {
          traceRounded(ctx, -w / 2, -h / 2, w, h, radius);
          ctx.lineWidth = 5; ctx.strokeStyle = "#F3D17A"; ctx.stroke();
        }
        ctx.restore();
        hitboxes.push({ idx, x, y, w, h });
      });
    }

    return hitboxes;
  }

  global.CollageTemplates = {
    ROMANTIC_TEMPLATES,
    OPTIONAL_CAPTIONS,
    renderRomanticCollage
  };
})(typeof window !== "undefined" ? window : globalThis);
