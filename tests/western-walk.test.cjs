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
const westernLayout=require('../tools/aldmere/west/field-layout.js');
const westernFields=require('../tools/aldmere/west/field-sites.js');
const layoutStore=require('../tools/aldmere/west/placement.js');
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
const pasture=require('../tools/aldmere/west/greenhollow.js')(land,west,roadside,makeLand.hash);
const layout=westernLayout(path),fields=westernFields(land,west,layout,roadside);
const bodies=west.collider(west.placed.concat(roadside.plants),fields);
const ground=(x,z)=>land.deck(x,z)??bodies.floor(x,z,land.ground(x,z));

test('the game opens the same self-contained western walk from the hall and map',()=>{
  const game=readFileSync(file('index.html'),'utf8');
  for(const launch of ['walkFromHall','walkFromMap']){
    assert.ok(game.includes('id="'+launch+'" href="world.html#wagon"'));
  }
  assert.match(game,/if\(this\.westernWalk\?\.open\)return/);
  assert.match(game,/event\.source!==frame\.contentWindow/);
  assert.ok(!page.includes('@@'));
  for(const name of ['paint','pasture-paint','hollowbank','waterway','lanes','uplands','byways','valley','stream','greenhollow','terrain','path','walk','roadside','meadow','foliage','arbor','sapwood','grove','traveller','scenery','underground','field-layout','field-sites','placement']){
    assert.ok(page.includes(readFileSync(file('tools/aldmere/west/'+name+'.js'),'utf8')),name);
  }
  assert.equal(meta.format,1);
  assert.equal(meta.source,createHash('sha256').update(readFileSync(file('tools/aldmere/west/Western-Route.blend'))).digest('hex'));
  assert.equal(new Set(meta.models).size,84);
  assert.equal(meta.fieldSource,createHash('sha256').update(readFileSync(file('tools/aldmere/west/Field-Kit.blend'))).digest('hex'));
  for(const [key,path] of [['source','aldmere/west/Greenhollow.blend'],['brook','aldmere/west/Hollowbrook.blend'],['walks','fieldwalks/Field-Walks.blend']]){
    assert.equal(meta.pasture[key],createHash('sha256').update(readFileSync(file('tools/'+path))).digest('hex'));
  }
  const visible=new Set(west.placed.concat(pasture.sets).map(p=>p.mesh));
  for(const name of meta.pasture.pieces){
    assert.ok(name==='Windshaft'||visible.has(name),name);
    assert.ok(meta.meshes[name],name);
  }
  assert.ok(meta.masks['Red fold']&&meta.masks['Breached watch']&&meta.masks['Grist mill']);
  assert.equal(Object.keys(meta.field).length,20);
  assert.equal(new Set([...meta.models,...Object.keys(meta.field)]).size,104);
  for(const name of Object.keys(meta.field)){
    assert.ok(meta.meshes[name]?.t>0,name);
    assert.ok(!/avatar|npc|hero|monster|villager|bandit|spider|wolf|boar|hag|captive/i.test(name),name);
    assert.ok(name==='Empty coffer'||fields.parts.some(p=>p.mesh===name)||roadside.plants.some(p=>p.mesh===name),name);
  }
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

test('Greenhollow crowns retain their silhouettes and trunk sockets at the two detail changes',()=>{
  const sketch=require('../tools/aldmere/west/arbor.js'),bake=require('../tools/aldmere/west/sapwood.js');
  const trees=west.placed.concat(roadside.plants,fields.parts).filter(p=>!p.covered&&
    (west.canopies.has(p.mesh)||p.mesh==='Wolf oak')&&land.zone(p.x,p.z)?.id==='greenhollow');
  const names=new Set(trees.map(p=>p.mesh));
  // The starting valley has isolated specimen trees and fighting space.
  // Don't fill it with the same continuous canopy as Deepwood.
  assert.ok(trees.length>1500&&trees.length<3000,trees.length+' trees');
  const {x,z,watch}=land.brook;
  const near=(a,b,r)=>trees.filter(p=>Math.hypot(p.x-a,p.z-b)<r);
  const crossing=near(x,z,22);
  assert.ok(crossing.some(p=>p.mesh==='WindOak')&&crossing.length<=3);
  assert.ok(near(watch.x,watch.z,26).length<=2,'readable arch and stairs');
  const orchard=near(x-69,z-78,21).filter(p=>p.mesh==='Late pear');
  assert.ok(orchard.length>=4&&orchard.length<=6);
  for(const p of orchard)for(const q of orchard)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>8);
  assert.ok(['WindOak','WaysideOak','HillOak','River birch','Barked alder','Wolf oak'].every(n=>names.has(n)));
  assert.equal(sketch('Woodland oak'),null); // Deepwood uses its own shapes.
  // At a batch change, fine triangles either fold onto the remaining
  // faces or have zero area. Compare the areas AND first moments of that
  // surface. This catches a different diagonal on a bent limb, or a lost
  // crown even when the bounds and number of triangles haven't changed.
  function moments(mesh,folded){
    const p=folded?mesh.next:mesh.pos,index=mesh.index;
    let area=0,x=0,y=0,z=0;
    for(let i=0;i<index.length;i+=3){
      const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
      const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
      const l=p[c]-p[a],m=p[c+1]-p[a+1],n=p[c+2]-p[a+2];
      const s=.5*Math.hypot(v*n-w*m,w*l-u*n,u*m-v*l);
      if(!folded)assert.ok(s>1e-10);
      area+=s;
      x+=s*(p[a]+p[b]+p[c])/3;
      y+=s*(p[a+1]+p[b+1]+p[c+1])/3;
      z+=s*(p[a+2]+p[b+2]+p[c+2])/3;
    }
    return [area,x,y,z];
  }
  for(const name of names){
    const tree=sketch(name);
    assert.ok(tree,name);
    let previous;
    for(const level of [0,1,2]){
      const mesh=bake(tree,level),n=mesh.surface.length;
      assert.ok(n>0&&n<65535&&mesh.index.every(i=>i>=0&&i<n),name);
      for(const k of ['pos','normal','color','next','nextNorm','nextColor','uv','nextV']){
        assert.equal(mesh[k].length,n*(k==='uv'?2:k==='nextV'?1:3),name);
        assert.ok(mesh[k].every(Number.isFinite),name);
      }
      assert.ok(mesh.surface.some(v=>v===2)&&mesh.surface.some(v=>v===3),name);
      if(name==='Barked alder')assert.ok(mesh.surface.includes(-1),'axe marks');
      if(!level&&['Russet','Apple tree','Late pear','Briar apple'].includes(name))
        assert.ok(mesh.surface.includes(-1),name+' fruit or blossom');
      if(level===2)assert.ok(mesh.index.length/3<900,name);
      const current=moments(mesh,false);
      if(previous)for(let i=0;i<current.length;i++){
        assert.ok(Math.abs(current[i]-previous[i])<1e-6,name+' change '+level);
      }
      previous=moments(mesh,true);
    }
  }
  const hazel=bake(sketch('Hazel'),2);
  assert.ok(hazel.index.length<=3*100);
  assert.ok(!hazel.surface.includes(0),'no exposed trunk on a low shrub');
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

test('a three-second sprint crosses open stretches in Greenhollow and reaches trees in Deepwood',()=>{
  // Test from each tree, looking ahead in eight directions. Count a tree
  // within 30 degrees, excluding nearby companions from the same clump.
  const reach=4.7*3*3,cosine=Math.cos(Math.PI/6);
  const trees=west.placed.concat(roadside.plants,fields.parts).filter(p=>!p.covered&&west.canopies.has(p.mesh));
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
    const fraction=within/runs;
    assert.ok(id==='greenhollow'?fraction>.4&&fraction<.78:fraction>.98,id+' '+within+'/'+runs);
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
  const sill=west.placed.find(p=>p.mesh==='Worn sill'&&west.owner(p)===home);
  const sign=pasture.shop.sign,initial={...sign};
  const original={...home},item={...quill},step={...sill};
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
    assert.ok(Math.abs(sill.x-home.x-(step.z-original.z))<1e-7);
    assert.ok(Math.abs(sign.x-home.x-(initial.z-original.z))<1e-7);
    assert.equal(wall(),undefined);
    collision.refresh();
    assert.equal(wall(),home);
  }finally{
    Object.assign(home,original);
    west.relocate(home,original);
    assert.deepEqual(quill,item);
    assert.deepEqual(sill,step);
    assert.deepEqual(sign,initial);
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

test('each field entrance can be reached from its own trail and walked straight into',()=>{
  const counts={},trails=new Map();
  assert.equal(layout.length,50);
  assert.equal(pasture.coffers.length,10);
  assert.equal(fields.sites.size,layout.length+pasture.coffers.length);
  for(const {id,approach:road,trail,mark} of layout.concat(pasture.coffers)){
    const site=fields.sites.get(id),a=site.approach;
    assert.equal(fields.preview(fields.record(id)).issue,undefined,id);
    if(!trails.has(trail))trails.set(trail,[]);
    trails.get(trail).push(mark);
    counts[site.node.kind]=(counts[site.node.kind]||0)+1;
    const pass=(x,z)=>!bodies.blocked(x,z,undefined,site.height)&&ground(x,z)>land.sea(x,z)&&west.inWest(x,z)&&
      (site.height==null||land.deck(x,z,site.height)===site.height);
    assert.ok(pass(a.x,a.z),id);
    // Walk the ground between each path and the short final approach. A
    // screened chest may need a detour around a tree or a large boulder.
    reach({start:[road.x,road.z],valid:(x,z)=>
      x>Math.min(road.x,a.x)-5&&x<Math.max(road.x,a.x)+5&&
      z>Math.min(road.z,a.z)-5&&z<Math.max(road.z,a.z)+5&&pass(x,z)},[[a.x,a.z]],.3);
    const yaw=site.yaw*Math.PI/180;
    let found=false;
    for(let d=0;d<4.2;d+=.08){
      const x=a.x-d*Math.sin(yaw),z=a.z-d*Math.cos(yaw);
      assert.ok(pass(x,z),id+' obstructed');
      if(fields.offer(x,z,bodies.blocked,site.height)===site){found=true;break;}
    }
    assert.ok(found,id+' missing prompt');
  }
  assert.deepEqual(counts,{gather:15,mine:10,chest:13+pasture.coffers.length,tracks:12});
  assert.equal(trails.size,10);
  for(const trail of path.tracks.filter(t=>t.branch))assert.ok(trails.get(trail.name)?.length>=2,trail.name);
  const marks=trails.get('Western route');
  assert.equal(marks.length,32);
  for(let i=1;i<marks.length;i++)assert.ok(marks[i]-marks[i-1]>100,'keep open space between sites');
});

test('spawn positions with real floor and clearance are data only',()=>{
  const nodes=fields.sockets(),species={};
  assert.equal(nodes.length,50+pasture.coffers.length);
  for(const {id,x,y,z,kind,spawns,type,species:who} of nodes){
    assert.equal(id==='watch-keeper'?land.deck(x,z,y):land.ground(x,z),y);
    if(kind!=='tracks'){assert.equal(spawns,undefined);continue;}
    species[who]=(species[who]||0)+spawns.length;
    for(const a of spawns){
      assert.ok(Number.isFinite(a.yaw)&&a.radius===.72,id);
      assert.equal(a.y,land.ground(a.x,a.z));
      for(const b of spawns)if(a!==b)
        assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=a.radius+b.radius,id+' '+type);
      for(const r of [0,.36,a.radius])for(let i=0;i<24;i++){
        const u=a.x+r*Math.sin(i*Math.PI/12),v=a.z+r*Math.cos(i*Math.PI/12);
        assert.ok(!bodies.blocked(u,v)&&ground(u,v)>land.sea(u,v),id+' '+who);
      }
    }
  }
  assert.deepEqual(species,{boar:9,bandit:4,spider:12,wolf:9});
});

test('harvesting removes only the crop, opening changes the lid and every find pays once',()=>{
  const run=westernFields(land,west,layout,roadside),sockets=run.sockets();
  const expected=new Map();
  for(const site of run.sites.values()){
    const {id,node,items}=site;
    const initial=items.map(p=>p.mesh);
    if(node.kind==='gather')for(const p of items.filter(p=>p.state==='take'))
      assert.ok(!bodies.blocked(p.x,p.z),id+' embedded in stone or timber');
    if(node.kind==='mine'){
      const rock=items.find(p=>p.mesh==='Split slate'),ore=items.find(p=>p.mesh==='Copper vein');
      for(const k of ['x','y','z','yaw','size'])assert.deepEqual(rock[k],ore[k],id);
    }
    if(node.kind==='chest')assert.ok(initial.includes('Trail coffer'));
    for(const [name,n] of node.rewards||[])expected.set(name,(expected.get(name)||0)+n);
    assert.ok(run.take(site)?.length>0,id);
    assert.equal(run.take(site),undefined);
    assert.equal(run.offer(node.x,node.z,()=>false),undefined,id);
    assert.deepEqual(Array.from(run.pouch),Array.from(expected),id);
    const remain=run.parts.filter(p=>p.field===site).map(p=>p.mesh);
    assert.deepEqual(remain,initial.filter((m,i)=>items[i].state!=='take')
      .map(m=>m==='Trail coffer'?'Empty coffer':m),id);
  }
  assert.equal(run.spent.size,50+pasture.coffers.length);
  assert.deepEqual(run.sockets(),sockets);
  assert.deepEqual(run.changes(),[]);
  assert.equal(fields.spent.size,0);
});

test('layout changes move each clearing, its wear and its gameplay coordinates as one',()=>{
  const store=layoutStore(pieces,west,land,fields);
  const a=fields.sites.get('first-oak'),site=fields.sites.get('apple-fall');
  const source=fields.record(site.id),initial=JSON.stringify(fields.sockets());
  const house=west.placed.find(p=>p.mesh==='Translator');
  const before=store.original(house);
  const duplicate={...source,field:'custom-copy',x:a.x-12,z:a.z-16,yaw:0};
  const solitary={field:'custom-cedar',type:'Terrace cedar',x:a.x+14,z:a.z+2,yaw:94};
  try{
    assert.deepEqual(store.changes(),[]);
    assert.equal(fields.apply(duplicate),true);
    assert.equal(fields.apply(solitary),true);
    assert.ok(store.move(house,{...before,yaw:before.yaw+7}));
    fields.refresh();bodies.refresh();
    assert.equal(bodies.blocked(solitary.x,solitary.z)?.mesh,solitary.type);
    const copy=fields.sites.get(duplicate.field);
    assert.deepEqual(copy.items.map(p=>p.mesh),site.items.map(p=>p.mesh));
    assert.deepEqual(copy.items.map(p=>p.field===copy),copy.items.map(()=>true));
    assert.ok(copy.marks.every(mark=>fields.worn.includes(mark)));
    assert.ok(fields.cover(copy.x,copy.z)>.7);
    assert.equal(fields.apply({...duplicate,yaw:90}),true);
    fields.refresh();
    const turned=fields.sites.get(duplicate.field);
    for(const [p,q] of [[copy.approach,turned.approach],[copy.node,turned.node],
      ...copy.spawns.map((p,i)=>[p,turned.spawns[i]]),...copy.items.map((p,i)=>[p,turned.items[i]])]){
      assert.ok(Math.abs((p.x-copy.x)+(q.z-turned.z))<1e-8);
      assert.ok(Math.abs((p.z-copy.z)-(q.x-turned.x))<1e-8);
    }
    assert.ok(copy.marks.every(mark=>!fields.worn.includes(mark)));
    assert.equal(fields.apply({field:'cart-cut',removed:true}),true);
    fields.refresh();
    assert.equal(fields.sites.has('cart-cut'),false);
    const changes=JSON.parse(JSON.stringify(store.changes()));
    assert.equal(changes.length,4);
    assert.equal(changes.find(v=>v.i!=null).mesh,'Translator');
    assert.ok(store.load([]));
    assert.equal(house.yaw,before.yaw);
    assert.equal(JSON.stringify(fields.sockets()),initial);
    assert.ok(store.load(changes));
    assert.deepEqual(store.changes(),changes);
    for(const bad of [
      [null],fields.sockets(),[duplicate,duplicate],[{...duplicate,x:NaN}],
      [{...source,type:'caps'}],[{...source,variant:-1}],[{...source,type:'toString'}],
      [{...solitary,x:a.x,z:a.z}],[{...duplicate,...path.point(320)}],
      [{...duplicate,field:'first-oak',removed:false}],[{...solitary,field:'__proto__'}],
      [{...solitary,x:1e6}],[{...duplicate,x:0,z:0}],[{...changes[0],mesh:'Cedar'}]
    ]){
      assert.equal(store.load(bad),false);
      assert.deepEqual(store.changes(),changes,'import must leave the active layout intact');
    }
    // A rearrangement can even exchange two locations in a single import.
    assert.ok(store.load([{...source,x:a.x,z:a.z,yaw:a.yaw},
      {...fields.record(a.id),x:site.x,z:site.z,yaw:site.yaw}]));
    assert.equal(fields.sites.get(a.id).x,site.x);
  }finally{
    assert.ok(store.load([]));
    bodies.refresh();
    assert.equal(JSON.stringify(fields.sockets()),initial);
    assert.deepEqual(store.changes(),[]);
  }
});

test('all six field arrangements keep the approach, harvest and spawn positions open',()=>{
  try{
    for(let variant=0;variant<6;variant++){
      assert.ok(fields.restore(layout.concat(pasture.coffers).map(({id})=>({...fields.record(id),variant}))));
      bodies.refresh();
      for(const {id,approach:a,items,node,yaw,spawns,height} of fields.sites.values()){
        const label=id+' arrangement '+variant;
        if(node.kind==='gather')for(const p of items.filter(p=>p.state==='take'))
          assert.ok(!bodies.blocked(p.x,p.z),label+' embedded in stone or timber');
        for(const p of spawns||[])for(const radius of [0,.36,p.radius])for(let i=0;i<24;i++){
          const x=p.x+radius*Math.sin(i*Math.PI/12),z=p.z+radius*Math.cos(i*Math.PI/12);
          assert.ok(!bodies.blocked(x,z),label+' blocked spawn');
        }
        let ready=false;
        for(let d=0;d<4.2;d+=.08){
          const x=a.x-d*Math.sin(yaw*Math.PI/180),z=a.z-d*Math.cos(yaw*Math.PI/180);
          assert.ok(!bodies.blocked(x,z,undefined,height),label+' blocked approach');
          if(fields.offer(x,z,bodies.blocked,height)?.id===id){ready=true;break;}
        }
        assert.ok(ready,label);
      }
    }
  }finally{
    assert.ok(fields.restore([]));
    bodies.refresh();
  }
});
