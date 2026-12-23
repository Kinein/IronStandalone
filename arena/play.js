(()=>{
"use strict";
const {Arena,waves,windup,wallCost,wallTime,wallCooldown,bladeMoves}=Stonegrave;
const {lo,wu,Lo,Ti,Si,Tt,gameSymbol,talentSymbols,combatRules}=StonegraveField;
const g=Arena.create(),$=id=>document.getElementById(id);
const canvas=$("court"),panel=$("panel"),setup=$("setup"),fight=$("fight");
const renderer=new lo({canvas,antialias:true,powerPreference:"high-performance"});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=wu;
g.timeU={value:0};g.ray=new Lo();
StonegraveCourt.build(g);
const fx=StonegraveCourt.effects(g),audio=StonegraveCourt.sound(),pulse=$("pulse");
g.reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const romans=["I","II","III"],keys=new Set(),floaters=[],slots={},plates=new Map();
const actions=[
  {id:"attack",key:"1",icon:"edge",name:"Auto-swing"},
  {id:"sweep",key:"2",icon:"strike",name:"Sweep",cost:bladeMoves.sweep.cost,tip:"Cut through a group."},
  {id:"thrust",key:"3",icon:"charge",name:"Thrust",cost:bladeMoves.thrust.cost,tip:"Reach one foe straight ahead."},
  {id:"roll",key:"Shift",icon:"whirl",name:"Roll"},
  {id:"brace",key:"Q",icon:"guard",name:"Shield wall",cost:wallCost,tip:"Take 70% less damage for "+wallTime+" s."}
];
const running=()=>phase==="fight";
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
let phase="setup",drag=null,last=0,settle=0,notice="",noticeUntil=0,accumulator=0;
let flash=0;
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
  if(phase==="setup"){
    const a=.6+(g.reducedMotion?0:.10*Math.sin(g.timeU.value*.34));
    const m=g.boss??g.mobs[0],z=m.pos.z;
    // Leave space for the controls on the left of the arena.
    const offset=innerWidth<900?.55:1.75;
    c.position.set(m.pos.x-5*Math.sin(a),1.46,z-5*Math.cos(a));
    c.lookAt(m.pos.x+offset*Math.cos(a),1.10,z-offset*Math.sin(a));
    c.updateMatrixWorld();return;
  }
  if(running()){
    const turn=Number(keys.has("ArrowLeft"))-Number(keys.has("ArrowRight"));
    g.yaw=Si(g.yaw+turn*dt*2.7);
  }
  const x=Math.sin(g.yaw),z=Math.cos(g.yaw),d=g.distance,shoulder=1.12;
  c.position.set(p.pos.x-x*d-z*shoulder,1.25+Math.tan(g.pitch)*d,p.pos.z-z*d+x*shoulder);
  c.lookAt(p.pos.x+x*1.35,1.1,p.pos.z+z*1.35);c.updateMatrixWorld();
}
g.error=message=>{notice=message;noticeUntil=g.time+1;};
g.fct=(actor,text,kind,crit)=>{
  if(text==="Block")g.signal("block");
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

function choose(index=g.index,veteran=g.veteran){
  if(panel.open)panel.close();
  phase="setup";setup.hidden=false;fight.hidden=true;drag=null;keys.clear();
  document.body.classList.remove("playing");
  fx.reset();flash=0;settle=0;accumulator=0;noticeUntil=0;
  $("plates").replaceChildren();plates.clear();floaters.length=0;$("floaters").replaceChildren();
  g.reset(index,veteran);
  text("aim",g.autoSwing?"Face a foe in the blue arc to swing automatically.":"Auto-swing is off. Click to swing or press 1 in combat to turn it on.");
  $("normal").setAttribute("aria-pressed",!veteran);
  $("hard").setAttribute("aria-pressed",veteran);
  Array.from($("routes").children).forEach((b,i)=>{
    const r=g.results.get(g.resultKey(i));
    b.setAttribute("aria-pressed",i===index);
    const score=b.lastChild;
    score.hidden=!r;
    if(r){
      score.textContent=r.win?r.seconds.toFixed(1)+" s · "+r.hp+" HP":"Fell · "+r.left+" enemy HP";
      score.className=r.win?"won":"lost";
    }
  });
  text("rules",veteran?"Enemies gain 18% HP and 36% damage. You recover fully each wave.":waves[index].goal);
  text("stage",romans[index]+" · "+waves[index].short+"  ·  Pause");
  camera(0);canvas.focus();
}
function start(){
  if(panel.open)panel.close();
  audio.enable();setup.hidden=true;fight.hidden=false;phase="fight";document.body.classList.add("playing");
  canvas.focus();keys.clear();camera(0);hud();
}
function retry(){choose();start();}
function show(next){
  if(next==="paused"&&!running())return;
  phase=next;keys.clear();drag=null;fight.hidden=true;
  const paused=phase==="paused",r=result(),wave=waves[g.index],nextWave=waves[g.index+1];
  const advance=!paused&&r.win&&nextWave;
  text("kicker",difficulty()+"  /  "+wave.name);
  text("headline",paused?"Arena paused":r.win?(advance?"Wave cleared":"Brute defeated"):"Warrior fallen");
  if(paused){
    text("summary","Auto-swing "+(g.autoSwing?"on":"off")+"   ·   "+Math.floor(g.player.mana)+" rage");
    text("advice",wave.goal+"  Press 1 to toggle auto-swing. Click for a single cut.");
  }else{
    const health=r.win?r.hp+" HP":r.left+" enemy HP left";
    text("summary",r.seconds.toFixed(1)+" s   ·   "+health+"   ·   Rage spent "+r.spent+"   ·   Best hit "+r.highest);
    const last=g.lastDamage;
    text("advice",advance?"Next up — "+nextWave.name+". "+nextWave.goal:
      r.win?"The Brute and his escorts have fallen.":
      (last?"Last hit — "+last.name+" "+last.move+" for "+last.amount+". ":"")+wave.goal);
  }
  const action=paused?start:advance?()=>{choose(g.index+1);start();}:retry;
  const primary=button(paused?"Resume":advance?"Next wave":"Retry wave",action);
  primary.append(" ",el("kbd","Enter"));primary.className="gold";
  const choices=[primary];
  if(paused||advance)choices.push(button("Retry wave",retry));
  choices.push(button("Choose wave",()=>choose()));
  $("choices").replaceChildren(...choices);
  $("shortcuts").innerHTML=keyLine([["R","Retry"],["Esc",paused?"Resume":"Choose wave"]]);
  if(!panel.open)panel.showModal();primary.focus();
}
waves.forEach((w,i)=>{
  const b=button("",()=>choose(i));
  b.append(el("b",romans[i]),w.short,el("small",["4 attackers","Warden + wolves","Brute + escorts"][i]),el("small",""));
  b.title=w.goal;$("routes").append(b);
});
for(const {id,key,icon,name,cost,tip} of actions){
  const symbol=gameSymbol(talentSymbols[icon]);
  const b=slots[id]=button("",()=>{if(running())activate(id);canvas.focus();});
  b.append(symbol,el("kbd",key),el("span",name),el("small",""));
  $("keys").append(b);
  if(cost)$("moves").append(symbol.cloneNode(true),el("kbd",key),el("strong",name),el("span",tip),el("small",cost+" rage"));
}
const controls=[["WASD","Move"],["Drag / ← →","Aim"],["Tab","Face foe"],["Shift","Roll"]];
$("controls").innerHTML=keyLine([...controls,["1","Toggle auto"]]);
$("help").innerHTML=keyLine([...controls.slice(0,3),["Click","Swing"],["Esc","Pause"],["R","Retry"]]);
$("normal").onclick=()=>choose(g.index,false);
$("hard").onclick=()=>choose(g.index,true);
$("sound").onclick=e=>{
  const muted=audio.toggle();
  text("sound",(muted?"Sound off":"Sound on")+" · M");
  e.currentTarget.setAttribute("aria-pressed",!muted);
  if(!muted)audio.play("sound");
  if(running())canvas.focus();
};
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
  const p=g.player,m=p.target,boss=g.boss,a=boss?.smash;
  const near=g.blade.inReach(m),auto=g.autoSwing;
  const target=m??g.closest(),warn=windup(target);
  const urgent=a&&!a.fired?boss:target;
  const links=g.protectedBy();
  const next=g.arrivals[0],arriving=next&&next.time-g.time<2.5;
  text("health",Math.ceil(p.hp)+" / "+p.maxHp+" HP");
  text("power",Math.floor(p.mana)+" rage");
  text("enemy",target?.name??"Reinforcements");
  text("range",target?Ti(p.pos,target.pos).toFixed(1)+" m":"");
  text("enemyHP",target?Math.ceil(target.hp)+" / "+target.maxHp+" HP":"");
  text("focus",!target?"Waiting":!m?"Outside arc":near?"In reach":"Out of reach");
  const count=left();
  text("clock",clock(g.time)+"   ·   "+count+(count===1?" enemy left":" enemies left"));
  $("hp").style.width=p.hp/p.maxHp*100+"%";
  $("enemyBar").style.width=(target?target.hp/target.maxHp*100:0)+"%";
  $("resource").style.width=p.mana/p.maxMana*100+"%";
  const progress=!target?0:warn?warn.t/warn.impact:1-target.swingTimer/target.atkSpeed;
  $("tempo").style.width=Tt(progress,0,1)*100+"%";
  $("tempo").style.background=warn?"#ff7651":"#d5a362";
  $("incoming").hidden=!arriving&&!links.length;
  if(links.length)text("incoming","Wolf ward · Warden takes 65% less damage");
  if(arriving&&!links.length)text("incoming",next.name+" arriving  ·  "+(next.time-g.time).toFixed(1)+" s");
  const wall=g.wallUntil>g.time;
  function slot(id,note,cd,total,hot,dim){
    const b=slots[id];
    b.classList.toggle("lit",!!hot&&!cd&&!dim);
    b.classList.toggle("dim",!!cd||!!dim);
    b.style.setProperty("--cd",Tt(cd/total||0,0,1)*100+"%");
    const delay=cd>0?Math.max(.1,cd).toFixed(1)+" s":note;
    if(b.lastChild.textContent!==delay)b.lastChild.textContent=delay;
  }
  slot("attack",auto?"On":"Off",0,1,auto,false);
  for(const id of ["sweep","thrust"]){
    const spec=bladeMoves[id],ready=g.blade.pick(spec,g.yaw);
    slot(id,g.blade.pending===id?"Queued":spec.cost+" rage",p.cd[id],spec.cd,!!ready,p.mana<spec.cost);
  }
  slot("roll","Ready",p.cd.roll,combatRules.rollCd,false,false);
  slot("brace",wall?"Raised":wallCost+" rage",wall?0:p.cd.brace,wallCooldown,wall||p.mana>=wallCost,!wall&&p.mana<wallCost);
  let cue="",fraction=1,tint="#95ffdf";
  const incoming=windup(urgent);
  if(incoming){
    const t=incoming.impact-incoming.t,heavy=incoming===a;
    const move=heavy?(a.sweep?"Sweep":"Smash"):"Swing";
    let advice=heavy?(a.sweep?"Leave the circle":a.locked?"Sidestep":"Wait for red"):"Incoming";
    if(heavy&&a.locked&&!urgent.inArc(p))advice="Clear of the blow";
    else if(wall)advice="Shield raised";
    else if(!p.cd.brace&&p.mana>=wallCost&&heavy)advice="Q · Shield wall";
    cue=move+"  ·  "+advice+"   ·   "+Math.max(0,t).toFixed(1)+" s";fraction=t/incoming.impact;
    tint=heavy&&a.locked?"#ff9877":"#ffcf77";
  }else if(m?.smash?.missed){
    const t=m.smash.dur-m.smash.t;
    cue="Recovering   ·   "+t.toFixed(1)+" s";
    fraction=t/(m.smash.dur-m.smash.impact);
  }
  const alert=$("alert");alert.hidden=!cue;
  if(cue){
    alert.firstChild.textContent=cue;alert.style.setProperty("--warn",tint);
    alert.lastChild.style.width=Tt(fraction,0,1)*100+"%";
  }
  let tip;
  const swinging=g.blade.committed;
  const state=swinging?({cut:"Swinging",sweep:"Sweeping",thrust:"Thrusting"})[swinging.id]:
    !m?"Free aim":near?"In reach":"Out of reach";
  const delay=Math.max(p.swingTimer,p.gcd);
  const flow=wall?"Shield wall · "+(g.wallUntil-g.time).toFixed(1)+" s":
    (auto?"Auto on":"Auto off")+"   ·   "+state+(delay>0?"   ·   "+delay.toFixed(1)+" s":"");
  if(g.blade.pending)tip=g.blade.pending==="thrust"?"Thrust queued":"Sweep queued";
  else if(!m)tip=target?"Drag to aim or press Tab to face a foe":"Watch for reinforcements";
  else if(links.length&&m===boss)tip="Tab · Face the wolf to break the ward";
  else if(!auto)tip="Click to swing   ·   1 to turn auto-swing on";
  else if(!p.cd.sweep&&p.mana>=bladeMoves.sweep.cost&&g.blade.sweepTargets(g.yaw).length>1)
    tip="2 · Sweep the group";
  else if(!near)tip=g.blade.pick(bladeMoves.thrust,g.yaw)&&p.mana>=bladeMoves.thrust.cost&&!p.cd.thrust?
    "3 · Thrust can reach from here":"W · Bring the enemy into the blue arc";
  else if(!p.cd.thrust&&p.mana>=bladeMoves.thrust.cost)tip="3 · Aim a thrust straight ahead";
  else if(!p.cd.brace&&p.mana>=wallCost)tip="Q · Shield wall for "+wallTime+" seconds";
  else tip="Keep the enemy inside the arc";
  text("flow",flow);text("hint",g.time<noticeUntil?notice:tip);
  labels(links);
}
function input(){
  return {fwd:keys.has("KeyW"),back:keys.has("KeyS"),strafeL:keys.has("KeyA"),strafeR:keys.has("KeyD")};
}
function activate(id){
  if(id==="roll"){
    const move=input(),p=g.player;
    const forward=Number(move.fwd)-Number(move.back),side=Number(move.strafeL)-Number(move.strafeR);
    const yaw=g.yaw;
    if(p.rollT<0)p.moveDir.set(Math.sin(yaw)*forward+Math.cos(yaw)*side,0,Math.cos(yaw)*forward-Math.sin(yaw)*side);
  }
  g.action(id);
}
window.addEventListener("keydown",event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const code=event.code;
  if(running()&&["Tab","ArrowLeft","ArrowRight"].includes(code))event.preventDefault();
  if(event.repeat||phase==="settling")return;
  if(code==="KeyM")return $("sound").click();
  if(code==="KeyR")return retry();
  if(code==="Escape"){
    event.preventDefault();
    if(running())show("paused");
    else if(phase==="paused")start();
    else if(panel.open)choose();
    return;
  }
  if(!running()){
    if(code==="Enter"&&!panel.open&&!document.activeElement?.matches("button:focus-visible")){event.preventDefault();start();}
    return;
  }
  keys.add(code);
  const id={Digit1:"attack",Digit2:"sweep",Digit3:"thrust",KeyQ:"brace",ShiftLeft:"roll",ShiftRight:"roll",Tab:"focus"}[code];
  if(id)activate(id);
});
window.addEventListener("keyup",event=>keys.delete(event.code));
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
  drag.moved=true;
  g.yaw=Si(g.yaw-(e.clientX-drag.x)*.006);
  g.pitch=Tt(g.pitch+(e.clientY-drag.y)*.005,.08,1.04);
  drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onpointercancel=()=>{drag=null;};
canvas.onpointerup=e=>{
  if(drag&&!drag.moved){
    if(e.button===0)g.action("cut");
    else if(e.button===2)g.focus(g.pickMob(e.clientX,e.clientY));
  }
  drag=null;
};
canvas.onwheel=e=>{g.distance=Tt(g.distance+Math.sign(e.deltaY)*.6,3.8,11);};
function render(now){
  const real=Math.min(.09,(now-last)/1000);last=now;
  let dt=real;
  if(phase==="setup"){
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
choose(0,false);
$("boot").hidden=true;requestAnimationFrame(render);
})();
