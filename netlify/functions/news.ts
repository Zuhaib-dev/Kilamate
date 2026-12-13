import type { Handler, HandlerEvent } from "@netlify/functions";

// This is a server-only variable. Never prefix provider secrets with VITE_.
const GNEWS_KEY = process.env.GNEWS_API_KEY;

const jsonResponse = (statusCode: number, body: unknown, cache = false) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cache
      ? "public, max-age=600, s-maxage=1800, stale-while-revalidate=3600"
      : "no-store",
  },
  body: JSON.stringify(body),
});

export const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  const location = event.queryStringParameters?.location?.trim().replace(/\s+/g, " ");
  const state = event.queryStringParameters?.state?.trim().replace(/\s+/g, " ");
  const isLocationText = (value: string) => /^[\p{L}\p{M}\p{N}\s.'’,()-]+$/u.test(value);

  if (!location || location.length > 80 || !isLocationText(location)) {
    return jsonResponse(400, { error: "A valid location is required" });
  }

  if (state && (state.length > 80 || !isLocationText(state))) {
    return jsonResponse(400, { error: "Invalid state or region" });
  }

  if (!GNEWS_KEY) {
    return jsonResponse(500, { error: "News service is not configured" });
  }

  const baseLocation = state ? `(\"${location}\" OR \"${state}\")` : `\"${location}\"`;
  const query = `${baseLocation} AND (weather OR climate OR storm OR flood OR drought)`;
  const from = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=8&sortby=publishedAt&from=${encodeURIComponent(from)}&apikey=${GNEWS_KEY}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      return jsonResponse(502, { error: "News provider request failed" });
    }
    const data = await res.json();
    return jsonResponse(200, data, true);
  } catch {
    return jsonResponse(502, { error: "News provider request failed" });
  }
};
