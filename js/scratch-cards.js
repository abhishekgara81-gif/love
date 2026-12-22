// Surprise Date Scratch Cards (10 Coupons) — V2.0
// Safe DOM rendering, responsive DPR canvas, accurate scratch detection & accessible reveal fallback.

const surpriseCouponsPool = [
  {
    icon: "🍨",
    title: "Unlimited Hugs & Midnight Ice Cream Treat",
    subtitle: "No complaints, full pampering guaranteed!"
  },
  {
    icon: "👑",
    title: "1 Full Day: Abhishek Is Your Personal Butler",
    subtitle: "Jo aap kahogi wahi hoga, bina kisi nakhre ke!"
  },
  {
    icon: "🚗",
    title: "Late Night Long Drive & Hot Chai",
    subtitle: "Bas aap, main aur hamari pasandida dhun!"
  },
  {
    icon: "💆‍♀️",
    title: "30-Minute Relaxing Head & Shoulder Massage",
    subtitle: "Aapki saari thakan door karne ka Abhishek ka waada!"
  },
  {
    icon: "🍝",
    title: "Abhishek Cooks Your Favourite Dish / Maggi",
    subtitle: "Special chef service made with 100% love!"
  },
  {
    icon: "📜",
    title: "Personalized Handwritten Love Shayari / Letter",
    subtitle: "Sirf aapke liye likhi hui romantic panktiyan!"
  },
  {
    icon: "📸",
    title: "100-Photo Cute Candid Photoshoot of Muskan",
    subtitle: "Har angle se aapki sundarta capture karne ka coupon!"
  },
  {
    icon: "🍿",
    title: "Cozy Movie & Blanket Date with Zero Distractions",
    subtitle: "Aapki pasand ki movie aur dher saara sukoon!"
  },
  {
    icon: "🕊️",
    title: "1 'Get Out of Any Fight Free' Golden Pass",
    subtitle: "Is card ko dikhate hi Abhishek turant surrender karega!"
  },
  {
    icon: "🎁",
    title: "Surprise Gift on Our Very Next Meeting",
    subtitle: "Aapke aane par ek khaas surprise gift wait karega!"
  }
];

let activeCoupons = [];
let scratchedIndices = new Set();

function shuffleCouponsArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function updateScratchCounter() {
  const counterEl = document.getElementById("scratch-scratched-counter");
  if (counterEl) {
    counterEl.textContent = `${scratchedIndices.size} / ${activeCoupons.length} Revealed`;
  }
}

function initScratchCardsGrid() {
  const container = document.getElementById("scratch-cards-container");
  if (!container) return;

  const pool =
    window.surpriseCouponsPool &&
    Array.isArray(window.surpriseCouponsPool) &&
    window.surpriseCouponsPool.length > 0
      ? window.surpriseCouponsPool
      : surpriseCouponsPool;

  activeCoupons = shuffleCouponsArray(pool);
  scratchedIndices = new Set();
  container.innerHTML = "";
  updateScratchCounter();

  activeCoupons.forEach((coupon, index) => {
    const safeCoupon = coupon && typeof coupon === "object" ? coupon : {};
    const cardBox = document.createElement("div");
    cardBox.className = "scratch-card-box";
    cardBox.id = `scratch-box-${index}`;

    const heading = document.createElement("h3");
    heading.textContent = `Coupon #${index + 1}`;

    const hint = document.createElement("p");
    hint.textContent = "Scratch foil to unlock this surprise";

    const wrap = document.createElement("div");
    wrap.className = "scratch-canvas-wrap";

    const hidden = document.createElement("div");
    hidden.className = "scratch-hidden-content";
    const iconSpan = document.createElement("span");
    iconSpan.textContent = String(safeCoupon.icon || "🎁");
    const titleStrong = document.createElement("strong");
    titleStrong.textContent = String(safeCoupon.title || "Special Surprise");
    const subSmall = document.createElement("small");
    subSmall.textContent = String(safeCoupon.subtitle || "");
    hidden.append(iconSpan, titleStrong, subSmall);

    const canvas = document.createElement("canvas");
    canvas.className = "scratch-canvas";
    canvas.id = `scratch-canvas-${index}`;
    canvas.setAttribute("aria-label", `Scratch coupon ${index + 1}`);

    wrap.append(hidden, canvas);

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "scratch-reveal-fallback";
    revealBtn.textContent = "Tap to Reveal";
    revealBtn.setAttribute("aria-label", `Reveal coupon ${index + 1}`);

    cardBox.append(heading, hint, wrap, revealBtn);
    container.appendChild(cardBox);

    setupIndividualScratchCanvas(canvas, revealBtn, index);
  });
}

function drawFoilCover(canvas, ctx) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.globalCompositeOperation = "source-over";
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#D4AF37");
  grad.addColorStop(0.35, "#F5DF98");
  grad.addColorStop(0.7, "#C89B2C");
  grad.addColorStop(1, "#8A6114");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.font = "600 14px Inter, sans-serif";
  ctx.fillStyle = "#260514";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Scratch Here to Reveal", w / 2, h / 2);
}

function setupIndividualScratchCanvas(canvas, revealBtn, index) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(240, Math.round(rect.width || 300));
  canvas.height = Math.max(140, Math.round(rect.height || 160));
  drawFoilCover(canvas, ctx);

  canvas.style.touchAction = "none";
  let isScratching = false;
  let strokeCount = 0;

  function revealCoupon() {
    if (scratchedIndices.has(index)) return;
    scratchedIndices.add(index);
    updateScratchCounter();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.pointerEvents = "none";
    canvas.style.opacity = "0";
    if (revealBtn) {
      revealBtn.textContent = "Unlocked";
      revealBtn.disabled = true;
    }

    if (typeof window.playRomanticChime === "function") window.playRomanticChime("glissando");
    if (typeof window.triggerBalloonsAndButterflies === "function") window.triggerBalloonsAndButterflies();

    if (scratchedIndices.size >= activeCoupons.length && typeof window.openModal === "function") {
      setTimeout(() => {
        window.openModal(
          "🎉",
          "All Coupons Unlocked!",
          "Saare date coupons unlock ho gaye hain. Dobara khelne ke liye 'Reshuffle All Cards' button dabayein."
        );
      }, 350);
    }
  }

  function calculateClearedRatio() {
    try {
      const sampleStep = 8;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 4 * sampleStep) {
        total++;
        if (data[i] < 128) transparent++;
      }
      return total > 0 ? transparent / total : 0;
    } catch {
      return 0;
    }
  }

  function scratchAt(clientX, clientY) {
    if (scratchedIndices.has(index)) return;
    const cRect = canvas.getBoundingClientRect();
    if (!cRect.width || !cRect.height) return;
    const scaleX = canvas.width / cRect.width;
    const scaleY = canvas.height / cRect.height;
    const x = (clientX - cRect.left) * scaleX;
    const y = (clientY - cRect.top) * scaleY;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    strokeCount++;
    if (strokeCount % 6 === 0 && calculateClearedRatio() >= 0.4) {
      revealCoupon();
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (scratchedIndices.has(index)) return;
    isScratching = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    scratchAt(e.clientX, e.clientY);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isScratching) return;
    scratchAt(e.clientX, e.clientY);
  });

  const stopScratch = (e) => {
    if (!isScratching) return;
    isScratching = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
    if (!scratchedIndices.has(index) && calculateClearedRatio() >= 0.38) {
      revealCoupon();
    }
  };

  canvas.addEventListener("pointerup", stopScratch);
  canvas.addEventListener("pointercancel", stopScratch);
  revealBtn?.addEventListener("click", revealCoupon);
}

function reshuffleAllScratchCards() {
  if (scratchedIndices.size > 0 && scratchedIndices.size < activeCoupons.length) {
    if (!confirm("Kuch coupons abhi unlock hain. Kya sabko reshuffle karna hai?")) return;
  }
  if (typeof window.playRomanticChime === "function") window.playRomanticChime("bell");
  initScratchCardsGrid();
}

window.reshuffleAllScratchCards = reshuffleAllScratchCards;
window.initScratchCardsGrid = initScratchCardsGrid;
