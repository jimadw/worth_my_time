const test = require("node:test");
const assert = require("node:assert/strict");

const { CURATED_CATALOG } = require("../data/curated-catalog.js");
const reverse = require("../src/engine/reverse-budget.js");

test("Reverse Budget 4.5h window includes Cyberpunk Edgerunners and A Short Hike, excludes Evangelion", () => {
  const results = reverse.findFittingExperiences(CURATED_CATALOG, 4.5);
  const ids = results.map((r) => r.item.id);

  assert.ok(ids.includes("anime-edgerunners")); // 10 * 25m = 4.17h
  assert.ok(ids.includes("game-short-hike"));   // 1.5h
  assert.ok(!ids.includes("anime-evangelion")); // 10.4h
  assert.ok(results[0].fitPercent >= results[results.length - 1].fitPercent);
});

test("Reverse Budget respects category filter", () => {
  const gamesOnly = reverse.findFittingExperiences(CURATED_CATALOG, 12, { category: "game" });
  assert.ok(gamesOnly.length >= 2); // A Short Hike (1.5h), Portal 2 (8.5h)
  assert.ok(gamesOnly.every((r) => r.item.medium === "game"));
});
