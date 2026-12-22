// Shared Digital Love Letter (Hamara Sanjha Prem Patra) — V3.2
// Automatic permanent creation & last-updated timestamps (device local timezone),
// romantic dark-wine & gold header, inline edit support preserving createdAt,
// safe DOM rendering, accurate sync status, and confirmation before delete.

const LOCAL_SHARED_LETTER_KEY = "abhishek-muskan-shared-digital-letter-v1";
window.LOCAL_SHARED_LETTER_KEY = LOCAL_SHARED_LETTER_KEY;

const MAX_LETTER_POINT_LENGTH = 600;

function formatLocalDate(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const day = d.getDate();
  const month = d.toLocaleString("en-US", { month: "long" });
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

function formatLocalTime(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${mins} ${ampm}`;
}

function formatLocalDateTime(dateInput) {
  const dt = formatLocalDate(dateInput);
  const tm = formatLocalTime(dateInput);
  if (!dt || !tm) return "";
  return `${dt} · ${tm}`;
}

window.formatRomanticDate = formatLocalDate;
window.formatRomanticTime = formatLocalTime;
window.formatRomanticDateTime = formatLocalDateTime;

const defaultLetterData = {
  createdAt: "2024-06-01T12:00:00.000Z",
  updatedAt: null,
  abhishekPoints: [
    {
      id: "abh-1",
      text: "Muskan, 1 June 2024 se lekar aaj tak meri har saans par sirf aapka naam likha hai. Chahe kitni bhi doori ho, mera dil hamesha aapke paas dhadakta hai.",
      date: "1 June 2024",
      createdAt: "2024-06-01T12:00:00.000Z",
      updatedAt: null
    },
    {
      id: "abh-2",
      text: "Main har roz bhagwan se bas yahi prarthna karta hoon ki aane wale 5 saalon mein aap mere ghar ki dulhan bankar aao aur hum ek pyara sa parivaar banayein.",
      date: "Forever Promise",
      createdAt: null,
      updatedAt: null
    }
  ],
  muskanPoints: [
    {
      id: "mus-1",
      text: "Abhishek, aap mere sabse achhe dost aur sabse pyaare humsafar hain. Aapka saath mere liye duniya ka sabse bada sukoon hai.",
      date: "My Dearest",
      createdAt: null,
      updatedAt: null
    }
  ]
};
window.defaultLetterData = defaultLetterData;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
window.escapeHtml = escapeHtml;

function isValidIso(val) {
  if (typeof val !== "string" || !val.trim()) return false;
  const d = new Date(val);
  return !isNaN(d.getTime());
}

function normalizeLetterPoint(pt, author, idx) {
  if (!pt || typeof pt !== "object") return null;
  const text = typeof pt.text === "string" ? pt.text.trim() : "";
  if (!text) return null;
  const createdAt = isValidIso(pt.createdAt) ? pt.createdAt : null;
  const updatedAt = isValidIso(pt.updatedAt) ? pt.updatedAt : null;
  const dateLabel =
    typeof pt.date === "string" && pt.date.trim()
      ? pt.date.trim().slice(0, 80)
      : createdAt
        ? formatLocalDateTime(createdAt)
        : "Saved";
  return {
    id: typeof pt.id === "string" && pt.id.trim() ? pt.id.trim() : `${author}-${idx}`,
    text: text.slice(0, MAX_LETTER_POINT_LENGTH),
    date: dateLabel,
    createdAt,
    updatedAt
  };
}

function normalizeSharedLetter(raw) {
  if (!raw || typeof raw !== "object") {
    return {
      createdAt: defaultLetterData.createdAt,
      updatedAt: null,
      abhishekPoints: defaultLetterData.abhishekPoints.map((p) => ({ ...p })),
      muskanPoints: defaultLetterData.muskanPoints.map((p) => ({ ...p }))
    };
  }
  const abh = Array.isArray(raw.abhishekPoints)
    ? raw.abhishekPoints.map((p, i) => normalizeLetterPoint(p, "abhishek", i)).filter(Boolean)
    : [];
  const mus = Array.isArray(raw.muskanPoints)
    ? raw.muskanPoints.map((p, i) => normalizeLetterPoint(p, "muskan", i)).filter(Boolean)
    : [];
  return {
    // NEVER invent a brand-new createdAt on read/load — preserve whatever was stored!
    createdAt: isValidIso(raw.createdAt) ? raw.createdAt : null,
    updatedAt: isValidIso(raw.updatedAt) ? raw.updatedAt : null,
    abhishekPoints: abh,
    muskanPoints: mus
  };
}
window.normalizeSharedLetter = normalizeSharedLetter;

function setLetterStatus(message, state = "saved") {
  const el = document.getElementById("shared-letter-status");
  if (!el) return;
  el.textContent = message;
  el.dataset.state = state;
}

function readSharedLetter() {
  try {
    const raw = localStorage.getItem(LOCAL_SHARED_LETTER_KEY);
    if (!raw) {
      return normalizeSharedLetter(null);
    }
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.abhishekPoints) && Array.isArray(parsed.muskanPoints)) {
      return normalizeSharedLetter(parsed);
    }
  } catch {}
  return normalizeSharedLetter(null);
}

async function saveSharedLetter(data) {
  const normalized = normalizeSharedLetter(data);
  try {
    localStorage.setItem(LOCAL_SHARED_LETTER_KEY, JSON.stringify(normalized));
  } catch {
    setLetterStatus("Local save failed", "error");
    return false;
  }

  const syncFn = window.syncLiveSectionToCloud;
  if (typeof syncFn === "function") {
    setLetterStatus("Syncing to cloud…", "syncing");
    const synced = await syncFn("sharedLetter", normalized);
    if (synced) {
      setLetterStatus("Synced to cloud", "saved");
      return true;
    } else {
      setLetterStatus("Saved locally (sync pending)", "local");
      return false;
    }
  }
  setLetterStatus("Saved locally", "local");
  return false;
}

function renderLetterHeader(data) {
  const dateEl = document.getElementById("letter-header-date");
  const timeEl = document.getElementById("letter-header-time");
  const updEl = document.getElementById("letter-header-updated");

  if (data.createdAt) {
    if (dateEl) dateEl.textContent = formatLocalDate(data.createdAt);
    if (timeEl) timeEl.textContent = formatLocalTime(data.createdAt);
  } else {
    // Legacy letter saved before V3.2 has no letter-level createdAt; keep honest without inventing one
    if (dateEl) dateEl.textContent = "Original Letter Preserved";
    if (timeEl) timeEl.textContent = "Timestamp records on next save";
  }

  if (updEl) {
    if (data.updatedAt) {
      updEl.textContent = `Last updated: ${formatLocalDateTime(data.updatedAt)}`;
      updEl.style.display = "block";
    } else {
      updEl.style.display = "none";
    }
  }
}

function renderAuthorPoints(listEl, points, author, bulletChar, emptyText, isMuskan) {
  if (!listEl) return;
  listEl.innerHTML = "";
  if (points.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "letter-empty-hint";
    emptyLi.textContent = emptyText;
    listEl.appendChild(emptyLi);
    return;
  }

  points.forEach((pt, idx) => {
    const li = document.createElement("li");
    li.className = isMuskan ? "letter-point-item point-muskan-style" : "letter-point-item";

    const content = document.createElement("div");
    content.className = "point-content";

    const bullet = document.createElement("span");
    bullet.className = "point-bullet";
    bullet.setAttribute("aria-hidden", "true");
    bullet.textContent = bulletChar;

    const textP = document.createElement("p");
    textP.className = "point-text";
    textP.textContent = pt.text;

    content.append(bullet, textP);

    const footer = document.createElement("div");
    footer.className = "point-footer";

    const metaWrap = document.createElement("div");
    metaWrap.className = "point-meta-wrap";

    const dateEl = document.createElement("small");
    dateEl.className = "point-date";
    dateEl.textContent = pt.createdAt ? formatLocalDateTime(pt.createdAt) : (pt.date || "Saved");
    metaWrap.appendChild(dateEl);

    if (pt.updatedAt) {
      const updEl = document.createElement("small");
      updEl.className = "point-updated";
      updEl.textContent = `Edited: ${formatLocalDateTime(pt.updatedAt)}`;
      metaWrap.appendChild(updEl);
    }

    const actions = document.createElement("div");
    actions.className = "point-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "point-edit-btn";
    editBtn.textContent = "Edit";
    editBtn.setAttribute("aria-label", `Edit ${author} letter point ${idx + 1}`);
    editBtn.addEventListener("click", () => editLetterPoint(author, pt.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "point-del-btn";
    delBtn.textContent = "Remove";
    delBtn.setAttribute("aria-label", `Remove ${author} letter point ${idx + 1}`);
    delBtn.addEventListener("click", () => deleteLetterPoint(author, pt.id));

    actions.append(editBtn, delBtn);
    footer.append(metaWrap, actions);
    li.append(content, footer);
    listEl.appendChild(li);
  });
}

function renderSharedLetter() {
  const data = readSharedLetter();
  renderLetterHeader(data);
  renderAuthorPoints(
    document.getElementById("letter-abhishek-points"),
    data.abhishekPoints,
    "abhishek",
    "♡",
    "Abhishek ne abhi yahan kuch nahi likha hai. Neeche se pehla point jodein.",
    false
  );
  renderAuthorPoints(
    document.getElementById("letter-muskan-points"),
    data.muskanPoints,
    "muskan",
    "✿",
    "Muskan ji ne abhi yahan kuch nahi likha hai. Neeche se pehla point jodein.",
    true
  );
}

async function addLetterPoint(author) {
  const safeAuthor = author === "muskan" ? "muskan" : "abhishek";
  const inputEl = document.getElementById(
    safeAuthor === "abhishek" ? "new-abhishek-point-input" : "new-muskan-point-input"
  );
  if (!inputEl) return;

  const text = inputEl.value.trim();
  if (!text) {
    if (typeof window.showToast === "function") {
      window.showToast("Kripya pehle kuch likhein.", "warning");
    }
    inputEl.focus();
    return;
  }
  if (text.length > MAX_LETTER_POINT_LENGTH) {
    if (typeof window.showToast === "function") {
      window.showToast(`Maximum ${MAX_LETTER_POINT_LENGTH} characters allowed.`, "warning");
    }
    return;
  }

  const data = readSharedLetter();
  const now = new Date();
  const nowIso = now.toISOString();
  const timeStr = formatLocalDateTime(now);

  // Set letter creation time only if it was never recorded yet; always update updatedAt on edit/save
  if (!data.createdAt) {
    data.createdAt = nowIso;
  }
  data.updatedAt = nowIso;

  const newPt = {
    id: `${safeAuthor}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text,
    date: timeStr,
    createdAt: nowIso,
    updatedAt: null
  };

  if (safeAuthor === "abhishek") {
    data.abhishekPoints.push(newPt);
  } else {
    data.muskanPoints.push(newPt);
  }

  try {
    localStorage.setItem(LOCAL_SHARED_LETTER_KEY, JSON.stringify(normalizeSharedLetter(data)));
  } catch {
    setLetterStatus("Local save failed", "error");
    return;
  }
  inputEl.value = "";
  renderSharedLetter();
  const synced = await saveSharedLetter(data);

  if (typeof window.playRomanticChime === "function") window.playRomanticChime("bell");
  if (typeof window.showToast === "function") {
    window.showToast(
      synced ? "Point saved & synced to cloud." : "Point saved locally. Will sync when online.",
      synced ? "success" : "info"
    );
  }
}

async function editLetterPoint(author, pointId) {
  const data = readSharedLetter();
  const key = author === "muskan" ? "muskanPoints" : "abhishekPoints";
  const pt = data[key].find((p) => p.id === pointId);
  if (!pt) return;

  const nextText = prompt("Edit letter entry:", pt.text);
  if (nextText === null) return;
  const trimmed = nextText.trim();
  if (!trimmed || trimmed === pt.text) return;
  if (trimmed.length > MAX_LETTER_POINT_LENGTH) {
    if (typeof window.showToast === "function") {
      window.showToast(`Maximum ${MAX_LETTER_POINT_LENGTH} characters allowed.`, "warning");
    }
    return;
  }

  const nowIso = new Date().toISOString();
  // Preserve original pt.createdAt & data.createdAt strictly!
  pt.text = trimmed;
  pt.updatedAt = nowIso;
  if (!data.createdAt) data.createdAt = pt.createdAt || nowIso;
  data.updatedAt = nowIso;

  try {
    localStorage.setItem(LOCAL_SHARED_LETTER_KEY, JSON.stringify(normalizeSharedLetter(data)));
  } catch {}
  renderSharedLetter();
  const synced = await saveSharedLetter(data);
  if (typeof window.showToast === "function") {
    window.showToast(
      synced ? "Entry updated & synced." : "Entry updated locally (sync pending).",
      synced ? "success" : "info"
    );
  }
}

async function deleteLetterPoint(author, pointIdOrIndex) {
  if (!confirm("Is point ko prem patra se hataana hai?")) return;
  const data = readSharedLetter();
  const key = author === "muskan" ? "muskanPoints" : "abhishekPoints";

  if (typeof pointIdOrIndex === "string") {
    data[key] = data[key].filter((pt) => pt.id !== pointIdOrIndex);
  } else if (typeof pointIdOrIndex === "number") {
    data[key].splice(pointIdOrIndex, 1);
  }
  data.updatedAt = new Date().toISOString();

  try {
    localStorage.setItem(LOCAL_SHARED_LETTER_KEY, JSON.stringify(normalizeSharedLetter(data)));
  } catch {}
  renderSharedLetter();
  const synced = await saveSharedLetter(data);
  if (typeof window.showToast === "function") {
    window.showToast(
      synced ? "Point removed & synced." : "Point removed locally (sync pending).",
      synced ? "info" : "warning"
    );
  }
}

function copySharedLetterText() {
  const data = readSharedLetter();
  let fullText = "OUR SHARED LETTER — ABHISHEK & MUSKAN\n";
  if (data.createdAt) {
    fullText += `${formatLocalDate(data.createdAt)}\n${formatLocalTime(data.createdAt)}\n`;
  }
  if (data.updatedAt) {
    fullText += `Last updated: ${formatLocalDateTime(data.updatedAt)}\n`;
  }
  fullText += "\n=== ABHISHEK KI TARAF SE ===\n";
  if (data.abhishekPoints.length === 0) fullText += "(Khali)\n";
  else {
    data.abhishekPoints.forEach((p, i) => {
      const ts = p.createdAt ? formatLocalDateTime(p.createdAt) : p.date;
      const ed = p.updatedAt ? ` | Edited: ${formatLocalDateTime(p.updatedAt)}` : "";
      fullText += `${i + 1}. ${p.text} (${ts}${ed})\n`;
    });
  }

  fullText += "\n=== MUSKAN JI KI TARAF SE ===\n";
  if (data.muskanPoints.length === 0) fullText += "(Khali)\n";
  else {
    data.muskanPoints.forEach((p, i) => {
      const ts = p.createdAt ? formatLocalDateTime(p.createdAt) : p.date;
      const ed = p.updatedAt ? ` | Edited: ${formatLocalDateTime(p.updatedAt)}` : "";
      fullText += `${i + 1}. ${p.text} (${ts}${ed})\n`;
    });
  }

  fullText += "\n— 1 June 2024 to Forever";

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(fullText)
      .then(() => {
        if (typeof window.showToast === "function") {
          window.showToast("Poora khat copy ho gaya.", "success");
        }
      })
      .catch(() => {
        prompt("Copy letter text:", fullText);
      });
  } else {
    prompt("Copy letter text:", fullText);
  }
}

window.addLetterPoint = addLetterPoint;
window.editLetterPoint = editLetterPoint;
window.deleteLetterPoint = deleteLetterPoint;
window.renderSharedLetter = renderSharedLetter;
window.copySharedLetterText = copySharedLetterText;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderSharedLetter);
} else {
  renderSharedLetter();
}
