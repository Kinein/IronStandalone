const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const {gunzipSync}=require('node:zlib');
const makeLand=require('../tools/aldmere/land.js');
const makePlaces=require('../tools/aldmere/places.js');
const makeWest=require('../tools/aldmere/west/terrain.js');
const westernPath=require('../tools/aldmere/west/path.js');
const westernRoadside=require('../tools/aldmere/west/roadside.js');
const walkGuide=require('../tools/aldmere/west/walk.js');
const westernUnderground=require('../tools/aldmere/west/underground.js');

const file=path=>join(__dirname,'..',path);
const page=readFileSync(file('world.html'),'utf8');
// Run against the actual packed survey (including its coordinate rounding).
const unpack=data=>gunzipSync(Buffer.from(data,'base64'));
const {map}=JSON.parse(unpack(page.match(/JSON\.parse\(await decode\("([^"]+)"\)\)/)[1]));
const packed=unpack(page.split('/*western@1*/"')[1].split('"',1)[0]);
const offset=4+packed.readUInt32LE(0);
const meta=JSON.parse(packed.toString('utf8',4,offset));
const {anchors,pieces,trails}=makePlaces(map);
const land=makeLand(map,anchors,trails);
makePlaces.addWaysides(map,land,anchors,pieces);
const oldCount=pieces.length;
const west=makeWest(map,land,anchors,pieces,meta);
const path=westernPath(map,west);
const roadside=westernRoadside(map,land,west,path,makeLand.hash);
const bodies=west.collider(west.placed.concat(roadside.plants));
const ground=(x,z)=>land.deck(x,z)??bodies.floor(x,z,land.ground(x,z));

test('the game opens the same self-contained western walk from the hall and map',()=>{
  const game=readFileSync(file('index.html'),'utf8');
  for(const launch of ['walkFromHall','walkFromMap']){
    assert.ok(game.includes('id="'+launch+'" href="world.html#wagon"'));
  }
  assert.match(game,/if\(this\.westernWalk\?\.open\)return/);
  assert.match(game,/event\.source!==frame\.contentWindow/);
  assert.ok(!page.includes('@@'));
  for(const name of ['paint','terrain','path','walk','roadside','meadow','foliage','traveller','scenery','underground']){
    assert.ok(page.includes(readFileSync(file('tools/aldmere/west/'+name+'.js'),'utf8')),name);
  }
  assert.equal(meta.format,1);
  assert.equal(meta.source,createHash('sha256').update(readFileSync(file('tools/aldmere/west/Western-Route.blend'))).digest('hex'));
  assert.equal(new Set(meta.models).size,84);
  assert.equal(west.sites.size,16);
  assert.deepEqual([...west.interiors.keys()].sort(),['gorge','roots','webs']);
  assert.deepEqual(packed.subarray(offset+meta.brush[0],offset+meta.brush[0]+2),Buffer.from([255,216]));
  assert.ok(offset+meta.brush[0]+meta.brush[1]<=packed.length);
  const used=new Set(west.placed.concat(...west.interiors.values()).map(p=>p.mesh));
  for(const id of meta.models){
    assert.ok(used.has(id),id);
    assert.doesNotMatch(id,/\b(avatar|npc|hero|monster|villager|bandit|spider|wolf|boar|hag|captive)\b/i);
  }
  for(const [name,m] of Object.entries(meta.meshes)){
    assert.ok(m.n>0&&m.n<65536&&m.t>0&&m.width.every(d=>d>0),name);
    for(const [start,bytes] of [[m.p,6*m.n],[m.f,6*m.t],[m.c,m.t*(m.uniform?3:9)],[m.uv,m.t*12],[m.mat,m.t]]){
      if(start==null)continue;
      assert.equal((offset+start)%4,0,name);
      assert.ok(start>=0&&offset+start+bytes<=packed.length,name);
    }
    const faces=new Uint16Array(packed.buffer,packed.byteOffset+offset+m.f,3*m.t);
    assert.ok(faces.every(index=>index<m.n),name);
  }
  for(const id of west.canopies.keys()){
    assert.ok(meta.meshes[id].t>meta.meshes['~'+id].t);
    assert.ok(meta.meshes['~'+id].t>meta.meshes['^'+id].t);
  }
  for(const [name,[,,unit,w,h,data]] of Object.entries(meta.masks)){
    assert.equal(unit,.08);
    assert.equal(Buffer.from(data,'base64').length,Math.ceil(w*h/8),name);
  }
});

test('only the three story regions replace the old scenery, preserving save indices',()=>{
  assert.ok(pieces.slice(0,oldCount).some(p=>!p.retired));
  for(const p of pieces.slice(0,oldCount)){
    assert.equal(!!p.retired,west.inWest(p.x,p.z)||west.sites.has(p.group));
  }
  assert.equal(pieces[oldCount],west.placed[0]);
  const regions=new Set();
  for(const id of west.sites.keys()){
    const {x,z}=west.spawn(id);
    assert.ok(!bodies.blocked(x,z),id);
    assert.ok(ground(x,z)>land.sea(x,z),id);
    regions.add(land.zone(x,z).id);
  }
  assert.deepEqual([...regions].sort(),['greenhollow','silk','whisperwood']);
  const town=west.sites.get('greenhollow').items;
  assert.equal(town.filter(p=>p.mesh==='Watch bell').length,1);
  assert.equal(town.filter(p=>p.mesh==='Well').length,1);
  assert.equal(town.filter(p=>['Translator','Open house'].includes(p.mesh)).length,4);
  for(const p of west.placed.filter(p=>['Translator','Open house','Dye house','Lodge'].includes(p.mesh))){
    const a=p.yaw*Math.PI/180;
    // Approach each threshold on its own rotated axis, including the porch.
    for(let d=4.79;d>1.1;d-=.052){
      const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
      assert.ok(!bodies.blocked(x,z),p.mesh+' at '+d);
      if(d<2)assert.ok(ground(x,z)>p.y,p.mesh);
    }
  }
});

test('a three-second sprint reaches another tree in most directions across open country',()=>{
  // Test from each tree, looking ahead in eight directions. Count a tree
  // within 30 degrees, excluding nearby companions from the same clump.
  const reach=4.7*3*3,cosine=Math.cos(Math.PI/6);
  const trees=west.placed.concat(roadside.plants).filter(p=>west.canopies.has(p.mesh));
  const bins=new Map(),key=(x,z)=>Math.floor(x/reach)+4096*Math.floor(z/reach);
  for(const p of trees){
    const k=key(p.x,p.z);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(p);
  }
  for(const id of ['greenhollow','whisperwood']){
    function open(x,z){
      const k=land.index(x,z);
      return land.zone(x,z)?.id===id&&land.coast[k]>=42&&land.bank[k]>=13&&roadside.clearing(x,z)>=25&&
        Math.hypot(land.ground(x+4,z)-land.ground(x-4,z),land.ground(x,z+4)-land.ground(x,z-4))<2.8;
    }
    let runs=0,within=0;
    for(const {x,z} of trees){
      if(!open(x,z))continue;
      const k=key(x,z),near=[];
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of bins.get(k+i+4096*j)||[]){
        const dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz);
        if(d>=6&&d<=reach)near.push({dx,dz,d});
      }
      for(let a=0;a<8;a++){
        const u=Math.cos(a*Math.PI/4),v=Math.sin(a*Math.PI/4);
        if(!open(x+u*reach,z+v*reach)||!open(x+u*reach*.5,z+v*reach*.5))continue;
        runs++;
        if(near.some(p=>p.dx*u+p.dz*v>=cosine*p.d))within++;
      }
    }
    assert.ok(runs>10000);
    assert.ok(within/runs>(id==='greenhollow'?.92:.98),id+' '+within+'/'+runs);
  }
});

test('the complete walk stays on connected dry ground with no jumps at any stop',()=>{
  assert.deepEqual(path.stops.map(s=>s.id),['wagon','greenhollow','bridge0','silk','birch','spiders','moths','whisperwood','oak','roots']);
  assert.ok(path.length>7800&&path.length<7900);
  const player=west.spawn('wagon');
  let travelled=0,crossed=false;
  const guide=walkGuide(path,player,(x,z)=>{
    const step=Math.hypot(x-player.x,z-player.z);
    assert.ok(step<=.136,'step '+step);
    const obstacle=bodies.blocked(x,z);
    assert.ok(!obstacle,obstacle?.mesh+' near '+x+', '+z);
    assert.ok(west.inWest(x,z));
    assert.ok(ground(x,z)>land.sea(x,z));
    assert.ok(Math.abs(ground(x,z)-ground(player.x,player.z))<1.16);
    if(land.deck(x,z)!=null)crossed=true;
    travelled+=step;
    return true;
  });
  for(const target of path.stops.slice(1).filter(s=>s.pause)){
    guide.start();
    assert.ok(guide.active,target.name);
    let frames=0;
    while(guide.active&&++frames<30000)guide.update([.016,.045,.09,.011][frames%4],frames%3!==0);
    assert.ok(!guide.active&&!guide.read().blocked,target.name);
    assert.ok(Math.hypot(target.x-player.x,target.z-player.z)<.001,target.name);
    assert.ok(Math.abs(path.project(player.x,player.z).at-target.at)<.01,target.name);
  }
  assert.ok(crossed);
  assert.ok(Math.abs(travelled-path.length)<1);
  assert.equal(guide.read().canFollow,false);
  const oak=west.sites.get('oak');
  assert.ok(Math.hypot(player.x-oak.x+2.87,player.z-oak.z-.443)<4.4);
});

test('stopping or encountering a moved prop returns control without skipping ahead',()=>{
  const player=west.spawn('wagon');
  const guide=walkGuide(path,player,()=>false);
  guide.start();
  for(let i=0;i<15;i++)guide.update(.08,true);
  assert.equal(guide.active,false);
  assert.equal(guide.read().blocked,true);
  const origin=west.spawn('wagon');
  assert.equal(player.x,origin.x);
  assert.equal(player.z,origin.z);
  guide.stop();
  assert.equal(guide.read().blocked,false);
  Object.assign(player,west.spawn('dry'));
  guide.start();
  assert.ok(!guide.active&&guide.read().away);
});

test('after exploring each furnished building, Follow exits through the door to rejoin the road',()=>{
  const homes=west.placed.filter(p=>['Translator','Open house','Dye house','Lodge'].includes(p.mesh));
  assert.equal(homes.length,6);
  for(const house of homes){
    const a=house.yaw*Math.PI/180;
    const player={x:house.x+1.2*Math.sin(a),z:house.z+1.2*Math.cos(a),yaw:0,pitch:0};
    const start=path.project(player.x,player.z);
    const goal=path.point(start.at);
    const guide=walkGuide(path,player,(x,z,px=player.x,pz=player.z)=>
      !bodies.blocked(x,z)&&Math.abs(ground(x,z)-ground(px,pz))<1.16);
    guide.start();
    assert.equal(guide.active,true,house.mesh);
    let nearest=Infinity;
    for(let n=0;n<500&&guide.active&&nearest>.19;n++){
      guide.update(.017,false);
      assert.ok(!bodies.blocked(player.x,player.z));
      nearest=Math.min(nearest,Math.hypot(player.x-goal.x,player.z-goal.z));
    }
    assert.ok(nearest<.2,house.mesh+' missed road by '+nearest);
  }
});

test('all narrow paths clear the placed trees, openings, fences and water',()=>{
  assert.ok(path.tracks.filter(t=>t.branch).length>=7);
  for(const {name,points} of path.tracks)for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    const steps=Math.ceil(Math.hypot(x-u,z-v)/.08);
    for(let j=0;j<=steps;j++){
      const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps;
      assert.ok(west.inWest(a,b)&&ground(a,b)>land.sea(a,b),name);
      assert.ok(!bodies.blocked(a,b),name+' near '+a+', '+b);
    }
  }
});

test('moving a furnished house carries its fittings and mask, and restore is reversible',()=>{
  const home=west.placed.find(p=>p.mesh==='Translator');
  const quill=west.placed.find(p=>p.mesh==='Quill'&&west.owner(p)===home);
  const original={...home},item={...quill};
  const distance=()=>Math.hypot(home.x-quill.x,home.z-quill.z);
  const span=distance();
  const collision=west.collider([home]);
  const wall=()=>{
    const a=home.yaw*Math.PI/180;
    return collision.blocked(home.x+Math.cos(a)*3,home.z-Math.sin(a)*3);
  };
  assert.equal(wall(),home);
  try{
    home.x+=36;home.z-=51;home.yaw+=90;
    west.relocate(home,original);
    assert.ok(Math.abs(distance()-span)<1e-7);
    assert.ok(Math.abs(quill.x-home.x-(item.z-original.z))<1e-7);
    assert.equal(wall(),undefined);
    collision.refresh();
    assert.equal(wall(),home);
  }finally{
    Object.assign(home,original);
    west.relocate(home,original);
    assert.deepEqual(quill,item);
  }
});

// Only the drawing layer is stubbed. The chamber floors, footprints, stairs,
// sluice and apertures are the same functions used by the walking camera.
class Group{position={set(){}};add(){}clear(){}}
function reach(area,targets,step=.17){
  const [x,z]=area.start,queue=[[0,0]],seen=new Set([0]);
  assert.ok(area.valid(x,z));
  const close=targets.map(()=>Infinity);
  for(let n=0;n<queue.length;n++){
    const [i,j]=queue[n],u=x+step*i,v=z+step*j;
    targets.forEach(([tx,tz],k)=>close[k]=Math.min(close[k],Math.hypot(tx-u,tz-v)));
    for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
      const key=a+2048*b;
      if(seen.has(key))continue;
      seen.add(key);
      if(area.valid(x+a*step,z+b*step))queue.push([a,b]);
    }
  }
  close.forEach((d,i)=>assert.ok(d<step,'isolated '+targets[i]+' by '+d+' m'));
}
test('all seven side trails connect to the wagon through the camps and forks',()=>{
  const trails=new Map(path.tracks.filter(t=>t.branch).map(t=>[t.name,t.points]));
  const joins=new Map();
  for(const [name,from,to] of [
    ['Scout trail','wagon','scouts'],['Boar run','scouts','boars'],
    ['Camp path','boars','raiders'],['Orchard path','Camp path','sleeper'],
    ['Dry Mouth track','boars','dry'],['Forest trail','Dry Mouth track','den'],
    ['Spring Mouth track','Dry Mouth track','spring']
  ]){
    const points=trails.get(name);
    if(trails.has(from)){
      const [x,z]=points[0];
      assert.ok(trails.get(from).some(([a,b])=>x===a&&z===b),name+' fork');
    }else{
      if(!joins.has(from))joins.set(from,[]);
      joins.get(from).push(points[0]);
    }
    if(!joins.has(to))joins.set(to,[]);
    joins.get(to).push(points.at(-1));
  }
  // The paths stop at the edge of each clearing. Walk around any props
  // between the marked arrival spot, the incoming path and the next trail.
  for(const [id,ends] of joins){
    const {x,z}=west.spawn(id);
    reach({start:[x,z],valid:(a,b)=>Math.abs(a-x)<19&&Math.abs(b-z)<19&&
      !bodies.blocked(a,b)&&ground(a,b)>land.sea(a,b)},ends,.25);
  }
});
test('both Hollowbank levels, the five den chambers and the root pool are traversable',()=>{
  const under=westernUnderground({Group,PointLight:Group},west,{still:()=>new Group()},()=>{},makeLand.hash);
  reach(under.open('hollowbank'),[[-4.7,6.6],[-4.9,-13.1]]);
  const low=under.open('sluice');
  reach(low,[[6.2,.7]]);
  assert.ok(!low.valid(4.8,-5.5));
  under.drain();
  reach(low,[[6.2,.7],[2,-13]]);
  assert.ok(low.height(4.8,-10)<low.height(6,.7)-1);
  under.drain();
  assert.ok(!low.valid(4.8,-5.5));
  const den=under.open('webs');
  reach(den,[[-15,22],[-25,-5],[-10,-25],[0,0],[17,-17],[22,-21]],.24);
  assert.ok(!den.valid(3.3,1.071));
  const pool=under.open('roots');
  reach(pool,[[0,-.8]]);
  assert.ok(pool.height(...pool.start)>pool.height(0,-.8)+1);
});
