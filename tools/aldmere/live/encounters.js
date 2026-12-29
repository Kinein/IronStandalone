function westernActors(g,progress){
  const people=new Map(),foes=new Map(),w=g.westlands;
  function person(key,speaker,at,dt,scale,facing){
    const who=speaker.replace('Mayor ','');
    const [role,color,size=1]=expeditionCast[who]||expeditionCast.Farmer;
    let actor=people.get(key);
    if(!actor){
      const look=heroLook({role,color:color==='Gold'?'Blond':color,hair:role==='wizard'?'knot':'crop',face:role==='soldier'?'square':'oval'});
      const rig=x0(look,y0()),pose=new ja(rig,gn);
      actor={rig,pose,root:rig.root};people.set(key,actor);
      actor.root.scale.setScalar(scale??size);
      actor.root.name=who;
    }
    const {root,pose}=actor;
    if(!root.parent)g.scene.add(root);
    root.position.copy(at);
    const p=g.player.pos;
    const angle=facing??Math.atan2(p.x-at.x,p.z-at.z);
    root.rotation.y+=Cl(angle-root.rotation.y)*(actor.active?Math.min(1,dt*4):1);
    pose.update(dt,{speed:0,grounded:true,lookYaw:0});
    actor.active=true;
  }
  function spawn(task){
    const {id,species:type,position:at,name,boss,strong,spider,small,spare}=task;
    const point={key:'expedition/'+id,x:at.x,z:at.z,gearRoll:.1,
      grp:{zone:g.gen.survey.zone(at.x,at.z)?.id,story:true}};
    const level=Math.min(g.player.level,task.q<8?6:task.q<13?10:task.q<17?14:20);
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
        if(f.family&&!speakers.has('Anwen'))person('Anwen','Anwen',local(-2.37,2.1),dt,1,1.42);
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
    let foot=1;
    for(const actor of people.values()){
      if(!actor.active){actor.root.removeFromParent();continue;}
      const at=actor.root.position;
      if(!room&&foot<w.feet.length&&at.distanceToSquared(p)<26**2)w.feet[foot++].set(at.x,at.z,.94);
    }
    while(foot<w.feet.length)w.feet[foot++].z=0;
  }
  return {update,foes,people,remove};
}
