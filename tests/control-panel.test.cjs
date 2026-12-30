const assert=require("node:assert/strict");
const test=require("node:test");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const {execFileSync}=require("node:child_process");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const panel=read("control-panel.html").split("<script>")[1].split("</script>")[0];
const source=read("index.html").match(/<script type="module">([\s\S]*?)<\/script>/)[1].split("function boot(){")[0];
const api=Function(panel.split("// END CLEAR SIMULATION")[0]+
  "return {balanceDefaults,catalog,validateBalance,simulateClear,zoneCounts,killReward,fallLoss,curveValue,levelPace,paceThresholds}")();
const defaults=api.balanceDefaults;
function draft(){return JSON.parse(JSON.stringify(defaults));}
test("old item lists keep manual edits and gain a stackable loaf",()=>{
  const data=draft();
  data.items.hearth_roast.healthPct=6.125;
  delete data.items.brown_loaf;
  const copy=api.validateBalance(data,defaults);
  assert.deepEqual(copy.items.brown_loaf,defaults.items.brown_loaf);
  assert.notEqual(copy.items.brown_loaf,defaults.items.brown_loaf);
  assert.equal(copy.items.hearth_roast.healthPct,6.125);
  assert.equal(data.items.brown_loaf,undefined);
  assert.equal(game(data).inventoryItems.brown_loaf.health,defaults.items.brown_loaf.healthPct/100);
});

function game(data,worker=false){
  const ctx={console,document:{getElementById(){return {}},createElement(){return {}},querySelectorAll(){return []}},
    matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:800};
  if(worker)ctx.trialBalance=JSON.stringify(data);
  else Object.assign(ctx,{window:{addEventListener(){}},localStorage:{getItem:key=>key==="aldmere.balance.v1"?JSON.stringify(data):null}});
  vm.runInNewContext(source+`
    family=freshFamily([]);registerFieldData();
    globalThis.api={gameBalance,balanceWarning,pl,jp,enemyTier,inventoryItems,inventoryStackLimit,recipes,quests,
      fp,ju,ml,defaultAbilities:handGraphs,skillPrice,maxTalentRank,setEnemyLevel,applyFallDamage,player:vl.prototype,
      onMobDeath:W0.prototype.onMobDeath};
  `,ctx);
  return ctx.api;
}
test("offline defaults, catalog and seeded zone rosters are in sync",()=>{
  new vm.Script(panel);
  execFileSync(process.execPath,[path.join(__dirname,"../tools/balance.cjs"),"--check"]);
  assert.deepEqual(defaults,JSON.parse(read("balance.json")));
  for(const z of Object.values(api.catalog.zones)){
    const run=api.simulateClear(defaults,api.zoneCounts(defaults,z,true),1,0);
    assert.equal(run.log.length,z.units.length);
    assert.ok(run.log.every((k,i)=>i===0||k.level>=run.log[i-1].level));
  }
  const home=api.catalog.zones.greenhollow;
  assert.equal(api.simulateClear(defaults,api.zoneCounts(defaults,home,false),1,0).log.length,home.units.length-1);
});
test("tier curves, individual cells and gap percentages use enemy level, even above the Hand",()=>{
  const data=draft();
  assert.equal(api.killReward(data,10,1,"mob"),1200);
  assert.equal(api.killReward(data,10,10,"mob"),1200);
  assert.equal(api.killReward(data,10,11,"mob"),1080);
  assert.equal(api.killReward(data,10,15,"mob"),0);
  data.xp.elite.levels[9]=101;
  data.xp.percent[2]=25;
  assert.equal(api.killReward(data,10,13,"elite"),25);
  assert.equal(api.killReward(data,10,1,"elite"),101);
  data.xp.elite.levels[9]=null;
  assert.equal(api.killReward(data,10,1,"elite"),2400);
});
test("ordered kills change subsequent XP immediately, including multi-level jumps, scaling groups and cap",()=>{
  const data=draft();
  const run=api.simulateClear(data,{2:{mob:1},1:{mob:2,minion:1}},1,110);
  assert.deepEqual(run.log.map(k=>[k.tier,k.level,k.before,k.credited]),[
    ["minion",1,1,15],["mob",1,2,27],["mob",1,2,27],["mob",2,2,80]
  ]);
  assert.equal(run.xp,139);
  data.xp.minion.levels[0]=500;
  const jump=api.simulateClear(data,{1:{minion:1},adaptive:{mob:2}},1,0);
  assert.deepEqual(jump.log.map(k=>k.level),[1,3,3]);
  assert.equal(jump.log[0].xp,60);
  const cap=api.simulateClear(data,{60:{elite:2}},59,api.curveValue(data.xp.next,59)-1);
  assert.deepEqual([cap.level,cap.xp,cap.total,cap.log[1].credited],[60,0,1,0]);
});
test("reject malformed files, impossible curves, unsafe keys and invalid numbers before use",()=>{
  for(const breakIt of [
    d=>d.version=2,d=>d.enemies.boar.tier="boss",d=>d.items.sword.speed=0,
    d=>d.xp.percent.pop(),d=>d.xp.mob.levels[0]="20",d=>d.xp.next.levels[9]=0,
    d=>d.xp.next.linear=-1000,d=>d.classes.wizard.min=11,d=>d.fall.safe=d.fall.lethal,
    d=>d.skills.ranger.trail.ranks=1.5,d=>d.skills.wizard.bolt.mana=NaN,
    d=>d.xp.percent[58]=110,d=>d.recipes.Sewing[0].bristly_hide=0,
    d=>d.items.constructor={bad:true}
  ]){
    const data=draft();breakIt(data);assert.throws(()=>api.validateBalance(data,defaults));
  }
  const g=game({format:"aldmere-balance",version:1});
  assert.ok(g.balanceWarning);assert.equal(g.pl(1),120);
});
test("the imported balance drives game combat, wear, inventory, talents, crafting and the worker",()=>{
  const data=draft();
  Object.assign(data.items.iron_band,{price:345,Health:50,Attack:10,quality:2});
  data.items.sword.speed=1.35;data.items.venison.healthPct=12;
  data.items.iron_ore.stack=7;data.classes.soldier.stackFactor=3;
  data.recipes.Anvil[0].iron_ore=5;data.quests.muster.levelPct=50;
  data.classes.soldier.health=180;data.skills.wizard.bolt.mana=9;
  data.skills.ranger.trail.ranks=6;data.skills.soldier.strike.price=123;
  data.enemies.boar.tier="minion";data.enemies.boar.hp=2;
  data.xp.minion.levels[0]=40;data.xp.next.levels[0]=50;
  data.xp.percent[0]=25;
  data.fall.safe=10;data.fall.lethal=30;
  for(const worker of [false,true]){
    const g=game(data,worker);
    assert.equal(g.balanceWarning,"");
    assert.equal(g.pl(1),50);
    assert.equal(g.inventoryItems.iron_band_wear2.stats.Health,25);
    assert.equal(g.inventoryItems.iron_band.price,345);
    assert.equal(g.inventoryItems.venison.health,.12);
    assert.equal(g.inventoryStackLimit("iron_ore","soldier"),21);
    assert.equal(g.recipes.Anvil[0][1].iron_ore,5);
    assert.equal(g.quests.find(q=>q.id==="muster").xp,g.pl(21)/2);
    assert.equal(g.fp("sword",null).speed,1.35);
    assert.equal(g.ml.bolt.mana,9);
    assert.equal(g.maxTalentRank("trail"),6);
    assert.equal(g.skillPrice({skills:[]},g.defaultAbilities.soldier[0]),123);
    const hand={level:1,role:"soldier",xp:20,equipment:{Ring:"iron_band"},recalc:g.player.recalc,gainXp:g.player.gainXp};
    const world=hand.game={player:hand,ui:{},chat(){},spawns:{died(){}},heroSave:{write(){}},onLevelUp(){}};
    hand.recalc(true);assert.equal(hand.maxHp,255);
    g.applyFallDamage(hand,20,0);assert.equal(hand.hp,128);
    const mob={typeId:"boar",T:g.ju.boar,family:"Beast"};
    g.setEnemyLevel(mob,1);assert.equal(mob.maxHp,90);
    assert.equal(g.enemyTier({...mob,champion:true}),"elite");
    for(let i=0;i<2;i++)g.onMobDeath.call(world,{...mob},hand);
    const result=api.simulateClear(data,{1:{minion:2}},1,20);
    assert.deepEqual([hand.level,hand.xp],[result.level,result.xp]);
    assert.deepEqual([hand.level,hand.xp],[2,20]);
  }
});
test("pacing uses time alone, then converts whole kills to a playable threshold",()=>{
  const data=draft();
  Object.assign(data.xp.pacing[0],{minutes:2,search:5,dps:20,mobHp:100});
  assert.deepEqual(api.levelPace(data,1),{hp:100,fight:5,cycle:10,kills:12,minutes:2});
  data.xp.next.levels[0]=1;
  data.xp.mob.levels[0]=7;
  assert.equal(api.levelPace(data,1).kills,12);
  const next=api.paceThresholds(data,[1]);
  assert.equal(next.xp.next.levels[0],84);
  assert.equal(data.xp.next.levels[0],1);
  assert.deepEqual(next.xp.mob,data.xp.mob);
  assert.equal(game(next).pl(1),84);
  const run=api.simulateClear(next,{1:{mob:12}},1,0);
  assert.equal(run.log.at(-1).before,1);
  assert.deepEqual([run.level,run.xp],[2,0]);
  data.xp.pacing[0].minutes=2.01;
  assert.equal(api.levelPace(data,1).kills,13);
  data.xp.pacing[0].mobHp=null;
  assert.equal(api.levelPace(data,1).hp,data.enemy.health);
  const all=api.paceThresholds(data,Array.from({length:59},(_,i)=>i+1));
  assert.equal(all.xp.next.levels[59],null);
  assert.equal(all.xp.next.levels.filter(n=>n!==null).length,59);
});
test("pacing accepts old drafts and rejects unusable inputs and partial bulk edits",()=>{
  const legacy=draft();
  delete legacy.xp.pacing;
  legacy.xp.next.levels[0]=456;
  assert.equal(game(legacy).pl(1),456);
  assert.deepEqual(api.validateBalance(legacy,defaults).xp.pacing,defaults.xp.pacing);
  for(const [key,value] of [["minutes",0],["search",-1],["mobHp",0],["dps",0]]){
    const data=draft();
    data.xp.pacing[0][key]=value;
    assert.throws(()=>api.validateBalance(data,defaults));
  }
  const data=draft();
  for(const reward of [0,1e9]){
    data.xp.mob.levels[1]=reward;
    assert.throws(()=>api.paceThresholds(data,[1,2]));
    assert.equal(data.xp.next.levels[0],null);
  }
});
