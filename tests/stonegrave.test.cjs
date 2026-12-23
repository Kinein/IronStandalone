const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const read=name=>fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const ctx=vm.createContext({console});
for(const file of ["field","combat","court"]){
  const filename="arena/"+file+".js";
  new vm.Script(read(filename),{filename}).runInContext(ctx);
}
const api=vm.runInContext("Stonegrave",ctx);

function fight(index=2) {
  const g=api.Arena.create();
  g.reset(index);
  const p=g.player,m=g.mobs[0];
  g.camera.position.set(0,4,-10);g.camera.lookAt(0,1,1);g.camera.updateMatrixWorld();
  for(const actor of [p,...g.mobs])actor.roll=()=>.5;
  const tick=(frames,input={})=>{for(let i=0;i<frames;i++)g.step(1/60,input);};
  function inReach(){
    p.placeAt(0,2,0);
    m.swingTimer=0;
  }
  function heavy(){
    inReach();m.attacks=3;tick(1);
    assert.equal(m.attacks,4);
  }
  return {g,p,m,tick,inReach,heavy};
}

test("the arena runs from its own page and the overworld contains no trial implementation",()=>{
  const game=read("index.html"),page=read("combat-trial.html");
  assert.doesNotMatch(game,/BEGIN STONEGRAVE TRIAL|class StonegraveTrial|startStonegrave\(|duelModes/);
  assert.match(game,/href="combat-trial.html"/);
  assert.doesNotMatch(page,/http-equiv="refresh"|index.html\?duel/);
  for(const f of ["field","combat","court","play"]){
    assert.ok(page.includes('src="arena/'+f+'.js"'));
    assert.doesNotMatch(read("arena/"+f+".js"),/localStorage\.|indexedDB\./);
  }
});

test("the portable page embeds the court and only the Semi-Duelist controls",()=>{
  const html=require("node:child_process").execFileSync(process.execPath,[path.join(__dirname,"../tools/arena.cjs"),"--standalone"],
    {encoding:"utf8",maxBuffer:3*1024*1024});
  assert.match(html,/<h1>Semi-Duelist<\/h1>/);
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+stylesheet/);
  assert.ok(html.includes(read("arena/court.css")));
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,4);
  for(const [i,name] of ["field","combat","court","play"].entries()){
    assert.equal(scripts[i][1].trim(),read("arena/"+name+".js").trim());
  }
  assert.doesNotMatch(read("combat-trial.html")+read("arena/play.js")+read("arena/combat.js"),
    /Vanguard|Classic|Tactician|Compare runs|Next mode|KeyV|KeyC|id="modes"/);
});

test("retries reset the loadout, spawns, rolls and rage spent on both difficulties",()=>{
  const g=api.Arena.create();
  function start(index,veteran){
    g.reset(index,veteran);
    const p=g.player;
    assert.equal(p.wake,0);assert.equal(p.xp,0);
    assert.equal(p.hp,p.maxHp);assert.equal(p.mana,20);
    assert.equal(g.blade.spent,0);assert.equal(g.blade.pending,null);
    return [p.hp,p.gear.mh,p.gear.oh,p.rollDamage(),g.remainingHP(),
      g.mobs.map(m=>[m.name,m.hp,m.dmg,m.pos.x,m.pos.z,m.roll()]),g.arrivals];
  }
  for(const veteran of [false,true])for(const index of [0,1,2]){
    const baseline=start(index,veteran);
    g.action("sweep");g.step(1/60);
    assert.equal(g.blade.spent,20);
    assert.deepEqual(start(index,veteran),baseline);
  }
});

test("an empty court waits for reinforcements, and results stay separate by wave and difficulty",()=>{
  const {g,p,tick}=fight(0);
  assert.equal(g.mobs.length,2);
  const kill=()=>g.mobs.filter(m=>!m.dead).forEach(m=>m.die(p));
  kill();tick(239);assert.ok(!g.finished);assert.equal(g.mobs.length,2);
  tick(1);assert.equal(g.mobs.length,3);assert.equal(p.target,g.mobs[2]);
  kill();tick(180);assert.equal(g.mobs.length,4);assert.ok(!g.finished);
  kill();tick(1);assert.ok(g.finished);assert.equal(p.xp,0);
  assert.equal(g.results.get(g.resultKey()).win,true);
  g.reset(0,true);assert.ok(!g.results.has(g.resultKey()));
  const total=g.remainingHP();
  g.player.die(g.mobs[0]);tick(1);
  assert.equal(g.results.get(g.resultKey()).left,total);
  g.reset(0);assert.ok(g.results.get(g.resultKey()).win);
  g.reset(1);assert.ok(!g.results.has(g.resultKey()));
  assert.equal(g.results.size,2);
});

test("the Warden's damage shield follows its living wolves, including late arrivals",()=>{
  const {g,p,m,tick}=fight(1);
  g.action("attack");
  const hit=()=>g.combat.damage(p,m,100,{melee:true,school:"phys"});
  hit();assert.equal(m.maxHp-m.hp,100);
  tick(210);assert.equal(g.protectedBy().length,1);
  hit();assert.equal(m.maxHp-m.hp,135);
  const [wolf]=g.protectedBy();
  g.action("focus");
  assert.equal(g.yaw,Math.atan2(wolf.pos.x-p.pos.x,wolf.pos.z-p.pos.z));
  wolf.die(p);tick(1);g.focus(m);assert.equal(p.target,m);hit();
  assert.equal(m.maxHp-m.hp,235);
  tick(329);assert.equal(g.protectedBy().length,1);
  const hp=m.hp;hit();assert.equal(hp-m.hp,35);
});

test("only the Brute uses the directional fourth blow",()=>{
  const {g,tick}=fight();
  for(const index of [1,2]){
    g.reset(index);
    g.player.placeAt(0,2,0);g.boss.attacks=3;g.boss.swingTimer=0;tick(1);
    assert.ok(g.boss.smash);assert.equal(!!g.boss.smash.sweep,index===1);
    assert.equal(g.heavyCount,1);
  }
});

test("smash follows early movement, commits, then plants the maul for a two-second opening",()=>{
  const {g,p,m,tick,heavy}=fight();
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
  const {g,p,m,tick,heavy}=fight();
  heavy();tick(78);
  assert.ok(p.hp<p.maxHp-60);assert.equal(m.smash.missed,false);assert.equal(g.guards,0);
  tick(54);assert.equal(m.smash,null);
});

test("the second attack sweeps around the Brute, even behind him",()=>{
  const {g,p,m,tick,inReach}=fight();
  inReach();m.attacks=1;tick(1);
  assert.ok(m.smash.sweep);assert.equal(g.heavyCount,1);
  tick(36);p.placeAt(0,6,0);tick(35);
  assert.ok(p.hp<p.maxHp);assert.equal(g.avoided,0);
});

test("Semi-Duelist swings only in reach and releases the target as soon as the player looks away",()=>{
  const {g,p,m,tick,inReach}=fight();
  assert.equal(g.autoSwing,true);
  const start=p.pos.z;
  tick(6);assert.equal(p.pos.z,start);assert.equal(g.blade.committed,null);
  inReach();m.swingTimer=20;
  tick(1);assert.equal(g.blade.committed.id,"cut");assert.equal(m.hp,m.maxHp);
  tick(21);assert.ok(m.hp<m.maxHp);assert.equal(p.mana,28);
  const hp=m.hp;
  g.yaw=Math.PI;tick(90);
  assert.equal(p.target,null);assert.equal(m.hp,hp);
  g.focus(m);assert.equal(p.target,m);
  tick(24);assert.ok(m.hp<hp);assert.equal(p.stam,p.stamMax);
  g.yaw=Math.PI;g.action("attack");assert.equal(g.autoSwing,false);
  g.focus(m);const after=m.hp;tick(85);assert.equal(m.hp,after);
  g.reset(1);assert.equal(g.autoSwing,false);
});

test("Semi-Duelist prioritizes reachable foes without steering movement or turning to a foe behind",()=>{
  const {g,p,m,tick}=fight(0),wolf=g.mobs[1];
  p.placeAt(0,0,0);m.pos.set(0,0,5);wolf.pos.set(1.4,0,1.7);
  tick(3,{fwd:true});assert.equal(p.target,wolf);
  assert.equal(g.yaw,0);assert.equal(p.pos.x,0);assert.ok(p.pos.z>0);
  m.pos.set(0,0,2);g.blade.aim();assert.equal(p.target,m);
  wolf.pos.set(0,0,-2);m.die(p);tick(1);assert.equal(p.target,null);
});

test("clicks share the automatic weapon timer, including when a practice swing misses",()=>{
  function run(click){
    const {g,m,p,tick,inReach}=fight();
    inReach();m.swingTimer=20;
    for(let i=0;i<180;i++){
      if(click)g.action("cut");
      tick(1);
    }
    return [m.hp,p.mana,p.swingTimer];
  }
  assert.deepEqual(run(true),run(false));
  const {g,m,p,tick,inReach}=fight();
  inReach();m.swingTimer=20;
  g.action("attack");g.yaw=Math.PI;g.action("cut");tick(22);
  assert.ok(p.swingTimer>0);assert.equal(p.mana,20);assert.equal(p.stam,p.stamMax);
  g.yaw=0;g.action("cut");tick(50);assert.equal(m.hp,m.maxHp);
  g.action("cut");tick(24);assert.ok(m.hp<m.maxHp);
  const hp=m.hp;tick(95);assert.equal(m.hp,hp);
});

test("Sweep hits a wide group and Thrust reaches a single distant foe along the committed direction",()=>{
  for(const id of ["sweep","thrust"]){
    const {g,p,m,tick}=fight(0),wolf=g.mobs[1];
    g.action("attack");p.placeAt(0,0,0);
    m.pos.set(0,0,id==="sweep"?2:3.2);wolf.pos.set(2,0,1);
    m.staggerT=wolf.staggerT=5;
    const cost=id==="sweep"?20:30;
    if(id==="thrust")assert.equal(g.blade.inReach(m),false);
    p.mana=cost-1;g.action(id);assert.equal(g.blade.spent,0);
    p.mana=cost;g.action(id);assert.equal(p.mana,0);assert.equal(m.hp,m.maxHp);
    g.yaw=Math.PI;tick(39);
    assert.ok(m.maxHp-m.hp>(id==="sweep"?50:100));
    assert.equal(wolf.hp<wolf.maxHp,id==="sweep");
    p.mana=60;g.action(id);assert.equal(g.blade.spent,cost);
    p.die(m);tick(1);assert.equal(g.results.get(g.resultKey()).spent,cost);
  }
});

test("a rage attack pressed during an automatic cut follows it unless cancelled with a roll",()=>{
  for(const roll of [false,true]){
    const {g,p,m,tick,inReach}=fight();
    inReach();m.swingTimer=20;
    tick(6);g.action("sweep");assert.equal(g.blade.pending,"sweep");assert.equal(p.mana,20);
    if(roll)g.action("roll");
    tick(20);assert.equal(g.blade.pending,null);assert.equal(g.blade.spent,roll?0:20);
    assert.equal(p.stam,p.stamMax);
    if(!roll){assert.ok(m.hp<m.maxHp);assert.equal(g.blade.committed.id,"sweep");}
  }
});

test("Semi-Duelist's sustained shield reduces a smash without opening a counter",()=>{
  const {g,p,m,tick,heavy}=fight();
  heavy();p.mana=25;g.action("brace");assert.equal(g.blade.spent,25);
  tick(78);
  assert.ok(g.wallUntil>g.time);assert.equal(g.guards,1);
  assert.ok(p.maxHp-p.hp>0&&p.maxHp-p.hp<35);
  let i=0;m.roll=()=>[.5,.01][i++]??.5;
  g.combat.melee(m,p,{});assert.equal(p.parryUntil,0);
});

test("all three waves can be cleared with auto-swing and aimed rage attacks",()=>{
  const g=api.Arena.create();
  for(let index=0;index<api.waves.length;index++){
    g.reset(index);
    const p=g.player;
    for(let frame=0;frame<60*60&&!g.finished;frame++){
      if(frame%13===0){
        const wolf=g.protectedBy()[0];
        if(wolf)g.focus(wolf);
        else if(!p.target)g.action("focus");
        if(g.mobs.filter(m=>!m.dead).length>1&&g.blade.sweepTargets(g.yaw).length&&p.mana>=20&&!p.cd.sweep)
          g.action("sweep");
        else if(p.mana>=30&&!p.cd.thrust&&g.blade.pick(api.bladeMoves.thrust,g.yaw))
          g.action("thrust");
      }
      g.step(1/60);
    }
    const result=g.results.get(g.resultKey());
    assert.ok(result?.win,api.waves[index].name);
    assert.ok(result.spent>0);assert.equal(result.left,0);assert.equal(g.arrivals.length,0);
  }
});
