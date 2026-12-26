// Build an offline edition with the planner's resolved Draft 7 boundaries.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const file = name => path.resolve(__dirname, name);
const read = name => fs.readFileSync(file(name), 'utf8');
function survey() {
  const page = read('../../poi-constructor.html');
  const base = JSON.parse(page.split('<script id="geography" type="application/json">')[1].split('</script>')[0]);
  const src = page.slice(page.indexOf('function worldSurvey('), page.indexOf('  const badges=[];'));
  const m = Function('base','$',src.replace('(()=>{','return (()=>{') + 'return sheet(7);})();')(base,()=>null);
  const zones = m.zones.map(({id,name,biome,color,center,town,shore,note}) =>
    ({id,name,biome,color,center,town,steep:shore.has('steep')&&!shore.has('gentle'),note}));
  return {zones, sites:m.sites, arrivals:m.arrivals, n:m.n, step:m.step, half:m.half,
    cells: Buffer.from(m.cells).toString('base64'), ...m.travel};
}
function build() {
  const encode = s => zlib.gzipSync(s,{level:9}).toString('base64');
  const version = require('./package.json').dependencies.three;
  const three = file('node_modules/three/build/three.module.min.js');
  const output = file('../../world.html');
  // If rebuilding geography alone the previously pinned module is available offline.
  const engine = fs.existsSync(three) ? encode(fs.readFileSync(three)) :
    fs.readFileSync(output,'utf8').split('/*three@'+version+'*/"')[1].split('"')[0];
  const data = JSON.stringify({map:survey(),kit:JSON.parse(read('kit.json'))},
    (key,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
  const parts = {'THREE': '/*three@'+version+'*/"'+engine+'"', LICENSE:read('THREE-LICENSE.txt'),
    DATA: encode(data), LAND:read('land.js'), PLACES:read('places.js'), VIEW:read('view.js')};
  const page=read('shell.html').replace(/@@(\w+)@@/g, (_,k)=>parts[k]);
  fs.writeFileSync(output,page);
  console.log('world.html',Buffer.byteLength(page),'bytes');
}
if (require.main===module) build();
module.exports = survey;
