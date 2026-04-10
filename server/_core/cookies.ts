import type { CookieOptions, Request } from "express";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function isIpAddress(host: string) {
  // Basic IPv4 check and IPv6 presence detection.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return host.includes(":");
}

function isSecureRequest(req: Request) {
  if (req.protocol === "https") return true;

  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;

  const protoList = Array.isArray(forwardedProto)
    ? forwardedProto
    : forwardedProto.split(",");

  return protoList.some(proto => proto.trim().toLowerCase() === "https");
}

export function getSessionCookieOptions(req: Request): CookieOptions {
  // Use the full CookieOptions type to allow maxAge
  const secure = isSecureRequest(req);

  return {
    httpOnly: true,
    path: "/",
    // Modern browsers require 'secure: true' if 'sameSite' is 'none'.
    // For local HTTP development, we must fallback to 'lax' to prevent the browser from dropping the cookie.
    sameSite: secure ? "none" : "lax",
    secure: secure,
    // Set a 1-year maxAge to ensure the session persists across browser restarts and navigation
    maxAge: 365 * 24 * 60 * 60 * 1000,
  };
}
