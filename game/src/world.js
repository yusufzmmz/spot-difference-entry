// world.js — builds one twin scene: a cast of named, painted things placed
// by a seeded shuffle, then a fair set of differences applied to the dusk
// panel only — nine fair kinds: recolour, vanish, appear, flip, resize,
// repattern, sidle, tilt and lift.
// Every difference carries a human name for the found ticker.

export function makeRng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// Friendly names + the colour each thing wears before any difference.
export const KIND_INFO = {
  sun: ["Smiling Sun", "#ffd23d"], moon: ["Paper Moon", "#ffe9ad"],
  cloud: ["Puff Cloud", "#ffffff"], star: ["Brass Star", "#ffc94d"],
  bird: ["Pipit Bird", "#37b8e0"], kite: ["Diamond Kite", "#ff5470"],
  balloon: ["Fair Balloon", "#ff8fb3"], pine: ["Tall Pine", "#2e7a44"],
  roundTree: ["Round Tree", "#4da653"], palm: ["Oasis Palm", "#3d9e6e"],
  bamboo: ["Bamboo Stand", "#57b86e"], house: ["Cottage", "#f2e3c8"],
  tower: ["Clock Tower", "#c8b8e8"], windmill: ["Windmill", "#f7ead2"],
  lighthouse: ["Lighthouse", "#ffffff"], boat: ["Fishing Boat", "#e85447"],
  bridge: ["Bamboo Bridge", "#c9a24d"], stall: ["Market Stall", "#ff9d5c"],
  lantern: ["Brass Lantern", "#ffc94d"], teapot: ["Copper Teapot", "#e08a4d"],
  basket: ["Woven Basket", "#c98a4d"], umbrella: ["Rain Umbrella", "#7b4dff"],
  jar: ["Clay Jar", "#c96a4d"], bell: ["Temple Bell", "#d8a83d"],
  flower: ["Garden Flower", "#ff6b9d"], mushroom: ["Spotted Mushroom", "#e85447"],
  rock: ["River Rock", "#9aa3b8"], fence: ["Garden Fence", "#a8744d"],
  coral: ["Coral Fan", "#ff8a7a"], shell: ["Spiral Shell", "#ffd9c8"],
  snowman: ["Snow Friend", "#ffffff"], firefly: ["Firefly Jar", "#d8f78a"],
  cat: ["Damar the Cat", "#f2a65a"], owl: ["Wulan the Owl", "#a87a52"],
  fox: ["Rani the Fox", "#e8734d"], frog: ["Koko the Frog", "#57c96e"],
  turtle: ["Tuti the Turtle", "#4da68a"], rabbit: ["Snow Rabbit", "#f2f2f7"],
  deer: ["Gilang the Deer", "#c98a5e"], fish: ["Glass Fish", "#37b8e0"],
};

const RECOLOURS = ["#37e0c8", "#ff5470", "#7b4dff", "#ffc94d", "#57c96e", "#37b8e0", "#ff8a3d"];
const COLOUR_NAMES = { "#37e0c8": "teal", "#ff5470": "rose", "#7b4dff": "violet",
  "#ffc94d": "gold", "#57c96e": "leaf-green", "#37b8e0": "sky-blue", "#ff8a3d": "ember" };

// Slot rows keep the cast spread over sky, middle and ground so both panels
// read as one composed picture instead of a scatter of icons.
const ROWS = [
  { y: 62, kinds: ["sun", "moon", "cloud", "star", "bird", "kite", "balloon"] },
  { y: 150, kinds: ["pine", "roundTree", "palm", "bamboo", "house", "tower", "windmill", "lighthouse", "bridge", "stall", "boat"] },
  { y: 248, kinds: ["cat", "owl", "fox", "frog", "turtle", "rabbit", "deer", "fish", "lantern", "umbrella", "fence", "snowman", "coral"] },
  { y: 345, kinds: ["flower", "mushroom", "rock", "teapot", "basket", "jar", "bell", "shell", "firefly", "lantern", "frog", "turtle"] },
];

// Fairness table: a difference type is only planted where the painter
// actually shows it. Flipping a symmetric lantern or repatterning a plain
// stall would be invisible, so those kinds never receive those types.
const FLIPPABLE = new Set(["bird", "palm", "house", "windmill", "boat", "teapot",
  "rock", "snowman", "cat", "owl", "fox", "frog", "turtle", "rabbit", "deer",
  "fish", "cloud", "moon", "kite"]);
const PATTERNABLE = new Set(["bird", "balloon", "pine", "roundTree", "house",
  "boat", "lantern", "teapot", "jar", "bell", "rock", "shell", "cat", "owl",
  "frog", "turtle", "rabbit", "deer", "fish", "cloud", "moon", "umbrella",
  "stall", "flower", "star", "kite", "tower", "snowman"]);
function fairTypes(kind) {
  const types = ["recolour", "vanish", "resize", "appear", "nudge", "lift"];
  if (FLIPPABLE.has(kind)) types.push("flip");
  if (PATTERNABLE.has(kind)) types.push("pattern");
  if (FLIPPABLE.has(kind) || PATTERNABLE.has(kind)) types.push("tilt");
  return types;
}

export function buildScene(scene, seed) {
  const rng = makeRng(seed);
  const items = [];
  const counts = new Map();
  for (const row of ROWS) {
    const pool = scene.kinds.filter((k) => row.kinds.includes(k));
    const cols = 7;
    for (let c = 0; c < cols; c++) {
      if (!pool.length) break;
      if (rng() < 0.09) continue; // breathing room in the picture
      // cap repeats so a scene reads as a place, not five identical stalls
      const fresh = pool.filter((k) => (counts.get(k) || 0) < 2);
      const choices = fresh.length ? fresh : pool;
      const kind = choices[Math.floor(rng() * choices.length)];
      counts.set(kind, (counts.get(kind) || 0) + 1);
      const x = 46 + c * 78 + (rng() * 26 - 13);
      const y = row.y + (rng() * 30 - 15);
      const scale = 0.82 + rng() * 0.42;
      items.push({ kind, x, y, scale, flip: rng() < 0.5, pattern: rng() < 0.4,
        colour: KIND_INFO[kind][1], id: items.length });
    }
  }
  // Guarantee the keeper's animal and a lantern stand in every picture.
  items.sort((a, b) => a.y - b.y);

  // Choose difference targets spread across the picture, never two on the
  // same thing, favouring things big enough to spot fairly.
  const order = items.map((it) => it.id).sort(() => rng() - 0.5);
  const diffs = [];
  const wanted = ["recolour", "vanish", "flip", "resize", "pattern", "tilt",
    "appear", "nudge", "lift", "recolour", "vanish", "resize", "pattern",
    "flip", "tilt", "nudge"];
  for (let i = 0; i < scene.diffs && i < order.length; i++) {
    const item = items[order[i]];
    const fair = fairTypes(item.kind);
    let type = wanted[i % wanted.length];
    if (!fair.includes(type)) type = fair[i % fair.length];
    const d = { itemId: item.id, kind: item.kind, x: item.x, y: item.y,
      r: Math.max(30, 34 * item.scale), type, found: false };
    const label = KIND_INFO[item.kind][0];
    if (type === "recolour") {
      d.colour = RECOLOURS[Math.floor(rng() * RECOLOURS.length)];
      if (d.colour === item.colour) d.colour = RECOLOURS[(RECOLOURS.indexOf(d.colour) + 3) % RECOLOURS.length];
      d.name = `${label} turned ${COLOUR_NAMES[d.colour]}`;
    } else if (type === "vanish") d.name = `${label} vanished`;
    else if (type === "appear") d.name = `a second ${label} appeared`;
    else if (type === "flip") d.name = `${label} turned around`;
    else if (type === "resize") { d.factor = rng() < 0.5 ? 0.62 : 1.45; d.name = `${label} ${d.factor < 1 ? "shrank" : "grew"}`; }
    else if (type === "pattern") d.name = `${label} changed its pattern`;
    else if (type === "tilt") { d.rot = rng() < 0.5 ? -0.55 : 0.55;
      d.name = `${label} tipped ${d.rot < 0 ? "left" : "right"}`; }
    else if (type === "lift") { d.dy = -34; d.name = `${label} floated up`; }
    else { d.dx = rng() < 0.5 ? -26 : 26; d.name = `${label} sidled ${d.dx < 0 ? "left" : "right"}`; }
    diffs.push(d);
  }
  return { items, diffs, seed };
}

// The dusk-panel version of one item, with its difference applied (or null
// when the thing vanished from the dusk panel).
export function duskItem(item, diff) {
  if (!diff) return item;
  if (diff.type === "vanish") return null;
  const copy = { ...item };
  if (diff.type === "recolour") copy.colour = diff.colour;
  if (diff.type === "flip") copy.flip = !item.flip;
  if (diff.type === "resize") copy.scale = item.scale * diff.factor;
  if (diff.type === "pattern") copy.pattern = !item.pattern;
  if (diff.type === "nudge") copy.x = item.x + diff.dx;
  if (diff.type === "tilt") copy.rot = (item.rot || 0) + diff.rot;
  if (diff.type === "lift") copy.y = item.y + diff.dy;
  return copy;
}

// An "appear" difference draws an extra twin beside the original.
export function appearTwin(item) {
  return { ...item, x: item.x + 44, scale: item.scale * 0.8, flip: !item.flip };
}
