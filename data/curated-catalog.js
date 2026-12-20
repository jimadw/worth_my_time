(function (root) {
  "use strict";

  /**
   * Expanded Flagship Cross-Media Catalog (86 titles: 18 Anime, 18 Series, 18 Movies/Franchises, 32 Games).
   * - Anime: direct Jikan/MAL artwork URLs
   * - Games: official Steam CDN vertical library covers (library_600x900_2x.jpg + header.jpg fallback)
   * - TV Series: hydrated via keyless CORS-enabled TVMaze API + cached in localStorage
   * - Movies: hydrated via keyless CORS-enabled Wikipedia REST API + cached in localStorage
   */
  const CURATED_CATALOG = [
    // =========================================================================
    // ANIME (18 Titles)
    // =========================================================================
    {
      id: "anime-evangelion",
      malId: 30,
      medium: "anime",
      title: "Neon Genesis Evangelion",
      year: 1995,
      subtitle: "Studio Gainax • 26 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1314/108941l.jpg",
      ambientHex: "#7A3B2E",
      rating: 8.5,
      genres: ["Mecha", "Psychological", "Sci-Fi"],
      totalEpisodes: 26,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Arrival & Early Angels", startEp: 1, endEp: 6 },
        { name: "Action Arc", startEp: 7, endEp: 13 },
        { name: "Descent & Instrumentality", startEp: 14, endEp: 26 }
      ],
      cliffhangers: [
        { episode: 2, risk: "high", resolveBy: 3, note: "Ends mid-aftermath; Ep 3 closes the immediate tension." },
        { episode: 18, risk: "high", resolveBy: 19, note: "Heavy dramatic turn; Ep 19 completes the sequence." },
        { episode: 22, risk: "high", resolveBy: 23, note: "Psychological cliffhanger that resolves cleanly in Ep 23." },
        { episode: 24, risk: "high", resolveBy: 25, note: "Major narrative hinge before the two-part finale." }
      ]
    },
    {
      id: "anime-one-piece",
      malId: 21,
      medium: "anime",
      title: "One Piece",
      year: 1999,
      subtitle: "Toei Animation • 1,122 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1244/138851l.jpg",
      ambientHex: "#8C4A32",
      rating: 8.7,
      genres: ["Adventure", "Fantasy", "Shonen"],
      totalEpisodes: 1122,
      avgEpisodeMin: 24,
      introOutroMin: 4,
      numberingMode: "absolute",
      fillerRanges: [
        [54, 61], [98, 99], [102, 102], [131, 143], [196, 206],
        [220, 226], [279, 283], [291, 292], [303, 303], [317, 319],
        [326, 336], [382, 384], [406, 407], [426, 429], [457, 458],
        [492, 492], [542, 542], [575, 578], [590, 590], [626, 628],
        [747, 750], [780, 782], [895, 896], [907, 907], [1029, 1030]
      ],
      arcs: [
        { name: "East Blue Saga", startEp: 1, endEp: 61 },
        { name: "Alabasta Saga", startEp: 62, endEp: 135 },
        { name: "Sky Island Saga", startEp: 136, endEp: 206 },
        { name: "Water 7 & Enies Lobby", startEp: 207, endEp: 325 },
        { name: "Summit War Saga", startEp: 385, endEp: 516 },
        { name: "Dressrosa Saga", startEp: 579, endEp: 746 },
        { name: "Wano Country Saga", startEp: 892, endEp: 1085 }
      ],
      cliffhangers: [
        { episode: 37, risk: "high", resolveBy: 38, note: "Arlong Park turning point; pair with Ep 38." },
        { episode: 278, risk: "high", resolveBy: 279, note: "Enies Lobby declaration; pause after canon continuation." },
        { episode: 405, risk: "high", resolveBy: 408, note: "Sabaody climax; avoid stopping right at Ep 405." },
        { episode: 483, risk: "high", resolveBy: 485, note: "Marineford flashpoint; resolve through Ep 485." },
        { episode: 1015, risk: "high", resolveBy: 1016, note: "Rooftop confrontation climax." }
      ]
    },
    {
      id: "anime-cowboy-bebop",
      malId: 1,
      medium: "anime",
      title: "Cowboy Bebop",
      year: 1998,
      subtitle: "Sunrise • 26 Sessions",
      posterUrl: "https://cdn.myanimelist.net/images/anime/4/19644l.jpg",
      ambientHex: "#6E5536",
      rating: 8.8,
      genres: ["Sci-Fi", "Noir", "Space Western"],
      totalEpisodes: 26,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Jupiter Jazz Two-Parter", startEp: 12, endEp: 13 },
        { name: "The Real Folk Blues", startEp: 25, endEp: 26 }
      ],
      cliffhangers: [
        { episode: 12, risk: "high", resolveBy: 13, note: "Part 1 of a two-episode story; watch Ep 13 together." },
        { episode: 25, risk: "high", resolveBy: 26, note: "Part 1 of the series finale; finish with Ep 26." }
      ]
    },
    {
      id: "anime-edgerunners",
      malId: 42310,
      medium: "anime",
      title: "Cyberpunk: Edgerunners",
      year: 2022,
      subtitle: "Studio Trigger • 10 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1818/126435l.jpg",
      ambientHex: "#8B6F28",
      rating: 8.6,
      genres: ["Cyberpunk", "Action", "Drama"],
      totalEpisodes: 10,
      avgEpisodeMin: 25,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Act I — Crew", startEp: 1, endEp: 4 },
        { name: "Act II — Escalation", startEp: 5, endEp: 7 },
        { name: "Act III — Endgame", startEp: 8, endEp: 10 }
      ],
      cliffhangers: [
        { episode: 6, risk: "high", resolveBy: 7, note: "Mid-series fracture; Ep 7 resets the pacing cleanly." },
        { episode: 9, risk: "high", resolveBy: 10, note: "Penultimate cliffhanger; pair with finale Ep 10." }
      ]
    },
    {
      id: "anime-aot",
      malId: 16498,
      medium: "anime",
      title: "Attack on Titan",
      year: 2013,
      subtitle: "Wit Studio / MAPPA • 94 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/10/47347l.jpg",
      ambientHex: "#6E352C",
      rating: 8.9,
      genres: ["Dark Fantasy", "Action", "Mystery"],
      totalEpisodes: 94,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 25 },
        { season: 2, episodes: 12 },
        { season: 3, episodes: 22 },
        { season: 4, episodes: 35 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Fall of Shiganshina & Trost", startEp: 1, endEp: 13 },
        { name: "Female Titan Arc", startEp: 14, endEp: 25 },
        { name: "Return to Shiganshina", startEp: 50, endEp: 59 }
      ],
      cliffhangers: [
        { episode: 5, risk: "high", resolveBy: 6, note: "Sudden battle twist; Ep 6 gives immediate resolution." },
        { episode: 31, risk: "high", resolveBy: 32, note: "Major identity reveal; continue through Ep 32." },
        { episode: 55, risk: "high", resolveBy: 56, note: "High-stakes confrontation; pair with Ep 56." }
      ]
    },
    {
      id: "anime-frieren",
      malId: 52991,
      medium: "anime",
      title: "Frieren: Beyond Journey's End",
      year: 2023,
      subtitle: "Madhouse • 28 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1015/138006l.jpg",
      ambientHex: "#4E6354",
      rating: 9.3,
      genres: ["Fantasy", "Adventure", "Drama"],
      totalEpisodes: 28,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Aura the Guillotine", startEp: 7, endEp: 10 },
        { name: "First-Class Mage Exam", startEp: 18, endEp: 28 }
      ],
      cliffhangers: [
        { episode: 8, risk: "high", resolveBy: 10, note: "Standoff begins; Ep 10 concludes the arc cleanly." },
        { episode: 25, risk: "high", resolveBy: 26, note: "Mid-exam confrontation; Ep 26 completes the fight." }
      ]
    },
    {
      id: "anime-fmab",
      malId: 5114,
      medium: "anime",
      title: "Fullmetal Alchemist: Brotherhood",
      year: 2009,
      subtitle: "Bones • 64 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1208/94745l.jpg",
      ambientHex: "#7A3E30",
      rating: 9.1,
      genres: ["Adventure", "Dark Fantasy", "Steampunk"],
      totalEpisodes: 64,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [[1, 1], [27, 27]],
      arcs: [
        { name: "Briggs & Northern Frontier", startEp: 33, endEp: 45 },
        { name: "Promised Day", startEp: 46, endEp: 64 }
      ],
      cliffhangers: [
        { episode: 19, risk: "high", resolveBy: 20, note: "Tense underground sequence; resolves in Ep 20." },
        { episode: 53, risk: "high", resolveBy: 54, note: "High-intensity battle climax; watch through Ep 54." }
      ]
    },
    {
      id: "anime-steins-gate",
      malId: 9253,
      medium: "anime",
      title: "Steins;Gate",
      year: 2011,
      subtitle: "White Fox • 24 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1935/127974l.jpg",
      ambientHex: "#5B5343",
      rating: 9.1,
      genres: ["Sci-Fi", "Thriller", "Mystery"],
      totalEpisodes: 24,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Setup & Experiments", startEp: 1, endEp: 11 },
        { name: "Timeline Fracture", startEp: 12, endEp: 24 }
      ],
      cliffhangers: [
        { episode: 12, risk: "high", resolveBy: 13, note: "Major midpoint inflection; Ep 13 stabilizes the arc." },
        { episode: 22, risk: "high", resolveBy: 24, note: "Final convergence begins; best finished through Ep 24." }
      ]
    },
    {
      id: "anime-death-note",
      malId: 1535,
      medium: "anime",
      title: "Death Note",
      year: 2006,
      subtitle: "Madhouse • 37 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1079/138100l.jpg",
      ambientHex: "#583A38",
      rating: 8.6,
      genres: ["Psychological", "Thriller", "Supernatural"],
      totalEpisodes: 37,
      avgEpisodeMin: 23,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "L Investigation Arc", startEp: 1, endEp: 25 },
        { name: "Successor Arc", startEp: 26, endEp: 37 }
      ],
      cliffhangers: [
        { episode: 7, risk: "high", resolveBy: 8, note: "Cat-and-mouse confrontation; resolves in Ep 8." },
        { episode: 24, risk: "high", resolveBy: 25, note: "Climactic confrontation; complete through Ep 25." }
      ]
    },
    {
      id: "anime-chainsaw-man",
      malId: 44511,
      medium: "anime",
      title: "Chainsaw Man",
      year: 2022,
      subtitle: "MAPPA • 12 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1806/126216l.jpg",
      ambientHex: "#873D2B",
      rating: 8.5,
      genres: ["Action", "Horror", "Supernatural"],
      totalEpisodes: 12,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Eternity Devil", startEp: 5, endEp: 7 },
        { name: "Katana Man Arc", startEp: 8, endEp: 12 }
      ],
      cliffhangers: [
        { episode: 8, risk: "high", resolveBy: 9, note: "Sudden ambush cliffhanger; pair with Ep 9." }
      ]
    },
    {
      id: "anime-hxh",
      malId: 11061,
      medium: "anime",
      title: "Hunter x Hunter (2011)",
      year: 2011,
      subtitle: "Madhouse • 148 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1337/99013l.jpg",
      ambientHex: "#4D6644",
      rating: 9.0,
      genres: ["Adventure", "Fantasy", "Action"],
      totalEpisodes: 148,
      avgEpisodeMin: 23,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [[13, 13], [26, 26]],
      arcs: [
        { name: "Hunter Exam", startEp: 1, endEp: 21 },
        { name: "Yorknew City", startEp: 37, endEp: 58 },
        { name: "Greed Island", startEp: 59, endEp: 75 },
        { name: "Chimera Ant", startEp: 76, endEp: 136 }
      ],
      cliffhangers: [
        { episode: 47, risk: "high", resolveBy: 48, note: "Yorknew clash begins; Ep 48 closes the encounter." },
        { episode: 116, risk: "high", resolveBy: 117, note: "Palace invasion peak; pair with Ep 117." },
        { episode: 131, risk: "high", resolveBy: 132, note: "Major turning point; finish through Ep 132." }
      ]
    },
    {
      id: "anime-vinland-saga",
      malId: 37521,
      medium: "anime",
      title: "Vinland Saga",
      year: 2019,
      subtitle: "Wit / MAPPA • 48 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1500/103005l.jpg",
      ambientHex: "#495B63",
      rating: 8.8,
      genres: ["Historical", "Action", "Drama"],
      totalEpisodes: 48,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 24 },
        { season: 2, episodes: 24 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Prologue — Askeladd Band", startEp: 1, endEp: 24 },
        { name: "Farmland Saga", startEp: 25, endEp: 48 }
      ],
      cliffhangers: [
        { episode: 23, risk: "high", resolveBy: 24, note: "Prologue climax; finish Season 1 with Ep 24." }
      ]
    },
    {
      id: "anime-jujutsu-kaisen",
      malId: 40748,
      medium: "anime",
      title: "Jujutsu Kaisen",
      year: 2020,
      subtitle: "MAPPA • 47 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1171/109222l.jpg",
      ambientHex: "#514866",
      rating: 8.6,
      genres: ["Action", "Supernatural", "Dark Fantasy"],
      totalEpisodes: 47,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 24 },
        { season: 2, episodes: 23 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Kyoto Goodwill Event", startEp: 14, endEp: 21 },
        { name: "Hidden Inventory", startEp: 25, endEp: 29 },
        { name: "Shibuya Incident", startEp: 30, endEp: 47 }
      ],
      cliffhangers: [
        { episode: 27, risk: "high", resolveBy: 28, note: "Flashback confrontation; resolves cleanly in Ep 28." },
        { episode: 42, risk: "high", resolveBy: 43, note: "Shibuya turning point; continue through Ep 43." }
      ]
    },
    {
      id: "anime-monster",
      malId: 19,
      medium: "anime",
      title: "Monster",
      year: 2004,
      subtitle: "Madhouse • 74 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/10/18793l.jpg",
      ambientHex: "#4D463F",
      rating: 8.9,
      genres: ["Mystery", "Psychological", "Thriller"],
      totalEpisodes: 74,
      avgEpisodeMin: 24,
      introOutroMin: 2.5,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Düsseldorf & Fugitive", startEp: 1, endEp: 24 },
        { name: "Munich Investigation", startEp: 25, endEp: 39 },
        { name: "Prague & Ruhenheim", startEp: 40, endEp: 74 }
      ],
      cliffhangers: [
        { episode: 38, risk: "high", resolveBy: 39, note: "Munich library climax; resolve with Ep 39." }
      ]
    },
    {
      id: "anime-mob-psycho",
      malId: 32182,
      medium: "anime",
      title: "Mob Psycho 100",
      year: 2016,
      subtitle: "Bones • 37 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/8/80356l.jpg",
      ambientHex: "#4F5469",
      rating: 8.7,
      genres: ["Action", "Comedy", "Supernatural"],
      totalEpisodes: 37,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 12 },
        { season: 2, episodes: 13 },
        { season: 3, episodes: 12 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Claw 7th Division", startEp: 8, endEp: 12 },
        { name: "World Domination", startEp: 20, endEp: 25 }
      ],
      cliffhangers: [
        { episode: 19, risk: "high", resolveBy: 20, note: "Mid-season shock; Ep 20 brings immediate resolution." }
      ]
    },
    {
      id: "anime-code-geass",
      malId: 1575,
      medium: "anime",
      title: "Code Geass: Lelouch of the Rebellion",
      year: 2006,
      subtitle: "Sunrise • 50 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1032/135088l.jpg",
      ambientHex: "#663647",
      rating: 8.7,
      genres: ["Mecha", "Strategy", "Drama"],
      totalEpisodes: 50,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 25 },
        { season: 2, episodes: 25 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Black Rebellion", startEp: 1, endEp: 25 },
        { name: "Zero Requiem", startEp: 26, endEp: 50 }
      ],
      cliffhangers: [
        { episode: 22, risk: "high", resolveBy: 23, note: "Infamous turning point; pair with Ep 23." },
        { episode: 25, risk: "high", resolveBy: 26, note: "Season 1 finale cliffhanger; pair with S2 Ep 1." }
      ]
    },
    {
      id: "anime-samurai-champloo",
      malId: 205,
      medium: "anime",
      title: "Samurai Champloo",
      year: 2004,
      subtitle: "Manglobe • 26 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/1370/135212l.jpg",
      ambientHex: "#7A4834",
      rating: 8.5,
      genres: ["Action", "Adventure", "Historical"],
      totalEpisodes: 26,
      avgEpisodeMin: 24,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [
        { name: "Three-Part Finale", startEp: 24, endEp: 26 }
      ],
      cliffhangers: [
        { episode: 24, risk: "high", resolveBy: 26, note: "Finale arc begins; complete through Ep 26." }
      ]
    },
    {
      id: "anime-made-in-abyss",
      malId: 34599,
      medium: "anime",
      title: "Made in Abyss",
      year: 2017,
      subtitle: "Kinema Citrus • 25 Episodes",
      posterUrl: "https://cdn.myanimelist.net/images/anime/6/86733l.jpg",
      ambientHex: "#495E4F",
      rating: 8.6,
      genres: ["Adventure", "Dark Fantasy", "Mystery"],
      totalEpisodes: 25,
      avgEpisodeMin: 25,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 13 },
        { season: 2, episodes: 12 }
      ],
      fillerRanges: [],
      arcs: [
        { name: "Descent to Fourth Layer", startEp: 1, endEp: 13 },
        { name: "Golden City of the Scorching Sun", startEp: 14, endEp: 25 }
      ],
      cliffhangers: [
        { episode: 10, risk: "high", resolveBy: 11, note: "Intense Fourth Layer moment; pair with Ep 11." }
      ]
    },

    // =========================================================================
    // TV SERIES (18 Titles — hydrated via TVMaze API + localStorage cache)
    // =========================================================================
    {
      id: "series-breaking-bad",
      medium: "series",
      title: "Breaking Bad",
      year: 2008,
      subtitle: "AMC • 5 Seasons • 62 Episodes",
      posterUrl: "",
      tvMazeQuery: "Breaking Bad",
      ambientHex: "#6D6234",
      rating: 9.5,
      genres: ["Crime", "Drama", "Thriller"],
      totalEpisodes: 62,
      avgEpisodeMin: 47,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 7 },
        { season: 2, episodes: 13 },
        { season: 3, episodes: 13 },
        { season: 4, episodes: 13 },
        { season: 5, episodes: 16 }
      ],
      arcs: [
        { name: "Season 1", startEp: 1, endEp: 7 },
        { name: "Season 4 Endgame", startEp: 44, endEp: 46 },
        { name: "Final 3-Episode Run", startEp: 60, endEp: 62 }
      ],
      cliffhangers: [
        { episode: 32, risk: "high", resolveBy: 33, note: "Season 3 finale cliffhanger; pair with S04E01." },
        { episode: 54, risk: "high", resolveBy: 55, note: "Mid-Season 5 hiatus hinge; resolves in S05E09." },
        { episode: 59, risk: "high", resolveBy: 60, note: "Desert standoff; complete through Ozymandias (Ep 60)." }
      ]
    },
    {
      id: "series-chernobyl",
      medium: "series",
      title: "Chernobyl",
      year: 2019,
      subtitle: "HBO Miniseries • 5 Episodes",
      posterUrl: "",
      tvMazeQuery: "Chernobyl",
      ambientHex: "#4E5B52",
      rating: 9.3,
      genres: ["Historical", "Drama", "Thriller"],
      totalEpisodes: 5,
      avgEpisodeMin: 65,
      introOutroMin: 2,
      numberingMode: "seasonal",
      seasons: [{ season: 1, episodes: 5 }],
      arcs: [{ name: "Complete Miniseries", startEp: 1, endEp: 5 }],
      cliffhangers: [
        { episode: 2, risk: "high", resolveBy: 3, note: "Escalating crisis into the core response; Ep 3 resolves immediate tension." }
      ]
    },
    {
      id: "series-severance",
      medium: "series",
      title: "Severance",
      year: 2022,
      subtitle: "Apple TV+ • 2 Seasons • 19 Episodes",
      posterUrl: "",
      tvMazeQuery: "Severance",
      ambientHex: "#3C575C",
      rating: 8.7,
      genres: ["Sci-Fi", "Mystery", "Psychological"],
      totalEpisodes: 19,
      avgEpisodeMin: 48,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 9 },
        { season: 2, episodes: 10 }
      ],
      arcs: [
        { name: "Season 1 — Macrodata Refinement", startEp: 1, endEp: 9 },
        { name: "Season 2 — Cold Harbor", startEp: 10, endEp: 19 }
      ],
      cliffhangers: [
        { episode: 8, risk: "high", resolveBy: 9, note: "Overtime contingency starts; pair with S01 finale Ep 9." }
      ]
    },
    {
      id: "series-arcane",
      medium: "series",
      title: "Arcane",
      year: 2021,
      subtitle: "Fortiche • 2 Seasons • 18 Episodes",
      posterUrl: "",
      tvMazeQuery: "Arcane",
      ambientHex: "#5C4962",
      rating: 9.0,
      genres: ["Animation", "Steampunk", "Drama"],
      totalEpisodes: 18,
      avgEpisodeMin: 41,
      introOutroMin: 3,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 9 },
        { season: 2, episodes: 9 }
      ],
      arcs: [
        { name: "S1 Act I", startEp: 1, endEp: 3 },
        { name: "S1 Act II", startEp: 4, endEp: 6 },
        { name: "S1 Act III", startEp: 7, endEp: 9 },
        { name: "S2 Finale Act", startEp: 16, endEp: 18 }
      ],
      cliffhangers: [
        { episode: 2, risk: "high", resolveBy: 3, note: "Act I ends cleanly at Ep 3." },
        { episode: 5, risk: "high", resolveBy: 6, note: "Act II finishes at Ep 6." }
      ]
    },
    {
      id: "series-better-call-saul",
      medium: "series",
      title: "Better Call Saul",
      year: 2015,
      subtitle: "AMC • 6 Seasons • 63 Episodes",
      posterUrl: "",
      tvMazeQuery: "Better Call Saul",
      ambientHex: "#7A5230",
      rating: 9.0,
      genres: ["Crime", "Drama", "Legal"],
      totalEpisodes: 63,
      avgEpisodeMin: 48,
      introOutroMin: 2,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 10 },
        { season: 2, episodes: 10 },
        { season: 3, episodes: 10 },
        { season: 4, episodes: 10 },
        { season: 5, episodes: 10 },
        { season: 6, episodes: 13 }
      ],
      arcs: [
        { name: "Chicanery Arc", startEp: 21, endEp: 25 },
        { name: "Final Black-and-White Epilogue", startEp: 60, endEp: 63 }
      ],
      cliffhangers: [
        { episode: 57, risk: "high", resolveBy: 58, note: "Mid-season 6 shock; watch Ep 58 before stopping." }
      ]
    },
    {
      id: "series-the-bear",
      medium: "series",
      title: "The Bear",
      year: 2022,
      subtitle: "FX • 4 Seasons • 38 Episodes",
      posterUrl: "",
      tvMazeQuery: "The Bear",
      ambientHex: "#4D5A66",
      rating: 8.6,
      genres: ["Drama", "Comedy-Drama"],
      totalEpisodes: 38,
      avgEpisodeMin: 32,
      introOutroMin: 2,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 8 },
        { season: 2, episodes: 10 },
        { season: 3, episodes: 10 },
        { season: 4, episodes: 10 }
      ],
      arcs: [
        { name: "The Original Beef", startEp: 1, endEp: 8 },
        { name: "Opening Night", startEp: 9, endEp: 18 }
      ],
      cliffhangers: [
        { episode: 7, risk: "high", resolveBy: 8, note: "High-pressure single-take episode; pair with S01 finale Ep 8." }
      ]
    },
    {
      id: "series-true-detective-s1",
      medium: "series",
      title: "True Detective: Season 1",
      year: 2014,
      subtitle: "HBO Anthology • 8 Episodes",
      posterUrl: "",
      tvMazeQuery: "True Detective",
      ambientHex: "#5B533F",
      rating: 8.9,
      genres: ["Crime", "Noir", "Mystery"],
      totalEpisodes: 8,
      avgEpisodeMin: 58,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [{ season: 1, episodes: 8 }],
      arcs: [{ name: "Louisiana Case", startEp: 1, endEp: 8 }],
      cliffhangers: [
        { episode: 4, risk: "high", resolveBy: 5, note: "Undercover operation climax; Ep 5 shifts the timeline cleanly." }
      ]
    },
    {
      id: "series-andor",
      medium: "series",
      title: "Andor",
      year: 2022,
      subtitle: "Lucasfilm • 2 Seasons • 24 Episodes",
      posterUrl: "",
      tvMazeQuery: "Andor",
      ambientHex: "#694A39",
      rating: 8.4,
      genres: ["Sci-Fi", "Espionage", "Drama"],
      totalEpisodes: 24,
      avgEpisodeMin: 45,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 12 },
        { season: 2, episodes: 12 }
      ],
      arcs: [
        { name: "Ferrix Arc", startEp: 1, endEp: 3 },
        { name: "Aldhani Heist", startEp: 4, endEp: 6 },
        { name: "Narkina 5 Prison", startEp: 8, endEp: 10 }
      ],
      cliffhangers: [
        { episode: 2, risk: "high", resolveBy: 3, note: "3-episode arc format; Ep 3 closes the opening story." },
        { episode: 5, risk: "high", resolveBy: 6, note: "Heist prep; Ep 6 completes the Aldhani arc." },
        { episode: 9, risk: "high", resolveBy: 10, note: "Prison tension peaks; Ep 10 resolves the arc." }
      ]
    },
    {
      id: "series-shogun",
      medium: "series",
      title: "Shōgun",
      year: 2024,
      subtitle: "FX • 10 Episodes",
      posterUrl: "",
      tvMazeQuery: "Shogun",
      ambientHex: "#664D36",
      rating: 8.7,
      genres: ["Historical", "Drama", "War"],
      totalEpisodes: 10,
      avgEpisodeMin: 60,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [{ season: 1, episodes: 10 }],
      arcs: [{ name: "Osaka & Crimson Sky", startEp: 1, endEp: 10 }],
      cliffhangers: [
        { episode: 8, risk: "high", resolveBy: 9, note: "Political turning point; Ep 9 delivers major resolution." }
      ]
    },
    {
      id: "series-fleabag",
      medium: "series",
      title: "Fleabag",
      year: 2016,
      subtitle: "BBC • 2 Seasons • 12 Episodes",
      posterUrl: "",
      tvMazeQuery: "Fleabag",
      ambientHex: "#6E3A3D",
      rating: 8.7,
      genres: ["Comedy-Drama", "Character Study"],
      totalEpisodes: 12,
      avgEpisodeMin: 27,
      introOutroMin: 1,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 6 },
        { season: 2, episodes: 6 }
      ],
      arcs: [
        { name: "Season 1", startEp: 1, endEp: 6 },
        { name: "Season 2", startEp: 7, endEp: 12 }
      ],
      cliffhangers: []
    },
    {
      id: "series-the-sopranos",
      medium: "series",
      title: "The Sopranos",
      year: 1999,
      subtitle: "HBO • 6 Seasons • 86 Episodes",
      posterUrl: "",
      tvMazeQuery: "The Sopranos",
      ambientHex: "#5B3B35",
      rating: 9.2,
      genres: ["Crime", "Drama"],
      totalEpisodes: 86,
      avgEpisodeMin: 55,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 13 },
        { season: 2, episodes: 13 },
        { season: 3, episodes: 13 },
        { season: 4, episodes: 13 },
        { season: 5, episodes: 13 },
        { season: 6, episodes: 21 }
      ],
      arcs: [
        { name: "Pine Barrens & S3", startEp: 27, endEp: 39 },
        { name: "Final Blue Comet Run", startEp: 84, endEp: 86 }
      ],
      cliffhangers: [
        { episode: 85, risk: "high", resolveBy: 86, note: "Penultimate episode sets up the series finale." }
      ]
    },
    {
      id: "series-the-wire",
      medium: "series",
      title: "The Wire",
      year: 2002,
      subtitle: "HBO • 5 Seasons • 60 Episodes",
      posterUrl: "",
      tvMazeQuery: "The Wire",
      ambientHex: "#4B535E",
      rating: 9.3,
      genres: ["Crime", "Drama", "Social Realism"],
      totalEpisodes: 60,
      avgEpisodeMin: 58,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 13 },
        { season: 2, episodes: 12 },
        { season: 3, episodes: 12 },
        { season: 4, episodes: 13 },
        { season: 5, episodes: 10 }
      ],
      arcs: [
        { name: "Barksdale Detail", startEp: 1, endEp: 13 },
        { name: "The Docks", startEp: 14, endEp: 25 },
        { name: "Hamsterdam", startEp: 26, endEp: 37 },
        { name: "The Schools", startEp: 38, endEp: 50 }
      ],
      cliffhangers: [
        { episode: 11, risk: "high", resolveBy: 12, note: "Late-season turning point; pair with Ep 12." }
      ]
    },
    {
      id: "series-game-of-thrones",
      medium: "series",
      title: "Game of Thrones",
      year: 2011,
      subtitle: "HBO • 8 Seasons • 73 Episodes",
      posterUrl: "",
      tvMazeQuery: "Game of Thrones",
      ambientHex: "#554D49",
      rating: 9.2,
      genres: ["Fantasy", "Drama", "Politics"],
      totalEpisodes: 73,
      avgEpisodeMin: 57,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 10 },
        { season: 2, episodes: 10 },
        { season: 3, episodes: 10 },
        { season: 4, episodes: 10 },
        { season: 5, episodes: 10 },
        { season: 6, episodes: 10 },
        { season: 7, episodes: 7 },
        { season: 8, episodes: 6 }
      ],
      arcs: [
        { name: "War of the Five Kings", startEp: 1, endEp: 30 },
        { name: "Battle of the Bastards", startEp: 58, endEp: 60 }
      ],
      cliffhangers: [
        { episode: 9, risk: "high", resolveBy: 10, note: "Baelor turning point; finish Season 1 with Ep 10." },
        { episode: 29, risk: "high", resolveBy: 30, note: "Red Wedding aftermath resolves in S03E10." }
      ]
    },
    {
      id: "series-succession",
      medium: "series",
      title: "Succession",
      year: 2018,
      subtitle: "HBO • 4 Seasons • 39 Episodes",
      posterUrl: "",
      tvMazeQuery: "Succession",
      ambientHex: "#544E43",
      rating: 8.8,
      genres: ["Drama", "Satire"],
      totalEpisodes: 39,
      avgEpisodeMin: 60,
      introOutroMin: 2,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 10 },
        { season: 2, episodes: 10 },
        { season: 3, episodes: 9 },
        { season: 4, episodes: 10 }
      ],
      arcs: [
        { name: "Bear Hug & Cruises", startEp: 11, endEp: 20 },
        { name: "Final Ten Days", startEp: 30, endEp: 39 }
      ],
      cliffhangers: [
        { episode: 32, risk: "high", resolveBy: 33, note: "Major corporate & family shock; Ep 33 handles the fallout." }
      ]
    },
    {
      id: "series-dark",
      medium: "series",
      title: "Dark",
      year: 2017,
      subtitle: "Netflix • 3 Seasons • 26 Episodes",
      posterUrl: "",
      tvMazeQuery: "Dark",
      ambientHex: "#4A5248",
      rating: 8.7,
      genres: ["Sci-Fi", "Mystery", "Thriller"],
      totalEpisodes: 26,
      avgEpisodeMin: 53,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 10 },
        { season: 2, episodes: 8 },
        { season: 3, episodes: 8 }
      ],
      arcs: [
        { name: "Cycle One — Winden", startEp: 1, endEp: 10 },
        { name: "Cycle Two — Apocalypse", startEp: 11, endEp: 18 },
        { name: "Cycle Three — Origin", startEp: 19, endEp: 26 }
      ],
      cliffhangers: [
        { episode: 10, risk: "high", resolveBy: 11, note: "S1 finale cliffhanger; pair with S2 premiere." },
        { episode: 18, risk: "high", resolveBy: 19, note: "S2 finale cliffhanger; pair with S3 premiere." }
      ]
    },
    {
      id: "series-mr-robot",
      medium: "series",
      title: "Mr. Robot",
      year: 2015,
      subtitle: "USA Network • 4 Seasons • 45 Episodes",
      posterUrl: "",
      tvMazeQuery: "Mr. Robot",
      ambientHex: "#5C3D39",
      rating: 8.5,
      genres: ["Thriller", "Drama", "Cyber"],
      totalEpisodes: 45,
      avgEpisodeMin: 48,
      introOutroMin: 1.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 10 },
        { season: 2, episodes: 12 },
        { season: 3, episodes: 10 },
        { season: 4, episodes: 13 }
      ],
      arcs: [
        { name: "fsociety Five/Nine", startEp: 1, endEp: 10 },
        { name: "407 Proxy Authentication", startEp: 38, endEp: 41 }
      ],
      cliffhangers: [
        { episode: 39, risk: "high", resolveBy: 40, note: "Intense turning point; Ep 40 provides immediate breathing room." }
      ]
    },
    {
      id: "series-band-of-brothers",
      medium: "series",
      title: "Band of Brothers",
      year: 2001,
      subtitle: "HBO Miniseries • 10 Episodes",
      posterUrl: "",
      tvMazeQuery: "Band of Brothers",
      ambientHex: "#575547",
      rating: 9.4,
      genres: ["Historical", "War", "Drama"],
      totalEpisodes: 10,
      avgEpisodeMin: 60,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [{ season: 1, episodes: 10 }],
      arcs: [
        { name: "Normandy & Market Garden", startEp: 1, endEp: 5 },
        { name: "Bastogne to Austria", startEp: 6, endEp: 10 }
      ],
      cliffhangers: [
        { episode: 6, risk: "high", resolveBy: 7, note: "Bastogne siege continues directly into Ep 7." }
      ]
    },
    {
      id: "series-twin-peaks",
      medium: "series",
      title: "Twin Peaks (Original Run)",
      year: 1990,
      subtitle: "ABC • 2 Seasons • 30 Episodes",
      posterUrl: "",
      tvMazeQuery: "Twin Peaks",
      ambientHex: "#693E36",
      rating: 8.8,
      genres: ["Mystery", "Surreal", "Crime"],
      totalEpisodes: 30,
      avgEpisodeMin: 48,
      introOutroMin: 2.5,
      numberingMode: "seasonal",
      seasons: [
        { season: 1, episodes: 8 },
        { season: 2, episodes: 22 }
      ],
      arcs: [
        { name: "Laura Palmer Investigation", startEp: 1, endEp: 17 },
        { name: "Black Lodge Finale", startEp: 28, endEp: 30 }
      ],
      cliffhangers: [
        { episode: 8, risk: "high", resolveBy: 9, note: "S1 finale cliffhanger; pair with S2 premiere." }
      ]
    },

    // =========================================================================
    // MOVIES & FRANCHISES (18 Titles — hydrated via Wikipedia REST API)
    // =========================================================================
    {
      id: "movie-lotr-trilogy",
      medium: "movie",
      title: "The Lord of the Rings: Trilogy",
      year: 2001,
      subtitle: "Peter Jackson • 3 Films (Theatrical / Extended)",
      posterUrl: "",
      wikiTitle: "The_Lord_of_the_Rings:_The_Fellowship_of_the_Ring",
      ambientHex: "#5C5132",
      rating: 9.0,
      genres: ["Fantasy", "Adventure", "Epic"],
      isFranchise: true,
      films: [
        { id: "lotr-1", title: "The Fellowship of the Ring", theatricalMin: 178, extendedMin: 208 },
        { id: "lotr-2", title: "The Two Towers", theatricalMin: 179, extendedMin: 223 },
        { id: "lotr-3", title: "The Return of the King", theatricalMin: 201, extendedMin: 252 }
      ]
    },
    {
      id: "movie-dune-duology",
      medium: "movie",
      title: "Dune: Part One & Part Two",
      year: 2021,
      subtitle: "Denis Villeneuve • 2 Films",
      posterUrl: "",
      wikiTitle: "Dune_(2021_film)",
      ambientHex: "#87613B",
      rating: 8.4,
      genres: ["Sci-Fi", "Epic", "Drama"],
      isFranchise: true,
      films: [
        { id: "dune-1", title: "Dune: Part One", theatricalMin: 155, isMajorCliffhanger: true },
        { id: "dune-2", title: "Dune: Part Two", theatricalMin: 166 }
      ]
    },
    {
      id: "movie-fury-road",
      medium: "movie",
      title: "Mad Max: Fury Road",
      year: 2015,
      subtitle: "George Miller • Standalone Feature",
      posterUrl: "",
      wikiTitle: "Mad_Max:_Fury_Road",
      ambientHex: "#9A522C",
      rating: 8.1,
      genres: ["Action", "Sci-Fi"],
      isFranchise: false,
      films: [{ id: "fury-road", title: "Mad Max: Fury Road", theatricalMin: 120 }]
    },
    {
      id: "movie-parasite",
      medium: "movie",
      title: "Parasite",
      year: 2019,
      subtitle: "Bong Joon Ho • Standalone Feature",
      posterUrl: "",
      wikiTitle: "Parasite_(2019_film)",
      ambientHex: "#485947",
      rating: 8.5,
      genres: ["Thriller", "Satire", "Drama"],
      isFranchise: false,
      films: [{ id: "parasite", title: "Parasite", theatricalMin: 132 }]
    },
    {
      id: "movie-spirited-away",
      medium: "movie",
      title: "Spirited Away",
      year: 2001,
      subtitle: "Hayao Miyazaki • Studio Ghibli",
      posterUrl: "",
      wikiTitle: "Spirited_Away",
      ambientHex: "#7A3F3D",
      rating: 8.6,
      genres: ["Animation", "Fantasy"],
      isFranchise: false,
      films: [{ id: "spirited-away", title: "Spirited Away", theatricalMin: 125 }]
    },
    {
      id: "movie-before-trilogy",
      medium: "movie",
      title: "The Before Trilogy",
      year: 1995,
      subtitle: "Richard Linklater • 3 Films",
      posterUrl: "",
      wikiTitle: "Before_Sunrise",
      ambientHex: "#695043",
      rating: 8.4,
      genres: ["Romance", "Drama"],
      isFranchise: true,
      films: [
        { id: "before-1", title: "Before Sunrise", theatricalMin: 101 },
        { id: "before-2", title: "Before Sunset", theatricalMin: 80 },
        { id: "before-3", title: "Before Midnight", theatricalMin: 109 }
      ]
    },
    {
      id: "movie-godfather-duology",
      medium: "movie",
      title: "The Godfather: Parts I & II",
      year: 1972,
      subtitle: "Francis Ford Coppola • 2 Films",
      posterUrl: "",
      wikiTitle: "The_Godfather",
      ambientHex: "#63382E",
      rating: 9.1,
      genres: ["Crime", "Drama"],
      isFranchise: true,
      films: [
        { id: "gf-1", title: "The Godfather", theatricalMin: 175 },
        { id: "gf-2", title: "The Godfather Part II", theatricalMin: 202 }
      ]
    },
    {
      id: "movie-spider-verse",
      medium: "movie",
      title: "Spider-Verse Duology",
      year: 2018,
      subtitle: "Sony Animation • 2 Films",
      posterUrl: "",
      wikiTitle: "Spider-Man:_Into_the_Spider-Verse",
      ambientHex: "#7D3944",
      rating: 8.5,
      genres: ["Animation", "Action", "Sci-Fi"],
      isFranchise: true,
      films: [
        { id: "sv-1", title: "Into the Spider-Verse", theatricalMin: 117 },
        { id: "sv-2", title: "Across the Spider-Verse", theatricalMin: 140, isMajorCliffhanger: true }
      ]
    },
    {
      id: "movie-portrait-lady",
      medium: "movie",
      title: "Portrait of a Lady on Fire",
      year: 2019,
      subtitle: "Céline Sciamma • Standalone Feature",
      posterUrl: "",
      wikiTitle: "Portrait_of_a_Lady_on_Fire",
      ambientHex: "#78493A",
      rating: 8.1,
      genres: ["Drama", "Romance", "Historical"],
      isFranchise: false,
      films: [{ id: "portrait", title: "Portrait of a Lady on Fire", theatricalMin: 122 }]
    },
    {
      id: "movie-eeaao",
      medium: "movie",
      title: "Everything Everywhere All at Once",
      year: 2022,
      subtitle: "Daniels • Standalone Feature",
      posterUrl: "",
      wikiTitle: "Everything_Everywhere_All_at_Once",
      ambientHex: "#6E5238",
      rating: 7.8,
      genres: ["Sci-Fi", "Action", "Drama"],
      isFranchise: false,
      films: [{ id: "eeaao", title: "Everything Everywhere All at Once", theatricalMin: 139 }]
    },
    {
      id: "movie-harry-potter",
      medium: "movie",
      title: "Harry Potter: Complete 8-Film Collection",
      year: 2001,
      subtitle: "Wizarding World • 8 Films",
      posterUrl: "",
      wikiTitle: "Harry_Potter_(film_series)",
      ambientHex: "#4E4D5C",
      rating: 8.1,
      genres: ["Fantasy", "Adventure"],
      isFranchise: true,
      films: [
        { id: "hp-1", title: "Sorcerer's Stone", theatricalMin: 152, extendedMin: 159 },
        { id: "hp-2", title: "Chamber of Secrets", theatricalMin: 161, extendedMin: 174 },
        { id: "hp-3", title: "Prisoner of Azkaban", theatricalMin: 142 },
        { id: "hp-4", title: "Goblet of Fire", theatricalMin: 157 },
        { id: "hp-5", title: "Order of the Phoenix", theatricalMin: 138 },
        { id: "hp-6", title: "Half-Blood Prince", theatricalMin: 153 },
        { id: "hp-7", title: "Deathly Hallows – Part 1", theatricalMin: 146, isMajorCliffhanger: true },
        { id: "hp-8", title: "Deathly Hallows – Part 2", theatricalMin: 130 }
      ]
    },
    {
      id: "movie-star-wars-ot",
      medium: "movie",
      title: "Star Wars: Original Trilogy",
      year: 1977,
      subtitle: "Lucasfilm • 3 Films",
      posterUrl: "",
      wikiTitle: "Star_Wars_(film)",
      ambientHex: "#47525E",
      rating: 8.6,
      genres: ["Sci-Fi", "Space Opera", "Adventure"],
      isFranchise: true,
      films: [
        { id: "sw-4", title: "A New Hope", theatricalMin: 121 },
        { id: "sw-5", title: "The Empire Strikes Back", theatricalMin: 124, isMajorCliffhanger: true },
        { id: "sw-6", title: "Return of the Jedi", theatricalMin: 131 }
      ]
    },
    {
      id: "movie-dark-knight",
      medium: "movie",
      title: "The Dark Knight Trilogy",
      year: 2005,
      subtitle: "Christopher Nolan • 3 Films",
      posterUrl: "",
      wikiTitle: "The_Dark_Knight",
      ambientHex: "#434A54",
      rating: 8.7,
      genres: ["Action", "Crime", "Drama"],
      isFranchise: true,
      films: [
        { id: "tdk-1", title: "Batman Begins", theatricalMin: 140 },
        { id: "tdk-2", title: "The Dark Knight", theatricalMin: 152 },
        { id: "tdk-3", title: "The Dark Knight Rises", theatricalMin: 165 }
      ]
    },
    {
      id: "movie-john-wick",
      medium: "movie",
      title: "John Wick: Chapters 1–4",
      year: 2014,
      subtitle: "Chad Stahelski • 4 Films",
      posterUrl: "",
      wikiTitle: "John_Wick_(film)",
      ambientHex: "#693F48",
      rating: 7.9,
      genres: ["Action", "Neo-Noir"],
      isFranchise: true,
      films: [
        { id: "jw-1", title: "John Wick", theatricalMin: 101 },
        { id: "jw-2", title: "John Wick: Chapter 2", theatricalMin: 122, isMajorCliffhanger: true },
        { id: "jw-3", title: "Chapter 3 – Parabellum", theatricalMin: 131 },
        { id: "jw-4", title: "Chapter 4", theatricalMin: 169 }
      ]
    },
    {
      id: "movie-matrix-trilogy",
      medium: "movie",
      title: "The Matrix Trilogy",
      year: 1999,
      subtitle: "The Wachowskis • 3 Films",
      posterUrl: "",
      wikiTitle: "The_Matrix",
      ambientHex: "#3C5943",
      rating: 8.0,
      genres: ["Sci-Fi", "Action", "Cyberpunk"],
      isFranchise: true,
      films: [
        { id: "mx-1", title: "The Matrix", theatricalMin: 136 },
        { id: "mx-2", title: "The Matrix Reloaded", theatricalMin: 138, isMajorCliffhanger: true },
        { id: "mx-3", title: "The Matrix Revolutions", theatricalMin: 129 }
      ]
    },
    {
      id: "movie-toy-story",
      medium: "movie",
      title: "Toy Story 1–4",
      year: 1995,
      subtitle: "Pixar • 4 Animated Features",
      posterUrl: "",
      wikiTitle: "Toy_Story",
      ambientHex: "#6B5738",
      rating: 8.2,
      genres: ["Animation", "Family", "Comedy"],
      isFranchise: true,
      films: [
        { id: "ts-1", title: "Toy Story", theatricalMin: 81 },
        { id: "ts-2", title: "Toy Story 2", theatricalMin: 92 },
        { id: "ts-3", title: "Toy Story 3", theatricalMin: 103 },
        { id: "ts-4", title: "Toy Story 4", theatricalMin: 100 }
      ]
    },
    {
      id: "movie-interstellar",
      medium: "movie",
      title: "Interstellar",
      year: 2014,
      subtitle: "Christopher Nolan • Standalone Feature",
      posterUrl: "",
      wikiTitle: "Interstellar_(film)",
      ambientHex: "#495463",
      rating: 8.7,
      genres: ["Sci-Fi", "Drama", "Epic"],
      isFranchise: false,
      films: [{ id: "interstellar", title: "Interstellar", theatricalMin: 169 }]
    },
    {
      id: "movie-2001",
      medium: "movie",
      title: "2001: A Space Odyssey",
      year: 1968,
      subtitle: "Stanley Kubrick • Standalone Feature",
      posterUrl: "",
      wikiTitle: "2001:_A_Space_Odyssey",
      ambientHex: "#4F4D47",
      rating: 8.3,
      genres: ["Sci-Fi", "Arthouse", "Mystery"],
      isFranchise: false,
      films: [{ id: "2001", title: "2001: A Space Odyssey", theatricalMin: 149 }]
    },

    // =========================================================================
    // VIDEO GAMES (32 Titles — Official Steam CDN library_600x900_2x.jpg covers)
    // =========================================================================
    {
      id: "game-elden-ring",
      steamAppId: 1245620,
      medium: "game",
      title: "Elden Ring",
      year: 2022,
      subtitle: "FromSoftware • Action RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg",
      ambientHex: "#735F35",
      rating: 9.4,
      genres: ["Action RPG", "Open World", "Souls-like"],
      playtimes: { mainHours: 60, mainExtrasHours: 101, completionistHours: 135 },
      milestones: [
        { label: "Limgrave & Stormveil", atHours: 14 },
        { label: "Liurnia & Leyndell", atHours: 36 },
        { label: "Mountaintops & Endgame", atHours: 60 }
      ]
    },
    {
      id: "game-baldurs-gate-3",
      steamAppId: 1086940,
      medium: "game",
      title: "Baldur's Gate 3",
      year: 2023,
      subtitle: "Larian Studios • CRPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg",
      ambientHex: "#6B3830",
      rating: 9.6,
      genres: ["CRPG", "Fantasy", "Turn-Based"],
      playtimes: { mainHours: 75, mainExtrasHours: 112, completionistHours: 168 },
      milestones: [
        { label: "Act I — Wilderness & Underdark", atHours: 28 },
        { label: "Act II — Shadow-Cursed Lands", atHours: 50 },
        { label: "Act III — Baldur's Gate", atHours: 75 }
      ]
    },
    {
      id: "game-hades",
      steamAppId: 1145360,
      medium: "game",
      title: "Hades",
      year: 2020,
      subtitle: "Supergiant Games • Roguelike",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1145360/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1145360/header.jpg",
      ambientHex: "#873B2D",
      rating: 9.3,
      genres: ["Roguelike", "Action", "Indie"],
      playtimes: { mainHours: 23, mainExtrasHours: 47, completionistHours: 96 },
      milestones: [
        { label: "First Clear", atHours: 12 },
        { label: "True Ending (10 Clears)", atHours: 23 }
      ]
    },
    {
      id: "game-portal-2",
      steamAppId: 620,
      medium: "game",
      title: "Portal 2",
      year: 2011,
      subtitle: "Valve • Puzzle Platformer",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/620/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/620/header.jpg",
      ambientHex: "#445A63",
      rating: 9.5,
      genres: ["Puzzle", "Sci-Fi", "Narrative"],
      playtimes: { mainHours: 8.5, mainExtrasHours: 10.5, completionistHours: 20 },
      milestones: [
        { label: "Aperture Upper Chambers", atHours: 3.5 },
        { label: "Old Aperture & Finale", atHours: 8.5 }
      ]
    },
    {
      id: "game-short-hike",
      steamAppId: 1055540,
      medium: "game",
      title: "A Short Hike",
      year: 2019,
      subtitle: "adamgryu • Indie Exploration",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1055540/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1055540/header.jpg",
      ambientHex: "#586847",
      rating: 8.8,
      genres: ["Indie", "Adventure", "Cozy"],
      playtimes: { mainHours: 1.5, mainExtrasHours: 2.5, completionistHours: 4.5 },
      milestones: [{ label: "Hawk Peak Summit", atHours: 1.5 }]
    },
    {
      id: "game-hollow-knight",
      steamAppId: 367520,
      medium: "game",
      title: "Hollow Knight",
      year: 2017,
      subtitle: "Team Cherry • Metroidvania",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/header.jpg",
      ambientHex: "#3D4B59",
      rating: 9.2,
      genres: ["Metroidvania", "Indie", "Action"],
      playtimes: { mainHours: 27, mainExtrasHours: 42, completionistHours: 64 },
      milestones: [
        { label: "City of Tears", atHours: 10 },
        { label: "Dreamers & Hollow Knight", atHours: 27 }
      ]
    },
    {
      id: "game-disco-elysium",
      steamAppId: 632470,
      medium: "game",
      title: "Disco Elysium",
      year: 2019,
      subtitle: "ZA/UM • Narrative RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/632470/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/632470/header.jpg",
      ambientHex: "#7A523B",
      rating: 9.3,
      genres: ["RPG", "Detective", "Narrative"],
      playtimes: { mainHours: 22, mainExtrasHours: 32, completionistHours: 46 },
      milestones: [
        { label: "Martinaise Days 1–3", atHours: 11 },
        { label: "Tribunal & Island Finale", atHours: 22 }
      ]
    },
    {
      id: "game-witcher-3",
      steamAppId: 292030,
      medium: "game",
      title: "The Witcher 3: Wild Hunt",
      year: 2015,
      subtitle: "CD Projekt Red • Open World RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg",
      ambientHex: "#694B38",
      rating: 9.3,
      genres: ["RPG", "Dark Fantasy", "Open World"],
      playtimes: { mainHours: 52, mainExtrasHours: 103, completionistHours: 173 },
      milestones: [
        { label: "Velen & Novigrad", atHours: 25 },
        { label: "Skellige & Kaer Morhen", atHours: 42 },
        { label: "Wild Hunt Endgame", atHours: 52 }
      ]
    },
    {
      id: "game-outer-wilds",
      steamAppId: 753640,
      medium: "game",
      title: "Outer Wilds",
      year: 2019,
      subtitle: "Mobius Digital • Mystery Exploration",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/753640/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/753640/header.jpg",
      ambientHex: "#7C5534",
      rating: 9.2,
      genres: ["Mystery", "Sci-Fi", "Exploration"],
      playtimes: { mainHours: 16.5, mainExtrasHours: 22, completionistHours: 26 },
      milestones: [
        { label: "Outer Planets & Quantum Moon", atHours: 9 },
        { label: "Ash Twin & Eye Finale", atHours: 16.5 }
      ]
    },
    {
      id: "game-rdr2",
      steamAppId: 1174180,
      medium: "game",
      title: "Red Dead Redemption 2",
      year: 2018,
      subtitle: "Rockstar Games • Western Epic",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1174180/header.jpg",
      ambientHex: "#7D372B",
      rating: 9.5,
      genres: ["Action-Adventure", "Open World", "Western"],
      playtimes: { mainHours: 50, mainExtrasHours: 84, completionistHours: 185 },
      milestones: [
        { label: "Horseshoe Overlook & Rhodes", atHours: 18 },
        { label: "Saint Denis & Guarma", atHours: 36 },
        { label: "Epilogue", atHours: 50 }
      ]
    },
    {
      id: "game-cyberpunk-2077",
      steamAppId: 1091500,
      medium: "game",
      title: "Cyberpunk 2077",
      year: 2020,
      subtitle: "CD Projekt Red • Action RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg",
      ambientHex: "#876F2E",
      rating: 8.9,
      genres: ["RPG", "Cyberpunk", "Open World"],
      playtimes: { mainHours: 26, mainExtrasHours: 62, completionistHours: 105 },
      milestones: [
        { label: "The Heist", atHours: 7 },
        { label: "Nocturne Op55N1", atHours: 26 }
      ]
    },
    {
      id: "game-god-of-war",
      steamAppId: 1593500,
      medium: "game",
      title: "God of War",
      year: 2018,
      subtitle: "Santa Monica Studio • Action-Adventure",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1593500/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1593500/header.jpg",
      ambientHex: "#4D5D66",
      rating: 9.2,
      genres: ["Action-Adventure", "Mythology"],
      playtimes: { mainHours: 21, mainExtrasHours: 32, completionistHours: 51 },
      milestones: [
        { label: "Lake of Nine & Alfheim", atHours: 8 },
        { label: "Jötunheim Summit", atHours: 21 }
      ]
    },
    {
      id: "game-sekiro",
      steamAppId: 814380,
      medium: "game",
      title: "Sekiro: Shadows Die Twice",
      year: 2019,
      subtitle: "FromSoftware • Action-Adventure",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/header.jpg",
      ambientHex: "#7A432E",
      rating: 9.3,
      genres: ["Action", "Souls-like", "Stealth"],
      playtimes: { mainHours: 30, mainExtrasHours: 43, completionistHours: 68 },
      milestones: [
        { label: "Ashina Castle Rooftop", atHours: 12 },
        { label: "Fountainhead Palace", atHours: 24 }
      ]
    },
    {
      id: "game-persona-5-royal",
      steamAppId: 1687950,
      medium: "game",
      title: "Persona 5 Royal",
      year: 2020,
      subtitle: "Atlus • JRPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1687950/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1687950/header.jpg",
      ambientHex: "#872E2E",
      rating: 9.4,
      genres: ["JRPG", "Turn-Based", "Social Sim"],
      playtimes: { mainHours: 101, mainExtrasHours: 123, completionistHours: 145 },
      milestones: [
        { label: "Futaba & Okumura Palaces", atHours: 45 },
        { label: "Third Semester", atHours: 90 }
      ]
    },
    {
      id: "game-celeste",
      steamAppId: 504230,
      medium: "game",
      title: "Celeste",
      year: 2018,
      subtitle: "Maddy Makes Games • Precision Platformer",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/504230/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/504230/header.jpg",
      ambientHex: "#69475E",
      rating: 9.2,
      genres: ["Platformer", "Indie"],
      playtimes: { mainHours: 8, mainExtrasHours: 13.5, completionistHours: 38 },
      milestones: [{ label: "Mount Celeste Summit", atHours: 8 }]
    },
    {
      id: "game-inside",
      steamAppId: 304430,
      medium: "game",
      title: "INSIDE",
      year: 2016,
      subtitle: "Playdead • Puzzle Platformer",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/304430/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/304430/header.jpg",
      ambientHex: "#4D4D4A",
      rating: 8.9,
      genres: ["Puzzle", "Indie", "Atmospheric"],
      playtimes: { mainHours: 3.5, mainExtrasHours: 4, completionistHours: 4.5 },
      milestones: [{ label: "Facility Ending", atHours: 3.5 }]
    },
    {
      id: "game-stardew-valley",
      steamAppId: 413150,
      medium: "game",
      title: "Stardew Valley",
      year: 2016,
      subtitle: "ConcernedApe • Farming Sim RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/413150/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/413150/header.jpg",
      ambientHex: "#546B43",
      rating: 9.4,
      genres: ["Simulation", "RPG", "Indie"],
      playtimes: { mainHours: 53, mainExtrasHours: 95, completionistHours: 165 },
      milestones: [
        { label: "Year 1 & Community Center", atHours: 35 },
        { label: "Ginger Island", atHours: 53 }
      ]
    },
    {
      id: "game-re4-remake",
      steamAppId: 2050650,
      medium: "game",
      title: "Resident Evil 4 (2023)",
      year: 2023,
      subtitle: "Capcom • Survival Horror",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/header.jpg",
      ambientHex: "#5C3D35",
      rating: 9.2,
      genres: ["Survival Horror", "Action"],
      playtimes: { mainHours: 16, mainExtrasHours: 23, completionistHours: 61 },
      milestones: [
        { label: "Village & Castle", atHours: 9 },
        { label: "Island Escape", atHours: 16 }
      ]
    },
    {
      id: "game-mass-effect-le",
      steamAppId: 1328670,
      medium: "game",
      title: "Mass Effect Legendary Edition",
      year: 2021,
      subtitle: "BioWare • Sci-Fi Trilogy RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1328670/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1328670/header.jpg",
      ambientHex: "#7A3D32",
      rating: 9.3,
      genres: ["Sci-Fi", "Action RPG", "Trilogy"],
      playtimes: { mainHours: 60, mainExtrasHours: 103, completionistHours: 136 },
      milestones: [
        { label: "Mass Effect 1 Complete", atHours: 18 },
        { label: "Suicide Mission (ME2)", atHours: 42 },
        { label: "Priority: Earth (ME3)", atHours: 60 }
      ]
    },
    {
      id: "game-ghost-of-tsushima",
      steamAppId: 2215430,
      medium: "game",
      title: "Ghost of Tsushima",
      year: 2020,
      subtitle: "Sucker Punch • Open World Action",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2215430/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2215430/header.jpg",
      ambientHex: "#6E4A36",
      rating: 9.0,
      genres: ["Action-Adventure", "Open World", "Historical"],
      playtimes: { mainHours: 25, mainExtrasHours: 46, completionistHours: 62 },
      milestones: [
        { label: "Act I — Castle Kaneda", atHours: 10 },
        { label: "Act III — North Tsushima", atHours: 25 }
      ]
    },
    {
      id: "game-dark-souls-3",
      steamAppId: 374320,
      medium: "game",
      title: "Dark Souls III",
      year: 2016,
      subtitle: "FromSoftware • Action RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/header.jpg",
      ambientHex: "#6E4E34",
      rating: 9.1,
      genres: ["Action RPG", "Souls-like"],
      playtimes: { mainHours: 32, mainExtrasHours: 49, completionistHours: 96 },
      milestones: [
        { label: "Irithyll & Anor Londo", atHours: 18 },
        { label: "Kiln of the First Flame", atHours: 32 }
      ]
    },
    {
      id: "game-subnautica",
      steamAppId: 264710,
      medium: "game",
      title: "Subnautica",
      year: 2018,
      subtitle: "Unknown Worlds • Survival Exploration",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/264710/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/264710/header.jpg",
      ambientHex: "#395D66",
      rating: 9.1,
      genres: ["Survival", "Sci-Fi", "Exploration"],
      playtimes: { mainHours: 30, mainExtrasHours: 43, completionistHours: 55 },
      milestones: [
        { label: "Lost River & Cyclops", atHours: 18 },
        { label: "Neptune Escape Rocket", atHours: 30 }
      ]
    },
    {
      id: "game-firewatch",
      steamAppId: 383870,
      medium: "game",
      title: "Firewatch",
      year: 2016,
      subtitle: "Campo Santo • Narrative Mystery",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/383870/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/383870/header.jpg",
      ambientHex: "#8C4D2E",
      rating: 8.6,
      genres: ["Narrative", "Mystery", "Indie"],
      playtimes: { mainHours: 4, mainExtrasHours: 4.5, completionistHours: 5.5 },
      milestones: [{ label: "Shoshone Evacuation", atHours: 4 }]
    },
    {
      id: "game-journey",
      steamAppId: 638230,
      medium: "game",
      title: "Journey",
      year: 2012,
      subtitle: "thatgamecompany • Atmospheric Adventure",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/638230/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/638230/header.jpg",
      ambientHex: "#8C5B32",
      rating: 9.0,
      genres: ["Adventure", "Indie", "Atmospheric"],
      playtimes: { mainHours: 2, mainExtrasHours: 2.5, completionistHours: 5 },
      milestones: [{ label: "Mountain Summit", atHours: 2 }]
    },
    {
      id: "game-control",
      steamAppId: 870780,
      medium: "game",
      title: "Control Ultimate Edition",
      year: 2019,
      subtitle: "Remedy Entertainment • Action-Adventure",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/870780/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/870780/header.jpg",
      ambientHex: "#7A3632",
      rating: 8.7,
      genres: ["Action", "Sci-Fi", "Weird Fiction"],
      playtimes: { mainHours: 12, mainExtrasHours: 22, completionistHours: 36 },
      milestones: [{ label: "Ashtray Maze & Finale", atHours: 12 }]
    },
    {
      id: "game-slay-the-spire",
      steamAppId: 646570,
      medium: "game",
      title: "Slay the Spire",
      year: 2019,
      subtitle: "MegaCrit • Roguelike Deckbuilder",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/646570/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/646570/header.jpg",
      ambientHex: "#4D5E69",
      rating: 9.3,
      genres: ["Deckbuilder", "Roguelike", "Strategy"],
      playtimes: { mainHours: 13, mainExtrasHours: 55, completionistHours: 160 },
      milestones: [
        { label: "Act 3 Clear", atHours: 6 },
        { label: "The Heart Clear", atHours: 13 }
      ]
    },
    {
      id: "game-nier-automata",
      steamAppId: 524220,
      medium: "game",
      title: "NieR:Automata",
      year: 2017,
      subtitle: "PlatinumGames • Action RPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/524220/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/524220/header.jpg",
      ambientHex: "#59554C",
      rating: 9.1,
      genres: ["Action RPG", "Sci-Fi", "Philosophical"],
      playtimes: { mainHours: 21, mainExtrasHours: 38, completionistHours: 62 },
      milestones: [
        { label: "Routes A & B", atHours: 13 },
        { label: "Routes C, D & E", atHours: 21 }
      ]
    },
    {
      id: "game-doom-eternal",
      steamAppId: 782330,
      medium: "game",
      title: "DOOM Eternal",
      year: 2020,
      subtitle: "id Software • Arena FPS",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/782330/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/782330/header.jpg",
      ambientHex: "#7A3A2B",
      rating: 8.9,
      genres: ["FPS", "Action"],
      playtimes: { mainHours: 14.5, mainExtrasHours: 20, completionistHours: 30 },
      milestones: [{ label: "Icon of Sin", atHours: 14.5 }]
    },
    {
      id: "game-dos2",
      steamAppId: 435150,
      medium: "game",
      title: "Divinity: Original Sin 2",
      year: 2017,
      subtitle: "Larian Studios • CRPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/435150/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/435150/header.jpg",
      ambientHex: "#695138",
      rating: 9.3,
      genres: ["CRPG", "Turn-Based", "Fantasy"],
      playtimes: { mainHours: 59, mainExtrasHours: 98, completionistHours: 148 },
      milestones: [
        { label: "Fort Joy Escape", atHours: 14 },
        { label: "Driftwood & Nameless Isle", atHours: 40 },
        { label: "Arx Finale", atHours: 59 }
      ]
    },
    {
      id: "game-obra-dinn",
      steamAppId: 653530,
      medium: "game",
      title: "Return of the Obra Dinn",
      year: 2018,
      subtitle: "Lucas Pope • Detective Puzzle",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/653530/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/653530/header.jpg",
      ambientHex: "#545248",
      rating: 9.2,
      genres: ["Detective", "Puzzle", "Indie"],
      playtimes: { mainHours: 8, mainExtrasHours: 9.5, completionistHours: 10.5 },
      milestones: [{ label: "60 Fates Resolved", atHours: 8 }]
    },
    {
      id: "game-chrono-trigger",
      steamAppId: 613830,
      medium: "game",
      title: "Chrono Trigger",
      year: 1995,
      subtitle: "Square • Classic JRPG",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/613830/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/613830/header.jpg",
      ambientHex: "#515C6B",
      rating: 9.5,
      genres: ["JRPG", "Time Travel", "Classic"],
      playtimes: { mainHours: 23, mainExtrasHours: 27, completionistHours: 41 },
      milestones: [
        { label: "Kingdom of Zeal", atHours: 14 },
        { label: "Lavos Endgame", atHours: 23 }
      ]
    },
    {
      id: "game-inscryption",
      steamAppId: 1092790,
      medium: "game",
      title: "Inscryption",
      year: 2021,
      subtitle: "Daniel Mullins • Card Thriller",
      posterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1092790/library_600x900_2x.jpg",
      fallbackPosterUrl: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1092790/header.jpg",
      ambientHex: "#694132",
      rating: 9.1,
      genres: ["Card Game", "Mystery", "Indie"],
      playtimes: { mainHours: 11.5, mainExtrasHours: 15, completionistHours: 36 },
      milestones: [
        { label: "Cabin Act I", atHours: 4 },
        { label: "Finale", atHours: 11.5 }
      ]
    }
  ];

  const CURATED_SYNOPSES = {
    "anime-evangelion": "Fifteen years after a global cataclysm, withdrawn teenager Shinji Ikari is summoned to Tokyo-3 to pilot the bio-mechanical Evangelion Unit-01 against towering Angels. As battles escalate, the series pivots inward into a devastating study of isolation, trauma, and human connection.",
    "anime-one-piece": "Driven by a childhood promise, rubber-bodied pirate Monkey D. Luffy sets sail across the Grand Line with his Straw Hat crew to claim the legendary treasure known as One Piece. Each island unfolds into a sprawling political and emotional saga filled with loyal allies and formidable adversaries.",
    "anime-cowboy-bebop": "In 2071, weary bounty hunters Spike Spiegel and Jet Black drift across the solar system aboard the Bebop, chasing odd jobs while haunted by the lives they left behind. Blending jazz noir, Westerns, and sci-fi, each session stands alone while steadily tightening the past's grip.",
    "anime-edgerunners": "In a dystopian Night City ruled by megacorporations and cybernetic obsession, street kid David Martinez installs a military-grade implant to survive after tragedy strikes. Alongside a crew of mercenaries and netrunner Lucy, he chases glory on the edge of cyberpsychosis.",
    "anime-aot": "Humanity survives behind three concentric walls protecting it from man-eating giants called Titans, until a breach shatters a century of fragile peace. Recruits Eren, Mikasa, and Armin join the Survey Corps, uncovering brutal truths about their world's history.",
    "anime-frieren": "After a decade-long quest to defeat the Demon King, immortal elf mage Frieren watches her mortal companions grow old and pass away. Haunted by how little she understood them, she embarks on a quiet second journey northward to learn what human time truly means.",
    "anime-fmab": "Brothers Edward and Alphonse Elric pay a terrible price for attempting forbidden human transmutation, losing limbs and a body. Searching for the Philosopher's Stone to restore themselves, they uncover a nationwide conspiracy woven into the military state of Amestris.",
    "anime-steins-gate": "Self-proclaimed mad scientist Rintaro Okabe and his cramped Akihabara lab stumble onto a modified microwave capable of sending text messages into the past. What starts as playful experimentation spirals into a desperate race against branching timelines and grief.",
    "anime-death-note": "High-school prodigy Light Yagami discovers a supernatural notebook that kills anyone whose name is written inside it. Attempting to remake the world free of crime, he locks into a razor-sharp cat-and-mouse duel with the enigmatic detective known only as L.",
    "anime-chainsaw-man": "Crushingly indebted teenager Denji merges with his chainsaw devil pet Pochita after a fatal betrayal, gaining the power to transform into Chainsaw Man. Recruited by Public Safety devil hunters, he fights grotesque fiends simply for basic comforts and affection.",
    "anime-hxh": "Twelve-year-old Gon Freecss leaves his island home to pass the lethal Hunter Exam and find the father who abandoned him. Alongside ex-assassin Killua, Kurapika, and Leorio, he navigates escalating contests of strategy, Nen mastery, and moral ambiguity.",
    "anime-vinland-saga": "Raised on tales of a peaceful paradise across the sea, young Thorfinn grows up on Viking battlefields seeking revenge against his father's killer, Askeladd. Over years of war and servitude, his story transforms from bloodlust into a search for genuine redemption.",
    "anime-jujutsu-kaisen": "After swallowing a cursed talisman to save his friends, athletic teenager Yuji Itadori becomes the vessel for Sukuna, the King of Curses. Enrolled at Tokyo Jujutsu High, he trains to hunt malevolent curses before his scheduled execution.",
    "anime-monster": "Brilliant neurosurgeon Kenzo Tenma sacrifices his career to save a young boy's life over a city mayor's—only to learn years later that the boy grew into a charismatic serial killer. Tenma abandons his practice to hunt Johan Liebert across post-Cold War Germany.",
    "anime-mob-psycho": "Middle-schooler Shigeo 'Mob' Kageyama possesses overwhelming psychic power but suppresses his emotions to keep it from erupting. Working part-time for a charming con-artist exorcist, he learns that kindness and self-worth matter far more than raw strength.",
    "anime-code-geass": "Exiled Britannian prince Lelouch vi Britannia gains the power of Geass—absolute obedience—amid occupied Japan's underground resistance. Wearing the mask of 'Zero', he wages an asymmetric war of mecha tactics and deception against his own empire.",
    "anime-samurai-champloo": "Sharp-tongued Fuu recruits two wildly mismatched swordsmen—the breakdancing rogue Mugen and stoic ronin Jin—to find a mysterious samurai who smells of sunflowers. Their Edo-era road trip blends historical vignette with hip-hop rhythm and steel.",
    "anime-made-in-abyss": "Young orphan Riko dreams of descending the Abyss, a colossal vertical chasm teeming with ancient relics and lethal ecosystems. Joined by a humanoid robot boy named Reg, she ventures downward into beauty and mounting dread where returning carries a terrible curse.",
    "series-breaking-bad": "Diagnosed with terminal cancer, underpaid chemistry teacher Walter White partners with former student Jesse Pinkman to cook crystal meth and secure his family's future. Step by calculated step, survival mutates into ruthless ambition that consumes everyone around him.",
    "series-chernobyl": "A gripping dramatization of the 1986 Chernobyl nuclear disaster, tracing the frantic containment efforts of scientists, firefighters, and coal miners alongside the Soviet state apparatus that tried to bury the truth.",
    "series-severance": "Employees at Lumon Industries undergo a surgical procedure separating their work memories from their personal lives, creating two distinct selves. When a colleague vanishes, the 'innies' begin questioning what Lumon is actually hiding.",
    "series-arcane": "Set between the gleaming spires of Piltover and the toxic alleys of Zaun, estranged sisters Vi and Jinx find themselves on opposite sides of a conflict fueled by unstable Hextech magic and simmering class resentment.",
    "series-better-call-saul": "Before becoming Walter White's flamboyant fixer, earnest small-time lawyer Jimmy McGill struggles for legitimacy in the shadow of his brilliant, resentful brother. Every compromise edges him closer to the persona of Saul Goodman.",
    "series-the-bear": "Fine-dining prodigy Carmy Berzatto returns to Chicago to salvage his late brother's chaotic neighborhood sandwich shop. Fighting debt, broken equipment, and grief, he attempts to forge a fractured kitchen crew into a disciplined brigade.",
    "series-true-detective-s1": "Across seventeen years in rural Louisiana, mismatched detectives Rust Cohle and Marty Hart revisit a ritualistic 1995 murder case that refuses to stay buried, eroding their partnership and sanity alike.",
    "series-andor": "Five years before Rogue One, cynical thief Cassian Andor is pulled out of self-preservation and into the slow, perilous birth of an organized rebellion against an ever-tightening Galactic Empire.",
    "series-shogun": "In 1600 feudal Japan, shrewd warlord Yoshii Toranaga faces impeachment by a united council of rivals just as a marooned English navigator washes ashore. Political intrigue, translation, and fatal loyalty collide on the eve of civil war.",
    "series-fleabag": "In contemporary London, a sharp-witted, grief-stricken woman breaks the fourth wall to narrate her self-sabotaging family dinners, failing café, and desperate search for connection.",
    "series-the-sopranos": "New Jersey mob boss Tony Soprano juggles ruthless syndicate politics and family dysfunction while secretly attending therapy sessions to unpack panic attacks and moral rot.",
    "series-the-wire": "Each season shifts its lens across Baltimore—the street drug trade, shipping docks, city hall, public schools, and newsroom—mapping how institutions fail the individuals trapped inside them.",
    "series-game-of-thrones": "Noble houses across Westeros scheme, betray, and wage war for the Iron Throne while an ancient winter threat gathers beyond the northern Wall.",
    "series-succession": "As aging media titan Logan Roy's health wavers, his four deeply flawed children maneuver, backstab, and form fragile alliances to seize control of global conglomerate Waystar Royco.",
    "series-dark": "When children begin vanishing from the quiet German town of Winden, four interconnected families uncover a labyrinth of caves, nuclear secrets, and a multi-generational time loop.",
    "series-mr-robot": "Brilliant, socially anxious cybersecurity engineer Elliot Alderson is recruited by an enigmatic anarchist named Mr. Robot to dismantle the world's largest conglomerate from the inside.",
    "series-band-of-brothers": "Drawn from historical accounts and veteran interviews, this miniseries follows Easy Company of the 101st Airborne from paratrooper training in Georgia through D-Day, Bastogne, and the end of World War II.",
    "series-twin-peaks": "Eccentric FBI Agent Dale Cooper arrives in the logging town of Twin Peaks to investigate the murder of homecoming queen Laura Palmer, peeling back idyllic small-town facades to reveal surreal darkness.",
    "movie-lotr-trilogy": "Hobbit Frodo Baggins inherits the One Ring and must trek across Middle-earth with a fellowship of allies to destroy it in Mount Doom before Sauron reclaims total dominion.",
    "movie-dune-duology": "Young nobleman Paul Atreides travels with his family to the treacherous desert planet Arrakis—only source of the vital spice melange—where betrayal forces him into the prophetic destiny of the Fremen.",
    "movie-fury-road": "Across a parched wasteland ruled by warlord Immortan Joe, Imperator Furiosa steals an armored rig to smuggle five captives to freedom, reluctantly allying with lone drifter Max Rockatansky.",
    "movie-parasite": "The impoverished Kim family infiltrates the sleek mansion of the wealthy Park household one fabricated credential at a time, until an unexpected discovery turns social comedy into razor-edged tension.",
    "movie-spirited-away": "Ten-year-old Chihiro wanders into a spirit-world bathhouse where her parents are transformed into pigs. To free them and reclaim her name, she must work under the watchful eye of witch Yubaba.",
    "movie-before-trilogy": "Across three chapters spaced nine years apart—Vienna, Paris, and southern Greece—Jesse and Céline walk, argue, and measure how time reshapes chance romance into shared life.",
    "movie-godfather-duology": "Aging mafia patriarch Vito Corleone hands the reins of a criminal dynasty to his reluctant war-hero son Michael, charting his chilling transformation from outsider to ruthless Don alongside Vito's immigrant rise.",
    "movie-spider-verse": "Brooklyn teenager Miles Morales is bitten by a radioactive spider and pulled into a collision of parallel dimensions, teaming up with eccentric Spider-People across worlds to protect the multiverse.",
    "movie-portrait-lady": "On an isolated Breton island in 1770, painter Marianne is commissioned to paint a wedding portrait of Héloïse in secret, sparks a fierce bond built on stolen glances and memory.",
    "movie-eeaao": "Exhausted laundromat owner Evelyn Wang is pulled out of an IRS audit into a chaotic multiverse crisis, forced to channel versions of herself she never became to reach her estranged daughter.",
    "movie-harry-potter": "Orphaned Harry Potter discovers on his eleventh birthday that he is a wizard and enters Hogwarts School of Witchcraft and Wizardry, growing alongside Ron and Hermione as Lord Voldemort rises again.",
    "movie-star-wars-ot": "Farm boy Luke Skywalker joins Rebel smuggler Han Solo and Princess Leia to topple the Galactic Empire, confront Darth Vader, and awaken the ancient discipline of the Jedi.",
    "movie-dark-knight": "Bruce Wayne returns to a corrupt Gotham City as Batman, forging an uneasy alliance with Jim Gordon and Harvey Dent against theatrical terrorists who test the city's breaking point.",
    "movie-john-wick": "Retired hitman John Wick comes out of mourning after gangsters steal his car and kill his dog, triggering an escalating war against the ruthless international underworld of the High Table.",
    "movie-matrix-trilogy": "Computer hacker Thomas Anderson learns that everyday reality is a simulated prison run by machines, awakening as 'Neo' to lead humanity's desperate fight inside and outside the Matrix.",
    "movie-toy-story": "Led by pull-string cowboy Woody and space ranger Buzz Lightyear, a tight-knit band of living toys navigate rivalry, growing up, and loyalty as their owner's life changes.",
    "movie-interstellar": "With Earth's crops failing, former NASA pilot Joseph Cooper leaves his children behind to pilot an endurance crew through a Saturn wormhole in search of a habitable world.",
    "movie-2001": "From prehistoric monoliths to a quiet Jupiter voyage overseen by the unsettlingly polite AI HAL 9000, Kubrick's landmark sci-fi meditation traces humanity's cosmic evolution.",
    "game-elden-ring": "Guided by grace across the shattered Lands Between, you forge your own path through castles, subterranean rivers, and demigod bosses in FromSoftware's sprawling open-world action RPG.",
    "game-baldurs-gate-3": "Infected with an illithid parasite, you gather an unforgettable party of companions across the Forgotten Realms in a deeply reactive, turn-based RPG built on Dungeons & Dragons 5e.",
    "game-hades": "As Zagreus, rebellious Prince of the Underworld, you battle out of hell room by room using Olympian boons—growing stronger and deepening relationships with gods and ghosts after every defeat.",
    "game-portal-2": "Armed with the portal gun and accompanied by neurotic sphere Wheatley, Chell navigates decaying Aperture Science test chambers against the resurrected, fiercely sardonic AI GLaDOS.",
    "game-short-hike": "Explore the peaceful trails, beaches, and cliffs of Hawk Peak Provincial Park as Claire, a young bird collecting golden feathers to climb to the summit and catch cell reception.",
    "game-hollow-knight": "Descend beneath the faded town of Dirtmouth into Hallownest, a hand-drawn subterranean kingdom of insects, ancient ruins, tight platforming, and unforgettable boss duels.",
    "game-disco-elysium": "Awaking with catastrophic amnesia in the coastal district of Martinaise, a troubled detective pieces together a murder investigation through internal voices, ideological tangents, and raw dialogue.",
    "game-witcher-3": "Monster slayer Geralt of Rivia rides across war-torn kingdoms searching for his adopted daughter Ciri, navigating morally gray contracts, political intrigue, and fierce Wild Hunt pursuers.",
    "game-outer-wilds": "Trapped in a 22-minute solar time loop, you pilot a wooden spacecraft across shrinking, crumbling, and quantum-shifting planets—powered solely by curiosity and knowledge.",
    "game-rdr2": "As outlaw Arthur Morgan in 1899 America, you ride with the crumbling Van der Linde gang across mountains, bayous, and frontier towns while the modern world closes in.",
    "game-cyberpunk-2077": "Mercenary V takes on a high-stakes Night City heist that goes catastrophically wrong, leaving a rebellious rockstar's digital ghost inside your head as time runs out.",
    "game-god-of-war": "Living quietly in the Norse wilds, aging Spartan warrior Kratos sets out with his young son Atreus to scatter his late wife's ashes from the highest peak in the nine realms.",
    "game-sekiro": "Disgraced shinobi Wolf awakens with a prosthetic arm in Sengoku-era Japan, mastering razor-tight sword deflections to rescue his kidnapped young lord from the Ashina clan.",
    "game-persona-5-royal": "Falsely accused and transferred to Tokyo, a high-schooler awakens a rebellious Persona and leads the Phantom Thieves to steal distorted desires from corrupt adults—balancing dungeon heists with daily student life.",
    "game-celeste": "Help Madeline survive her inner demons on a treacherous climb to the summit of Celeste Mountain across hundreds of precision platforming screens and B-side remixes.",
    "game-inside": "Hunted and alone, a young boy slips quietly through forests, flooded labs, and eerie industrial complexes in a wordless, masterfully paced atmospheric puzzle-platformer.",
    "game-stardew-valley": "Inheriting your grandfather's overgrown farm in Pelican Town, you clear fields, raise livestock, befriend villagers, and explore mines at your own unhurried seasonal rhythm.",
    "game-re4-remake": "Six years after Raccoon City, special agent Leon S. Kennedy ventures into a secluded European village to rescue the president's daughter from a fanatical parasite cult.",
    "game-mass-effect-le": "Command the SSV Normandy as Commander Shepard across three interconnected sci-fi RPGs, forging alien alliances and making galaxy-shaping choices against the looming Reaper harvest.",
    "game-ghost-of-tsushima": "When the Mongol Empire invades Tsushima Island in 1274, samurai Jin Sakai must decide whether to uphold rigid honor or embrace stealth as 'The Ghost' to save his people.",
    "game-dark-souls-3": "As an Unkindled ash warrior at the end of an age of fire, you battle fallen Lords of Cinder across interconnected gothic cathedrals and ruined kingdoms.",
    "game-subnautica": "Crash-landing on an alien ocean planet, you scavenge coral reefs and pilot submarines into pitch-black abyssal trenches to uncover why your ship was shot down.",
    "game-firewatch": "Seeking quiet in 1989 Wyoming, Henry takes a summer job as a fire lookout—connected to the outside world only by a handheld radio to his supervisor Delilah when strange events unfold.",
    "game-journey": "Awaking alone in a vast golden desert, a robed traveler glides across ancient ruins toward a distant glowing mountain peak in a wordless, deeply moving interactive fable.",
    "game-control": "Walking into the secretive Federal Bureau of Control in New York, Jesse Faden becomes its new Director overnight, wielding telekinetic powers to cleanse an otherworldly resonance.",
    "game-slay-the-spire": "Draft cards, collect weird relics, and assemble broken synergies as you climb a procedurally generated spire in one of the sharpest roguelike deckbuilders ever made.",
    "game-nier-automata": "Android combat units 2B and 9S fight mechanical invaders on a ruined Earth for humanity's return, gradually peeling back philosophical layers across multiple routes.",
    "game-doom-eternal": "Hell's armies have overrun Earth, and the Doom Slayer returns with dash thrusters, a shoulder-mounted flamethrower, and relentless push-forward combat choreography.",
    "game-dos2": "Collared by the Divine Order as a dangerous Sourcerer, you escape Fort Joy and build a four-hero tactical party where elemental surfaces and creative problem-solving rule.",
    "game-obra-dinn": "Armed with a pocket watch that replays the final moments of the dead, an East India Company insurance adjuster boards a drifted ghost ship to identify the fate of all sixty crew members.",
    "game-chrono-trigger": "A chance mishap at a millennial fair sends Crono and his friends hurtling across prehistory, the Middle Ages, and a ruined future to stop a planetary parasite named Lavos.",
    "game-inscryption": "Trapped in a dimly lit cabin across from a shadowy figure, you play a sinister card game etched with woodland beasts—until the rules themselves begin to unravel."
  };

  CURATED_CATALOG.forEach((item) => {
    item.synopsis = CURATED_SYNOPSES[item.id] || "";
  });

  root.WMT = root.WMT || {};
  root.WMT.CURATED_CATALOG = CURATED_CATALOG;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { CURATED_CATALOG };
  }
})(typeof window !== "undefined" ? window : globalThis);
