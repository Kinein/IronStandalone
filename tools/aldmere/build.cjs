// Build an offline edition with the planner's resolved Draft 7 boundaries.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const {createHash} = require('node:crypto');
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
function build(repack=false) {
  const encode = s => zlib.gzipSync(s,{level:9}).toString('base64');
  const version = require('./package.json').dependencies.three;
  const three = file('node_modules/three/build/three.module.min.js');
  const output = file('../../world.html');
  // If rebuilding geography alone the previously pinned module is available offline.
  const cached = name => {
    const marker='/*'+name+'*/"';
    const page=fs.readFileSync(output,'utf8'),start=page.indexOf(marker);
    if(start<0)throw Error('Missing '+name+' payload. See tools/aldmere/README.md to rebuild.');
    return page.slice(start+marker.length,page.indexOf('"',start+marker.length));
  };
  const engine = fs.existsSync(three) ? encode(fs.readFileSync(three)) : cached('three@'+version);
  const west=repack?fs.readFileSync(file('../../local-specs/aldmere-game/Western-Route.bin')):
    zlib.gunzipSync(Buffer.from(cached('western@1'),'base64'));
  const info=JSON.parse(west.toString('utf8',4,4+west.readUInt32LE(0)));
  if(info.format!==1 || info.source!==createHash('sha256').update(fs.readFileSync(file('west/Western-Route.blend'))).digest('hex'))
    throw Error('Western survey changed. Run west/export.py and rebuild with --west.');
  if(info.fieldSource!==createHash('sha256').update(fs.readFileSync(file('west/Field-Kit.blend'))).digest('hex'))
    throw Error('Field kit changed. Run west/export.py and rebuild with --west.');
  for(const [key,asset] of [['source','west/Greenhollow.blend'],['brook','west/Hollowbrook.blend'],['bramble','west/Bramble.blend'],['garth','west/Garth.blend'],['walks','../fieldwalks/Field-Walks.blend']]){
    if(info.pasture?.[key]!==createHash('sha256').update(fs.readFileSync(file(asset))).digest('hex'))
      throw Error(asset+' changed. Run west/export.py and rebuild with --west.');
  }
  const jpeg=name=>fs.readFileSync(file('../fieldwalks/concepts/'+name+'.jpg')).toString('base64');
  const data = JSON.stringify({map:survey(),kit:JSON.parse(read('kit.json'))},
    (key,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
  const parts = {'THREE': '/*three@'+version+'*/"'+engine+'"', LICENSE:read('THREE-LICENSE.txt'),
    WEST:'/*western@1*/"'+encode(west)+'"',GROUND:jpeg('causeway'),CLOUDS:jpeg('clouds-study'),
    LEAVES:fs.readFileSync(file('../fieldwalks/concepts/leafwork.png')).toString('base64'),
    ROAD:read('west/path.js'),WESTERN:read('west/terrain.js'),WALK:read('west/walk.js'),ROADSIDE:read('west/roadside.js'),
    FIELD_LAYOUT:read('west/field-layout.js'),FIELD_SITES:read('west/field-sites.js'),PLACEMENT:read('west/placement.js'),
    PASTURE:read('west/pathsheet.js')+'\n'+read('west/hollowbank.js')+'\n'+read('west/waterway.js')+'\n'+read('west/lanes.js')+'\n'+read('west/uplands.js')+'\n'+read('west/byways.js')+'\n'+read('west/valley.js')+'\n'+read('west/greenhollow.js'), MEADOW:read('west/meadow.js'),FOLIAGE:['foliage','arbor','sapwood','grove'].map(id=>read('west/'+id+'.js')).join('\n'),SCENERY:read('west/stream.js')+'\n'+read('west/scenery.js'),
    PAINT:read('west/pasture-paint.js')+'\n'+read('west/paint.js'),BELOW:read('west/underground.js'),TRAVELLER:read('west/traveller.js'),
    DATA: encode(data), LAND:read('land.js'), PLACES:read('places.js'), VIEW:read('view.js')};
  const page=read('shell.html').replace(/@@(\w+)@@/g, (_,k)=>{
    if(!(k in parts))throw Error('Missing '+k);
    return parts[k];
  });
  require('./write-page.cjs')(output,page);
  console.log('world.html',Buffer.byteLength(page),'bytes');
}
if (require.main===module) build(process.argv.includes('--west'));
module.exports = survey;
