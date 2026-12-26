const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const {gunzipSync}=require('node:zlib');
const survey=require('../tools/aldmere/build.cjs');
const kit=require('../tools/aldmere/kit.json');
const makePlaces=require('../tools/aldmere/places.js');
const makeLand=require('../tools/aldmere/land.js');
const map=survey(),{pieces,anchors,trails}=makePlaces(map);
const page=fs.readFileSync(join(__dirname,'../world.html'),'utf8');

test('offline world carries this exact Draft 7 and Blender kit',()=>{
  const payload=page.match(/JSON\.parse\(await decode\("([A-Za-z0-9+/=]+)"\)\)/);
  assert.ok(payload);
  const baked=JSON.parse(gunzipSync(Buffer.from(payload[1],'base64')));
  assert.deepEqual(baked.kit,JSON.parse(JSON.stringify(kit)));
  assert.deepEqual(baked.map,JSON.parse(JSON.stringify(survey(),(key,v)=>
    typeof v==='number'?Math.round(v*1000)/1000:v)));
  for(const file of ['land.js','places.js','view.js']){
    assert.ok(page.includes(fs.readFileSync(join(__dirname,'../tools/aldmere',file),'utf8')),file);
  }
  assert.equal(map.zones.length,38);
  assert.deepEqual(map.arrivals,['saltwind','greenhollow','stonegrave']);
  assert.equal(new Set(anchors.map(g=>g.id)).size,anchors.length);
  for(const name of ['Web','Trestle','Wreck','BrokenGate','Sluice','Pier','Bell'])assert.ok(kit[name]);
  for(const [name,{p,c,f}] of Object.entries(kit)){
    assert.equal(p.length%3,0);
    assert.ok(p.every(Number.isFinite),name);
    assert.equal(f.length%4,0);
    assert.ok(f.every((index,i)=>index>=0&&index<(i%4===3?c.length:p.length/3)),name);
  }
});

const land=makeLand(map,anchors,trails);
makePlaces.addWaysides(map,land,anchors,pieces);

test('all regions have an on-site arrival and the original compact village is intact',()=>{
  const at=id=>anchors.find(g=>g.id===id);
  for(const z of map.zones){
    const g=at(z.id);
    assert.equal(land.zone(g.x,g.z)?.id,z.id);
    assert.ok(g.parts.length>0,z.name);
    if(z.town)assert.deepEqual([g.x,g.z],[z.town.x,z.town.y]);
  }
  const town=at('greenhollow').parts;
  assert.equal(town.filter(p=>['Cottage','Lodge','Manor'].includes(p.mesh)).length,4);
  assert.equal(town.filter(p=>p.mesh==='Bell').length,1);
  for(const id of ['dry','spring','spiders','wagon']){
    assert.deepEqual([at(id).x,at(id).z],map.sites[id].at);
  }
  assert.ok(at('spiders').parts.some(p=>p.mesh==='Web'));
  assert.ok(!at('dry').parts.some(p=>p.mesh==='Web'));
  for(const p of pieces){
    assert.ok(kit[p.mesh],p.mesh);
    if(!p.level)assert.ok(land.ground(p.x,p.z)>=land.sea(p.x,p.z)-.1,p.group+' '+p.mesh);
  }
});

test('bridge decks clear the banks and tie into both approaches',()=>{
  assert.equal(map.bridges.length,10);
  for(const b of map.bridges){
    assert.ok(b.deck>land.sea(b.x,b.y));
    for(let i=0;i<=100;i++){
      const d=(i/100-.5)*b.length,x=b.x+d*Math.cos(b.angle),z=b.y+d*Math.sin(b.angle);
      const delta=land.deck(x,z)-land.ground(x,z);
      assert.ok(delta>=-.02,b.road+' '+delta);
      if(!i||i===100)assert.ok(delta<.4,b.road+' abutment');
    }
  }
});

test('no submerged stretches or abrupt steps along road and quay centrelines',()=>{
  assert.equal(map.roads.length,31);
  for(const r of [...map.roads,...trails]){
    let prev;
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[u,v]=r.points[i],steps=Math.ceil(Math.hypot(u-x,v-z));
      for(let j=0;j<steps;j++){
        const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps,h=land.deck(a,b)??land.ground(a,b);
        assert.ok(h>=land.sea(a,b)-.1,r.name+' water');
        if(prev!=null)assert.ok(Math.abs(h-prev)<1.16,r.name+' grade at '+a+', '+b);
        prev=h;
      }
    }
  }
});

test('the highest ridges are in Frostpeak and Winterlock stays on a plateau',()=>{
  const maxima={};
  for(let x=-6350;x<6350;x+=20)for(let z=-6350;z<6350;z+=20){
    const id=land.zone(x,z)?.id;
    if(id)maxima[id]=Math.max(maxima[id]||0,land.ground(x,z));
  }
  assert.equal(maxima.frostpeak,Math.max(...Object.values(maxima)));
  assert.ok(maxima.stonegrave<maxima.frostpeak*.65);
  assert.ok(land.ground(5100,-4840)>400);
});
