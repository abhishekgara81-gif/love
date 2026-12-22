// Shared server-side security utilities for LIFE App V2.0
// Zero hardcoded secrets. All sensitive configuration comes strictly from environment variables.

import crypto from "node:crypto";

export const APP_COOKIE_NAME = "life_app_session";
export const ADMIN_COOKIE_NAME = "life_admin_session";

const APP_SESSION_TTL_SEC = 60 * 60 * 24; // 24 hours default
const APP_REMEMBER_TTL_SEC = 60 * 60 * 24 * 7; // 7 days when "remember" checked
const ADMIN_SESSION_TTL_SEC = 60 * 60 * 8; // 8 hours max for admin

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_MAX_ATTEMPTS = 8;
const rateBuckets = new Map();

// In-memory recent activity buffer (never stores passwords, hashes, or tokens)
const memoryActivityLog = [];
const MAX_ACTIVITY_ENTRIES = 50;

export const ALLOWED_CONTENT_KEYS_ADMIN = new Set([
  "quiz",
  "settings",
  "permission",
  "timeline",
  "vows",
  "reasons",
  "openWhen",
  "moods",
  "chits",
  "scratchCards",
  "wheelSlices",
  "bucketList",
  "sharedLetter",
  "notes",
  "goodnight",
  "secretRoom",
  "photos"
]);

export const ALLOWED_CONTENT_KEYS_USER = new Set([
  "bucketList",
  "sharedLetter",
  "notes"
]);

const FORBIDDEN_OBJECT_KEYS = new Set(["__proto__", "constructor", "prototype", "sitePin"]);

export function getAuthConfigStatus() {
  const sessionSecret = process.env.SESSION_SECRET || "";
  const appHash = process.env.APP_PASSWORD_HASH || "";
  const adminHash = process.env.ADMIN_PASSWORD_HASH || "";
  const validSecret = sessionSecret.length >= 32;
  const validAppHash = isValidScryptHashFormat(appHash);
  const validAdminHash = isValidScryptHashFormat(adminHash);

  return {
    sessionReady: validSecret,
    appAuthReady: validSecret && validAppHash,
    adminAuthReady: validSecret && validAdminHash,
    cloudReady: Boolean(process.env.JSONBIN_BIN_ID && process.env.JSONBIN_MASTER_KEY)
  };
}

export function isValidScryptHashFormat(value) {
  if (typeof value !== "string") return false;
  const parts = value.split("$");
  return (
    parts.length === 3 &&
    parts[0] === "scrypt" &&
    /^[a-f0-9]{16,128}$/i.test(parts[1]) &&
    /^[a-f0-9]{64,256}$/i.test(parts[2])
  );
}

export function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPasswordScrypt(password, storedHash) {
  if (typeof password !== "string" || password.length === 0 || password.length > 256) {
    return false;
  }
  if (!isValidScryptHashFormat(storedHash)) {
    return false;
  }
  try {
    const [, salt, expectedHex] = storedHash.split("$");
    const expected = Buffer.from(expectedHex, "hex");
    const actual = crypto.scryptSync(password, salt, expected.length, { N: 16384, r: 8, p: 1 });
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function setSecurityHeaders(res) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
}

function getAllowedOrigins(req) {
  const list = new Set();
  const host = req.headers?.host;
  if (host) {
    list.add(`https://${host}`);
    list.add(`http://${host}`);
  }
  const envOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  for (const origin of envOrigins) {
    list.add(origin);
  }
  return list;
}

export function applyCorsHeaders(req, res) {
  const origin = req.headers?.origin;
  const allowed = getAllowedOrigins(req);
  if (origin && allowed.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

export function verifyRequestOrigin(req) {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const allowed = getAllowedOrigins(req);
  const origin = req.headers?.origin;
  if (origin) {
    return allowed.has(origin.replace(/\/+$/, ""));
  }

  const referer = req.headers?.referer;
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowed.has(refOrigin);
    } catch {
      return false;
    }
  }

  // Non-browser API tests without Origin/Referer are only allowed if explicitly no cookie CSRF vector;
  // browsers always attach Origin on POST requests. Require matching Sec-Fetch-Site when present.
  const secFetchSite = req.headers?.["sec-fetch-site"];
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }
  return true;
}

export function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function checkRateLimit(req, scope) {
  const now = Date.now();
  const key = `${getClientIp(req)}:${scope}`;
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    return { allowed: true, remaining: RATE_MAX_ATTEMPTS, retryAfterSec: 0 };
  }
  if (bucket.count >= RATE_MAX_ATTEMPTS) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
    };
  }
  return { allowed: true, remaining: RATE_MAX_ATTEMPTS - bucket.count, retryAfterSec: 0 };
}

export function recordFailedAttempt(req, scope) {
  const now = Date.now();
  const key = `${getClientIp(req)}:${scope}`;
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    bucket.count += 1;
  }
}

export function clearRateLimit(req, scope) {
  const key = `${getClientIp(req)}:${scope}`;
  rateBuckets.delete(key);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function isHttpsRequest(req) {
  const proto = req.headers?.["x-forwarded-proto"];
  if (typeof proto === "string" && proto.split(",")[0].trim() === "https") {
    return true;
  }
  if (req.socket?.encrypted) return true;
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

export function signSessionToken(role, ttlSeconds) {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < 32) {
    throw new Error("SESSION_SECRET not configured");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    role,
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomBytes(12).toString("hex")
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return { token: `${encoded}.${sig}`, exp: payload.exp };
}

export function verifySessionToken(token, expectedRole) {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < 32 || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(base64UrlDecode(encoded));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload !== "object") return null;
    if (typeof payload.exp !== "number" || payload.exp <= now) return null;
    if (expectedRole && payload.role !== expectedRole) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const cookies = {};
  header.split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx === -1) return;
    const name = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (name) {
      try {
        cookies[name] = decodeURIComponent(val);
      } catch {
        cookies[name] = val;
      }
    }
  });
  return cookies;
}

export function appendSetCookie(res, cookieStr) {
  const prev = res.getHeader("Set-Cookie");
  if (!prev) {
    res.setHeader("Set-Cookie", [cookieStr]);
  } else if (Array.isArray(prev)) {
    res.setHeader("Set-Cookie", [...prev, cookieStr]);
  } else {
    res.setHeader("Set-Cookie", [String(prev), cookieStr]);
  }
}

export function issueSessionCookie(req, res, role, remember = false) {
  const isAdmin = role === "admin";
  const ttl = isAdmin
    ? ADMIN_SESSION_TTL_SEC
    : remember
      ? APP_REMEMBER_TTL_SEC
      : APP_SESSION_TTL_SEC;
  const cookieName = isAdmin ? ADMIN_COOKIE_NAME : APP_COOKIE_NAME;
  const { token, exp } = signSessionToken(role, ttl);
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Max-Age=${ttl}`
  ];
  if (isHttpsRequest(req)) {
    parts.push("Secure");
  }
  appendSetCookie(res, parts.join("; "));
  return exp;
}

export function clearSessionCookie(req, res, cookieName) {
  const parts = [
    `${cookieName}=`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Max-Age=0`
  ];
  if (isHttpsRequest(req)) {
    parts.push("Secure");
  }
  appendSetCookie(res, parts.join("; "));
}

export function getAuthSession(req) {
  const cookies = parseCookies(req);
  const adminPayload = verifySessionToken(cookies[ADMIN_COOKIE_NAME], "admin");
  const appPayload = verifySessionToken(cookies[APP_COOKIE_NAME], "app");

  return {
    isAdmin: Boolean(adminPayload),
    isAppUser: Boolean(appPayload) || Boolean(adminPayload),
    adminSession: adminPayload,
    appSession: appPayload
  };
}

export function parseJsonBody(req, maxBytes = 1024 * 1024) {
  if (req.body && typeof req.body === "object") {
    const rawLen = Buffer.byteLength(JSON.stringify(req.body), "utf8");
    if (rawLen > maxBytes) {
      throw Object.assign(new Error("Payload too large"), { statusCode: 413 });
    }
    return req.body;
  }
  if (typeof req.body === "string") {
    if (Buffer.byteLength(req.body, "utf8") > maxBytes) {
      throw Object.assign(new Error("Payload too large"), { statusCode: 413 });
    }
    try {
      return JSON.parse(req.body);
    } catch {
      throw Object.assign(new Error("Invalid JSON payload"), { statusCode: 400 });
    }
  }
  throw Object.assign(new Error("Request body missing or invalid"), { statusCode: 400 });
}

export function sanitizeValue(value, depth = 0) {
  if (depth > 8) return null;
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.slice(0, 10000);
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 500).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_OBJECT_KEYS.has(k)) continue;
      if (typeof k !== "string" || k.length > 100) continue;
      clean[k] = sanitizeValue(v, depth + 1);
    }
    return clean;
  }
  return null;
}

export function isSafeRemoteImageUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validatePhotosArray(rawPhotos) {
  if (!Array.isArray(rawPhotos)) {
    throw Object.assign(new Error("Photos must be an array"), { statusCode: 400 });
  }
  if (rawPhotos.length > 500) {
    throw Object.assign(new Error("Maximum 500 gallery photos supported"), { statusCode: 400 });
  }
  const seenIds = new Set();
  const seenUrls = new Set();
  const cleaned = [];

  for (const item of rawPhotos) {
    if (!item || typeof item !== "object") continue;
    const id = typeof item.id === "string" ? item.id.trim().slice(0, 180) : "";
    const url = typeof item.url === "string" ? item.url.trim() : "";
    if (!id || !isSafeRemoteImageUrl(url)) continue;
    if (seenIds.has(id) || seenUrls.has(url)) continue;
    seenIds.add(id);
    seenUrls.add(url);
    cleaned.push({
      id,
      url,
      caption: typeof item.caption === "string" ? item.caption.trim().slice(0, 200) : "Hamari yaad",
      createdAt: typeof item.createdAt === "string" ? item.createdAt.slice(0, 40) : new Date().toISOString()
    });
  }
  return cleaned;
}

export function recordActivity(action, role, summary, existingLog = null) {
  const entry = {
    action: String(action).slice(0, 60),
    role: String(role).slice(0, 20),
    summary: String(summary).slice(0, 200),
    at: new Date().toISOString()
  };
  memoryActivityLog.unshift(entry);
  if (memoryActivityLog.length > MAX_ACTIVITY_ENTRIES) {
    memoryActivityLog.length = MAX_ACTIVITY_ENTRIES;
  }
  if (Array.isArray(existingLog)) {
    return [entry, ...existingLog].slice(0, MAX_ACTIVITY_ENTRIES);
  }
  return [...memoryActivityLog];
}

export function getMemoryActivityLog() {
  return [...memoryActivityLog];
}

export function stripPrivateFields(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return { photos: Array.isArray(record) ? record : [] };
  }
  const copy = { ...record };
  if (copy.settings && typeof copy.settings === "object") {
    const settingsCopy = { ...copy.settings };
    delete settingsCopy.sitePin;
    copy.settings = settingsCopy;
  }
  delete copy._activityLog;
  return copy;
}

export function getJsonBinConfig() {
  const binId = (process.env.JSONBIN_BIN_ID || "").trim();
  const masterKey = (process.env.JSONBIN_MASTER_KEY || "").trim();
  if (!binId || !masterKey) {
    return null;
  }
  return {
    binId,
    masterKey,
    url: `https://api.jsonbin.io/v3/b/${encodeURIComponent(binId)}`
  };
}

export async function fetchCloudRecord(config) {
  const response = await fetch(`${config.url}/latest`, {
    headers: { "X-Master-Key": config.masterKey }
  });
  if (!response.ok) {
    throw Object.assign(new Error("Cloud storage read failed"), { statusCode: 502 });
  }
  const data = await response.json();
  const record = data?.record;
  if (Array.isArray(record)) return { photos: record };
  if (record && typeof record === "object") return record;
  return {};
}

export async function saveCloudRecord(config, payload) {
  const response = await fetch(config.url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": config.masterKey
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw Object.assign(new Error("Cloud storage write failed"), { statusCode: 502 });
  }
  return true;
}

export function sendJsonError(res, statusCode, message) {
  return res.status(statusCode).json({ error: message });
}
