// shots.js — stages the four screenshots (?shot=cover|rush|map|blink) as
// real mid-game states of the game's own code: markers on found differences,
// several still unfound, and the counter of how many remain, every time.
// Cover is the 16-difference finale with the x2 lens mid-hunt; blink holds
// the dawn flash over dusk so the signature mechanic is in the frame.

export function stageShot(name, ctx) {
  const { state, loadScene, setCallout, showMap, syncHud, draw } = ctx;
  const markFound = (count) => {
    state.world.diffs.slice(0, count).forEach((d, i) => {
      d.found = true; d.order = i + 1;
    });
    state.found = count;
  };
  const pickMode = (index) => {
    state.modeIndex = index;
    document.querySelectorAll("#mode-tabs button")
      .forEach((b, i) => b.classList.toggle("active", i === index));
  };
  if (name === "cover") {
    pickMode(5);
    loadScene(23); markFound(9);
    state.secondsLeft = 28; state.hintsLeft = 0;
    state.goalsDone = new Set(["first", "five", "combo3", "combo5", "clear1", "three", "six", "all"]);
    state.cleared = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    state.score = 5400; state.combo = 6; state.bestCombo = 6;
    const d = state.world.diffs[8];
    state.popups.push({ panel: 1, x: d.x, y: d.y - d.r, text: "+600", at: performance.now() });
    const hunt = state.world.diffs.slice(9)
      .find((x) => x.x > 150 && x.x < 420 && x.y > 120 && x.y < 320)
      || state.world.diffs[11];
    state.cursor = { panel: 1, x: hunt.x, y: hunt.y, show: true };
    state.lens = true;
    setCallout(`✦ Found it — ${d.name}! +600 · combo ×6 · 7 still hiding in the finale`, "good");
  } else if (name === "rush") {
    pickMode(1);
    loadScene(13); markFound(8);
    state.goalsDone = new Set(["first", "five", "combo3", "combo5", "clear1", "three", "six", "rush"]);
    state.score = 3600; state.combo = 5; state.bestCombo = 5; state.secondsLeft = 19;
    state.hintsLeft = 1; state.hintsUsed = 2;
    const d = state.world.diffs[10];
    state.hintRing = { x: d.x, y: d.y, until: performance.now() + 60000 };
    setCallout("◉ The keeper circles one hiding place… 19 seconds of lantern light left, 6 to find.", "bad");
  } else if (name === "map") {
    loadScene(2); markFound(4);
    state.score = 1800; state.cleared = new Set([0, 1, 3, 4, 5, 7, 9, 11, 13, 15]);
    state.stars = { 0: 3, 1: 2, 3: 3, 4: 1, 5: 3, 7: 2, 9: 3, 11: 2, 13: 3, 15: 1 };
    setCallout("✦ 4 found in Pinewood — 7 still hiding between the twins.", "good");
    showMap();
  } else if (name === "blink") {
    pickMode(4);
    loadScene(18); markFound(10);
    state.goalsDone = new Set(["first", "five", "combo3", "combo5", "combo8", "clear1", "three", "six", "all", "blink"]);
    state.score = 6200; state.combo = 8; state.bestCombo = 8; state.secondsLeft = 34;
    state.hintsLeft = 1; state.hintsUsed = 1;
    state.blink = true;
    const d = state.world.diffs[9];
    state.popups.push({ panel: 0, x: d.x, y: d.y - d.r, text: "+800", at: performance.now() });
    setCallout(`◐ BLINK held — dawn over dusk! combo ×8 · 5 still hiding`, "good");
  }
  syncHud(); draw();
}
