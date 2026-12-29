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
  // Keep the stump and its contents on the verge of the old oak path.
  for(const p of layout){
    const shift={'oak-stump':[-3976,-3964,-3974,-3955]}[p.id];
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
  greenhollow(land,west,country,hash);
  const fields=westernFields(land,west,layout,country);
  const bodies=west.collider(west.placed.concat(country.plants),fields);
  gen.western=bodies;
  return {west,land,route,country,fields,bodies};
}
// The same warm light follows a player out of the picture at the mill.
// Match its horizon before blending to the cooler woodland at the river.
function light(g,x,z){
  const grid=g.gen.survey;
  if(!grid||g.westlands?.interior||x> -3970||z> -1370)return 0;
  let amount=0;
  for(const dx of [-38,0,38])for(const dz of [-38,0,38]){
    if(grid.zone(x+dx,z+dz)?.id==='greenhollow')amount+=(dx?1:2)*(dz?1:2)/16;
  }
  if(!amount)return 0;
  const u=walkSkyUniforms;
  u.walkSky.value.set(amount,-1,0);
  u.walkTop.value.set(0x3984ce);u.walkRim.value.set(0xcbe5f6);
  const c=new T.Color(),mix=(col,key)=>col.lerp(c.set(key),amount);
  mix(g.scene.fog.color,0xa0c9e8);
  u.walkMist.value.copy(g.scene.fog.color).convertLinearToSRGB();
  g.scene.fog.near=Ye(g.scene.fog.near,-13,amount);
  g.scene.fog.far=Ye(g.scene.fog.far,316,amount);
  mix(g.sun.color,0xffe6be);mix(g.hemi.color,0xd4e7ff);
  mix(g.hemi.groundColor,0xb9987e);
  g.sun.intensity=Ye(g.sun.intensity,3.98,amount);
  g.hemi.intensity=Ye(g.hemi.intensity,1.874,amount);
  g.fill.intensity=Ye(g.fill.intensity,.31,amount);
  g.sky.u.sunDir.value.lerp(new T.Vector3(.568,.827,.48).normalize(),amount).normalize();
  return amount;
}
// The terrain survey alone cannot resolve a two-metre footpath. Paint the
// local paths and the handful of large silhouettes at walking scale once.
// This layer sits under the game's existing task, discovery and actor pins.
function fieldSketch(west,kit){
  let paper;
  const left=-5770,top=-3910,width=1040,height=1360;
  function paint(){
    paper=document.createElement('canvas');
    paper.width=width;paper.height=height;
    const c=paper.getContext('2d');
    c.translate(-left,-top);c.lineJoin='round';c.lineCap='round';
    c.fillStyle='#374d2a55';
    for(const tree of kit.trees){
      if(tree.covered)continue;
      c.beginPath();c.arc(tree.x,tree.z,3.8*tree.size[0],0,Math.PI*2);c.fill();
    }
    for(const p of kit.plots){
      c.save();c.translate(p.x,p.z);c.rotate(-p.yaw*Math.PI/180);
      c.fillStyle='#e7ba5785';c.fillRect(-p.w,-p.d,p.w*2,p.d*2);
      c.strokeStyle='#805c354f';c.lineWidth=1;
      for(let x=3-p.w;x<p.w;x+=4){
        c.beginPath();c.moveTo(x,-p.d);c.lineTo(x,p.d);c.stroke();
      }
      c.restore();
    }
    const paths=[];
    for(const lane of kit.lanes){
      const path=new Path2D();
      for(const [x,z] of lane.points)path.lineTo(x,z);
      paths.push([path,Math.max(1.81,lane.width*.71)]);
    }
    for(const edge of [true,false]){
      c.strokeStyle=edge?'#5c492ad4':'#f9d99d';
      for(const [path,size] of paths){
        c.lineWidth=size+(edge?2.45:0);
        c.stroke(path);
      }
    }
    for(const p of west.placed.concat(kit.sets)){
      if(!['Grist mill','Red fold','Southgate watch','Apple loft','Breached watch','Dovecote','Rest chapel','Cottage','Open house','Translator','Broken wagon','Scout tent'].includes(p.mesh))continue;
      c.save();c.translate(p.x,p.z);c.rotate(-p.yaw*Math.PI/180);
      c.strokeStyle='#3c3022';c.lineWidth=1.72;
      c.fillStyle=p.mesh==='Translator'||p.mesh==='Rest chapel'?'#477381':'#aa5740';
      c.fillRect(-4,-3.3,8,6.6);c.strokeRect(-4,-3.3,8,6.6);
      if(p===kit.mill){
        c.rotate(.28);
        c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);c.moveTo(0,-8);c.lineTo(0,8);
        c.lineWidth=5;c.stroke();c.strokeStyle='#ffedb9';c.lineWidth=2.23;c.stroke();
      }
      c.restore();
    }
    c.resetTransform();c.globalCompositeOperation='destination-in';
    for(const [w,h] of [[width,0],[0,height]]){
      const fade=c.createLinearGradient(0,0,w,h);
      for(const [a,b] of [[0,0],[.069,1],[.913,1],[1,0]])fade.addColorStop(a,'rgba(0,0,0,'+b+')');
      c.fillStyle=fade;c.fillRect(0,0,width,height);
    }
  }
  return (ctx,p,metres,r)=>{
    if(p.x<left-r*metres||p.x>left+width+r*metres||p.z<top-r*metres||p.z>top+height+r*metres)return;
    if(!paper)paint();
    ctx.drawImage(paper,p.x-left-r*metres,p.z-top-r*metres,r*2*metres,r*2*metres,0,0,r*2,r*2);
  };
}

function install(g){
  const {gen}=g;
  art.pasture.bind(g.mats.terrain);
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
    const meadow=region==='greenhollow'&&!interior;
    if(meadow!==show.meadow){
      heroElement('hud').classList.toggle('inPasture',meadow);
      show.meadow=meadow;
    }
    const active=!interior&&x< -2440&&z< -925&&z> -5200;
    scenery.outside.visible=active;
    if(active){
      if(meadow)art.pasture.feet[0].set(x,z,Math.max(0,1-1.42*Math.abs(p.y-gen.height(x,z))));
      else art.pasture.feet[0].z=0;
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
      }else if(bodies.blocked(x,z,a.y+c*s)&&a.y+c*s<gen.height(x,z)+4)return Math.max(.72,s-.28);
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
  return {...survey,scenery,underground,sketch:fieldSketch(west,country.pasture),feet:art.pasture.feet,show,constrain,cameraLimit,blocked,open,close,get interior(){return interior;}};
}
return {load,assemble,install,light};
