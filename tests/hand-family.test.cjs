const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

// Load the shipped standalone game. Only the DOM, disk and renderer are replaced.
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const moduleBody = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const runtime = new vm.Script(moduleBody.slice(0, moduleBody.indexOf("function boot(){")) + `
  setupFamilyData();
  globalThis.api = {family, HeroSave, restoreHero, clearFamilySaves, Player:vl, Combat:xl, Game:W0, Solids:Rl, Mesh:we, Box:dn, Spawns:yl, Gen:Oo, Group:_t, Vector:A,
    LastMoments, memoryActor, ReplayWorld, RidingHorse, makeGlider, Memorials, memorialDetails, livingHands, replayCache, HeroPortrait, Mob:ar, deathClip:er[0],
    withinHandReach, createWindowRoom, placeHand, buildBoarbackDen, Camera:Nt,
    streamWalks, visitPoint, vistaLocal, vistaPath,
    trailsNear, footRunSpeed, Terrain:Go, trailModel, chunkSize:at,
    TombstoneGuide, minimapGraves, graveText,
    mailboxSites, nearestMapSite, minimapBearing, setupFamilyWorld, exploreLocation, discoverySites, surveyFor,
    atlasZone, atlasRegions, activeLocation, heroLook, quests, worldLimit, createTerrain, terrainWorker, props:a0, enemies:ju, atlasProjection, atlasPoint, worldFrame, chartSketches, chartInks, RegionAtlas,
    recipes, craftAtStation, changeHeldItem, get handGraphs(){return handGraphs;}, talentMaps, skillRoute, talentInfo, zoomTalents, availablePoints,
    abilityProblem,applyAbilities,
    spentPoints, purchaseSkill, resetSkills, levelXp:pl, combatXp:jp, credit,
    ActionBar, castHandAction, advanceFieldCast, releaseSouls, terrain:Qe,
    isSpecialEnemyType, tickHand, handSummary, gliderCruise, CharacterSwitcher,
    acquire:(mob,hand)=>ar.prototype.engage.call(mob,hand,false)};
`);

function fixture(savedFamily) {
  const elements = new Map(), storage = new Map();
  if(savedFamily)storage.set("aldmere.family.v1",JSON.stringify(savedFamily));
  const classList = {add(){},remove(){},toggle(){}};
  const element = () => ({hidden:true, children:[], dataset:{}, style:{}, classList,
    setAttribute(){},getContext:()=>({fillRect(){},strokeRect(){},fillText(){}}),toDataURL:()=>"",
    append(...items){this.children.push(...items);}, replaceChildren(){this.children=[];}, focus(){}});
  const document = {body:{classList},createElement:element,querySelectorAll:()=>[],getElementById(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  }};
  const listeners = {};
  const window = {addEventListener(type,handler){listeners[type]=handler;}};
  const context = vm.createContext({document,window,console,setTimeout:fn=>fn(),innerWidth:1280,innerHeight:800,
    matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},
    localStorage:{get length(){return storage.size;},key:i=>[...storage.keys()][i]??null,
      getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)}});
  runtime.runInContext(context);
  const api=context.api;
  const noop=()=>{};
  const game={time:30,gen:new api.Gen(),scene:new api.Group(),switcher:{},atHome:false,mobs:[],interactables:[],
    canvas:{focus:noop},ui:{slots:{},inventory:{render:noop},loot:{close:noop}},terrain:{update:noop},familyWorld:{refresh:noop},
    chat:noop,error:noop,setTarget:noop,requestTile:noop,updateLandmarks:noop};
  function recruit(id,role){
    const record={version:1,profile:{id,name:id,role,color:"Silver",face:"angular",hair:"crop"},state:{level:5}};
    api.family.hands.push(record);
    return record;
  }
  function possess(record){
    const hand=new api.Player(game,record.profile);
    api.restoreHero(hand,record);
    game.profile=record.profile;game.player=hand;game.heroSave=new api.HeroSave(record);
    return hand;
  }
  return {api,game,recruit,possess,storage,listeners,context};
}

test("the western walk uses the Hand's actual gear and locomotion without moving the campaign player",()=>{
  const {api,game,context,recruit,possess}=fixture();
  const preview=Object.create(api.HeroPortrait.prototype);
  preview.scene=new api.Group();
  const pack=vm.runInContext("westernTraveller",context);
  for(const [role,race,weapon] of [["wizard","dwarf","wand"],["soldier","human","sword"],["ranger","elf","bow"]]){
    const record=recruit(role,role);
    record.profile.race=race;
    record.state.main=weapon;
    const active=possess(record);
    preview.material=active.material;
    const before=JSON.stringify(record),position=active.pos.clone(),parent=active.root.parent;
    const snapshot=structuredClone(pack(preview,record,active));
    assert.deepEqual(snapshot.bones.map(b=>b.name),[...active.rig.names]);
    assert.equal(snapshot.scale,active.rig.meta.H);
    assert.ok(snapshot.parts.length>=active.rig.meshes.length+active.rig.wearables.length+1);
    for(const part of snapshot.parts){
      assert.ok(part.position.length&&part.position.every(Number.isFinite));
      assert.ok(part.matrix.every(Number.isFinite));
    }
    for(const id of ["idle","walk","run","sprint"]){
      const {samples,frames,cycle}=snapshot.clips[id];
      assert.equal(frames.length,samples*(4*snapshot.bones.length+3));
      assert.ok(frames.every(Number.isFinite)&&cycle>0);
    }
    assert.notDeepEqual(snapshot.clips.run.frames,snapshot.clips.sprint.frames);
    assert.equal(pack(preview,record,null).parts.length,snapshot.parts.length);
    assert.equal(JSON.stringify(record),before);
    assert.ok(position.equals(active.pos));
    assert.equal(active.root.parent,parent);
    assert.equal(game.player,active);
    assert.equal(Object.hasOwn(snapshot,"state"),false);
  }
});

test("death fixes the memorial and releases only this Hand's souls even without replay storage",()=>{
  const {api,game,recruit,possess,storage}=fixture();
  const record=recruit("Ash","soldier"),other=recruit("Oak","wizard");
  Object.assign(record.state,{createdAt:1700000000000,playSeconds:3661});
  const hand=possess(record);
  const noop=()=>{};
  Object.assign(game,{fx:{ward:noop},spawns:{points:[]},input:{unlock:noop,keys:new Set()},lab:{},
    memorials:{recorder:new api.LastMoments()},onPlayerDeath:api.Game.prototype.onPlayerDeath});
  Object.assign(game.ui,{toggleMap:noop,toggleHelp:noop,togglePanel:noop,showDeath:noop});
  game.ui.inventory.toggle=noop;
  api.family.souls={one:{owner:"Ash"},two:{owner:"Oak"}};
  hand.coins=4;hand.inventory.add("wayleaf",1);
  hand.root.position.copy(hand.pos);
  hand.die(hand);
  hand.revive(0,0);assert.ok(hand.dead);
  const saved=JSON.parse(storage.get("aldmere.family.v1"));
  const state=saved.hands[0].state;
  assert.ok(state.dead&&state.diedAt>=state.createdAt);
  assert.equal(state.deathCause,"Poison");
  assert.equal(state.level,5);assert.equal(state.hp,0);assert.equal(state.coins,0);
  assert.ok(!state.bag.some(Boolean));assert.deepEqual(state.worn,{});
  assert.equal(api.memorialDetails(record)[2],"Playtime 01:01:01");
  assert.equal(saved.souls.one.owner,null);assert.equal(saved.souls.two.owner,"Oak");
  assert.deepEqual([...api.livingHands()],[other]);
  assert.equal(api.replayCache.get("Ash").enemy,null);
  assert.equal(state.frames,undefined);
  // A stale autosave cannot move a grave or restore a dead Hand.
  hand.pos.x+=50;hand.dead=false;hand.hp=100;
  game.heroSave.write(hand);
  assert.deepEqual(JSON.parse(storage.get("aldmere.family.v1")),saved);
  const loaded=fixture(saved);
  assert.equal(loaded.api.livingHands().length,1);
  assert.equal(loaded.api.livingHands()[0].profile.id,"Oak");
  const chooser={game:loaded.game,close:noop};
  loaded.game.profile=other.profile;
  loaded.api.CharacterSwitcher.prototype.choose.call(chooser,"Ash");
  assert.equal(chooser.flight,undefined);
});

test("replay interpolates independent poses for the Hand and lethal creature and cleans them up",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Elm","ranger"),hand=possess(record);
  const {x,z}=hand.pos;
  const boar=new api.Mob(game,"boar",4,null,x+2,z),other=new api.Mob(game,"boar",4,null,x-2,z);
  game.mobs.push(other,boar);
  const recorder=new api.LastMoments();
  for(let i=0;i<140;i++){
    game.time+=.1;
    hand.pos.z+=.05;hand.root.position.copy(hand.pos);
    hand.anim.update(.1,{grounded:true,speed:5});
    boar.root.position.z+=.05;
    boar.rig.bones[0].rotation.x=i%2?.4:-.4;
    recorder.sample(game);
  }
  hand.dead=true;hand.anim.playFull(api.deathClip,{dir:1,side:-1});
  const clip=recorder.finish(game,boar);
  clip.worn=hand.equipment;
  assert.ok(clip.duration<=10&&clip.duration>9.8);
  assert.equal(recorder.frames.length,0);
  const [a,b]=clip.frames;
  assert.equal(a.enemy.at[0],x+2);
  assert.notDeepEqual(a.hero.q,b.hero.q);
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{material:hand.material,scene:new api.Group()});
  const hero=api.memoryActor(game,preview,record,clip),enemy=api.memoryActor(game,preview,record,clip,true);
  hero.render(a.hero,b.hero,0,-1);
  enemy.render(a.enemy,b.enemy,0);
  assert.ok(Math.abs(enemy.rig.bones[0].rotation.x)>.39);
  const aBones=hero.rig.bones.map(bone=>bone.quaternion.clone());
  hero.render(a.hero,b.hero,1,-1);
  const joint=hero.rig.bones.findIndex((bone,i)=>bone.quaternion.angleTo(aBones[i])>.08);
  assert.ok(joint>=0,"Playback should reproduce the changing walk pose");
  const bJoint=hero.rig.bones[joint].quaternion.clone();
  hero.render(a.hero,b.hero,.5,-1);
  enemy.render(a.enemy,b.enemy,.5);
  const blended=hero.rig.bones[joint].quaternion;
  const expected=aBones[joint].clone().slerp(bJoint,.5);
  assert.ok(blended.angleTo(expected)<.001);
  assert.ok(blended.angleTo(aBones[joint])>.04);
  assert.ok(Math.abs(enemy.rig.bones[0].rotation.x)<1e-6);
  assert.equal(hero.root.position.z,(a.hero.at[2]+b.hero.at[2])/2);
  assert.equal(enemy.root.position.z,(a.enemy.at[2]+b.enemy.at[2])/2);
  hero.render(b.hero,b.hero,0,1.3);
  assert.notEqual(hero.root,hand.root);assert.notEqual(enemy.root,boar.root);
  assert.equal(game.mobs.length,2);
  hero.dispose();enemy.dispose();
  assert.equal(hero.root.parent,null);assert.equal(enemy.root.parent,null);
});

test("tombstone layer groups overlapping graves and shows their causes outside a visitor's survey",()=>{
  const {api,game,recruit,possess}=fixture();
  const a=recruit("Elm","wizard"),b=recruit("Oak","soldier");
  Object.assign(a.state,{dead:true,x:1100,z:1000,deathCause:"Wild Boar"});
  Object.assign(b.state,{dead:true,x:1101,z:1000,deathCause:"Poison"});
  possess(recruit("Visitor","ranger"));
  const atlas={sheet:{},frame:api.worldFrame,contains:()=>true};
  const guide=new api.TombstoneGuide({atlas,mapCss:640});
  assert.equal(guide.sites.length,2);
  assert.equal(guide.marks().length,0);
  assert.equal(api.surveyFor(game).uncovered(1100,1000),false);
  guide.enabled=true;
  const [mark]=guide.marks();
  assert.equal(mark.sites.length,2);
  const point={u:mark.x/640,v:mark.y/640};
  assert.equal(guide.at(point),mark);
  const text=api.graveText(mark.sites);
  assert.match(text,/Elm.*\nKilled by Wild Boar/);assert.match(text,/Oak.*\nKilled by Poison/);
  assert.equal(api.surveyFor(game).uncovered(1100,1000),false);
  guide.enabled=false;assert.equal(guide.at(point),undefined);
  atlas.sheet={};atlas.contains=site=>site.record===a;guide.enabled=true;
  assert.equal(guide.marks()[0].sites.length,1);
  atlas.editing=true;assert.equal(guide.marks().length,0);
});

test("minimap marks nearby graves independently of the layer and omits distant graves",()=>{
  const {api,recruit}=fixture();
  const a=recruit("Ash","soldier"),b=recruit("Yew","ranger");
  Object.assign(a.state,{dead:true,x:0,z:0});
  Object.assign(b.state,{dead:true,x:55,z:0});
  const guide=new api.TombstoneGuide({});
  assert.equal(guide.enabled,false);
  const close=api.minimapGraves(guide.sites,{x:0,z:0},1.8,98,{x:0,y:-18});
  assert.equal(close.length,2);
  assert.ok(close.every(m=>Math.hypot(m.x,m.y)>=17));
  assert.ok(Math.hypot(close[0].x,close[0].y+18)>20);
  assert.match(api.graveText(close[0].sites),/Cause unknown/);
  const far=api.minimapGraves(guide.sites,{x:500,z:0},1.8,98);
  assert.equal(far.length,0);
});

test("a spirit has one normal jump, consumes Space, and never invokes Hand movement or abilities",()=>{
  const {api,game,recruit,possess}=fixture();
  const hand=possess(recruit("Mist","ranger"));
  const origin=hand.pos.clone(),root=new api.Group(),states=[];
  const view={origin,pos:origin.clone(),lift:0,vy:0,airT:0,model:{rig:{root}},anim:{update(dt,st){states.push(st);}}};
  const noop=()=>{};
  Object.assign(game,{input:{jump:true,drop:true,state:()=>({jump:true,fwd:true})},camRig:{yaw:0,update:noop},
    camera:{position:origin},sky:{mesh:new api.Group()},pool:{pump:noop},renderer:{render:noop}});
  const ghost=Object.assign(Object.create(api.Memorials.prototype),{g:game,spirit:view,refresh(){}});
  const step=()=>api.Memorials.prototype.frame.call(ghost,.05);
  step();
  assert.ok(states[0].jump&&!states[0].grounded&&root.position.y>origin.y);
  assert.ok(!game.input.jump&&!game.input.drop);
  const vy=view.vy;
  game.input.jump=true;step();
  assert.ok(view.vy<vy&&!states[1].jump);
  for(let i=0;i<16;i++)step();
  assert.ok(states.at(-1).grounded);
  assert.equal(view.lift,0);assert.equal(view.vy,0);
  assert.equal(states.filter(s=>s.jump).length,1);
  assert.ok(!states.some(s=>s.glide||s.climb||s.roll));
  assert.deepEqual(hand.pos,origin);
  assert.ok(!hand.glide&&!hand.casting&&!hand.mount);
  game.input.jump=true;step();assert.ok(view.lift>0);
});

test("a recorded zone owns its actors, corpses, statuses and gathering history",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Elm","ranger"),hand=possess(record);
  const {x,z}=hand.pos;
  const corpse=new api.Mob(game,"boar",4,null,x+6,z);
  const killer=new api.Mob(game,"boar",4,null,x+2,z);
  const bystander=new api.Mob(game,"boar",4,null,x+40,z);
  Object.assign(corpse,{dead:true,lootable:true,looted:false});
  game.mobs.push(corpse,killer,bystander);
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{material:hand.material,scene:new api.Group()});
  game.familyWorld=api.setupFamilyWorld(game,preview);
  const recorder=new api.LastMoments();
  game.memorials={stones:new Map(),refresh(){},recorder};
  game.familyWorld.refresh();
  const herb=game.interactables.find(item=>item.kind===2);
  hand.root.position.copy(hand.pos);
  hand.ailments.poison=3;hand.target=killer;hand.cd.roll=4;
  recorder.sample(game);
  api.family.nodes[herb.key]=Date.now()+60000;
  game.familyWorld.refresh();
  corpse.looted=true;hand.ailments.poison=0;hand.cd.roll=0;
  game.mobs.splice(2,1);game.time+=.1;
  recorder.beforeDeath(game,killer);
  hand.dead=true;hand.anim.playFull(api.deathClip,{dir:1,side:-1});
  const clip=structuredClone(recorder.finish(game,killer));
  assert.equal(clip.version,2);
  const [a,b]=clip.frames;
  assert.equal(a.mobs.length,3);assert.equal(b.mobs.length,2);
  assert.equal(a.hero.target,killer.id);
  assert.equal(a.hero.ailments.poison,3);assert.equal(a.hero.cooldowns.roll,4);
  assert.equal(a.mobs[0].pose.looted,false);assert.equal(b.mobs[0].pose.looted,true);
  assert.ok(a.local.objects.some(n=>n.key===herb.key));
  assert.ok(!b.local.objects.some(n=>n.key===herb.key));
  assert.equal(b.hero.hp,0);
  const scene=new api.ReplayWorld();
  const hero=api.memoryActor(scene,preview,record,clip);
  Object.assign(scene,{hero,clip,record,preview,model:game.familyWorld.model,fx:{render(){},ring:{update(){}},dispose(){}}});
  const liveChildren=[...game.scene.children];
  scene.seek(0);
  assert.equal(scene.objects.get(herb.key).parent,scene.scene);
  assert.ok(scene.objects.get(herb.key).visible);
  assert.ok(scene.actors.get(bystander.id).root.visible);
  assert.notEqual(scene.actors.get(corpse.id).root,corpse.root);
  scene.seek(b.time);
  assert.ok(!scene.objects.get(herb.key).visible);
  assert.ok(!scene.actors.get(bystander.id).root.visible);
  scene.dispose();
  assert.equal(scene.scene.children.length,0);
  assert.deepEqual([...game.scene.children],liveChildren);
  assert.ok(corpse.looted&&killer.root.visible);
});

test("a non-combat death preserves vertical velocity, orientation and traversal before reset",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Sky","ranger"),hand=possess(record);
  const recorder=new api.LastMoments();
  hand.grounded=false;hand.jumped=true;hand.vel.x=4;hand.vy=2;
  hand.pos.y+=5;hand.root.position.copy(hand.pos);
  hand.root.rotation.y=.4;
  recorder.sample(game);
  hand.pos.x+=.4;hand.pos.y+=.08;hand.root.position.copy(hand.pos);
  hand.root.rotation.y=1.2;hand.vy=-.4;game.time+=.1;
  recorder.beforeDeath(game);
  hand.vy=0;hand.grounded=true;hand.dead=true;
  hand.anim.playFull(api.deathClip,{dir:-1,side:1});
  const clip=structuredClone(recorder.finish(game));
  const [a,b]=clip.frames;
  assert.equal(clip.enemy,null);
  assert.equal(a.hero.jumping,true);assert.equal(b.hero.grounded,false);
  assert.deepEqual(b.hero.velocity,[4,-.4,0]);
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{scene:new api.Group()});
  const actor=api.memoryActor(game,preview,record,clip);
  actor.render(a.hero,b.hero,.5,-1,.1);
  assert.ok(Math.abs(actor.root.position.y-a.hero.at[1]-.07)<1e-6);
  assert.ok(Math.abs(actor.root.rotation.y-.8)<1e-6);
  actor.render(b.hero,b.hero,0,1.9);
  assert.ok(actor.rig.bones.every(b=>b.quaternion.toArray().every(Number.isFinite)));
  actor.dispose();
});

test("a mounted Hand and deployed glider use disposable replay models",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Elm","ranger"),hand=possess(record);
  const horse=hand.mount=new api.RidingHorse();
  game.scene.add(horse.root);
  const recorder=new api.LastMoments();
  hand.root.position.copy(hand.pos);horse.root.position.copy(hand.pos);
  horse.root.rotation.y=.5;horse.reinPoints.setXYZ(0,1,2,3);
  recorder.sample(game);
  horse.root.rotation.y=1.5;horse.reinPoints.setXYZ(0,2,3,4);
  game.time+=.1;recorder.sample(game);
  hand.mount=null;
  hand.glider=api.makeGlider();game.scene.add(hand.glider);
  hand.glider.position.set(1,2,3);
  game.time+=.1;recorder.sample(game);
  hand.glider.visible=false;
  game.time+=.1;hand.dead=true;
  hand.anim.playFull(api.deathClip,{dir:1,side:-1});
  const clip=structuredClone(recorder.finish(game));
  const [a,b,c]=clip.frames;
  assert.equal(a.hero.horse.reins[0],1);assert.equal(b.hero.horse.reins[0],2);
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{scene:new api.Group()});
  const stage={scene:new api.Group()};
  const actor=api.memoryActor(stage,preview,record,clip);
  const base=stage.scene.children.length;
  actor.render(a.hero,b.hero,.5,-1);
  const replayHorse=stage.scene.children.at(-1);
  assert.notEqual(replayHorse,horse.root);
  assert.ok(Math.abs(replayHorse.rotation.y-1)<1e-6);
  actor.render(c.hero,c.hero,0,-1);
  assert.ok(!replayHorse.visible);
  const sail=stage.scene.children.at(-1);
  assert.notEqual(sail,hand.glider);assert.equal(sail.position.y,2);
  assert.ok(sail.visible&&!hand.glider.visible);
  actor.dispose();
  assert.ok(base>0);assert.equal(stage.scene.children.length,0);
  assert.equal(horse.root.parent,game.scene);
  horse.dispose();
});

test("original two-actor replays still render without a zone, lighting or velocity track",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Elm","ranger"),hand=possess(record);
  const boar=new api.Mob(game,"boar",4,null,hand.pos.x+2,hand.pos.z);
  game.mobs.push(boar);
  hand.root.position.copy(hand.pos);
  hand.rig.bones[hand.rig.B.head].rotation.z=.6;
  const recorder=new api.LastMoments();
  const {hero,mobs}=recorder.sample(game);
  const old=({q,p,at,rotation,drawn,main,off})=>({q,p,at,rotation,drawn,main,off});
  const clip={duration:0,fall:{name:api.deathClip,dir:1,side:1},worn:hand.equipment,
    frames:[{time:0,hero:old(hero),enemy:old(mobs[0].pose)}],
    enemy:{name:boar.name,type:boar.typeId,scale:boar.root.scale.x}};
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{scene:new api.Group()});
  const player=api.memoryActor(game,preview,record,clip),enemy=api.memoryActor(game,preview,record,clip,true);
  player.render(clip.frames[0].hero,null,0,-1);
  assert.ok(Math.abs(player.rig.bones[hand.rig.B.head].rotation.z-.6)<1e-6);
  player.render(clip.frames[0].hero,null,0,1.8);
  enemy.render(clip.frames[0].enemy,null,0);
  assert.ok(player.rig.bones.every(b=>b.quaternion.toArray().every(Number.isFinite)));
  assert.deepEqual(enemy.root.position,boar.root.position);
  player.dispose();enemy.dispose();
});

test("old graves do not invent dates and replay activation requires physical proximity",()=>{
  const {api,game,recruit,possess}=fixture();
  const grave=recruit("Stone","soldier");grave.state.dead=true;
  const p=possess(recruit("Visitor","wizard"));
  const view=new api.Memorials(game,{});
  const stone={position:p.pos.clone(),record:grave};
  view.stones.set("Stone",stone);
  assert.equal(view.unavailable(stone),"No recording");
  assert.deepEqual([...api.memorialDetails(grave)],["Created Unknown","Died Unknown","Playtime unknown"]);
  grave.state.diedAt=Date.now();
  assert.equal(view.nearby()[0],stone);assert.equal(view.unavailable(stone),null);
  game.mobs.push({target:p,state:"combat"});
  assert.equal(view.unavailable(stone),"Leave combat to watch");
  p.pos.z+=6;assert.equal(view.nearby().length,0);
  view.spirit={pos:stone.position};assert.equal(view.nearby()[0],stone);
});

test("possessing a parked Hand restores health, effects and active time",()=>{
  const {api,game,recruit,possess,storage}=fixture();
  const record=recruit("Scout","ranger"), hand=possess(record);
  Object.assign(record.state,{createdAt:1700000000000,playSeconds:3661.75});
  hand.skills=["stealth"];hand.stealth=true;hand.hp=.45;hand.ailments.poison=12;
  hand.gcd=.6;hand.cd.stealth=.7;
  assert.ok(game.heroSave.write(hand));
  game.time+=800;
  const returned=possess(record);
  assert.equal(returned.hp,.45);assert.equal(returned.ailments.poison,12);
  assert.ok(returned.stealth);assert.equal(returned.gcd,.6);assert.equal(returned.cd.stealth,.7);
  api.tickHand(game,returned,{},.1);
  assert.equal(returned.wake,Infinity);assert.ok(returned.hp<.45);
  api.tickHand(game,returned,{fwd:true},.1);assert.equal(returned.wake,7.9);
  const loaded=fixture(JSON.parse(storage.get("aldmere.family.v1")));
  const parked=loaded.api.livingHands()[0];
  const restored=loaded.possess(parked);
  assert.equal(parked.state.playSeconds,3661.75);
  const room=loaded.api.createWindowRoom(loaded.game,()=>{});
  room.refresh();
  assert.equal(room.stations.find(s=>s.handId==="Scout").detail,"Level 5 Ranger · Playtime 01:01:01");
  parked.state.playSeconds+=.5;
  assert.ok(loaded.game.heroSave.write(restored));
  room.refresh();
  assert.equal(room.stations.find(s=>s.handId==="Scout").detail,"Level 5 Ranger · Playtime 01:01:02");
});

test("clearing saves removes family data and prevents a pending save from restoring it",()=>{
  const {api,game,recruit,possess,storage}=fixture();
  const hand=possess(recruit("Oak","soldier"));
  const backup="aldmere.family.v1.old-island",legacy="aldmere.character.v1.legacy";
  storage.set(backup,"backup");
  storage.set(legacy,"legacy");
  storage.set("aldmere.graphics.v1","graphics");
  storage.set("other-app","unrelated");
  assert.ok(game.heroSave.write(hand));

  api.clearFamilySaves();
  assert.equal(game.heroSave.write(hand),false);
  assert.deepEqual([...storage], [["aldmere.graphics.v1","graphics"],["other-app","unrelated"]]);
});

test("replacing a weapon returns both displaced items or leaves a full bag untouched",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Forge Hand","soldier");
  Object.assign(record.state,{main:"sword",off:"shield"});
  const hand=possess(record);
  const greatsword={itemId:"greatsword",quantity:1};
  hand.inventory.slots.fill({itemId:"trail_boots",quantity:1});
  hand.inventory.slots[0]=greatsword;

  assert.equal(api.changeHeldItem(game,"Weapon",0),false);
  assert.equal(hand.inventory.slots[0],greatsword);
  assert.deepEqual([hand.gear.mh,hand.gear.oh],["sword","shield"]);

  hand.inventory.slots[1]=null;
  assert.equal(api.changeHeldItem(game,"Weapon",0),true);
  const reloaded=possess(record);
  assert.deepEqual([reloaded.gear.mh,reloaded.gear.oh],["greatsword",null]);
  assert.equal(reloaded.inventory.slots[0].itemId,"sword");
  assert.equal(reloaded.inventory.slots[1].itemId,"shield");
});

test("dungeon extraction moves both Hands only after five uninterrupted seconds",()=>{
  const {api,game,recruit,possess,storage}=fixture();
  const caster=recruit("Elm","wizard"),patient=recruit("Ash","soldier");
  const den=api.terrain.landmarks.find(site=>site.name==="Boarback Den");
  Object.assign(patient.state,{x:den.x,y:game.gen.ground(den.x,den.z),z:den.z,hp:3,
    ailments:{fracture:60},bag:[{itemId:"unknown_armor",quantity:1}]});
  const mage=possess(caster),mail=api.terrain.start;
  api.placeHand(mage,{x:mail.x+5,z:mail.z+2,yaw:0});
  mage.skills=["ward","exchange"];mage.hp=17;
  const before=mage.pos.clone();
  const start=()=>api.castHandAction(game,"exchange",patient.profile.id);
  start();api.advanceFieldCast(game,mage,mage.casting,4.9);
  assert.equal(patient.state.x,den.x);assert.equal(mage.pos.x,before.x);
  mage.wake=0;
  const mob={game,state:"idle",swingTimer:0,T:{}};
  api.acquire(mob,mage);
  assert.equal(mage.casting,null);assert.equal(patient.state.x,den.x);
  mage.gcd=0;game.mobs=[mob];start();assert.equal(mage.casting,null);
  mob.state="evade";start();api.advanceFieldCast(game,mage,mage.casting,5);
  assert.equal(game.player,mage);assert.equal(mage.pos.x,den.x);assert.equal(mage.hp,17);
  const saved=JSON.parse(storage.get("aldmere.family.v1"));
  const displaced=saved.hands.find(r=>r.profile.id==="Ash").state;
  assert.equal(displaced.x,before.x);assert.equal(displaced.z,before.z);assert.equal(displaced.hp,3);
  assert.equal(displaced.ailments.fracture,60);assert.equal(displaced.bag[0].itemId,"unknown_armor");
  assert.deepEqual(saved.vault,{});
});

function populate({api,game}){
  const {addMob,removeMob,onMobDeath}=api.Game.prototype;
  Object.assign(game,{addMob,removeMob,onMobDeath,spawns:new api.Spawns(game)});
  game.familyWorld.skin=()=>{};
  return game.spawns;
}

test("the entire roster exists before arrival and streaming never rerolls a survivor",()=>{
  const world=fixture(),{api,game,recruit,possess}=world;
  possess(recruit("Oak","soldier"));
  const roster=populate(world);
  assert.equal(game.mobs.length,0);
  assert.ok(roster.points.every(p=>api.enemies[p.type]&&(p.grp.adaptive||Number.isInteger(p.level))));
  for(const start of Object.values(api.terrain.starts)){
    roster.update(0,start);
    const local=game.mobs.filter(m=>Math.hypot(m.pos.x-start.x,m.pos.z-start.z)<60);
    assert.equal(local.length,2,start.camp);
    for(const m of local){
      const dx=m.pos.x-start.x,dz=m.pos.z-start.z,d=Math.hypot(dx,dz);
      assert.equal(m.level,1);
      assert.ok(d>m.aggroRange(game.player)+9);
      assert.ok(dx*Math.sin(start.yaw)+dz*Math.cos(start.yaw)>.8*d);
    }
    assert.ok(game.mobs.some(m=>Math.hypot(m.pos.x-start.x,m.pos.z-start.z)>250));
    assert.ok(game.mobs.every(m=>Math.hypot(m.pos.x-start.x,m.pos.z-start.z)<=500));
  }
  const point=roster.points.find(p=>p.type==="bandit"),pos={x:point.x+450,z:point.z};
  roster.update(0,pos);
  const mob=point.mob;
  mob.hp=mob.maxHp*.5;mob.pos.x+=2;mob.yaw=1.5;mob.wanderT=3;
  roster.update(0,{x:pos.x+200,z:pos.z});
  assert.equal(point.mob,null);
  assert.ok(!game.mobs.includes(mob));
  roster.update(0,pos);
  const back=point.mob;
  assert.equal(back.id,mob.id);assert.equal(back.typeId,mob.typeId);
  assert.equal(back.gear.mh,mob.gear.mh);assert.equal(back.gear.oh,mob.gear.oh);
  assert.equal(back.hp,back.maxHp*.5);assert.equal(back.pos.x,point.x+2);
  assert.equal(back.yaw,1.5);assert.equal(back.wanderT,3);
  const warden=roster.points.find(p=>p.type==="ash_warden");
  roster.update(0,warden);assert.equal(warden.mob,null);
  api.family.relic="summoned";roster.update(0,warden);assert.ok(warden.mob);
  // A promotion can happen outside the view and must follow the same survivor back.
  assert.equal(point.mob,null);
  roster.promoteNearest(point.rest.pos);
  assert.ok(api.family.champions[point.key]);
  roster.update(0,pos);
  assert.ok(point.mob.champion);assert.equal(point.mob.hp,point.mob.maxHp*.5);
});

test("distant wildlife swaps detail by distance and never displays a killed resident",()=>{
  const world=fixture(),{api,game,recruit,possess}=world;
  const hand=possess(recruit("Ash","soldier")),roster=populate(world);
  const point=roster.points.find(p=>p.grp.wild&&p.grp.zone==="greenhollow");
  const approach=distance=>roster.update(0,{x:point.x+distance,z:point.z});
  approach(450);
  const mesh=roster.distant.get(point);
  assert.equal(mesh.parent,game.scene);
  assert.ok(Number.isFinite(mesh.geometry.boundingSphere.radius));
  assert.equal(point.mob,null);
  approach(200);
  assert.equal(mesh.parent,null);
  const mob=point.mob;
  mob.hp=mob.maxHp*.5;mob.pos.z+=3;
  approach(310);
  assert.equal(point.mob,null);
  assert.equal(roster.distant.get(point).position.z,point.z+3);
  approach(600);
  assert.ok(!roster.distant.has(point));
  approach(0);
  assert.equal(point.mob.id,mob.id);
  assert.equal(point.mob.hp,point.mob.maxHp*.5);
  point.mob.die(hand);
  game.removeMob(point.mob);
  approach(450);
  assert.ok(!roster.distant.has(point));
  approach(0);
  assert.equal(point.mob,null);
  api.releaseSouls("Ash");
  approach(450);
  assert.ok(roster.distant.has(point));
});

test("a kill persists across time, Hand switches and reloads until the killer dies",()=>{
  const first=fixture(),{api,game,recruit,possess,storage}=first;
  const hand=possess(recruit("Ash","soldier")),other=recruit("Oak","wizard");
  const roster=populate(first),start=api.terrain.start;
  roster.update(0,start);
  const victim=game.mobs.find(m=>m.pos.distanceTo(hand.pos)<60),key=victim.spawn.key;
  victim.die(hand);
  game.removeMob(victim);
  possess(other);roster.update(3600*24,start);
  assert.equal(victim.spawn.mob,null);
  const save=JSON.parse(storage.get("aldmere.family.v1"));
  assert.equal(save.souls[key].owner,"Ash");
  // Older saves recorded the rolls in encounter order. The override must
  // affect only that individual, even in a mixed pack.
  const legacy=roster.points.find(p=>p.pool.length>1&&!p.grp.adaptive);
  const type=legacy.pool.find(t=>t!==legacy.type);
  save.souls[legacy.key]={owner:null,type,level:legacy.level};
  const second=fixture(save);
  second.possess(second.api.family.hands[1]);
  const next=populate(second),point=next.points.find(p=>p.key===key);
  const identities=r=>Array.from(r.points,p=>[p.key,p.x,p.z,p.type,p.level,p.gearRoll]);
  const expected=identities(roster);
  expected.find(row=>row[0]===legacy.key)[3]=type;
  assert.deepEqual(identities(next),expected);
  next.update(0,start);assert.equal(point.mob,null);
  second.api.releaseSouls("Oak");next.update(0,start);assert.equal(point.mob,null);
  second.api.releaseSouls("Ash");next.update(0,start);
  assert.equal(point.mob.typeId,victim.typeId);assert.equal(point.mob.hp,point.mob.maxHp);
});

test("den entrance is traversable and its boss follows ordinary soul ownership",()=>{
  const {api,game,recruit,possess}=fixture(),record=recruit("Keeper","soldier");possess(record);
  const den=game.gen.poi.find(site=>site.name==="Boarback Den");
  const floor=(x,z)=>game.gen.height(den.x+x*Math.cos(den.yaw)+z*Math.sin(den.yaw),
    den.z+z*Math.cos(den.yaw)-x*Math.sin(den.yaw))-game.gen.height(den.x,den.z);
  const colliders=[],pieces=[];
  api.buildBoarbackDen({add:(...args)=>pieces.push(args),col:(...args)=>colliders.push(args)},floor,"#666666");
  for(let z=12;z>=0;z-=.25)
    assert.ok(colliders.every(([x,cz,r])=>Math.hypot(x,cz-z)>r+.5),"entrance blocked at "+z);
  assert.ok(pieces.filter(part=>part[4][0]>10).length>=4);
  const spawns=new api.Spawns(game),created=[];
  spawns.spawn=point=>{created.push(point);point.mob={};};
  const scan=()=>spawns.update(1,{x:den.x,z:den.z});
  scan();
  const boss=created.find(p=>p.pool[0]==="den_keeper");
  assert.ok(boss);assert.equal(boss.x,den.x);assert.equal(boss.z,den.z);
  assert.ok(api.isSpecialEnemyType(boss.pool[0]));
  api.family.souls[boss.key]={type:"den_keeper",owner:record.profile.id,level:4};
  boss.mob=null;created.length=0;scan();assert.ok(!created.includes(boss));
  api.releaseSouls(record.profile.id);scan();assert.ok(created.includes(boss));
});

test("a mailbox or Hand directly above the player is out of reach",()=>{
  const {api,game,recruit,possess}=fixture(),hand=possess(recruit("Wren","ranger"));
  game.gen.ground=(_x,_z,from)=>from===undefined||from>6?8:1;
  api.placeHand(hand,{x:0,z:0,y:1,yaw:0});assert.equal(hand.pos.y,1);
  const other={position:new api.Vector(0,8,0),range:4};
  assert.equal(api.withinHandReach(hand,other),false);
  api.placeHand(hand,{x:0,z:0,y:8,yaw:0});assert.ok(api.withinHandReach(hand,other));
});

test("mail directions use the actual post locations, including unvisited distant settlements",()=>{
  const {api}=fixture();
  const start=api.nearestMapSite(api.terrain.start);
  assert.equal(start.name,"Wagon camp");
  assert.deepEqual([start.x,start.z],[-5503,-3611]);
  assert.equal(new Set(api.mailboxSites.map(box=>box.key)).size,api.mailboxSites.length);
  for(const site of api.mailboxSites){
    const landmark=api.terrain.landmarks[Number(site.key.split("/")[1])];
    assert.deepEqual([site.x,site.z],landmark.name==="Wagon camp"?[landmark.x-3,landmark.z+9]:[landmark.x+5,landmark.z+2]);
    assert.equal(api.nearestMapSite(site),site);
  }
  const site=api.nearestMapSite({x:-4930,z:-3480});
  assert.equal(site.name,"Brackenford");
  const bearing=(x,z)=>api.minimapBearing({x:site.x-x,z:site.z-z},site,1.8,98);
  assert.equal(bearing(0,-100).angle,null);
  assert.equal(bearing(0,-180).angle,0);
  assert.equal(bearing(900,0).x,82);
  assert.equal(bearing(0,5).y,18);
  assert.equal(bearing(-180,0).angle,-90);
  assert.equal(bearing(0,0).angle,null);
  assert.equal(bearing(176.4,0).angle,null);
  assert.equal(bearing(150,-150).angle,45);
});

test("the Operator's physical windows show their current living Hands",()=>{
  const {api,game,recruit}=fixture(),first=recruit("First","soldier"),second=recruit("Second","ranger");
  const draws=[];
  const room=api.createWindowRoom(game,({profile},frame,valid,ready)=>{draws.push(profile.id);ready();});
  room.refresh();room.refresh();assert.deepEqual(draws,["First","Second"]);
  first.state.x=512;room.refresh();room.refresh();
  assert.deepEqual(draws,["First","Second","First"]);
  first.state.dead=true;room.refresh();assert.equal(draws.at(-1),second.profile.id);
  const portraits=room.scene.children.filter(m=>m.material?.map&&m.userData.station==="Hands"&&m.visible);
  assert.deepEqual(Array.from(portraits,m=>m.userData.handId),["Second"]);
});

test("the base camera moves between rooms and picks stations directly on their models",()=>{
  const {api,game,recruit,possess}=fixture();
  possess(recruit("Wren","ranger"));
  game.camera=new api.Camera(60,1280/800,.1,6000);
  game.camRig={pivot:new api.Vector()};
  const room=api.createWindowRoom(game,()=>{});
  room.refresh();
  const groups=[["Hands","Hands","Hands","Relic","Journal"],["Garden","Cauldron","Sewing","Woodworking"],["Anvil","Jewelry"],["Scribing","Runic"]];
  for(const [index,names] of groups.entries()){
    const from=game.camera.position.x;
    room.move(index,index===0);
    room.camera(.15);
    if(index){
      assert.ok(game.camera.position.x>from&&game.camera.position.x<room.anchor.x);
      assert.equal(room.pick(640,400),undefined);
    }
    room.camera(1);
    room.scene.updateMatrixWorld();
    assert.equal(game.camera.position.x,room.anchor.x);
    assert.deepEqual(Array.from(room.stations,s=>s.station),names);
    const check=(x,y,z,station)=>{
      const screen=new api.Vector(room.anchor.x+x,y,z).project(game.camera);
      const hit=room.pick((1+screen.x)*640,(1-screen.y)*400);
      assert.equal(hit?.station,station);
      return hit;
    };
    if(index===0){
      const first=check(-3.23,1.8,-2.61,"Hands");
      assert.equal(first.handId,"Wren");
      assert.equal(first.label,"Enter as Wren");
      assert.equal(first.detail,"Level 5 Ranger · Playtime unknown");
      assert.equal(check(0,1.8,-2.61,"Hands").label,"Create a Hand");
      assert.match(check(3.23,1.8,-2.61,"Hands").label,/Locked/);
    }
    if(index===1)check(4,1.91,-1.87,"Cauldron");
    if(index===2)check(-3.96,2.13,1,"Anvil");
    if(index===3)check(-4.21,1.27,.64,"Scribing");
  }
});

test("a chosen window lights up as the camera moves directly toward its portrait",()=>{
  const {api,game,recruit,possess}=fixture();
  possess(recruit("Wren","ranger"));
  recruit("Ash","wizard");
  game.camera=new api.Camera(60,1280/800,.1,6000);
  game.camRig={pivot:new api.Vector()};
  const room=api.createWindowRoom(game,()=>{});
  room.refresh();room.move(0,true);room.camera();
  const portal=room.portalFor("Wren"),position=game.camera.position;
  const flight={portal,start:position.clone(),from:game.camRig.pivot.clone()};
  room.enterPortal({...flight,reduced:true},.5);
  assert.ok(position.equals(flight.start));
  assert.ok(portal.glow.visible);
  assert.ok(!room.portalFor("Ash").glow.visible);
  let distance=position.distanceTo(portal.portrait.position),height=position.y,opacity=0;
  for(const t of [.25,.5,.75,1]){
    room.enterPortal(flight,t);
    assert.ok(position.distanceTo(portal.portrait.position)<distance);
    assert.ok(position.y<height);
    assert.ok(portal.glow.material.opacity>opacity);
    distance=position.distanceTo(portal.portrait.position);
    height=position.y;opacity=portal.glow.material.opacity;
  }
  game.camera.updateMatrixWorld();
  const projected=portal.portrait.position.clone().project(game.camera);
  assert.ok(Math.abs(projected.x)<.01&&Math.abs(projected.y)<.2);
  const returning={portal,returning:true,end:flight.start,to:flight.from};
  for(const t of [.75,.5,.25,0]){
    room.enterPortal(returning,t);
    assert.ok(position.distanceTo(portal.portrait.position)>distance);
    distance=position.distanceTo(portal.portrait.position);
  }
  assert.ok(position.equals(flight.start));assert.ok(!portal.glow.visible);
  room.refresh();assert.ok(!portal.glow.visible);
  room.move(1,true);assert.equal(room.portalFor("Wren"),undefined);
});

test("crafting consumes only available materials and sends output straight home",()=>{
  const {api,game}=fixture(),v=api.family.vault;
  game.activity={add(){}};
  Object.assign(v,{timber:2,iron_ore:3,green_essence:1,wayleaf:3,linen_scrap:1});
  assert.ok(api.craftAtStation(game,"Woodworking",0));
  assert.equal(v.alder_plank,1);
  assert.equal(api.craftAtStation(game,"Runic",0),false);
  assert.equal(v.green_essence,1);
  assert.ok(api.craftAtStation(game,"Jewelry",0));
  assert.equal(v.timber,0);
  assert.ok(api.craftAtStation(game,"Runic",0));
  assert.equal(v.iron_band,0);
  assert.equal(v.etched_band,1);
  assert.ok(api.craftAtStation(game,"Scribing",0));
  assert.equal(v.escape_scroll,1);
  assert.equal(api.craftAtStation(game,"Scribing",0),false);
  assert.ok(!api.recipes.Cauldron.some(([id])=>id==="escape_scroll"));
});

test("each talent has a map position and each specialization only previews a connected path",()=>{
  const {api}=fixture();
  for(const [role,nodes] of Object.entries(api.handGraphs)){
    const ids=nodes.map(n=>n.id);
    assert.deepEqual([...new Set(nodes.map(n=>n.points))].sort(),[1,3]);
    for(const n of nodes)assert.ok(n.x>0&&n.x<1000&&n.y>0&&n.y<640);
    for(const [specialization,end] of api.talentMaps[role]){
      assert.ok(!ids.includes(specialization));
      const path=api.skillRoute({role},end);
      assert.equal(path.at(-1).id,end);
      const seen=new Set();
      for(const node of path){
        assert.ok(!seen.has(node.id));
        assert.ok(node.parents.every(key=>seen.has(key)));
        seen.add(node.id);
      }
    }
  }
});

test("each class can learn both distant starters in either order without advancing the other road",()=>{
  for(const role of ["soldier","ranger","wizard"])for(const reverse of [false,true]){
    const {api,game,recruit,possess}=fixture();
    const record=recruit("Willow",role),p=possess(record),nodes=api.handGraphs[role];
    const starts=nodes.filter(n=>n.start);
    assert.equal(starts.length,2);
    if(reverse)starts.reverse();
    const [a,b]=starts;
    assert.ok(Math.abs(a.x-b.x)>700);
    assert.deepEqual(nodes.filter(n=>!api.talentInfo(p,n).locked),nodes.filter(n=>n.start));
    assert.ok(api.purchaseSkill(game,a.id));
    const other=nodes.filter(n=>n.parents.includes(b.id));
    assert.ok(other.length&&other.every(n=>api.talentInfo(p,n).locked&&!api.purchaseSkill(game,n.id)));
    assert.ok(api.purchaseSkill(game,b.id));
    assert.ok(other.some(n=>!api.talentInfo(p,n).locked));
    assert.deepEqual([...possess(record).skills],[a.id,b.id]);
  }
});

test("any parent opens Charge, but Exchange needs all three distinct parents in any order",()=>{
  for(const parent of ["edge","whirl"]){
    const {api,game,recruit,possess}=fixture(),p=possess(recruit("Oak","soldier"));
    assert.ok(api.purchaseSkill(game,"strike"));
    assert.ok(!api.purchaseSkill(game,"charge"));
    assert.ok(api.purchaseSkill(game,parent)&&api.purchaseSkill(game,"charge"));
    assert.ok(p.skills.includes("charge"));
  }
  for(const last of ["deepHex","conjure","armor"]){
    const {api,game,recruit,possess}=fixture(),record=recruit("Ash","wizard");
    record.state.level=15;
    const p=possess(record),exchange=api.handGraphs.wizard.find(n=>n.id==="exchange");
    for(const id of ["polymorph","longHex","ward",...exchange.parents.filter(x=>x!==last)])
      assert.ok(api.purchaseSkill(game,id));
    const before=[api.family.purse,p.coins,api.spentPoints(p)];
    assert.ok(api.talentInfo(p,exchange).locked);
    assert.ok(!api.purchaseSkill(game,"exchange"));
    assert.deepEqual([api.family.purse,p.coins,api.spentPoints(p)],before);
    assert.ok(api.purchaseSkill(game,last));
    assert.ok(!api.talentInfo(p,exchange).locked);
    assert.ok(api.purchaseSkill(game,"exchange"));
  }
});

test("class projects change prices and links, survive reload and keep custom progress when unloaded",()=>{
  const {api,game,recruit,possess,storage}=fixture(),record=recruit("Fir","soldier");
  const trees=structuredClone(api.handGraphs),start=trees.soldier.find(n=>n.id==="strike");
  start.price=0;
  const extra={...start,id:"custom-first",name:"First watch",description:"Open the pass.",points:1,price:7,
    start:false,parents:["strike"],x:300,y:210};
  trees.soldier.push(extra);
  const charge=trees.soldier.find(n=>n.id==="charge");
  charge.all=true;charge.parents=["edge",extra.id];
  assert.ok(api.applyAbilities({format:"aldmere-abilities",version:1,trees}));
  const p=possess(record);
  p.coins=4;api.family.purse=50;
  assert.ok(api.purchaseSkill(game,"strike"));
  assert.equal(p.coins,4);
  assert.equal(api.talentInfo(p,extra).price,7);
  assert.ok(api.purchaseSkill(game,extra.id));
  assert.equal(p.coins,0);assert.equal(api.family.purse,47);
  assert.ok(!api.purchaseSkill(game,"charge"));
  assert.equal(api.talentInfo(p,charge).price,26);
  assert.ok(api.purchaseSkill(game,"edge"));
  assert.ok(api.purchaseSkill(game,"charge"));
  const restored=fixture(JSON.parse(storage.get("aldmere.family.v1")));
  const saved=restored.api.family.hands[0],project=restored.api.family.abilities;
  assert.equal(restored.api.spentPoints(restored.possess(saved)),8);
  assert.equal(restored.api.handGraphs.soldier.at(-1).description,extra.description);
  assert.ok(restored.api.applyAbilities());
  const original=restored.possess(saved);
  assert.equal(restored.api.spentPoints(original),7);
  assert.ok(restored.game.heroSave.write(original));
  assert.ok(restored.api.applyAbilities(project));
  assert.ok(restored.api.talentInfo(restored.possess(saved),extra).learned);
});

test("a draft can be rewired but invalid ability imports never replace a playable tree",()=>{
  const {api,storage}=fixture(),before=storage.get("aldmere.family.v1");
  const original=api.handGraphs;
  for(const [mutate,draftOK=false] of [
    [a=>a[0].start=false,true],
    [a=>a[1].parents=[],true],
    [a=>a[1].name="  ",true],
    [a=>a[0].parents=["edge"]],
    [a=>a[0].all=true],
    [a=>a[1].parents=["charge"]],
    [a=>a[1].parents=["edge"]],
    [a=>a[1].parents=["trail"]],
    [a=>a[1].parents=["strike","strike"]],
    [a=>a[1].id="strike"],
    [a=>a.pop()],
    [a=>a[1].points=0],
    [a=>a[1].price=-1],
    [a=>a[1].price=2.5],
    [a=>a[1].x=1001]
  ]){
    const project={format:"aldmere-abilities",version:1,trees:structuredClone(original)};
    mutate(project.trees.soldier);
    assert.equal(!api.abilityProblem(project,true),draftOK);
    assert.throws(()=>api.applyAbilities(project));
    assert.equal(api.handGraphs,original);
    assert.equal(storage.get("aldmere.family.v1"),before);
  }
  assert.throws(()=>api.applyAbilities(null));
});

test("legacy learned skills keep their effects when new prerequisites are added",()=>{
  const {api,recruit,possess}=fixture(),record=recruit("Ash","wizard");
  record.state.skills=["ward","exchange"];
  const p=possess(record);
  assert.deepEqual([...p.skills],["ward","exchange"]);
  const info=api.talentInfo(p,api.handGraphs.wizard.find(n=>n.id==="exchange"));
  assert.ok(info.learned&&!info.unavailable);
  assert.equal(api.spentPoints(p),6);
});

test("talent zoom keeps the map point under the pointer even at the zoom limits",()=>{
  const {api}=fixture(),view={x:100,y:-40,scale:1};
  for(const [request,scale] of [[1.75,1.75],[10,3],[.1,.55],[1,1]]){
    api.zoomTalents(view,400,210,request);
    assert.equal(view.scale,scale);
    assert.ok(Math.abs((400-view.x)/scale-300)<1e-8);
    assert.ok(Math.abs((210-view.y)/scale-250)<1e-8);
  }
});

test("talent details explain prerequisites and shortages without buying a skill",()=>{
  const {api,game,recruit,possess}=fixture(),record=recruit("Elm","wizard");
  api.family.purse=18;
  record.state.level=1;
  const hand=possess(record);
  const info=id=>api.talentInfo(hand,api.handGraphs.wizard.find(node=>node.id===id));
  assert.equal(info("longHex").requires,"Polymorph");
  assert.ok(info("longHex").locked&&info("longHex").unavailable);
  assert.equal(info("polymorph").unavailable,false);
  assert.equal(info("polymorph").priceText,"3 points · 18 copper");
  assert.equal(api.availablePoints(hand),3);
  assert.equal(api.family.purse,18);
  assert.ok(api.purchaseSkill(game,"polymorph"));
  assert.ok(info("polymorph").learned);
  assert.equal(info("polymorph").unavailable,false);
  assert.equal(info("longHex").locked,false);
  assert.ok(info("longHex").shortPoints&&info("longHex").shortCopper);
  hand.coins=12;
  assert.ok(info("longHex").unavailable&&!info("longHex").shortCopper);
  hand.level=2;hand.coins=7;
  assert.ok(info("longHex").unavailable&&!info("longHex").shortPoints);
  api.family.purse=5;
  assert.equal(info("longHex").unavailable,false);
});

test("the trial grants copper once to both fresh and existing saves",()=>{
  const {api}=fixture();
  assert.equal(api.family.purse,100018);
  const oldSave={...api.family,purse:24};
  delete oldSave.talentTrialFunded;
  const existing=fixture(oldSave).api.family;
  assert.equal(existing.purse,100024);
  existing.purse-=18;
  assert.equal(fixture(existing).api.family.purse,100006);
});

test("a skill reset returns all points and keeps copper spent after reloading",()=>{
  const {api,game,recruit,possess}=fixture(),record=recruit("Wren","ranger");
  const hand=possess(record),points=api.availablePoints(hand);
  game.fx={ward(){}};
  hand.coins=7;
  assert.ok(api.purchaseSkill(game,"stealth"));
  hand.stealth=true;
  const purse=api.family.purse;
  assert.equal(purse,100007);
  assert.ok(api.resetSkills(game));
  assert.equal(hand.stealth,false);assert.equal(api.availablePoints(hand),points);
  assert.equal(api.resetSkills(game),false);
  assert.ok(game.heroSave.write(hand));
  const restored=possess(record);
  assert.equal(api.availablePoints(restored),points);
  assert.equal(restored.skills.length,0);
  assert.equal(restored.coins,0);assert.equal(api.family.purse,purse);
});

test("new Hands can open a branch, earn two points per level and resume the same build",()=>{
  const {api,game,recruit,possess}=fixture(),record=recruit("Elm","wizard");
  api.family.purse=18;
  record.state.level=1;
  const hand=possess(record);
  game.onLevelUp=()=>{};
  assert.equal(api.availablePoints(hand),3);
  assert.equal(api.purchaseSkill(game,"longHex"),false);
  assert.ok(api.purchaseSkill(game,"polymorph"));
  assert.equal(api.family.purse,0);
  assert.equal(api.availablePoints(hand),0);
  hand.gainXp(api.levelXp(1));
  assert.equal(api.availablePoints(hand),2);
  assert.equal(api.purchaseSkill(game,"longHex"),false);
  hand.coins=7;api.family.purse=50;
  assert.equal(api.purchaseSkill(game,"ward"),false);
  assert.ok(api.purchaseSkill(game,"longHex"));
  assert.equal(hand.coins,0);
  assert.equal(api.family.purse,45);
  assert.equal(api.purchaseSkill(game,"longHex"),false);
  assert.ok(api.purchaseSkill(game,"deepHex"));
  assert.equal(api.purchaseSkill(game,"Necromancer"),false);
  const restored=possess(record);
  assert.equal(restored.role,"wizard");
  assert.equal(api.spentPoints(restored),5);
  assert.equal(api.availablePoints(restored),0);
  assert.deepEqual([...restored.skills],["polymorph","longHex","deepHex"]);
});

test("gliding preserves launch velocity and banks with the actual flight path",()=>{
  const {game,api,recruit,possess}=fixture();
  const hand=possess(recruit("Swift","ranger"));
  hand.skills=["trail"];
  hand.pos.y+=100;
  hand.airT=.4;
  hand.grounded=false;
  game.solids={live:[],down:()=>-Infinity};
  game.terrain.collide=()=>{};
  const cruise=api.gliderCruise*1.11*1.12;
  const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,actual+" vs "+expected);
  for(const launch of [0,6,30]){
    hand.yaw=0;
    hand.vel.set(launch,0,0);
    hand.vy=-4;
    hand.update(.02,{jump:true,space:true});
    close(hand.vel.x,launch);
    close(hand.vel.z,0);
    close(hand.vy,-4);
    if(launch)close(hand.glider.rotation.y,Math.PI/2);
    for(let second=1;second<=2;second++){
      for(let step=0;step<50;step++)hand.update(.02,{space:true});
      close(hand.vel.length(),launch+Math.max(0,cruise-launch)*second/2);
    }
    hand.update(.02,{space:true,strafeL:true});
    close(hand.vel.length(),Math.max(launch,cruise));
    close(hand.glider.rotation.y,Math.atan2(hand.vel.x,hand.vel.z));
    close(hand.root.rotation.y,hand.glider.rotation.y);
    assert.ok(hand.glider.rotation.z<0);
    hand.update(.02,{});
    assert.equal(hand.glide,null);
  }
});

test("returning mid-glide resumes the same flight until Space is released",()=>{
  const {game,api,recruit,possess,storage}=fixture();
  const record=recruit("Kite","soldier"),hand=possess(record);
  game.solids={live:[],down:()=>-Infinity};
  game.terrain.collide=()=>{};
  hand.pos.y+=100;
  hand.grounded=false;
  hand.airT=.3;
  hand.vel.set(3,0,4);
  hand.vy=2;
  hand.update(.02,{space:true,jump:true});
  for(let i=0;i<20;i++)hand.update(.05,{space:true,strafeR:true});
  hand.hp=3.5;
  hand.ailments.poison=12.4;
  api.family.mail.Kite={berries:2,spring_water:1};
  assert.ok(game.heroSave.write(hand));
  const saved=JSON.parse(storage.get("aldmere.family.v1")).hands[0];
  const info=api.handSummary(saved);
  assert.ok(info.danger);
  assert.equal(info.health,"4 / "+hand.maxHp+" HP");
  assert.match(info.status,/Poison · 13s.*Gliding.*Mail ×3/);
  game.time+=800;
  api.family.hands[0]=saved;
  const returned=possess(saved);
  assert.ok(returned.vel.distanceTo(hand.vel)<1e-6);
  assert.equal(returned.vy,hand.vy);
  assert.equal(returned.fallPeak,hand.fallPeak);
  assert.equal(returned.stam,hand.stam);
  assert.equal(returned.glide.elapsed,hand.glide.elapsed);
  returned.update(.05,{});
  assert.ok(returned.glide);
  assert.ok(returned.vel.length()>hand.vel.length());
  assert.ok(returned.stam<hand.stam);
  returned.update(.02,{jump:true,space:true});
  assert.ok(returned.glide);
  returned.update(.02,{});
  assert.equal(returned.glide,null);
  assert.ok(game.heroSave.write(returned));
  assert.equal(saved.state.glide,null);
});

test("opening the Ctrl wheel keeps a held sail and respects Space release",()=>{
  const {game,api,recruit,possess,listeners}=fixture();
  const hand=possess(recruit("Wind","ranger"));
  hand.grounded=false;
  hand.openGlider();
  game.input={keys:new Set(["Space","KeyW"]),unlock(){}};
  game.started=game.entered=true;
  game.lab={open:false};
  game.ui.e={help:{hidden:true}};
  game.ui.inventory.toggle=game.ui.togglePanel=()=>{};
  const wheel=new api.CharacterSwitcher(game,null);
  wheel.renderPage=wheel.position=()=>{};
  const key=(type,key,code,repeat=false)=>listeners[type]({
    type,key,code,repeat,preventDefault(){},stopImmediatePropagation(){}
  });
  key("keydown","Control","ControlLeft");
  assert.ok(wheel.open);
  assert.deepEqual([...game.input.keys],["Space"]);
  key("keydown"," ","Space",true);
  assert.ok(wheel.open);
  key("keyup"," ","Space");
  assert.equal(game.input.keys.has("Space"),false);
  key("keyup","Control","ControlLeft");
  assert.equal(wheel.open,false);
});

test("fall damage starts at 1 HP above the safe distance and scales linearly with the drop",()=>{
  const {game,hand,advance}=traversalFixture();
  const hits=[];
  game.fct=(who,text,kind)=>hits.push({who,text,kind});
  const drop=(y,step=.02)=>{
    hand.placeAt(0,0,0);hand.hp=hand.maxHp;hand.grounded=false;hand.pos.y=y;
    hand.vel.x=40;
    for(let i=0;i<200&&!hand.grounded;i++)hand.update(step,{});
    assert.ok(hand.grounded);
    return hand.maxHp-hand.hp;
  };
  advance(1,{jump:true});advance(55);
  assert.ok(hand.grounded);assert.equal(hand.hp,hand.maxHp);
  assert.equal(drop(17),0);
  assert.equal(drop(17.001),1);
  assert.equal(drop(24),Math.floor(hand.maxHp/3));
  assert.equal(drop(31,.05),Math.floor(hand.maxHp*2/3));
  advance(20);
  assert.equal(hits.length,3);
  assert.ok(hits.every(hit=>hit.who===hand&&hit.kind==="in"&&/Fall/.test(hit.text)));
  game.godMode=true;assert.equal(drop(60),0);
  game.godMode=false;game.playerHealthFloor=1;
  assert.equal(drop(60),hand.maxHp-1);assert.ok(!hand.dead);
  game.playerHealthFloor=0;game.fx={ward(){}};game.onPlayerDeath=()=>{};
  assert.equal(drop(38),hand.maxHp);assert.ok(hand.dead);
});

test("deep water cushions falls and a glider resets the drop once the descent slows",()=>{
  const {game,hand,advance}=traversalFixture();
  game.gen.waterAt=()=>1.5;
  hand.pos.y=1.6;hand.vy=-90;hand.fallPeak=50;hand.grounded=false;
  advance(1);
  assert.ok(hand.swimming&&!hand.grounded&&hand.pos.y>0);
  assert.equal(hand.hp,hand.maxHp);assert.equal(hand.fallPeak,null);
  game.gen.waterAt=()=>.5;
  hand.placeAt(0,0,0);hand.pos.y=1;hand.fallPeak=24;hand.grounded=false;hand.vy=-21;
  advance(3);
  assert.ok(hand.grounded&&hand.hp<hand.maxHp);
  hand.hp=hand.maxHp;hand.pos.y=18;hand.fallPeak=31;hand.grounded=false;hand.vy=-23;hand.airT=.6;
  advance(1,{jump:true,space:true});assert.ok(hand.glide);
  advance(330,{space:true});
  assert.ok(hand.grounded&&!hand.glide);assert.equal(hand.hp,hand.maxHp);
  hand.pos.y=.2;hand.fallPeak=24;hand.grounded=false;hand.vy=-24;hand.openGlider();
  advance(1,{space:true});
  assert.ok(hand.grounded&&hand.hp<hand.maxHp);
});

test("normal horse jumps are safe and horseback adds 10% to both drop thresholds",()=>{
  const {game,hand,advance}=traversalFixture();
  hand.toggleMount();advance(50);advance(600,{fwd:true});
  advance(1,{fwd:true,jump:true});advance(60,{fwd:true});
  assert.ok(hand.mount&&hand.grounded);assert.equal(hand.hp,hand.maxHp);
  let floor=0;
  game.gen.ground=game.gen.height=()=>floor;
  game.gen.waterAt=()=>-1000;
  const drop=distance=>{
    floor=hand.pos.y-distance;
    hand.hp=hand.maxHp;
    advance(1,{fwd:true});
    for(let i=0;i<200&&!hand.grounded;i++)advance(1,{fwd:true});
    assert.ok(hand.grounded);
    return hand.maxHp-hand.hp;
  };
  assert.equal(drop(18.7),0);
  assert.equal(drop(18.701),1);
  assert.equal(drop(41.79),hand.maxHp-1);assert.ok(hand.mount&&!hand.dead);
  game.fx={ward(){}};game.onPlayerDeath=()=>{};
  hand.pos.y=0;floor=0;
  assert.equal(drop(41.8),hand.maxHp);assert.ok(hand.dead);
});

test("a fatal fall records the whole descent and the memorial replaces the body on returning to the Operator",()=>{
  const {api,game,hand,recruit,possess}=traversalFixture();
  const noop=()=>{};
  const preview=Object.assign(Object.create(api.HeroPortrait.prototype),{material:hand.material,scene:new api.Group(),draw:noop});
  const atlas={frame:api.worldFrame,sheet:{},contains:()=>true};
  Object.assign(game,{fx:{ward:noop,proj:{list:[]}},spawns:{points:[]},input:{unlock:noop,keys:new Set()},lab:{},
    memorials:new api.Memorials(game,preview),onPlayerDeath:api.Game.prototype.onPlayerDeath,
    messages:{stopRecording:noop,suspend:noop},activity:{add:noop,flushVitals:noop},
    camRig:{pivot:hand.pos.clone(),yaw:0,update:noop},camera:new api.Camera(),
    room:{refresh:noop,portalFor:noop},switcher:new api.CharacterSwitcher(game,preview),
    setHome(home){this.atHome=home;this.familyWorld.refresh();}});
  Object.assign(game.ui,{g:game,atlas,toggleMap:noop,toggleHelp:noop,togglePanel:noop,showDeath:noop});
  game.ui.e.arsenal={hidden:true};
  game.ui.graveGuide=new api.TombstoneGuide(game.ui);
  game.ui.inventory.toggle=noop;
  game.familyWorld=api.setupFamilyWorld(game,preview);
  game.scene.add(hand.root);
  const {recorder}=game.memorials;
  const height=1500;
  game.gen.ground=game.gen.height=(x,z)=>z<=.05?height:0;
  hand.placeAt(0,0,0);hand.root.position.copy(hand.pos);
  recorder.sample(game);
  for(let i=0;i<300&&!hand.dead;i++){
    game.time+=.05;hand.update(.05,{fwd:true});
    if(!hand.dead)recorder.sample(game);
  }
  assert.ok(hand.dead&&hand.grounded);
  assert.equal(hand.pos.y,0);
  const record=game.heroSave.record;
  assert.equal(record.state.deathCause,"Fall damage");
  assert.equal(record.state.y,0);
  const clip=structuredClone(api.replayCache.get("Rider"));
  assert.equal(clip.enemy,null);
  assert.ok(clip.duration>10);
  const first=clip.frames[0],last=clip.frames.at(-1);
  assert.ok(first.hero.grounded&&first.hero.at[1]===height);
  assert.ok(clip.frames.some(f=>!f.hero.grounded&&f.hero.velocity[1]<-30));
  assert.equal(last.hero.at[1],0);assert.ok(last.hero.dead&&last.hero.hp===0);
  assert.ok(last.hero.velocity[1]<-30);
  assert.equal(last.time,clip.duration);
  assert.equal(hand.root.parent,game.scene);
  assert.equal(game.ui.graveGuide.sites.length,0);
  assert.equal(game.memorials.stones.size,0);
  api.Game.prototype.release.call(game);
  assert.ok(game.memorials.spirit);
  assert.equal(game.memorials.stones.size,0);
  assert.equal(hand.root.parent,game.scene);

  game.switcher.choose("operator");
  assert.ok(game.switcher.flight.returning);
  game.switcher.activate(game.switcher.flight);
  assert.equal(game.profile.id,"operator");
  assert.equal(hand.root.parent,null);
  assert.equal(game.ui.graveGuide.sites[0].record,record);

  const visitor=possess(recruit("Visitor","ranger"));
  visitor.placeAt(hand.pos.x,hand.pos.z);
  game.atHome=false;
  game.familyWorld.refresh();
  const stone=game.memorials.stones.get("Rider");
  assert.equal(stone.root.parent,game.scene);
  assert.equal(stone.position.distanceTo(hand.pos),0);
  const snapshot=game.familyWorld.snapshot();
  assert.ok(snapshot.objects.some(object=>object.key==="grave/Rider"));
  assert.ok(!snapshot.actors.some(actor=>actor.id==="shade/Rider"));

  const {api:loaded}=fixture(JSON.parse(JSON.stringify(api.family)));
  const guide=new loaded.TombstoneGuide({atlas:{frame:loaded.worldFrame,sheet:{},contains:()=>true},mapCss:640});
  guide.enabled=true;
  const mini=loaded.minimapGraves(guide.sites,hand.pos,1.8,98,{x:0,y:-18});
  assert.ok(loaded.memorialDetails(guide.sites[0].record).includes("Died from a fall"));
  for(const marker of [guide.marks()[0],mini[0]]){
    assert.match(loaded.graveText(marker.sites),/Rider.*\nDied from a fall/);
  }
});

test("switching Hands in free fall preserves momentum and skips time in stasis",()=>{
  const {api,game,hand,advance}=traversalFixture();
  const recorder=new api.LastMoments();
  hand.grounded=false;hand.pos.y=60;hand.vy=-18;hand.root.position.copy(hand.pos);
  recorder.sample(game);
  game.time+=.1;advance(5);recorder.sample(game);
  const speed=hand.vy;
  assert.ok(game.heroSave.write(hand));
  const record=game.heroSave.record;
  recorder.suspend(game);game.time+=100;
  const incoming=new api.Player(game,record.profile);
  api.restoreHero(incoming,record);game.player=incoming;
  recorder.resume(game);
  assert.equal(incoming.vy,speed);assert.ok(!incoming.grounded);
  assert.equal(record.state.fall.peak,60);
  assert.equal(incoming.fallPeak,60);
  assert.equal(recorder.frames.length,2);
  assert.ok(Math.abs(recorder.frames[0].time-game.time+.1)<1e-6);
  assert.equal(recorder.frames.at(-1).hand,incoming.id);
  delete record.state.fall.peak;
  api.restoreHero(incoming,record);
  assert.equal(incoming.fallPeak,incoming.pos.y+speed**2/48);
  incoming.grounded=true;
  game.time+=.1;recorder.sample(game);
  assert.equal(recorder.takeoff,null);
  assert.ok(game.heroSave.write(incoming));assert.equal(record.state.fall,null);
});

function traversalFixture(role="soldier"){
  const {api,game,recruit,possess}=fixture();
  const hand=possess(recruit("Rider",role));
  game.entered=true;
  game.ui.e={help:{hidden:true}};
  game.solids={live:[],down:()=>-Infinity,ray:()=>null};
  game.terrain.collide=()=>false;
  game.gen.ground=game.gen.height=()=>0;
  game.gen.waterAt=()=>-10;
  hand.placeAt(0,0,0);
  hand.kickDust=()=>{};
  const advance=(frames,input={})=>{
    for(let i=0;i<frames;i++)hand.update(.02,input);
  };
  return {api,game,hand,advance,recruit,possess};
}

test("Trail runner is a three-rank starting passive that survives save, reload and reset",()=>{
  const {api,game,recruit,possess}=fixture(),record=recruit("Scout","ranger");
  record.state.level=1;
  const p=possess(record),trail=api.handGraphs.ranger.find(n=>n.id==="trail");
  game.fx={ward(){}};
  assert.ok(!api.purchaseSkill(game,"stride"));
  for(let rank=1;rank<=3;rank++){
    assert.ok(api.purchaseSkill(game,"trail"));
    const info=api.talentInfo(p,trail);
    assert.equal(info.rank,rank);
    assert.equal(info.learned,rank===3);
    assert.equal(api.availablePoints(p),3-rank);
    assert.equal(p.footSpeedScale(true),1+.05*rank);
  }
  const restored=possess(record);
  assert.equal(api.spentPoints(restored),3);
  assert.equal(restored.footSpeedScale(true),1.15);
  restored.level++;
  assert.ok(!api.purchaseSkill(game,"trail"));
  assert.ok(api.purchaseSkill(game,"stride"));
  assert.equal(api.spentPoints(restored),4);
  restored.strideTime=8;
  assert.ok(api.resetSkills(game));
  assert.equal(restored.footSpeedScale(true),1);
  assert.equal(api.availablePoints(restored),5);
});

test("all classes run at 7.7 and only a trained Ranger builds pace outside combat",()=>{
  for(const role of ["soldier","wizard","ranger"]){
    const {game,hand,advance}=traversalFixture(role);
    game.ui.mapOpen=true;
    const run=n=>advance(n,{fwd:true});
    run(60);assert.equal(hand.speed,7.7);
    if(role!=="ranger")continue;
    hand.skills=["trail","trail","trail","stride"];
    const steady=7.7*1.15;
    run(200);assert.ok(Math.abs(hand.speed-steady*1.15)<1e-6);
    run(202);assert.ok(Math.abs(hand.speed-steady*1.30)<1e-6);
    advance(40);run(1);assert.ok(Math.abs(hand.speed-steady*1.30)<1e-6);
    advance(50);run(1);assert.equal(hand.speed,steady);
    run(80);assert.ok(hand.speed>steady);
    game.mobs.push({target:hand,state:"combat"});
    run(80);assert.equal(hand.speed,steady);
    game.mobs.length=0;
    run(2);assert.ok(hand.speed>steady&&hand.speed<steady*1.01);
  }
});

test("God mode multiplies running and riding by five without accelerating cooldowns",()=>{
  const {game,hand,advance}=traversalFixture();
  advance(1,{fwd:true});assert.equal(hand.speed,7.7);
  hand.cd.strike=3;game.godMode=true;
  advance(50,{fwd:true});
  assert.equal(hand.speed,38.5);assert.ok(Math.abs(hand.cd.strike-2)<1e-8);
  advance(1);hand.toggleMount();advance(50);
  advance(500,{fwd:true});assert.ok(Math.abs(hand.speed-143)<1e-7);
  game.godMode=false;advance(1,{fwd:true});
  assert.ok(Math.abs(hand.speed-28.6)<1e-7);
});

test("God mode blocks hits and poison and permits exact in-combat map travel over water",()=>{
  const {api,game,hand,advance}=traversalFixture();
  const mob={isMob:true,level:60,state:"combat",target:hand,evade(){this.state="evade";this.target=null;}};
  game.mobs.push(mob);hand.wake=0;hand.ailments.poison=10;
  hand.hp=20;game.godMode=true;
  new api.Combat(game).damage(mob,hand,500,{school:"phys"});
  advance(10);
  assert.equal(hand.hp,20);assert.equal(hand.dead,false);
  game.gen.waterAt=()=>5;
  api.Game.prototype.teleport.call(game,55,-88);
  assert.equal(hand.pos.x,55);assert.equal(hand.pos.z,-88);
  assert.equal(hand.inCombat,false);
  game.godMode=false;advance(1);assert.ok(hand.hp<20);
});

test("the call includes the approach, hop and seat, with immediate control at cast end",()=>{
  const {game,hand,advance}=traversalFixture();
  const origin=hand.pos.clone();
  hand.toggleMount();
  const horse=hand.casting.horse;
  const pelvis=hand.rig.bones[hand.rig.B.pelvis];
  assert.equal(horse.root.parent,game.scene);
  assert.equal(hand.casting.dur,1);
  const approach=horse.root.position.clone();
  advance(14);
  assert.ok(approach.distanceTo(horse.root.position)>1);
  const crouch=pelvis.position.y;
  advance(16);
  assert.equal(hand.casting.id,"mount");
  assert.ok(!hand.mount);
  assert.ok(hand.pos.equals(origin));
  assert.ok(hand.root.position.distanceTo(origin)>.4);
  assert.ok(pelvis.position.y>crouch+.8);
  const boot=hand.rig.bones[hand.rig.B.footL].getWorldPosition(origin.clone());
  const localBoot=horse.root.worldToLocal(boot);
  assert.ok(localBoot.y>1.85 && localBoot.z<-.5,"outside boot must clear the rump");
  assert.ok([...horse.reinPoints.array].every(Number.isFinite));
  advance(19);
  assert.ok(!hand.mount);
  advance(1);
  assert.equal(hand.casting,null);
  assert.equal(hand.mount,horse);
  assert.equal(horse.transfer,null);
  assert.ok(hand.pos.equals(horse.root.position));
  advance(1,{fwd:true});
  assert.ok(hand.vel.z>0);
});

test("canceling a horse call restores the rider and the loose horse runs away",()=>{
  const {game,hand,advance}=traversalFixture();
  for(const frames of [1,26,49]){
    const origin=hand.pos.clone();
    hand.toggleMount();
    advance(frames);
    const horse=hand.casting.horse;
    const departure=horse.root.position.clone();
    hand.toggleMount();
    assert.equal(hand.casting,null);
    assert.ok(!hand.mount);
    assert.equal(hand.radius,.42);
    assert.ok(hand.root.position.equals(origin));
    assert.ok(hand.rig.bones[hand.rig.B.pelvis].position.y<1.2);
    advance(30);
    assert.ok(horse.root.position.distanceTo(departure)>2);
    assert.ok(hand.pos.equals(origin));
    assert.equal(hand.vel.length(),0);
    advance(40);
    assert.equal(horse.root.parent,null);
  }
  hand.toggleMount();
  advance(30);
  advance(1,{fwd:true});
  assert.ok(!hand.mount && !hand.casting && hand.departingHorse);
  advance(1); // Stop before starting a new call.
  hand.toggleMount();
  advance(50);
  assert.ok(hand.mount);
  advance(25);
  assert.equal(hand.departingHorse,null);
  assert.equal(hand.mount.root.parent,game.scene);
  hand.toggleMount();
  advance(35);
  assert.ok(!hand.mount);
  hand.toggleMount();
  advance(45);
  hand.onHit({pos:hand.pos.clone()},1,{});
  assert.ok(!hand.casting && !hand.mount && hand.departingHorse);
  game.terrain.collide=()=>true;
  advance(30);
  assert.equal(hand.departingHorse,null);
});

test("a horse approaches at an angle when both direct side spots are blocked",()=>{
  const {game,hand,advance}=traversalFixture();
  game.terrain.collide=point=>Math.abs(point.x)>1 && Math.abs(point.z)<.4;
  const origin=hand.pos.clone();
  hand.toggleMount();
  const horse=hand.casting.horse, target=horse.transfer.to;
  assert.ok(Math.abs(target.z)>.4);
  assert.ok(Math.abs(target.distanceTo(origin)-1.14)<1e-6);
  assert.ok(horse.root.position.distanceTo(target)>1);
  advance(6);
  assert.ok(Math.abs(hand.root.rotation.y)>0 && Math.abs(hand.root.rotation.y)<Math.abs(horse.root.rotation.y));
  assert.ok(hand.pos.equals(origin));
  advance(44);
  assert.equal(hand.mount,horse);
  assert.ok(hand.pos.equals(target));
  assert.equal(hand.yaw,horse.root.rotation.y);
});

test("a boxed-in call reveals the horse under the hop and can be cancelled or reversed in place",()=>{
  const {game,hand,advance}=traversalFixture();
  const origin=hand.pos.clone(),pelvis=hand.rig.bones[hand.rig.B.pelvis];
  game.terrain.collide=point=>{point.x+=5;return true;};
  for (const frames of [10,33,49]) {
    hand.toggleMount();
    const horse=hand.casting.horse;
    advance(frames);
    hand.toggleMount();
    assert.ok(!hand.casting && !hand.mount && !hand.departingHorse);
    assert.equal(horse.root.parent,null);
    assert.ok(hand.root.position.equals(origin));
    assert.ok(pelvis.position.y<1.2);
  }
  hand.toggleMount();
  const horse=hand.casting.horse;
  advance(20);
  assert.equal(horse.material.opacity,0);
  advance(9);
  assert.ok(pelvis.position.y>1.85);
  assert.ok(horse.material.opacity>0 && horse.material.opacity<1);
  assert.ok(horse.root.position.equals(origin));
  assert.ok([...horse.reinPoints.array].every(Number.isFinite));
  advance(21);
  assert.equal(hand.mount,horse);
  assert.equal(horse.material.opacity,1);
  assert.ok(hand.pos.equals(origin));
  hand.toggleMount();
  advance(21);
  assert.equal(horse.material.opacity,0);
  advance(14);
  assert.ok(!hand.mount && !hand.departingHorse);
  assert.equal(horse.root.parent,null);
  assert.ok(hand.pos.equals(origin));
  assert.ok(pelvis.position.y<1.2);
});

test("a call on a small ledge uses the rider's footing instead of the drop or deep water",()=>{
  const {game,hand,advance}=traversalFixture();
  game.gen.ground=(x,z)=>Math.hypot(x,z)>.5 ? -4 : 0;
  game.gen.waterAt=x=>x>0 ? -1 : -10;
  const origin=hand.pos.clone();
  hand.toggleMount();
  const horse=hand.casting.horse;
  for(let i=0;i<55;i++){
    advance(1);
    assert.ok(hand.pos.equals(origin) && horse.root.position.equals(origin));
  }
  assert.equal(hand.mount,horse);
  assert.ok(hand.grounded && !hand.swimming);
  assert.equal(hand.radius,.68);
});

test("summoning between close walls keeps the rider centered until the passage opens",()=>{
  const {api,game,hand,advance}=traversalFixture();
  game.solids=new api.Solids();
  for(const sign of [-1,1]){
    const wall=new api.Mesh(new api.Box(.2,4,4));
    wall.position.set(sign*.66,2,0);
    game.solids.add(wall);
  }
  game.solids.prepare(0,0);
  hand.yaw=Math.PI/2;
  const origin=hand.pos.clone();
  hand.toggleMount();
  advance(55);
  assert.ok(hand.mount && hand.pos.equals(origin));
  assert.ok(Math.abs(Math.sin(hand.yaw))<.01);
  assert.equal(hand.radius,.42);
  advance(65,{fwd:true});
  assert.ok(Math.abs(hand.pos.z)>3 && Math.abs(hand.pos.x)<.01);
  assert.equal(hand.radius,.68);
});

test("a horse coasts to rest in five or six seconds and steers toward the camera without snapping",()=>{
  const {game,hand,advance}=traversalFixture();
  hand.toggleMount();advance(50);
  const horse=hand.mount;
  game.ui.mapOpen=true;
  for(const [speed,seconds] of [[20.8,5],[28.6,6]]){
    horse.speed=speed;
    advance(50);
    const first=speed-horse.speed;
    assert.ok(first>0&&first<speed);
    advance(50*(seconds-2));
    assert.ok(horse.speed>0&&horse.speed<first);
    advance(49);assert.ok(horse.speed>0);
    advance(1);assert.equal(horse.speed,0);
  }
  hand.yaw=3;
  game.camRig={yaw:-2.6};
  advance(1,{rmb:true});
  assert.ok(hand.yaw>3&&hand.yaw<3.05);
  advance(110,{rmb:true});
  assert.ok(Math.abs(hand.yaw-game.camRig.yaw)<.01);
  advance(1,{fwd:true});assert.ok(Math.abs(hand.speed-.338)<1e-6);
  advance(78,{fwd:true});assert.ok(hand.speed<20.8-1e-6);
  advance(1,{fwd:true});assert.ok(Math.abs(hand.speed-20.8)<1e-6);
  advance(200,{fwd:true});assert.ok(Math.abs(hand.speed-24.7)<1e-6);
  advance(199,{fwd:true});assert.ok(hand.speed<28.6-1e-6);
  advance(1,{fwd:true});assert.ok(Math.abs(hand.speed-28.6)<1e-6);
});

test("mounted pace follows actual travel, including coasting, braking and a moving dismount",()=>{
  const {hand,advance}=traversalFixture();
  hand.toggleMount();
  advance(50);
  const horse=hand.mount;
  advance(25,{fwd:true});
  assert.ok(horse.speed>5.2);
  advance(150,{fwd:true});
  assert.ok(horse.speed>20.8&&horse.speed<23.4);
  const pace=horse.speed;
  advance(20);
  assert.ok(horse.speed<pace&&horse.speed>16.9);
  advance(450,{fwd:true});
  assert.equal(horse.speed,28.6);
  const cycleRate=speed=>{
    hand.vel.set(0,0,speed);
    const phase=horse.phase;
    horse.pose(hand,.02);
    return ((horse.phase-phase+1)%1)/.02;
  };
  assert.equal(cycleRate(0),0);
  const rates=[2,6,12,28.6].map(cycleRate);
  assert.ok(rates.every((rate,i)=>!i||rate>rates[i-1]));
  advance(20,{back:true});
  assert.ok(Math.abs(horse.speed-15.6)<1e-6);
  const carry=hand.vel.clone();
  hand.toggleMount();
  assert.ok(!hand.mount && !hand.grounded);
  assert.ok(hand.vel.equals(carry));
});

test("standing exits clear the saddle on either side and settle on the ground",()=>{
  const {game,hand,advance}=traversalFixture();
  for(const side of [-1,1]){
    hand.placeAt(0,0,0);
    game.terrain.collide=()=>false;
    hand.toggleMount();
    advance(50);
    const horse=hand.mount;
    const start=hand.pos.clone();
    game.terrain.collide=point=>(point.x-start.x)*side<0;
    hand.toggleMount();
    assert.equal(horse.transfer.side,side);
    advance(12);
    const boot=hand.rig.bones[hand.rig.B[side===-1?"footL":"footR"]];
    const local=horse.root.worldToLocal(boot.getWorldPosition(start.clone()));
    assert.ok(local.y>1.85 && local.z<-.5);
    advance(16);
    const pelvis=hand.rig.bones[hand.rig.B.pelvis];
    const landing=pelvis.position.y;
    advance(7);
    assert.ok(!hand.mount && hand.grounded);
    assert.ok(pelvis.position.y>landing+.08);
    assert.ok((hand.pos.x-start.x)*side>1);
    assert.equal(hand.vel.length(),0);
    assert.equal(horse.root.parent,game.scene);
    advance(70);
    assert.equal(horse.root.parent,null);
  }
});

test("vaulting off a jumping horse preserves momentum and blends into gliding",()=>{
  const {game,hand,advance}=traversalFixture();
  hand.toggleMount();
  advance(50);
  advance(150,{fwd:true});
  const horse=hand.mount;
  advance(1,{jump:true,fwd:true});
  advance(12,{fwd:true});
  assert.ok(horse.jumping && !hand.grounded);
  const velocity=hand.vel.clone(),vertical=hand.vy;
  const start=horse.root.position.clone();
  hand.toggleMount();
  assert.ok(!hand.mount && hand.releasePose);
  assert.ok(hand.vel.equals(velocity));
  assert.equal(hand.vy,vertical);
  advance(4);
  const pelvis=hand.rig.bones[hand.rig.B.pelvis];
  assert.ok(pelvis.position.y>hand.rig.meta.hip+.15);
  assert.ok(horse.root.position.z>start.z && horse.root.position.y>start.y);
  assert.equal(horse.root.parent,game.scene);
  advance(2);
  advance(1,{jump:true,space:true});
  assert.ok(hand.glide);
  advance(8,{space:true});
  assert.equal(hand.releasePose,null);
  assert.equal(horse.root.parent,null);
  assert.ok(hand.glider.visible);
});

function climbingFixture(){
  const {api,game,hand,advance}=traversalFixture("ranger");
  const solids=game.solids=new api.Solids();
  function box(y,height,width=6,depth=2){
    const block=new api.Mesh(new api.Box(width,height,depth));
    block.position.set(0,y+height/2,.5+depth/2);
    solids.add(block);
    solids.prepare(0,0);
  }
  const point=name=>hand.rig.bones[hand.rig.B[name]].getWorldPosition(new api.Vector());
  return {game,hand,advance,box,point};
}

test("a climbing stride keeps alternating hands and boots planted, then holds still for free",()=>{
  const {game,hand,advance,box,point}=climbingFixture();
  const grit=[];
  game.fx={dust:{emit:(...args)=>grit.push(args)}};
  box(0,8);
  advance(20,{fwd:true});
  assert.equal(hand.climb.kind,"mesh");
  const limbs=["handL","handR","footL","footR"];
  const planted=limbs.map(()=>0), swings=limbs.map(()=>0);
  for(let i=0;i<32;i++){
    const before=limbs.map(point);
    advance(1,{fwd:true});
    const travel=limbs.map((name,j)=>{
      const p=point(name), delta=p.distanceTo(before[j]);
      if(delta<.003)planted[j]++;
      if(delta>.05)swings[j]++;
      return delta;
    });
    assert.ok(Math.min(...travel.slice(0,2))<.015,"at least one hand supports the body");
    assert.ok(Math.min(...travel.slice(2))<.015,"a boot supports each push");
  }
  assert.ok(planted.every(count=>count>10)&&swings.every(count=>count>4));
  const grains=grit.length;
  assert.ok(grains>0 && grit.every(args=>args.every(Number.isFinite)));
  const {stam}=hand, phase=hand.climb.phase;
  advance(12);
  const rest=limbs.map(point);
  advance(30);
  assert.equal(hand.stam,stam);
  assert.equal(hand.climb.phase,phase);
  assert.equal(grit.length,grains);
  limbs.forEach((name,j)=>{
    assert.ok(point(name).distanceTo(rest[j])<.009);
    assert.ok(Math.abs(point(name).z-(j<2?.444:.262))<.012);
  });
});

test("diagonal climbs share a speed limit and blocked reaches do not drain stamina",()=>{
  const {hand,advance,box}=climbingFixture();
  box(0,9,3);
  advance(20,{fwd:true});
  const from=hand.pos.clone();
  advance(10,{fwd:true});
  const straight=hand.pos.distanceTo(from);
  from.copy(hand.pos);
  advance(10,{fwd:true,left:true});
  assert.ok(Math.abs(hand.pos.distanceTo(from)-straight)<.005);
  assert.ok(hand.pos.x>from.x && hand.pos.y>from.y);
  advance(45,{left:true});
  const hold=hand.pos.clone(), stamina=hand.stam;
  advance(20,{left:true});
  assert.ok(hand.pos.distanceTo(hold)<1e-6);
  assert.equal(hand.stam,stamina);
  advance(10,{left:true,fwd:true});
  assert.ok(hand.pos.y>hold.y+.2);
  advance(10,{right:true});
  assert.ok(hand.pos.x<hold.x-.25);
  advance(10,{back:true});
  assert.ok(hand.pos.y<hold.y);
});

test("the pull-up braces on the rim, plants a boot, then stays on the raised platform",()=>{
  const {hand,advance,box,point}=climbingFixture();
  box(0,4);
  for(let i=0;i<100&&!hand.mantle;i++)advance(1,{fwd:true});
  assert.ok(hand.mantle && !hand.climb);
  advance(7);
  const palm=point("handL"), start=hand.pos.clone();
  advance(5);
  assert.ok(hand.pos.y>start.y+.25);
  assert.ok(palm.y>4 && palm.y<4.1 && palm.distanceTo(point("handL"))<.02);
  advance(13);
  assert.ok(["footL","footR"].some(name=>point(name).z>.65&&point(name).y>4));
  advance(45);
  assert.ok(hand.grounded&&!hand.climb&&!hand.mantle);
  assert.equal(hand.pos.y,4);
  assert.ok(point("footL").y>4 && point("footR").y>4);
  hand.placeAt(0,0,0);
  box(4.9,.2);
  advance(100,{fwd:true});
  assert.ok(hand.climb && !hand.mantle);
  const stamina=hand.stam;
  advance(20,{fwd:true});
  assert.equal(hand.stam,stamina);
});

test("letting go, kicking into a glide and losing a hold all exit climbing",()=>{
  const {game,hand,advance,box}=climbingFixture();
  box(0,9);
  function catchWall(){
    hand.placeAt(0,0,0);
    advance(55,{fwd:true});
    assert.ok(hand.climb);
  }
  catchWall();
  const y=hand.pos.y;
  advance(1,{drop:true,fwd:true});
  advance(10,{fwd:true});
  assert.ok(!hand.climb&&!hand.glide&&!hand.grounded&&hand.pos.y<y);
  catchWall();
  advance(1,{jump:true,space:true});
  assert.ok(!hand.climb&&hand.glide&&hand.vel.z<0&&hand.vy>0);
  catchWall();
  hand.stam=.05;
  advance(2,{fwd:true});
  assert.ok(hand.exhausted && !hand.climb && !hand.grounded);
  hand.stam=hand.stamMax;
  hand.exhausted=false;
  catchWall();
  game.solids.live=[];
  advance(2);
  assert.ok(!hand.climb&&!hand.grounded&&hand.vy<0);
});

test("traversing a steep bank tracks lateral distance and climbing up clears its crest",()=>{
  const {game,hand,advance}=climbingFixture();
  game.gen.ground=game.gen.height=(x,z)=>Math.min(5,Math.max(0,2.4*(z-.5)));
  advance(45,{fwd:true});
  assert.equal(hand.climb.kind,"terrain");
  const phase=hand.climb.phase, start=hand.pos.clone();
  advance(10,{left:true});
  const cycle=(hand.climb.phase-phase+1)%1;
  assert.ok(hand.pos.x>start.x+.3 && Math.abs(hand.pos.y-start.y)<.005);
  assert.ok(cycle>.32 && cycle<.42);
  advance(140,{fwd:true});
  assert.ok(!hand.climb&&!hand.mantle&&hand.grounded);
  assert.equal(hand.pos.y,5);
});

test("low ledges use a short step-up and narrow trim cannot be mounted",()=>{
  const {game,hand,advance,box}=climbingFixture();
  box(0,1.05);
  advance(5,{fwd:true});
  assert.ok(hand.mantle && hand.mantle.dur<.65);
  advance(40);
  assert.ok(hand.grounded && Math.abs(hand.pos.y-1.05)<.001);
  hand.placeAt(0,0,0);
  game.solids.items=[];
  box(0,1.05,6,.22);
  advance(20,{fwd:true});
  assert.ok(!hand.mantle && !hand.climb && hand.pos.y===0);
});

test("charting a route grants no XP, but landmarks reward each Hand once",()=>{
  const {api,game,recruit,possess,storage}=fixture();
  const scout=recruit("Scout","ranger"),hand=possess(scout);
  const visit=(site,dx=0)=>{
    game.player.pos.set(site.x+dx,0,site.z);
    api.exploreLocation(game);
  };
  visit(api.terrain.start);
  visit(api.terrain.start,200);
  assert.equal(hand.xp,0);
  const fog=api.surveyFor(game),{x,z}=api.terrain.start;
  assert.ok(fog.visible(x,z)&&fog.visible(x+107,z));
  assert.ok(!fog.visible(x-187,z+186)); // Outside the circular edge, inside its bounding box.
  const lake=api.discoverySites.find(s=>s.name==="Mirrormere");
  visit(lake,lake.r+60);
  assert.equal(hand.xp,0);
  visit(lake,lake.r+12);
  visit(lake);
  assert.equal(hand.xp,81);
  const saved=JSON.parse(storage.get("aldmere.family.v1")).hands[0];
  assert.equal(saved.state.discoveries[lake.key],true);
  assert.ok(saved.state.trail.length>=4);
  const soldier=possess(recruit("Oak","soldier"));
  assert.ok(api.surveyFor(game).visible(x,z));
  assert.equal(api.surveyFor(game).personal.size,0);
  visit(lake);
  assert.equal(soldier.xp,27);
  const returned=possess(scout);
  visit(lake);
  assert.equal(returned.xp,81);
  const peak=api.discoverySites.find(s=>s.type==="peak");
  visit(peak,80); // Upper slope, short of the summit shrine.
  visit(api.discoverySites.find(s=>s.type==="watchtower"));
  assert.equal(returned.xp,243);
  visit(peak);
  assert.equal(returned.xp,324); // The shrine is a distinct discovery.
  visit(peak);
  assert.equal(returned.xp,324);
  game.atHome=true;
  assert.ok(api.surveyFor(game).visible(x,z));
});

test("old family and personal charts survive as rounded visits",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Ash","ranger");
  api.family.known[0]=true;
  record.state.explored={65:true};
  possess(record);
  const survey=api.surveyFor(game);
  assert.ok(survey.visible(-4922,-4922));
  assert.ok(survey.visible(-4766,-4766));
  assert.equal(survey.personal.size,1);
});

test("the family chart preserves each hero's reveal radius, including overlapping trails",()=>{
  const {api,game,recruit,possess}=fixture();
  const warrior=recruit("Oak","soldier"),mage=recruit("Elm","wizard"),ranger=recruit("Ash","ranger");
  const visit=(record,x)=>{
    possess(record);
    const survey=api.surveyFor(game);
    survey.visit(x,12.5);
    return survey;
  };
  const ordinary=visit(warrior,12.5);
  assert.equal(ordinary.radius,160*1.33);
  assert.ok(ordinary.uncovered(172.5,12.5));
  assert.ok(!ordinary.uncovered(202.5,12.5));
  assert.equal(visit(mage,1012.5).radius,ordinary.radius);
  const scout=visit(ranger,2012.5);
  assert.equal(scout.radius,160*1.66);
  assert.ok(scout.uncovered(2202.5,12.5));
  assert.ok(!scout.visible(202.5,12.5));
  scout.visit(12.5,12.5);
  const returned=visit(warrior,12.5);
  assert.ok(returned.visible(202.5,12.5));
  assert.ok(!returned.uncovered(202.5,12.5));
  game.atHome=true;
  const combined=api.surveyFor(game);
  assert.ok(combined.uncovered(202.5,12.5));
  assert.ok(!combined.uncovered(1202.5,12.5));
  assert.ok(combined.uncovered(2202.5,12.5));
});

test("God mode reveals landmarks and mailboxes without granting exploration credit",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Oak","soldier"),hand=possess(record);
  game.landmarkPins=game.gen.poi;
  const survey=api.surveyFor(game),site=api.discoverySites.find(site=>site.minor);
  const post=api.mailboxSites.find(site=>site.name==="Castaway Camp");
  const progress=JSON.stringify(record.state),xp=hand.xp;
  assert.equal(survey.landmarks(game).includes(site),false);
  assert.equal(survey.mailboxes().has(post),false);

  game.godMode=true;
  assert.ok(survey.uncovered(site.x,site.z));
  assert.ok(survey.landmarks(game).includes(site));
  assert.ok(survey.mailboxes().has(post));
  assert.equal(JSON.stringify(record.state),progress);
  assert.equal(hand.xp,xp);

  game.godMode=false;
  assert.equal(survey.uncovered(site.x,site.z),false);
  assert.equal(survey.landmarks(game).includes(site),false);
  assert.equal(survey.mailboxes().has(post),false);
});

test("cleared ground shows one anonymous landmark until discovery, even with a duplicate terrain pin",()=>{
  const {api,game,recruit,possess}=fixture();
  const hand=possess(recruit("Oak","soldier"));
  const tower=api.discoverySites.find(site=>site.type==="tower");
  const lake=api.discoverySites.find(site=>site.type==="lake"&&site.r>240);
  game.landmarkPins=game.gen.poi;
  const survey=api.surveyFor(game);
  const approach=(site,distance)=>{
    hand.pos.set(site.x+distance,0,site.z);
    api.exploreLocation(game);
    return survey.landmarks(game).filter(p=>p.name===site.name);
  };
  assert.equal(approach(tower,100).length,0);
  assert.ok(survey.uncovered(tower.x,tower.z));
  const marks=survey.landmarks(game).filter(p=>p.x===tower.x&&p.z===tower.z);
  assert.equal(marks.length,1);
  assert.ok(marks[0].unknown&&!marks[0].name);
  assert.equal(approach(tower,tower.flatten+10.1).length,0);
  assert.equal(approach(tower,tower.flatten+10).length,1);
  assert.ok(!survey.landmarks(game).some(p=>p.unknown&&p.x===tower.x&&p.z===tower.z));
  assert.equal(approach(lake,lake.r+70).length,0);
  assert.ok(survey.landmarkMark(lake).unknown);
  const [shore]=approach(lake,lake.r+10);
  assert.ok(survey.found(lake));
  assert.ok(!survey.uncovered(lake.x,lake.z));
  assert.ok(survey.uncovered(shore.x,shore.z));
  assert.ok(Math.hypot(shore.x-lake.x,shore.z-lake.z)<=lake.r);
  assert.equal(approach(lake,50)[0],lake);
});

test("the same ten-metre boundary works for each class and each discovery pays once",()=>{
  const {api,game,recruit,possess}=fixture();
  const ring=api.discoverySites.find(s=>s.name==="Watcher's Ring");
  const rewards=[];
  game.ui.experience=(unit,label,amount)=>rewards.push([unit.role,label,amount]);
  game.landmarkPins=game.gen.poi;
  for(const role of ["soldier","wizard","ranger"]){
    const p=possess(recruit(role,role));
    const survey=api.surveyFor(game);
    const approach=distance=>{
      p.pos.set(ring.x+ring.flatten+distance,0,ring.z);
      api.exploreLocation(game);
      return survey.landmarks(game).find(pin=>pin.x===ring.x&&pin.z===ring.z);
    };
    assert.ok(approach(10.01).unknown);
    assert.equal(p.xp,0);
    assert.equal(approach(10).name,ring.name);
    assert.equal(approach(-1).name,ring.name);
  }
  assert.deepEqual(rewards,[["soldier","Discover",27],["wizard","Discover",27],["ranger","Discover",81]]);
});

test("kill rewards follow the hero and skip grey enemies and kills by other actors",()=>{
  const {api,game,recruit,possess}=fixture();
  const hand=possess(recruit("Oak","soldier")),rewards=[];
  game.ui.experience=(unit,label,amount)=>{assert.equal(unit,hand);rewards.push([label,amount]);};
  game.spawns={died(){}};
  game.familyWorld.skin=()=>{};
  const kill=(level,killer)=>api.Game.prototype.onMobDeath.call(game,{name:"Boar",typeId:"boar",family:"Beast",level},killer);
  hand.level=10;
  kill(10,{});
  kill(1,hand);
  assert.equal(rewards.length,0);
  kill(10,hand);
  assert.deepEqual(rewards,[["Kill",api.combatXp(10,10)]]);
  assert.equal(hand.xp,rewards[0][1]);
});

test("family terrain does not give a new Hand another Hand's landmarks or mailbox directions",()=>{
  const {api,game,recruit,possess}=fixture();
  const camp=api.terrain.start,post=api.nearestMapSite(camp);
  game.landmarkPins=game.gen.poi;
  const scout=possess(recruit("Ash","ranger"));
  scout.pos.set(camp.x,0,camp.z);
  api.exploreLocation(game);
  const hasCamp=survey=>survey.landmarks(game).some(p=>p.name===post.name);
  assert.ok(hasCamp(api.surveyFor(game)));
  const next=possess(recruit("Oak","soldier"));
  const survey=api.surveyFor(game);
  assert.ok(survey.visible(camp.x,camp.z));
  assert.ok(!hasCamp(survey));
  assert.equal(api.nearestMapSite(camp,survey.mailboxes()),undefined);
  next.pos.set(-4930,0,-3480);
  api.exploreLocation(game);
  assert.equal(api.nearestMapSite(camp,survey.mailboxes()).name,"Brackenford");
  assert.ok(!hasCamp(survey));
  game.atHome=true;
  assert.ok(hasCamp(api.surveyFor(game)));
  assert.ok(api.surveyFor(game).mailboxes().has(post));
});

test("resource deadlines survive closing the game and expire even when standing still",()=>{
  const start=1700000000000;
  let now=start;
  function open(save){
    const world=fixture(save),{api,context,recruit,possess,game}=world;
    context.Date=class extends Date{static now(){return now;}};
    const hand=possess(api.family.hands[0]??recruit("Ash","ranger"));
    game.memorials={stones:new Map(),refresh(){}};
    game.familyWorld=api.setupFamilyWorld(game,{});
    game.familyWorld.refresh();
    return {...world,hand,find:key=>game.interactables.find(n=>n.key===key),
      visible:key=>game.familyWorld.snapshot().objects.some(o=>o.key===key)};
  }
  const first=open(),{api,game,hand,storage}=first;
  const gather=kind=>{
    const node=game.interactables.find(n=>n.kind===kind);
    hand.pos.copy(node.position);node.interact(hand);
    api.advanceFieldCast(game,hand,hand.casting,2);
    assert.ok(!first.visible(node.key));
    return node.key;
  };
  const herb=gather(2),iron=gather(4);
  const save=JSON.parse(storage.get("aldmere.family.v1"));
  assert.equal(save.nodes[herb],start+90000);
  assert.equal(save.nodes[iron],start+180000);
  // Exercise a longer saved deadline without changing the game's balance.
  save.nodes[iron]=start+3600000;
  now+=5*60000;
  const second=open(save);
  assert.ok(second.visible(herb)&&second.find(herb).available());
  assert.ok(!second.visible(iron)&&!second.find(iron).available());
  assert.equal(second.api.family.nodes[iron]-now,55*60000);
  now=start+3600000-1;
  second.game.familyWorld.tick(0);
  assert.ok(!second.visible(iron));
  now++;
  second.game.familyWorld.tick(0);
  assert.ok(second.visible(iron)&&second.find(iron).available());
  now=start+3*3600000;
  const third=open(save);
  assert.ok(third.visible(iron)&&third.visible(herb));
});

test("trail encounters and resources cover the backcountry with stable, dry sites",()=>{
  const {api,game,recruit,possess}=fixture();
  game.memorials={stones:new Map(),refresh(){}};
  const hand=possess(recruit("Oak","soldier"));
  const field=api.setupFamilyWorld(game,{}),roster=new api.Spawns(game);
  const resources=field.nodes.filter(n=>n.gather);
  assert.equal(new Set(resources.map(n=>n.key)).size,resources.length);
  const trails=api.discoverySites.filter(s=>s.minor);
  const encounters=roster.points.filter(p=>p.grp.key);
  const supplies=resources.filter(n=>n.key.startsWith("trail/"));
  assert.ok(encounters.length>trails.length/4&&supplies.length>trails.length/4);
  for(const p of encounters)assert.ok(!api.isSpecialEnemyType(p.type));
  for(const {position:{x,z}} of supplies){
    assert.ok(game.gen.height(x,z)>game.gen.waterAt(x,z,true));
    assert.ok(game.gen.roadFactor(x,z)<.3);
  }
  const node=supplies[0],shown=()=>field.snapshot().objects.some(o=>o.key===node.key);
  hand.pos.copy(node.position);hand.pos.x+=250;field.tick(0);
  assert.ok(shown());
  hand.pos.x+=100;field.tick(0);assert.ok(!shown());
  hand.pos.x-=100;field.tick(0);assert.ok(shown());
});

test("camp herbs and timber award XP only after a successful gather",()=>{
  const {api,game,recruit,possess}=fixture();
  const hand=possess(recruit("Ash","ranger"));
  game.familyWorld=api.setupFamilyWorld(game,{});
  game.familyWorld.refresh();
  const chats=[],rewards=[];
  game.ui.experience=(unit,label,amount)=>{assert.equal(unit,hand);rewards.push([label,amount]);};
  game.chat=line=>chats.push(line);
  for(const kind of [2,3]){
    const target=game.interactables.find(item=>item.kind===kind);
    assert.ok(target);
    hand.pos.copy(target.position);
    hand.moving=true;target.interact(hand);assert.ok(!hand.casting);
    hand.moving=false;
    const before=hand.xp;
    const bag=hand.inventory.slots;
    hand.inventory.slots=bag.map(()=>({itemId:"iron_ore",quantity:8}));
    target.interact(hand);api.advanceFieldCast(game,hand,hand.casting,2);
    assert.ok(target.available());assert.equal(hand.xp,before);
    hand.inventory.slots=bag;
    target.interact(hand);
    api.advanceFieldCast(game,hand,hand.casting,.1);
    assert.equal(hand.xp,before);
    api.advanceFieldCast(game,hand,hand.casting,2);
    assert.equal(hand.xp,before+20);
    assert.ok(!target.available());
    assert.match(chats.at(-1),/\+20 XP/);
    target.interact(hand);assert.ok(!hand.casting);
    assert.ok(hand.inventory.slots.some(slot=>slot?.itemId===(kind===2?"wayleaf":"timber")));
  }
  assert.deepEqual(rewards,[["Herb",20],["Cutting",20]]);
});

test("running or pending movement prevents cast starts without stopping the Hand",()=>{
  const {game,hand,advance}=traversalFixture("wizard");
  hand.skills=["ward","exchange","nova"];
  const mana=hand.mana;
  const blocked=()=>{
    hand.toggleMount();hand.castSpell("ward");
    assert.ok(!hand.casting&&!hand.horseModel&&!hand.departingHorse);
    assert.equal(hand.mana,mana);assert.equal(hand.gcd,0);
  };
  for(const input of [{fwd:true},{rmb:true,lmb:true},{strafeR:true},{rmb:true,left:true}]){
    game.input={state:()=>input};blocked();
  }
  game.input={state:()=>({})};
  hand.autorun=true;blocked();assert.ok(hand.autorun);
  hand.autorun=false;advance(2,{fwd:true});blocked();
  advance(1);hand.castSpell("ward");
  assert.equal(hand.casting.id,"ward");
});

test("a fresh mid-jump Space vaults straight into a glide, holding the first press does not",()=>{
  const {hand,advance}=traversalFixture();
  hand.toggleMount();advance(50);
  advance(120,{fwd:true});
  const horse=hand.mount;
  advance(1,{jump:true,space:true});advance(12,{space:true});
  assert.ok(horse.jumping&&!hand.grounded&&hand.mount&&!hand.glide);
  advance(1);
  const velocity=hand.vel.clone(),vy=hand.vy,stam=hand.stam;
  advance(1,{jump:true,space:true});
  assert.ok(hand.glide&&hand.releasePose&&!hand.mount);
  assert.equal(hand.departingHorse,horse);
  assert.ok(hand.vel.equals(velocity));assert.equal(hand.vy,vy);
  assert.ok(hand.stam<stam);
  advance(5,{space:true});assert.ok(hand.glide);
  advance(1);assert.equal(hand.glide,null);
});

test("an exhausted rider stays in the saddle if the glider cannot open",()=>{
  const {hand,advance}=traversalFixture();
  hand.toggleMount();advance(50);
  advance(1,{jump:true,space:true});advance(11);
  assert.ok(hand.mount.jumping&&!hand.grounded);
  hand.stam=0;hand.exhausted=true;
  advance(1,{jump:true,space:true});
  assert.ok(hand.mount&&!hand.glide&&!hand.departingHorse);
});

function walkOffLedge(mounted){
  const {game,hand,advance}=traversalFixture();
  if(mounted){hand.toggleMount();advance(50);assert.ok(hand.mount);advance(120,{fwd:true});}
  const edge=hand.pos.z+1;
  game.gen.ground=game.gen.height=(x,z)=>z>edge?-10:0;
  game.gen.waterAt=()=>-20;
  for(let i=0;i<60&&hand.grounded;i++)advance(1,{fwd:true});
  assert.ok(!hand.grounded&&hand.pos.y<0&&hand.vy<0);
  return {hand,advance};
}

test("a ledge fall starts immediately and accepts a jump just before 200 ms on foot and in the saddle",()=>{
  for(const mounted of [false,true]){
    const {hand,advance}=walkOffLedge(mounted);
    const firstHeight=hand.pos.y,firstVelocity=hand.vy;
    advance(8,{fwd:true}); // 180 ms including the first falling tick.
    assert.ok(hand.pos.y<firstHeight&&hand.vy<firstVelocity);
    advance(1,{fwd:true,jump:true,space:true});
    assert.ok(!hand.grounded&&!hand.glide&&hand.vy>0);
    assert.ok(mounted?hand.mount.jumping:hand.jumped);
  }
});

test("a fresh Space after 200 ms deploys the glider from a ledge fall on foot or in the saddle",()=>{
  for(const mounted of [false,true]){
    const {hand,advance}=walkOffLedge(mounted);
    const horse=hand.mount;
    advance(9,{fwd:true,space:true});
    advance(1,{fwd:true}); // 220 ms after leaving the ledge.
    const velocity=hand.vel.clone(),vy=hand.vy;
    assert.ok(vy<0&&!hand.glide&&!hand.jumped&&!horse?.jumping);
    assert.equal(hand.mount,horse);
    advance(1,{jump:true,space:true});
    assert.ok(hand.glide&&hand.glider?.visible&&!hand.mount);
    assert.ok(hand.vel.equals(velocity));assert.equal(hand.vy,vy);
    if(mounted)assert.equal(hand.departingHorse,horse);
    advance(3,{space:true});assert.ok(hand.glide);
    advance(1);assert.equal(hand.glide,null);
  }
});

test("trail sites cover the island and all roads at base running speed",()=>{
  // Rebuild against the live height field, including the land between stops.
  require("node:child_process").execFileSync(process.execPath,[path.join(__dirname,"../tools/trail-sites.cjs"),"--check"]);
  const {api,game}=fixture(),gen=game.gen;
  const stops=api.discoverySites.filter(s=>s.minor);
  assert.equal(new Set(stops.map(s=>s.zone)).size,api.terrain.zones.length);
  assert.equal(new Set(stops.map(s=>s.name)).size,stops.length);
  assert.equal(new Set(stops.map(s=>s.key)).size,stops.length);
  for(const type of new Set(stops.map(s=>s.type))){
    const model=api.trailModel(type);
    assert.ok(model.colliders.length,type);
    assert.ok(model.hi.boundingSphere.radius>1,type);
  }
  for(const s of stops){
    assert.equal(gen.zones[api.atlasZone(gen,s.x,s.z)]?.id,s.zone,s.name);
    assert.ok(gen.height(s.x,s.z)>gen.waterAt(s.x,s.z,true),s.name);
    assert.equal(gen.roadFactor(s.x,s.z),0,s.name);
  }
  // Sample the backcountry independently of the generator's candidates.
  for(let z=-6000;z<=6100;z+=87)for(let x=-6000;x<=6000;x+=87){
    if(gen.coastDistance(x,z)<25||gen.ground(x,z)<gen.waterAt(x,z)||gen.slope>1)continue;
    const points=[...api.trailsNear(x,z),...api.terrain.landmarks,...gen.lakes];
    assert.ok(points.some(p=>Math.hypot(p.x-x,p.z-z)-(p.r??0)<30*api.footRunSpeed),x+","+z);
  }
});

test("the ten viewpoints have walkable approaches, including the route from the market into the bakery",()=>{
  const {api,game:g,recruit,possess}=fixture();
  const hand=possess(recruit("Walker","ranger"));
  g.entered=true;g.ui.e={help:{hidden:true}};
  g.solids=new api.Solids();g.mats={};g.timeU={value:0};
  g.terrain=new api.Terrain(g.scene,g.gen,null,{},null);
  hand.footfalls=hand.kickDust=()=>{};
  const sites=api.terrain.vistas, names=sites.map(v=>v.name);
  assert.deepEqual([...names],["Brackenford","Bellhaven","Deepwood","Understone","Bakers’ Row",
    "Mirefen","Goldenreach","Saltwind","Giantsteps","Snowline Camp"]);
  const path=(id,count)=>Array.from({length:count},(_,i)=>[api.vistaPath(id,-1-i),-1-i]);
  const bakery=sites.find(v=>v.id==="oven"),market=sites.find(v=>v.id==="gate");
  const routes={
    mill:[...path("mill",14),[0,-15],[-5,-15],[-11.2,-15]],
    gate:[[-1,-3],[-4,-8],[-6,-11],[-6,-16],[-6,-22],[-7,-31],[-7,-41],[-7.55,-51],
      api.vistaLocal(market,bakery.x,bakery.z)],
    brook:[[.7,-2],[2,-3],[3.5,-3.6],[5,-4],[7,-5.7]],
    forge:[[0,-7],[5,-10],[9,-11]],
    oven:[[0,-4],[0,-9],[0,-12]],
    fen:path("fen",64),downs:path("downs",39),
    tide:[[0,-6],[-1.9,-8],[-1.9,-11]],
    crag:[[0,-4.5]],camp:[[0,-7],[2,-12]]
  };
  for(const v of sites){
    api.streamWalks(g,v.x,v.z);
    g.solids.prepare(v.x,v.z);
    const root=g.walks.get(v).root;
    assert.ok(root.visible&&root.parent===g.scene&&g.solids.live.length,v.name);
    hand.placeAt(v.x,v.z,v.yaw+Math.PI);
    assert.ok(hand.pos.y>=g.gen.waterAt(v.x,v.z)-.1,v.name);
    assert.ok(hand.roomAt(hand.pos.x,hand.pos.y,hand.pos.z),v.name);
    for(const [u,w] of routes[v.id]){
      const [x,z]=api.visitPoint(v,u,w);
      const distance=()=>Math.hypot(x-hand.pos.x,z-hand.pos.z);
      for(let i=0;i<180&&distance()>.19;i++){
        hand.yaw=Math.atan2(x-hand.pos.x,z-hand.pos.z);
        hand.update(.02,{fwd:true});
        if(v.id!=="tide")assert.ok(!hand.swimming,v.name);
      }
      assert.ok(distance()<=.19,v.name+" blocked at "+u+", "+w);
    }
    if(v.id==="tide")assert.ok(hand.swimming);
    if(v.id==="crag")assert.ok(hand.grounded&&hand.pos.y>v.base+4);
    if(v.id==="fen")assert.ok(hand.grounded&&hand.pos.y>.7);
    const decks=g.gen.bridges.length;
    api.streamWalks(g,v.x,v.z);
    assert.equal(g.gen.bridges.length,decks);
  }
});

for(const [backstory,route] of [["farm","Cliff road"],["snow","Prison road"],["beach","Divers’ lane"]]){
  test("an unmounted recruit can follow "+route+" through consecutive discoveries",()=>{
    const {api,game,recruit,possess,storage}=fixture();
    const record=recruit("Walker","soldier");
    record.profile.backstory=backstory;
    const hand=possess(record);
    game.entered=true;game.landmarkPins=game.gen.poi;game.ui.e={help:{hidden:true}};
    game.solids=new api.Solids();
    const terrain=game.terrain=new api.Terrain(game.scene,game.gen,null,{},null);
    const road=api.terrain.roads.find(r=>r.name===route);
    const survey=api.surveyFor(game),times=[];
    game.activity={add(event){if(event==="Discovered landmark")times.push(game.time);}};
    hand.footfalls=()=>{};
    hand.placeAt(...road.points[0],Math.PI);
    const stream=()=>{
      const {x,z}=hand.pos,half=api.terrain.size/2;
      const col=Math.floor((x+half)/api.chunkSize),row=Math.floor((z+half)/api.chunkSize);
      for(let cx=col-1;cx<=col+1;cx++)for(let cz=row-1;cz<=row+1;cz++){
        const k=terrain.key(cx,cz);
        if(terrain.chunks.has(k)||terrain.distToChunk(cx,cz,x,z)>35)continue;
        const chunk={cx,cz,d:Infinity};
        terrain.chunks.set(k,chunk);
        terrain.onProps(chunk,game.gen.run({kind:"props",cx,cz}));
      }
    };
    const start=game.time;
    let unknown,frame=0;
    // Stations on the newer map are about 15 metres apart. Walk the first
    // 700 metres of each road on a fresh Hand. Divers’ lane is on Pearl Keys.
    let metres=0,last=road.points[0];
    for(const [x,z] of road.points.slice(1)){
      metres+=Math.hypot(last[0]-x,last[1]-z);
      last=[x,z];
      if(metres>700)break;
      while(Math.hypot(x-hand.pos.x,z-hand.pos.z)>.5){
        assert.ok(game.time-start<160,"road blocked");
        stream();
        hand.yaw=Math.atan2(x-hand.pos.x,z-hand.pos.z);
        hand.update(.05,{fwd:true});game.time+=.05;
        if(++frame%5!==0)continue;
        api.exploreLocation(game);
        if(backstory==="farm"&&!unknown)unknown=survey.landmarks(game).find(pin=>pin.unknown&&pin.type==="dolmen");
      }
    }
    assert.ok(!hand.mount&&!game.godMode);
    assert.ok(times.length>=3);
    for(const [i,t] of times.entries())assert.ok(t-(times[i-1]??start)<=30);
    assert.ok(game.time-times.at(-1)<=30);
    const found=survey.landmarks(game).filter(p=>p.minor);
    if(backstory==="farm"){
      assert.ok(unknown&&!unknown.name);
      assert.ok(found.some(site=>site.x===unknown.x&&site.z===unknown.z&&site.name));
      assert.equal(hand.xp,3*found.length);
    }
    const saved=JSON.parse(storage.get("aldmere.family.v1")).hands[0];
    for(const site of found){
      assert.ok(saved.state.discoveries[site.key]);
      const tile=terrain.chunks.get(terrain.key(Math.floor((site.x+api.terrain.size/2)/api.chunkSize),
        Math.floor((site.z+api.terrain.size/2)/api.chunkSize)));
      const instances=tile.propData.types[site.type];
      assert.ok(instances?.some((x,i)=>i%6===0&&x===site.x&&instances[i+2]===site.z),site.name);
    }
  });
}

test("every biome has a bounded location chart and map coordinates round trip",()=>{
  const {api,game}=fixture();
  const regions=api.atlasRegions(game.gen,96);
  assert.equal(regions.length,api.terrain.zones.length);
  assert.equal(regions.flatMap(r=>r.sites).length,api.discoverySites.length);
  for(const {zone,id,frame,loops} of regions){
    assert.equal(game.gen.zoneAt(...zone.site),id);
    assert.ok(loops.length&&frame.span>0&&frame.span<api.worldFrame.span);
    const project=api.atlasProjection(frame,720);
    for(const loop of loops){
      const xy=loop.map(point=>project(...point));
      assert.ok(xy.every(([x,y])=>x>=0&&x<=720&&y>=0&&y<=720));
    }
    const [x,y]=project(...zone.site),world=api.atlasPoint(frame,x/720,y/720);
    assert.ok(Math.hypot(world.x-zone.site[0],world.z-zone.site[1])<1e-8);
  }
});

test("the zoomed atlas previews and pans to the clicked land without following water or revealing pins",()=>{
  const {api,game,possess,recruit,context}=fixture();
  context.performance=performance;
  context.matchMedia=()=>({matches:false});
  possess(recruit("Ash","ranger"));
  game.landmarkPins=[];
  const events={},tip={style:{}},rect={left:35,top:60,width:600,height:600};
  const canvas={width:1200,style:{},setAttribute(){},getBoundingClientRect:()=>rect,
    addEventListener(type,fn){events[type]=fn;}};
  const atlas=new api.RegionAtlas({g:game,mapCss:rect.width,drawWorldMap(){},
    e:{mapc:canvas,map:{addEventListener(){}},mapTip:tip},graveGuide:{at:()=>null},mailGuide:{hover:()=>false}});
  atlas.regions=api.atlasRegions(game.gen,128);
  const region=name=>atlas.regions[game.gen.zoneIndex[name]];
  const eventAt=(x,z)=>{
    const [u,v]=api.atlasProjection(atlas.frame,rect.width)(x,z);
    assert.ok(u>0&&u<rect.width&&v>0&&v<rect.height);
    return {clientX:rect.left+u,clientY:rect.top+v};
  };
  const home=region("greenhollow"),next=region("whisperwood");
  atlas.select(home,true);
  const east=eventAt(-4060,-3430);
  events.mousemove(east);
  assert.equal(atlas.highlight,next);
  assert.ok(tip.textContent.includes(next.zone.name));
  assert.equal(canvas.style.cursor,"pointer");
  assert.ok(!atlas.contains(atlas.point(east)));
  assert.equal(api.surveyFor(game).uncovered(-4060,-3430),false);
  for(const p of [eventAt(-5960,-1900),eventAt(-6340,-3570),eventAt(-5000,-3620)]){
    events.mousemove(p);events.click(p);
    assert.equal(atlas.highlight,null);
    assert.equal(atlas.region,home);
    assert.equal(atlas.transition,null);
  }
  events.click(east);
  assert.equal(atlas.region,next);
  assert.equal(atlas.transition.pan,home);
  assert.equal(atlas.transition.frame,home.frame);
  assert.equal(tip.style.display,"none");
  context.matchMedia=()=>({matches:true});
  atlas.select(home,true);
  events.click(eventAt(-4700,-2080));
  assert.equal(atlas.region,region("silk"));
  assert.equal(atlas.transition,null);

  atlas.select(home,true);
  const river=eventAt(-4388,-2927);
  assert.equal(atlas.regionAt(atlas.point(river)),region("whisperwood"));
  events.click(river);
  assert.equal(atlas.region,home);
  atlas.select(region("meadows"),true);
  events.click(eventAt(...region("bellhaven").zone.site));
  assert.equal(atlas.region,region("bellhaven"));
  atlas.select(region("saltwind"),true);
  events.click(eventAt(0,6600));
  assert.equal(atlas.region,region("saltwind"));
  assert.ok(atlas.regions.coast.loops.length>1);
});

test("each mapped object has its own drawing and uses the chart palette",()=>{
  const {api,game}=fixture();
  const types=new Set([...game.gen.poi,...api.discoverySites].map(pin=>pin.type));
  for(const type of ["waystone","wayleaf","alder","mailbox","quest","tombstone"])types.add(type);
  const drawings=new Set();
  for(const type of types){
    const layers=api.chartSketches[type];
    assert.ok(layers?.length,type);
    for(const [style,path] of layers){
      assert.ok(api.chartInks[style]||["wash","line","light","fine"].includes(style),style);
      assert.match(path,/^M/,type);
    }
    drawings.add(JSON.stringify(layers));
  }
  assert.equal(drawings.size,types.size);
});

test("hovering a drawn landmark respects exploration and the drawing's raised centre",()=>{
  const {api,game,possess,recruit}=fixture();
  const hand=possess(recruit("Ash","ranger"));
  const cave=game.gen.poi.find(pin=>pin.type==="cave");
  game.landmarkPins=[cave];
  const atlas=Object.assign(Object.create(api.RegionAtlas.prototype),{
    g:game,ui:{mapCss:780},canvas:{width:1560},
    region:{sites:[],frame:{span:2600}},contains:()=>true
  });
  const unit=atlas.frame.span/atlas.ui.mapCss;
  const top={x:cave.x,z:cave.z-20*unit,unit};
  assert.equal(atlas.nearestPin(top),null);
  hand.pos.set(cave.x,0,cave.z);
  api.exploreLocation(game);
  assert.equal(atlas.nearestPin(top).name,cave.name);
  assert.equal(atlas.nearestPin({...top,z:cave.z+30*unit}),null);
});

test("every race can take any backstory, then resume elsewhere without returning to camp",()=>{
  const {api,game,recruit,possess}=fixture();
  const starts=api.terrain.starts;
  assert.equal(Object.keys(starts).length,3);
  assert.equal(new Set(Object.values(starts).map(start=>start.zone)).size,3);
  for(const [backstory,start] of Object.entries(starts)){
    assert.equal(game.gen.zones[api.atlasZone(game.gen,start.x,start.z)].id,start.zone);
    assert.ok(game.gen.height(start.x,start.z)>game.gen.waterAt(start.x,start.z));
    assert.equal(api.nearestMapSite(start).name,start.camp);
    const sizes=new Set();
    for(const race of ["human","dwarf","elf"]){
      const record=recruit(backstory+race,"ranger");
      Object.assign(record.profile,{race,backstory});
      const hand=possess(record);
      sizes.add(api.heroLook(record.profile).height);
      assert.equal(api.activeLocation(record).x,start.x);
      assert.deepEqual([hand.pos.x,hand.pos.z,hand.yaw],[start.x,start.z,start.yaw]);
      hand.pos.x+=13;
      hand.level=60;assert.ok(game.heroSave.write(hand));
      const restored=possess(record);
      assert.equal(restored.pos.x,start.x+13);
      assert.equal(restored.level,60);
    }
    assert.equal(sizes.size,3);
  }
  assert.ok(Math.max(...Object.values(starts).map(s=>s.z))>4950);
  assert.equal(api.worldLimit,api.terrain.size/2-50);
});

test("the three arrival districts match the continent and both city enclaves stay enclosed",()=>{
  const {api,game}=fixture(),gen=game.gen;
  const {zones,size}=api.terrain,step=65;
  const borders=zones.map(()=>new Set()),area=zones.map(()=>0),row=[];
  assert.equal(api.atlasZone(gen,-size/2,-size/2),-1);
  // Measure the real shoreline, including marshes and inland water.
  for(let z=-size/2;z<size/2;z+=step){
    let left=-1;
    for(let x=-size/2,i=0;x<size/2;x+=step,i++){
      const id=api.atlasZone(gen,x,z);
      if(id>=0){
        area[id]+=step**2;
        for(const other of [left,row[i]])if(other>=0&&other!==id){
          borders[id].add(zones[other].id);borders[other].add(zones[id].id);
        }
      }
      row[i]=left=id;
    }
  }
  const land=area.reduce((sum,n)=>sum+n,0);
  // The old island covered ~59 km² across 21 locations.
  assert.ok(land>70e6);
  assert.ok(land/zones.length>1.95e6&&land/zones.length<2.5e6);
  const adjacent=id=>Array.from(borders[gen.zoneIndex[id]]).sort();
  assert.deepEqual(adjacent("greenhollow"),["mirefen","silk","whisperwood","wreckers"]);
  assert.deepEqual(adjacent("stonegrave"),["hrimstead","pinehollow","russet"]);
  assert.deepEqual(adjacent("saltwind"),[]); // A shipwreck on an island.
  assert.deepEqual(adjacent("bellhaven"),["meadows"]);
  assert.deepEqual(adjacent("vesper"),["cairnmoor"]);
  assert.ok(adjacent("cinder").includes("nightwood"));
  assert.ok(area[gen.zoneIndex.cinder]>3.5e6);
  const regions=api.atlasRegions(gen,128);
  assert.ok(regions[gen.zoneIndex.meadows].loops.length>=2);
  assert.ok(regions[gen.zoneIndex.cairnmoor].loops.length>=2);
  assert.ok(regions[gen.zoneIndex.saltwind].loops.length>=2);
});

test("the planned road network, local landmarks, dry waystones and viable encounter packs cover the continent",()=>{
  const {api,game}=fixture(),gen=game.gen,world=api.terrain;
  const roads=new Set(),spawns=new api.Spawns(game);
  for(const road of world.roads){
    for(let j=1;j<road.points.length;j++){
      const [x,z]=road.points[j-1],[u,v]=road.points[j];
      const steps=Math.ceil(Math.hypot(u-x,v-z)/25);
      for(let k=0;k<=steps;k++){
        const a=x+(u-x)*k/steps,b=z+(v-z)*k/steps;
        const id=api.atlasZone(gen,a,b);
        assert.ok(id>=0,road.name);
        roads.add(id);
        assert.ok(gen.ground(a,b)>=gen.waterAt(a,b)-.5,road.name);
      }
    }
  }
  for(const [i,zone] of world.zones.entries()){
    // The survey leaves the island, Rimewatch and Nightwood roadless.
    assert.equal(roads.has(i),!["rimewatch","nightwood","saltwind"].includes(zone.id),zone.id);
    assert.equal(api.atlasZone(gen,...zone.graveyard),i,zone.id);
    assert.ok(gen.ground(...zone.graveyard)>gen.waterAt(...zone.graveyard),zone.id);
    assert.ok(world.landmarks.some(s=>s.zone===zone.id),zone.id);
    assert.ok(world.spawnGroups.some(s=>s.zone===zone.id),zone.id);
  }
  for(const site of world.landmarks){
    assert.equal(gen.zones[api.atlasZone(gen,site.x,site.z)]?.id,site.zone,site.name);
  }
  assert.ok(spawns.points.length>world.spawnGroups.reduce((total,g)=>total+g.n,0));
  assert.equal(new Set(spawns.points.map(p=>p.key)).size,spawns.points.length);
  const residents=new Map();
  for(const point of spawns.points){
    const {x,z,grp,lv}=point;
    const zone=gen.zones[api.atlasZone(gen,x,z)];
    assert.equal(zone?.id,grp.zone,point.key);
    assert.ok(lv[0]>=zone.levels[0]&&lv[1]<=zone.levels[1]&&lv[0]<=lv[1],point.key);
    assert.ok(gen.height(x,z)>gen.waterAt(x,z),point.key);
    assert.ok(grp.pool.every(type=>Object.hasOwn(api.enemies,type)),point.key);
    if(grp.wild){
      assert.ok(grp.pool.every(type=>!api.isSpecialEnemyType(type)),point.key);
      assert.ok(gen.slope<=.6,point.key);
    }
    if(!api.isSpecialEnemyType(point.type))residents.set(grp.zone,(residents.get(grp.zone)??0)+1);
  }
  for(const zone of world.zones)assert.ok(residents.get(zone.id)>=220,zone.name);
});

test("old families retain named discoveries, mail, quest credit and a backup after the island moves",()=>{
  const old=fixture().api.family;
  delete old.worldVersion;
  old.hands.push({profile:{id:"Oak",name:"Oak",role:"soldier"},state:{level:12,hp:3,x:0,z:1000,y:500,
    boxes:{"mail/2":{x:185,z:1252}},trail:[123],discoveries:{"lake/-470,1210":true},glide:{elapsed:.4}}});
  old.souls["-249,863/0"]={owner:"Oak",type:"grave_reader",level:4};
  const {api,storage}=fixture(old),hand=api.family.hands[0],state=hand.state;
  assert.deepEqual(JSON.parse(storage.get("aldmere.family.v1.old-island")),JSON.parse(JSON.stringify(old)));
  assert.equal(hand.profile.backstory,"farm");assert.equal(hand.profile.race,"human");
  assert.equal(state.x,api.terrain.start.x);assert.equal(state.z,api.terrain.start.z);
  assert.equal(state.y,undefined);assert.equal(state.glide,null);assert.equal(state.hp,3);assert.equal(state.level,12);
  const post=api.mailboxSites.find(p=>p.name==="Brackenford");
  assert.equal(state.boxes[post.key].z,post.z);
  assert.ok(state.discoveries[api.discoverySites.find(s=>s.name==="Mirrormere").key]);
  const reader=api.terrain.spawnGroups.find(s=>s.pool[0]==="grave_reader");
  assert.equal(api.family.souls[reader.x+","+reader.z+"/0"].owner,"Oak");
  state.x=1234;
  assert.equal(fixture(api.family).api.family.hands[0].state.x,1234);
});

test("the coast rises out of the water before blending into inland terrain",()=>{
  const {game:{gen}}=fixture();
  gen.coastDistance=x=>x;

  assert.ok(gen.continent(-2,0,3.2)<0);
  assert.equal(gen.continent(0,0,3.2),0);
  assert.ok(gen.continent(2,0,3.2)>=.2);
  assert.ok(gen.continent(5,0,3.2)>=.45);
  assert.equal(gen.continent(360,0,3.2),3.2);
});

test("the standalone worker generates the same terrain, prop types and map as the game",()=>{
  const {api,game}=fixture(),messages=[];
  const script="("+api.terrainWorker+")("+api.createTerrain+","+JSON.stringify(api.terrain)+","+JSON.stringify(api.props)+")";
  const self={postMessage:m=>messages.push(m)};
  vm.runInNewContext(script,{self});
  assert.ok(messages.shift().ready);
  for(const job of [{kind:"map",S:42},{kind:"chunk",cx:25,cz:41,segs:25},{kind:"props",cx:26,cz:49}]){
    self.onmessage({data:{id:5,job}});
    const {res}=messages.shift(),local=game.gen.run(job);
    assert.equal(res.error,undefined);
    delete local.transfer;
    assert.equal(JSON.stringify(res),JSON.stringify(local));
  }
});

test("a single Hand can reach 60 from any cape without respawns or crossing a skull-level gap",()=>{
  const {api,game,recruit,possess}=fixture();
  const spawns=new api.Spawns(game),encounters=new Map();
  for(const point of spawns.points){
    if(point.grp.adaptive||point.pool[0]==="ash_warden")continue;
    const zone=point.grp.zone;
    if(!encounters.has(zone))encounters.set(zone,[]);
    encounters.get(zone).push(point.level);
  }
  game.onLevelUp=()=>{};
  const routes=[
    "greenhollow silk whisperwood mirefen wreckers chalk blackwater nightwood rift ashfall canopy cinder",
    "stonegrave russet pinehollow copper redrock frostpeak cairnmoor rimewatch sulphur obsidian canopy cinder",
    "saltwind keys brightwater longstrand loam mirefen blackwater quartz obsidian canopy cinder"
  ];
  for(const route of routes){
    const record=recruit(route.split(" ")[0],"soldier");
    record.state.level=1;
    const player=possess(record);
    for(const id of new Set(route.split(" "))){
      for(const level of encounters.get(id).sort((a,b)=>a-b)){
        assert.ok(level-player.level<7,id+" level "+level+" vs "+player.level);
        player.gainXp(api.combatXp(level,player.level));
      }
    }
    assert.equal(player.level,60,route);
  }
  assert.equal(api.combatXp(40,45),0);
  assert.equal(api.combatXp(40,43),api.combatXp(40,40)/2);
});

test("city encounters follow the current Hand while idle and quests count local opponents",()=>{
  const {api,game,recruit,possess}=fixture(),hand=possess(recruit("Oak","soldier"));
  const spawns=new api.Spawns(game);
  game.addMob=mob=>game.mobs.push(mob);
  const group=api.terrain.spawnGroups.find(grp=>grp.zone==="millbrook");
  spawns.update(1,group);
  const [idle,fighting]=game.mobs;
  assert.equal(idle.level,hand.level);
  const damage=idle.dmg;
  idle.hp=idle.maxHp*.5;fighting.state="combat";
  hand.level=32;
  spawns.update(1,group);
  assert.equal(idle.level,32);
  assert.equal(idle.hp,idle.maxHp*.5);
  assert.ok(idle.dmg>damage);
  assert.equal(fighting.level,5);
  const quest=api.quests.find(q=>q.id==="guild");
  api.family.souls.a={owner:"Oak",type:"bandit",zone:"greenhollow"};
  api.family.souls.b={owner:"Oak",type:"bandit_thug",zone:"millbrook"};
  assert.equal(api.credit(quest),1);
  api.releaseSouls("Oak");
  assert.equal(api.credit(quest),0);
  for(const q of api.quests){
    const available=api.terrain.spawnGroups.filter(g=>g.zone===q.zone&&
      g.pool.every(t=>(q.types??[q.type]).includes(t))).reduce((n,g)=>n+g.n,0);
    assert.ok(available>=q.goal,q.name);
  }
});

// Execute the complete worker entry point with a virtual clock. Each invocation
// gets separate game globals. No renderer, DOM, disk or wall-clock sleeps.
const loadTrial=vm.compileFunction('"use strict";\n'+moduleBody+'\nreturn PlayerTrial;',
  ["self","performance","setTimeout","clearTimeout","Math"]);
function simulatedWorker(){
  let now=0,id=0;
  const timers=new Map(),reports=[],math=Object.create(Math);
  let seed=127;
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const self={postMessage:r=>reports.push(r),close:()=>timers.clear()};
  const Trial=loadTrial(self,{now:()=>now},(fn,ms)=>{
    timers.set(++id,{fn,at:now+ms});return id;
  },key=>timers.delete(key),math);
  function advance(ms){
    const end=now+ms;
    while(timers.size){
      const [key,next]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
      if(next.at>end)break;
      now=next.at;timers.delete(key);next.fn();
    }
    now=end;
  }
  return {Trial,advance,reports,send:(command,options)=>self.onmessage({data:{command,...options}})};
}

test("three headless players run independently at 10×, learn, fight, loot, pause and report",()=>{
  const workers=[["soldier","farm"],["ranger","beach"],["wizard","snow"]].map(([role,backstory])=>{
    const worker=simulatedWorker();
    worker.send("start",{role,backstory,testType:"difficulty",skill:"hard",strategy:"STD"});
    return worker;
  });
  assert.equal(new Set(workers.map(w=>w.reports[0].zone)).size,3);
  for(const w of workers)w.advance(1000);
  workers[0].send("pause");workers[0].advance(3000);
  assert.equal(workers[0].reports.at(-1).time,10);
  workers[0].send("resume");
  for(const w of workers){
    w.advance(15000);w.send("stop");
    const final=w.reports.at(-1),events=w.reports.flatMap(r=>r.events);
    assert.equal(final.status,"Stopped");
    assert.equal(final.time,160);
    assert.ok(final.kills>0&&final.looted>0);
    assert.ok(final.skills.length>0&&events.some(e=>e.event==="Skill"));
    assert.ok(events.some(e=>e.event==="Loot"));
    assert.ok(w.reports.flatMap(r=>r.path).length>20);
    const levels=events.filter(e=>e.event==="Level");
    assert.equal(levels.length,final.level-1);
    assert.equal(levels.reduce((sum,e)=>sum+e.kills,final.levelKills),final.kills);
    assert.equal(events.filter(e=>e.event==="Kill").length,final.kills);
    assert.equal(events.filter(e=>e.event==="Region").length,1);
  }
  assert.ok(workers[0].reports.at(-1).level>=2);
});

test("a field start takes only coordinates and level",()=>{
  const {Trial}=simulatedWorker();
  const start={x:-4850,z:-4600,level:6,coins:9000,hp:1};
  const trial=new Trial({role:"wizard",backstory:"here",start});
  const p=trial.g.player;
  assert.equal(p.pos.x,start.x);assert.equal(p.pos.z,start.z);
  assert.equal(p.level,start.level);assert.equal(p.hp,p.maxHp);
  assert.equal(p.coins,0);assert.ok(p.skills.length>=3);
});

test("bot skill controls reaction time without changing the selected strategy's talent plan",()=>{
  for(const [skill,delay] of [["easy",.8],["medium",.3],["hard",0]]){
    const {Trial}=simulatedWorker();
    const trial=new Trial({role:"soldier",backstory:"farm",skill,strategy:"STD"});
    const p=trial.g.player;
    assert.ok(p.skills.includes("strike"));
    const target={name:"Target",pos:p.pos.clone()};
    let strikes=0;
    p.attackRange=()=>3;p.useStrike=()=>strikes++;p.mana=30;
    trial.fight(target);
    if(delay){
      assert.equal(strikes,0);
      trial.g.time=delay-.05;trial.fight(target);assert.equal(strikes,0);
      trial.g.time=delay;trial.fight(target);
    }
    assert.equal(strikes,1);
  }
});

test("leveling bots survive combat and poison at 1 HP and heal in place before another battle",()=>{
  const {Trial}=simulatedWorker();
  const trial=new Trial({role:"soldier",backstory:"farm",testType:"leveling"});
  trial.step();
  const {player:p,mobs,combat}=trial.g;
  const [enemy,nextEnemy]=mobs;
  p.wake=0;enemy.engage(p);
  combat.damage(enemy,p,p.maxHp*10,{school:"fire"});
  assert.equal(p.hp,1);assert.equal(p.dead,false);
  p.ailments.poison=1;trial.step();
  assert.equal(p.hp,1);assert.equal(trial.deaths,0);
  assert.match(trial.action,/^Fighting /);

  for(const mob of mobs)if(mob.target===p)mob.evade();
  p.inventory.slots.fill(null);
  trial.decide();
  const restPosition=p.pos.clone();
  assert.equal(trial.action,"Recovering health");
  nextEnemy.state="idle";nextEnemy.engage(p);
  assert.equal(p.inCombat,false);assert.equal(p.target,null);
  p.ailments.poison=0;p.hp=p.maxHp-.005;
  trial.step();
  assert.equal(p.hp,p.maxHp);assert.ok(p.pos.equals(restPosition));
  trial.decide();
  assert.ok(trial.events.some(e=>e.event==="Recovered"));
  assert.equal(trial.status,"Running");
  nextEnemy.engage(p);assert.equal(p.inCombat,true);
});

test("difficulty ends at the first death and reports the attacker, coordinates and obstacle assistance",()=>{
  const {Trial}=simulatedWorker();
  const trial=new Trial({role:"soldier",backstory:"farm",testType:"difficulty"});
  trial.step();
  const {player,mobs,combat}=trial.g,mob=mobs[0];
  const x=Math.round(player.pos.x),z=Math.round(player.pos.z);
  const point={x:player.pos.x+45,z:player.pos.z};
  trial.walk(point);trial.progress.time-=4;trial.walk(point);
  assert.equal(trial.assists,1);assert.equal(Math.round(player.pos.x),x+9);
  player.wake=0;combat.damage(mob,player,player.maxHp*10,{school:"fire"});
  const death=trial.events.find(e=>e.event==="Died");
  assert.equal(death.name,mob.name);assert.equal(death.x,x+9);assert.equal(death.z,z);
  assert.equal(trial.status,"Died");assert.equal(trial.deaths,1);
  for(let i=0;i<105;i++)trial.step();
  assert.equal(player.dead,true);assert.equal(player.hp,0);
  assert.ok(!trial.events.some(e=>e.event==="Recovered"));
});

test("Throw must be learned after Cleave and is not placed on the bar automatically",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Oak","soldier");
  record.state.level=1;
  const hand=possess(record);
  assert.equal(hand.actionSlots.length,10);
  assert.equal(hand.actionSlots.includes("throw"),false);
  assert.equal(api.purchaseSkill(game,"throw"),false);
  let projectiles=0;
  hand.target={dead:false};
  hand.checkTarget=()=>true;
  game.fx={proj:{fire:()=>projectiles++}};
  api.castHandAction(game,"throw");
  assert.equal(projectiles,0);
  assert.ok(api.purchaseSkill(game,"strike"));
  assert.equal(api.purchaseSkill(game,"throw"),false);
  hand.level=3;
  assert.ok(api.purchaseSkill(game,"throw"));
  assert.equal(hand.actionSlots.includes("throw"),false);
  api.castHandAction(game,"throw");
  assert.equal(projectiles,1);
  assert.equal(hand.cd.throw,4);
});

test("action slots swap, persist per Hand, and reject unlearned or removed talents",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Oak","soldier");
  const hand=possess(record);
  const bar=Object.assign(Object.create(api.ActionBar.prototype),{game,render(){},hideTip(){}});
  bar.place("throw",0);
  assert.equal(hand.actionSlots[0],"attack");
  assert.ok(api.purchaseSkill(game,"strike")&&api.purchaseSkill(game,"throw"));
  bar.place("throw",4);
  bar.place("throw",0);
  assert.equal(hand.actionSlots[0],"throw");
  assert.equal(hand.actionSlots[4],"attack");
  const other=possess(recruit("Ash","wizard"));
  assert.equal(other.actionSlots[0],"attack");
  assert.equal(other.actionSlots[4],null);
  const loaded=possess(record);
  assert.equal(loaded.actionSlots[0],"throw");
  assert.equal(loaded.actionSlots[4],"attack");
  bar.clear(0);
  assert.equal(record.state.actionSlots[0],null);
  bar.place("throw",1);
  game.fx={ward(){}};
  assert.ok(api.resetSkills(game));
  assert.equal(loaded.actionSlots[1],null);
  assert.ok(game.heroSave.write(loaded));
  assert.equal(possess(record).actionSlots[1],null);
});

test("older class projects keep their edits and gain the default Throw talent",()=>{
  const {api}=fixture();
  const trees=JSON.parse(JSON.stringify(api.handGraphs));
  const cleave=trees.soldier.find(n=>n.id==="strike");
  cleave.price=9;
  trees.soldier=trees.soldier.filter(n=>n.id!=="throw");
  if(cleave.links)cleave.links=cleave.links.filter(id=>id!=="throw");
  const project={format:"aldmere-abilities",version:cleave.links?2:1,trees};
  assert.ok(api.applyAbilities(project));
  assert.equal(api.handGraphs.soldier.find(n=>n.id==="strike").price,9);
  const added=api.handGraphs.soldier.find(n=>n.id==="throw");
  assert.deepEqual([...(added.links??added.parents)],["strike"]);
});
