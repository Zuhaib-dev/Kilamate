type EdgeContext = {
  next: () => Promise<Response>;
};

const SITE_ORIGIN = "https://kilamate.netlify.app";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
      character
    ]!,
  );

function upsertMeta(html: string, attribute: "name" | "property", key: string, value: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace("</head>", `  ${tag}\n</head>`);
}

function upsertCanonical(html: string, canonicalUrl: string) {
  const tag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const pattern = /<link\s+rel=["']canonical["'][^>]*>/i;
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace("</head>", `  ${tag}\n</head>`);
}

export default async function citySeo(request: Request, context: EdgeContext) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;

  const url = new URL(request.url);
  const citySegment = url.pathname.split("/").filter(Boolean)[1];
  if (!citySegment) return response;

  let cityName: string;
  try {
    cityName = decodeURIComponent(citySegment).replace(/[-_]+/g, " ").trim();
  } catch {
    return response;
  }
  if (!cityName) return response;

  const rawLat = url.searchParams.get("lat");
  const rawLon = url.searchParams.get("lon");
  const lat = rawLat === null ? Number.NaN : Number(rawLat);
  const lon = rawLon === null ? Number.NaN : Number(rawLon);
  const validCoordinates =
    Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;

  const canonical = new URL(`/city/${encodeURIComponent(cityName).toLowerCase()}`, SITE_ORIGIN);
  if (validCoordinates) {
    canonical.searchParams.set("lat", lat.toFixed(4));
    canonical.searchParams.set("lon", lon.toFixed(4));
  }

  const title = `Weather in ${cityName} | Forecast & Air Quality | Kilamate`;
  const description = `Check the weather forecast for ${cityName} on Kilamate, with current conditions, hourly and 5-day forecasts, and an estimated air quality index.`;
  let html = await response.text();

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = upsertMeta(html, "name", "description", description);
  html = upsertMeta(html, "name", "robots", validCoordinates ? "index, follow, max-image-preview:large" : "noindex, follow");
  html = upsertMeta(html, "property", "og:url", canonical.toString());
  html = upsertMeta(html, "property", "og:title", title);
  html = upsertMeta(html, "property", "og:description", description);
  html = upsertMeta(html, "property", "og:image", `${SITE_ORIGIN}/og-image.png`);
  html = upsertMeta(html, "name", "twitter:url", canonical.toString());
  html = upsertMeta(html, "name", "twitter:title", title);
  html = upsertMeta(html, "name", "twitter:description", description);
  html = upsertCanonical(html, canonical.toString());

  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: canonical.toString(),
    about: {
      "@type": "Place",
      name: cityName,
      ...(validCoordinates ? { geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lon } } : {}),
    },
  }).replace(/</g, "\\u003c");
  html = html.replace("</head>", `  <script type="application/ld+json">${structuredData}</script>\n</head>`);

  const escapedCity = escapeHtml(cityName);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><main><h1>Weather forecast for ${escapedCity}</h1><p>Loading the latest local forecast and air quality estimate.</p></main></div>`,
  );

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
