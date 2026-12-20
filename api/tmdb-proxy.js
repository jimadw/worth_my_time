/**
 * Strictly Optional, Stateless TMDB Proxy Helper.
 * Not required for static/index.html usage; deploy only if enriching with live TMDB keys.
 */
module.exports = async function handler(req, res) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    res.statusCode = 501;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "TMDB_API_KEY not configured; static fallback active." }));
    return;
  }

  const urlObj = new URL(req.url, "http://localhost");
  const query = urlObj.searchParams.get("q") || "";
  const type = urlObj.searchParams.get("type") === "tv" ? "tv" : "movie";

  if (!query.trim()) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Missing q parameter" }));
    return;
  }

  const upstream = `https://api.themoviedb.org/3/search/${type}?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}`;
  const upstreamRes = await fetch(upstream);
  const data = await upstreamRes.json();

  res.statusCode = upstreamRes.status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
};
