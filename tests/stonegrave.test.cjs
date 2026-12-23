const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const body = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const runtime = new vm.Script(body.slice(0, body.indexOf("function boot(){")) + `
  registerFieldData();
  globalThis.api={StonegraveTrial, Mob:ar, Combat:xl, modes:duelModes, get family(){return family;}};
`);

function fight(mode, armored=false, extra=false) {
  // The actual shipped combat loop, with no DOM, storage, or family.
  const context = vm.createContext({console, trialBalance:null, Math:Object.create(Math)});
  runtime.runInContext(context);
  const api=context.api;
  const g=api.StonegraveTrial.create();
  g.reset(mode,armored,extra);
  const p=g.player, m=g.brute;
  g.camera.position.set(0,4,-10);
  g.camera.lookAt(0,1,1);
  g.camera.updateMatrixWorld();
  // Avoid incidental criticals, passive parries, misses and dodges.
  context.Math.random=()=>.5;
  const tick=(frames,input={})=>{for(let i=0;i<frames;i++)g.step(1/60,input);};
  function inReach(){
    p.placeAt(0,2,0);
    m.swingTimer=0;
  }
  function heavy(){
    inReach();m.attacks=3;tick(1);
    assert.equal(m.attacks,4);
  }
  return {api,g,p,m,tick,inReach,heavy,math:context.Math};
}

test("all modes use the same arena, stats and weapons with no family or rewards",()=>{
  const {g,api}=fight("classic");
  const snapshots=[];
  for(const mode of Object.keys(api.modes)){
    g.reset(mode);
    const p=g.player,m=g.brute;
    snapshots.push([p.level,p.hp,p.dmgMin,p.dmgMax,p.gear.mh,p.gear.oh,p.pos.z,m.level,m.hp,m.dmg,m.pos.z]);
    assert.deepEqual(snapshots.at(-1),snapshots[0]);
    assert.equal(p.wake,0);
    assert.equal(p.target===m,mode!=="classic");
    m.die(p);g.step(1/60);
    assert.ok(g.finished);assert.equal(p.xp,0);
  }
  assert.equal(g.results.size,4);
  g.reset("classic",true,true);
  assert.ok(g.player.hp>snapshots[0][1]);assert.equal(g.mobs.length,2);
  assert.equal(g.results.has(g.resultKey("classic")),false);
  g.player.die(g.brute);g.step(1/60);
  assert.equal(g.results.get(g.resultKey("classic")).win,false);
  assert.equal(api.family,undefined);
});

test("Classic keeps field auto swings, statistical parry and the original fourth attack",()=>{
  const {api,g,m,p,heavy,tick,math}=fight("classic");
  assert.equal(m.constructor,api.Mob);assert.equal(g.combat.constructor,api.Combat);
  g.action("brace");assert.equal(g.bracing(),false);
  g.action("attack");assert.ok(p.autoAttack);
  heavy();assert.equal(m.anim.action.name,"h2H_chop");assert.equal(m.smash,undefined);
  tick(48);assert.ok(p.hp<p.maxHp);assert.ok(m.hp<m.maxHp);
  tick(30); // Recover from the heavy stagger before testing the counter.
  let i=0;math.random=()=>[.5,.01][i++]??.5;
  g.combat.melee(m,p,{});
  assert.ok(p.parryUntil>g.time);
  g.action("retaliate");assert.equal(p.parryUntil,0);
});

test("camera assist prefers the centered threat, keeps a lock and drops a dead target",()=>{
  const {g,p,m}=fight("vanguard",false,true);
  const bandit=g.mobs[1];
  assert.equal(p.target,m);
  g.yaw=-.48;g.aim();assert.equal(p.target,bandit);
  g.action("focus");g.yaw=0;g.aim();assert.ok(g.locked);assert.equal(p.target,bandit);
  g.action("focus");assert.equal(g.locked,false);assert.equal(p.target,m);
  g.yaw=Math.PI;g.aim();assert.equal(p.target,null);
  g.action("attack");assert.equal(p.autoAttack,false);
  g.focus(m);g.yaw=-.48;m.die(p);g.aim();
  assert.equal(p.target,bandit);assert.equal(g.locked,false);
});

test("smash follows early movement, commits, then plants the maul for a two-second opening",()=>{
  const {g,p,m,tick,heavy}=fight("vanguard");
  heavy();const initial=m.yaw;
  p.placeAt(.8,2,0);tick(40);
  assert.ok(m.smash.locked);assert.notEqual(m.yaw,initial);
  const heading=m.yaw;
  p.placeAt(-2,3,0);tick(37);
  assert.equal(m.yaw,heading);assert.ok(m.smash.missed);
  assert.equal(p.hp,p.maxHp);assert.equal(g.avoided,1);
  tick(107);assert.ok(m.smash);assert.equal(m.attacks,4);
  tick(25);assert.equal(m.smash,null);
});

test("remaining inside the committed arc takes the heavy hit with a short recovery",()=>{
  const {g,p,m,tick,heavy}=fight("vanguard");
  heavy();tick(78);
  assert.ok(p.hp<p.maxHp-60);assert.equal(m.smash.missed,false);assert.equal(g.guards,0);
  tick(54);assert.equal(m.smash,null);
});

test("front guard opens a reliable Retaliation, including during cooldown",()=>{
  const {g,p,m,tick,heavy,math}=fight("vanguard");
  heavy();p.cd.retaliate=8;tick(56);g.action("brace");tick(22);
  assert.equal(p.hp,p.maxHp);assert.equal(g.guards,1);assert.equal(p.cd.retaliate,0);
  assert.ok(p.parryUntil>g.time);assert.ok(m.smash.missed);
  math.random=()=>0; // would normally miss
  const hp=m.hp;g.action("retaliate");assert.ok(m.hp<hp);assert.equal(p.parryUntil,0);
  assert.ok(p.cd.retaliate>0);assert.equal(g.counters,1);
});

test("an early guard, rear hit or roll cannot earn a timed parry",()=>{
  const {g,p,m,tick,heavy}=fight("vanguard");
  heavy();g.action("brace");tick(78);assert.ok(p.hp<p.maxHp);assert.equal(g.guards,0);
  tick(110);p.yaw=Math.PI;g.action("brace");assert.ok(g.bracing());g.combat.melee(m,p,{});assert.equal(g.guards,0);
  g.action("roll");assert.equal(g.bracing(),false);
});

test("Duelist resolves manual attacks at contact and pays stamina even on a whiff",()=>{
  const {g,p,m,tick,inReach}=fight("duelist");
  inReach();m.swingTimer=20;
  const hp=m.hp,stam=p.stam;
  g.action("attack");assert.equal(p.autoAttack,false);assert.equal(m.hp,hp);
  assert.ok(p.stam<stam);tick(20);assert.ok(m.hp<hp);
  const after=m.hp;
  tick(60);assert.equal(m.hp,after);
  p.yaw=Math.PI;g.action("attack");tick(20);assert.equal(m.hp,after);
  tick(25);p.stam=0;g.action("strike");assert.ok(!p.cd.cut);
});

test("Tactician can interrupt during windup and spend rage during the opening",()=>{
  const {g,p,m,heavy,tick}=fight("tactician");
  heavy();tick(35);p.mana=35;
  g.action("strike");assert.equal(m.smash,null);assert.ok(m.exposedUntil>g.time);
  tick(34);const hp=m.hp,rageBefore=p.mana;
  g.action("retaliate");assert.equal(m.hp,hp);assert.equal(p.mana,rageBefore-30);
  tick(22);assert.ok(m.hp<hp-130);
  tick(23);assert.equal(p.hp,p.maxHp);
  g.action("brace");const rage=p.mana;
  g.combat.melee(m,p,{});assert.equal(g.guards,1);
  assert.ok(p.mana>rage);assert.ok(p.maxHp-p.hp<20);
});

test("Classic earns a counter and a burst of speed while original rules stay separate",()=>{
  const {g,p,m,tick}=fight("classic");
  const hit=()=>g.combat.damage(g.player,g.brute,10,{melee:true,school:"phys"});
  hit();hit();assert.ok(!(p.parryUntil>g.time));
  p.cd.retaliate=8;hit();
  assert.ok(p.parryUntil>g.time);assert.equal(p.cd.retaliate,0);
  p.mana=30;g.action("brace");assert.equal(p.mana,0);assert.equal(g.rallyUntil,6);
  p.swingTimer=1;tick(20);assert.ok(p.swingTimer<.5);
  m.die(p);tick(1);assert.equal(g.results.get(g.resultKey("classic")).highest,10);
  g.reset("classic",false,false,false,true);
  hit();hit();hit();assert.ok(!(g.player.parryUntil>g.time));
  g.player.mana=30;g.action("brace");assert.equal(g.player.mana,30);
  g.brute.die(g.player);tick(1);assert.ok(g.results.has(g.resultKey("field")));
  g.reset("classic",false,false,true);
  assert.ok(g.brute.maxHp>m.maxHp);assert.ok(g.brute.dmg>m.dmg);
  assert.equal(g.results.has(g.resultKey("classic")),false);
});

test("automatic footwork closes only small gaps and yields to danger or movement",()=>{
  const {g,p,m}=fight("vanguard");
  g.action("attack");
  const reach=p.attackRange(m);
  p.placeAt(0,m.pos.z-reach-1,0);const far=p.pos.z;
  g.footwork(1/60,{});assert.equal(p.pos.z,far);
  p.placeAt(0,m.pos.z-reach-.5,0);const near=p.pos.z;
  g.footwork(1/60,{back:true});assert.equal(p.pos.z,near);
  m.smash={fired:false};g.footwork(1/60,{});assert.equal(p.pos.z,near);
  m.smash.fired=true;g.footwork(1/60,{});assert.ok(p.pos.z>near);
});

test("the second attack sweeps around the Brute, even behind him",()=>{
  const {g,p,m,tick,inReach}=fight("vanguard");
  inReach();m.attacks=1;tick(1);
  assert.ok(m.smash.sweep);assert.equal(g.heavyCount,1);
  tick(36);p.placeAt(0,6,0);tick(35);
  assert.ok(p.hp<p.maxHp);assert.equal(g.avoided,0);
});

test("Vanguard can roll back and buffer a rush that connects after the roll",()=>{
  const {g,p,m,tick,heavy}=fight("vanguard");
  heavy();tick(54);g.action("roll");tick(22);
  assert.ok(g.returnUntil>g.time);assert.ok(p.pos.z<0);
  assert.equal(p.hp,p.maxHp);
  const hp=m.hp;
  g.action("retaliate");assert.equal(m.hp,hp);
  tick(46);assert.ok(m.hp<hp);assert.equal(g.returnUntil,0);
  assert.equal(g.counters,1);assert.equal(g.rush,null);
});

test("Duelist can finish two cuts with a free thrust or a discounted heavy sweep",()=>{
  for(const finish of ["attack","strike"]){
    const {g,p,m,tick,inReach}=fight("duelist");
    inReach();m.swingTimer=20;
    g.action("attack");tick(27);g.action("attack");tick(38);
    assert.equal(g.chain,2);
    const hp=m.hp;
    p.stam=22;g.action(finish);assert.equal(p.stam,finish==="strike"?0:22);
    tick(42);assert.equal(g.chain,0);assert.ok(m.hp<hp);
    if(finish==="strike")assert.ok(m.hp<hp-80);
    else assert.ok(p.stam>=44);
  }
});

test("Tactician plans an interrupt that funds Punish from zero rage",()=>{
  const {g,p,m,tick,inReach}=fight("tactician");
  inReach();m.attacks=1;p.mana=0;g.planning=true;
  g.action("strike");g.action("retaliate");g.action("brace");tick(10);
  assert.ok(m.smash.sweep);assert.equal(g.orders.length,2);
  assert.equal(p.mana,0);const hp=m.hp;
  g.planning=false;tick(1);assert.equal(m.smash,null);
  assert.equal(p.mana,30);assert.equal(g.orders.length,1);
  tick(55);assert.equal(g.orders.length,0);assert.ok(m.hp<hp-130);
  assert.equal(g.counters,1);assert.ok(m.exposedUntil>g.time);
});

test("a change of target cancels pending tactical orders",()=>{
  const {g,p,m,tick}=fight("tactician",false,true);
  g.planning=true;g.action("strike");g.action("retaliate");g.planning=false;
  tick(1);assert.equal(g.orders.length,2);
  g.action("focus");tick(1);assert.notEqual(p.target,m);assert.equal(g.orders.length,0);
});

test("a planned Brace waits for the windup and pays for the next order",()=>{
  const {g,p,m,tick,inReach}=fight("tactician");
  inReach();m.swingTimer=1;p.mana=0;
  g.planning=true;g.action("brace");g.action("retaliate");g.planning=false;
  tick(50);assert.equal(g.bracing(),false);assert.equal(g.orders.length,2);
  tick(20);assert.ok(g.bracing());assert.equal(g.orders.length,1);
  tick(60);assert.equal(g.guards,1);assert.ok(p.mana>=30);
  tick(115);assert.equal(g.orders.length,0);assert.equal(g.counters,1);
  assert.ok(m.hp<m.maxHp);
});

test("switching rules clears unfinished moves and the previous opening",()=>{
  const {g,tick,inReach}=fight("duelist");
  inReach();g.brute.swingTimer=20;
  g.action("attack");tick(25);g.action("attack");
  assert.equal(g.chain,1);assert.equal(g.buffered,"attack");
  g.reset("tactician");assert.equal(g.chain,0);assert.equal(g.buffered,null);
  g.planning=true;g.action("strike");g.action("retaliate");g.reset("vanguard");
  assert.equal(g.orders.length,0);assert.equal(g.planning,false);
  tick(5);assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.brute.hp,g.brute.maxHp);
});
