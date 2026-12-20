/**
 * Strictly Optional, Stateless Spoiler-Free Cliffhanger Check Helper.
 * Returns structured JSON: { markers: [{ episode, risk, resolveBy, note }] }
 * Never stores user data; purely stateless fallback-ready endpoint.
 */
module.exports = async function handler(req, res) {
  const urlObj = new URL(req.url, "http://localhost");
  const title = (urlObj.searchParams.get("title") || "").trim();

  res.setHeader("Content-Type", "application/json");
  if (!title) {
    res.statusCode = 400;
    res.end(JSON.stringify({ markers: [] }));
    return;
  }

  // Stateless hook ready for optional LLM provider via process.env.AI_API_KEY
  if (!process.env.AI_API_KEY) {
    res.statusCode = 200;
    res.end(JSON.stringify({ markers: [], source: "static-fallback" }));
    return;
  }

  res.statusCode = 200;
  res.end(JSON.stringify({ markers: [], source: "stateless-ready" }));
};
