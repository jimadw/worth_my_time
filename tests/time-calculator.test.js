const test = require("node:test");
const assert = require("node:assert/strict");

const { CURATED_CATALOG } = require("../data/curated-catalog.js");
const calc = require("../src/engine/time-calculator.js");

function findItem(id) {
  const item = CURATED_CATALOG.find((x) => x.id === id);
  assert.ok(item, `Missing curated item ${id}`);
  return item;
}

test("Quick Reality Check calculates Evangelion remaining hours and tier", () => {
  const eva = findItem("anime-evangelion");
  const budget = { mode: "flat", dailyHours: 1.5 };
  const res = calc.calculateRemainingCommitment(eva, budget, {}, new Date(2026, 11, 20));

  // 26 eps * 24 min = 624 min = 10.4 hours
  assert.equal(res.remainingMinutes, 624);
  assert.equal(res.remainingHours, 10.4);
  assert.equal(res.estimatedDays, 7); // ceil(624 / 90) = 7
  assert.equal(res.tier.label, "Weekend Sprint");
});

test("One Piece Skip Fillers only subtracts fillers strictly AFTER currentEpisode", () => {
  const op = findItem("anime-one-piece");
  const budget = { mode: "flat", dailyHours: 2 };

  // Start at Ep 1 (0 completed) with skipFillers: true
  const fromStart = calc.calculateRemainingCommitment(op, budget, {
    currentEpisode: 1,
    skipFillers: true
  });

  // Start at Ep 520 (519 completed) with skipFillers: true
  // Fillers after 519: 542 (1), 575-578 (4), 590 (1), 626-628 (3), 747-750 (4), 780-782 (3), 895-896 (2), 907 (1), 1029-1030 (2)
  // Total post-519 fillers = 1+4+1+3+4+3+2+1+2 = 21
  const from520 = calc.calculateRemainingCommitment(op, budget, {
    currentEpisode: 520,
    skipFillers: true
  });

  assert.equal(from520.skippedFillerCount, 21);
  assert.equal(from520.remainingUnitsCount, (1122 - 519) - 21);
  assert.ok(fromStart.skippedFillerCount > from520.skippedFillerCount);
});

test("Seasonal TV progress accurately converts Season + Episode to remaining minutes", () => {
  const bb = findItem("series-breaking-bad");
  // S1=7, S2=13, S3=13, S4=13, S5=16 (total 62)
  // Next up: Season 3, Episode 4 -> completed = 7 + 13 + 3 = 23 -> remaining = 39 eps
  const res = calc.calculateRemainingCommitment(bb, { mode: "flat", dailyHours: 1.5 }, {
    currentSeason: 3,
    currentEpisode: 4,
    skipIntro: true
  });

  assert.equal(res.remainingUnitsCount, 39);
  assert.equal(res.remainingMinutes, Math.round(39 * (47 - 2.5)));
});

test("Movie trilogy supports Theatrical vs Extended cut & completedFilms", () => {
  const lotr = findItem("movie-lotr-trilogy");
  const theatrical = calc.calculateRemainingCommitment(lotr, { mode: "flat", dailyHours: 2 }, {
    movieCut: "theatrical",
    completedFilms: 0
  });
  const extendedAfterOne = calc.calculateRemainingCommitment(lotr, { mode: "flat", dailyHours: 2 }, {
    movieCut: "extended",
    completedFilms: 1
  });

  assert.equal(theatrical.remainingMinutes, 178 + 179 + 201);
  assert.equal(extendedAfterOne.remainingMinutes, 223 + 252);
  assert.equal(extendedAfterOne.remainingUnitsCount, 2);
});

test("Video Game playstyle & playedHours subtraction", () => {
  const elden = findItem("game-elden-ring");
  const comp = calc.calculateRemainingCommitment(elden, { mode: "flat", dailyHours: 2 }, {
    playstyle: "completionist",
    playedHours: 35
  });

  assert.equal(comp.totalHours, 135);
  assert.equal(comp.remainingHours, 100);
  assert.equal(comp.estimatedDays, 50);
  assert.equal(comp.tier.label, "Major Commitment");
});

test("Weekday vs Weekend budget split advances calendar days accurately", () => {
  const eva = findItem("anime-evangelion"); // 624 min
  // Start Sunday Dec 20, 2026: Sun=3h(180m), Mon-Fri=1h(60m*5=300m) -> 480m, Sat=3h(180m) -> 660m >= 624 -> 7 calendar days
  const res = calc.calculateRemainingCommitment(
    eva,
    { mode: "split", weekdayHours: 1, weekendHours: 3 },
    {},
    new Date(2026, 11, 20)
  );
  assert.equal(res.estimatedDays, 7);
});
