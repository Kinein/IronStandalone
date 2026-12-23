// Semi-Duelist arena. Fixed loadout, timed reinforcements and repeatable rolls.
const Stonegrave=(()=>{
"use strict";
const {FieldEncounter,Mob,Combat,Warrior,gn,yt,Ae,xe,Ve,Ti,fl,Si,fn,co,Nt,un,Re,Rl,
  operatorRecord,starterWear,restoreHero,combatRules}=StonegraveField;
const smashWindup=1.2,smashCommit=.58,smashRecovery=2,smashReach=4.2,smashArc=.64;
const duelRadius=14,sweepWindup=1.05,sweepReach=4.4;
const wallCost=25,wallTime=3.2,wallCooldown=6;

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
  {name:"The brass gate",short:"Gate",goal:"Wolves shield the Warden. Face the wolves and kill them to break the ward.",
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
    const sweep=this.smash.sweep;
    if(inside)g.combat.melee(this,target,{mult:sweep?1.38:2,bonus:4,heavy:true});
    const missed=prior===target.hp;
    this.smash.missed=missed;
    if(missed)g.avoided++;
    else if(!sweep)this.smash.dur=this.smash.k.end=smashWindup+.62;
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
    // Resolve the normal field hit table on an attack stream independent
    // of particles, camera visibility and other enemies' random numbers.
    if(source.dead||target.dead||Ti(source.pos,target.pos)>source.meleeRange(target)+1.8)return;
    const roll=source.roll(),player=target===g.player;
    if(roll<combatRules.missPct/100)return g.fct(target,"Miss","miss");
    if(player&&target.rollT>=0||roll<(combatRules.missPct+combatRules.dodgePct)/100)return g.fct(target,"Dodge","miss");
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
      profile:{...operatorRecord.profile,role:"soldier",id:"semi-duelist",name:"Warrior"},
      heroSave:{write:noop},switcher:{},ui:{inventory:{render:noop}},
      fx:{parts:{burst:noop},dust:{emit:noop},trails:{add:noop},ward:noop},
      chat:noop,error:noop,fct:noop,shake:noop,impact:noop,guardImpact:noop,
      onPlayerDeath:noop,results:new Map(),autoSwing:true,
      signal:noop,activity:{vital:noop,add:(...args)=>g.onEvent(...args)}
    });
    return g;
  }
  reset(index=0,veteran=false){
    for(const actor of [this.player,...this.mobs]){
      if(!actor)continue;
      actor.root.removeFromParent();
      if(actor.isMob)actor.dispose();
      else{actor.rig.dispose();actor.gear.dispose();actor.material.dispose();}
    }
    this.mobs=[];this.player=null;
    Object.assign(this,{index,veteran,frameNo:0,time:0,wallUntil:0,guards:0,avoided:0,
      heavyCount:0,highest:0,finished:false,yaw:0,pitch:.43,distance:7,boss:null,lastDamage:null});
    this.combat=new ArenaCombat(this);
    this.arrivals=plans(index,veteran);
    const record=this.heroSave.record={profile:this.profile,state:{level:15,x:0,z:-4,yaw:0,
      main:"sword",off:"shield",worn:starterWear}};
    const p=new Warrior(this,this.profile);
    restoreHero(p,record);this.player=p;this.scene.add(p.root);p.wake=0;
    p.roll=fn(761+index*141);
    p.rollDamage=()=>(p.dmgMin+p.roll()*(p.dmgMax-p.dmgMin))*StonegraveField.gameBalance.classes.soldier.damageFactor;
    p.mana=20;p.swingTimer=0;
    this.blade=new SemiDuelist(this);
    this.spawnDue();
    this.readyActor(p);
    this.blade.aim();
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
  focus(mob){
    if(!mob||mob.dead)return;
    const pos=this.player.pos;
    this.yaw=Math.atan2(mob.pos.x-pos.x,mob.pos.z-pos.z);
    this.blade.aim();
  }
  cycle(){
    const live=this.mobs.filter(m=>!m.dead);
    const at=live.indexOf(this.player.target);
    if(live.length)this.focus(live[(at+1)%live.length]);
  }
  onEvent(event,source,target,hit){
    if(event!=="Damage")return;
    if(target===this.player)this.lastDamage={name:source.name,amount:hit.amount,move:source.smash?(source.smash.sweep?"sweep":"smash"):"strike"};
    if(source===this.player)this.highest=Math.max(this.highest,hit.amount);
    this.signal(source===this.player?(hit.critical?"critical":"hit"):"hurt",target,hit.amount);
  }
  shieldWall(){
    const p=this.player;
    if(p.busyT>0||p.rollT>=0||p.cd.brace>0||!p.spendPower(wallCost))return;
    this.wallUntil=this.time+wallTime;p.cd.brace=wallCooldown;
    this.fct(p,"Shield wall","guard");this.signal("wall",p);
    return true;
  }
  action(id){
    const p=this.player;
    if(p.dead||this.finished)return;
    this.blade.aim();
    if(id==="focus")return this.cycle();
    if(id!=="roll")return this.blade.action(id);
    if(p.rollT>=0)return;
    if(p.moveDir.lengthSq()<.01&&p.target&&fl(p,p.target,1.3)){
      p.moveDir.set(-Math.sin(p.yaw),0,-Math.cos(p.yaw));
    }
    p.useRoll();
    if(p.rollT>=0){
      this.blade.pending=null;
      this.signal("roll",p);
    }
  }
  step(dt,input={}){
    if(this.finished)return;
    const p=this.player;
    this.time+=dt;
    this.spawnDue();
    this.blade.aim();
    this.blade.step();
    // Ease into a standing cut and back out without steering the camera or WASD.
    const moving=input.fwd||input.back||input.strafeL||input.strafeR;
    const facing=this.blade.committed?.facing??this.yaw;
    p.yaw=moving?this.yaw:Si(p.yaw+Si(facing-p.yaw)*(1-Math.exp(-dt*20)));
    p.update(dt,{...input,rmb:true});
    const attacks=this.boss?.attacks;
    this.advanceEncounters(dt);
    if(this.boss&&this.boss.attacks!==attacks&&this.boss.smash){
      this.heavyCount++;this.signal(this.boss.smash.sweep?"sweep":"smash",this.boss);
    }
    for(const actor of [p,...this.mobs]){
      const attack=actor.anim.action;
      if(attack&&attack!==actor.lastAttack&&attack.impact!=null&&!actor.dead){
        actor.lastAttack=attack;
        if(!actor.smash)this.signal(actor===p?"blade":"maul",actor);
      }
    }
    this.blade.aim();
    if(p.dead||!this.arrivals.length&&this.mobs.every(m=>m.dead)){
      this.finished=true;
      this.results.set(this.resultKey(),{win:!p.dead,seconds:this.time,hp:Math.ceil(p.hp),
        left:this.remainingHP(),spent:this.blade.spent,highest:this.highest});
      this.signal(p.dead?"defeat":"victory");
    }
  }
  resultKey(index=this.index){return [index,this.veteran].join("/");}
}
return {Arena,waves,windup,wallCost,wallTime,wallCooldown,bladeMoves,smashReach,smashArc,sweepReach};
})();
