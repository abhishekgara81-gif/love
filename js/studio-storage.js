// =========================================================================
// LIFE APP V3.0 — CREATIVE STUDIO INDEXEDDB STORAGE ENGINE
// Zero external dependencies. Preserves original, edited, and collage photos
// separately inside browser IndexedDB without overwriting V2.0 gallery data.
// =========================================================================

(function (global) {
  const DB_NAME = "life-creative-studio-v3";
  const DB_VERSION = 1;
  const PHOTOS_STORE = "photos";
  const ALBUMS_STORE = "albums";
  const BUILTIN_META_KEY = "life-studio-builtin-meta-v3";

  let dbPromise = null;
  let memoryFallback = {
    photos: new Map(),
    albums: new Map()
  };
  let usingMemoryFallback = false;

  function openStudioDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === "undefined") {
        usingMemoryFallback = true;
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(PHOTOS_STORE)) {
            const store = db.createObjectStore(PHOTOS_STORE, { keyPath: "id" });
            store.createIndex("createdAt", "createdAt", { unique: false });
            store.createIndex("type", "type", { unique: false });
            store.createIndex("albumId", "albumId", { unique: false });
          }
          if (!db.objectStoreNames.contains(ALBUMS_STORE)) {
            db.createObjectStore(ALBUMS_STORE, { keyPath: "id" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          usingMemoryFallback = true;
          resolve(null);
        };
      } catch {
        usingMemoryFallback = true;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function estimateDataUrlBytes(dataUrl) {
    if (typeof dataUrl !== "string") return 0;
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx === -1) return dataUrl.length;
    const b64Len = dataUrl.length - commaIdx - 1;
    return Math.round((b64Len * 3) / 4);
  }

  // Metadata overrides for built-in / cloud photos (favorites & album assignment)
  // Never mutates or deletes original built-in or cloud photos.
  function readExternalMeta() {
    try {
      const parsed = JSON.parse(localStorage.getItem(BUILTIN_META_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeExternalMeta(meta) {
    try {
      localStorage.setItem(BUILTIN_META_KEY, JSON.stringify(meta));
    } catch {}
  }

  function setExternalPhotoMeta(id, patch) {
    const meta = readExternalMeta();
    meta[id] = { ...(meta[id] || {}), ...patch };
    writeExternalMeta(meta);
    return meta[id];
  }

  function getExternalPhotoMeta(id) {
    const meta = readExternalMeta();
    return meta[id] || {};
  }

  async function savePhoto(record) {
    if (!record || typeof record !== "object" || !record.dataUrl) {
      throw new Error("Invalid photo record");
    }
    const clean = {
      id: record.id || `studio-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: String(record.name || "Captured Memory").trim().slice(0, 120),
      type: ["original", "edited", "collage"].includes(record.type) ? record.type : "original",
      originalPhotoId: record.originalPhotoId || null,
      albumId: record.albumId || null,
      favorite: Boolean(record.favorite),
      dataUrl: record.dataUrl,
      mimeType: record.mimeType || "image/jpeg",
      width: Number(record.width) || 0,
      height: Number(record.height) || 0,
      sizeBytes: Number(record.sizeBytes) || estimateDataUrlBytes(record.dataUrl),
      capturedAt: record.capturedAt || new Date().toISOString(),
      displayDateText: record.displayDateText || "",
      displayTimeText: record.displayTimeText || "",
      locationLabel: String(record.locationLabel || "Location not shared").slice(0, 180),
      locationSource: record.locationSource || "none",
      hasHeader: Boolean(record.hasHeader),
      filterUsed: String(record.filterUsed || "Natural").slice(0, 40),
      createdAt: record.createdAt || new Date().toISOString()
    };

    const db = await openStudioDB();
    if (!db) {
      memoryFallback.photos.set(clean.id, clean);
      return clean;
    }

    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(PHOTOS_STORE, "readwrite");
        tx.objectStore(PHOTOS_STORE).put(clean);
        tx.oncomplete = () => resolve(clean);
        tx.onerror = () => reject(tx.error || new Error("Could not save photo to device storage"));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function updatePhoto(id, patch) {
    const existing = await getPhoto(id);
    if (!existing) {
      setExternalPhotoMeta(id, patch);
      return null;
    }
    const updated = { ...existing, ...patch, id: existing.id, capturedAt: existing.capturedAt };
    const db = await openStudioDB();
    if (!db) {
      memoryFallback.photos.set(updated.id, updated);
      return updated;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTOS_STORE, "readwrite");
      tx.objectStore(PHOTOS_STORE).put(updated);
      tx.oncomplete = () => resolve(updated);
      tx.onerror = () => reject(tx.error || new Error("Failed to update photo"));
    });
  }

  async function getPhoto(id) {
    const db = await openStudioDB();
    if (!db) return memoryFallback.photos.get(id) || null;
    return new Promise((resolve) => {
      const tx = db.transaction(PHOTOS_STORE, "readonly");
      const req = tx.objectStore(PHOTOS_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function getAllPhotos() {
    const db = await openStudioDB();
    if (!db) {
      return [...memoryFallback.photos.values()].sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt))
      );
    }
    return new Promise((resolve) => {
      const tx = db.transaction(PHOTOS_STORE, "readonly");
      const req = tx.objectStore(PHOTOS_STORE).getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  }

  async function deletePhoto(id) {
    const db = await openStudioDB();
    if (!db) {
      memoryFallback.photos.delete(id);
      return true;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTOS_STORE, "readwrite");
      tx.objectStore(PHOTOS_STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Failed to delete photo"));
    });
  }

  async function getAllAlbums() {
    const db = await openStudioDB();
    if (!db) {
      return [...memoryFallback.albums.values()].sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      );
    }
    return new Promise((resolve) => {
      const tx = db.transaction(ALBUMS_STORE, "readonly");
      const req = tx.objectStore(ALBUMS_STORE).getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  }

  async function saveAlbum(album) {
    const name = String(album?.name || "").trim().slice(0, 60);
    if (!name) throw new Error("Album name is required");
    const clean = {
      id: album.id || `album-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      createdAt: album.createdAt || new Date().toISOString()
    };
    const db = await openStudioDB();
    if (!db) {
      memoryFallback.albums.set(clean.id, clean);
      return clean;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ALBUMS_STORE, "readwrite");
      tx.objectStore(ALBUMS_STORE).put(clean);
      tx.oncomplete = () => resolve(clean);
      tx.onerror = () => reject(tx.error || new Error("Failed to save album"));
    });
  }

  async function deleteAlbum(albumId) {
    const photos = await getAllPhotos();
    for (const p of photos) {
      if (p.albumId === albumId) {
        await updatePhoto(p.id, { albumId: null });
      }
    }
    const meta = readExternalMeta();
    let changed = false;
    for (const [k, v] of Object.entries(meta)) {
      if (v && v.albumId === albumId) {
        v.albumId = null;
        changed = true;
      }
    }
    if (changed) writeExternalMeta(meta);

    const db = await openStudioDB();
    if (!db) {
      memoryFallback.albums.delete(albumId);
      return true;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ALBUMS_STORE, "readwrite");
      tx.objectStore(ALBUMS_STORE).delete(albumId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Failed to delete album"));
    });
  }

  async function getStorageEstimate() {
    const photos = await getAllPhotos();
    const studioBytes = photos.reduce((acc, p) => acc + (Number(p.sizeBytes) || 0), 0);
    let quotaBytes = null;
    let usageBytes = null;
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        quotaBytes = est.quota || null;
        usageBytes = est.usage || null;
      }
    } catch {}
    return {
      photoCount: photos.length,
      studioBytes,
      studioBytesFormatted: formatBytes(studioBytes),
      quotaBytes,
      usageBytes,
      usingMemoryFallback
    };
  }

  global.StudioStorage = {
    openStudioDB,
    savePhoto,
    updatePhoto,
    getPhoto,
    getAllPhotos,
    deletePhoto,
    getAllAlbums,
    saveAlbum,
    deleteAlbum,
    setExternalPhotoMeta,
    getExternalPhotoMeta,
    readExternalMeta,
    getStorageEstimate,
    formatBytes,
    estimateDataUrlBytes
  };
})(typeof window !== "undefined" ? window : globalThis);
