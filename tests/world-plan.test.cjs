const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const page = readFileSync(join(__dirname, "../poi-constructor.html"), "utf8");
const json = page.split('<script id="geography" type="application/json">')[1].split("</script>")[0];
const base = JSON.parse(json);
// Use the same surveys and label anchors as the canvas, without mounting the UI.
const source = page.slice(page.indexOf("function worldSurvey("), page.indexOf("  const badges=[];"));
const { current, first, plan, arrivals, label } = Function("base", "$",
  source.replace("(()=>{", "return (()=>{") +
  "return {current:sheet(0), first:sheet(1), plan:sheet(2), arrivals, label(z,on){draft=on;return position(z);}};})();"
)(base, () => null);

function borders(id, map = plan) {
  const { cells, byId, zones, n, step } = map;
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

test("all three sheets keep the 38 regions, with every label inside its region", () => {
  for (const [version,map] of [current,first,plan].entries()) {
    assert.equal(map.zones.length, 38);
    for (const z of map.zones) {
      assert.equal(map.at(...label(z, version))?.id, z.id);
      assert.ok(z.area > 0 && z.color && z.symbol, z.name);
    }
  }
  assert.equal(JSON.stringify(base), json);
  const area = map => map.zones.reduce((sum, z) => sum + z.area, 0);
  assert.ok(Math.abs(area(first) / area(current) - 1) < .03);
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

test("the western glades still lead to a larger Mirefen and unchanged Bellhaven", () => {
  const marsh = borders("mirefen");
  assert.ok(marsh.sea && marsh.greenhollow >= 200 && marsh.silk);
  assert.ok(borders("greenhollow").silk && borders("silk").whisperwood);
  assert.ok(borders("whisperwood").meadows);
  assert.deepEqual(Object.keys(borders("bellhaven")), ["meadows"]);
  assert.equal(plan.byId.bellhaven.area, current.byId.bellhaven.area);
  assert.ok(plan.byId.meadows.area > current.byId.meadows.area);
  assert.ok(Math.abs(first.byId.mirefen.area / current.byId.mirefen.area - .8) < .02);
  assert.ok(Math.abs(plan.byId.mirefen.area / first.byId.mirefen.area - 1.05) < .001);
  assert.ok(marsh.blackwater && !marsh.whisperwood);
  assert.equal(first.byId.mirefen.area.toFixed(2), "3.88");
  assert.equal(plan.byId.mirefen.area.toFixed(2), "4.07");
});

test("the first draft keeps the original northeast, and the second protects both outer routes", () => {
  function unchanged(a, b, ids) {
    const fixed = new Set(ids.map(id => a.byId[id].key));
    for (let i = 0; i < a.cells.length; i++) {
      if (fixed.has(a.cells[i]) || fixed.has(b.cells[i])) assert.equal(a.cells[i], b.cells[i]);
    }
  }
  const north = ["greymist","rimewatch","frostpeak","russet","hrimstead","pinehollow",
    "copper","stonegrave","sulphur"];
  unchanged(current, first, [...north,"giantsteps","amberleaf"]);
  unchanged(first, plan, [...north,"quartz","loam","bellhaven","meadows","whisperwood",
    "saltwind","keys","longstrand","canopy"]);
});

test("Draft 2 separates the two enclaves, two farming regions and two mountain groups", () => {
  const z = plan.byId;
  assert.ok(z.giantsteps.center[0] < -3000 && z.giantsteps.center[1] < -4000);
  assert.ok(z.cairnmoor.center[0] > 2000 && z.cairnmoor.center[1] < -3000);
  assert.deepEqual(Object.keys(borders("vesper")), ["cairnmoor"]);
  assert.ok(!borders("meadows").cairnmoor && borders("meadows", first).cairnmoor);
  assert.ok(borders("chalk").meadows && borders("chalk").blackwater);
  assert.ok(!borders("goldenreach").blackwater && !borders("goldenreach").meadows);
  assert.ok(z.goldenreach.center[0] > z.rift.center[0]);
  assert.ok(borders("rift").goldenreach && borders("rift").meadows);
  assert.ok(borders("cinder").nightwood && !borders("cinder").giantsteps);
});

test("Millbrook is a southern port and Nightwood has no coastline", () => {
  const port = borders("millbrook");
  assert.ok(plan.byId.millbrook.center[1] > 3400 && port.sea && port.keys && port.brightwater);
  assert.ok(!borders("nightwood").sea);
  const links = id => plan.byId[id].neighbours.map(z => z.id).sort();
  assert.deepEqual(links("mirefen"), ["blackwater","greenhollow","silk"]);
  assert.deepEqual(links("bellhaven"), ["meadows"]);
  assert.deepEqual(links("saltwind"), []);
  for (const z of plan.zones) {
    for (const other of z.neighbours) assert.ok(other.neighbours.includes(z));
  }
});
