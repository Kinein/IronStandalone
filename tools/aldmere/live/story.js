function westernCampaign(g){
  const w=g.westlands,gen=g.gen,{west,fields}=w;
  const progress=family.expedition??={done:{},harvest:{},pouch:{}};
  const f=progress.done;
  let tasks=[],actions=[],objectives=[],guide=null,interior=null,revision=0;
  let stitchStarted=null,stagger=null,signal=null;
  const actors=westernActors(g,progress),portals={
    hollowbank:[1.21,4.87],sluice:[.31,4.98],webs:[.21,4.15],roots:[-2.08,2.48]
  };
  const names={hollowbank:'Dry Mouth',sluice:'Spring Mouth',webs:'the spider den',roots:'the Root Room'};
  const index={town:'greenhollow',dyers:'silk',silk:'birch',lodge:'whisperwood'};
  const origin=site=>{
    if(site==='mill')return millApproach;
    if(site==='brook')return cedarBasin;
    if(site==='post')return {x:cedarBasin.x+4.61,z:cedarBasin.z-73.17};
    return west.sites.get(index[site]||site);
  };
  function placement(site){
    if(site==='wings'){
      const [x,z]=summitRoad[14];
      return {x:wingApproach.x+x,z:wingApproach.z+z,yaw:Math.PI-.063,pitch:-.177};
    }
    if(Qe.starts[site])return Qe.starts[site];
    const p=west.spawn(index[site]||site);
    if(p)return {...p,yaw:Cl(p.yaw+Math.PI)};
    const a=origin(site);
    return a&&{x:a.x,z:a.z,yaw:Math.PI,pitch:.12};
  }
  function position(site,u,v,stand=false){
    const room=expeditionDoors[site]?site:undefined;
    const base=origin(expeditionDoors[site]||site);
    let x=base.x+u,z=base.z+v;
    const valid=(a,b)=>room?w.interior?.id===room&&w.interior.valid(a,b):!w.bodies.blocked(a,b);
    if(stand&&!valid(x,z)&&(!room||w.interior?.id===room)){
      search:for(let r=.22;r<=3.81;r+=.22)for(let j=0;j<20;j++){
        const a=x+r*Math.sin(j*2.4),b=z+r*Math.cos(j*2.4);
        if(valid(a,b)){x=a;z=b;break search;}
      }
    }
    return new A(x,gen.ground(x,z),z);
  }
  const ends=westernEnds.concat(westernStory.errands.map(a=>a.id+(a.steps.length-1)));
  function title(q){
    return westernStory.main[q]?.title??westernStory.errands[q-westernStory.main.length]?.name;
  }
  function save(){
    g.heroSave.write(g.player);
  }
  function notify(label,body,seconds=8,q){
    if(!body)return;
    signal={label,body,until:g.time+seconds};
    // The full line stays in the journal. Keep the centre of the screen
    // and the combat log clear of duplicate quest dialogue.
    if(q!=null)(progress.notes??={})[q]={label,body};
  }
  function projected(site,x,z){
    const o=origin(site);return [x-o.x,z-o.z];
  }
  function advance(task){
    const {id,q,say,speaker}=task;
    if(f[id])return;
    if(id==='retry')delete f.failed;
    else f[id]=true;
    if(id==='rendezvous'||id==='sheet')stitchStarted=g.time;
    if(id==='drain'&&!w.underground.drained)w.underground.drain();
    if(id==='bow'&&task.mob)progress.drop=projected('raiders',task.mob.pos.x,task.mob.pos.z);
    if(id==='letter')delete progress.drop;
    if(task.q!=null){
      const completed=id===ends[q];
      const who=speaker? speaker==='Anwen'?'Mayor Anwen':speaker :title(q);
      const note=id==='safe'?westernStory.rescue.saved[0]:id==='widow'?westernStory.main[15].clue:
        id==='hag'?'The last thread falls. Go back to Tom in Brackenford.':id==='chief'?'The chief’s key fits the doors below the cider press.':
        id==='bow'?'A folded letter has fallen from the captain’s coat. Pick it up.':say;
      notify(who,note,8,q);
      const actor=speaker&&actors.people.get(speaker);
      if(actor?.skin&&signal&&note){signal.teller=actor;signal.start=g.time;}
      if(completed){
        const p=g.player,portion=task.errand?.16:task.side?.34:q===0?.12:.49;
        const xp=Math.max(15,Math.round(pl(Math.min(15,p.level))*portion));
        p.coins+=Math.max(3,Math.floor(xp/14));p.gainXp(xp,'Quest');
        g.chat(title(q)+' complete · '+xp+' experience.','xp');
        g.activity?.add('Completed quest',p,speaker??title(q),{quest:title(q),experience:xp});
      }
      if(completed&&progress.track===q)delete progress.track;
    }
    rebuild();save();
  }
  function windowTime(){
    if(stitchStarted===null)stitchStarted=g.time;
    const elapsed=g.time-stitchStarted;
    if(!f.sheet)return elapsed>=3?0:Math.ceil(3-elapsed);
    return elapsed%4<2.32?0:1;
  }
  function interact(task){
    if(!task.available()||g.player.dead)return;
    if(task.enter)return enter(task.enter);
    if(task.exit)return exit(task.exit);
    if(task.field)return harvest(task.field);
    if(task.id==='sheet'&&windowTime())return notify('Runa','Wait for the third stitch.',2);
    if(task.id==='cut'&&windowTime())return notify('Runa','Wait until Will calls again.',2);
    if(task.id==='drill'){
      w.underground.drain();rebuild();return;
    }
    wakeAction(g.player);
    advance(task);
  }
  function enter(room){
    const p=g.player;
    if(!expeditionDoors[room]||g.atHome||p.dead||interior)return;
    if(p.inCombat&&!g.godMode)return g.error('Leave combat before entering.');
    const site=expeditionDoors[room],a=origin(site),outside=placement(site);
    p.dismount(false);p.interruptCast();p.autorun=false;g.setTarget(null);
    signal=null;
    const space=w.open(room,{x:a.x,z:a.z,yaw:outside.yaw,exit:outside});
    if(room==='sluice'&&w.underground.drained!==!!f.drain)w.underground.drain();
    interior=room;
    rebuild();update(0);g.familyWorld.refresh();save();
    g.ui.zone(names[room],space.area.label(...space.area.start));
  }
  function exit(destination){
    if(!interior||g.player.dead)return;
    if(g.player.inCombat&&!g.godMode)return g.error('Leave combat before heading outside.');
    const site=expeditionDoors[interior],upper=destination==='moths'&&f.widow;
    w.close();interior=null;g.setTarget(null);rebuild();
    if(upper)travel('moths');else{
      const a=placement(site);
      g.player.placeAt(a.x,a.z,Cl(a.yaw+Math.PI));
      g.camRig.yaw=g.player.yaw;g.camRig.pivY=null;
      g.familyWorld.refresh();
    }
    save();
  }
  function travel(site){
    const target=expeditionDoors[site]||site;
    if(g.atHome||g.player.dead||g.memorials?.spirit)return;
    if(g.player.inCombat&&!g.godMode)return g.error('Leave combat before field travel.');
    signal=null;
    if(g.ui.mapOpen)g.ui.toggleMap(false);
    if(g.handContext)closeHandPanel(g);
    const v=Qe.vistas.find(p=>p.id===target);
    if(v)return g.visitWalk(v);
    const p=placement(target);
    if(!p)return;
    g.endWalkPreview();releaseFieldLook(g);g.player.autorun=false;
    g.teleport(p.x,p.z,{});
    g.player.yaw=p.yaw;
    Object.assign(g.camRig,{yaw:p.yaw,pitch:p.pitch??.16,dist:target==='wagon'?7.26:5.68,distT:target==='wagon'?7.26:5.68,pivY:null,colD:null});
    g.camera.fov=50;g.camera.updateProjectionMatrix();g.camRig.update(0,{});
    g.atmo.init=false;g.updateAtmosphere(1);
    w.show(g.player.pos,true);g.canvas.focus();
  }
  function harvest(site){
    if(!site||progress.harvest[site.id])return;
    const {node}=site,p=g.player;
    if(fields.offer(p.pos.x,p.pos.z,w.bodies.blocked,p.pos.y)!==site)
      return g.error('Move beside the find with a clear reach.');
    const copy=new Inventory(p.role);copy.slots=p.inventory.slots.map(slot=>slot&&{...slot});
    const silver=node.rewards?.find(([name])=>name==='Silver')?.[1]??0;
    for(const [name,n] of node.rewards??[]){
      if(name==='Silver')continue;
      const item={'Copper ore':'iron_ore','Iron ore':'iron_ore','Alder timber':'timber',
        'Bramble berries':'berries','Fresh river fish':'fresh_fish',
        'Linen splint':'linen_wrap','Hearth roast':'hearth_roast'}[name]??'wayleaf';
      if(copy.add(item,n)!==n)return g.error('Make room in your bag first.');
    }
    const result=fields.take(site);
    if(!result)return;
    p.inventory.slots=copy.slots;p.coins+=silver;
    for(const [name,n] of node.rewards??[])progress.pouch[name]=(progress.pouch[name]??0)+n;
    progress.harvest[site.id]=true;
    p.gainXp(10+p.level,'Discovery');
    g.ui.inventory.render();notify(site.label,result);
    w.bodies.refresh();w.show(p.pos,true);rebuild();save();
  }
  function bind(task){
    const stamp=revision;
    const room=expeditionDoors[task.site]?task.site:undefined;
    const [u,v]=task.drop&&progress.drop||[task.u,task.v];
    const pos=position(task.site,u,v,!!(task.speaker||task.species));
    const obj={...task,room,key:'expedition/'+task.id,position:pos,range:task.range??(task.speaker?3.4:2.81),
      available:()=>stamp===revision&&!g.atHome&&!g.player.dead&&room===w.interior?.id,
      interact:()=>interact(obj)};
    if(task.speaker)obj.actor=pos.clone();
    if(task.room!==undefined)obj.room=task.room;
    if(!task.species&&obj.room===w.interior?.id)actions.push(obj);
    if(obj.room===w.interior?.id)tasks.push(obj);
    return obj;
  }
  function lookout(){
    const kit=w.country.pasture,stamp=revision;
    const available=()=>stamp===revision&&!g.atHome&&!w.interior&&!g.player.dead&&
      Math.abs(g.player.pos.y-kit.scope.y)<.518&&g.player.grounded&&!g.player.mount;
    for(const [name,part] of [['glass',kit.scope],['chart',kit.desk]]){
      const telescope=name==='glass';
      // Measure reach from the near edge of the page, where the Hand
      // actually stands. It remains distinct from the eyepiece at their side.
      const [x,z]=telescope?[part.x,part.z]:gen.survey.brook.tower.loc(-.799,-1.23);
      const position=new A(x,part.y,z);
      actions.push({
        key:'expedition/'+name,position,range:2.38,available,
        label:telescope?'Look through the brass telescope':progress.survey?'Open the watch chart':'Copy the watch chart',
        interact(){
          if(!available()||position.distanceTo(g.player.pos)>2.43)return;
          if(g.player.inCombat)return g.error('Wait until the watch is quiet.');
          if(telescope){w.glass.open();return;}
          if(!progress.survey){
            progress.survey=true;
            g.chat('Southgate Watch · Copied the landmarks of Greenhollow to your map.','loot');
            save();rebuild();
          }
          g.ui.toggleMap(true);
        }
      });
    }
  }
  function rebuild(){
    revision++;tasks=[];actions=[];
    if(w.country.pasture.reflect(f)){
      w.bodies.refresh();
      if(g.player&&!w.interior)w.show(g.player.pos,true);
    }
    objectives=westernObjectives(progress).map(bind);
    if(!interior){
      lookout();
      for(const [enter,[u,v]] of Object.entries(portals)){
        const site=expeditionDoors[enter];
        bind({id:'enter-'+enter,site,u,v,label:'Enter '+names[enter],enter,range:3.47});
      }
    }else{
      const [u,v]=w.interior.area.start;
      bind({id:'leave',site:interior,u,v,label:'Return outside',exit:'outside',range:2.41});
      if(interior==='webs'&&f.widow)bind({id:'upper',site:'webs',u:21.89,v:-20.24,label:'Exit to Moth Glade',exit:'moths',range:3.9});
      if(interior==='sluice'&&!f.nell)bind({id:'drill',site:'sluice',u:6.73,v:1.25,label:w.underground.drained?'Raise the water':'Drain the sluice'});
    }
    if(!interior)for(const site of fields.sites.values()){
      const {id,node,spawns}=site;
      if(!node)continue;
      if(!progress.harvest[id]){
        const position=new A(node.x,site.height??gen.ground(node.x,node.z),node.z),stamp=revision;
        const action={field:site,key:'gather/'+id,position,label:node.prompt,range:node.kind==='tracks'?3.16:2.51,
          available:()=>stamp===revision&&!g.atHome&&!w.interior&&!progress.harvest[id]&&
            (site.type!=='till'||fields.offer(g.player.pos.x,g.player.pos.z,w.bodies.blocked,g.player.pos.y)===site),
          interact:()=>harvest(site)};
        actions.push(action);
      }else if(spawns)for(const [i,p] of spawns.entries()){
        const key='field/'+id+'/'+i;
        if(f[key])continue;
        const species=node.species,spider=species==='spider';
        tasks.push({id:key,name:spider?'Silkwood spider':ju[species].name,spider,
          species:spider?'crawler':species,position:new A(p.x,gen.ground(p.x,p.z),p.z)});
      }
    }
    guide?.changed();
  }
  function hurt(mob,damage,source){
    if(!mob.expedition?.spare)return damage;
    if(stagger?.mob===mob){
      if(source.periodic||stagger.until-g.time>4.5)return 0;
      return mob.hp;
    }
    const threshold=Math.max(1,Math.ceil(mob.maxHp*.3));
    if(mob.hp-damage>threshold||damage>=mob.hp)return damage;
    stagger={mob,until:g.time+5};
    mob.burn=0;mob.target=null;mob.state='recover';mob.aggressive=false;mob.anim.stopAction();
    g.setTarget(null);g.player.autoAttack=false;
    notify('Tom',westernStory.rescue.stagger[0],5);
    return mob.hp-threshold;
  }
  function kill(mob){
    if(!mob.expedition)return;
    if(mob.expedition.spare){
      f.failed=true;stagger=null;notify('Tom',westernStory.rescue.failed[0],8,mob.expedition.q);
      rebuild();save();return;
    }
    advance(mob.expedition);
  }
  function update(dt){
    if(interior!==w.interior?.id&&!(interior===null&&!w.interior)){
      interior=w.interior?.id??null;rebuild();
    }
    if(g.player.dead||g.atHome||stagger&&!g.mobs.includes(stagger.mob))stagger=null;
    if(stagger){
      const {mob,until}=stagger;
      mob.root.rotation.x=.39;mob.root.position.y=mob.pos.y-.31;
      if(g.time>=until){
        stagger=null;advance(mob.expedition);
      }
    }
    actors.update(tasks,dt);
    if(signal&&signal.until<g.time)signal=null;
  }
  function track(q){
    if(q==null)delete progress.track;else progress.track=q;
    guide?.changed();save();
  }
  function guiding(){
    const {x,z}=g.player.pos;
    const zone=gen.survey.zone(x,z)?.id;
    return !!w.interior||progress.track!=null||zone==='greenhollow'||zone==='silk'||zone==='whisperwood';
  }
  function next(){
    const same=objectives.filter(t=>t.q===progress.track);
    const local=objectives.filter(t=>t.site===interior);
    let possible=local.length?local:same.length?same:objectives.filter(t=>!t.side);
    if(!possible.length)possible=objectives;
    const pos=g.player.pos;
    const priority=t=>{
      let value=t.position.distanceToSquared(pos);
      if(!same.length&&!local.length&&t.q===0)value=0;
      if(!same.length&&t.q===5&&!f.heads)value+=2500000;
      return value;
    };
    let best;
    for(const t of possible)if(!best||priority(t)<priority(best))best=t;
    if(interior&&!local.length)return actions.find(a=>a.exit==='moths')??actions.find(a=>a.exit);
    if(best?.room&&!interior)return actions.find(t=>t.enter===best.room);
    return best;
  }
  for(const id of Object.keys(progress.harvest)){
    const site=fields.sites.get(id);
    if(site)fields.take(site);
  }
  w.bodies.refresh();
  rebuild();
  const api={progress,origin,placement,position,actors,title,ends,next,guiding,track,travel,kill,hurt,update,
    get tasks(){return tasks;},get objectives(){return objectives;},get actions(){return actions;},
    get stagger(){return stagger;},get signal(){return signal;},windowTime,
    directions(person,name,line){
      person.spoke=g.time;
      notify(name,line,7);
      signal.teller=person.speaker;
    },
    visible(){return actions.filter(a=>a.available()&&a.position.distanceToSquared(g.player.pos)<130**2);},
    render(){guide?.render();}};
  guide=expeditionGuide(g,api);
  return api;
}
