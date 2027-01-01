// Run against the shipped game. No network, renderer, or real family save.
const assert=require("node:assert/strict");
const test=require("node:test");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {gunzipSync}=require("node:zlib");

const read=name=>readFileSync(path.join(__dirname,"..",name),"utf8");
const page=read("index.html"),preview=read("world.html");
const source=page.match(/<script type="module">([\s\S]*?)<\/script>/)[1].split("function boot(){")[0];
const storage=new Map();
const {Qe,gen,liveLandscape,westernStory,westernObjectives,westernScore,westernEnds,expeditionPlaces,villageSockets,
  yl,A,ja,gn,hollowWorker,hollowSight,hollowRanges,hollowStock,pastureModels,x0,y0,ju,hollowAnimal,heroLook,expeditionCast,setupFamilyData,migrateContinent,save,fieldPacks,quests,gameBalance,aggroRange,sceneKit}=Function("window","document","localStorage",source+
  "\nreturn {Qe,gen:new Oo(),yl,A,ja,gn,hollowWorker,hollowSight,hollowRanges,hollowStock,pastureModels,x0,y0,ju,hollowAnimal,heroLook,expeditionCast,liveLandscape,westernStory,westernObjectives,westernScore,westernEnds,expeditionPlaces,villageSockets,setupFamilyData,migrateContinent,fieldPacks,quests,gameBalance,aggroRange:ar.prototype.aggroRange,sceneKit:{Group:_t,Mesh:we,BoxGeometry:dn,Material:Yt},save:()=>family};")(
    {addEventListener(){}},{getElementById(){return {hidden:true};}},{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)});
const payload=page.match(/<script id="western-scenes"[^>]*>([^<]+)/)[1];
const unpack=encoded=>gunzipSync(Buffer.from(encoded,"base64"));
const raw=unpack(payload);
const meta=JSON.parse(raw.toString("utf8",4,4+raw.readUInt32LE(0)));
const {map}=JSON.parse(unpack(preview.match(/JSON\.parse\(await decode\("([A-Za-z0-9+/=]+)"\)\)/)[1]));
const {route,west,fields,bodies,country}=liveLandscape.assemble(gen,meta);
const zone=(x,z)=>gen.survey.zone(x,z)?.id;

test("index carries the continent and the intact western kit alongside every original authored walk",()=>{
  assert.equal(payload,preview.split('/*western@1*/"')[1].split('"')[0]);
  assert.equal(Qe.zones.length,38);
  assert.deepEqual(Buffer.from(gen.survey.cells),Buffer.from(map.cells,"base64"));
  // The scenery preview grades bridge approaches in place before use.
  const survey=require("../tools/aldmere/live/survey.cjs").readWorld(preview).map;
  assert.equal(Qe.roads.length,survey.roads.length);
  for(const [i,r] of Qe.roads.entries()){
    const planned=survey.roads[i];
    assert.equal(r.name,planned.name);assert.equal(r.points.length,planned.points.length);
    for(const [j,[x,z]] of r.points.entries()){
      assert.ok(Math.hypot(x-planned.points[j][0],z-planned.points[j][1])<.00001,r.name);
    }
  }
  assert.deepEqual(Qe.chart.sites,map.sites);
  assert.deepEqual(Qe.vistas.map(v=>v.name),Qe.legacy.vistas.map(v=>v.name));
  for(const [i,old] of Qe.legacy.landmarks.entries()){
    const s=Qe.landmarks[i];
    assert.equal(s.name,old.name==="Dunewatch"?"Longstrand City":old.name);
    assert.equal(zone(s.x,s.z),s.zone,s.name);
  }
  for(const [id,p] of Object.entries(Qe.labels)){
    assert.equal(zone(...p),id);
    for(const [other,q] of Object.entries(Qe.labels))if(id<other){
      // Max title width on the compact atlas plus room for both level lines.
      const dx=Math.abs(p[0]-q[0]),dz=Math.abs(p[1]-q[1]);
      assert.ok(dx>=Qe.size*.109||dz>=Qe.size*2.2/44,id+" overlaps "+other);
    }
  }
  for(const [id,s] of Object.entries(Qe.starts)){
    assert.equal(zone(s.x,s.z),s.zone);
    assert.ok(gen.ground(s.x,s.z)>gen.waterAt(s.x,s.z),id);
    // Legacy quest signs stand two metres off their giver. Keep them out
    // of the camera path behind new recruits.
    for(const q of quests)assert.ok(Math.hypot(s.x-q.x-2,s.z-q.z-2)>6,id+" at "+q.name);
  }
  assert.equal(Qe.starts.snow.camp,"Winterlock Gaol");
  const camp=Qe.vistas[9];
  assert.equal(zone(camp.x,camp.z),"frostpeak");
  assert.ok(camp.z>Qe.starts.snow.z);
  const hill=Qe.features.find(f=>f.name==="Wing Hill");
  assert.equal(zone(hill.x,hill.z),"wreckers");
  for(const s of Qe.features.filter(f=>f.type==="peak")){
    assert.ok(Qe.landmarks.some(p=>p.x===s.x&&p.z===s.z),s.name);
  }
  const town=west.sites.get("greenhollow"),mill=Qe.vistas[0];
  assert.equal(town.items.filter(t=>["Open house","Translator"].includes(t.mesh)).length,4);
  assert.ok(Math.hypot(mill.x-town.x,mill.z-town.z)>60&&Math.hypot(mill.x-town.x,mill.z-town.z)<120);
  assert.ok(town.items.some(t=>t.mesh==="Well"));
  assert.equal(town.items.filter(t=>t.mesh==="Watch bell").length,1);
});

test("Greenhollow keeps each roaming soul, stop and path on reachable ground",()=>{
  const roster=new yl({gen}).points.filter(m=>m.grp.zone==="greenhollow");
  const byId=new Map(roster.map(m=>[m.key,m]));
  assert.equal(byId.size,roster.length,"overlapping keys would share a killed or looted state");
  // An inexperienced Hand following the deer run from the mill into the
  // grain should not pull a high-level pack out of the northern hills.
  const deer=byId.get("hollow/north-lawn/0"),field=byId.get("trail/-5308,-3551/0");
  assert.ok(deer.level<=2&&field.level<=3);
  const dx=field.x-deer.x,dz=field.z-deer.z;
  for(const enemy of roster){
    if(enemy.level<6)continue;
    for(const {x,z} of enemy.plan?.points??[enemy]){
      const t=Math.max(0,Math.min(1,((x-deer.x)*dx+(z-deer.z)*dz)/(dx*dx+dz*dz)));
      assert.ok(Math.hypot(x-deer.x-dx*t,z-deer.z-dz*t)>28,enemy.key+" on the deer run");
    }
  }
  const {original,residents,story}=hollowRanges;
  for(const [id,p] of original)assert.equal(byId.get(id)?.plan,p,id);
  for(const {key,plan} of residents){
    assert.equal(byId.get(key+"/0")?.plan,plan,key);
    for(const {x,z} of plan.points){
      const start=Qe.starts.farm;
      assert.ok(Math.hypot(x-start.x,z-start.z)>60,key+" crosses the wagon approach");
    }
  }
  const routes=[...story,...original,...residents.map(r=>[r.key,r.plan])];
  for(const [id,{points,pace}] of routes){
    assert.ok(points.length>=2||pace==="look",id);
    for(const [i,p] of points.entries()){
      assert.ok(p.wait>0&&Number.isFinite(p.wait),id);
      assert.ok(p.yaw==null||Number.isFinite(p.yaw),id);
    }
  }
  for(const [i,[kind,scale,...path]] of hollowStock().entries()){
    assert.ok(scale>0&&pastureModels[kind],kind);
    routes.push([kind+i,{points:path.map(([x,z])=>({x,z}))}]);
  }
  for(const [id,{points}] of routes){
    for(const [i,{x,z}] of points.entries()){
      const q=points[(i+1)%points.length];
      const n=Math.max(1,Math.ceil(Math.hypot(q.x-x,q.z-z)/.1));
      for(let j=0;j<n;j++){
        const a=x+(q.x-x)*j/n,b=z+(q.z-z)*j/n;
        const label=id+" at "+a.toFixed(2)+", "+b.toFixed(2);
        assert.equal(zone(a,b),"greenhollow",label);
        assert.equal(bodies.blocked(a,b)?.mesh,undefined,label);
        assert.ok(gen.ground(a,b)>gen.waterAt(a,b),label);
      }
    }
  }
  for(const {key,x,z} of roster)assert.equal(bodies.blocked(x,z)?.mesh,undefined,key);
});

test("a new Hand can approach the scouts without bringing the wolves from the stile",()=>{
  const trail=country.pasture.lanes.find(l=>l.name==="Scout trail").points;
  const roster=new yl({gen}).points;
  for(const name of ["stray-wolf","rag-ear"]){
    const wolf=roster.find(p=>p.key==="hollow/"+name+"/0");
    const reach=aggroRange.call({level:wolf.level,T:gameBalance.enemies[wolf.type]},{level:1});
    // Allow a scent detour (up to 2.71 m) plus two metres to either
    // side of the wheel tracks. Following the shield is still a risk.
    for(const {x,z} of wolf.plan.points){
      for(let i=1;i<trail.length;i++){
        const [a,b]=trail[i-1],[u,v]=trail[i],dx=u-a,dz=v-b;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
        const distance=Math.hypot(x-a-t*dx,z-b-t*dz);
        assert.ok(distance>reach+2.71+2,name+" on Scout trail near "+a+", "+b);
      }
    }
  }
});

test("marked alders, harvest sockets and the field chests retain distinct interactions",()=>{
  const kit=country.pasture,keys=new Set(),kinds=new Set();
  for(const {key,x,z,kind,part,height} of kit.resources){
    assert.ok(!keys.has(key)&&key.startsWith("glen/"),key);
    keys.add(key);kinds.add(kind);
    assert.equal(zone(x,z),"greenhollow",key);
    if(kind===3){
      assert.equal(part.mesh,"Barked alder");
      assert.ok(kit.sets.some(p=>p.mesh==="Coppice stool"&&p.x===x&&p.z===z),key);
    }else{
      assert.equal(bodies.blocked(x,z,undefined,height)?.mesh,undefined,key);
      if(height!=null)assert.equal(gen.ground(x,z,height),height,key);
    }
    let reachable=false;
    for(let i=0;i<32&&!reachable;i++){
      const a=i*Math.PI/16,u=x+1.29*Math.cos(a),v=z+1.29*Math.sin(a);
      const ground=gen.ground(u,v,height);
      if(!bodies.blocked(u,v,undefined,height)&&ground>gen.waterAt(u,v)&&
          (height==null||Math.abs(height-ground)<.56))reachable=true;
    }
    assert.ok(reachable,key);
  }
  assert.deepEqual([...kinds].sort(),[0,1,2,3,4,5,6]);
  assert.equal(kit.resources.find(t=>t.kind===6)?.part.mesh,"Brown loaves");
  for(const p of kit.coffers){
    const site=fields.sites.get(p.id);
    assert.deepEqual(site.node.rewards,p.rewards,p.id);
    assert.equal(site.label,p.label,p.id);
    assert.equal(fields.preview(fields.record(p.id)).issue,undefined,p.id);
  }
});

test("the pine has two usable routes and a real edge to fall from",()=>{
  const n=gen.survey.brook.log,t=n.turn*Math.PI/180;
  const point=(u,v)=>[n.x+u*Math.cos(t)+v*Math.sin(t),n.z-u*Math.sin(t)+v*Math.cos(t)];
  for(const direction of [1,-1])for(const offset of [-.29,0,.29]){
    let feet=gen.ground(...point(offset,-10*direction));
    for(let i=-200;i<=200;i++){
      const v=i*direction*.05,[x,z]=point(offset,v);
      const next=gen.ground(x,z,feet);
      assert.equal(bodies.blocked(x,z,undefined,feet)?.mesh,undefined,"deck at "+v);
      assert.ok(Math.abs(next-feet)<.236,"no step on the way across at "+v);
      if(Math.abs(v)<8.7)assert.ok(Math.abs(next-n.y+v*n.slope-.026)<.001);
      feet=next;
    }
  }
  for(const side of [-.312,0,.312])for(let i=-240;i<=240;i++){
    const u=i*.05,[x,z]=point(u,u*.108+side),bottom=gen.height(x,z);
    assert.equal(bodies.blocked(x,z,undefined,bottom)?.mesh,undefined,"under the log at "+u);
    assert.ok(Math.abs(gen.ground(x,z,bottom)-bottom)<.04);
  }
  assert.ok(gen.ground(n.x,n.z,n.y)-gen.ground(n.x,n.z)>6);
  assert.equal(bodies.blocked(n.x,n.z,n.y-.31)?.mesh,"Pine crossing");
  assert.equal(bodies.blocked(...point(.843,0),undefined,n.y)?.mesh,"Climbing rope");
  assert.ok(gen.ground(...point(-1.36,0),n.y)<n.y-5);
});

test("the road and the pool pass under the high walk on Water Stair",()=>{
  const n=gen.survey.brook.arch;
  for(const z of [-.98,-.711,-.418]){
    for(const dir of [1,-1]){
      const head=dir>0?-13:18;
      let y=gen.ground(...n.loc(head,z));
      for(let j=0;j<=620;j++){
        const u=head+dir*j*.05,[a,b]=n.loc(u,z);
        const next=gen.ground(a,b,y);
        assert.equal(bodies.blocked(a,b,undefined,y)?.mesh,undefined,"high walk at "+u);
        assert.ok(Math.abs(next-y)<.17);
        if(u>=-9&&u<=15)assert.ok(Math.abs(next-n.y-n.walk)<.008);
        y=next;
      }
    }
  }
  for(const u of [-.74,0,1.15,8.068,8.337,8.62]){
    for(let j=-112;j<120;j++){
      const v=j*.05,[x,z]=n.loc(u,v),y=gen.height(x,z);
      assert.equal(bodies.blocked(x,z,undefined,y)?.mesh,undefined,"archway "+u+" at "+v);
      assert.ok(Math.abs(gen.ground(x,z,y)-y)<.034);
      assert.ok(gen.waterAt(x,z)-y<1.04,"ford stays wadeable");
    }
  }
  const ladder=n.loc(4.563,3.98);
  assert.equal(bodies.blocked(...ladder)?.mesh,"Race ladder");
  assert.equal(bodies.blocked(n.x,n.z,n.y+5.416)?.mesh,"Sun arch");
  assert.equal(bodies.blocked(n.x,n.z,n.y+2.6),undefined);
  assert.ok(gen.ground(...n.loc(4.563,1.08),n.y+6.85)>n.y+6.8);
  assert.equal(bodies.blocked(...n.loc(4.563,-1.47),undefined,n.y+n.walk)?.mesh,"Split rail");
  assert.equal(bodies.blocked(...n.loc(4.563,-1.47),undefined,n.y+n.walk+1.6),undefined);
  assert.ok(gen.waterAt(...n.loc(8.43,3.37))>n.y-.4);
});

test("turning a lookout changes the opening to pass without pulling his patrol",()=>{
  const plan=hollowRanges.residents.find(p=>p.plan.pace==="watch").plan;
  const guard={state:"idle",yaw:0,hollow:{plan},pos:{x:0,z:0},game:{}};
  const stranger={moving:true,pos:{x:0,z:-5}};
  assert.equal(hollowSight(guard,stranger),false);
  assert.equal(hollowSight(guard,{...stranger,mount:{}}),true);
  guard.yaw=Math.PI;
  assert.equal(hollowSight(guard,stranger),true);
  guard.yaw=0;
  stranger.pos.z=-2;
  assert.equal(hollowSight(guard,stranger),true);
  assert.equal(hollowSight(guard,{...stranger,stealth:true}),false);
  guard.game.westlands={bodies:{screened:()=>true}};
  assert.equal(hollowSight(guard,stranger),false);
});

test("the Greenhollow outfits follow the existing hands, weapon sockets and feet at both distances",()=>{
  for(const [kind,id] of Object.entries({
    redmask:"bandit",collector:"bandit_thug",captain:"bandit",mossfang:"goblin",hexer:"goblin_hexer",deepdelve:"kobold",
    pathfinder:"Captain",cook:"Provisioner",anwen:"Anwen",scribe:"Translator",
    herdsman:"Sawyer",picker:"Picker",
  })){
    const [role,color]=expeditionCast[id]??[];
    const mat=y0(),rig=x0(role?heroLook({role,color,face:"oval"}):ju[id].look,mat),skin=hollowAnimal.fit(kind,mat);
    const model=pastureModels[kind];
    assert.deepEqual(model.bones.map(b=>b[0]),rig.names);
    for(const [i,[name,parent,x,y,z]] of model.bones.entries()){
      const p=parent===-1?[0,0,0]:model.bones[parent].slice(2);
      assert.equal(rig.bones[i].parent,parent===-1?rig.root:rig.bones[parent]);
      const origin=rig.rest[i];
      assert.ok(Math.hypot(origin.x+p[0]-x,origin.y+p[1]-y,origin.z+p[2]-z)<.00015,kind+" "+name);
    }
    assert.ok(model.far.corners<model.near.corners*.52);
    for(const [distance,size] of [[4,"near"],[65,"far"]]){
      const elbow=rig.bones[rig.B.foreArmR];
      elbow.rotation.x=0;skin.dress(rig,distance,1);
      const positions=skin.mesh.geometry.attributes.position,arr=positions.array;
      assert.equal(positions.count,model[size].corners);
      assert.ok(Math.abs(Math.min(...arr.filter((_,k)=>k%3===1)))<.001,kind+" sole contact");
      const rest=arr.slice();
      elbow.rotation.x=-1.173;skin.dress(rig,distance,2);
      assert.ok(arr.every(Number.isFinite));
      let moving=0;
      for(let j=0;j<arr.length;j+=3){
        if(Math.hypot(arr[j]-rest[j],arr[j+1]-rest[j+1],arr[j+2]-rest[j+2])>.07)moving++;
      }
      assert.ok(moving>55&&moving<positions.count*.25,kind+" "+size+" elbow "+moving);
    }
    skin.dispose();
    for(const m of rig.meshes)m.geometry.dispose();
    mat.dispose();
  }
});

test("the orchard hand stays beside the rail and the herdsman stops for directions along his round",()=>{
  for(const [worker,role,x,z,pace] of [
    ["picker","ranger",-5504.31,-3443.12,0],["herdsman","soldier",-5471.62,-3444,6.85],
  ]){
    const mat=y0(),rig=x0(heroLook({role,color:"Copper",face:"oval",hair:"crop"}),mat);
    const g={gen,time:0,player:{pos:new A(x-2,gen.ground(x-2,z),z)}};
    const position=new A(x,gen.ground(x,z),z);
    const p={worker,x,z,pace,rig,position,pose:new ja(rig,gn)};
    const tick=hollowWorker(g,p,mat),camp=new sceneKit.Group();
    camp.add(rig.root);
    assert.ok(p.speaker.active);
    let lo=z,hi=z;
    function step(){
      g.time+=.125;
      tick(.125);
      const v=rig.root.position;
      assert.equal(v.x,x);
      assert.equal(v.y,gen.ground(x,v.z));
      assert.ok(!bodies.blocked(x,v.z,undefined,v.y),worker+" at "+v.z);
      assert.ok(Number.isFinite(rig.bones[rig.B.head].rotation.x));
      lo=Math.min(lo,v.z);hi=Math.max(hi,v.z);
    }
    step();
    const stop=position.clone();
    p.spoke=g.time;
    for(let j=0;j<32;j++)step();
    assert.equal(position.distanceTo(stop),0);
    for(let j=0;j<271;j++)step();
    assert.equal(lo,z-pace);assert.equal(hi,z+pace);
    camp.remove(rig.root);
    assert.ok(!p.speaker.active);
    rig.root.traverse(child=>child.geometry?.dispose());mat.dispose();
  }
});

test("Washer’s Bridge carries a broad dry lane over the full brook with no step at either bank",()=>{
  const b=gen.survey.brook,t=b.heading*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  assert.ok(b.bank(b.x,b.z)<-3);
  for(const side of [-.9,-.6,0,.7,1.3,1.5])for(const direction of [1,-1]){
    let feet;
    for(let i=-150;i<=150;i++){
      const v=direction*i*.05,x=b.x+side*c+v*s,z=b.z+v*c-side*s;
      const y=gen.ground(x,z,feet);
      assert.ok(y>gen.waterAt(x,z),"dry at "+side+" / "+v);
      assert.ok(!bodies.blocked(x,z,undefined,y),"clear at "+side+" / "+v);
      if(feet!=null)assert.ok(Math.abs(y-feet)<.11,"step at "+side+" / "+v);
      if(Math.abs(v)<4.8)assert.ok(Math.abs(y-b.deckY)<.11,"deck at "+side+" / "+v);
      feet=y;
    }
  }
});

test("the Blue Cut switchback is a two-way walk to the upper yard beside the foreman’s stores",()=>{
  const {x,z}=gen.survey.brook;
  const haul=country.pasture.drives.find(d=>Math.hypot(d.points[0][0]-x-31.84,d.points[0][1]-z-10.154)<.05);
  assert.ok(haul&&haul.width>3);
  const a=haul.points[0],b=haul.points.at(-1);
  assert.ok(gen.ground(...b)-gen.ground(...a)>4);
  for(const side of [-.7,0,.7]){
    for(let i=1;i<haul.points.length;i++){
      const [x0,z0]=haul.points[i-1],[x1,z1]=haul.points[i];
      const length=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/length,dz=(z1-z0)/length;
      let feet;
      for(let j=0;j<=length;j+=.05){
        const u=x0+dx*j+side*dz,v=z0+dz*j-side*dx;
        const h=gen.ground(u,v,feet);
        assert.equal(bodies.blocked(u,v,undefined,h)?.mesh,undefined,"haul road at "+u+", "+v);
        if(feet!=null)assert.ok(Math.abs(h-feet)<.056,"clear grade in both directions");
        feet=h;
      }
    }
  }
});

test("stock rails stop actors on foot but leave a clear jump over the bars at the fold",()=>{
  for(const [x,z] of [[-5506.04,-3439.09],[-5473.6,-3428.14]]){
    const p=bodies.blocked(x,z),a=p.yaw*Math.PI/180;
    assert.equal(p.mesh,"Fold bars");
    for(const offset of [-.73,0,.73]){
      const u=x+offset*Math.cos(a),v=z-offset*Math.sin(a),h=gen.height(u,v);
      assert.equal(bodies.blocked(u,v,undefined,h),p);
      assert.equal(bodies.blocked(u,v,undefined,h+1.39),undefined);
      const rail=gen.ground(u,v,h+1.39)-h;
      assert.ok(rail>1&&rail<1.42,"usable rail height "+rail);
    }
  }
});

test("Bramble Watch has two distinct levels and a lockbox reachable only upstairs",()=>{
  const n=gen.survey.brook.watch,top=n.y+n.walk,site=fields.sites.get("watch-keeper");
  for(const z of [2.77,3.16,3.44])for(const direction of [1,-1]){
    let feet=direction>0?n.y:top;
    for(let i=0;i<=351;i++){
      const u=direction>0?-17+i*.05:.55-i*.05;
      const [x,y]=n.loc(u,z),next=gen.ground(x,y,feet);
      assert.equal(bodies.blocked(x,y,undefined,feet)?.mesh,undefined,"stair at "+u);
      assert.ok(Math.abs(next-feet)<.146,"steady step at "+u);
      feet=next;
    }
    assert.ok(Math.abs(feet-(direction>0?top:n.y))<.09);
  }
  for(const u of [-.57,0,.57])for(let i=-128;i<=118;i++){
    const v=i*.05,[x,z]=n.loc(u,v),low=gen.height(x,z);
    assert.ok(!bodies.blocked(x,z,undefined,low),"pass below at "+u+" / "+v);
    assert.equal(gen.ground(x,z,low),low);
    if(v>=-1.11&&v<=3.81){
      assert.ok(!bodies.blocked(x,z,undefined,top),"lookout at "+u+" / "+v);
      assert.equal(gen.ground(x,z,top),top);
    }
  }
  assert.equal(bodies.blocked(...n.loc(-1.25,4.32),undefined,top)?.mesh,"Watch trestle");
  assert.ok(!bodies.blocked(...n.loc(-1.25,4.32),undefined,top+1.15));
  assert.equal(bodies.blocked(...n.loc(-2.31,4.307),undefined,top+1.15)?.mesh,"Watch canopy");
  const landing=n.loc(-1.25,4.75);
  assert.equal(gen.ground(...landing,top),gen.height(...landing));
  assert.equal(bodies.blocked(n.x,n.z,top-.119)?.mesh,"Watch trestle");
  assert.equal(site.height,top);
  const reach=n.loc(1.167,3.192);
  assert.equal(fields.offer(...reach,bodies.blocked,n.y),undefined);
  assert.equal(fields.offer(...reach,bodies.blocked,top),site);
  assert.ok(fields.preview({...fields.record(site.id),yaw:n.turn+24}).issue);
});

test("the three ladders have usable landings and Southgate keeps a free aisle between desk and glass",()=>{
  const brook=gen.survey.brook,n=brook.tower,y=n.y+n.walk;
  assert.equal(brook.ladders.length,3);
  for(const l of brook.ladders){
    const {base,u,v,nx,nz,end,top}=l;
    const grip=(a,b,h,down=false,dir=-1)=>{
      const [x,z]=base.loc(a,b);
      return brook.grip(x,base.y+h,z,nx*dir,nz*dir,down);
    };
    assert.equal(grip(u,v+.527,.187),l);
    assert.equal(grip(u,v+.527,.187,false,1),undefined);
    assert.equal(grip(u+.86,v+.527,.187),undefined);
    assert.equal(grip(u,end+.45,top,true),l);
    assert.equal(grip(u,end+.45,top,true,1),undefined);
    const landing=base.loc(u,end);
    assert.equal(bodies.blocked(...landing,undefined,base.y+top),undefined);
    assert.ok(Math.abs(gen.ground(...landing,base.y+top)-base.y-top)<.011);
  }
  for(const u of [-.25,0,.25])for(let i=-6;i<48;i++){
    const [x,z]=n.loc(u,i*.05);
    assert.equal(bodies.blocked(x,z,undefined,y),undefined);
    assert.equal(gen.ground(x,z,y),y);
  }
  for(const p of [country.pasture.scope,country.pasture.desk]){
    assert.equal(bodies.blocked(p.x,p.z,undefined,y)?.mesh,p.mesh);
    assert.equal(bodies.blocked(p.x,p.z,undefined,gen.height(p.x,p.z))?.mesh===p.mesh,false);
  }
  assert.equal(bodies.blocked(...n.loc(-2.446,0),undefined,y)?.mesh,"Southgate watch");
  assert.equal(bodies.blocked(...n.loc(-2.446,0),undefined,y+1.23),undefined);
  assert.equal(bodies.blocked(...n.loc(0,-2.36),undefined,y+1.23)?.mesh,"Southgate watch");
  assert.equal(bodies.blocked(...n.loc(1.337,0),y+2.997)?.mesh,"Southgate watch");
});

test("the mine hoist can be worked on the landing and the loaded skip lowers if interrupted",()=>{
  const rig=country.pasture.hoist,{winch}=rig,h=gen.survey.brook.hoist;
  const l=gen.survey.brook.ladders.find(n=>n.base===h);
  const y=h.y+h.walk;
  assert.equal(winch.height,y);
  assert.ok(country.pasture.resources.includes(winch));
  assert.equal(winch.kind,4);assert.equal(winch.amount,2);
  assert.ok(Math.abs(gen.ground(winch.x,winch.z)-winch.height)>6);
  for(let v=-.54;v<1.53;v+=.04){
    const [x,z]=h.loc(l.u,v*h.scale);
    assert.equal(bodies.blocked(x,z,undefined,y),undefined);
    assert.equal(gen.ground(x,z,y),y);
  }
  assert.equal(bodies.blocked(...h.loc(0,0),undefined,y)?.mesh,"Ore headframe");
  assert.equal(bodies.blocked(...h.loc(-2.307*h.scale,0),undefined,y)?.mesh,"Ore headframe");
  assert.equal(bodies.blocked(...h.loc(-2.307*h.scale,0),undefined,y+1.23),undefined);
  const scenery=read("tools/aldmere/west/scenery.js").trim();
  assert.ok(source.includes(scenery));
  const animate=Function(scenery+"\nreturn westernHoist;")();
  const outside=new sceneKit.Group(),art={time:{value:0},load:key=>{
    assert.ok(meta.meshes[key],key);
    return new sceneKit.BoxGeometry();
  },material:()=>new sceneKit.Material()};
  const lift={...rig,winch:{...winch,part:{covered:false}}};
  const move=animate(sceneKit,art,outside,lift);
  const part=k=>outside.getObjectByName("Skip "+k);
  function frame(t,p,empty){
    art.time.value=t;lift.progress=p;lift.winch.part.covered=empty;
    move(h.x,h.z);
    const y=part("tub").position.y;
    assert.equal(y,part("ore").position.y);
    assert.ok(Math.abs((7.244-part("ropes").scale.y*4.747)-(y+1.64))<1e-6);
    return y;
  }
  assert.equal(frame(0,0,false),.857);
  const half=frame(1,.5,false);
  assert.ok(half>2.82&&half<2.96);
  assert.ok(frame(1.2,0,false)<half);
  for(let i=0;i<6;i++)frame(1.4+.2*i,0,false);
  assert.equal(part("tub").position.y,.857);
  assert.ok(part("ore").visible);
  frame(3,.94,false);
  const top=frame(3.1,0,true);
  assert.ok(Math.abs(top+1.285-h.walk/h.scale)<.1);
  assert.equal(frame(3.5,0,true),top);
  assert.ok(!part("ore").visible);
  assert.ok(part("wheels").rotation.x< -6&&part("drum").rotation.x>6);
  for(let i=0;i<13;i++)frame(4+.2*i,0,true);
  assert.equal(part("tub").position.y,.857);
  frame(185,0,false);
  assert.ok(part("ore").visible);
});

test("the old lime leaves a cart lane, the stile can be walked and its gate can be jumped",()=>{
  const {stile,bends:{lane}}=country.pasture;
  for(let v=-25;v<=37;v+=.23){
    for(const dx of [-1.12,0,1.12]){
      const [x,z]=lane.loc(lane.centre(v)+dx,v);
      assert.equal(bodies.blocked(x,z)?.mesh,undefined,"sunken lane "+dx+" at "+v);
    }
  }
  const a=stile.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const local=(u,v)=>[stile.x+u*c+v*s,stile.z+v*c-u*s];
  for(const direction of [1,-1]){
    for(const offset of [-1.113,-1.016,-.921,-.868,-.752])for(const step of [.036,.13,.258]){
      let h=gen.ground(...local(offset,1.9*direction)),onWood=false;
      for(let i=0;i*step<=3.8;i++){
        const [x,z]=local(offset,direction*(1.9-i*step));
        assert.equal(bodies.blocked(x,z,undefined,h)?.mesh,undefined,"tread "+offset+" at "+i);
        const y=gen.ground(x,z,h);
        assert.ok((y-h)/step<=1.3,"slope solver would slide off tread "+offset+" at "+i);
        if(Math.abs(y-stile.y-.75)<.061&&y-gen.height(x,z)>.16)onWood=true;
        h=y;
      }
      assert.ok(onWood);
    }
  }
  const gate=local(.61,0);
  assert.equal(bodies.blocked(...gate,undefined,gen.height(...gate)),stile);
  assert.equal(bodies.blocked(...gate,undefined,stile.y+1.53),undefined);
  assert.equal(bodies.blocked(...gate,stile.y+1.53),undefined);
});

test("Brackenford's market and writing table move with their houses and leave all quest sockets open",()=>{
  const {shop}=country.pasture,town=west.sites.get("greenhollow");
  const owner=west.owner(shop.sign),farm=west.owner(shop.stall);
  assert.equal(owner.mesh,"Translator");
  assert.equal(farm.mesh,"Open house");
  assert.equal(west.owner(shop.spill),farm);
  for(const page of shop.pages)assert.equal(west.owner(page),owner);
  const fittings=west.placed.filter(p=>meta.pasture.garthPieces.includes(p.mesh));
  const mask=west.collider(fittings);
  for(const [name,[u,v]] of Object.entries(villageSockets)){
    assert.equal(mask.blocked(town.x+u,town.z+v)?.mesh,undefined,name);
  }
  const bench=fittings.find(p=>p.mesh==="Writing bench");
  assert.equal(west.owner(bench),owner);
  assert.equal(bodies.blocked(bench.x,bench.z),bench);
  assert.equal(bodies.blocked(bench.x,bench.z,undefined,bench.y+.96),undefined);
});

test("the wagon route, alternate paths and authored resources stay traversable",()=>{
  const lodge=route.stops.find(s=>s.id==="whisperwood");
  const first=route.blocks.filter(t=>t.start<lodge.at).map(b=>[b.x,b.z]);
  const paths=[{name:"Wagon to Greenward",points:first},...Qe.chart.paths];
  for(const {name,points} of paths){
    let h;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z);
      if(d<.01)continue;
      const n=Math.ceil(d/.33);
      for(let j=1;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=gen.ground(a,b);
        const here=name+" near "+Math.round(a)+", "+Math.round(b);
        assert.ok(y+.09>=gen.waterAt(a,b),here+" flooded");
        assert.ok(!bodies.blocked(a,b),here+" obstructed");
        if(h!==undefined)assert.ok(Math.abs(y-h)<(d/n)*1.3+.04,here+" steep");
        h=y;
      }
    }
  }
  const fieldsHere=fields.sockets();
  assert.ok(fieldsHere.length>=50);
  for(const site of fieldsHere)assert.ok(gen.isWestern(site.x,site.z),site.id);
});

test("the wagon fork, mill and every new farm drive clear the real collision masks",()=>{
  const kit=country.pasture;
  const spawn=west.spawn("wagon"),start=Qe.starts.farm;
  assert.equal(spawn.x,start.x);assert.equal(spawn.z,start.z);
  assert.ok(Math.abs(start.yaw-Math.PI-spawn.yaw)<1e-5);
  assert.equal(start.pitch,spawn.pitch);
  const post=Qe.landmarks.find(p=>p.name==="Wagon camp");
  assert.ok(!bodies.blocked(post.x+post.post[0],post.z+post.post[1]));
  const mill=fields.sites.get("miller-store");
  assert.ok(Math.hypot(mill.x-kit.mill.x,mill.z-kit.mill.z)<10);
  assert.equal(mill.node.kind,"chest");
  const count=kit.lanes.length;
  assert.equal(count,country.roads.length+kit.drives.length);
  let length=0;
  for(const {points,name} of kit.lanes){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z);
      const n=Math.ceil(d/.21);
      for(let j=0;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        if(a> -4600||b> -2500||b< -3900)continue;
        if(j)length+=d/n;
        const here=(name??"farmyard")+" near "+Math.round(a)+", "+Math.round(b);
        assert.equal(bodies.blocked(a,b)?.mesh,undefined,here);
        assert.ok(gen.ground(a,b)>gen.waterAt(a,b),here+" flooded");
      }
    }
  }
  assert.ok(length>5100);
  // Owning an approach is different from owning an entire building. The
  // cart can pass down the middle while the side walls remain solid.
  const fold=kit.sets.find(p=>p.mesh==="Red fold");
  assert.equal(bodies.blocked(fold.x+3.32,fold.z),fold);
  for(let z=-6;z<=6;z+=.2){
    for(const x of [-.872,0,.872])assert.ok(!bodies.blocked(fold.x+x,fold.z+z));
  }
  for(const x of [-5500,-5495,-5484,-5479]){
    for(let z=-3437;z<=-3429;z+=.125)assert.ok(!bodies.blocked(x,z));
  }
});

test("Hollow Rest keeps the Grave-Reader, clear gate and sheltered approaches",()=>{
  const pin=Qe.landmarks.find(p=>p.name==="Hollow Rest");
  const reader=Qe.spawnGroups.find(g=>g.pool[0]==="grave_reader");
  const local=(u,v)=>({x:pin.x+u,z:pin.z+v,y:gen.ground(pin.x+u,pin.z+v)});
  assert.equal(pin.authored,true);
  assert.deepEqual([reader.x-pin.x,reader.z-pin.z],[16,-17]);
  assert.ok(!bodies.blocked(reader.x,reader.z));
  const court=country.pasture.sets.filter(p=>Math.hypot(p.x-pin.x,p.z-pin.z)<16);
  const chapel=court.find(p=>p.mesh==="Rest chapel");
  const gate=court.find(p=>p.mesh==="Lychgate");
  assert.equal(chapel.x,pin.x);
  assert.equal(gate.x,pin.x);
  assert.equal(bodies.blocked(chapel.x,chapel.z),chapel);
  for(const s of [-1,1]){
    assert.equal(bodies.blocked(gate.x+2.087*s,gate.z),gate);
    for(let i=-1;i<=1;i+=.1)assert.ok(!bodies.blocked(gate.x+.99*s,gate.z+i));
  }
  assert.ok(bodies.screened(local(0,-12),local(0,.1)));
  assert.ok(!bodies.screened(local(0,12),local(0,1.3)));
  const bench=court.find(p=>p.mesh==="Bench");
  assert.equal(bodies.blocked(bench.x,bench.z),bench);
  assert.equal(bodies.blocked(bench.x,bench.z,bench.y+1.5),undefined);
  const tent=west.placed.find(p=>p.mesh==="Scout tent"&&p.group==="scouts");
  // Same part of the sloped tent, one probe at the hem and another
  // above the edge. The camera clears it while the player goes around.
  assert.equal(bodies.blocked(-5499,-3223.5),tent);
  assert.equal(bodies.blocked(-5499,-3223.5,tent.y+1.62),undefined);
});

test("camp repairs, recovered colours and the village follow saved expedition steps",()=>{
  const kit=country.pasture;
  const items=west.placed.concat(kit.sets);
  const visible=(mesh,group)=>items.some(p=>!p.covered&&p.mesh===mesh&&(!group||p.group===group));
  const count=mesh=>items.filter(p=>!p.covered&&p.mesh===mesh).length;
  const original=items.map(p=>p.covered);
  try{
    kit.reflect({});
    assert.equal(kit.reflect({}),false);
    assert.ok(visible("Stolen colours","scouts")&&!visible("Hide repair","wagon"));
    assert.ok(!visible("Blue satchel")&&!visible("Wash line"));
    assert.ok(visible("Madder strip")&&visible("Market spill")&&!visible("Tasting cups"));
    assert.equal(count("Windblown page"),2);
    assert.equal(kit.reflect({pennant:true}),true);
    assert.equal(count("Stolen colours"),0);
    const flags={pennant:true,orders:true,supper:true,delivered:true,family:true};
    assert.equal(kit.reflect(flags),true);
    assert.ok(!visible("Stolen colours","scouts"));
    assert.equal(count("Stolen colours"),1);
    assert.ok(visible("Hide repair","wagon")&&visible("Supper place","wagon"));
    assert.ok(visible("Blue satchel")&&visible("Wash line"));
    assert.ok(!visible("Madder strip")&&!visible("Market spill")&&visible("Tasting cups"));
    assert.equal(count("Windblown page"),0);
    assert.equal(kit.reflect(JSON.parse(JSON.stringify(flags))),false);
    assert.equal(kit.reflect({}),true);
    assert.ok(visible("Stolen colours","scouts")&&!visible("Blue satchel"));
    assert.equal(count("Stolen colours"),1);
  }finally{
    items.forEach((p,i)=>{if(original[i]===undefined)delete p.covered;else p.covered=original[i];});
    bodies.refresh();
  }
});

test("the two Hollowbank jobs, seven errands and the witch investigation are independently resumable",()=>{
  const progress={done:{}};
  const tasks=()=>westernObjectives(JSON.parse(JSON.stringify(progress)));
  const active=id=>tasks().find(t=>t.id===id);
  function doSteps(list){
    for(const id of list.split(" ")){
      const step=active(id);
      assert.ok(step,id+" among "+tasks().map(t=>t.id).join(", "));
      assert.ok(expeditionPlaces[step.site],id);
      assert.ok(Number.isFinite(step.u)&&Number.isFinite(step.v),id);
      progress.done[step.id]=true;
    }
  }
  assert.equal(westernStory.errands.length,7);
  assert.equal(westernStory.main.length,19);
  doSteps("provisions brief scout3 scout1 scout2 pennant orders");
  assert.ok(active("medicine")&&active("bow")&&active("boar1"));
  doSteps("boar2 boar1 boar3 supper medicine drag");
  assert.ok(active("divert")&&active("sentry"));
  doSteps("torch sentry cache delivered blade bow letter maul heads child");
  assert.equal(westernScore(progress.done),0);
  doSteps("sawyer lookout arrows guards farmer sacks");
  assert.ok(westernScore(progress.done)>0&&!active("chief"));
  doSteps("raider");
  assert.equal(westernScore(progress.done),100);
  doSteps("chief family nell translate mayor knocks drain brace tavi reunited");
  doSteps("wolf1 wolf3 wolf2 leader hunters badges");
  assert.ok(active("badge"));
  for(const job of westernStory.errands){
    assert.ok(active(job.id+"0"));
    doSteps(job.steps.map((_,i)=>job.id+i).join(" "));
  }
  doSteps("badge");
  progress.done.failed=true;
  assert.ok(active("retry")&&!active("safe"));
  delete progress.done.failed;
  assert.equal(active("safe").spare,true);
  doSteps("safe thorn thread runa taut pegs kit window moths baskets lure trap");
  assert.ok(active("pin")&&active("winch")&&active("shield"));
  doSteps("shield brood2 brood1 tern torn guardian mila winch olin pillar anchor");
  assert.ok(active("widow").boss&&active("widow").spider);
  doSteps("widow rendezvous sheet cut hem orren plate talk board");
  assert.equal(active("arch").site,"brook");
  doSteps("arch post spring voice voices hag home");
  assert.deepEqual(tasks(),[]);
  assert.ok(westernEnds.every(id=>progress.done[id]));
});

test("a version-two family moves once, preserving the original save and Hand records",()=>{
  const key="aldmere.family.v1",v=Qe.legacy.vistas[2],mill=Qe.legacy.vistas[0];
  const old=Qe.legacy.spawnGroups[0],moved=Qe.spawnGroups[0];
  const player=(name,x,z)=>({profile:{name,id:name,backstory:"farm",role:"soldier"},
    state:{x,z,level:12,coins:893,main:"sword",skills:["strike"],trail:[],boxes:{}}});
  const snapshot={version:1,worldVersion:2,purse:64,talentTrialFunded:true,turned:["hunt"],vault:{},nodes:{},
    hands:[player("Ash",v.x,v.z),player("Oak",mill.x+64,mill.z-286),player("Reed",Qe.legacy.start.x,Qe.legacy.start.z)],
    souls:{[old.x+","+old.z+"/0"]:{owner:"Ash",type:old.pool[0],level:old.lv[0],zone:old.zone}}};
  const wild="wild/-4500,-4322/0",trail="trail/-4510,-4341";
  snapshot.souls[wild]={owner:"Oak",type:"boar",level:3,zone:"greenhollow"};
  snapshot.souls[trail+"/0"]={owner:"Reed",type:"boar",level:4,zone:"greenhollow"};
  snapshot.souls["4896,-4736/0"]={owner:"Reed",type:"ram",level:1,zone:"frostpeak"};
  snapshot.champions={[wild]:true};
  snapshot.robbed={[wild]:true};
  const timer=Date.now()+30_000,building=Qe.legacy.landmarks[0];
  snapshot.nodes={[trail]:timer,[building.x+","+building.z+"/1"]:timer};
  snapshot.hands[0].state.discoveries={[trail]:true};
  snapshot.hands[1].state.discoveries={[trail]:true};
  const before=JSON.stringify(snapshot);
  storage.set(key,before);
  setupFamilyData();
  const family=save();
  assert.equal(family.worldVersion,3);
  assert.equal(storage.get(key+".before-continent"),before);
  assert.deepEqual(family.turned,["hunt"]);
  assert.equal(family.souls[moved.x+","+moved.z+"/0"].owner,"Ash");
  const field=fieldPacks(gen);
  const keys=new Set(field.map(p=>(p.key??p.x+","+p.z)+"/0"));
  assert.equal(Object.keys(family.souls).length,4);
  for(const key of Object.keys(family.souls))assert.ok(keys.has(key),key);
  const [champion]=Object.keys(family.champions);
  assert.equal(family.souls[champion].owner,"Oak");
  assert.ok(family.robbed[champion]);
  const ram=field.find(p=>p.arrival==="ram/0");
  assert.equal(family.souls[ram.x+","+ram.z+"/0"].type,"ram");
  const [visit]=Object.keys(family.hands[0].state.discoveries);
  assert.notEqual(visit,trail);
  assert.equal(family.nodes[visit],timer);
  assert.equal(family.nodes[Qe.landmarks[0].x+","+Qe.landmarks[0].z+"/1"],timer);
  assert.ok(family.hands[1].state.discoveries[visit]);
  const hill=Qe.chart.wings;
  const targets=[Qe.vistas[2],{x:hill.x+64,z:hill.z-286},Qe.start];
  for(const [i,{state}] of family.hands.entries()){
    assert.equal(state.x,targets[i].x);
    assert.equal(state.z,targets[i].z);
    assert.equal(state.coins,893);assert.equal(state.level,12);assert.equal(state.main,"sword");
    assert.deepEqual(state.skills,["strike"]);
  }
  const next=JSON.stringify(family);
  migrateContinent();
  assert.equal(JSON.stringify(family),next);
  assert.equal(storage.get(key),next);
  assert.equal(storage.get(key+".before-continent"),before);
});
