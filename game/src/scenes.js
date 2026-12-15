// scenes.js — the twelve named twin scenes, eight animal keepers, four modes
// and twelve goals of Pipit Twinlight. Pure data; generation lives in
// world.js and painting in draw.js.

// 12 scenes x their difference counts = 144 differences in all.
// `kinds` is the cast of painted things that may appear; `back` picks the
// backdrop painter; `sky`/`ground`/`accent` carry the scene's palette.
export const SCENES = [
  { name: "Dawn Market of the Twin Lanterns", keeper: 0, diffs: 10, back: "market",
    sky: ["#ffd9a0", "#ff9d8a"], ground: "#8a5a3b", accent: "#ff5470",
    kinds: ["stall", "lantern", "teapot", "basket", "umbrella", "cat", "bird", "kite", "jar", "bell", "flower", "cloud", "sun", "house", "fence", "mushroom", "rabbit"] },
  { name: "Harbor Where the Boats Hum", keeper: 1, diffs: 10, back: "harbor",
    sky: ["#aee7ff", "#5fb8e8"], ground: "#1f7a9e", accent: "#ffc94d",
    kinds: ["boat", "lighthouse", "fish", "bird", "cloud", "sun", "lantern", "rock", "turtle", "kite", "bell", "flower"] },
  { name: "Pinewood of the Listening Owl", keeper: 2, diffs: 11, back: "forest",
    sky: ["#cdeac0", "#7fc98a"], ground: "#3d7a44", accent: "#ffb84d",
    kinds: ["pine", "roundTree", "mushroom", "owl", "rabbit", "flower", "rock", "lantern", "bird", "cloud", "deer", "jar"] },
  { name: "Frogpond at First Rain", keeper: 3, diffs: 11, back: "pond",
    sky: ["#b8d8f0", "#7fa8d8"], ground: "#2e8a7a", accent: "#ff8fb3",
    kinds: ["frog", "flower", "roundTree", "mushroom", "turtle", "fish", "cloud", "lantern", "rock", "bird", "umbrella", "bell"] },
  { name: "Windmill Hill in a Gold Wind", keeper: 4, diffs: 12, back: "hills",
    sky: ["#ffe9ad", "#ffc98a"], ground: "#c9a24d", accent: "#e85447",
    kinds: ["windmill", "house", "roundTree", "fence", "kite", "bird", "cloud", "sun", "flower", "rabbit", "basket", "lantern"] },
  { name: "Night Fair of the Paper Moons", keeper: 5, diffs: 12, back: "fair",
    sky: ["#2a1a5e", "#4a2a8f"], ground: "#33206b", accent: "#37e0c8",
    kinds: ["stall", "lantern", "balloon", "moon", "star", "cat", "teapot", "bell", "kite", "jar", "owl", "flower", "basket", "umbrella", "mushroom", "bird"] },
  { name: "Desert Oasis of the Patient Turtle", keeper: 6, diffs: 12, back: "desert",
    sky: ["#ffe3b3", "#ffb37a"], ground: "#e0aa5e", accent: "#2e9e8a",
    kinds: ["palm", "turtle", "rock", "jar", "sun", "bird", "flower", "lantern", "umbrella", "basket", "cloud", "fox"] },
  { name: "Snow Village Under Green Lights", keeper: 7, diffs: 13, back: "snow",
    sky: ["#1e3a6e", "#3a6ea8"], ground: "#eef4fb", accent: "#ff5470",
    kinds: ["house", "pine", "lantern", "star", "moon", "rabbit", "deer", "bell", "snowman", "cloud", "owl", "fence"] },
  { name: "Reef Garden of the Glass Fish", keeper: 1, diffs: 13, back: "reef",
    sky: ["#7ad8e8", "#2a7ab8"], ground: "#e8d8a8", accent: "#ff6b9d",
    kinds: ["fish", "turtle", "coral", "shell", "rock", "star", "lantern", "flower", "boat", "bell", "jar", "bird"] },
  { name: "Bamboo Bridge at Dusk", keeper: 3, diffs: 14, back: "bridge",
    sky: ["#ffb37a", "#e86a8a"], ground: "#2e7a6e", accent: "#ffc94d",
    kinds: ["bridge", "bamboo", "lantern", "frog", "bird", "moon", "flower", "rock", "fish", "cat", "kite", "cloud"] },
  { name: "Clocktower Square, Twice Struck", keeper: 5, diffs: 14, back: "square",
    sky: ["#f0c8e8", "#a87ad8"], ground: "#6e5a8a", accent: "#ffc94d",
    kinds: ["tower", "house", "stall", "bell", "lantern", "cat", "bird", "umbrella", "teapot", "basket", "star", "cloud", "fence", "flower", "jar", "kite"] },
  { name: "The Moon's Own Garden", keeper: 2, diffs: 12, back: "moongarden",
    sky: ["#241543", "#5a3d99"], ground: "#2f5a44", accent: "#ffe9ad",
    kinds: ["moon", "star", "owl", "lantern", "flower", "mushroom", "pine", "rabbit", "deer", "bell", "jar", "firefly"] },
];

// Eight named keepers; each guards scenes and speaks in the keeper line.
export const KEEPERS = [
  { name: "Sinta the Sparrow", line: "counts every lantern twice, once per panel" },
  { name: "Bimo the Otter", line: "swears the harbor changed while he blinked" },
  { name: "Wulan the Owl", line: "sees both panels at once and tells neither" },
  { name: "Koko the Frog", line: "croaks once for every difference still hiding" },
  { name: "Rani the Fox", line: "moved three things and will not say which" },
  { name: "Damar the Cat", line: "slept on the dusk panel and rearranged it" },
  { name: "Tuti the Turtle", line: "has watched this oasis change for ninety years" },
  { name: "Gilang the Deer", line: "hears the snow settle differently on each side" },
];

// Four modes: the same twins under four kinds of pressure.
export const MODES = [
  { id: "stroll", name: "1 · Dawn Stroll", seconds: 0, hints: 5, missPenalty: 0,
    blurb: "no clock, five hints, learn the twins" },
  { id: "rush", name: "2 · Lantern Rush", seconds: 120, hints: 3, missPenalty: 0,
    blurb: "two minutes before the lanterns dim" },
  { id: "expert", name: "3 · Moonlight Expert", seconds: 90, hints: 1, missPenalty: 5,
    blurb: "ninety seconds, one hint, misses cost 5s" },
  { id: "endless", name: "4 · Endless Twins", seconds: 150, hints: 2, missPenalty: 3,
    blurb: "fresh twins forever; each clear adds 20s" },
];

// Twelve structured goals, checked off in the goals panel.
export const GOALS = [
  { id: "first", name: "First Lantern", how: "find your first difference" },
  { id: "five", name: "Half-Lit Row", how: "find 5 in one scene" },
  { id: "clear1", name: "One Garden Whole", how: "clear any scene" },
  { id: "combo3", name: "Quick Eyes", how: "reach a ×3 combo" },
  { id: "combo5", name: "Moonrunner", how: "reach a ×5 combo" },
  { id: "nohint", name: "Unaided", how: "clear a scene with no hint" },
  { id: "nomiss", name: "Clean Hands", how: "clear a scene with no miss" },
  { id: "rush", name: "Before the Dimming", how: "clear a Lantern Rush scene" },
  { id: "expert", name: "Moonlight Proof", how: "clear a Moonlight Expert scene" },
  { id: "three", name: "Three Gardens", how: "clear 3 different scenes" },
  { id: "six", name: "Half the Map", how: "clear 6 different scenes" },
  { id: "all", name: "Keeper of Twins", how: "clear all 12 scenes" },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs, 0); // 144
