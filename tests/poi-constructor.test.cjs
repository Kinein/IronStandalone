const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { execFileSync } = require("node:child_process");
const { join } = require("node:path");
const test = require("node:test");

const page = readFileSync(join(__dirname, "../poi-constructor.html"), "utf8");
const source = page.split("<script>")[1].split("</script>")[0];
const geography = page.split('<script id="geography" type="application/json">')[1].split("</script>")[0];

// Exercise the actual standalone project and export functions without a browser.
function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, start);
  return source.slice(a, b);
}
const { base, draft, signatures, valid, roadSVG } = Function("document",
  section('"use strict"', 'const key="aldmere.constructor') +
  "const regions=base.zones;" +
  section("function valid(", "let doc=firstDraft()") +
  section("function lineData(", "const cachedPaths") +
  section("function pathData(", "function routePath(") +
  section("function roadSVG(", "function download(") +
  "return {base,draft:firstDraft(),signatures,valid,roadSVG};"
)({getElementById: () => ({textContent: geography}), querySelectorAll: () => []});

test("the offline draft keeps every original named landmark and road", () => {
  assert.ok(valid(draft));
  assert.doesNotMatch(page, /<script[^>]+src=|<link[^>]+href=/i);
  for (const {name, zone, x, z} of base.points) {
    assert.ok(draft.points.some(p => p.name === name && p.zone === zone && p.x === x && p.z === z), name);
  }
  assert.deepEqual(draft.roads.filter(r => r.kind === "highway").map(r => r.points),
    base.roads.map(r => r.points));
  for (const kind of ["path", "road"]) assert.ok(draft.roads.some(r => r.kind === kind));
});

test("the offline ability editor shares the game's rules, defaults and symbols",()=>{
  execFileSync(process.execPath,[join(__dirname,"../tools/ability-trees.cjs"),"--check"]);
  const {defaultAbilities,abilityProblem,abilityReady,abilityPrice,talentSymbols}=Function(
    section("// BEGIN CLASS ABILITIES","// END CLASS ABILITIES")+
    "return {defaultAbilities,abilityProblem,abilityReady,abilityPrice,talentSymbols};"
  )();
  const project={format:"aldmere-abilities",version:1,trees:defaultAbilities};
  assert.equal(abilityProblem(JSON.parse(JSON.stringify(project))),"");
  for(const nodes of Object.values(defaultAbilities)){
    assert.ok(nodes.every(n=>talentSymbols[n.id]));
    const starts=nodes.filter(n=>n.start);
    const roads=starts.map(start=>{
      const learned=new Set([start.id]);
      for(let i=0;i<nodes.length;i++){
        for(const n of nodes)if(!n.start&&abilityReady(n,key=>learned.has(key)))learned.add(n.id);
      }
      return learned;
    });
    assert.equal(roads.length,2);
    assert.ok(roads.every(road=>road.size>1));
    for(const n of nodes)assert.equal(roads.filter(road=>road.has(n.id)).length,1,n.id);
  }
  const trail=defaultAbilities.ranger.find(n=>n.id==="trail");
  assert.equal(abilityPrice(trail,1),8);
  assert.equal(abilityPrice({...trail,price:0},1),0);
});

test("regions have two private story paragraphs and different attraction hierarchies", () => {
  assert.equal(draft.zones.length, 38);
  const paragraphs = new Set(), counts = new Set();
  for (const z of draft.zones) {
    for (const paragraph of [z.story, z.side]) {
      assert.ok(paragraph.length > 100 && !paragraph.includes("\n"), z.id);
      assert.ok(!paragraphs.has(paragraph), z.id);
      paragraphs.add(paragraph);
    }
    const sites = draft.points.filter(p => p.zone === z.id);
    assert.equal(new Set(sites.map(p => p.name)).size, sites.length, z.id);
    assert.ok(sites.some(p => p.parent), z.id);
    counts.add(sites.filter(p => p.role === "main").length);
  }
  assert.deepEqual(counts, new Set([0, 1, 2]));
  const mains = draft.points.filter(p => p.role === "main");
  assert.ok(mains.some(p => p.hidden));
  for (const icon of Object.keys(signatures)) assert.equal(mains.filter(p => p.icon === icon).length, 1, icon);
  const unique = mains.filter(p => mains.filter(q => q.icon === p.icon).length === 1);
  assert.ok(unique.length >= mains.length / 2);
});

test("every substantial destination has a separate stop within a direct 30 second run", () => {
  const stops = draft.points.filter(p => p.role !== "tiny");
  for (const p of stops) {
    assert.ok(stops.some(q => {
      const metres = Math.hypot(p.x - q.x, p.z - q.z);
      return metres > 12 && metres <= 30 * base.speed;
    }), p.name);
  }
});

test("project and world SVG preserve freehand paths and keep story text private", () => {
  const copy = structuredClone(draft);
  copy.zones[0].story = "Only in the workshop";
  copy.roads.push({
    id:"user1", name:"Cider & <bells>", kind:"pencil", width:8.25, color:"#aa6677",
    points:[[-4111, -3355], [-4103.5, -3321], [-4079, -3190]]
  });
  const imported = JSON.parse(JSON.stringify(copy));
  assert.ok(valid(imported));
  const svg = roadSVG(imported);
  assert.match(svg, /viewBox="-6500 -6500 13000 13000"/);
  assert.match(svg, /<g id="pencil"><path stroke="#aa6677" stroke-width="8.25" d="M-4111 -3355Q-4103.5 -3321 .*L-4079 -3190"/);
  assert.match(svg, /Cider &amp; &lt;bells&gt;/);
  assert.doesNotMatch(svg, /Only in the workshop/);
  assert.equal(svg.match(/<path /g).length, copy.roads.length);
});

test("invalid edits and unsafe imports are rejected before replacing the draft", () => {
  for (const mutate of [
    d => d.points[0].icon = "no-icon",
    d => d.points[0].id = d.points[1].id,
    d => d.points[0].x = -7000,
    d => { d.points[0].parent = d.points[1].id; d.points[1].parent = d.points[0].id; },
    d => d.roads[0].color = '#ffffff" onload="bad',
    d => d.roads[0].points = [[1,2]],
    d => d.roads[0].width = -1,
    d => d.zones.pop()
  ]) {
    const copy = structuredClone(draft);
    mutate(copy);
    assert.equal(valid(copy), false);
  }
});
