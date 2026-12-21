// Shared API base helper so trailing slashes in VITE_API_URL never create //api/...
export const API_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

export function apiUrl(path) {
  return `${API_BASE}${path}`;
}

/**
 * Parses a fetch response as JSON and returns clear, actionable errors
 * instead of a vague fallback when the backend isn't running or VITE_API_URL
 * is missing on a static host (which returns HTML index.html).
 */
export async function parseApiJson(res, fallbackMessage) {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await res.json().catch(() => null);
    if (data !== null) return { data, error: null };
  }

  if (contentType.includes("text/html")) {
    return {
      data: null,
      error:
        "Backend API URL is not configured (received HTML instead of JSON). Set VITE_API_URL to your deployed Express server URL and redeploy.",
    };
  }

  if (res.status >= 500) {
    return {
      data: null,
      error:
        "Could not reach the backend API server. Make sure `npm run dev:server` is running locally (or verify your Render server is live).",
    };
  }

  return { data: null, error: fallbackMessage };
}
