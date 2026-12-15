// Pipit Twinlight — hand-in entrypoint (Node 22, standard library only).
//
// The game lives in game/: static files a desktop browser loads offline
// (game/index.html plus its ES modules, no library, no network request).
// Twenty-four named twin scenes hold 317 planted differences between dawn
// and dusk panels; every find lights a lantern and moves the shared moon
// (a miss slips it back), across six modes, twelve animal keepers and
// eighteen goals, with a hold-to-blink dawn flash and a x2 keeper lens. This program
// is the courier: it copies game/ and screenshots/ beside this file into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the judge receives exactly what this repo ships.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import { DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

export const GAME = {
  title: "Pipit Twinlight",
  version: "2.0.0",
  tagline:
    "the shared moon is your clock: 24 twin scenes, 317 differences, " +
    "12 animal keepers, 18 goals, 6 modes, blink flash and x2 lens",
};

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: refuse locally what the gate would refuse, with the
// measured number named, instead of handing in a dossier that fails unseen.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(
    `${GAME.title} v${GAME.version} (${GAME.tagline}): ` +
    `game/, screenshots/ and dossier.json written to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
