// shots.js — stages the four screenshots (?shot=cover|rush|map|expert) as
// real mid-game states of the game's own code: markers on found differences,
// several still unfound, and the counter of how many remain, every time.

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
    loadScene(0); markFound(5);
    state.goalsDone = new Set(["first", "five", "combo3"]);
    state.score = 1500; state.combo = 3; state.bestCombo = 3;
    const d = state.world.diffs[4];
    state.popups.push({ panel: 1, x: d.x, y: d.y - d.r, text: "+300", at: performance.now() });
    setCallout(`✦ Found it — ${d.name}! +300 · combo ×3 · 5 still hiding`, "good");
  } else if (name === "rush") {
    pickMode(1);
    loadScene(5); markFound(7);
    state.goalsDone = new Set(["first", "five", "combo3", "combo5", "clear1", "three"]);
    state.score = 2800; state.combo = 4; state.bestCombo = 4; state.secondsLeft = 23;
    state.hintsLeft = 1; state.hintsUsed = 2;
    const d = state.world.diffs[8];
    state.hintRing = { x: d.x, y: d.y, until: performance.now() + 60000 };
    setCallout("◉ The keeper circles one hiding place… 23 seconds of lantern light left, 5 to find.", "bad");
  } else if (name === "map") {
    loadScene(2); markFound(4);
    state.score = 900; state.cleared = new Set([0, 1, 3, 4]);
    state.stars = { 0: 3, 1: 2, 3: 3, 4: 1 };
    setCallout("✦ 4 found in Pinewood — 7 still hiding between the twins.", "good");
    showMap();
  } else if (name === "expert") {
    pickMode(2);
    loadScene(10); markFound(9);
    state.goalsDone = new Set(["first", "five", "combo3", "combo5", "clear1", "three", "six", "rush", "nohint"]);
    state.score = 4500; state.combo = 5; state.bestCombo = 5; state.secondsLeft = 41;
    state.hintsLeft = 0; state.hintsUsed = 1;
    const d = state.world.diffs[8];
    state.popups.push({ panel: 0, x: d.x, y: d.y - d.r, text: "+500", at: performance.now() });
    setCallout(`✦ Found it — ${d.name}! +500 · combo ×5 · 5 still hiding, no hints left`, "good");
  }
  syncHud(); draw();
}
