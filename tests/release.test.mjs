import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ARCADEY_RELEASE, GAME_IDS, GAME_VERSIONS, PHASE_FOUR_ONE_GAMES } from "../src/release.js";

test("Arcadey production baseline remains v2.3.0 while Phase Four is in development", () => {
  assert.equal(ARCADEY_RELEASE.version, "2.3.0");
  assert.equal(ARCADEY_RELEASE.phase, 3);
  assert.equal(ARCADEY_RELEASE.phaseLabel, "Phase Three");
});

test("all 55 catalogue games have an explicit independent version and phase", async () => {
  const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const start = app.indexOf("const games = [");
  const end = app.indexOf("const categories", start);
  const catalogueIds = [...app.slice(start, end).matchAll(/\{id:'([^']+)'/g)].map(match => match[1]);
  assert.equal(GAME_IDS.length, 55);
  assert.equal(new Set(GAME_IDS).size, 55);
  assert.deepEqual([...GAME_IDS].sort(), [...catalogueIds].sort());
  assert.equal(Object.keys(GAME_VERSIONS).length, 55);
  assert.deepEqual([...PHASE_FOUR_ONE_GAMES].sort(), ["marblerun", "pinball", "pong", "rhythmtap", "wordguess"]);
  for (const id of GAME_IDS) {
    if (PHASE_FOUR_ONE_GAMES.includes(id)) {
      assert.equal(
        GAME_VERSIONS[id].version,
        id === "pong" || id === "marblerun" ? "1.1.1" : "1.1.0",
        `${id} should carry its current Phase 4.1 revision`
      );
      assert.equal(GAME_VERSIONS[id].phase, "4.1", `${id} should be tagged Phase 4.1`);
      assert.ok(["gameplay-refined", "collision-and-insertion-hotfix"].includes(GAME_VERSIONS[id].status));
    } else {
      assert.equal(GAME_VERSIONS[id].version, "1.0.0", `${id} should retain its Phase Three baseline`);
      assert.equal(GAME_VERSIONS[id].phase, 3, `${id} should remain tagged Phase Three`);
    }
  }
});

test("HTML, game launcher and offline cache expose the release metadata", async () => {
  const [html, alias, app, serviceWorker] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../arcadey_gpt.html", import.meta.url), "utf8"),
    readFile(new URL("../src/app.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8")
  ]);
  for (const page of [html, alias]) {
    assert.ok(page.includes('meta name="arcadey:version" content="2.3.0"'));
    assert.ok(page.includes("data-arcadey-release"));
    assert.ok(page.includes('id="modalGameVersion"'));
  }
  assert.ok(app.includes("GAME_VERSIONS[g.id]"));
  assert.ok(app.includes("GAME_VERSIONS[id]"));
  assert.ok(serviceWorker.includes("arcadey-shell-v11"));
  assert.ok(serviceWorker.includes("'./src/release.js'"));
});
