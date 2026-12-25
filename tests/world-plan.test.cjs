const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const page = readFileSync(join(__dirname, "../poi-constructor.html"), "utf8");
const json = page.split('<script id="geography" type="application/json">')[1].split("</script>")[0];
const base = JSON.parse(json);
// Use the same surveys and label anchors as the canvas, without mounting the UI.
const source = page.slice(page.indexOf("function worldSurvey("), page.indexOf("  const badges=[];"));
const { current, plan, arrivals, label } = Function("base", "$",
  source.replace("(()=>{", "return (()=>{") +
  "return {current:sheet(false), plan:sheet(true), arrivals, label(z,on){draft=on;return position(z);}};})();"
)(base, () => null);

function borders(id) {
  const { cells, byId, zones, n, step } = plan;
  const key = byId[id].key, edges = {};
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] !== key) continue;
    for (const j of [i - 1, i + 1, i - n, i + n]) {
      if (cells[j] === key) continue;
      const name = zones[cells[j] - 1]?.id ?? "sea";
      edges[name] = (edges[name] ?? 0) + step;
    }
  }
  return edges;
}

test("both sheets keep the 38 regions, with every label inside its region", () => {
  for (const map of [current, plan]) {
    assert.equal(map.zones.length, 38);
    for (const z of map.zones) {
      assert.equal(map.at(...label(z, map === plan))?.id, z.id);
      assert.ok(z.area > 0 && z.color && z.symbol, z.name);
    }
  }
  assert.equal(JSON.stringify(base), json);
  const area = map => map.zones.reduce((sum, z) => sum + z.area, 0);
  assert.ok(Math.abs(area(plan) / area(current) - 1) < .03);
});

test("Saltwind is an offshore start with a sea crossing to the jungle coast", () => {
  assert.deepEqual(arrivals, ["saltwind", "greenhollow", "frostpeak"]);
  assert.deepEqual(plan.byId.saltwind.levels, [1, 6]);
  assert.deepEqual(current.byId.saltwind.levels, [0, 6]);
  assert.deepEqual(Object.keys(borders("saltwind")), ["sea"]);
  for (const [x, y] of [[-1320,5090],[-230,5420],[810,5700]]) {
    assert.equal(plan.at(x,y)?.id, "saltwind");
    assert.equal(plan.at(x,4650), undefined);
  }
  assert.equal(plan.at(-230,4000)?.id, "keys");
  assert.ok(plan.byId.longstrand.levels[0] > 20);
  assert.ok(plan.byId.longstrand.center[0] < plan.byId.keys.center[0]);
  const coast = borders("longstrand");
  assert.ok(coast.keys && coast.canopy && coast.sea && coast.blackwater);
  assert.ok(borders("blackwater").mirefen);
});

test("the western glades lead to the marsh, forest and fields around Bellhaven", () => {
  const marsh = borders("mirefen");
  assert.ok(marsh.sea && marsh.greenhollow >= 200 && marsh.silk);
  assert.ok(borders("greenhollow").silk && borders("silk").whisperwood);
  assert.ok(borders("whisperwood").meadows);
  assert.deepEqual(Object.keys(borders("bellhaven")), ["meadows"]);
  assert.equal(plan.byId.bellhaven.area, current.byId.bellhaven.area);
  assert.ok(plan.byId.meadows.area > current.byId.meadows.area);
  assert.ok(Math.abs(plan.byId.mirefen.area / current.byId.mirefen.area - .8) < .02);
});

test("the northeastern passes, tundra, mountains and hot springs stay in place", () => {
  const fixed = new Set(["greymist","rimewatch","frostpeak","russet","hrimstead","pinehollow",
    "copper","stonegrave","giantsteps","sulphur","amberleaf"].map(id => current.byId[id].key));
  for (let i = 0; i < current.cells.length; i++) {
    if (fixed.has(current.cells[i]) || fixed.has(plan.cells[i])) {
      assert.equal(plan.cells[i], current.cells[i]);
    }
  }
});
