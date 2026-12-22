// =========================================================================
// LIFE APP V3.0 — AUTOMATIC PHOTO DATE, TIME & LOCATION HEADER ENGINE
// Permission-gated Geolocation, free cached OpenStreetMap Nominatim reverse
// geocoding, manual edit support, original timestamp preservation, and crisp
// Canvas header baking for exported photographs.
// =========================================================================

(function (global) {
  const GEOCODE_CACHE_KEY = "life-studio-geocode-cache-v3";
  let lastGeocodeRequestMs = 0;

  function formatDateDisplay(dateInput, format = "DD MMMM YYYY") {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
    if (isNaN(d.getTime())) return "UNKNOWN DATE";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const monthLong = d.toLocaleString("en-US", { month: "long" }).toUpperCase();
    const monthShort = d.toLocaleString("en-US", { month: "short" }).toUpperCase();

    switch (format) {
      case "DD/MM/YYYY":
        return `${dd}/${mm}/${yyyy}`;
      case "YYYY-MM-DD":
        return `${yyyy}-${mm}-${dd}`;
      case "MMM D, YYYY":
        return `${monthShort} ${d.getDate()}, ${yyyy}`;
      case "DD MMMM YYYY":
      default:
        return `${dd} ${monthLong} ${yyyy}`;
    }
  }

  function formatTimeDisplay(dateInput, format = "12h") {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
    if (isNaN(d.getTime())) return "00:00";
    if (format === "24h") {
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }
    let hours = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, "0")}:${mins} ${ampm}`;
  }

  function readGeocodeCache() {
    try {
      const parsed = JSON.parse(localStorage.getItem(GEOCODE_CACHE_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeGeocodeCache(cache) {
    try {
      localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
    } catch {}
  }

  function buildLocationFromNominatim(data) {
    if (!data || typeof data !== "object") return "";
    const addr = data.address || {};
    const area = addr.suburb || addr.neighbourhood || addr.quarter || addr.village || addr.town || "";
    const city = addr.city || addr.state_district || addr.county || "";
    const state = addr.state || "";
    const country = addr.country || "";

    const parts = [];
    if (area && area !== city) parts.push(area);
    if (city) parts.push(city);
    if (state && !parts.includes(state)) parts.push(state);
    if (country && !parts.includes(country)) parts.push(country);

    if (parts.length > 0) return parts.join(", ");
    if (typeof data.display_name === "string" && data.display_name.trim()) {
      return data.display_name.split(",").slice(0, 3).map((s) => s.trim()).join(", ");
    }
    return "";
  }

  async function reverseGeocode(lat, lon) {
    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    const cache = readGeocodeCache();
    if (cache[key] && typeof cache[key].label === "string") {
      return { label: cache[key].label, source: "gps-cached" };
    }

    // Polite Nominatim rate limit guard (>= 1.2s between external calls)
    const now = Date.now();
    if (now - lastGeocodeRequestMs < 1200) {
      return {
        label: `Lat ${lat.toFixed(3)}, Lon ${lon.toFixed(3)}`,
        source: "gps-coords"
      };
    }
    lastGeocodeRequestMs = now;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=14&addressdetails=1`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error("Reverse geocode failed");
      const data = await res.json();
      const label = buildLocationFromNominatim(data);
      if (label) {
        cache[key] = { label, at: Date.now() };
        writeGeocodeCache(cache);
        return { label, source: "gps" };
      }
      return { label: "Location unavailable", source: "unavailable" };
    } catch {
      return {
        label: "Location unavailable",
        source: "unavailable"
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function requestUserLocation() {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        resolve({ label: "Location not supported", source: "unsupported", coords: null });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const geo = await reverseGeocode(lat, lon);
          resolve({
            label: geo.label,
            source: geo.source,
            coords: { lat, lon }
          });
        },
        (err) => {
          if (err && err.code === 1) {
            resolve({ label: "Location not shared", source: "denied", coords: null });
          } else {
            resolve({ label: "Location unavailable", source: "unavailable", coords: null });
          }
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    });
  }

  function buildHeaderLines(meta, opts = {}) {
    const showDate = opts.showDate !== false;
    const showTime = opts.showTime !== false;
    const showLocation = opts.showLocation !== false;
    const dateFmt = opts.dateFormat || "DD MMMM YYYY";
    const timeFmt = opts.timeFormat || "12h";
    const capturedAt = meta?.capturedAt || new Date().toISOString();
    const lines = [];

    if (showDate) {
      lines.push(`DATE: ${meta?.displayDateText || formatDateDisplay(capturedAt, dateFmt)}`);
    }
    if (showTime) {
      lines.push(`TIME: ${meta?.displayTimeText || formatTimeDisplay(capturedAt, timeFmt)}`);
    }
    if (showLocation) {
      const loc = String(meta?.locationLabel || "Location not shared").trim() || "Location not shared";
      lines.push(`LOCATION: ${loc}`);
    }
    return lines;
  }

  function renderPhotoHeaderOnCanvas(ctx, width, height, meta, opts = {}) {
    if (!opts.enabled) return;
    const lines = buildHeaderLines(meta, opts);
    if (lines.length === 0) return;

    const position = opts.position === "bottom" ? "bottom" : "top";
    const style = opts.style || "glass-wine";
    const scale = Math.max(0.6, Math.min(2.2, width / 1080));
    const fontSize = Math.round(24 * scale);
    const lineHeight = Math.round(fontSize * 1.48);
    const padX = Math.round(30 * scale);
    const padY = Math.round(20 * scale);
    const barHeight = lines.length * lineHeight + padY * 2;
    const barY = position === "bottom" ? height - barHeight : 0;

    ctx.save();
    if (style === "solid-dark") {
      ctx.fillStyle = "rgba(18, 4, 10, 0.94)";
    } else if (style === "luxury-gold") {
      ctx.fillStyle = "rgba(38, 8, 21, 0.88)";
    } else {
      ctx.fillStyle = "rgba(30, 6, 17, 0.72)";
    }
    ctx.fillRect(0, barY, width, barHeight);

    // Subtle gold accent border line
    ctx.fillStyle = style === "luxury-gold" ? "#E5C158" : "rgba(212, 175, 55, 0.8)";
    const ruleY = position === "bottom" ? barY : barY + barHeight - Math.max(2, Math.round(3 * scale));
    ctx.fillRect(0, ruleY, width, Math.max(2, Math.round(3 * scale)));

    ctx.font = `600 ${fontSize}px Inter, -apple-system, sans-serif`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    lines.forEach((line, idx) => {
      const colonIdx = line.indexOf(":");
      const y = barY + padY + idx * lineHeight;
      if (colonIdx !== -1) {
        const label = line.slice(0, colonIdx + 1);
        const value = line.slice(colonIdx + 1).trim();
        ctx.fillStyle = "#F3D17A";
        ctx.fillText(label, padX, y);
        const labelWidth = ctx.measureText(label + " ").width;
        ctx.fillStyle = "#FFF8F0";
        const maxValWidth = Math.max(100, width - padX * 2 - labelWidth);
        ctx.fillText(value, padX + labelWidth, y, maxValWidth);
      } else {
        ctx.fillStyle = "#FFF8F0";
        ctx.fillText(line, padX, y, width - padX * 2);
      }
    });

    ctx.restore();
  }

  global.StudioHeader = {
    formatDateDisplay,
    formatTimeDisplay,
    requestUserLocation,
    reverseGeocode,
    buildHeaderLines,
    renderPhotoHeaderOnCanvas
  };
})(typeof window !== "undefined" ? window : globalThis);
