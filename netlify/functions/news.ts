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

  const query = event.queryStringParameters?.q?.trim();
  const from = event.queryStringParameters?.from;

  if (!query || query.length > 240) {
    return jsonResponse(400, { error: "Query must contain 1–240 characters" });
  }

  if (from && (!Number.isFinite(Date.parse(from)) || from.length > 40)) {
    return jsonResponse(400, { error: "Invalid 'from' date" });
  }

  if (!GNEWS_KEY) {
    return jsonResponse(500, { error: "News service is not configured" });
  }

  let url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=8&sortby=publishedAt&apikey=${GNEWS_KEY}`;
  if (from) {
    url += `&from=${encodeURIComponent(from)}`;
  }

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
