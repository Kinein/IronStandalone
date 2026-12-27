function townPlan(west,gen){
  // The composition remains editable by owner. Move a house with its
  // contents, shift the farm and cellar as yards, leave the central well.
  const town=west.sites.get('greenhollow');
  for(const p of town.items){
    if(west.owner(p)!==p)continue;
    const u=p.x-town.x,v=p.z-town.z;
    if(p.mesh.endsWith(' · Lane')){
      p.size=[p.size[0]*1.3,p.size[1],p.size[2]*1.27];continue;
    }
    const house=['Open house','Translator'].includes(p.mesh);
    if(Math.abs(u)>3||house)p.x+=Math.sign(u)*Math.min(3.35,Math.abs(u)*.37);
    if(v< -3)p.z-=Math.min(3.05,-v*.35);
    if(v>4||house&&v>0)p.z+=2.58;
    if(p.mesh==='Watch bell')p.z-=1.17;
    // The wagon track enters between the yard fence and the store.
    if(u< -10&&v< -4&&(p.mesh==='Oak'||p.mesh==='Flour sack'))p.z-=3.38;
  }
  // Grade the last metres up to the mill separately from the village pad.
  for(const site of west.sites.values()){
    if(site.id==='bridge0')continue;
    for(const p of site.items){
      if(west.owner(p)!==p||p.mesh.endsWith(' · Lane'))continue;
      p.y+=gen.height(p.x,p.z)-site.y;
      west.relocate(p,{...p});
    }
  }
}

function assemble(gen,meta){
  const map={...Qe.chart,roads:Qe.roads};
  const land={...gen.survey,
    ground:(x,z)=>gen.height(x,z),
    sea:(x,z)=>gen.waterAt(x,z),
    deck(x,z){
      const edges=gen.cellAt(x,z)?.br;
      if(!edges)return;
      for(const b of edges)if(b.surveyed){
        const dx=x-b.cx,dz=z-b.cz;
        if(Math.abs(dx*b.ux+dz*b.uz)<=b.len*.5&&Math.abs(dz*b.ux-dx*b.uz)<b.half)return b.h0;
      }
    }};
  const west=makeWest(map,land,map.anchors,[],meta);
  const route=westernPath(map,west),layout=westernLayout(route);
  // Two sockets sat over legacy landmarks. Keep their stable identities
  // and contents while moving the whole grouping alongside the new path.
  for(const p of layout){
    const shift={'oak-stump':[-3976,-3964,-3974,-3955],'vanished-patrol':[-5518,-3526,-5526,-3524]}[p.id];
    if(!shift)continue;
    const [x,z,u,v]=shift;
    Object.assign(p,{x,z,approach:{x:u,z:v},sight:{x:u,z:v+16},yaw:Math.atan2(u-x,v-z)*180/Math.PI});
  }
  route.tracks=map.paths;
  townPlan(west,gen);
  west.inWest=(x,z)=>gen.isWestern(x,z);
  west.stands=west.stands.filter(p=>gen.isWestern(p.x,p.z));
  const country=westernRoadside(map,land,west,route,hash);
  country.plants=country.plants.filter(p=>gen.isWestern(p.x,p.z)&&gen.height(p.x,p.z)>gen.waterAt(p.x,p.z));
  const clear=country.clearing;
  country.clearing=(x,z,r)=>gen.protectedPlot(x,z)?0:clear(x,z,r);
  const fields=westernFields(land,west,layout,country);
  const bodies=west.collider(west.placed.concat(country.plants),fields);
  gen.western=bodies;
  return {west,land,route,country,fields,bodies};
}
function install(g){
  const {gen}=g;
  const survey=assemble(gen,art.meta),{land,west,country,bodies,fields}=survey;
  const scenery=westernScenery(T,land,art,west,country,hash,fields);
  const box=makeBox(),underground=westernUnderground(T,west,scenery,box,hash);
  const {inside}=underground;
  const parent=new T.Group();
  g.scenery.add(parent);parent.add(scenery.outside);
  buildArrivals(g,parent,box);
  buildTrails(gen,land,country,parent);
  art.west.value=1;
  g.scene.add(inside);inside.visible=false;
  let interior=null,shown=false;
  function show(p,force=false){
    art.time.value=g.time;
    const {x,z}=p;
    const region=land.zone(x,z)?.id;
    const active=!interior&&x< -2440&&z< -925&&z> -5200;
    scenery.outside.visible=active;
    if(active){
      art.woods.value=region==='whisperwood'?1:0;
      scenery.show(p,0,force||!shown);
    }
    shown=active;
  }
  function blocked(x,z){
    return interior?!interior.valid(x,z):bodies.blocked(x,z);
  }
  function constrain(p,x,z){
    const target=p.pos;
    const dx=target.x-x,dz=target.z-z;
    if(!interior&&!gen.survey.zone(x,z))return;
    if(!interior&&Math.abs(dx)+Math.abs(dz)>12)return;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19));
    if(steps>80)return;
    let u=x,v=z;
    for(let i=0;i<steps;i++){
      const a=u+dx/steps,b=v+dz/steps;
      if(!blocked(a,b)){u=a;v=b;}
      else if(!blocked(a,v))u=a;
      else if(!blocked(u,b))v=b;
      else if(!interior&&blocked(u,v)){u=a;v=b;}
      else break;
    }
    target.x=u;target.z=v;
  }
  function cameraLimit(a,h,c,d,r){
    if(!interior&&!gen.isWestern(a.x,a.z))return r;
    for(let s=.38;s<=r;s+=.17){
      const x=a.x+h*s,z=a.z+d*s;
      if(interior){
        const {area,origin}=interior;
        if(c*s>3.1||!interior.valid(x,z)&&!area.cameraApron?.(x-origin.x,z-origin.z))return Math.max(.59,s-.22);
      }else if(bodies.blocked(x,z)&&a.y+c*s<gen.height(x,z)+4)return Math.max(.72,s-.28);
    }
    return r;
  }
  // Chambers live above their own entrance. The atlas and compass stay in
  // the correct zone. A save always reopens on the safe side of the door.
  function open(id,origin){
    const area=underground.open(id);
    const y=gen.height(origin.x,origin.z)+600;
    inside.position.set(origin.x,y,origin.z);
    const {x,z}=origin;
    interior=gen.interior={id,origin,area,
      contains:(u,v)=>Math.abs(x-u)<46&&Math.abs(z-v)<46,
      valid:(u,v)=>area.valid(u-x,v-z),
      floor:(u,v)=>y+area.height(u-x,v-z)};
    inside.visible=true;g.scenery.visible=false;
    heroElement('hud').classList.add('inCavern');
    const [u,v,yaw,pitch]=area.start;
    g.player.placeAt(x+u,z+v,Cl(Math.PI+yaw));
    Object.assign(g.camRig,{yaw:g.player.yaw,pitch,dist:3,distT:3,colD:null,pivY:null});
    return interior;
  }
  function close(){
    if(!interior)return;
    const {origin}=interior;
    gen.interior=interior=null;
    underground.open(null);inside.visible=false;g.scenery.visible=true;
    heroElement('hud').classList.remove('inCavern');
    g.player.placeAt(origin.x,origin.z,origin.yaw);
    Object.assign(g.camRig,{yaw:g.player.yaw,pitch:.16,dist:4.7,distT:4.7,colD:null,pivY:null});
    show(g.player.pos,true);
  }
  return {...survey,scenery,underground,show,constrain,cameraLimit,blocked,open,close,get interior(){return interior;}};
}
return {load,assemble,install};
