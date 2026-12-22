// Vercel Serverless Function — Server-Side Authentication & Session Manager
// Supports independent "app" and "admin" scopes using scrypt password hashes and HttpOnly HMAC cookies.

import {
  APP_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
  applyCorsHeaders,
  checkRateLimit,
  clearRateLimit,
  clearSessionCookie,
  getAuthConfigStatus,
  getAuthSession,
  issueSessionCookie,
  parseJsonBody,
  recordActivity,
  recordFailedAttempt,
  sendJsonError,
  setSecurityHeaders,
  verifyPasswordScrypt,
  verifyRequestOrigin
} from "./_security.js";

export default async function handler(req, res) {
  setSecurityHeaders(res);
  applyCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    if (req.method === "GET") {
      const config = getAuthConfigStatus();
      const session = getAuthSession(req);
      const scope = req.query?.scope === "admin" ? "admin" : "app";

      return res.status(200).json({
        authenticated: scope === "admin" ? session.isAdmin : session.isAppUser,
        isAdmin: session.isAdmin,
        isAppUser: session.isAppUser,
        expiresAt:
          scope === "admin"
            ? session.adminSession?.exp || null
            : session.appSession?.exp || session.adminSession?.exp || null,
        configured: scope === "admin" ? config.adminAuthReady : config.appAuthReady,
        cloudConfigured: config.cloudReady
      });
    }

    if (req.method === "POST") {
      if (!verifyRequestOrigin(req)) {
        return sendJsonError(res, 403, "Forbidden origin");
      }

      const body = parseJsonBody(req, 4096);
      const action = typeof body.action === "string" ? body.action.trim() : "";
      const scope = body.scope === "admin" ? "admin" : "app";

      if (action === "logout") {
        if (body.scope === "all") {
          clearSessionCookie(req, res, APP_COOKIE_NAME);
          clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
          recordActivity("logout", "all", "All sessions signed out");
        } else if (scope === "admin") {
          clearSessionCookie(req, res, ADMIN_COOKIE_NAME);
          recordActivity("logout", "admin", "Admin signed out");
        } else {
          clearSessionCookie(req, res, APP_COOKIE_NAME);
          recordActivity("logout", "app", "App user signed out");
        }
        return res.status(200).json({ success: true });
      }

      if (action === "login") {
        const config = getAuthConfigStatus();
        const ready = scope === "admin" ? config.adminAuthReady : config.appAuthReady;
        if (!ready) {
          return sendJsonError(
            res,
            503,
            "Server authentication is not configured yet. Set SESSION_SECRET and password hashes in environment variables."
          );
        }

        const rate = checkRateLimit(req, scope);
        if (!rate.allowed) {
          res.setHeader("Retry-After", String(rate.retryAfterSec));
          return sendJsonError(
            res,
            429,
            "Too many attempts. Please wait a few minutes before trying again."
          );
        }

        const password = typeof body.password === "string" ? body.password : "";
        const remember = Boolean(body.remember);
        const expectedHash =
          scope === "admin"
            ? process.env.ADMIN_PASSWORD_HASH
            : process.env.APP_PASSWORD_HASH;

        let isValid = verifyPasswordScrypt(password, expectedHash);
        // Allow admin hash to unlock app scope if configured separately, without weakening admin scope
        if (!isValid && scope === "app" && config.adminAuthReady) {
          isValid = verifyPasswordScrypt(password, process.env.ADMIN_PASSWORD_HASH);
        }

        if (!isValid) {
          recordFailedAttempt(req, scope);
          recordActivity("login_failed", scope, `Failed ${scope} login attempt`);
          return sendJsonError(res, 401, "Invalid credentials. Please try again.");
        }

        clearRateLimit(req, scope);
        const expiresAt = issueSessionCookie(req, res, scope, remember);
        recordActivity("login_success", scope, `${scope === "admin" ? "Admin" : "User"} signed in`);

        return res.status(200).json({
          success: true,
          authenticated: true,
          scope,
          expiresAt
        });
      }

      return sendJsonError(res, 400, "Unsupported auth action");
    }

    return sendJsonError(res, 405, "Method not allowed");
  } catch (err) {
    const code = err?.statusCode && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
    return sendJsonError(res, code, code === 500 ? "Authentication service error" : err.message);
  }
}
