// Version two families have already played on the 38-region island. Keep
// permanent kills, inventory, mail, quest flags and personal exploration.
// Coordinates in a hand-built scene move in the same frame as the scenery.
function migrateContinent(){
  if(family.worldVersion===3)return;
  if(family.worldVersion!==2){
    if(family.worldVersion>3)throw Error("This family belongs to a newer version of Aldmere.");
    migrateIsland();
    family.worldVersion=3;
    return;
  }
  if(familyRaw&&family.hands.length){
    const backup=familyKey+".before-continent";
    if(!localStorage.getItem(backup))localStorage.setItem(backup,familyRaw);
  }
  const gen=new Oo(),old=Qe.legacy,prior=new (createTerrain(old,a0).Oo)();
  const frames=[Qe.chart.wings,...Qe.vistas.filter(p=>p.box)];
  const labels=new Map(old.zones.map(z=>{
    const id=z.id==='stonegrave'?'frostpeak':z.id;
    return [z.id,Qe.zones.find(q=>q.id===id)];
  }));
  function move(x,z){
    for(const frame of frames){
      const u=x-frame.seedX,v=z-frame.seedZ,[l,t,r,b]=frame.box;
      if(u<l||u>r||v<t||v>b||frame.id==='wings'&&v>-125)continue;
      return {x:x+frame.dx,z:z+frame.dz,dy:frame.dy,walk:true};
    }
    const zone=old.zones[prior.zoneAt(x,z)];
    let distance=Infinity,anchor=null;
    for(const [index,s] of old.landmarks.entries()){
      const d=(s.x-x)**2+(s.z-z)**2;
      if(d<distance&&s.zone===zone.id){distance=d;anchor=index;}
    }
    const here=anchor==null?null:old.landmarks[anchor],there=anchor==null?null:Qe.landmarks[anchor];
    const target=there?Qe.zones.find(q=>q.id===there.zone):labels.get(zone.id);
    const u=here?there.x+x-here.x:target.site[0]+x-zone.site[0];
    const v=here?there.z+z-here.z:target.site[1]+z-zone.site[1];
    if(gen.survey.zone(u,v)?.id===target.id)return {x:u,z:v};
    return {x:there?.x??target.site[0],z:there?.z??target.site[1]};
  }
  function locate(state,profile){
    if(!Number.isFinite(state.x)||!Number.isFinite(state.z))return;
    const {x,z}=state;
    const was=old.starts[profile.backstory]??old.start;
    const fresh=Math.hypot(was.x-x,was.z-z)<3;
    let to=fresh?startFor(profile):move(x,z);
    if(!fresh&&!to.walk){
      const safe=(a,b)=>gen.survey.tile(a,b)&&gen.ground(a,b)>gen.waterAt(a,b)+.6&&gen.slope<.59;
      if(!safe(to.x,to.z)){
        let safeSpot;
        for(let r=3;r<=204&&!safeSpot;r+=6)for(let j=0;j<20;j++){
          const a=to.x+r*Math.cos(j*2.4),b=to.z+r*Math.sin(j*2.4);
          if(safe(a,b)){safeSpot={x:a,z:b};break;}
        }
        to=safeSpot??startFor(profile);
      }
    }
    const dy=to.dy??gen.ground(to.x,to.z)-prior.ground(x,z);
    state.x=to.x;state.z=to.z;
    if(fresh)state.yaw=to.yaw;
    if(Number.isFinite(state.y)&&(state.glide||state.fall||to.walk)){
      state.y+=dy;
      for(const f of [state.glide,state.fall])if(Number.isFinite(f?.peak))f.peak+=dy;
    }else delete state.y;
  }
  const marker=new Map();
  for(const p of [...old.landmarks,...old.features]){
    const next=majorSites.find(s=>s.name===p.name);
    if(next)marker.set(p.type+"/"+p.x+","+p.z,next);
  }
  // Use one mapping across every family member, the gathering timer and
  // the discovery history, even if the Hand visits are in different orders.
  const trailMap=new Map(),claimed=new Set();
  function moveTrail(key){
    if(trailMap.has(key))return trailMap.get(key);
    const [u,v]=key.slice(6).split(',').map(Number);
    if(!Number.isFinite(u)||!Number.isFinite(v))return;
    const point=move(u,v);
    const district=gen.survey.zone(point.x,point.z)?.id;
    const nearby=trailsNear(point.x,point.z).filter(p=>!claimed.has(p.key)&&p.zone===district);
    const sites=nearby.length?nearby:discoverySites.filter(p=>p.minor&&!claimed.has(p.key)&&p.zone===district);
    const site=nearestMapSite(point,sites);
    if(site){trailMap.set(key,site);claimed.add(site.key);}
    return site;
  }
  const shared=readTrail(null,family.known);
  for(const {profile,state} of family.hands){
    const visits=new Set(),marks={};
    for(const key of [...readTrail(state,state.explored),...shared]){
      const {x,z}=move(...trailPoint(key));
      visits.add(trailKey(x,z));
    }
    for(const key of Object.keys(state.boxes??{})){
      const post=mailboxSites.find(site=>site.key===key);
      if(!post)continue;
      state.boxes[key]={x:post.x,z:post.z};
      visits.add(trailKey(post.x,post.z));
    }
    for(const [key,value] of Object.entries(state.discoveries??{})){
      let point=marker.get(key);
      if(!point&&key.startsWith('trail/'))point=moveTrail(key);
      marks[point?.key??key]=value;
      if(point)visits.add(trailKey(point.x,point.z));
    }
    locate(state,profile);
    if(Number.isFinite(state.x))visits.add(trailKey(state.x,state.z));
    state.trail=[...visits];state.discoveries=marks;delete state.explored;
  }
  const coord=p=>p.x+","+p.z;
  const posts=new Map(old.landmarks.map((p,i)=>[coord(p),coord(Qe.landmarks[i])]));
  const timers={};
  for(const [key,time] of Object.entries(family.nodes??{})){
    const slash=key.lastIndexOf("/"),post=posts.get(key.slice(0,slash));
    const trail=key.startsWith("trail/")&&moveTrail(key);
    timers[post?post+key.slice(slash):trail?.key??key]=time;
  }
  family.nodes=timers;
  // Authored packs retain their original slot. For solitary residents pick
  // a distinct new slot in their district, preferring the original species.
  // Reserve each slot once across all three tables, including released souls.
  const starter={
    "-4855,-4634":"boar/0","-4839,-4636":"boar/1","4896,-4736":"ram/0",
    "4926,-4730":"ram/1","-59,5958":"crab/0","-74,5983":"crab/1"
  };
  const names=["souls","champions","robbed"];
  const roots=new Map(Qe.spawnGroups.filter(p=>p.keyBase).map(p=>[p.keyBase,coord(p)]));
  const targets=new Map(),used=new Set();
  let field=null;
  for(const key of new Set(names.flatMap(name=>Object.keys(family[name])))){
    const slash=key.lastIndexOf("/"),root=key.slice(0,slash);
    let next=roots.get(root);
    const at=/^(wild|trail)\/(-?\d+),(-?\d+)$/.exec(root);
    if(starter[root]||at){
      field??=fieldPacks(gen).filter(p=>p.key||p.arrival);
      if(starter[root]){
        const pack=field.find(p=>p.arrival===starter[root]);
        if(pack)next=coord(pack);
      }else{
        const soul=family.souls[key],u=+at[2],v=+at[3],pos=move(u,v);
        const label=soul?.zone??old.zones[prior.zoneAt(u,v)].id;
        const zone=label==="frostpeak"?"stonegrave":labels.get(label)?.id;
        let best=Infinity;
        for(const p of field){
          if(!p.key||p.zone!==zone||used.has(p.key))continue;
          const d=(p.x-pos.x)**2+(p.z-pos.z)**2+
            (soul?.type&&!p.pool.includes(soul.type)?400**2:0)+(p.key.startsWith(at[1]+"/")?0:45**2);
          if(d<best){best=d;next=p.key;}
        }
        // A retired enemy still counts for credit. Never give its soul to
        // a different Hand by overwriting an existing kill.
        if(!next)next="retired/"+root;
        used.add(next);
      }
    }
    targets.set(key,next?next+key.slice(slash):key);
  }
  for(const name of names){
    family[name]=Object.fromEntries(Object.entries(family[name]).map(([key,v])=>[targets.get(key),v]));
  }
  family.known={};
  family.worldVersion=3;
}
