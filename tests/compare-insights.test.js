const test = require("node:test");
const assert = require("node:assert/strict");

const { CURATED_CATALOG } = require("../data/curated-catalog.js");
const insights = require("../src/engine/compare-insights.js");

function findItem(id) {
  const item = CURATED_CATALOG.find((x) => x.id === id);
  assert.ok(item, `Missing curated item ${id}`);
  return item;
}

test("CompareInsights computes Verdict, Opportunity Cost, Proportional Bars, Winner Tags, and Combined Backlog", () => {
  const eva = findItem("anime-evangelion");     // 10.4h, rating 8.5
  const bb = findItem("series-breaking-bad");   // 48.6h, rating 9.5
  const op = findItem("anime-one-piece");       // 448.8h, rating 8.7

  const analysis = insights.buildCompareAnalysis(
    [eva, bb, op],
    { mode: "flat", dailyHours: 5.2 },
    {},
    new Date(2026, 11, 21)
  );

  // Verdict & Opportunity Cost + Nuanced Acclaim-to-Time Signal
  assert.equal(analysis.verdict.fastestTitle, "Neon Genesis Evangelion");
  assert.ok(analysis.verdict.opportunityText.includes("One Piece"));
  assert.ok(analysis.verdict.opportunityText.includes("Neon Genesis Evangelion + Breaking Bad"));
  assert.ok(analysis.verdict.opportunityText.includes("left over"));
  assert.ok(analysis.verdict.valueBalanceText.includes("Best Acclaim-to-Time Balance"));
  assert.ok(analysis.verdict.nuanceNote.includes("not a strict 1:1") || analysis.verdict.nuanceNote.includes("strict 1:1"));

  // Proportional Scale Bars (One Piece = 100%, others < 100%)
  assert.equal(analysis.scaleBars[2].percentWidth, 100);
  assert.ok(analysis.scaleBars[0].percentWidth < analysis.scaleBars[1].percentWidth);

  // Winner tags & Medium-Context Rating Labels
  assert.equal(analysis.entries[0].isFastest, true);       // Evangelion fastest
  assert.equal(analysis.entries[1].isHighestRated, true);  // Breaking Bad 9.5 highest rated
  assert.equal(analysis.entries[2].isFastest, false);
  assert.ok(analysis.entries[1].ratingContextLabel.includes("Top-tier Series"));
  assert.ok(analysis.entries[0].ratingContextLabel.includes("Acclaimed Anime"));

  // Expanded catalog size check (>= 80 flagship titles) and synopses
  assert.ok(CURATED_CATALOG.length >= 80);
  const uniqueIds = new Set(CURATED_CATALOG.map((x) => x.id));
  assert.equal(uniqueIds.size, CURATED_CATALOG.length);
  assert.ok(CURATED_CATALOG.every((x) => typeof x.synopsis === "string" && x.synopsis.length > 20));

  // Combined Back-to-Back Backlog
  assert.ok(analysis.combined.totalHours > 500);
  assert.equal(analysis.combined.milestones.length, 3);
  assert.equal(analysis.combined.milestones[0].title, "Neon Genesis Evangelion");
  assert.equal(analysis.combined.milestones[2].title, "One Piece");
});
