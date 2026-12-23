// Fixed loadout, shared spawns and per-attacker rolls. Only the player's
// decisions and moves change across columns of the comparison.
const Stonegrave=(()=>{
"use strict";
const {FieldEncounter,Mob,Combat,Warrior,gn,yt,Ae,xe,Ve,Ti,fl,Si,fn,co,Nt,un,Re,Rl,
  operatorRecord,starterWear,restoreHero,castHandAction,warriorSkills,combatRules}=StonegraveField;
const smashWindup=1.2,smashCommit=.58,smashRecovery=2,smashReach=4.2,smashArc=.64;
const braceWindow=.48,braceCooldown=2,duelRadius=14;
const sweepWindup=1.05,sweepReach=4.4,chainWindow=1.65;
const wallCost=25,wallTime=3.2,orderNames={strike:"Interrupt",retaliate:"Punish",brace:"Brace"};

const modes={
  semi:{name:"Semi-Duelist",icon:"charge",color:"#87dbff",kind:"Aim the automatic blade",
    style:"Free aim · automatic swings · rage",objective:"Face the fight. Spend rage on a wide cut, a thrust or protection.",
    moves:[["1","Toggle automatic swings. Drag to aim. Click to test your reach."],["2 / 3","Sweep a group for 20 rage or thrust straight ahead for 30."],["Q","Spend 25 rage to take 70% less damage for 3.2 seconds."]],
    actions:["Auto-swing","Sweep","Thrust","Roll","Shield wall"],stat:"Rage spent"},
  duelist:{name:"Duelist",icon:"strike",color:"#ffab86",kind:"Aim each swing",
    style:"Manual swings · stamina",objective:"Commit to a heavy finish or keep enough stamina to escape.",
    moves:[["1","Click or tap twice in sword reach. Face your target."],["1 / 2","Finish with 1 to regain stamina or 2 to sweep the group."],["Q","Deflect at contact to refill stamina. Riposte with 3."]],
    actions:["Cut","Sweep","Riposte","Roll","Deflect"],stat:"Finishers"},
  vanguard:{name:"Vanguard",icon:"guard",color:"#8cf2d5",kind:"Time the counter",
    style:"Assisted aim · automatic swings",objective:"Stay close and guard, or roll away and charge back in.",
    moves:[["1","Start swinging. Use 2 to Cleave a group."],["Q","Guard just before contact, then hit 3 for a guaranteed counter."],["⇧","Roll out of a boss attack. Press 3 to rush back in."]],
    actions:["Attack","Cleave","Counter","Roll","Guard"],stat:"Counters"},
  classic:{name:"Classic",icon:"soldier",color:"#ffd091",kind:"Manage rage",
    style:"Targeted · automatic swings",objective:"Spend rage on the pack or save it for the next blow.",
    moves:[["1","Start swinging. Every third hit unlocks a free counter on 3."],["2","Spend 20 rage to Cleave nearby enemies."],["Q","Spend 25 rage to block 70% of damage for 3.2 seconds."]],
    actions:["Attack","Cleave","Retaliate","Roll","Shield wall"],stat:"Hits reduced"},
  tactician:{name:"Tactician",icon:"wizard",color:"#c8bbff",kind:"Plan two orders",
    style:"Targeted · slow time",objective:"Pick the most dangerous enemy and cancel its attack.",
    moves:[["1","Start swinging. Use Tab to select a threat."],["Space","Hold to slow time. Queue 2 then 3 and release to interrupt and punish."],["Q","Plan Q then 3 to absorb the next attack and turn it into rage."]],
    actions:["Attack","Interrupt","Punish","Roll","Brace"],stat:"Interrupts"},
  field:{name:"Original",icon:"edge",color:"#d4dce4",kind:"Field baseline",
    style:"Field abilities · arena opponents",objective:"Compare the regular Warrior kit against these same waves.",
    moves:[["1","Choose a target with Tab and start auto-attacking."],["2","Spend 20 rage to Cleave nearby enemies."],["3","Retaliate after a passive parry. Use Shift to roll."]],
    actions:["Attack","Cleave","Retaliate","Roll"],stat:"Parry counters"}
};

// Each entry specifies an arrival time, a unit, and a marked position in metres.
const roster={
  raider:{type:"bandit",name:"Redmask",hp:191,damage:18,speed:5,period:2.55},
  wolf:{type:"wolf",name:"Dire wolf",hp:135,damage:15,speed:6,period:2.05},
  keeper:{type:"golem",name:"Brass Warden",hp:740,damage:30,speed:4,period:2.8,boss:true},
  brute:{type:"brute",name:"Stonegrave Brute",hp:1080,damage:38,speed:5,period:2.6,boss:true}
};
const waves=[
  {name:"The hunting pack",short:"Pack",goal:"Draw them together. Hit several with one swing.",
    spawns:[[0,"raider",-1.4,4],[0,"wolf",2,6],[4,"raider",6,7],[7,"wolf",-6,6]]},
  {name:"The brass gate",short:"Gate",goal:"Wolves shield the Warden. Select a wolf and kill it to break the link.",
    spawns:[[0,"keeper",0,4],[3.5,"wolf",-6,5],[9,"wolf",6,5]]},
  {name:"Stonegrave",short:"Brute",goal:"Leave the red wedge when the maul commits. Punish the recovery.",
    spawns:[[0,"brute",0,4],[6,"raider",6,5],[13,"wolf",-6,6]]}
];
const atPost=(row,index,veteran)=>{
  const [time,id,x,z]=row,d=roster[id];
  return {...d,id,time,x,z,index,hp:Math.round(d.hp*(veteran?1.18:1)),damage:Math.round(d.damage*(veteran?1.36:1))};
};
const plans=(index,veteran)=>waves[index].spawns.map((row,i)=>atPost(row,i,veteran));
const windup=m=>m?.anim.action?.onImpact&&!m.anim.action.fired&&m.anim.action.impact!=null?m.anim.action:null;
const interruptible=m=>m?.boss?m.smash&&!m.smash.fired:!!windup(m);

// Half-angles in radians. A target's body radius extends the displayed
// blade reach. The same geometry drives the guide, acquisition and contact.
const bladeMoves={
  cut:   {arc:.92,extra:.24,mult:1,cost:0},
  sweep: {arc:1.43,extra:.62,mult:2.15,cost:20,cd:3.8,clip:"h1H_slash"},
  thrust:{arc:.43,extra:1.22,mult:3.5,cost:30,cd:4.5,clip:"h1H_stab"}
};

class SemiDuelist{
  constructor(game){
    this.game=game;
    this.player=game.player;
    this.spent=0;
    this.pending=null;
    this.swing=null;
    this.baseReach=this.player.attackRange({radius:0});
    this.cadence=this.player.prof.speed*.62;
  }
  reach(move){return this.baseReach+move.extra;}
  inReach(m,move=bladeMoves.cut){
    return !!m&&!m.dead&&Ti(this.player.pos,m.pos)<=this.reach(move)+m.radius;
  }
  sweepTargets(yaw){
    const facing={pos:this.player.pos,yaw},move=bladeMoves.sweep;
    return this.game.mobs.filter(m=>this.inReach(m,move)&&fl(facing,m,move.arc));
  }
  // Prefer a reachable opponent, then the one closest to the sight line.
  // Looking past a group releases it instead of rotating the camera back.
  pick(move,yaw,allowDistant=false){
    const p=this.player;
    let best=null,score=Infinity;
    for(const m of this.game.mobs){
      if(m.dead)continue;
      const bearing=Math.atan2(m.pos.x-p.pos.x,m.pos.z-p.pos.z);
      const angle=Math.abs(Si(bearing-yaw));
      if(angle>move.arc)continue;
      const close=this.inReach(m,move);
      if(!close&&!allowDistant)continue;
      const cost=angle+Ti(p.pos,m.pos)*.015+(close?0:3);
      if(cost<score){score=cost;best=m;}
    }
    return best;
  }
  aim(){
    const g=this.game,m=this.pick(bladeMoves.cut,g.yaw,true);
    if(m!==this.player.target)g.setTarget(m);
  }
  get committed(){
    return this.swing&&this.swing.animation===this.player.anim.action&&!this.swing.animation.fired?this.swing:null;
  }
  action(id){
    const g=this.game,p=this.player;
    if(id==="attack"){
      g.autoSwing=!g.autoSwing;
      return;
    }
    if(id==="brace"){
      if(g.shieldWall())this.spent+=wallCost;
      return;
    }
    const move=bladeMoves[id];
    if(!move||p.rollT>=0||p.busyT>0)return;
    if(!move.cost){
      if(!this.committed&&!this.pending&&p.swingTimer<=0)this.start(id);
      return;
    }
    if(p.cd[id]>0)return g.error("Still recovering.");
    if(p.mana<move.cost)return g.error("Requires "+move.cost+" rage.");
    // A deliberate skill can follow an automatic cut without swallowing
    // its contact. Rolling cancels this one queued press without a cost.
    if(this.committed||p.gcd>0){
      if(this.committed?.id==="cut"||p.gcd<=.25)this.pending=id;
      return;
    }
    this.start(id);
  }
  start(id){
    const g=this.game,p=this.player,move=bladeMoves[id],yaw=g.yaw;
    const target=this.pick(move,yaw);
    if(move.cost){
      if(!p.spendPower(move.cost))return;
      this.spent+=move.cost;
      p.cd[id]=move.cd;p.gcd=.76;
      p.swingTimer=Math.max(p.swingTimer,p.gcd);
    }else{
      // Manual and automatic cuts share one weapon clock, even on a miss.
      p.swingTimer=this.cadence;
    }
    const clip=move.clip??p.prof.attacks[p.swingIdx++%p.prof.attacks.length];
    const facing=target&&id==="cut"?Math.atan2(target.pos.x-p.pos.x,target.pos.z-p.pos.z):yaw;
    const animation=p.anim.play(clip,{},()=>{
      const victims=id==="sweep"?this.sweepTargets(yaw):
        [this.pick(move,yaw)].filter(Boolean);
      if(!victims.length){g.fct(p,"Wide","miss");return;}
      for(const m of victims){
        const damage=Math.round(p.rollDamage()*p.prof.mult*move.mult);
        g.combat.damage(p,m,damage,{melee:true,school:"phys",heavy:!!move.cost,crit:p.roll()<p.crit});
      }
      if(move.cost)g.signal("finish",p);
    });
    this.swing={id,move,yaw,facing,animation};
  }
  step(){
    const g=this.game,p=this.player;
    if(p.busyT>0||p.rollT>=0||this.committed||p.gcd>0)return;
    if(this.pending){
      const id=this.pending;this.pending=null;
      this.action(id);
    }else if(g.autoSwing&&p.swingTimer<=0&&this.inReach(p.target))this.start("cut");
  }
}

class Boss extends Mob{
  constructor(g,spec){
    super(g,spec.type,19,null,spec.x,spec.z);
    // Plant the feet during anticipation instead of stretching the field
    // animation's midair pose. Keep its original impact and follow-through.
    const keys=gn.h2H_chop.def.keys;
    const raised={R:{reach:[-.22,.53,.06],elbow:[-.72,.4,0],aim:[-.52,.46,-.72]},
      L:yt,legs:Ae.wide,spine:[-.2,-.18,0],chest:[0,-.22,0],off:xe([0,-.02,-.04])};
    const chop=Ve({hit:smashWindup,keys:[
      [0,{}],[.31,keys[1][1],"out"],[.79,raised,"out"],
      [smashWindup-.2,raised],[smashWindup,keys[3][1],"in"],
      [smashWindup+.24,keys[4][1]],[smashWindup+.62,{}]
    ]});
    const spin=gn.h2H_slash;
    this.anim.clips={...gn,h2H_slash:{...spin,impact:sweepWindup,dur:1.75,
      fn(pose,t,options,anim){
        // Hold the opening twist, then drive through the arc at full speed.
        spin.fn(pose,t<.5?t*.4:Math.min(1.4,t-.3),options,anim);
      }},h2H_chop:{...chop,dur:smashWindup+smashRecovery,
      fn(pose,t,options,anim){
        const plant=smashWindup+.24;
        const sample=Math.min(t,plant)+Math.max(0,t-options.end+.38);
        chop.fn(pose,sample,options,anim);
      }}};
  }
  attack(target){
    if(this.attacks%2===0)return super.attack(target);
    if(this.attacks%4===1||this.typeId==="golem"){
      this.attacks++;
      this.smash=this.anim.play("h2H_slash",{side:1},()=>this.landSmash(target));
      this.smash.sweep=true;
      return;
    }
    this.attacks++;
    this.smash=this.anim.play("h2H_chop",{side:1,end:smashWindup+smashRecovery},()=>this.landSmash(target));
    this.smash.locked=false;
  }
  inArc(target){
    if(this.smash?.sweep)return Ti(this.pos,target.pos)<=sweepReach;
    return Ti(this.pos,target.pos)<=smashReach&&fl(this,target,smashArc);
  }
  landSmash(target){
    const g=this.game,prior=target.hp;
    const inside=this.inArc(target);
    const sweep=this.smash.sweep,evaded=!inside||target.rollT>=0;
    if(inside)g.combat.melee(this,target,{mult:sweep?1.38:2,bonus:4,heavy:true});
    const missed=prior===target.hp;
    this.smash.missed=missed;
    if(missed)g.avoided++;
    else if(!sweep)this.smash.dur=this.smash.k.end=smashWindup+.62;
    if(evaded&&g.mode==="vanguard"&&!target.dead){
      g.returnUntil=g.time+2.25;
      g.fct(target,"Opening","guard");
    }
    g.impact(this,missed);
  }
  stagger(source,hit){
    // A flinch or a lucky crit mustn't cancel a committed attack or its cue.
    if(!this.smash)super.stagger(source,hit);
  }
  update(dt){
    if(this.smash&&!this.dead){
      if(!this.smash.locked&&this.smash.t>=(this.smash.sweep ? .44 : smashCommit)){
        this.smash.locked=true;
        this.game.signal("commit",this);
      }
      if(!this.smash.locked)this.face(this.target.pos.x,this.target.pos.z,dt);
      this.kb?.set(0,0);
      this.staggerT=dt; // Hold the feet and suspend the normal chase/attack AI.
    }
    const alive=super.update(dt);
    if(this.dead||this.anim.action!==this.smash)this.smash=null;
    return alive;
  }
}

class ArenaCombat extends Combat{
  damage(source,target,amount,hit){
    const g=this.game;
    if(g.tactical&&target===g.player&&g.bracing()&&fl(target,source,1.3)){
      amount=Math.ceil(amount*.27);
    }
    if(target===g.boss&&g.protectedBy().length){
      amount=Math.ceil(amount*.35);
      g.fct(target,"Ward","guard");
    }
    if(g.wallUntil>g.time&&target===g.player){
      amount=Math.ceil(amount*.30);g.guards++;g.guardImpact(target,source);
    }
    super.damage(source,target,amount,hit);
  }
  melee(source,target,hit){
    const g=this.game;
    // The actively earned counter is guaranteed on a valid target. Passive
    // Retaliation and all normal exchanges retain the field rolls.
    if(g.countering&&source===g.player&&g.earnedUntil>g.time){
      const amount=Math.max(1,Math.round(source.rollDamage()*hit.mult*1.6));
      return this.damage(source,target,amount,{melee:true,school:"phys",crit:source.roll()<source.crit});
    }
    if(g.tactical&&target===g.player&&g.bracing()&&fl(target,source,1.3)&&
      !target.dead&&!source.dead&&Ti(target.pos,source.pos)<=source.meleeRange(target)+1.8){
      target.mana=Math.min(target.maxMana,target.mana+30);
      g.guards++;g.guardImpact(target,source);g.fct(target,"Braced","guard");
    }
    if(!g.tactical&&target===g.player&&!target.dead&&!source.dead&&g.bracing()&&
      Ti(target.pos,source.pos)<=source.meleeRange(target)+1.8&&fl(target,source,1.2)){
      g.braceUntil=0;g.guards++;
      if(!g.manual){g.setTarget(source);g.attacking=target.autoAttack=true;}
      target.parryUntil=g.time+warriorSkills.retaliate.window;
      g.earnedUntil=target.parryUntil;target.cd.retaliate=0;target.gcd=0;
      if(g.manual){target.stam=target.stamMax;target.cd.cut=0;}
      target.anim.hitStop(.09);source.anim.hitStop(.09);
      g.fct(target,g.manual?"Deflected":"Perfect guard","guard");
      g.guardImpact(target,source);
      return;
    }
    // Resolve the normal field hit table on an attack stream independent
    // of particles, camera visibility and other enemies' random numbers.
    if(source.dead||target.dead||Ti(source.pos,target.pos)>source.meleeRange(target)+1.8)return;
    const roll=source.roll(),player=target===g.player;
    if(roll<combatRules.missPct/100)return g.fct(target,"Miss","miss");
    if(player&&target.rollT>=0||roll<(combatRules.missPct+combatRules.dodgePct)/100)return g.fct(target,"Dodge","miss");
    if(player&&!g.semi&&fl(target,source,1.3)&&source.roll()<StonegraveField.gameBalance.classes.soldier.parryPct/100){
      target.parryUntil=g.time+warriorSkills.retaliate.window;
      g.fct(target,"Parry","miss");return;
    }
    if(target.prof?.block&&fl(target,source,1.2)&&source.roll()<target.prof.block){
      g.fct(target,"Block","miss");target.blockHit();return;
    }
    const amount=source.rollDamage()*(hit.mult??1)+(hit.bonus??0);
    this.damage(source,target,Math.max(1,Math.round(amount)),{
      crit:source.roll()<source.crit,heavy:hit.heavy,school:"phys",melee:true
    });
  }
}

class Arena extends FieldEncounter{
  // Use only field encounter methods. The full game constructor starts the
  // open world, save handlers, workers and unrelated input listeners.
  static create(){
    const g=new Arena(),noop=()=>{};
    Object.assign(g,{
      trial:true,entered:true,scene:new co(),camera:new Nt(52,1,.08,150),
      frustum:new un(),_pv:new Re(),solids:new Rl(),mobs:[],spawns:{update:noop,released:noop},
      gen:{height:()=>0,ground:()=>0,waterAt:()=>-20,roadFactor:()=>0,zoneAt:()=>0,zones:[{id:"stonegrave"}]},
      terrain:{collide(pos,r){
        const d=Math.hypot(pos.x,pos.z);
        if(d<=duelRadius-r)return false;
        pos.x*=(duelRadius-r)/d;pos.z*=(duelRadius-r)/d;return true;
      }},
      profile:{...operatorRecord.profile,role:"soldier",id:"duelist",name:"Warrior"},
      heroSave:{write:noop},switcher:{},ui:{inventory:{render:noop}},
      fx:{parts:{burst:noop},dust:{emit:noop},trails:{add:noop},ward:noop},
      chat:noop,error:noop,fct:noop,shake:noop,impact:noop,guardImpact:noop,
      onPlayerDeath:noop,results:new Map(),autoSwing:true,
      signal:noop,activity:{vital:noop,add:(...args)=>g.onEvent(...args)}
    });
    return g;
  }
  reset(mode,index=0,veteran=false){
    const experimental=mode!=="classic"&&mode!=="field",manual=mode==="duelist",tactical=mode==="tactician";
    for(const actor of [this.player,...this.mobs]){
      if(!actor)continue;
      actor.root.removeFromParent();
      if(actor.isMob)actor.dispose();
      else{actor.rig.dispose();actor.gear.dispose();actor.material.dispose();}
    }
    this.mobs=[];this.player=null;
    Object.assign(this,{mode,manual,tactical,experimental,index,veteran,buffered:null,locked:false,frameNo:0,time:0,elapsed:0,braceUntil:0,earnedUntil:0,countering:false,guards:0,
      avoided:0,counters:0,heavyCount:0,finished:false,yaw:0,pitch:tactical?.77:manual?.39:.49,distance:tactical?10:manual?6.5:8.2});
    Object.assign(this,{original:mode==="field",chain:0,chainUntil:0,wallUntil:0,returnUntil:0,
      rush:null,advance:null,orders:[],planning:false,queued:null,highest:0,streak:0});
    this.combat=new ArenaCombat(this);
    this.arrivals=plans(index,veteran);
    this.totalHP=this.arrivals.reduce((sum,spec)=>sum+spec.hp,0);
    this.boss=null;this.attacking=false;this.lookingAway=false;this.finishers=0;this.interrupts=0;this.lastDamage=null;
    const record=this.heroSave.record={profile:this.profile,state:{level:15,x:0,z:-4,yaw:0,
      skills:["strike","retaliate"],main:"sword",off:"shield",worn:starterWear}};
    const p=new Warrior(this,this.profile);
    restoreHero(p,record);this.player=p;this.scene.add(p.root);p.wake=0;
    p.roll=fn(761+index*141);
    p.rollDamage=()=>(p.dmgMin+p.roll()*(p.dmgMax-p.dmgMin))*StonegraveField.gameBalance.classes.soldier.damageFactor;
    p.mana=20;
    this.semi=mode==="semi"?new SemiDuelist(this):null;
    if(this.semi){
      this.pitch=.43;this.distance=7;
      p.swingTimer=0;
    }
    this.spawnDue();
    this.readyActor(p);
    this.aim();
  }
  readyActor(actor){
    actor.gear?.setDrawn(true);actor.st.combat=true;
    actor.anim.update(.2,actor.st);actor.syncRoot();
  }
  spawnDue(){
    const p=this.player;
    while(this.arrivals.length&&this.arrivals[0].time<=this.time+1e-8){
      const s=this.arrivals.shift(),m=s.boss?new Boss(this,s):new Mob(this,s.type,15,{gearRoll:0,grp:{}},s.x,s.z);
      m.name=s.name;m.boss=!!s.boss;m.post=s;
      if(s.boss)this.boss=m;
      m.T={...m.T,speed:s.speed,flee:0};
      m.hp=m.maxHp=s.hp;m.dmg=s.damage;m.atkSpeed=s.period;
      m.roll=fn(335+this.index*581+s.index*938);
      m.rollDamage=()=>m.dmg;
      m.yaw=Math.atan2(p.pos.x-m.pos.x,p.pos.z-m.pos.z);
      m.swingTimer=s.time?1.1:.7+s.index*.8;
      this.addMob(m);m.engage(p,false);this.readyActor(m);
      if(s.time)this.signal("spawn",m);
    }
  }
  onMobDeath(mob){
    if(mob.typeId==="wolf"&&this.boss?.typeId==="golem"&&!this.boss.dead&&!this.protectedBy().length){
      this.fct(this.boss,"Ward broken","guard");
      this.signal("ready");
    }
  }
  protectedBy(){
    if(!this.boss||this.boss.dead||this.boss.typeId!=="golem")return [];
    return this.mobs.filter(m=>m.typeId==="wolf"&&!m.dead);
  }
  remainingHP(){
    return this.arrivals.reduce((hp,s)=>hp+s.hp,0)+this.mobs.reduce((hp,m)=>hp+m.hp,0);
  }
  closest(){
    const p=this.player;
    return this.mobs.filter(m=>!m.dead).sort((a,b)=>Ti(p.pos,a.pos)-Ti(p.pos,b.pos))[0];
  }
  aim(){
    if(this.semi)return this.semi.aim();
    const p=this.player;
    if(p.target?.dead){
      this.locked=false;
      this.setTarget(null);
      this.orders=[];
    }
    if(!p.target&&!this.original&&!this.lookingAway){
      const next=this.closest();
      if(next){
        this.setTarget(next);
        if(this.tactical||!this.experimental)this.locked=true;
        if(!this.manual)p.autoAttack=!!this.attacking;
      }
    }
    if(!this.experimental||this.tactical||this.locked||this.rush||p.rollT>=0)return;
    let best=null,score=Infinity;
    for(const m of this.mobs){
      if(m.dead||m.state!=="combat")continue;
      const dx=m.pos.x-p.pos.x,dz=m.pos.z-p.pos.z;
      const angle=Math.abs(Si(Math.atan2(dx,dz)-this.yaw));
      const held=p.target===m;
      if(angle>(held?1.32:.93))continue;
      const cost=angle+Math.hypot(dx,dz)*.02-(held?.17:0);
      if(cost<score){score=cost;best=m;}
    }
    if(!best&&p.target&&(this.attacking||this.manual)&&!this.lookingAway)return;
    if(p.target!==best){
      this.setTarget(best);
      if(best&&this.attacking&&!this.manual)p.autoAttack=true;
    }
  }
  focus(mob){
    if(!mob||mob.dead)return;
    if(this.semi){
      const pos=this.player.pos;
      this.yaw=Math.atan2(mob.pos.x-pos.x,mob.pos.z-pos.z);
      this.aim();
      return;
    }
    if(this.player.target!==mob)this.orders=[];
    this.locked=true;this.setTarget(mob);
    if(this.attacking&&!this.manual)this.player.autoAttack=true;
  }
  cycle(){
    const live=this.mobs.filter(m=>!m.dead);
    const at=live.indexOf(this.player.target);
    if(!live.length)return;
    if(live.length===1&&this.experimental&&!this.tactical&&this.locked){
      this.locked=false;this.aim();return;
    }
    this.focus(live[(at+1)%live.length]);
  }
  bracing(){return this.time<this.braceUntil;}
  onEvent(event,source,target,hit){
    if(event!=="Damage")return;
    if(target===this.player)this.lastDamage={name:source.name,amount:hit.amount,move:source.smash?(source.smash.sweep?"sweep":"smash"):"strike"};
    if(source===this.player){
      this.highest=Math.max(this.highest,hit.amount);
      if(!this.experimental&&!this.original&&!this.countering){
        if(++this.streak===3){
          this.streak=0;
          source.cd.retaliate=0;source.parryUntil=this.time+4;
          this.fct(source,"Retaliation ready","guard");this.signal("ready");
        }
      }
    }
    this.signal(source===this.player?(hit.critical?"critical":"hit"):"hurt",target,hit.amount);
  }
  shieldWall(){
    const p=this.player;
    if(this.original||p.busyT>0||p.rollT>=0||p.cd.brace>0||!p.spendPower(wallCost))return;
    this.wallUntil=this.time+wallTime;p.cd.brace=6;
    this.fct(p,"Shield wall","guard");this.signal("wall",p);
    return true;
  }
  readyIn(id){
    const p=this.player,a=p.anim.action;
    const pending=a&&!a.fired&&a.impact!=null&&a.onImpact?a.impact-a.t:0;
    return Math.max(pending,p.busyT,p.gcd,p.cd[id]||0,p.rollT>=0 ? .62-p.rollT : 0,this.braceUntil-this.time);
  }
  // Planning never changes target or spends a resource before the order
  // actually fires. An unavailable follow-up waits for rage or reach.
  executeOrders(){
    const p=this.player,order=this.orders[0];
    if(!order||this.planning)return;
    const {id,target}=order;
    if(target.dead||p.target!==target){this.orders=[];return;}
    if(this.readyIn(id)>0&&id!=="strike")return;
    if(p.gcd||p.busyT||p.cd[id]||p.rollT>=0||this.bracing())return;
    if(id==="strike"&&!interruptible(target))return;
    if(id==="brace"){
      const a=target.anim.action;
      if(!a?.onImpact||a.fired||a.impact==null)return;
    }
    if(id==="retaliate"&&!(p.parryUntil>this.time)&&p.mana<30)return;
    if(id!=="brace"&&Ti(p.pos,target.pos)>p.attackRange(target)+.35)return;
    if(!fl(p,target,1.3))return;
    if(this.action(id,true))this.orders.shift();
  }
  startRush(){
    const p=this.player,m=this.boss;
    if(!m||m.dead||p.busyT>0||p.rollT>=0||this.bracing())return;
    if(Ti(p.pos,m.pos)>9)return this.error("Move within 9 m to rush.");
    this.returnUntil=0;
    this.rush={target:m,remaining:.32};
    p.swingTimer=Math.max(.56,p.swingTimer);
    this.setTarget(m);this.attacking=p.autoAttack=true;this.yaw=p.yaw=Math.atan2(m.pos.x-p.pos.x,m.pos.z-p.pos.z);
    p.anim.play("shieldBash",{},()=>{
      if(m.dead||Ti(p.pos,m.pos)>p.attackRange(m)+.65)return;
      this.counters++;
      this.combat.damage(p,m,Math.round(p.rollDamage()*2.2),{melee:true,school:"phys",heavy:true});
      this.signal("finish",m);
    });
    this.signal("rush",p);
  }
  footwork(dt,input){
    const p=this.player,rush=this.rush;
    if(this.original||p.busyT>0||p.rollT>=0||this.bracing()){
      this.rush=null;this.advance=null;return;
    }
    if(this.advance&&(this.advance.swing!==p.anim.action||this.advance.swing.fired))this.advance=null;
    const m=rush?.target??this.advance?.target??p.target;
    if(!m||m.dead){this.rush=null;return;}
    const dx=m.pos.x-p.pos.x,dz=m.pos.z-p.pos.z,d=Math.hypot(dx,dz);
    const reach=p.attackRange(m);
    if(rush){
      p.yaw=this.yaw=Math.atan2(dx,dz);
      rush.remaining-=dt;
      if(rush.remaining<=0)this.rush=null;
    }else{
      // Only close a small gap. Never drag a player back into a warning
      // or fight directional input, including a simultaneous dodge.
      if(input.fwd||input.back||input.strafeL||input.strafeR||!fl(p,m,.95))return;
      if(this.boss?.smash&&!this.boss.smash.fired||!this.advance&&!p.autoAttack)return;
      if(d>reach+(this.advance?1.12:.72))return;
    }
    const move=Math.min(d-reach+.22,dt*(rush?26:this.advance?5.8:3.3));
    if(move<=0)return;
    p.pos.x+=dx/d*move;p.pos.z+=dz/d*move;
    this.terrain.collide(p.pos,p.radius);
  }

  // Manual cuts test the committed direction and the actual distance on the
  // impact frame. Contact still uses the Warrior's gear, crit and armor rules.
  cut(id){
    const p=this.player,heavy=id==="strike",riposte=id==="retaliate";
    if(p.cd.cut>0){
      if(p.cd.cut<.18)this.buffered=id;
      return;
    }
    if(riposte&&p.parryUntil<=this.time)return this.error("Deflect or parry first.");
    const finisher=this.chain===2&&!riposte;
    const cost=riposte||finisher&&!heavy ? 0 : heavy ? (finisher?22:31) : 14;
    if(p.stam<cost)return this.error("Recover stamina.");
    p.stam-=cost;p.stamIdle=0;
    if(riposte){p.parryUntil=0;this.counters++;}
    const clip=heavy?"h1H_slash":riposte||finisher?"a1H_stab_1":p.prof.attacks[p.swingIdx++%2];
    p.cd.cut=heavy?1.12:.52;
    const facing={pos:p.pos,yaw:p.yaw};
    const swing=p.anim.play(clip,{},()=>{
      let connected=false;
      for(const m of [p.target,...this.mobs.filter(m=>m!==p.target)]){
        if(!m||m.dead||Ti(p.pos,m.pos)>p.attackRange(m)+(heavy?.6:.18)||!fl(facing,m,heavy?1.47:.94))continue;
        connected=true;
        const mult=riposte?3.5:heavy?(finisher?2.85:2.15):finisher?1.25:.82;
        this.combat.damage(p,m,Math.round(p.rollDamage()*mult),{
          melee:true,school:"phys",heavy:riposte||finisher&&heavy,crit:p.roll()<p.crit});
        if(!heavy)break;
      }
      if(!connected){this.chain=0;this.fct(p,"Wide","miss");}
      else if(finisher){
        this.chain=0;
        this.finishers++;
        if(!heavy)p.stam=Math.min(p.stamMax,p.stam+22);
        this.fct(p,heavy?"Finisher":"+22 stamina","guard");
        this.signal("finish",p);
      }else if(!heavy&&!riposte){this.chain++;this.chainUntil=this.time+chainWindow;if(this.chain===2)this.signal("ready");}
      else if(heavy)this.chain=0;
    });
    this.advance={swing,target:p.target};
  }
  order(id){
    const p=this.player,m=p.target;
    if(!m||m.dead)return this.error("Select an enemy.");
    if(!p.checkTarget(m,p.attackRange(m)+.35))return;
    if(id==="strike"){
      if(!interruptible(m))return this.error(m.boss?"Wait for a sweep or smash.":"Wait for a swing.");
      m.smash=null;m.anim.stopAction();m.stagger(p,{heavy:true});
      m.exposedUntil=this.time+3;
      m.swingTimer=3;
      p.cd.strike=5;
      p.mana=Math.min(p.maxMana,p.mana+30);
      this.interrupts++;if(m.boss)this.avoided++;
      this.fct(m,"Interrupted","guard");
      p.anim.play("shieldBash");
      this.guardImpact(p,m);
    }else{
      const free=p.parryUntil>this.time;
      if(!free&&p.mana<30)return this.error("Requires 30 rage or a parry.");
      if(free)p.parryUntil=0;
      else p.mana-=30;
      this.counters++;
      p.cd.retaliate=3.4;
      const exposed=m.exposedUntil>this.time||m.smash?.missed;
      p.anim.play("a1H_slash_2",{},()=>{
        if(!m.dead&&Ti(p.pos,m.pos)<=p.attackRange(m)+1){
          this.combat.damage(p,m,Math.round(p.rollDamage()*(exposed?6.3:3)),{melee:true,school:"phys",heavy:true});
          if(exposed){
            for(const other of this.mobs){
              if(other===m||other.dead||Ti(m.pos,other.pos)>4)continue;
              this.combat.damage(p,other,Math.round(p.rollDamage()*2.75),{melee:true,school:"phys"});
            }
            this.signal("finish",m);
          }
        }
      });
    }
    p.swingTimer=Math.max(p.swingTimer,.45);p.gcd=.45;return true;
  }
  action(id,scheduled=false){
    const p=this.player;
    if(p.dead||this.finished)return;
    this.aim();
    if(id==="focus")return this.cycle();
    if(this.semi&&id!=="roll")return this.semi.action(id);
    if(this.rush)return;
    if(this.tactical&&this.planning&&orderNames[id]){
      this.queued=null;
      if(this.orders.length===2)return this.error("Two orders set. Backspace removes the last.");
      if(!p.target)return this.error("Select an enemy first.");
      this.orders.push({id,target:p.target});this.signal("order");
      return;
    }
    if(!scheduled){
      this.queued=null;
      if(id!=="attack")this.orders=[];
    }
    if(id==="retaliate"&&this.returnUntil>this.time){
      if(p.rollT>=0||p.busyT>0)this.queued={id,target:p.target,expires:this.time+.42};
      else this.startRush();
      return;
    }
    if(!this.experimental&&id==="brace")return this.shieldWall();
    // Accept a single early press near the end of a recovery. Never buffer
    // a timed defense or silently carry an attack to a different target.
    if(!this.manual&&!scheduled&&!this.original&&(id==="strike"&&!this.tactical||id==="retaliate")){
      const wait=this.readyIn(id);
      if(wait>0&&wait<=.32){
        this.queued={id,target:p.target,expires:this.time+.36};return;
      }
    }
    if(id==="roll"){
      if(this.manual&&p.cd.cut>.54)return this.error("Finish the sweep first.");
      if(this.manual&&p.stam<22)return this.error("Recover stamina.");
      if(p.rollT>=0)return;
      if(!this.original&&p.moveDir.lengthSq()<.01&&p.target&&fl(p,p.target,1.3)){
        p.moveDir.set(-Math.sin(p.yaw),0,-Math.cos(p.yaw));
      }
      p.useRoll();
      if(p.rollT>=0){
        if(this.semi)this.semi.pending=null;
        this.braceUntil=0;this.buffered=null;this.signal("roll",p);
        if(this.manual){p.stam-=22;p.stamIdle=0;p.cd.roll=1.05;}
      }
      return;
    }
    if(id==="brace"){
      if(!this.experimental||p.cd.brace>0||p.busyT>0||p.rollT>=0||!p.grounded)return;
      if(this.manual&&p.cd.cut>.54)return this.error("Finish the sweep first.");
      const duration=this.tactical?2.6:this.manual?.32:braceWindow;
      p.cd.brace=this.tactical?5:this.manual?1.35:braceCooldown;
      this.buffered=null;this.braceUntil=this.time+duration;
      p.swingTimer=Math.max(p.swingTimer,duration);
      p.anim.play("shieldBlock");
      return true;
    }
    if(this.bracing())return;
    if(this.manual){
      if(p.rollT<0&&p.busyT<=0)this.cut(id);
      return;
    }
    if(this.tactical&&id!=="attack"){
      if(p.canAct(id))return this.order(id);
      return;
    }
    if(this.experimental&&!p.target)return this.error("Face an enemy or press Tab to lock.");
    if(id==="attack"){
      p.toggleAutoAttack();this.attacking=p.autoAttack;
    }
    if(id==="strike"){
      p.useStrike();this.attacking=p.autoAttack;
    }
    if(id==="retaliate"){
      const before=p.parryUntil;
      this.countering=true;
      try{castHandAction(this,id);}finally{this.countering=false;}
      if(before>this.time&&!p.parryUntil){
        this.earnedUntil=0;
        this.counters++;
        if(!this.original){
          p.anim.play("shieldBash");p.swingTimer=Math.max(p.swingTimer,.4);
        }
      }
    }
  }
  step(dt,input={}){
    if(this.finished)return;
    const p=this.player;
    this.time+=dt;this.elapsed+=this.planning?dt/.15:dt;
    this.spawnDue();
    this.aim();
    if(input.rmb&&!this.semi)p.yaw=this.yaw;
    if(this.manual&&this.time>=this.chainUntil)this.chain=0;
    if(this.boss?.dead)this.returnUntil=0;
    this.executeOrders();
    if(this.queued){
      const q=this.queued;
      const rush=q.id==="retaliate"&&this.returnUntil>this.time;
      if(q.expires<this.time||!rush&&q.target!==p.target)this.queued=null;
      else if(rush?p.rollT<0&&!p.busyT:!this.readyIn(q.id)){this.queued=null;this.action(q.id,true);}
    }
    if(this.buffered&&!(p.cd.cut>0)&&p.rollT<0){
      const id=this.buffered;this.buffered=null;
      if(!p.busyT)this.cut(id);
    }
    if(this.bracing()&&p.anim.action?.name==="shieldBlock")p.anim.action.t=Math.min(.18,p.anim.action.t);
    if(this.semi){
      this.semi.step();
      // Ease into a standing cut and back out without steering the camera or WASD.
      const moving=input.fwd||input.back||input.strafeL||input.strafeR;
      const facing=this.semi.committed?.facing??this.yaw;
      p.yaw=moving?this.yaw:Si(p.yaw+Si(facing-p.yaw)*(1-Math.exp(-dt*20)));
      p.update(dt,{...input,rmb:true});
    }else{
      this.footwork(dt,input);
      p.update(dt,input);
    }
    const attacks=this.boss?.attacks;
    this.advanceEncounters(dt);
    if(this.boss&&this.boss.attacks!==attacks&&this.boss.smash){
      this.heavyCount++;this.signal(this.boss.smash.sweep?"sweep":"smash",this.boss);
    }
    for(const actor of [p,...this.mobs]){
      const attack=actor.anim.action;
      if(attack&&attack!==actor.lastAttack&&attack.impact!=null&&!actor.dead){
        actor.lastAttack=attack;
        if(!actor.smash){
          const heavy=actor===this.boss&&attack.name==="h2H_chop"&&!this.original;
          this.signal(actor===p?"blade":heavy?"smash":"maul",actor);
        }
      }
    }
    this.aim();
    if(p.dead||!this.arrivals.length&&this.mobs.every(m=>m.dead)){
      this.finished=true;
      const skill={semi:this.semi?.spent,classic:this.guards,vanguard:this.counters,duelist:this.finishers,tactician:this.interrupts,field:this.counters};
      this.results.set(this.resultKey(),{win:!p.dead,seconds:this.time,elapsed:this.elapsed,
        hp:Math.ceil(p.hp),left:this.remainingHP(),total:this.totalHP,
        skill:skill[this.mode],guards:this.guards,counters:this.counters,
        avoided:this.avoided,heavies:this.heavyCount,highest:this.highest});
      this.signal(p.dead?"defeat":"victory");
      this.orders=[];this.planning=false;
    }
  }
  resultKey(mode=this.mode,index=this.index){return [mode,index,this.veteran].join("/");}
}
return {Arena,modes,waves,roster,plans,windup,interruptible,orderNames,wallCost,braceWindow,braceCooldown,bladeMoves,
  smashReach,smashArc,sweepReach};
})();
