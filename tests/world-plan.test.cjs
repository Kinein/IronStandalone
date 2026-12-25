const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const page = readFileSync(join(__dirname, "../poi-constructor.html"), "utf8");
const json = page.split('<script id="geography" type="application/json">')[1].split("</script>")[0];
const base = JSON.parse(json);
// Use the same surveys and label anchors as the canvas, without mounting the UI.
const source = page.slice(page.indexOf("function worldSurvey("), page.indexOf("  const badges=[];"));
const { current, first, plan, third, fourth, fifth, arrivals, span, label } = Function("base", "$",
  source.replace("(()=>{", "return (()=>{") +
  "return {current:sheet(0), first:sheet(1), plan:sheet(2), third:sheet(3), fourth:sheet(4), fifth:sheet(5), arrivals, span, label(z,on){draft=on;return position(z);}};})();"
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

test("all six sheets keep the 38 regions, with every label inside its region", () => {
  for (const [version,map] of [current,first,plan,third,fourth,fifth].entries()) {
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

test("Draft 2 puts Millbrook on the southern coast and keeps Nightwood inland", () => {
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

test("Draft 3 retains the routes and distinguishes living settlements from Vesper", () => {
  assert.deepEqual(third.cells, plan.cells);
  const { zones, byId, at } = third;
  const ids = tier => zones.filter(z => z.town?.tier === tier).map(z => z.id).sort();
  assert.deepEqual(ids("capital"), ["bellhaven"]);
  assert.deepEqual(ids("medium"), ["hrimstead", "longstrand", "millbrook"]);
  assert.deepEqual(ids("ruins"), ["vesper"]);
  assert.ok(span.capital > span.ruins && span.ruins > span.medium && span.medium > span.small);
  assert.equal(ids("small").length, 27);
  assert.equal(byId.greenhollow.town.name, "Brackenford");
  for (const z of zones) {
    assert.ok(z.note, z.name);
    if (z.town) assert.equal(at(z.town.x, z.town.y)?.id, z.id, z.town.name);
  }
  const port = byId.longstrand.town;
  assert.equal(port.name, "Longstrand City");
  assert.equal(at(port.x - 200, port.y + 200)?.id, undefined);
  assert.ok(byId.goldenreach.neighbours.includes(byId.cairnmoor));
  assert.equal(byId.goldenreach.symbol, byId.cairnmoor.symbol);
  assert.notEqual(byId.goldenreach.color, byId.cairnmoor.color);
});

test("Draft 3 marks beach and cliff transitions without turning inland gaps into coastline", () => {
  const { coast, byId, step, at } = third;
  for (const id of ["longstrand", "mirefen", "greenhollow", "copper"]) {
    assert.deepEqual(byId[id].shore, new Set(["gentle", "steep"]));
  }
  for (const id of ["rift", "goldenreach", "cairnmoor", "cinder", "nightwood"]) {
    assert.equal(byId[id].shore.size, 0);
  }
  assert.deepEqual(byId.frostpeak.shore, new Set(["steep"]));
  assert.deepEqual(byId.saltwind.shore, new Set(["gentle"]));
  const seen = new Set();
  for (const kind of ["gentle", "steep"]) {
    for (const [x, y, a, b] of coast[kind]) {
      const dx = (a - x) / 2, dy = (b - y) / 2;
      assert.equal(Math.abs(dx) + Math.abs(dy), step / 2);
      assert.ok(at(x + dx - dy, y + dy + dx)?.shore.has(kind));
      assert.equal(at(x + dx + dy, y + dy - dx)?.id, undefined);
      const edge = [x, y, a, b].join();
      assert.ok(!seen.has(edge));
      seen.add(edge);
    }
  }
  assert.ok(coast.ticks.length && coast.gentle.length && coast.steep.length);
});

test("Draft 4 keeps the whole north coast steep and opens the full length of Longstrand", () => {
  const { byId, at } = fourth;
  for (const id of ["greenhollow", "wreckers", "giantsteps", "amberleaf", "greymist",
                    "rimewatch", "russet", "frostpeak"]) {
    assert.deepEqual(byId[id].shore, new Set(["steep"]), id);
  }
  assert.deepEqual(byId.longstrand.shore, new Set(["gentle"]));
  assert.deepEqual(byId.mirefen.shore, new Set(["gentle", "steep"]));
  assert.deepEqual(byId.copper.shore, new Set(["gentle", "steep"]));
  const [x,y] = byId.greymist.falls;
  assert.equal(at(x,y+100)?.id, "greymist");
  assert.equal(at(x,y-100)?.id, undefined);
  assert.match(byId.greymist.note, /waterfall/);
});

test("Draft 4 restores Russet Fell, puts snow at Stonegrave and centres Vesper’s temple", () => {
  assert.deepEqual(fourth.cells, third.cells);
  const { russet, stonegrave, vesper } = fourth.byId;
  assert.equal(russet.color, plan.byId.russet.color);
  assert.equal(russet.area, plan.byId.russet.area);
  assert.equal(russet.symbol, "heath");
  assert.equal(stonegrave.symbol, "barrows");
  assert.match(stonegrave.biome, /Snow/);
  assert.deepEqual([vesper.town.x, vesper.town.y], vesper.center);
  assert.equal(vesper.town.tier, "ruins");
  assert.equal(vesper.temple, "Temple of the Last Sun");
  assert.deepEqual(Object.keys(borders("vesper", fourth)), ["cairnmoor"]);
});

test("Draft 5 keeps the northeast arrival on the plateau and moves the high range inland", () => {
  const { stonegrave, frostpeak } = fifth.byId;
  assert.deepEqual(fourth.arrivals, ["saltwind", "greenhollow", "frostpeak"]);
  assert.deepEqual(fifth.arrivals, ["saltwind", "greenhollow", "stonegrave"]);
  assert.deepEqual(stonegrave.center, fourth.byId.frostpeak.center);
  assert.deepEqual(frostpeak.center, fourth.byId.stonegrave.center);
  assert.equal(stonegrave.symbol, "plateau");
  assert.equal(frostpeak.symbol, "ice");
  assert.deepEqual(stonegrave.levels, [1,10]);
  assert.deepEqual(frostpeak.levels, [30,40]);
  assert.deepEqual(stonegrave.byRoad, new Set(["russet"]));
  assert.deepEqual(frostpeak.byRoad, new Set(["copper","sulphur"]));
  for (const z of fifth.zones) {
    if (z.town) assert.equal(fifth.at(z.town.x, z.town.y)?.id, z.id);
  }
});

test("the Ash road skirts Nightwood and ends its short spur outside the southern opening", () => {
  const { travel, byId, at } = fifth;
  assert.ok(Math.abs(byId.nightwood.area / fourth.byId.nightwood.area - 1) < .01);
  assert.equal(byId.nightwood.byRoad.size, 0);
  const rim = borders("nightwood", fifth);
  assert.ok(rim.chalk && rim.rift && rim.cinder && rim.ashfall);
  const road = name => travel.roads.find(r => r.name === name);
  assert.deepEqual(road("Ash road").through, ["chalk","ashfall","cinder"]);
  const [x,y] = road("Forest approach").points.at(-1);
  assert.equal(at(x,y)?.id, "ashfall");
  assert.equal(at(x,y-60)?.id, "nightwood");
  for (const route of travel.roads) {
    for (const point of route.points) {
      assert.ok(at(...point), route.name);
      assert.notEqual(at(...point).id, "nightwood", route.name);
    }
  }
});

test("one road network reaches every settlement, with surveyed river crossings", () => {
  const { roads, bridges, rivers } = fifth.travel;
  const reachable = new Set([roads[0].points[0].join()]);
  // Only actual coincident points count as connections, not shared regions.
  let count;
  do {
    count = reachable.size;
    for (const r of roads) {
      if (r.points.some(p => reachable.has(p.join()))) {
        for (const p of r.points) reachable.add(p.join());
      }
    }
  } while (count !== reachable.size);
  for (const z of fifth.zones) {
    if (z.town) assert.ok(reachable.has([z.town.x,z.town.y].join()), z.name);
    for (const id of z.byRoad) assert.ok(fifth.byId[id].byRoad.has(z.id));
  }
  assert.deepEqual(fifth.byId.canopy.byRoad, new Set(["longstrand","quartz","blackwater","keys","obsidian"]));
  assert.deepEqual(bridges.filter(b => b.river === "Blackrift").map(b => b.road), ["Grain road"]);
  assert.equal(bridges.filter(b => b.road === "Upper fords").length, 2);
  for (const b of bridges) {
    const near = ([x,y]) => Math.hypot(x-b.x,y-b.y) < 15;
    assert.ok(roads.find(r => r.name === b.road).points.some(near), b.road);
    assert.ok(rivers.find(r => r.name === b.river).points.some(near), b.river);
  }
});

test("new story defaults update stock paragraphs individually and preserve private edits", () => {
  const script = page.split("<script>")[1].split("</script>")[0];
  const { firstDraft, previousStories, refreshStories, vesperDraftThree, previousPlanText } = Function("document",
    script.slice(script.indexOf('"use strict"'), script.indexOf('const key="aldmere.constructor')) +
    "return {firstDraft,previousStories,refreshStories,vesperDraftThree,previousPlanText};"
  )({getElementById: () => ({textContent: json}), querySelectorAll: () => []});
  const { zones } = firstDraft();
  const zone = id => zones.find(z => z.id === id);
  assert.match(zone("longstrand").story, /Longstrand City/);
  assert.match(zone("goldenreach").story, /Cairnmoor/);
  assert.match(zone("cairnmoor").story, /Goldenreach/);
  assert.match(zone("vesper").story, /zombies/);
  assert.match(zone("stonegrave").story, /snow/);
  assert.match(zone("nightwood").story, /no road/);
  assert.match(zone("stonegrave").story, /plateau/);
  assert.match(zone("frostpeak").story, /Copper Sound/);
  assert.match(zone("greymist").story, /waterfall/);
  const saved = [
    { id: "vesper", story: vesperDraftThree, side: "Personal notes" },
    { id: "longstrand", ...previousStories.get("longstrand"), story: "My harbour" },
    { id: "vesper", ...previousStories.get("vesper"), side: "" },
    { id: "stonegrave", ...previousPlanText.stonegrave, side: "My plateau notes" }
  ];
  refreshStories(saved);
  refreshStories(saved);
  assert.deepEqual(saved[0], { id: "vesper", story: zone("vesper").story, side: "Personal notes" });
  assert.match(saved[0].story, /evil Temple/);
  assert.deepEqual(saved[1], { id: "longstrand", story: "My harbour", side: zone("longstrand").side });
  assert.deepEqual(saved[2], { id: "vesper", story: zone("vesper").story, side: "" });
  assert.deepEqual(saved[3], { id: "stonegrave", story: zone("stonegrave").story, side: "My plateau notes" });
});
