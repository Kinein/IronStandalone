(()=>{
"use strict";
const {Arena,modes,waves,windup,interruptible,orderNames,wallCost,braceWindow,braceCooldown,bladeMoves}=Stonegrave;
const {lo,wu,Lo,Ti,Si,Tt,gameSymbol,talentSymbols,warriorSkills,combatRules}=StonegraveField;
const g=Arena.create(),$=id=>document.getElementById(id);
const canvas=$("court"),panel=$("panel"),setup=$("setup"),fight=$("fight");
const renderer=new lo({canvas,antialias:true,powerPreference:"high-performance"});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=wu;
g.timeU={value:0};g.ray=new Lo();
StonegraveCourt.build(g);
const fx=StonegraveCourt.effects(g),audio=StonegraveCourt.sound(),pulse=$("pulse");
g.reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const romans=["I","II","III"],keys=new Set(),floaters=[],tabs={},slots={},plates=new Map();
const ids=["attack","strike","retaliate","roll","brace"],variants=Object.keys(modes);
const running=()=>phase==="fight";
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
let phase="setup",drag=null,last=0,settle=0,notice="",noticeUntil=0,accumulator=0;
let flash=0,freeLook=0;
const keyLine=items=>items.map(([key,label])=>`<span><kbd>${key}</kbd> ${label}</span>`).join("");
const text=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
const el=(tag,content)=>{const e=document.createElement(tag);e.textContent=content;return e;};
const button=(caption,action)=>{const b=el("button",caption);b.onclick=action;return b;};
const left=()=>g.arrivals.length+g.mobs.filter(m=>!m.dead).length;
const difficulty=()=>g.veteran?"Veteran":"Standard";
const result=()=>g.results.get(g.resultKey());
g.signal=(event,unit,amount)=>{
  audio.play(event);fx.cues(event,unit);
  if(event==="guard"||event==="hurt"||event==="wall"||event==="finish"){
    const tint=event==="guard"?"#4ffff1":event==="hurt"?"#df392c":"#ffcf7e";
    pulse.style.setProperty("--flash",tint);
    flash=g.reducedMotion?0:event==="hurt"?Math.min(.67,.14+amount/155):.39;
  }
};
const resize=()=>{
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));
  renderer.setSize(innerWidth,innerHeight,false);
  g.camera.aspect=innerWidth/innerHeight;g.camera.updateProjectionMatrix();fx.resize(canvas.height);
};
resize();window.addEventListener("resize",resize);
function camera(dt){
  const p=g.player,c=g.camera;
  if(phase==="setup"||phase==="scores"){
    const a=.6+(g.reducedMotion?0:.10*Math.sin(g.timeU.value*.34));
    const m=g.boss??g.mobs[0],z=m.pos.z;
    // Leave space for the skill cards on the left of the arena.
    const offset=innerWidth<900?.55:1.75;
    c.position.set(m.pos.x-5*Math.sin(a),1.46,z-5*Math.cos(a));
    c.lookAt(m.pos.x+offset*Math.cos(a),1.10,z-offset*Math.sin(a));
    c.updateMatrixWorld();return;
  }
  // Keep an engaged opponent in frame during strafes. A deliberate look
  // takes priority, and free aim stays free when the player is idle.
  freeLook=Math.max(0,freeLook-dt);
  if(g.semi&&running()){
    const turn=Number(keys.has("ArrowLeft"))-Number(keys.has("ArrowRight"));
    g.yaw=Si(g.yaw+turn*dt*2.7);
  }
  const engaged=p.autoAttack||g.manual&&p.moving;
  if(!g.semi&&(g.locked||engaged&&!freeLook)&&p.target&&!drag&&!p.dead){
    const a=Math.atan2(p.target.pos.x-p.pos.x,p.target.pos.z-p.pos.z);
    const delta=Si(a-g.yaw);
    if(g.locked||!g.lookingAway)g.yaw=Si(g.yaw+delta*(1-Math.exp(-dt*(g.locked?10:6))));
  }
  g.lookingAway=!!freeLook||!!drag;
  const x=Math.sin(g.yaw),z=Math.cos(g.yaw),d=g.distance;
  const shoulder=g.tactical?0:g.manual?1.55:1.12;
  c.position.set(p.pos.x-x*d-z*shoulder,1.25+Math.tan(g.pitch)*d,p.pos.z-z*d+x*shoulder);
  c.lookAt(p.pos.x+x*1.35,1.1,p.pos.z+z*1.35);c.updateMatrixWorld();
}
g.error=message=>{notice=message;noticeUntil=g.time+1;};
g.fct=(actor,text,kind,crit)=>{
  if(text==="Parry"||text==="Block")g.signal("block");
  const pile=floaters.filter(f=>f.actor===actor&&f.age<.35).length;
  const el=document.createElement("b");el.className=kind;el.textContent=text+(crit?"!":"");
  if(crit)el.style.fontSize="32px";
  $("floaters").append(el);
  floaters.push({el,actor,at:actor.pos.clone(),height:actor.height*.84-pile*.42,side:actor.isPlayer?-1:1,age:0});
};
function combatText(dt){
  for(let i=floaters.length-1;i>=0;i--){
    const f=floaters[i];f.age+=dt;
    if(f.age>1.08||phase==="setup"){f.el.remove();floaters.splice(i,1);continue;}
    const point=f.at.clone();point.y+=f.height+f.age;
    point.project(g.camera);
    f.el.hidden=point.z>1;
    f.el.style.left=(point.x+1)*innerWidth/2+f.side*(45+f.age*25)+"px";
    f.el.style.top=(1-point.y)*innerHeight/2+"px";
    f.el.style.opacity=Math.min(1,(1.08-f.age)*3);
  }
}

function choose(mode=g.mode,index=g.index,veteran=g.veteran){
  if(panel.open)panel.close();
  phase="setup";setup.hidden=false;fight.hidden=true;drag=null;keys.clear();
  document.body.classList.remove("playing");
  fx.reset();flash=0;freeLook=0;settle=0;accumulator=0;noticeUntil=0;
  $("plates").replaceChildren();plates.clear();floaters.length=0;$("floaters").replaceChildren();
  g.reset(mode,index,veteran);
  const info=modes[mode];
  document.documentElement.style.setProperty("--accent",info.color);
  for(const id of variants)tabs[id].setAttribute("aria-pressed",id===mode);
  text("style",info.style+(g.semi?(g.autoSwing?" · Auto on":" · Auto off"):""));text("objective",info.objective);
  $("moves").replaceChildren(...info.moves.flatMap(([k,line])=>[el("kbd",k),el("span",line)]));
  $("normal").setAttribute("aria-pressed",!veteran);
  $("hard").setAttribute("aria-pressed",veteran);
  Array.from($("routes").children).forEach((b,i)=>b.setAttribute("aria-pressed",i===index));
  text("rules",veteran?"Enemies gain 18% HP and 36% damage. You recover fully each wave.":"Same gear and enemy rolls across modes. You recover fully each wave.");
  text("player",info.name);
  text("stage",romans[index]+" · "+waves[index].short+"  ·  Pause");
  ids.forEach((id,i)=>{
    const b=slots[id];b.hidden=!info.actions[i];
    const icon=(g.semi?["edge","strike","charge","whirl","guard"]:["edge","strike","retaliate","whirl","guard"])[i];
    b.firstChild.replaceWith(gameSymbol(talentSymbols[icon]));
  });
  $("help").innerHTML=keyLine([["WASD","Move"],[g.semi?"Drag / ← →":"Drag",g.semi?"Aim":"Camera"],["Tab",g.semi?"Face foe":"Target"],...(g.semi?[["Click","Swing"]]:[]),...(g.tactical?[["Space","Plan"]]:[]),["Esc","Pause"],["R","Retry"],["V","Mode"]]);
  camera(0);canvas.focus();
}
function start(){
  if(phase==="end")choose();
  if(panel.open)panel.close();
  audio.enable();setup.hidden=true;fight.hidden=false;phase="fight";document.body.classList.add("playing");
  canvas.focus();keys.clear();camera(0);hud();
}
function retry(){choose();start();}
function nextMode(){choose(variants[(variants.indexOf(g.mode)+1)%variants.length]);}
function board(){
  const target=$("board");
  target.replaceChildren();
  const table=el("table",""),titles=table.insertRow();
  for(const title of ["Mode",...waves.map((w,i)=>romans[i]+" · "+w.short)])titles.append(el("th",title));
  for(const [id,info] of Object.entries(modes)){
    const row=table.insertRow();
    const label=el("th",info.name);label.style.color=info.color;row.append(label);
    waves.forEach((wave,i)=>{
      const r=g.results.get(g.resultKey(id,i));
      const name=r?(r.win?r.seconds.toFixed(1)+"s · "+r.hp+" HP":"Fell · "+r.left+" left"):"—";
      const b=button(name,()=>choose(id,i));
      b.title=info.name+" · "+wave.name+(r?" · "+info.stat+" "+r.skill+" · Best hit "+r.highest+" · "+r.elapsed.toFixed(1)+" real seconds":"");
      b.setAttribute("aria-label",info.name+" · "+wave.name+" · "+(r?name:"Try wave"));
      if(r){
        b.classList.add(r.win?"won":"lost");
        b.append(el("small",info.stat+" "+r.skill));
      }
      if(g.mode===id&&g.index===i)b.classList.add("current");
      row.insertCell().append(b);
    });
  }
  const note=el("div","Latest attempts · Combat time and HP on wins · Enemy HP left on losses · Select a cell to try it");
  note.className="note";target.append(table,note);
}
function show(next){
  if(next==="paused"&&!running())return;
  phase=next;keys.clear();drag=null;g.planning=false;fight.hidden=true;
  const r=result(),paused=phase==="paused",scores=phase==="scores",info=modes[g.mode];
  const advance=phase==="end"&&r.win&&g.index<waves.length-1;
  text("kicker",difficulty()+"  /  "+info.name+"  /  "+waves[g.index].name);
  text("headline",paused?"Arena paused":scores?"Compare runs":r.win?(advance?"Wave cleared":"Brute defeated"):"Warrior fallen");
  $("board").hidden=paused;
  if(!paused)board();
  const summary=paused?info.objective:scores?"Select any cell to try that mode and wave.":r.seconds.toFixed(1)+" s"+(r.elapsed-r.seconds>.1?" ("+r.elapsed.toFixed(1)+" s real)":"")+"   ·   "+r.hp+" HP   ·   "+info.stat+" "+r.skill+"   ·   Best hit "+r.highest;
  text("summary",summary);
  const tip=paused?info.moves.map(([k,line])=>k+" — "+line).join("  "):
    scores?"The clock slows during tactical planning. Standard and Veteran have separate results.":
    advance?"Next up — "+waves[g.index+1].name+". "+waves[g.index+1].goal:
    r.win?"Choose a cell to try the same fight with another Warrior kit.":
    (g.lastDamage?"Last hit — "+g.lastDamage.name+" "+g.lastDamage.move+" for "+g.lastDamage.amount+". ":"")+waves[g.index].goal;
  text("advice",tip);
  const action=paused?start:scores?()=>choose():advance?()=>{choose(g.mode,g.index+1);start();}:retry;
  const title=paused?"Resume":scores?"Back to setup":advance?"Next wave":"Retry wave";
  const primary=button(title,action);primary.append(" ",el("kbd","Enter"));primary.className="gold";
  const choices=[primary];
  if(paused||advance)choices.push(button("Retry wave",retry));
  if(!scores)choices.push(button("Change setup",()=>choose()));
  if(!paused)choices.push(button("Next mode",nextMode));
  $("choices").replaceChildren(...choices);
  $("shortcuts").innerHTML=keyLine([["R","Retry"],["V","Next mode"],["Esc",paused?"Resume":"Setup"]]);
  if(!panel.open)panel.showModal();primary.focus();
}
for(const [id,mode] of Object.entries(modes)){
  const b=tabs[id]=el("button","");
  b.id=id;
  b.onclick=()=>choose(id);
  b.style.setProperty("--tint",mode.color);
  b.append(gameSymbol(talentSymbols[mode.icon]),el("strong",mode.name),el("small",mode.kind));
  $("modes").append(b);
}
waves.forEach((w,i)=>{
  const b=button("",()=>choose(g.mode,i));
  b.append(el("b",romans[i]),w.short,el("small",["4 attackers","Warden + wolves","Brute + escorts"][i]));
  b.title=w.goal;$("routes").append(b);
});
ids.forEach((id,i)=>{
  const b=slots[id]=button("",()=>{if(running())activate(id);canvas.focus();});
  b.append(el("span",""),el("kbd",["1","2","3","Shift","Q"][i]),el("span",""),el("small",""));
  $("keys").append(b);
});
$("normal").onclick=()=>choose(g.mode,g.index,false);
$("hard").onclick=()=>choose(g.mode,g.index,true);
$("sound").onclick=e=>{
  const muted=audio.toggle();
  text("sound",(muted?"Sound off":"Sound on")+" · M");
  e.currentTarget.setAttribute("aria-pressed",!muted);
  if(!muted)audio.play("order");
  if(running())canvas.focus();
};
$("compare").onclick=()=>show("scores");
$("start").onclick=start;$("pause").onclick=()=>show("paused");
panel.oncancel=e=>{e.preventDefault();if(phase==="paused")start();else choose();};

function labels(links){
  const used=[];
  for(const [m,b] of plates)if(m.dead){b.remove();plates.delete(m);}
  // Stack nearby labels and turn off-screen labels into clickable directions.
  for(const m of g.mobs){
    if(m.dead)continue;
    let b=plates.get(m);
    if(!b){
      b=button("",()=>{if(!m.dead&&running())g.focus(m);canvas.focus();});
      b.className="plate";
      b.append(el("b",""),el("span",""),el("em",""));b.children[1].append(el("i",""));
      plates.set(m,b);$("plates").append(b);
    }
    const at=m.pos.clone();at.y+=m.height+.35;at.project(g.camera);
    const behind=at.z>1;
    const edge=behind||Math.abs(at.x)>.92||at.y<-.7;
    const side=at.x*(behind?-1:1)>0;
    const x=edge?(side?innerWidth-86:86):Tt((at.x+1)*innerWidth/2,84,innerWidth-84);
    let y=edge?innerHeight*.48:Tt((1-at.y)*innerHeight/2,149,innerHeight-172);
    while(used.some(([u,v])=>Math.abs(u-x)<132&&Math.abs(v-y)<36))y+=38;
    used.push([x,y]);
    b.classList.toggle("edge",edge);b.classList.toggle("selected",m===g.player.target);
    b.style.left=x+"px";b.style.top=y+"px";
    const linked=links.includes(m);
    b.classList.toggle("linked",linked);
    const caption=(edge&&!side?"◀ ":"")+(linked?"◆ ":"")+m.name+(edge&&side?" ▶":"");
    if(b.firstChild.textContent!==caption)b.firstChild.textContent=caption;
    b.children[1].firstChild.style.width=m.hp/m.maxHp*100+"%";
    const a=windup(m);
    b.lastChild.style.width=(a?a.t/a.impact*100:0)+"%";
  }
}

function hud(){
  if(!running())return;
  const p=g.player,m=p.target,info=modes[g.mode],boss=g.boss,a=boss?.smash;
  const d=m?Ti(p.pos,m.pos):Infinity,near=g.semi?g.semi.inReach(m):m&&d<=p.attackRange(m);
  const target=m??g.closest(),warn=windup(target);
  const auto=g.semi?g.autoSwing:p.autoAttack,opportunity=!g.semi&&p.parryUntil>g.time&&!p.cd.retaliate;
  const urgent=a&&!a.fired?boss:target;
  const links=g.protectedBy();
  const next=g.arrivals[0],arriving=next&&next.time-g.time<2.5;
  text("health",Math.ceil(p.hp)+" / "+p.maxHp+" HP");
  text("power",g.manual?Math.floor(p.stam)+" stamina":Math.floor(p.mana)+" rage");
  text("enemy",target?.name??"Reinforcements");
  text("range",target?Ti(p.pos,target.pos).toFixed(1)+" m":"");
  text("enemyHP",target?Math.ceil(target.hp)+" / "+target.maxHp+" HP":"");
  text("focus",g.semi?(!target?"Waiting":!m?"Outside arc":near?"In reach":"Out of reach"):!m?"No target":g.locked?"Locked":"Assisted");
  const count=left();
  text("clock",clock(g.time)+"   ·   "+count+(count===1?" enemy left":" enemies left"));
  $("hp").style.width=p.hp/p.maxHp*100+"%";
  $("enemyBar").style.width=(target?target.hp/target.maxHp*100:0)+"%";
  $("resource").style.width=(g.manual?p.stam/p.stamMax:p.mana/p.maxMana)*100+"%";
  const progress=!target?0:warn?warn.t/warn.impact:1-target.swingTimer/target.atkSpeed;
  $("tempo").style.width=Tt(progress,0,1)*100+"%";
  $("tempo").style.background=warn?"#ff7651":"#d5a362";
  $("incoming").hidden=!arriving&&!links.length;
  if(links.length)text("incoming","Wolf ward · Warden takes 65% less damage");
  if(arriving&&!links.length)text("incoming",next.name+" arriving  ·  "+(next.time-g.time).toFixed(1)+" s");
  const rush=g.returnUntil>g.time,combo=g.manual&&g.chain===2,wall=g.wallUntil>g.time;
  const counter=(p.parryUntil-g.time).toFixed(1)+" s";
  const exposed=m&&(m.exposedUntil>g.time||m.smash?.missed);
  const canCancel=interruptible(m);
  function slot(id,name,note,cd,total,hot,dim){
    const b=slots[id];if(b.hidden)return;
    b.classList.toggle("lit",!!hot&&!cd&&!dim);
    b.classList.toggle("dim",!!cd||!!dim);
    b.style.setProperty("--cd",Tt(cd/total||0,0,1)*100+"%");
    const label=b.children[2],delay=cd>0?Math.max(.1,cd).toFixed(1)+" s":note;
    if(b.lastChild.textContent!==delay)b.lastChild.textContent=delay;
    if(label.textContent!==name)label.textContent=name;
  }
  if(g.semi){
    slot("attack","Auto-swing",auto?"On":"Off",0,1,auto,false);
    for(const [id,move,label] of [["strike","sweep","Sweep"],["retaliate","thrust","Thrust"]]){
      const spec=bladeMoves[move],ready=g.semi.pick(spec,g.yaw);
      slot(id,label,g.semi.pending===move?"Queued":spec.cost+" rage",p.cd[move],spec.cd,!!ready,p.mana<spec.cost);
    }
  }else{
    const sweepCost=combo?22:31;
    slot("attack",combo?"Thrust":info.actions[0],g.manual?(combo?"+22 stamina":"14 stamina"):auto?"Active":"Start",g.manual?p.cd.cut:0,.52,combo||auto,g.manual&&!combo&&p.stam<14);
    slot("strike",combo?"Finisher":info.actions[1],g.manual?sweepCost+" stamina":g.tactical?"On windup":"20 rage",g.manual?p.cd.cut:p.cd.strike,g.manual?1.12:g.tactical?5:warriorSkills.strike.cd,
      g.manual?combo:g.tactical?canCancel:p.mana>=20,g.manual?p.stam<sweepCost:g.tactical?!canCancel:p.mana<20);
    slot("retaliate",rush?"Rush":info.actions[2],rush?(g.returnUntil-g.time).toFixed(1)+" s":opportunity?counter:g.tactical?"30 rage":g.mode==="classic"?"3 hits / parry":"On parry",
      rush?0:p.cd.retaliate,g.tactical?3.4:10,rush||opportunity||g.tactical&&exposed,!rush&&!opportunity&&(!g.tactical||p.mana<30));
  }
  slot("roll","Roll",g.manual?"22 stamina":"Ready",p.cd.roll,g.manual?1.05:combatRules.rollCd,false,g.manual&&p.stam<22);
  if(g.mode==="classic"||g.semi)slot("brace","Shield wall",wall?"Raised":"25 rage",wall?0:p.cd.brace,6,wall||p.mana>=wallCost,!wall&&p.mana<wallCost);
  else slot("brace",info.actions[4],g.bracing()?"Raised":"Ready",g.bracing()?0:p.cd.brace,g.tactical?5:g.manual?1.35:braceCooldown,g.bracing());
  let cue="",fraction=1,tint="#95ffdf";
  const incoming=windup(urgent);
  if(incoming){
    const t=incoming.impact-incoming.t,heavy=incoming===a;
    const blockable=urgent&&StonegraveField.fl(p,urgent,1.2);
    const guard=g.manual?.32:braceWindow;
    const move=heavy?(a.sweep?"Sweep":"Smash"):"Swing";
    let advice=heavy?(a.sweep?"Leave the circle":a.locked?"Sidestep":"Wait for red"):"Incoming";
    if(heavy&&a.locked&&!urgent.inArc(p))advice="Clear of the blow";
    else if(g.bracing()||wall)advice="Shield raised";
    else if(g.semi){
      if(!p.cd.brace&&p.mana>=wallCost&&heavy)advice="Q · Shield wall";
    }
    else if(g.tactical&&urgent===m&&canCancel&&!p.cd.strike&&d<=p.attackRange(m)+.35)advice="2 · Interrupt";
    else if(!g.original&&blockable&&!p.cd.brace){
      if(g.mode==="classic"&&p.mana>=wallCost)advice="Q · Shield wall";
      else if(g.tactical)advice="Q · Brace";
      else if(g.experimental&&t<=guard)advice=g.manual?"Q · Deflect now":"Q · Guard now";
    }
    cue=move+"  ·  "+advice+"   ·   "+Math.max(0,t).toFixed(1)+" s";fraction=t/incoming.impact;
    tint=heavy&&a.locked?"#ff9877":"#ffcf77";
  }else if(exposed){
    const t=m.exposedUntil>g.time?m.exposedUntil-g.time:m.smash.dur-m.smash.t;
    cue=(g.tactical&&!p.cd.retaliate&&(opportunity||p.mana>=30)?"3 · Punish":"Recovering")+"   ·   "+t.toFixed(1)+" s";
    fraction=t/(m.exposedUntil>g.time?3:m.smash.dur-m.smash.impact);
  }
  const alert=$("alert");alert.hidden=!cue;
  if(cue){
    alert.firstChild.textContent=cue;alert.style.setProperty("--warn",tint);
    alert.lastChild.style.width=Tt(fraction,0,1)*100+"%";
  }
  let flow=info.kind,tip="";
  if(g.semi){
    const swinging=g.semi.committed;
    const state=swinging?({cut:"Swinging",sweep:"Sweeping",thrust:"Thrusting"})[swinging.id]:
      !m?"Free aim":near?"In reach":"Out of reach";
    const delay=Math.max(p.swingTimer,p.gcd);
    flow=wall?"Shield wall · "+(g.wallUntil-g.time).toFixed(1)+" s":
      (auto?"Auto on":"Auto off")+"   ·   "+state+(delay>0?"   ·   "+delay.toFixed(1)+" s":"");
    if(g.semi.pending)tip=g.semi.pending==="thrust"?"Thrust queued":"Sweep queued";
    else if(!m)tip=target?"Drag to aim or press Tab to face a foe":"Watch for reinforcements";
    else if(links.length&&m===boss)tip="Tab · Face the wolf to break the ward";
    else if(!auto)tip="Click to swing   ·   1 to turn auto-swing on";
    else if(!p.cd.sweep&&p.mana>=20&&g.semi.sweepTargets(g.yaw).length>1)
      tip="2 · Sweep the group";
    else if(!near)tip=g.semi.pick(bladeMoves.thrust,g.yaw)&&p.mana>=30&&!p.cd.thrust?
      "3 · Thrust can reach from here":"W · Bring the enemy into the blue arc";
    else if(!p.cd.thrust&&p.mana>=30)tip="3 · Aim a thrust straight ahead";
    else if(!p.cd.brace&&p.mana>=wallCost)tip="Q · Shield wall for 3.2 seconds";
    else tip="Keep the enemy inside the arc";
    text("flow",flow);text("hint",g.time<noticeUntil?notice:tip);
    labels(links);return;
  }
  if(g.tactical){
    flow=g.planning||g.orders.length?(g.planning?"Planning":"Orders")+"   ·   "+[0,1].map(i=>orderNames[g.orders[i]?.id]||"—").join("  ›  ")+"     ⌫ Undo":"Hold Space to plan two orders";
    if(!g.planning&&!g.orders.length&&m&&!windup(m)){
      const attack=!m.boss||m.attacks%2===0?"Swing":m.typeId==="golem"||m.attacks%4===1?"Sweep":"Smash";
      flow="Next · "+attack+" in "+Math.max(0,m.swingTimer).toFixed(1)+" s";
    }
    const waiting=g.orders[0]?.id;
    tip=waiting==="strike"?(p.cd.strike?"Waiting for Interrupt":"Watching for "+(m?.boss?"a sweep or smash":"a swing")):
      waiting==="brace"?"Waiting for a swing":waiting==="retaliate"?"Preparing Punish":"Space + 2 then 3  ·  Interrupt and punish";
  }else if(g.mode==="classic"){
    flow=wall?"Shield wall · "+(g.wallUntil-g.time).toFixed(1)+" s":"Counter   "+"◆ ".repeat(g.streak)+"◇ ".repeat(3-g.streak);
    tip=p.mana>=wallCost&&!p.cd.brace?"Q · Shield wall     /     2 · Cleave":"Save 25 rage for Shield wall";
  }else if(g.manual){
    flow=g.chain?"Cuts   "+"◆ ".repeat(g.chain)+"◇ ".repeat(2-g.chain)+"  "+(g.chainUntil-g.time).toFixed(1)+" s":"Land two cuts to unlock a finisher";
    tip=combo?(p.stam>=22?"1 · Regain stamina    /    2 · Heavy finisher":"1 · Regain stamina"):"Click or tap 1 for each cut";
  }else if(!g.original){
    tip="Q just before impact   ·   3 to counter";
  }else tip="Roll with Shift or wait for a parry";
  if(!g.manual&&!g.tactical&&p.mana>=20&&!p.cd.strike){
    tip=g.mode==="classic"&&!p.cd.brace?"2 · Cleave for 20 rage   /   Q · Shield wall for 25":"2 · Cleave nearby enemies";
  }
  if(links.length&&m===boss)tip="Tab · Kill the glowing wolf to break the ward";
  if(m&&!near&&!(g.manual&&d<=p.attackRange(m)+1.12))tip="W · Step into sword reach";
  if(!g.manual&&!auto)tip="1 · Start auto-attacking";
  if(!m)tip=target?"Face an enemy or use Tab":"Watch for reinforcements";
  if(opportunity)tip="3 · "+info.actions[2]+"   ·   "+counter;
  if(rush)tip="3 · Rush back into the fight";
  if(incoming&&incoming===a&&g.mode==="vanguard"&&!p.cd.brace)tip="Guard on the Q prompt, then counter with 3";
  if(g.planning)tip="2 Interrupt   ·   3 Punish   ·   Q Brace   ·   Release Space to commit";
  text("flow",flow);text("hint",g.time<noticeUntil?notice:tip);
  labels(links);
}

function input(){
  return {fwd:keys.has("KeyW"),back:keys.has("KeyS"),strafeL:keys.has("KeyA"),strafeR:keys.has("KeyD"),
    rmb:!!drag||!!g.semi||g.manual||g.locked||g.player.autoAttack&&!freeLook};
}
function activate(id){
  if(id==="roll"){
    const move=input(),p=g.player;
    const forward=Number(move.fwd)-Number(move.back),side=Number(move.strafeL)-Number(move.strafeR);
    const yaw=g.semi?g.yaw:p.yaw;
    if(p.rollT<0)p.moveDir.set(Math.sin(yaw)*forward+Math.cos(yaw)*side,0,Math.cos(yaw)*forward-Math.sin(yaw)*side);
  }
  if(g.semi&&id==="strike")id="sweep";
  if(g.semi&&id==="retaliate")id="thrust";
  g.action(id);
}
window.addEventListener("keydown",event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const code=event.code;
  if(running()&&["Tab","Space","Backspace","ArrowLeft","ArrowRight"].includes(code))event.preventDefault();
  if(event.repeat||phase==="settling")return;
  if(code==="KeyM")return $("sound").click();
  if(code==="KeyV")return nextMode();
  if(code==="KeyR")return retry();
  if(code==="Escape"){
    event.preventDefault();
    if(running())show("paused");
    else if(phase==="paused")start();
    else if(panel.open)choose();
    return;
  }
  if(!running()){
    if(code==="KeyC"&&phase==="setup")show("scores");
    if(code==="Enter"&&!panel.open&&!document.activeElement?.matches("button:focus-visible")){event.preventDefault();start();}
    return;
  }
  keys.add(code);
  if(g.tactical&&code==="Space")g.planning=true;
  if(g.tactical&&code==="Backspace"){g.orders.pop();return;}
  const id={Digit1:"attack",Digit2:"strike",Digit3:"retaliate",KeyQ:"brace",ShiftLeft:"roll",ShiftRight:"roll",Tab:"focus"}[code];
  if(id)activate(id);
});
window.addEventListener("keyup",event=>{
  keys.delete(event.code);
  if(event.code==="Space")g.planning=false;
});
const pause=()=>{if(running())show("paused");};
window.addEventListener("blur",pause);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  if(!running())return;
  canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:false};
};
canvas.onpointermove=e=>{
  if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return;
  drag.moved=true;freeLook=.64;
  g.yaw=Si(g.yaw-(e.clientX-drag.x)*.006);
  g.pitch=Tt(g.pitch+(e.clientY-drag.y)*.005,.08,1.04);
  drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onpointercancel=()=>{drag=null;};
canvas.onpointerup=e=>{
  if(drag&&!drag.moved){
    const mob=g.pickMob(e.clientX,e.clientY);
    if(g.semi&&e.button===0)g.action("cut");
    else if(g.manual&&e.button===0)g.action("attack");
    else if(mob&&!mob.dead)g.focus(mob);
    else g.locked=false;
  }
  drag=null;
};
canvas.onwheel=e=>{g.distance=Tt(g.distance+Math.sign(e.deltaY)*.6,3.8,11);};
function render(now){
  const real=Math.min(.09,(now-last)/1000);last=now;
  let dt=real;
  if(g.planning)dt*=.15;
  if(phase==="setup"||phase==="scores"){
    for(const actor of [g.player,...g.mobs])actor.anim.update(dt,actor.st);
  }else if(running()){
    camera(dt);accumulator+=dt;
    while(accumulator>=1/60&&!g.finished){g.step(1/60,input());accumulator-=1/60;}
    if(g.finished){
      phase="settling";drag=null;keys.clear();fight.hidden=true;
      for(const actor of [g.player,...g.mobs]){
        if(actor.anim.action)actor.anim.action.onImpact=null;
        actor.st.speed=0;
      }
    }
  }else if(phase==="settling"){
    settle+=dt;
    if(!g.reducedMotion)dt*=.32+.68*Math.min(1,settle/.52);
    for(const actor of [g.player,...g.mobs])actor.anim.update(dt,actor.st);
    if(settle>.94)show("end");
  }else dt=0;
  $("plates").hidden=!running();$("floaters").hidden=panel.open;
  flash*=Math.exp(-real*6.8);pulse.style.opacity=flash;
  camera(0);fx.update(dt);combatText(dt);hud();renderer.render(g.scene,g.camera);
  requestAnimationFrame(render);
}
choose("semi",0,false);
$("boot").hidden=true;requestAnimationFrame(render);
})();
