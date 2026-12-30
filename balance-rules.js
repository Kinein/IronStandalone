// Shared by the game and control-panel.html. Run node tools/balance.cjs after edits.
const balanceCap=60;
const rewardTiers=["minion","mob","elite"];
const balanceStorageKey="aldmere.balance.v1";
function curveValue(curve,level){
  return curve.levels[level-1]??Math.round(curve.base+curve.linear*level+curve.quadratic*level*level);
}
function rewardPercent(data,level,hand){
  return level>=hand?100:data.xp.percent[hand-level-1]??0;
}
function killReward(data,level,hand,tier){
  if(hand>=balanceCap)return 0;
  return Math.round(curveValue(data.xp[tier],level)*rewardPercent(data,level,hand)/100);
}
// A large reward can cross several thresholds. Never bank XP above the cap.
function grantExperience(data,hand,amount,onLevel){
  if(hand.level>=balanceCap||amount<=0)return 0;
  hand.xp+=amount;
  while(hand.level<balanceCap){
    const required=curveValue(data.xp.next,hand.level);
    if(hand.xp<required)break;
    hand.xp-=required;
    hand.level++;
    onLevel?.();
  }
  if(hand.level===balanceCap){amount-=hand.xp;hand.xp=0;}
  return amount;
}
function handStats(role,level){
  const steps=level-1;
  return {maxHp:role.health+role.healthPerLevel*steps,maxMana:role.resource+role.resourcePerLevel*steps,
    dmgMin:role.min+role.minPerLevel*steps,dmgMax:role.max+role.maxPerLevel*steps};
}
function enemyStats(data,level,type,champion=false){
  const e=data.enemy;
  const hp=Math.max(1,Math.round((e.health+e.healthPerLevel*(level-1))*(type?.hp??1)));
  const damage=(e.damage+e.damagePerLevel*(level-1))*(type?.dmg??1);
  return {hp:champion?Math.round(hp*e.championHealth):hp,damage:champion?damage*e.championDamage:damage};
}
function fallLoss(fall,hp,distance,mounted){
  if(mounted)distance/=fall.mountedFactor;
  // Treat floating-point roundoff at an exact mounted threshold as equality.
  if(distance<=fall.safe+1e-10)return 0;
  if(distance>=fall.lethal-1e-10)return hp;
  return Math.max(1,Math.floor(hp*Math.min(1,(distance-fall.safe)/(fall.lethal-fall.safe))));
}
function balancePrice(data,node,spent){
  return node.price??(data.economy.perPoint*node.points+data.economy.perSpent*spent);
}
function scaledSpell(skill,level){
  return {min:skill.min+skill.minPerLevel*level,max:skill.max+skill.maxPerLevel*level};
}
function wornStats(item,wear){
  return Object.fromEntries(["Health","Attack","Armor"].filter(key=>item[key]>0)
    .map(key=>[key,Math.round(item[key]*(1-wear/4))]));
}
function balanceRepair(data,item,wear){
  return (item.quality+1)*wear*data.economy.repairRate;
}
// Use exactly the shipped keys and arrays. Neither imports nor formula inputs execute code.
function balanceLimits(path){
  const key=path.split(".").pop();
  const integer=(min=0,max=1000000)=>({min,max,integer:true});
  if(path.startsWith("xp.pacing.")){
    if(key==="mobHp")return {...integer(1,1e9),nullable:true};
    return {min:key==="search"?0:.01,max:100000};
  }
  if(path.includes(".levels."))return {...integer(path.startsWith("xp.next.")?1:0,1e9),nullable:true};
  if(path.startsWith("xp.percent."))return {min:0,max:100};
  if(key==="price")return {...integer(),nullable:path.startsWith("skills.")};
  if(key==="quality")return integer(0,3);
  if(key==="points"||key==="ranks")return integer(1,99);
  if(key==="rewardLevel")return integer(1,balanceCap);
  if(path.startsWith("recipes.")||["goal","qty","stack","stackFactor","wearHits","pressure","reloadEvery","health","resource","stamina","limit"].includes(key))return integer(1);
  if(/Pct$/.test(key))return {min:0,max:100};
  if(["base","linear","quadratic"].includes(key))return {min:-100000,max:100000};
  if(["speed","dualSpeed","atkSpeed","buildSeconds","mountedFactor","range","radius","hp","mult","duration","championHealth"].includes(key))return {min:.01,max:10000};
  if(key==="cast"&&path.includes("exchange"))return {min:.01,max:10000};
  if(/^(quests|rewards|economy)\./.test(path)&&!["randomPerLevel","copperPerLevel"].includes(key)||
    /^(Health|Armor|Attack|heal|mana|power|coins|copper|copperPerLevel|discoveryFactor|healthPerLevel|resourcePerLevel|absorb|absorbPerLevel|burn|burnPerLevel)$/.test(key))return integer();
  return {min:0,max:100000};
}
function validateBalance(data,reference){
  // Earlier version 1 drafts have no planning inputs. Keep their thresholds intact.
  if(data?.xp && typeof data.xp==="object" && !Array.isArray(data.xp) && !Object.hasOwn(data.xp,"pacing")){
    data={...data,xp:{...data.xp,pacing:reference.xp.pacing.map(row=>({...row}))}};
  }
  // Give existing family balance files the new loaf without modifying
  // any of the player's saved food values or relaxing other item checks.
  if(reference.items?.brown_loaf&&data?.items&&typeof data.items==="object"&&!Array.isArray(data.items)&&
    !Object.hasOwn(data.items,"brown_loaf")){
    data={...data,items:{...data.items,brown_loaf:{...reference.items.brown_loaf}}};
  }
  function visit(value,original,path){
    const fail=reason=>{throw Error((path||"Balance file")+" "+reason);};
    if(path==="version"||path==="format"){
      if(value!==original)fail("does not match this version of Aldmere.");
    }else if(typeof original==="string"){
      if(!rewardTiers.includes(value))fail("needs a valid XP tier.");
    }else if(original!==null&&typeof original==="object"){
      if(!value||typeof value!=="object"||Array.isArray(value)!==Array.isArray(original)||
        Object.keys(value).length!==Object.keys(original).length)fail("has missing or unexpected entries.");
      for(const k of Object.keys(original)){
        if(!Object.hasOwn(value,k))fail("is missing "+k+".");
        visit(value[k],original[k],path?path+"."+k:k);
      }
    }else{
      const {nullable,integer,min,max}=balanceLimits(path);
      if(nullable&&value===null)return;
      if(!Number.isFinite(value)||integer&&!Number.isSafeInteger(value)||value<min||value>max)
        fail("must be "+(integer?"a whole number":"a number")+" from "+min+" to "+max+".");
    }
  }
  visit(data,reference,"");
  if(data.fall.safe>=data.fall.lethal)throw Error("Lethal distance must exceed safe distance.");
  if(data.combat.missPct+data.combat.dodgePct>100)throw Error("Miss and dodge cannot exceed 100% combined.");
  for(let level=1;level<=balanceCap;level++){
    for(const key of ["next",...rewardTiers]){
      const n=curveValue(data.xp[key],level);
      if(n<(key==="next"?1:0)||n>1e9)throw Error("Check "+key+" XP at level "+level+".");
    }
    for(const [role,c] of Object.entries(data.classes)){
      const stats=handStats(c,level);
      if(stats.dmgMin>stats.dmgMax)throw Error(role+" minimum damage exceeds maximum at level "+level+".");
    }
    for(const id of ["bolt","shard","nova"]){
      const {min,max}=scaledSpell(data.skills.wizard[id],level);
      if(min>max)throw Error(id+" minimum damage exceeds maximum at level "+level+".");
    }
  }
  return data;
}
