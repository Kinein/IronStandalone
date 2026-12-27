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
const {Qe,gen,liveLandscape,westernStory,westernObjectives,westernScore,westernEnds,expeditionPlaces,
  setupFamilyData,migrateContinent,save,fieldPacks,quests}=Function("window","document","localStorage",source+
  "\nreturn {Qe,gen:new Oo(),liveLandscape,westernStory,westernObjectives,westernScore,westernEnds,expeditionPlaces,setupFamilyData,migrateContinent,fieldPacks,quests,save:()=>family};")(
    {addEventListener(){}},{getElementById(){return {hidden:true};}},{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)});
const payload=page.match(/<script id="western-scenes"[^>]*>([^<]+)/)[1];
const unpack=encoded=>gunzipSync(Buffer.from(encoded,"base64"));
const raw=unpack(payload);
const meta=JSON.parse(raw.toString("utf8",4,4+raw.readUInt32LE(0)));
const {map}=JSON.parse(unpack(preview.match(/JSON\.parse\(await decode\("([A-Za-z0-9+/=]+)"\)\)/)[1]));
const {route,west,fields,bodies}=liveLandscape.assemble(gen,meta);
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
  assert.ok(fieldsHere.length>=49);
  for(const site of fieldsHere)assert.ok(gen.isWestern(site.x,site.z),site.id);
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
