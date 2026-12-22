// Comprehensive V2.0 Automated QA Test Suite (zero external dependencies)
// Tests security primitives, API auth/authorization, rate limiting, CSRF, validation,
// static server protections, manifest validity, and frontend script integrity.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  APP_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
  hashPasswordScrypt,
  verifyPasswordScrypt,
  signSessionToken,
  verifySessionToken,
  sanitizeValue,
  stripPrivateFields,
  validatePhotosArray,
  isSafeRemoteImageUrl
} from "../api/_security.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;
const results = [];

async function test(name, fn) {
  try {
    await fn();
    passed++;
    results.push({ name, status: "PASS" });
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    results.push({ name, status: "FAIL", error: err.message });
    console.error(`  FAIL  ${name} — ${err.message}`);
  }
}

console.log("\n=== LIFE App V2.0 Automated Test Suite ===\n");

// 1. Unit tests for crypto & security utilities
await test("scrypt hashes and verifies matching password", () => {
  const hash = hashPasswordScrypt("TestPass!2026");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(verifyPasswordScrypt("TestPass!2026", hash), true);
  assert.equal(verifyPasswordScrypt("WrongPass", hash), false);
  assert.equal(verifyPasswordScrypt("", hash), false);
});

await test("HMAC session token signs, verifies, rejects tamper and wrong role", () => {
  const prev = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "a".repeat(48);
  try {
    const { token } = signSessionToken("app", 60);
    const payload = verifySessionToken(token, "app");
    assert.equal(payload.role, "app");
    assert.equal(verifySessionToken(token, "admin"), null);
    assert.equal(verifySessionToken(token + "x", "app"), null);
    assert.equal(verifySessionToken("bad.token", "app"), null);
  } finally {
    if (prev === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = prev;
  }
});

await test("sanitizeValue strips prototype pollution and sitePin keys", () => {
  const dirty = JSON.parse('{"__proto__":{"polluted":true},"sitePin":"secret","title":"Hello","nested":{"constructor":"bad","ok":123}}');
  const clean = sanitizeValue(dirty);
  assert.equal(clean.sitePin, undefined);
  assert.equal(clean.title, "Hello");
  assert.equal(clean.nested.ok, 123);
  assert.equal(Object.prototype.hasOwnProperty.call(clean, "__proto__"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.nested, "constructor"), false);
});

await test("stripPrivateFields removes sitePin and _activityLog", () => {
  const safe = stripPrivateFields({
    settings: { heroHeadline: "Hi", sitePin: "hidden" },
    _activityLog: [{ action: "login" }],
    notes: []
  });
  assert.equal(safe.settings.sitePin, undefined);
  assert.equal(safe.settings.heroHeadline, "Hi");
  assert.equal(safe._activityLog, undefined);
});

await test("validatePhotosArray enforces https URLs and deduplicates", () => {
  const out = validatePhotosArray([
    { id: "1", url: "https://res.cloudinary.com/demo/image/upload/a.jpg", caption: "First" },
    { id: "1", url: "https://res.cloudinary.com/demo/image/upload/a.jpg", caption: "Dup ID" },
    { id: "2", url: "https://res.cloudinary.com/demo/image/upload/a.jpg", caption: "Dup URL" },
    { id: "3", url: "javascript:alert(1)", caption: "Bad JS" },
    { id: "4", url: "http://insecure.example/x.jpg", caption: "Bad HTTP" }
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].id, "1");
  assert.equal(isSafeRemoteImageUrl("https://example.com/a.jpg"), true);
  assert.equal(isSafeRemoteImageUrl("http://example.com/a.jpg"), false);
});

// 2. Static integrity tests
await test("manifest.json is valid JSON with icons and metadata", () => {
  const raw = fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8");
  const m = JSON.parse(raw);
  assert.ok(m.name && m.short_name && m.start_url);
  assert.ok(Array.isArray(m.icons) && m.icons.length >= 2);
});

await test("PWA icons exist and are reasonably sized (< 750 KB)", () => {
  const s192 = fs.statSync(path.join(ROOT, "icon-192.png")).size;
  const s512 = fs.statSync(path.join(ROOT, "icon-512.png")).size;
  assert.ok(s192 < 200 * 1024, `icon-192.png too large: ${s192}`);
  assert.ok(s512 < 750 * 1024, `icon-512.png too large: ${s512}`);
});

await test("quiz-data.js exports 50 valid questions", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/quiz-data.js"), "utf8");
  const ctx = vm.createContext({ module: { exports: {} } });
  new vm.Script(code).runInContext(ctx);
  assert.equal(Array.isArray(ctx.module.exports), true);
  assert.equal(ctx.module.exports.length, 50);
  ctx.module.exports.forEach((q, idx) => {
    assert.ok(typeof q.q === "string" && q.q.length > 0, `Q${idx + 1} missing text`);
    assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Q${idx + 1} missing options`);
  });
});

await test("No duplicate top-level JS declarations across frontend scripts", () => {
  const files = [
    "js/quiz-data.js",
    "js/app-content-defaults.js",
    "js/scratch-cards.js",
    "js/shared-letter.js",
    "js/studio-storage.js",
    "js/studio-header.js",
    "js/creative-studio.js",
    "js/app.js"
  ];
  const seen = new Map();
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const regex = /^(?:const|let|var|class|function)\s+([a-zA-Z0-9_$]+)/gm;
    let m;
    while ((m = regex.exec(src)) !== null) {
      if (seen.has(m[1])) {
        throw new Error(`Duplicate top-level identifier '${m[1]}' in ${seen.get(m[1])} and ${rel}`);
      }
      seen.set(m[1], rel);
    }
  }
});

await test("Active source files contain zero known leaked secrets or static auth tokens", () => {
  const targets = [
    "index.html",
    "admin.html",
    "sw.js",
    "deploy.bat",
    "vercel.json",
    "server.mjs",
    "api/_security.js",
    "api/auth.js",
    "api/content.js",
    "api/gallery.js",
    "api/activity.js",
    "js/app.js",
    "js/app-content-defaults.js",
    "js/scratch-cards.js",
    "js/shared-letter.js",
    "js/studio-storage.js",
    "js/studio-header.js",
    "js/creative-studio.js"
  ];
  const badPattern = /vcp_|4th4QXgK|3db13322|x-secret-auth|muskan&abhishek|6ad06674ac6210605a32c20f/i;
  for (const rel of targets) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.equal(badPattern.test(content), false, `Potential leaked secret/token found in ${rel}`);
  }
});

await test("admin.html inline script parses cleanly", () => {
  const html = fs.readFileSync(path.join(ROOT, "admin.html"), "utf8");
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1])
    .filter((s) => s.trim().length > 0);
  assert.ok(scripts.length >= 1, "Expected inline script in admin.html");
  for (const s of scripts) {
    new vm.Script(s, { filename: "admin.html" });
  }
});

await test("API handlers enforce role-based content writes and concurrency with mocked cloud store", async () => {
  const prevEnv = {
    SESSION_SECRET: process.env.SESSION_SECRET,
    JSONBIN_BIN_ID: process.env.JSONBIN_BIN_ID,
    JSONBIN_MASTER_KEY: process.env.JSONBIN_MASTER_KEY
  };
  const origFetch = globalThis.fetch;
  let mockStore = {
    settings: { heroHeadline: "Original", sitePin: "legacy-should-strip" },
    notes: [],
    bucketList: [],
    sharedLetter: { abhishekPoints: [], muskanPoints: [] },
    photos: [],
    _lastUpdated: "2026-12-01T00:00:00.000Z"
  };

  process.env.SESSION_SECRET = "s".repeat(48);
  process.env.JSONBIN_BIN_ID = "mock-bin";
  process.env.JSONBIN_MASTER_KEY = "mock-key";

  globalThis.fetch = async (url, opts = {}) => {
    if (String(url).includes("api.jsonbin.io")) {
      if ((opts.method || "GET") === "PUT") {
        mockStore = JSON.parse(opts.body);
        return new Response(JSON.stringify({ record: mockStore }), { status: 200 });
      }
      return new Response(JSON.stringify({ record: mockStore }), { status: 200 });
    }
    return origFetch(url, opts);
  };

  const makeMockRes = () => {
    const headers = {};
    return {
      statusCode: 200,
      body: null,
      headers,
      setHeader(k, v) { headers[k.toLowerCase()] = v; },
      getHeader(k) { return headers[k.toLowerCase()]; },
      status(c) { this.statusCode = c; return this; },
      json(d) { this.body = d; return this; },
      end() { return this; }
    };
  };

  try {
    const { default: contentHandler } = await import("../api/content.js");
    const { default: galleryHandler } = await import("../api/gallery.js");
    const userTok = signSessionToken("app", 60).token;
    const adminTok = signSessionToken("admin", 60).token;

    // 1. User GET strips sitePin
    let r = makeMockRes();
    await contentHandler({ method: "GET", headers: { host: "localhost:3000", cookie: `${APP_COOKIE_NAME}=${encodeURIComponent(userTok)}` }, query: {} }, r);
    assert.equal(r.statusCode, 200);
    assert.equal(r.body.settings.sitePin, undefined);

    // 2. User POST to notes succeeds
    r = makeMockRes();
    await contentHandler({
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000", cookie: `${APP_COOKIE_NAME}=${encodeURIComponent(userTok)}` },
      body: { notes: [{ id: "n1", text: "Hello love", author: "Muskan", color: "note-pink" }] }
    }, r);
    assert.equal(r.statusCode, 200);
    assert.equal(mockStore.notes.length, 1);

    // 3. User POST to settings is rejected with 403
    r = makeMockRes();
    await contentHandler({
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000", cookie: `${APP_COOKIE_NAME}=${encodeURIComponent(userTok)}` },
      body: { settings: { heroHeadline: "Hacked" } }
    }, r);
    assert.equal(r.statusCode, 403);
    assert.equal(mockStore.settings.heroHeadline, "Original");

    // 4. Admin POST with stale _expectedLastUpdated gets 409 Conflict
    r = makeMockRes();
    await contentHandler({
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000", cookie: `${ADMIN_COOKIE_NAME}=${encodeURIComponent(adminTok)}` },
      body: { settings: { heroHeadline: "Stale" }, _expectedLastUpdated: "2020-01-01T00:00:00.000Z" }
    }, r);
    assert.equal(r.statusCode, 409);

    // 5. Admin POST with fresh timestamp updates settings and strips sitePin
    r = makeMockRes();
    await contentHandler({
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000", cookie: `${ADMIN_COOKIE_NAME}=${encodeURIComponent(adminTok)}` },
      body: { settings: { heroHeadline: "V2 Updated", sitePin: "forbidden" }, _expectedLastUpdated: mockStore._lastUpdated }
    }, r);
    assert.equal(r.statusCode, 200);
    assert.equal(mockStore.settings.heroHeadline, "V2 Updated");
    assert.equal(mockStore.settings.sitePin, undefined);

    // 6. Gallery POST deduplicates and rejects unsafe URLs
    r = makeMockRes();
    await galleryHandler({
      method: "POST",
      headers: { host: "localhost:3000", origin: "http://localhost:3000", cookie: `${APP_COOKIE_NAME}=${encodeURIComponent(userTok)}` },
      body: { photos: [
        { id: "p1", url: "https://res.cloudinary.com/demo/image/upload/x.jpg", caption: "Valid" },
        { id: "p1", url: "https://res.cloudinary.com/demo/image/upload/x.jpg", caption: "Dup" },
        { id: "p2", url: "javascript:alert(1)", caption: "XSS" }
      ] }
    }, r);
    assert.equal(r.statusCode, 200);
    assert.equal(mockStore.photos.length, 1);
  } finally {
    globalThis.fetch = origFetch;
    for (const [k, v] of Object.entries(prevEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

// 3. Live integration tests against local server.mjs using ephemeral TEST env vars
const TEST_PORT = 3457;
const TEST_APP_PASS = "test-user-only-ephemeral";
const TEST_ADMIN_PASS = "test-admin-only-ephemeral";
const TEST_SECRET = "t".repeat(48);

async function startTestServer(envOverrides = {}) {
  const proc = spawn(process.execPath, [path.join(ROOT, "server.mjs")], {
    env: {
      ...process.env,
      PORT: String(TEST_PORT),
      ALLOWED_ORIGINS: `http://127.0.0.1:${TEST_PORT},http://localhost:${TEST_PORT}`,
      JSONBIN_BIN_ID: "",
      JSONBIN_MASTER_KEY: "",
      ...envOverrides
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Server startup timed out")), 5000);
    proc.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("running locally")) {
        clearTimeout(timer);
        resolve();
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}`));
    });
  });

  return proc;
}

const baseUrl = `http://127.0.0.1:${TEST_PORT}`;

// 3a. Fail-safe test when auth env vars are missing
const unconfiguredServer = await startTestServer({
  SESSION_SECRET: "",
  APP_PASSWORD_HASH: "",
  ADMIN_PASSWORD_HASH: ""
});
try {
  await test("Missing auth env vars fail safely with 503", async () => {
    const res = await fetch(`${baseUrl}/api/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseUrl },
      body: JSON.stringify({ action: "login", scope: "app", password: "anything" })
    });
    assert.equal(res.status, 503);
  });
} finally {
  unconfiguredServer.kill();
}

// 3b. Full auth, authorization, CSRF, rate limit, headers & static blocking tests
const server = await startTestServer({
  SESSION_SECRET: TEST_SECRET,
  APP_PASSWORD_HASH: hashPasswordScrypt(TEST_APP_PASS),
  ADMIN_PASSWORD_HASH: hashPasswordScrypt(TEST_ADMIN_PASS)
});

try {
  await test("Main page serves 200 with CSP and security headers", async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("content-security-policy"));
    assert.ok(res.headers.get("content-security-policy").includes("nominatim.openstreetmap.org"));
    assert.ok(res.headers.get("permissions-policy").includes("camera=(self)"));
    assert.ok(res.headers.get("permissions-policy").includes("geolocation=(self)"));
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    const html = await res.text();
    assert.equal(html.includes("Password Hint"), false);
    assert.equal(html.includes("admin.html"), false);
  });

  await test("StudioHeader formats date/time and builds header lines cleanly", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/studio-header.js"), "utf8");
  const ctx = vm.createContext({
    window: {},
    localStorage: { getItem: () => null, setItem: () => {} },
    Date,
    String,
    Object,
    Array,
    Math
  });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const sampleDate = new Date(2026, 11, 22, 18, 30, 0);
  assert.equal(ctx.StudioHeader.formatDateDisplay(sampleDate, "DD MMMM YYYY"), "22 DECEMBER 2026");
  assert.equal(ctx.StudioHeader.formatDateDisplay(sampleDate, "DD/MM/YYYY"), "22/12/2026");
  assert.equal(ctx.StudioHeader.formatTimeDisplay(sampleDate, "12h"), "06:30 PM");
  assert.equal(ctx.StudioHeader.formatTimeDisplay(sampleDate, "24h"), "18:30");
  const lines = ctx.StudioHeader.buildHeaderLines(
    { capturedAt: sampleDate.toISOString(), locationLabel: "Jalandhar, Punjab, India" },
    { showDate: true, showTime: true, showLocation: true }
  );
  assert.equal(lines[0], "DATE: 22 DECEMBER 2026");
  assert.equal(lines[1], "TIME: 06:30 PM");
  assert.equal(lines[2], "LOCATION: Jalandhar, Punjab, India");
  const deniedLines = ctx.StudioHeader.buildHeaderLines({ capturedAt: sampleDate.toISOString() }, {});
  assert.equal(deniedLines[2], "LOCATION: Location not shared");
});

await test("StudioStorage memory fallback stores, updates, organizes albums, and deletes safely", async () => {
  const code = fs.readFileSync(path.join(ROOT, "js/studio-storage.js"), "utf8");
  const mem = new Map();
  const ctx = vm.createContext({
    window: {},
    localStorage: { getItem: (k) => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) },
    Date,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Promise
  });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const album = await ctx.StudioStorage.saveAlbum({ name: "Our Trips" });
  const saved = await ctx.StudioStorage.savePhoto({
    name: "Sunset",
    type: "original",
    dataUrl: "data:image/png;base64,iVBORw0KGgo=",
    albumId: album.id
  });
  await ctx.StudioStorage.updatePhoto(saved.id, { favorite: true });
  const list = await ctx.StudioStorage.getAllPhotos();
  assert.equal(list.length, 1);
  assert.equal(list[0].favorite, true);
  assert.equal(list[0].albumId, album.id);
  await ctx.StudioStorage.deleteAlbum(album.id);
  const afterAlbumDel = await ctx.StudioStorage.getPhoto(saved.id);
  assert.equal(afterAlbumDel.albumId, null);
  await ctx.StudioStorage.deletePhoto(saved.id);
  assert.equal((await ctx.StudioStorage.getAllPhotos()).length, 0);
});

await test("Sensitive files & backup directories are blocked (404)", async () => {
    for (const p of ["/server.mjs", "/package.json", "/deploy.bat", "/backup_original_v1/index.html", "/backup_v2_before_v3/index.html", "/backup_v3_0/index.html", "/backup_v3_1/index.html", "/.env", "/docs/PROJECT_AUDIT.md"]) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.equal(res.status, 404, `Expected 404 for ${p}, got ${res.status}`);
    }
  });

await test("Self-hosted MediaPipe FaceLandmarker bundle & model files exist", () => {
  for (const rel of [
    "vendor/mediapipe/vision_bundle.mjs",
    "vendor/mediapipe/face_landmarker.task",
    "vendor/mediapipe/wasm/vision_wasm_internal.js",
    "vendor/mediapipe/wasm/vision_wasm_internal.wasm"
  ]) {
    const stat = fs.statSync(path.join(ROOT, rel));
    assert.ok(stat.size > 10000, `Expected non-empty asset: ${rel}`);
  }
});

await test("StudioFaceTracking defines 10 vector accessories & computes mirrored landmark pose", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/studio-face-tracking.js"), "utf8");
  const ctx = vm.createContext({
    window: {},
    encodeURIComponent,
    Math, Array, Object, String, Number, Map, Set, Promise, Image: class {}
  });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const specs = ctx.StudioFaceTracking.ACCESSORY_SPECS;
  const expected = ["glasses", "sunglasses", "crown", "cat-ears", "bunny-ears", "top-hat", "halo", "stars", "hearts", "bow"];
  assert.equal(specs.length, 10);
  assert.equal(JSON.stringify(specs.map((s) => s.id)), JSON.stringify(expected));

  // Synthetic 468 landmarks (eyes tilted slightly, mirrored front camera)
  const lm = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5 }));
  lm[33] = { x: 0.4, y: 0.4 };
  lm[263] = { x: 0.6, y: 0.42 };
  lm[168] = { x: 0.5, y: 0.41 };
  lm[10] = { x: 0.5, y: 0.25 };
  lm[152] = { x: 0.5, y: 0.7 };
  const glasses = ctx.StudioFaceTracking.getAccessorySpec("glasses");
  const pose = ctx.StudioFaceTracking.computeAccessoryPose(lm, glasses, 640, 480, 390, 844, true, true);
  assert.ok(pose && pose.widthPx > 40 && Math.abs(pose.rotDeg) > 1);
});

await test("CollageTemplates defines all 12 romantic love collage templates", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/collage-templates.js"), "utf8");
  const ctx = vm.createContext({ window: {}, Math, Array, Object, String, Number, Boolean, Date });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const expected = [
    "Heart Shape Collage", "Our Love Story", "Two Hearts Together", "Romantic Polaroid",
    "Love Scrapbook", "Memories Timeline", "Forever Together", "Romantic Photo Grid",
    "Love Letter Collage", "Golden Memories", "Rose Garden", "Our Beautiful Moments"
  ];
  assert.equal(ctx.CollageTemplates.ROMANTIC_TEMPLATES.length, 12);
  assert.equal(
    JSON.stringify(ctx.CollageTemplates.ROMANTIC_TEMPLATES.map((t) => t.label)),
    JSON.stringify(expected)
  );
});

await test("SharedLetter preserves original createdAt and tracks updatedAt safely", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/shared-letter.js"), "utf8");
  const mem = new Map();
  const ctx = vm.createContext({
    window: {},
    document: { readyState: "loading", addEventListener: () => {}, getElementById: () => null },
    localStorage: { getItem: (k) => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) },
    Date, Math, JSON, String, Number, Boolean, Array, Object, Promise
  });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const normLegacy = ctx.window.normalizeSharedLetter({
    abhishekPoints: [{ id: "p1", text: "Old love note", date: "1 Jan 2025" }],
    muskanPoints: []
  });
  assert.equal(normLegacy.createdAt, null, "Must never invent createdAt for legacy letter on load");
  assert.equal(normLegacy.abhishekPoints[0].date, "1 Jan 2025");

  const normModern = ctx.window.normalizeSharedLetter({
    createdAt: "2026-12-22T12:00:00.000Z",
    updatedAt: "2026-12-22T13:30:00.000Z",
    abhishekPoints: [{ id: "p2", text: "New entry", createdAt: "2026-12-22T12:00:00.000Z", updatedAt: "2026-12-22T13:30:00.000Z" }],
    muskanPoints: []
  });
  assert.equal(normModern.createdAt, "2026-12-22T12:00:00.000Z");
  assert.equal(normModern.updatedAt, "2026-12-22T13:30:00.000Z");
});

await test("Creative Studio V3.1 defines exact 10 distinct camera filters", () => {
  const code = fs.readFileSync(path.join(ROOT, "js/creative-studio.js"), "utf8");
  const noop = () => {};
  const ctx = vm.createContext({
    window: {},
    document: { readyState: "loading", addEventListener: noop, getElementById: () => null, querySelectorAll: () => [] },
    location: { origin: "http://localhost:3000" },
    Date, Math, JSON, Number, String, Boolean, Array, Object, Map, Set, Promise
  });
  ctx.window = ctx;
  new vm.Script(code).runInContext(ctx);
  const filters = ctx.CreativeStudio.CAMERA_FILTERS;
  const expected = [
    "Natural Glow", "Golden Hour", "Dreamy Pink", "Cinematic", "Vintage Film",
    "Classic Black & White", "Arctic Blue", "Retro Flash", "Pastel Mood", "Luxury Gold"
  ];
  assert.equal(filters.length, 10);
  assert.equal(JSON.stringify(filters.map((f) => f.name)), JSON.stringify(expected));
  assert.equal(new Set(filters.map((f) => f.css)).size, 10, "Each filter must have a unique CSS config");
  assert.equal(new Set(filters.map((f) => f.tint)).size, 10, "Each filter must have a unique tint config");
  assert.equal(ctx.CreativeStudio.COLLAGE_LAYOUTS.length, 9);
});

await test("index.html contains full-screen V3.1 studio with 4 separate views, Collage pickers, and 7 Editor tabs", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  for (const id of [
    "studio-app-overlay", "cs-view-camera", "cs-view-collage", "cs-view-editor", "cs-view-memories",
    "cam-filter-carousel", "col-phone-files", "col-open-memories-btn", "cs-memories-picker-modal", "ed-export-modal"
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Missing #${id}`);
  }
  for (const tab of ["adjust", "filters", "crop", "rotate", "text", "stickers", "frames"]) {
    assert.ok(html.includes(`data-ed-tab="${tab}"`), `Missing editor tab ${tab}`);
  }
  assert.ok(html.includes("Choose from Phone Gallery"));
  assert.ok(html.includes("Choose from LIFE Memories"));
});

  await test("Unauthenticated API requests are rejected with 401", async () => {
    for (const [method, p] of [
      ["GET", "/api/content"],
      ["POST", "/api/content"],
      ["GET", "/api/gallery"],
      ["POST", "/api/gallery"],
      ["GET", "/api/activity"]
    ]) {
      const res = await fetch(`${baseUrl}${p}`, {
        method,
        headers: method === "POST" ? { "Content-Type": "application/json", Origin: baseUrl } : {},
        body: method === "POST" ? JSON.stringify({}) : undefined
      });
      assert.equal(res.status, 401, `Expected 401 for ${method} ${p}, got ${res.status}`);
    }
  });

  await test("Cross-origin POST requests are blocked (403)", async () => {
    const res = await fetch(`${baseUrl}/api/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil.example.com" },
      body: JSON.stringify({ action: "login", scope: "app", password: TEST_APP_PASS })
    });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get("access-control-allow-origin"), null);
  });

  let appCookie = "";
  await test("Valid app login sets HttpOnly SameSite cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseUrl },
      body: JSON.stringify({ action: "login", scope: "app", password: TEST_APP_PASS })
    });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get("set-cookie") || "";
    assert.ok(setCookie.includes(`${APP_COOKIE_NAME}=`));
    assert.ok(setCookie.toLowerCase().includes("httponly"));
    assert.ok(setCookie.toLowerCase().includes("samesite=lax"));
    appCookie = setCookie.split(";")[0];
  });

  await test("App user cannot access admin-only /api/activity or admin content writes", async () => {
    const actRes = await fetch(`${baseUrl}/api/activity`, { headers: { Cookie: appCookie } });
    assert.equal(actRes.status, 401);

    // Since JSONBin is intentionally unconfigured in tests, admin key check returns 503 before body check,
    // so verify via auth status endpoint that isAdmin is strictly false!
    const statusRes = await fetch(`${baseUrl}/api/auth?scope=admin`, { headers: { Cookie: appCookie } });
    const statusJson = await statusRes.json();
    assert.equal(statusJson.authenticated, false);
    assert.equal(statusJson.isAdmin, false);
  });

  await test("Authenticated content & gallery fail safely (503) when JSONBin env vars missing", async () => {
    const cRes = await fetch(`${baseUrl}/api/content`, { headers: { Cookie: appCookie } });
    assert.equal(cRes.status, 503);
    const gRes = await fetch(`${baseUrl}/api/gallery`, { headers: { Cookie: appCookie } });
    assert.equal(gRes.status, 503);
  });

  let adminCookie = "";
  await test("Valid admin login sets separate HttpOnly admin cookie and grants /api/activity", async () => {
    const res = await fetch(`${baseUrl}/api/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseUrl },
      body: JSON.stringify({ action: "login", scope: "admin", password: TEST_ADMIN_PASS })
    });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get("set-cookie") || "";
    assert.ok(setCookie.includes(`${ADMIN_COOKIE_NAME}=`));
    adminCookie = setCookie.split(";")[0];

    const actRes = await fetch(`${baseUrl}/api/activity`, { headers: { Cookie: adminCookie } });
    assert.equal(actRes.status, 200);
    const actJson = await actRes.json();
    assert.ok(Array.isArray(actJson.entries) && actJson.entries.length > 0);
    assert.equal(JSON.stringify(actJson).includes(TEST_ADMIN_PASS), false);
    assert.equal(JSON.stringify(actJson).includes(TEST_APP_PASS), false);
  });

  await test("Logout clears session cookies cleanly", async () => {
    const res = await fetch(`${baseUrl}/api/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseUrl, Cookie: adminCookie },
      body: JSON.stringify({ action: "logout", scope: "all" })
    });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get("set-cookie") || "";
    assert.ok(setCookie.includes("Max-Age=0"));
  });

  await test("Server-side rate limiting blocks repeated failed logins (429)", async () => {
    let lastStatus = 0;
    for (let i = 0; i < 9; i++) {
      const res = await fetch(`${baseUrl}/api/auth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: baseUrl,
          "X-Forwarded-For": "203.0.113.42"
        },
        body: JSON.stringify({ action: "login", scope: "admin", password: "wrong-password" })
      });
      lastStatus = res.status;
      if (i < 8) assert.equal(res.status, 401);
      else {
        assert.equal(res.status, 429);
        assert.ok(res.headers.get("retry-after"));
      }
    }
    assert.equal(lastStatus, 429);
  });
} finally {
  server.kill();
}

console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
