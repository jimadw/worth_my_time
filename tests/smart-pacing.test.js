const test = require("node:test");
const assert = require("node:assert/strict");

const { CURATED_CATALOG } = require("../data/curated-catalog.js");
const pacing = require("../src/engine/smart-pacing.js");

function findItem(id) {
  const item = CURATED_CATALOG.find((x) => x.id === id);
  assert.ok(item, `Missing curated item ${id}`);
  return item;
}

test("Smart Pacing backtracks before a high-risk cliffhanger when batch > 1", () => {
  const eva = findItem("anime-evangelion");
  // Evangelion Ep 2 is marked risk: "high" (resolveBy: 3).
  // Daily budget = 1.0h (60m) fits Ep 1 (24m) + Ep 2 (24m) = 48m.
  // Planner MUST backtrack Day 1 to Ep 1 [SAFE STOP] and pair Ep 2-3 on Day 2!
  const plan = pacing.generatePacingPlan(
    eva,
    { mode: "flat", dailyHours: 1.0 },
    {},
    { startDate: new Date(2026, 11, 21) }
  );

  assert.equal(plan.sessions[0].unitLabel, "EP 01");
  assert.equal(plan.sessions[0].tag, "SAFE STOP");
  assert.ok(plan.sessions[0].note.includes("EP 02"));
  assert.equal(plan.sessions[1].unitLabel, "EP 02 – EP 03");
  assert.ok(plan.cliffhangersAvoided >= 1);
});

test("Smart Pacing stretches +35% on single-episode cliffhanger if resolution fits", () => {
  // Custom short show where Ep 1 is 24m and high-risk (resolveBy: 2), budget = 40m (fits 1 ep, +35% = 54m >= 48m)
  const synthetic = {
    id: "synth-stretch",
    medium: "anime",
    title: "Test Stretch",
    totalEpisodes: 4,
    avgEpisodeMin: 24,
    introOutroMin: 3,
    numberingMode: "absolute",
    cliffhangers: [{ episode: 1, risk: "high", resolveBy: 2, note: "Premiere twist." }]
  };

  const plan = pacing.generatePacingPlan(
    synthetic,
    { mode: "flat", dailyHours: 40 / 60 },
    {},
    { startDate: new Date(2026, 11, 21) }
  );

  assert.equal(plan.sessions[0].unitLabel, "EP 01 – EP 02");
  assert.equal(plan.sessions[0].tag, "ARC RESOLUTION");
});

test("Standalone movies never split across days by default", () => {
  const parasite = findItem("movie-parasite"); // 132m
  // Even with 1.5h (90m) budget, standalone movie stays 1 unbroken session
  const plan = pacing.generatePacingPlan(
    parasite,
    { mode: "flat", dailyHours: 1.5 },
    { allowSplitLongMovies: false },
    { startDate: new Date(2026, 11, 21) }
  );

  assert.equal(plan.sessions.length, 1);
  assert.equal(plan.sessions[0].durationMin, 132);
  assert.equal(plan.sessions[0].tag, "FEATURE COMPLETE");
});

test("Long epic movies split cleanly when allowSplitLongMovies is enabled", () => {
  const lotr = findItem("movie-lotr-trilogy");
  const plan = pacing.generatePacingPlan(
    lotr,
    { mode: "flat", dailyHours: 2.0 },
    { movieCut: "extended", allowSplitLongMovies: true },
    { startDate: new Date(2026, 11, 21) }
  );

  // 3 extended films (>150m each) split into 6 intermission sessions
  assert.equal(plan.sessions.length, 6);
  assert.ok(plan.sessions[0].unitLabel.includes("(Part I)"));
});

test("Video Game timeline emits milestone callouts", () => {
  const portal = findItem("game-portal-2"); // Main 8.5h, milestone at 3.5h and 8.5h
  const plan = pacing.generatePacingPlan(
    portal,
    { mode: "flat", dailyHours: 2.0 },
    { playstyle: "main" },
    { startDate: new Date(2026, 11, 21) }
  );

  assert.equal(plan.sessions.length, 5);
  assert.ok(plan.sessions.some((s) => s.tag.includes("MILESTONE")));
  assert.equal(plan.sessions[plan.sessions.length - 1].tag, "PLAYTHROUGH COMPLETE");
});
