// The two people at the pens use the same interaction and rig as other
// peaceful residents. Let the herdsman pause at the lambs, check the barn
// gate, then stop to answer directions. The picker stays by the broken rail.
function hollowWorker(g,p,material){
  const rig=p.rig,root=rig.root,herd=p.worker==='herdsman';
  const coat=hollowAnimal.fit(p.worker,material);
  for(const child of rig.meshes)child.visible=false;
  root.add(coat.mesh);
  root.name=p.worker;
  p.speaker={root,get active(){return !!root.parent;}};
  let clock=0,first=true;
  return dt=>{
    const q=p.position,h=g.player.pos;
    const talking=g.time-(p.spoke??-10);
    const wait=talking<4.63&&q.distanceTo(h)<7;
    const previous=q.z;
    if(!wait)clock+=dt;
    let face=-.896;
    if(herd){
      // Full stops at the two ends, with the longer pause by the pen.
      const t=(clock+5.61)%32;
      q.z=p.z+p.pace*(2*(qe(1.31,13.18,t)-qe(19.57,30.12,t))-1);
      face=t<1.31||t>30.12?-1.914:t<13.18?0:t<19.57?-1.023:-Math.PI;
    }
    q.y=g.gen.ground(q.x,q.z);
    root.position.copy(q);
    const speed=first||!dt?0:Math.abs(q.z-previous)/dt,d=q.distanceTo(h);
    const near=wait?1:qe(5.36,2.752,d)*qe(1.04,.187,speed);
    const look=Math.atan2(h.x-q.x,h.z-q.z);
    const gaze=face+Cl(look-face)*near;
    root.rotation.y+=Cl(gaze-root.rotation.y)*(first?1:1-Math.exp(-dt*4.171));
    const turn=Cl(gaze-root.rotation.y);
    const glance=.293*Math.sin(clock*.837)*(1-near)*qe(.85,.2,speed);
    p.pose.update(dt,{speed,grounded:true,lookYaw:Math.max(-.635,Math.min(.635,turn+glance))});
    const arm=qe(0,.673,talking)*qe(3.363,1.853,talking);
    const nod=arm*Math.sin(talking*5.34);
    for(const [name,x,z] of [['head',.093*nod,0],['upperArmR',-.478*arm,-.25*arm],
        ['foreArmR',-(herd?.554:.934)*arm+.065*nod,-.122*arm]]){
      const r=rig.bones[rig.B[name]].rotation;
      r.x+=x;r.z+=z;
    }
    first=false;
    coat.dress(rig,d,g.time);
  };
}

function westernActors(g,progress){
  const people=new Map(),foes=new Map(),w=g.westlands;
  const pasture=greenhollowPasture(g,w);
  let nearby=null;
  const crew={Captain:'pathfinder',Provisioner:'cook',Anwen:'anwen',Translator:'scribe'};
  // The head follows first. At a distance leave the crew facing their
  // work. A glance and a single gesture belong to the spoken line.
  function greeting(actor,who,p,dt,facing){
    const {rig,root,age}=actor,at=root.position;
    const sun=who==='Captain',cook=who==='Provisioner',mayor=who==='Anwen';
    const signal=g.expedition?.signal;
    const t=signal?.teller===actor?g.time-signal.start:100;
    const bump=(a,b,c)=>t<a||t>=c?0:t<b?qe(a,b,t):qe(c,b,t);
    const voice=bump(0,.29,5.715),hand=bump(.376,.937,2.658),point=bump(1.62,2.35,4.489);
    const distance=p.distanceTo(at);
    const near=qe(cook?10:12,4.282,distance);
    const rest=facing??(sun?-.173:cook?.837:mayor?1.42:.871);
    const toward=Math.atan2(p.x-at.x,p.z-at.z);
    const glance=.31*Math.sin(age*.747+.674)*Math.max(0,Math.sin(age*1.234-.15));
    const aim=rest+Cl(toward-rest)*Math.max(near,voice)+(1-near)*glance;
    const delta=Cl(aim-root.rotation.y);
    root.rotation.y+=actor.here?delta*(1-Math.exp(-dt*3.437)):delta;
    const turn=Math.min(.641,Math.max(-.641,Cl(aim-root.rotation.y)));
    // Animation has written a fresh pose this tick. Keep every gesture
    // additive and in local joint space to avoid cumulative rotations.
    const tip=(name,x=0,y=0,z=0)=>{
      const r=rig.bones[rig.B[name]].rotation;
      r.set(r.x+x,r.y+y,r.z+z,r.order);
    };
    const nod=bump(.08,.38,.873)-.52*bump(1.571,2.204,3.012)+.67*bump(3.783,4.236,4.836);
    const head=turn+glance*(1-near)+.044*Math.sin(age*.862);
    tip('head',.153*nod+near*(cook?.119:mayor?-.102:.019)+(1-near)*(sun?.04:.129),
      head+(cook?.076*Math.sin(t*5)*hand:0),.059*Math.sin(age*.93)+(mayor?.071*voice:0));
    tip('chest',.046*nod,.166*turn-(sun?.179*point:.084*hand),.032*Math.sin(age*.755));
    tip('upperArmR',-.1-.386*hand,-.053*voice,-.057-(sun?.078:.172)*hand);
    tip('foreArmR',-.136-(cook?.864:.586)*hand,-.079*hand,.093*hand);
    tip('handR',.193*hand,.275*hand,.125*hand);
    tip('upperArmL',-.113-(sun?.623:.251)*point,-.03*point,.052+.101*point);
    tip('foreArmL',-.157-.688*point-.184*voice,.157*point,-.109*voice);
    tip('handL',.13*point,.403*point,.17*point);
    actor.here=true;
  }
  function person(key,speaker,at,dt,scale,facing){
    const who=speaker.replace('Mayor ','');
    const [role,color,size=1]=expeditionCast[who]||expeditionCast.Farmer;
    let actor=people.get(key);
    if(!actor){
      const look=heroLook({role,color:color==='Gold'?'Blond':color,hair:role==='wizard'?'knot':'crop',face:role==='soldier'?'square':'oval'});
      const material=y0(),rig=x0(look,material),pose=new ja(rig,gn);
      actor={rig,pose,root:rig.root,age:0};people.set(key,actor);
      if(crew[who]){
        actor.skin=hollowAnimal.fit(crew[who],material);
        for(const child of rig.meshes)child.visible=false;
        actor.root.add(actor.skin.mesh);
      }
      actor.root.scale.setScalar(scale??size);
      actor.root.name=who;
    }
    const {root,pose}=actor;
    if(!root.parent)g.scene.add(root);
    root.position.copy(at);
    const p=g.player.pos;
    const angle=facing??Math.atan2(p.x-at.x,p.z-at.z);
    pose.update(dt,{speed:0,grounded:true,lookYaw:0});
    if(actor.skin){
      actor.age+=dt;
      greeting(actor,who,p,dt,facing);
      actor.skin.dress(actor.rig,p.distanceTo(at),actor.age);
    }else root.rotation.y=angle;
    actor.active=true;
  }
  function spawn(task){
    const {id,species:type,position:at,name,boss,strong,spider,small,spare}=task;
    const point={key:'expedition/'+id,x:at.x,z:at.z,gearRoll:.1,
      grp:{zone:g.gen.survey.zone(at.x,at.z)?.id,story:true}};
    const level=Math.min(g.player.level,task.q<8?6:task.q<13?10:task.q<17?14:20);
    if(spare&&id==='safe')point.villager=heroLook({role:'soldier',color:'Chestnut',hair:'crop',face:'square'});
    const mob=new ar(g,type,level,point,at.x,at.z);
    mob.expedition=task;
    mob.name=name??task.label;
    mob.T={...mob.T,social:false,stationary:true,flee:0,aggro:spare?10:boss?7:strong?6:small?3:4};
    mob.aggroRange=()=>mob.T.aggro;
    mob.aggressive=type!=='boar';
    // Camps and occupied houses are close together. Allow a pull without
    // aggroing the entire yard. Keep fights manageable with starter gear.
    const multiplier=spare?2:boss?1.72:strong?.9:small?.25:task.q<5?.48:.73;
    mob.hp=mob.maxHp=Math.max(9,Math.round(mob.maxHp*multiplier));
    mob.dmg=Math.max(1,mob.dmg*(boss?.79:spare?.27:small?.32:strong?.57:.54));
    if(task.weapon&&Mi[task.weapon]){
      mob.equip(task.weapon,null);mob.gear.setDrawn(true);
      mob.st.guard=mob.prof.guard;mob.st.carry=mob.prof.carry;
    }
    if(spider)spiderBody(mob,boss,small);
    else if(boss||strong)mob.root.scale.multiplyScalar(boss?1.27:1.07);
    mob.pos.copy(at);mob.home.copy(at);mob.yaw=Math.atan2(g.player.pos.x-at.x,g.player.pos.z-at.z);
    assignHollowWalk(mob,hollowRanges.story.get(id));
    mob.syncRoot();point.mob=mob;foes.set(id,mob);g.addMob(mob);
    return mob;
  }
  function remove(m){
    if(m===g.ui.loot.corpse)g.ui.loot.close(false);
    if(g.mobs.includes(m))g.removeMob(m);
    foes.delete(m.expedition.id);
  }
  function update(tasks,dt){
    const p=g.player.pos,active=new Set(),live=!g.atHome&&!g.player.dead,room=w.interior?.id;
    let foot=1;
    function contact(at,k){
      if(foot>=w.feet.length)return;
      const d=at.distanceToSquared(p);
      if(d<26**2)w.feet[foot++].set(at.x,at.z,k*Math.min(1,(26**2-d)/275));
    }
    nearby=null;
    for(const a of people.values())a.active=false;
    const speakers=new Set();
    if(live)for(const task of tasks){
      const {id,position:at,speaker,species}=task;
      if(task.room!==room||!at||at.distanceToSquared(p)>92**2)continue;
      if(species){
        active.add(id);
        if(foes.get(id)?.dead)remove(foes.get(id));
        const mob=foes.get(id)??spawn(task);
        task.mob=mob;
        if(!mob.dead){
          mob.expedition=task;
          mob.animateHunter?.(dt);
        }
      }else if(speaker&&!speakers.has(speaker)){
        speakers.add(speaker);
        person(speaker,speaker,task.actor??at,dt);
        if(crew[speaker]&&p.distanceTo(at)<=task.range&&(!nearby||p.distanceTo(nearby.root.position)>p.distanceTo(at)))nearby=people.get(speaker);
      }
    }
    for(const [id,mob] of foes){
      if(!g.mobs.includes(mob)){foes.delete(id);continue;}
      if(mob.dead&&live&&mob.expedition.room===room&&mob.pos.distanceToSquared(p)<110**2)continue;
      if(!active.has(id))remove(mob);
    }
    const f=progress.done;
    if(live&&!room){
      // A one-off watch drill, without a second bell or an invasion timer.
      const town=w.west.sites.get('greenhollow');
      if(Math.hypot(p.x-town.x,p.z-town.z)<83){
        const local=(u,v)=>new A(town.x+u,g.gen.ground(town.x+u,town.z+v),town.z+v);
        if(f.family&&!speakers.has('Anwen'))person('Anwen','Anwen',local(...villageSockets.mayor),dt,1,1.42);
        if(f.family&&!speakers.has('Translator'))person('Translator','Translator',local(...villageSockets.table),dt);
        if(f.alarm1&&!f.alarm2){
          for(const [i,[u,v]] of [[-15,-7],[-16,-3.9],[13,13.2],[15.4,11.8]].entries())
            person('ward'+i,i%2?'Farmer':'Sawyer',local(u,v),dt,1,i<2?-1.98:.88);
        }
      }
      const camp=w.west.sites.get('wagon');
      if(Math.hypot(p.x-camp.x,p.z-camp.z)<63){
        for(const [name,u,v] of [['Captain',2.19,2.55],['Provisioner',-3.68,2.73]]){
          const x=camp.x+u,z=camp.z+v;
          if(!speakers.has(name))person(name,name,new A(x,g.gen.ground(x,z),z),dt);
        }
      }
    }
    if(live&&room==='roots'&&!f.voices){
      for(const dx of [-2.27,2.27]){
        const {x,z}=w.interior.origin;
        person('sleep'+dx,'Sleeper',new A(x+dx,g.gen.ground(x+dx,z+.15),z+.15),dt);
      }
    }
    for(const actor of people.values()){
      if(!actor.active){actor.here=false;actor.root.removeFromParent();continue;}
      const at=actor.root.position;
      if(!room)contact(at,.94);
    }
    if(live&&!room&&g.gen.survey.zone(p.x,p.z)?.id==='greenhollow'){
      // Use the same shoulder view and ground contact as the quest cast.
      for(const hand of g.interactables??[]){
        if(!hand.speaker?.active||!hand.worker)continue;
        const d=p.distanceTo(hand.position);
        if(d<=hand.range&&(!nearby||d<p.distanceTo(nearby.root.position)))nearby=hand.speaker;
        contact(hand.position,.94);
      }
      for(const m of g.mobs){
        if(!m.root.visible||m.expedition?.room||m.dead&&m.deadT>4)continue;
        contact(m.pos,m.dead?.51:.89);
      }
    }
    pasture(dt,live&&!room,contact);
    while(foot<w.feet.length)w.feet[foot++].z=0;
  }
  return {update,foes,people,remove,get nearby(){return nearby;}};
}
