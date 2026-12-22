// Vercel Serverless Function — Admin Activity Log Endpoint
// Strictly restricted to authenticated admin sessions. Never returns secrets or passwords.

import {
  applyCorsHeaders,
  fetchCloudRecord,
  getAuthSession,
  getJsonBinConfig,
  getMemoryActivityLog,
  sendJsonError,
  setSecurityHeaders
} from "./_security.js";

export default async function handler(req, res) {
  setSecurityHeaders(res);
  applyCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return sendJsonError(res, 405, "Method not allowed");
  }

  try {
    const session = getAuthSession(req);
    if (!session.isAdmin) {
      return sendJsonError(res, 401, "Admin authentication required");
    }

    const memLog = getMemoryActivityLog();
    const cloudConfig = getJsonBinConfig();
    if (!cloudConfig) {
      return res.status(200).json({ entries: memLog, source: "memory" });
    }

    try {
      const record = await fetchCloudRecord(cloudConfig);
      const cloudLog = Array.isArray(record._activityLog) ? record._activityLog : [];
      const seen = new Set();
      const merged = [];
      for (const entry of [...memLog, ...cloudLog]) {
        if (!entry || typeof entry !== "object") continue;
        const key = `${entry.at}|${entry.action}|${entry.role}|${entry.summary}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push({
          action: String(entry.action || "").slice(0, 60),
          role: String(entry.role || "").slice(0, 20),
          summary: String(entry.summary || "").slice(0, 200),
          at: String(entry.at || "").slice(0, 40)
        });
      }
      merged.sort((a, b) => (b.at || "").localeCompare(a.at || ""));
      return res.status(200).json({ entries: merged.slice(0, 50), source: "cloud" });
    } catch {
      return res.status(200).json({ entries: memLog, source: "memory" });
    }
  } catch {
    return sendJsonError(res, 500, "Activity log unavailable");
  }
}
