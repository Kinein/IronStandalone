const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

// Load the shipped standalone game. Only the DOM, disk and renderer are replaced.
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const moduleBody = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const runtime = new vm.Script(moduleBody.slice(0, moduleBody.indexOf("if(navigator.locks?.request)")) + `
  setupFamilyData();
  globalThis.api = {family, HeroSave, restoreHero, Player:vl, Spawns:yl, Gen:Oo, Group:_t, Vector:A,
    withinHandReach, createWindowRoom, placeHand, buildBoarbackDen,
    castHandAction, advanceFieldCast, releaseSouls, terrain:Qe,
    isSpecialEnemyType, tickHand,
    acquire:(mob,hand)=>ar.prototype.engage.call(mob,hand,false)};
`);

function fixture() {
  const elements = new Map(), storage = new Map();
  const element = () => ({hidden:true, children:[], dataset:{}, style:{},
    append(...items){this.children.push(...items);}, replaceChildren(){this.children=[];}, focus(){}});
  const document = {createElement:element, getElementById(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  }};
  const context = vm.createContext({document,window:{},console,
    localStorage:{length:0,getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}});
  runtime.runInContext(context);
  const api=context.api;
  const noop=()=>{};
  const game={time:30,gen:new api.Gen(),scene:new api.Group(),switcher:{},atHome:false,mobs:[],interactables:[],
    canvas:{focus:noop},ui:{inventory:{render:noop},loot:{close:noop}},terrain:{update:noop},familyWorld:{refresh:noop},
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
  return {api,game,recruit,possess,storage};
}

test("possessing a parked Hand restores health, effects and active time",()=>{
  const {api,game,recruit,possess}=fixture();
  const record=recruit("Scout","ranger"), hand=possess(record);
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

test("the Operator's physical windows show their current living Hands",()=>{
  const {api,game,recruit}=fixture(),first=recruit("First","soldier"),second=recruit("Second","ranger");
  const draws=[];
  const room=api.createWindowRoom(game,{draw(profile){draws.push(profile.id);}});
  room.refresh();room.refresh();assert.deepEqual(draws,["First","Second"]);
  first.state.dead=true;room.refresh();assert.equal(draws.at(-1),second.profile.id);
  const portraits=room.scene.children.filter(m=>m.material?.map&&m.userData.station==="Hands"&&m.visible);
  assert.deepEqual(Array.from(portraits,m=>m.userData.handId),["Second"]);
});
