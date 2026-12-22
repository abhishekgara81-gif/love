// Vercel Serverless Function — Protected App Content & Cloud Sync Manager
// Requires valid server-side HttpOnly session cookies. No hardcoded credentials.

import {
  ALLOWED_CONTENT_KEYS_ADMIN,
  ALLOWED_CONTENT_KEYS_USER,
  applyCorsHeaders,
  fetchCloudRecord,
  getAuthSession,
  getJsonBinConfig,
  parseJsonBody,
  recordActivity,
  sanitizeValue,
  saveCloudRecord,
  sendJsonError,
  setSecurityHeaders,
  stripPrivateFields,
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
      const safeRecord = stripPrivateFields(record);
      const key = typeof req.query?.key === "string" ? req.query.key.trim() : "";

      if (key) {
        if (!ALLOWED_CONTENT_KEYS_ADMIN.has(key)) {
          return sendJsonError(res, 400, "Invalid content key");
        }
        return res.status(200).json({
          value: safeRecord[key] !== undefined ? safeRecord[key] : null,
          _lastUpdated: safeRecord._lastUpdated || null
        });
      }

      return res.status(200).json(safeRecord);
    }

    if (req.method === "POST") {
      if (!verifyRequestOrigin(req)) {
        return sendJsonError(res, 403, "Forbidden origin");
      }

      const rawBody = parseJsonBody(req, 1024 * 1024);
      if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
        return sendJsonError(res, 400, "Invalid request payload");
      }

      const expectedLastUpdated =
        typeof rawBody._expectedLastUpdated === "string" ? rawBody._expectedLastUpdated : null;

      const allowlist = session.isAdmin ? ALLOWED_CONTENT_KEYS_ADMIN : ALLOWED_CONTENT_KEYS_USER;
      const updates = {};
      const rejectedKeys = [];

      for (const [k, v] of Object.entries(rawBody)) {
        if (k === "_expectedLastUpdated") continue;
        if (!allowlist.has(k)) {
          rejectedKeys.push(k);
          continue;
        }
        if (k === "photos") {
          updates.photos = validatePhotosArray(v);
        } else {
          updates[k] = sanitizeValue(v);
        }
      }

      if (rejectedKeys.length > 0 && !session.isAdmin) {
        return sendJsonError(res, 403, "Admin authorization required to modify this section");
      }

      const updatedKeys = Object.keys(updates);
      if (updatedKeys.length === 0) {
        return sendJsonError(res, 400, "No valid content fields provided");
      }

      const existingRecord = await fetchCloudRecord(cloudConfig);

      // Optimistic concurrency guard: avoid silently overwriting newer cloud updates from admin
      if (
        session.isAdmin &&
        expectedLastUpdated &&
        existingRecord._lastUpdated &&
        existingRecord._lastUpdated !== expectedLastUpdated
      ) {
        return res.status(409).json({
          error: "Newer cloud data exists. Please refresh before publishing to prevent overwriting recent edits.",
          currentLastUpdated: existingRecord._lastUpdated
        });
      }

      // Preserve existing settings without ever storing plaintext sitePin
      if (updates.settings && typeof updates.settings === "object") {
        delete updates.settings.sitePin;
      }

      const nowIso = new Date().toISOString();
      const roleLabel = session.isAdmin ? "admin" : "app";
      const nextActivityLog = recordActivity(
        session.isAdmin ? "content_publish" : "shared_update",
        roleLabel,
        `Updated sections: ${updatedKeys.join(", ")}`,
        existingRecord._activityLog || []
      );

      const mergedPayload = {
        ...existingRecord,
        ...updates,
        _lastUpdated: nowIso,
        _activityLog: nextActivityLog
      };

      if (mergedPayload.settings && typeof mergedPayload.settings === "object") {
        delete mergedPayload.settings.sitePin;
      }

      await saveCloudRecord(cloudConfig, mergedPayload);

      return res.status(200).json({
        success: true,
        message: "Content saved to cloud storage",
        updatedKeys,
        lastUpdated: nowIso
      });
    }

    return sendJsonError(res, 405, "Method not allowed");
  } catch (err) {
    const code = err?.statusCode && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
    return sendJsonError(res, code, code === 500 ? "Content service error" : err.message);
  }
}
