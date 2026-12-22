// Zero-dependency local development server for LIFE App V2.0
// Loads .env.local / .env safely and routes /api/* to the exact Vercel serverless handlers.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authHandler from "./api/auth.js";
import contentHandler from "./api/content.js";
import galleryHandler from "./api/gallery.js";
import activityHandler from "./api/activity.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = __dirname;

function loadEnvFile(filename) {
  const fullPath = path.join(ROOT_DIR, filename);
  if (!fs.existsSync(fullPath)) return;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const PORT = Number(process.env.PORT) || 3000;

const API_ROUTES = new Map([
  ["/api/auth", authHandler],
  ["/api/content", contentHandler],
  ["/api/gallery", galleryHandler],
  ["/api/activity", activityHandler]
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".task": "application/octet-stream",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon"
};

const BLOCKED_PREFIXES = [
  "/api/_",
  "/backup_original_v1",
  "/backup_v2_before_v3",
  "/backup_v3_0",
  "/backup_v3_1",
  "/docs",
  "/scripts",
  "/tests",
  "/.env",
  "/.git",
  "/.vercel"
];

const BLOCKED_FILES = new Set([
  "/server.mjs",
  "/package.json",
  "/deploy.bat",
  "/Abhishek_Muskan_App_Backup.zip"
]);

function applyStaticHeaders(res, pathname) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=(self)");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://upload-widget.cloudinary.com; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https://res.cloudinary.com https: data: blob:; media-src 'self' blob:; connect-src 'self' blob: https://api.cloudinary.com https://res.cloudinary.com https://upload-widget.cloudinary.com https://nominatim.openstreetmap.org; frame-src https://upload-widget.cloudinary.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  if (pathname.startsWith("/admin")) {
    res.setHeader("Cache-Control", "private, no-cache, no-store, must-revalidate");
  }
}

function decorateResponse(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    if (!res.getHeader("Content-Type")) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
    }
    res.end(JSON.stringify(data));
    return res;
  };
  return res;
}

function readRawBody(req, limit = 1500000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || `localhost:${PORT}`}`);
  let pathname = decodeURIComponent(urlObj.pathname);

  // API Routing
  const handler = API_ROUTES.get(pathname);
  if (handler) {
    decorateResponse(res);
    req.query = Object.fromEntries(urlObj.searchParams.entries());
    if (req.method === "POST" || req.method === "PUT" || req.method === "PATCH") {
      try {
        req.body = await readRawBody(req);
      } catch (err) {
        return res.status(err.statusCode || 400).json({ error: err.message || "Invalid body" });
      }
    }
    try {
      await handler(req, res);
    } catch {
      if (!res.writableEnded) {
        res.status(500).json({ error: "Internal server error" });
      }
    }
    return;
  }

  // Block sensitive paths
  const lower = pathname.toLowerCase();
  if (
    BLOCKED_FILES.has(pathname) ||
    BLOCKED_PREFIXES.some((p) => lower.startsWith(p.toLowerCase())) ||
    lower.endsWith(".zip") ||
    lower.endsWith(".bak") ||
    lower.endsWith(".bat")
  ) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  // Clean URL resolution
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/admin" || pathname === "/admin/") pathname = "/admin.html";

  const resolved = path.resolve(ROOT_DIR, `.${pathname}`);
  if (!resolved.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    applyStaticHeaders(res, pathname);
    res.writeHead(200, { "Content-Type": contentType });
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`LIFE App V2.0 running locally at http://localhost:${PORT}`);
  console.log(`Admin Studio available at http://localhost:${PORT}/admin`);
  const configured =
    Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) &&
    Boolean(process.env.APP_PASSWORD_HASH) &&
    Boolean(process.env.ADMIN_PASSWORD_HASH);
  if (!configured) {
    console.log("Notice: Auth env vars not yet set. Copy .env.example to .env.local and run `npm run hash-password`.");
  }
});
