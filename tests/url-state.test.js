const test = require("node:test");
const assert = require("node:assert/strict");

const urlState = require("../src/engine/url-state.js");

test("URL state round-trip preserves mode, budget split, drawer progress, and compare IDs", () => {
  const original = {
    mode: "reality",
    category: "anime",
    budget: { mode: "split", weekdayHours: 1.5, weekendHours: 4.0 },
    activeDrawerId: "anime-one-piece",
    adjustmentsById: {
      "anime-one-piece": {
        currentSeason: 1,
        currentEpisode: 520,
        skipFillers: true,
        skipIntro: true
      }
    },
    compareIds: ["anime-one-piece", "game-elden-ring"],
    isCompareModalOpen: true
  };

  const query = urlState.serializeStateToQuery(original);
  const parsed = urlState.parseQueryToState(query);

  assert.equal(parsed.category, "anime");
  assert.deepEqual(parsed.budget, { mode: "split", weekdayHours: 1.5, weekendHours: 4.0 });
  assert.equal(parsed.activeDrawerId, "anime-one-piece");
  assert.equal(parsed.drawerAdjustments.currentEpisode, 520);
  assert.equal(parsed.drawerAdjustments.skipFillers, true);
  assert.equal(parsed.drawerAdjustments.skipIntro, true);
  assert.deepEqual(parsed.compareIds, ["anime-one-piece", "game-elden-ring"]);
  assert.equal(parsed.isCompareModalOpen, true);
});

test("URL parser gracefully ignores malformed parameters", () => {
  const parsed = urlState.parseQueryToState("?m=badmode&cat=invalid&dh=-5&s=abc");
  assert.equal(parsed.mode, undefined);
  assert.equal(parsed.category, undefined);
  assert.equal(parsed.budget, undefined);
});
