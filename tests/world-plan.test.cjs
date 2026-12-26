const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const page = readFileSync(join(__dirname, "../poi-constructor.html"), "utf8");
const json = page.split('<script id="geography" type="application/json">')[1].split("</script>")[0];
const base = JSON.parse(json);
// Use the same surveys and label anchors as the canvas, without mounting the UI.
const source = page.slice(page.indexOf("function worldSurvey("), page.indexOf("  const badges=[];"));
const { current, first, plan, third, fourth, fifth, sixth, seventh, arrivals, span, label,
  forestLabels, voiceQuests, silkRoute, caveQuests, caveRooms, spiderRooms, belowScenes, belowChoices, belowProgress, newRun, stops, townErrands, townProgress, townSites, townTasks, townScore, rescueScenes, townStep } = Function("base", "$",
  source.replace("(()=>{", "return (()=>{") +
  "return {current:sheet(0), first:sheet(1), plan:sheet(2), third:sheet(3), fourth:sheet(4), fifth:sheet(5), sixth:sheet(6), seventh:sheet(7)," +
  "forestLabels, voiceQuests, silkRoute, caveQuests, caveRooms, spiderRooms, belowScenes, belowChoices, belowProgress, newRun, stops, townErrands, townProgress, townSites, townTasks, townScore, rescueScenes, townStep, arrivals, span, label(z,on){draft=on;return position(z);}};})();"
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

test("all eight sheets keep the 38 regions, with every label inside its region", () => {
  for (const [version,map] of [current,first,plan,third,fourth,fifth,sixth,seventh].entries()) {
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

function checkRoadNetwork(map) {
  const { roads, bridges, rivers } = map.travel;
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
  for (const z of map.zones) {
    if (z.town) assert.ok(reachable.has([z.town.x,z.town.y].join()), z.name);
    for (const id of z.byRoad) assert.ok(map.byId[id].byRoad.has(z.id));
  }
  for (const road of roads) {
    for (const p of road.points) {
      const area = map.at(...p);
      assert.ok(area, road.name);
      assert.notEqual(area.id, "nightwood", road.name);
    }
  }
  assert.deepEqual(bridges.filter(b => b.river === "Blackrift").map(b => b.road), ["Grain road"]);
  assert.equal(bridges.filter(b => b.road === "Upper fords").length, 2);
  for (const b of bridges) {
    const near = ([x,y]) => Math.hypot(x-b.x,y-b.y) < 15;
    assert.ok(roads.find(r => r.name === b.road).points.some(near), b.road);
    assert.ok(rivers.find(r => r.name === b.river).points.some(near), b.river);
  }
}

test("the roads in Drafts 5 and 6 connect every settlement and bridge", () => {
  checkRoadNetwork(fifth);
  checkRoadNetwork(sixth);
  assert.deepEqual(fifth.byId.canopy.byRoad, new Set(["longstrand","quartz","blackwater","keys","obsidian"]));
  assert.deepEqual(sixth.byId.canopy.byRoad, new Set(["longstrand","quartz","blackwater","obsidian"]));
});

test("Draft 6 uses two rivers as borders and joins both delta outlets at one fork", () => {
  const { at, byId, travel } = sixth;
  const river = name => travel.rivers.find(r => r.name === name).points;
  for (const [name, west, east] of [["Greymist","amberleaf","greymist"],["Blackwater","mirefen","blackwater"]]) {
    const points = river(name);
    for (const [x,y] of points.slice(12,-18)) {
      assert.equal(at(x-45,y)?.id, west, name);
      assert.equal(at(x+45,y)?.id, east, name);
    }
  }
  assert.ok(byId.amberleaf.area > fifth.byId.amberleaf.area);
  assert.equal(byId.mirefen.area.toFixed(2), "4.07");
  assert.ok(river("Blackwater").every(p => at(...p)?.id !== "longstrand"));
  assert.equal(at(...river("Blackwater").at(-1))?.id, undefined);
  for (const name of ["Millbrook", "East delta"]) {
    assert.deepEqual(river(name)[0], river("Brightwater").at(-1));
    assert.equal(at(...river(name).at(-1))?.id, undefined);
  }
});

test("Winterlock, the highland crossings and the coastal route stay distinct in Draft 6", () => {
  const { byId, travel, at } = sixth;
  const route = name => travel.roads.find(r => r.name === name);
  assert.equal(fifth.byId.stonegrave.name, "Stonegrave");
  assert.equal(byId[sixth.arrivals[2]].name, "Winterlock");
  assert.equal(byId.stonegrave.town.tier, "prison");
  for (const id of ["stonegrave","wreckers","giantsteps","amberleaf","frostpeak"]) {
    const { x,y } = byId[id].town;
    assert.equal(at(x,y)?.id, id);
    assert.ok(y < fifth.byId[id].town.y);
  }
  assert.ok(byId.giantsteps.town.x < fifth.byId.giantsteps.town.x);
  assert.deepEqual(route("Prison road").through, ["stonegrave","pinehollow"]);
  assert.ok(!route("Prison road").minor);
  assert.deepEqual(route("Headland track").through, ["wreckers","giantsteps"]);
  assert.ok(route("Headland track").minor);
  assert.deepEqual(route("Steam track").through, ["sulphur","cinder"]);
  assert.ok(route("Steam track").minor);
  assert.ok(!travel.roads.some(r => !r.minor && r.through.includes("cinder")));
  assert.ok(!travel.roads.some(r => r.through.includes("keys") && r.through.includes("canopy")));
  const beach = route("Coast road").points.filter(p => at(...p).id === "keys");
  assert.ok(beach.length > 30);
  for (const [x,y] of beach) assert.equal(at(x,y+420)?.id, undefined);
});

test("the expedition starts on a short northern spur outside Brackenford, with Draft 6 intact", () => {
  assert.deepEqual(seventh.cells, sixth.cells);
  assert.deepEqual(seventh.arrivals, sixth.arrivals);
  assert.equal(sixth.sites, undefined);
  const { sites, byId, at, travel } = seventh;
  const { town } = byId.greenhollow;
  assert.deepEqual(sites.town.at, [town.x,town.y]);
  assert.ok(sites.wagon.at[1] < town.y);
  const track = travel.roads.find(r => r.name === "Wagon track");
  assert.ok(track.minor);
  assert.deepEqual(track.through, ["greenhollow"]);
  assert.deepEqual(track.points[0], sites.wagon.at);
  assert.deepEqual(track.points.at(-1), sites.town.at);
  const metres = track.points.slice(1).reduce((sum, [x,y], i) =>
    sum + Math.hypot(x-track.points[i][0], y-track.points[i][1]), 0);
  assert.ok(metres > span.small && metres < 800);
  assert.deepEqual(travel.roads.filter(r => r !== track), sixth.travel.roads);
  for (const [id,p] of Object.entries(forestLabels)) assert.equal(at(...p)?.id, id);
  checkRoadNetwork(seventh);
});

test("the scouts near the wagon lead to Three Heads at the main camp", () => {
  const { sites, at } = seventh;
  const { wagon, scouts, raiders } = sites;
  const distance = (a,b) => Math.hypot(a.at[0]-b.at[0], a.at[1]-b.at[1]);
  assert.equal(at(...scouts.at).id, "greenhollow");
  assert.equal(at(...raiders.at).id, "greenhollow");
  assert.ok(distance(wagon, scouts) > 0 && distance(wagon, scouts) < 500);
  assert.ok(distance(wagon, scouts) < distance(wagon, raiders));
  assert.ok(distance(scouts, raiders) > 400);
  const raids = voiceQuests.filter(q => ["scouts","raiders"].includes(q.site));
  assert.deepEqual(raids.map(q => [q.site, q.title]), [["scouts","Our colours"],["raiders","Three heads"]]);
  assert.match(raids[0].text, /pennant.*orders.*wagon/);
  assert.match(raids[1].text, /main bandit camp.*heads/);
  assert.match(raids[1].clue, /letter/);
});

test("the letter, liberation and nonlethal rescue lead through Silkwood to Deepwood", () => {
  const { sites, at } = seventh;
  assert.deepEqual(new Set(voiceQuests.map(q => q.site)), new Set(Object.keys(sites)));
  const regions = voiceQuests.map(q => at(...sites[q.site].at).id);
  assert.deepEqual(regions.filter((id,i) => id !== regions[i-1]), ["greenhollow","silk","whisperwood"]);
  assert.deepEqual(voiceQuests.filter(q => q.preview).map(q => q.preview), ["town","repairs","rescue"]);
  assert.equal(new Set(townErrands.map(q => q.name)).size, 7);
  assert.match(voiceQuests.at(-1).giver, /Root Room/);
});

test("Will’s thread follows the survey through Silkwood to the first Deepwood quest", () => {
  const keys = silkRoute.map(q => q.site);
  assert.deepEqual(keys, ["dyers","silk","spiders","moths","lodge"]);
  const start = voiceQuests.indexOf(silkRoute[0]);
  assert.equal(voiceQuests[start-1].title, "A thread on his cuff");
  assert.deepEqual(voiceQuests.slice(start,start+silkRoute.length), silkRoute);
  assert.equal(voiceQuests[start+silkRoute.length].site, "oak");
  const {sites,at} = seventh;
  assert.deepEqual(keys.map(key => at(...sites[key].at).id), ["silk","silk","silk","silk","whisperwood"]);
  for (const [i,q] of silkRoute.entries()) {
    assert.ok(q.beats.length >= (q.site==="spiders"?2:3));
    for(const beat of q.beats)assert.ok(beat.length===3 && beat.every(t=>t.length));
    for(const [x,y] of [q.at,q.tag])assert.ok(x>0 && y>0 && x<1100 && y<840);
    if(i===0)continue;
    const prev=silkRoute[i-1];
    for(const axis of [0,1]){
      assert.equal(Math.sign(q.at[axis]-prev.at[axis]), Math.sign(sites[q.site].at[axis]-sites[prev.site].at[axis]));
    }
  }
});

test("players hear the lure, see the repair and identify the lodge before going north", () => {
  const [frame,birches,spiders,glade,lodge]=silkRoute;
  assert.match(frame.giver,/Runa/);
  assert.match(frame.beats[1][1],/Tom.*Will/);
  assert.match(frame.beats[2][0],/voice cuts off/i);
  assert.match(birches.giver,/Kit/);
  assert.match(birches.clue,/Mirefen.*moths fly uphill.*stitches/);
  assert.match(spiders.text,/Mila, Tern and Olin.*Pale Widow/);
  assert.match(spiders.clue,/Mila.*Moth Glade/);
  assert.match(glade.beats[1][0],/hag.*Will.*strand/);
  assert.match(glade.beats[2][0],/hem.*two green cedars/);
  assert.match(glade.beats[3][0],/Orren.*Greenward Lodge.*Deepwood/);
  assert.match(lodge.beats[0][0],/cedars.*match the hem/);
  assert.match(lodge.clue,/Oakheart/);
});

test("two optional jobs share Hollowbank, with different entrances, choices and returns", () => {
  const {sites,at}=seventh;
  assert.deepEqual(voiceQuests.filter(q=>q.side),caveQuests);
  assert.deepEqual(caveQuests.map(q=>q.site),["dry","spring"]);
  assert.match(caveQuests[0].giver,/Provisioner.*Wagon/);
  assert.match(caveQuests[1].giver,/Nell.*Woodcutter/);
  for (const q of caveQuests) assert.equal(at(...sites[q.site].at).id,"greenhollow");
  assert.ok(sites.dry.at[1]>sites.boars.at[1] && sites.spring.at[0]>sites.den.at[0]);
  for (const branch of ["fight","divert"]) {
    const run=["guards",branch,"carry","delivered"].reduce(belowProgress,newRun("dry"));
    assert.equal(run.stage,"delivered");
  }
  for(const sequence of [["jam","wash","brace","lift","escort","reunited"],["jam","brace","lift","escort","reunited"]]){
    assert.equal(sequence.reduce(belowProgress,newRun("spring")).stage,"reunited");
  }
  assert.equal(belowProgress(newRun("dry"),"reunited").stage,"dry");
});

test("every underground scene points to a room and valid actions", () => {
  const rooms=[...caveRooms,...spiderRooms];
  assert.equal(new Set(rooms.map(r=>r.key)).size,rooms.length);
  for(const room of rooms){
    for(const [x,y] of [room.at,room.label]) assert.ok(x>0 && x<1100 && y>0 && y<840);
  }
  for(const [stage,[key]] of Object.entries(belowScenes)){
    assert.ok(rooms.some(r=>r.key===key),stage);
    for(const [label,target] of belowChoices(newRun(stage))){
      assert.ok(label && (target==="free"||belowScenes[target]),target);
    }
  }
});

test("all six rescue orders unlock the Pale Widow and a failed charge keeps everyone safe", () => {
  const jobs=["loft","brood","pit"];
  for(const first of jobs)for(const second of jobs.filter(k=>k!==first)){
    const order=[first,second,jobs.find(k=>k!==first && k!==second)];
    let run=(first==="loft"?["lure","choose"]:["choose"]).reduce(belowProgress,newRun("spiders"));
    for (const key of order){
      assert.equal(run.stage,"choose");
      assert.equal(belowProgress(run,"won"),run);
      assert.equal(belowProgress(run,"widow"),run);
      assert.equal(belowChoices(run).length,3-run.saved.length);
      const seq=key==="pit"?["pit","winch"]:key==="brood"?["brood","clear"]:first==="loft"?["loft","guard"]:["loft"];
      run=[...seq,"free"].reduce(belowProgress,run);
      assert.equal(belowProgress(run,key),run);
    }
    assert.equal(run.stage,"widow");
    assert.equal(belowProgress(run,"won"),run);
    run=["snared","widow","charge","snared","widow","charge","ground","won"].reduce(belowProgress,run);
    assert.deepEqual(run,{stage:"won",saved:order});
    assert.deepEqual(belowChoices(run),[]);
  }
});

test("four cottages mix encounters inside the houses and out in their yards", () => {
  const houses = townSites.filter(p => p.tasks);
  assert.deepEqual(houses.map(p => p.id), ["home","wood","farm","press"]);
  assert.equal(new Set(townTasks.map(t => t.id)).size, townTasks.length);
  for (const {at,label,yard,tasks} of houses) {
    for (const [x,y] of [at,label,...yard]) assert.ok(x > 0 && x < 1100 && y > 0 && y < 840);
    assert.ok(new Set(tasks.map(t => t.kind)).size >= 2);
    assert.ok(new Set(tasks.map(t => t.where)).size >= 2);
  }
  for (const kind of ["rescue","fight","spoil"]) {
    assert.ok(houses.filter(h => h.tasks.some(t => t.kind === kind)).length >= 2, kind);
  }
  assert.equal(townSites.filter(p => !p.tasks).length, 2);
});

test("each task contributes once and different combinations open the same well fight", () => {
  const done = ["sawyer","guards","arrows"].reduce(townProgress,new Set());
  assert.equal(townScore(done),45);
  for (const action of ["sawyer","unknown","chief","family"]) {
    assert.deepEqual(townProgress(done,action),done);
  }
  for (const jobs of [["sacks","farmer","picker"],["lookout","picker","kegs","guard"]]) {
    const ready = jobs.reduce(townProgress,done);
    assert.equal(townScore(ready),100);
    assert.equal(townStep(ready),"well");
    assert.deepEqual(townProgress(ready,"family"),ready);
    const key = townProgress(ready,"chief");
    assert.equal(townStep(key),"press");
    const free = townProgress(key,"family");
    assert.equal(townStep(free),"home");
    assert.deepEqual(townProgress(free,"reset"),new Set());
  }
});

test("each of the seven optional errands has a mapped pickup, destination and hand-in", () => {
  const starts = new Set();
  for (const {id, giver, role, steps, via, region} of townErrands) {
    assert.ok(giver && role && steps.length >= 3, id);
    const start = steps[0][0];
    starts.add(start);
    for (const [i, [key, instruction]] of steps.entries()) {
      const stop = stops[key];
      assert.ok(stop.name && instruction, id);
      for (const [x,y] of [stop.at, stop.label, ...(via[i] || [])]) {
        assert.ok(x > 0 && x < 1100 && y > 0 && y < 840, id);
      }
      if (i < steps.length - 1 && !via[i]) assert.equal(steps[i+1][0], start);
    }
    if (region) {
      assert.equal(steps.at(-1)[0], "road");
      assert.ok(seventh.sites[region].at[0] < seventh.sites.town.at[0]);
    }
  }
  assert.equal(starts.size, 7);
  assert.deepEqual(townErrands.filter(q => q.region).map(q => q.region), ["wagon"]);
  assert.match(townErrands.find(q => q.id === "badges").text, /Will.*Tom/);
});

test("one alarm drill starts and finishes by the mayor, independent of Tom’s main quest", () => {
  const alarm = townErrands.filter(q => q.steps.some(([key]) => key === "bell"));
  assert.equal(alarm.length, 1);
  assert.equal(alarm[0].giver, "Mayor Anwen");
  assert.deepEqual(alarm[0].steps.map(([key]) => key), ["mayor", "bell", "mayor"]);
  assert.match(alarm[0].steps[1][1], /once.*west track.*orchard road/);
  assert.ok(Math.hypot(stops.mayor.at[0] - stops.well.at[0], stops.mayor.at[1] - stops.well.at[1]) < 80);
  assert.deepEqual(stops.bell.at, townSites.find(s => s.id === "gate").at);
  assert.doesNotMatch(JSON.stringify([voiceQuests,rescueScenes]), /bell|chime/i);
  assert.match(rescueScenes.call[0],/Will dead.*Will’s voice/);
  assert.equal(rescueScenes.call[1][1],"answer");
  assert.match(rescueScenes.answer[0],/coming.*boots/);
  assert.equal(rescueScenes.answer[1][1],"pursuit");
  assert.equal(rescueScenes.pursuit[2][1],"failed");
  assert.equal(rescueScenes.stagger[1][1],"saved");
  assert.equal(rescueScenes.saved[1][1],"trail");
  assert.match(rescueScenes.trail[0], /footprints.*fence.*silk/);
  assert.equal(rescueScenes.trail[1][1],"home");
  assert.match(rescueScenes.home[0], /Anwen.*Silkwood/);
});

test("new story defaults update stock paragraphs individually and preserve private edits", () => {
  const script = page.split("<script>")[1].split("</script>")[0];
  const { firstDraft, previousStories, refreshStories, vesperDraftThree, previousPlanText, fifthPlanText, sixthPlanText, seventhPlanText, beforeHamlet, beforeErrands, beforeSilkRoute, beforeCaves } = Function("document",
    script.slice(script.indexOf('"use strict"'), script.indexOf('const key="aldmere.constructor')) +
    "return {firstDraft,previousStories,refreshStories,vesperDraftThree,previousPlanText,fifthPlanText,sixthPlanText,seventhPlanText,beforeHamlet,beforeErrands,beforeSilkRoute,beforeCaves};"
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
  assert.match(zone("stonegrave").story, /escaped from Winterlock/);
  assert.doesNotMatch(zone("stonegrave").story + zone("stonegrave").side, /barrow|grave|tomb/i);
  assert.match(zone("greenhollow").story, /expedition.*hags/);
  assert.match(zone("greenhollow").story, /wagon.*translator.*Silkwood/);
  const campNotes = { id: "greenhollow", story: "My opening", ...seventhPlanText.greenhollow };
  refreshStories([campNotes]);
  assert.equal(campNotes.story, "My opening");
  assert.match(campNotes.side, /scout camp.*main bandit camp/);
  assert.match(zone("silk").story, /burial silk.*two green cedars.*Deepwood/);
  assert.match(zone("silk").story,/spider den.*Pale Widow/);
  assert.match(zone("greenhollow").side,/Hollowbank Caves/);
  const oldCaves=[{id:"greenhollow",...beforeCaves.greenhollow,story:"Private"},{id:"silk",...beforeCaves.silk,side:"Private"}];
  refreshStories(oldCaves);
  assert.equal(oldCaves[0].side,zone("greenhollow").side);
  assert.equal(oldCaves[0].story,"Private");
  assert.equal(oldCaves[1].story,zone("silk").story);
  assert.equal(oldCaves[1].side,"Private");
  const oldSilk=[{id:"silk",...beforeSilkRoute.silk}, {id:"silk",story:"Custom",side:beforeSilkRoute.silk.side},
    {id:"whisperwood",...beforeSilkRoute.whisperwood,side:"Private"}];
  refreshStories(oldSilk);
  assert.equal(oldSilk[0].story, zone("silk").story);
  assert.equal(oldSilk[0].side, zone("silk").side);
  assert.equal(oldSilk[1].story, "Custom");
  assert.equal(oldSilk[1].side, zone("silk").side);
  assert.equal(oldSilk[2].story, zone("whisperwood").story);
  assert.equal(oldSilk[2].side, "Private");
  assert.match(zone("whisperwood").story, /Root Room/);
  assert.doesNotMatch(zone("greenhollow").story + zone("whisperwood").story,/bell/i);
  assert.match(zone("greenhollow").side, /drill.*town bell once/);
  const oldErrands = [{id:"greenhollow",...beforeErrands.greenhollow}, {id:"greenhollow",...beforeErrands.greenhollow,side:"My errand"}];
  refreshStories(oldErrands);
  assert.equal(oldErrands[0].side, zone("greenhollow").side);
  assert.equal(oldErrands[0].story, zone("greenhollow").story);
  assert.equal(oldErrands[1].side, "My errand");
  const oldTown = [{id:"greenhollow", ...beforeHamlet.greenhollow}, {id:"whisperwood", ...beforeHamlet.whisperwood, side:"Private"}];
  refreshStories(oldTown);
  assert.equal(oldTown[0].story, zone("greenhollow").story);
  assert.equal(oldTown[0].side, zone("greenhollow").side);
  assert.equal(oldTown[1].story, zone("whisperwood").story);
  assert.equal(oldTown[1].side, "Private");
  for (const [id, stock] of Object.entries(sixthPlanText)) {
    const edits = [{ id, ...stock, side: "" }, { id, ...stock, story: "Personal notes" }];
    refreshStories(edits);
    assert.deepEqual(edits, [{ id, story: zone(id).story, side: "" }, { id, story: "Personal notes", side: zone(id).side }]);
  }
  assert.match(zone("saltwind").story, /wreck.*Pearl Keys/);
  assert.doesNotMatch(zone("canopy").side, /palm trail/);
  assert.match(zone("frostpeak").story, /Copper Sound/);
  assert.match(zone("greymist").story, /waterfall/);
  const saved = [
    { id: "vesper", story: vesperDraftThree, side: "Personal notes" },
    { id: "longstrand", ...previousStories.get("longstrand"), story: "My harbour" },
    { id: "vesper", ...previousStories.get("vesper"), side: "" },
    { id: "stonegrave", ...previousPlanText.stonegrave, side: "My plateau notes" },
    { id: "stonegrave", ...fifthPlanText.stonegrave, story: "My escape" }
  ];
  refreshStories(saved);
  refreshStories(saved);
  assert.deepEqual(saved[0], { id: "vesper", story: zone("vesper").story, side: "Personal notes" });
  assert.match(saved[0].story, /evil Temple/);
  assert.deepEqual(saved[1], { id: "longstrand", story: "My harbour", side: zone("longstrand").side });
  assert.deepEqual(saved[2], { id: "vesper", story: zone("vesper").story, side: "" });
  assert.deepEqual(saved[3], { id: "stonegrave", story: zone("stonegrave").story, side: "My plateau notes" });
  assert.deepEqual(saved[4], { id: "stonegrave", story: "My escape", side: zone("stonegrave").side });
});
