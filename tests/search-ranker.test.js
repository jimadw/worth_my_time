const test = require("node:test");
const assert = require("node:assert/strict");

const ranker = require("../src/engine/search-ranker.js");

test("SearchRanker ranks exact > starts-with > whole-word > partial and pins strong local matches", () => {
  const localPool = [
    { id: "cur-1", medium: "movie", title: "Dune: Part One & Part Two", rating: 8.4, films: [{ theatricalMin: 155 }] },
    { id: "cur-2", medium: "game", title: "Sand Dunes Simulator", rating: 7.0, playtimes: { mainHours: 5 } }
  ];

  const livePool = [
    { id: "live-1", source: "itunes", medium: "movie", title: "Dune", rating: 8.0, films: [{ theatricalMin: 155 }] },
    { id: "live-2", source: "jikan", medium: "anime", title: "Dune Adventures in Space", rating: 9.2, totalEpisodes: 12, avgEpisodeMin: 24 },
    { id: "noise-1", source: "itunes", medium: "movie", title: "Unrelated Comedy", rating: 9.5, films: [{ theatricalMin: 90 }] },
    { id: "broken-1", source: "itunes", medium: "movie", title: "Dune", rating: 9.0, films: [] }
  ];

  const ranked = ranker.rankAndMergeResults(localPool, livePool, "dune");
  const ids = ranked.map((x) => x.id);

  // Noise & zero-runtime broken entry excluded
  assert.ok(!ids.includes("noise-1"));
  assert.ok(!ids.includes("broken-1"));

  // Strong local starts-with ("Dune: Part One & Part Two") is pinned above live results
  assert.equal(ids[0], "cur-1");
  // Exact live ("Dune") ranks above live starts-with ("Dune Adventures...")
  assert.equal(ids[1], "live-1");
  assert.equal(ids[2], "live-2");
});

test("SearchRanker prefers Jikan Anime over TVMaze Anime duplicates regardless of order", () => {
  const tvmazeBleach = {
    id: "tvmaze-series-2100",
    source: "tvmaze",
    medium: "anime",
    isAnimeLike: true,
    title: "Bleach",
    rating: 8.1,
    totalEpisodes: 366,
    avgEpisodeMin: 24
  };
  const jikanBleach = {
    id: "jikan-anime-269",
    source: "jikan",
    medium: "anime",
    title: "Bleach",
    rating: 7.9,
    totalEpisodes: 366,
    avgEpisodeMin: 24
  };

  // Even when TVMaze arrives first in incomingItems, Jikan must win when TVMaze lacks valid multi-season data
  const ranked = ranker.rankAndMergeResults([], [tvmazeBleach, jikanBleach], "bleach");
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, "jikan-anime-269");
  assert.equal(ranked[0].numberingMode, undefined);
});

test("SearchRanker preserves genuine sequential multi-season structure for anime like JoJo", () => {
  const tvMazeJoJo = {
    id: "tvmaze-series-5555",
    source: "tvmaze",
    medium: "anime",
    isAnimeLike: true,
    title: "JoJo's Bizarre Adventure",
    rating: 8.5,
    numberingMode: "seasonal",
    seasons: [
      { season: 1, episodes: 26 },
      { season: 2, episodes: 48 },
      { season: 3, episodes: 39 },
      { season: 4, episodes: 39 },
      { season: 5, episodes: 38 }
    ],
    totalEpisodes: 190,
    avgEpisodeMin: 24
  };
  const jikanJoJo = {
    id: "jikan-anime-14719",
    source: "jikan",
    medium: "anime",
    title: "JoJo's Bizarre Adventure",
    subtitle: "David Production • 26 Episodes",
    rating: 8.0,
    totalEpisodes: 26,
    avgEpisodeMin: 24
  };

  const ranked = ranker.rankAndMergeResults([], [jikanJoJo, tvMazeJoJo], "jojo");
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, "jikan-anime-14719");
  assert.equal(ranked[0].numberingMode, "seasonal");
  assert.equal(ranked[0].seasons.length, 5);
  assert.equal(ranked[0].totalEpisodes, 190);
});
