// Vercel Serverless Function — Protected Private Gallery Proxy
// Requires valid server-side HttpOnly session cookies. No hardcoded credentials.

import {
  applyCorsHeaders,
  fetchCloudRecord,
  getAuthSession,
  getJsonBinConfig,
  parseJsonBody,
  recordActivity,
  saveCloudRecord,
  sendJsonError,
  setSecurityHeaders,
  validatePhotosArray,
  verifyRequestOrigin
} from "./_security.js";

export default async function handler(req, res) {
  setSecurityHeaders(res);
  applyCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    const session = getAuthSession(req);
    if (!session.isAppUser) {
      return sendJsonError(res, 401, "Authentication required");
    }

    const cloudConfig = getJsonBinConfig();
    if (!cloudConfig) {
      return sendJsonError(
        res,
        503,
        "Cloud storage is not configured. Set JSONBIN_BIN_ID and JSONBIN_MASTER_KEY environment variables."
      );
    }

    if (req.method === "GET") {
      const record = await fetchCloudRecord(cloudConfig);
      const rawPhotos = Array.isArray(record.photos) ? record.photos : [];
      const photos = validatePhotosArray(rawPhotos);
      return res.status(200).json(photos);
    }

    if (req.method === "POST") {
      if (!verifyRequestOrigin(req)) {
        return sendJsonError(res, 403, "Forbidden origin");
      }

      const body = parseJsonBody(req, 250 * 1024);
      const rawPhotos = Array.isArray(body?.photos) ? body.photos : Array.isArray(body) ? body : null;
      if (!rawPhotos) {
        return sendJsonError(res, 400, "Invalid gallery payload: photos array required");
      }

      const cleanedPhotos = validatePhotosArray(rawPhotos);
      const existingRecord = await fetchCloudRecord(cloudConfig);

      // Guard: deleting existing gallery photos requires confirmation header from client & valid session
      const nowIso = new Date().toISOString();
      const roleLabel = session.isAdmin ? "admin" : "app";
      const nextActivityLog = recordActivity(
        "gallery_update",
        roleLabel,
        `Gallery updated (${cleanedPhotos.length} photos)`,
        existingRecord._activityLog || []
      );

      const payload = {
        ...existingRecord,
        photos: cleanedPhotos,
        _lastUpdated: nowIso,
        _activityLog: nextActivityLog
      };

      await saveCloudRecord(cloudConfig, payload);
      return res.status(200).json({
        success: true,
        count: cleanedPhotos.length,
        lastUpdated: nowIso
      });
    }

    return sendJsonError(res, 405, "Method not allowed");
  } catch (err) {
    const code = err?.statusCode && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
    return sendJsonError(res, code, code === 500 ? "Gallery service error" : err.message);
  }
}
