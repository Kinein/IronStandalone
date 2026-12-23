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

function fight(mode,index=2) {
  const g=api.Arena.create();
  g.reset(mode,index);
  const p=g.player,m=g.mobs[0];
  g.camera.position.set(0,4,-10);g.camera.lookAt(0,1,1);g.camera.updateMatrixWorld();
  const math={random:()=>.5};
  for(const actor of [p,...g.mobs])actor.roll=()=>math.random();
  const tick=(frames,input={})=>{for(let i=0;i<frames;i++)g.step(1/60,input);};
  function inReach(){
    p.placeAt(0,2,0);
    m.swingTimer=0;
  }
  function heavy(){
    inReach();m.attacks=3;tick(1);
    assert.equal(m.attacks,4);
  }
  return {api,g,p,m,tick,inReach,heavy,math};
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

test("gear, spawns and random streams are identical in all rulesets",()=>{
  const {g}=fight("classic");
  for(const veteran of [false,true])for(const index of [0,1,2]){
    let baseline;
    for(const mode of Object.keys(api.modes)){
      g.reset(mode,index,veteran);
      const p=g.player;
      const snapshot=[p.hp,p.stam,p.mana,p.gear.mh,p.gear.oh,p.rollDamage(),g.remainingHP(),
        g.mobs.map(m=>[m.name,m.hp,m.dmg,m.pos.x,m.pos.z,m.roll()]),g.arrivals];
      baseline??=snapshot;
      assert.deepEqual(snapshot,baseline);
      assert.equal(p.wake,0);assert.equal(p.xp,0);
      assert.equal(p.hp,p.maxHp);assert.equal(p.mana,20);
    }
  }
});

test("an empty court waits for reinforcements, and results stay separate by mode, wave and difficulty",()=>{
  const {g,p,tick}=fight("classic",0);
  assert.equal(g.mobs.length,2);
  const kill=()=>g.mobs.filter(m=>!m.dead).forEach(m=>m.die(p));
  kill();tick(239);assert.ok(!g.finished);assert.equal(g.mobs.length,2);
  tick(1);assert.equal(g.mobs.length,3);assert.equal(p.target,g.mobs[2]);
  kill();tick(180);assert.equal(g.mobs.length,4);assert.ok(!g.finished);
  kill();tick(1);assert.ok(g.finished);assert.equal(p.xp,0);
  assert.equal(g.results.get(g.resultKey()).win,true);
  g.reset("classic",0,true);assert.ok(!g.results.has(g.resultKey()));
  g.player.die(g.mobs[0]);tick(1);
  assert.equal(g.results.get(g.resultKey()).left,g.totalHP);
  g.reset("field",0);assert.ok(!g.results.has(g.resultKey()));
  g.reset("classic",1);assert.ok(!g.results.has(g.resultKey()));
  assert.equal(g.results.size,2);
});

test("the Warden's damage shield follows its living wolves, including late arrivals",()=>{
  const {g,p,m,tick}=fight("classic",1);
  const hit=()=>g.combat.damage(p,m,100,{melee:true,school:"phys"});
  hit();assert.equal(m.maxHp-m.hp,100);
  tick(210);assert.equal(g.protectedBy().length,1);
  hit();assert.equal(m.maxHp-m.hp,135);
  g.action("focus");assert.equal(p.target.typeId,"wolf");
  p.target.die(p);tick(1);assert.equal(p.target,m);hit();
  assert.equal(m.maxHp-m.hp,235);
  tick(329);assert.equal(g.protectedBy().length,1);
  const hp=m.hp;hit();assert.equal(hp-m.hp,35);
});

test("the bosses share tells across modes and only the Brute uses the directional fourth blow",()=>{
  const {g,tick}=fight("field");
  for(const mode of Object.keys(api.modes))for(const index of [1,2]){
    g.reset(mode,index);
    g.player.placeAt(0,2,0);g.boss.attacks=3;g.boss.swingTimer=0;tick(1);
    assert.ok(g.boss.smash);assert.equal(!!g.boss.smash.sweep,index===1);
    assert.equal(g.heavyCount,1);
  }
});

test("Classic trades rage for a wall and earns counters while Original retains passive parry",()=>{
  const {g,p,m,tick,inReach}=fight("classic");
  inReach();
  const hit=()=>g.combat.damage(g.player,g.boss,10,{melee:true,school:"phys"});
  hit();hit();assert.ok(!(p.parryUntil>g.time));
  p.cd.retaliate=8;hit();
  assert.ok(p.parryUntil>g.time);assert.equal(p.cd.retaliate,0);
  p.mana=24;g.action("brace");assert.equal(g.wallUntil,0);
  p.mana=25;g.action("brace");assert.equal(p.mana,0);assert.equal(g.wallUntil,3.2);
  g.combat.melee(m,p,{});assert.equal(g.guards,1);assert.ok(p.maxHp-p.hp<15);
  g.reset("field",2);hit();hit();hit();assert.ok(!(g.player.parryUntil>g.time));
  g.player.mana=30;g.action("brace");assert.equal(g.player.mana,30);
  g.player.placeAt(0,2,0);g.focus(g.boss);
  let i=0;g.boss.roll=()=>[.5,.01][i++]??.5;
  g.combat.melee(g.boss,g.player,{});assert.ok(g.player.parryUntil>g.time);
  g.action("retaliate");assert.equal(g.player.parryUntil,0);tick(1);
});

test("camera assist prefers the centered threat, keeps a lock and drops a dead target",()=>{
  const {g,p,m}=fight("vanguard",0);
  const wolf=g.mobs[1];
  assert.equal(p.target,m);
  g.yaw=.43;g.aim();assert.equal(p.target,wolf);
  g.focus(wolf);g.yaw=-.48;g.aim();assert.equal(p.target,wolf);
  g.action("focus");assert.equal(p.target,m);
  m.die(p);g.aim();assert.equal(p.target,wolf);assert.equal(g.locked,false);
  g.lookingAway=true;g.yaw=Math.PI;g.aim();assert.equal(p.target,null);
  g.action("attack");assert.equal(p.autoAttack,false);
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
    if(finish==="strike")assert.ok(m.hp<hp-70);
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
  const {g,p,m,tick}=fight("tactician",0);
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
  inReach();g.boss.swingTimer=20;
  g.action("attack");tick(25);g.action("attack");
  assert.equal(g.chain,1);assert.equal(g.buffered,"attack");
  g.reset("tactician",2);assert.equal(g.chain,0);assert.equal(g.buffered,null);
  g.planning=true;g.action("strike");g.action("retaliate");g.reset("vanguard",2);
  assert.equal(g.orders.length,0);assert.equal(g.planning,false);
  tick(5);assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.boss.hp,g.boss.maxHp);
});

test("Tactician can interrupt a regular enemy and splash the second with Punish",()=>{
  const {g,m,p,tick}=fight("tactician",0);
  const wolf=g.mobs[1];
  m.pos.set(0,0,4);wolf.pos.set(1.6,0,4);wolf.swingTimer=20;
  p.placeAt(0,2,0);m.swingTimer=0;p.mana=0;
  g.planning=true;g.action("strike");g.action("retaliate");tick(6);
  assert.ok(g.elapsed>g.time*6);assert.equal(g.orders.length,2);
  g.planning=false;tick(60);
  assert.ok(m.hp<m.maxHp);assert.ok(wolf.hp<wolf.maxHp);
  assert.equal(g.orders.length,0);assert.equal(g.interrupts,1);
});

test("in Standard, all four kits can clear the same Brute wave with their own tools",()=>{
  // Exercise actual reach, animation, stamina and cooldowns. React about
  // five times a second and never set HP, damage or random numbers.
  const g=api.Arena.create();
  for(const mode of ["classic","vanguard","duelist","tactician"]){
    g.reset(mode,2);
    const p=g.player;
    if(!g.manual)g.action("attack");
    for(let frame=0;frame<60*60&&!g.finished;frame++){
      const m=p.target;
      let distance=Infinity;
      if(m){
        const x=m.pos.x-p.pos.x,z=m.pos.z-p.pos.z;
        distance=Math.hypot(x,z);
        const delta=Math.atan2(x,z)-g.yaw;
        g.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*.15;
      }
      if(frame%13===2&&m){
        const near=distance<=p.attackRange(m)+.1;
        const a=g.boss.smash,heavy=a&&!a.fired;
        if(g.tactical){
          if(!g.orders.length&&!p.cd.strike){
            g.planning=true;g.action("strike");g.action("retaliate");g.planning=false;
          }else if(!g.orders.length&&near&&(p.mana>=30||p.parryUntil>g.time)&&!p.cd.retaliate)g.action("retaliate");
        }else{
          if(heavy&&!p.cd.brace&&(mode==="classic"?p.mana>=25:a.impact-a.t<(g.manual?.31:.46)))g.action("brace");
          if(near){
            if(p.parryUntil>g.time&&!p.cd.retaliate)g.action("retaliate");
            else if(g.manual){
              if(!p.cd.cut)g.action(g.chain===2&&p.stam>=33?"strike":"attack");
            }else if(p.mana>=20&&!p.cd.strike)g.action("strike");
          }
        }
      }
      g.step(1/60,{rmb:true,fwd:!!m&&distance>p.attackRange(m)-.12});
    }
    const result=g.results.get(g.resultKey());
    assert.ok(result?.win,mode);assert.ok(result.skill>0,mode);
    assert.equal(result.left,0);assert.equal(g.arrivals.length,0);
  }
});
