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
    deck(x,z,from){
      const crossing=gen.survey.brook.deck(x,z,from);
      if(crossing!==undefined)return crossing;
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
  const shade=art?.pasture.pineShade(x,z)??0;
  u.hollowAir.value.set(amount,g.time,qe(-5020,-5400,x),shade);
  mix(g.scene.fog.color,0xa0c9e8);
  if(shade)g.scene.fog.color.lerp(c.set(0x86b9ae),shade*amount);
  u.walkMist.value.copy(g.scene.fog.color).convertLinearToSRGB();
  g.scene.fog.near=Ye(g.scene.fog.near,-13,amount);
  const reach=g.westlands?.glass?.active?433:316-132*shade;
  g.scene.fog.far=Ye(g.scene.fog.far,reach,amount);
  mix(g.sun.color,0xffe6be);mix(g.hemi.color,0xd4e7ff);
  mix(g.hemi.groundColor,0xb9987e);
  if(shade)g.hemi.groundColor.lerp(c.set(0x82968e),shade*amount);
  g.sun.intensity=Ye(g.sun.intensity,3.98,amount);
  g.hemi.intensity=Ye(g.hemi.intensity,1.874,amount);
  g.fill.intensity=Ye(g.fill.intensity,.31,amount);
  g.sky.u.sunDir.value.lerp(new T.Vector3(.568,.827,.48).normalize(),amount).normalize();
  return amount;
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
  const glass=surveyGlass(g,country.pasture);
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
      const hoist=country.pasture.hoist,cast=g.player?.casting;
      if(hoist)hoist.progress=cast?.node===hoist.winch.key?Math.min(1,cast.t/cast.dur):0;
      scenery.show(p,0,force||!shown,glass.active,meadow&&g.fieldVisibility);
    }
    shown=active;
  }
  function blocked(x,z,feet){
    return interior?!interior.valid(x,z):bodies.blocked(x,z,undefined,feet);
  }
  // A built ladder is ordinary passage for every Hand. Share the Ranger's
  // holds, drop, kick-off and pull-up. Only the supporting line changes.
  function rungs(p,airborne,down=false){
    if(interior||p.mount||p.dead||p.swimming||p.gripDelay>0||p.exhausted||p.stam<=1||
      p.whirlT>=0||p.busyT>0||p.eating||p.rollT>=0||airborne&&p.vy>3)return false;
    const {x,y,z}=p.pos,l=gen.survey.brook.grip(x,y,z,Math.sin(p.yaw),Math.cos(p.yaw),down);
    if(!l)return false;
    const [sx,sz]=l.base.loc(l.u,down?l.end:l.v-l.rake*(y-l.base.y));
    p.startClimb("mesh",l.nx,l.nz,sx,sz);
    p.climb.kind="ladder";
    p.climb.ladder=l;
    p.climb.pitch=l.pitch;
    p.climb.backing=down;
    return true;
  }
  function rise(p,step){
    const l=p.climb.ladder,h=p.pos.y-l.base.y+step*Math.cos(l.pitch);
    if(step>0&&h>l.top-1.271){
      const [x,z]=l.base.loc(l.u,l.end);
      p.startMantle(x,l.base.y+l.top,z,.48);
      return;
    }
    let [x,z]=l.at(h);
    if(p.climb.backing&&h>l.top-.856){
      const blend=qe(l.top-.856,l.top,h);
      const [u,v]=l.base.loc(l.u,l.end+.382);
      x+=(u-x)*blend;z+=(v-z)*blend;
    }
    const y=l.base.y+h;
    if(step<0&&y<gen.ground(x,z)+.07){
      p.pos.set(x,gen.ground(x,z),z);
      p.standFromClimb(p.pos.y);
      return;
    }
    p.pos.set(x,y,z);
  }
  function constrain(p,x,z){
    const target=p.pos;
    const dx=target.x-x,dz=target.z-z;
    if(!interior&&!gen.survey.zone(x,z))return;
    if(!interior&&Math.abs(dx)+Math.abs(dz)>12)return;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19));
    if(steps>80)return;
    const feet=p===g.player?target.y:undefined;
    let u=x,v=z;
    for(let i=0;i<steps;i++){
      const a=u+dx/steps,b=v+dz/steps;
      if(!blocked(a,b,feet)){u=a;v=b;}
      else if(!blocked(a,v,feet))u=a;
      else if(!blocked(u,b,feet))v=b;
      else if(!interior&&blocked(u,v,feet)){u=a;v=b;}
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
      }else{
        const y=a.y+c*s;
        if(bodies.blocked(x,z,y)&&(y<gen.height(x,z)+4||land.brook.highSide(x,z,y)||land.brook.watch.near(x,z,16)))return Math.max(.72,s-.28);
      }
    }
    return r;
  }
  // Let a stationary Hand see the low silhouette in front of their boots.
  // Choose one clear side per exchange, even during a sidestep or hit.
  // Never write to the yaw and pitch used by movement or mouse aiming.
  const frame={focus:null,sign:1,weight:0,yaw:0,pitch:0};
  function shoulder(rig,keys,dt,a){
    const p=g.player;
    const speaker=!p.autoAttack&&(g.expedition?.actors?.nearby||g.expedition?.signal?.teller);
    const m=speaker?.active?speaker:p.autoAttack?p.target:null;
    const target=m&&(m===speaker?m.root.position:m.pos);
    if(interior||!show.meadow||p.dead||p.mount||p.swimming||p.glide||p.climb){
      frame.focus=null;frame.weight=0;return;
    }
    const {yaw,pitch,dist}=rig;
    let weight=0;
    const manual=keys.rmb||keys.lmb||keys.fwd||keys.back||keys.left||keys.right||keys.strafeL||keys.strafeR;
    // Looking through a low cottage door has already brought the view
    // close to the speaker. Never pull the lens back through the doorway.
    const tight=speaker&&cameraLimit(a,-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),
      -Math.cos(yaw)*Math.cos(pitch),dist)<dist*.65;
    if(target&&!tight&&!m.dead&&!manual&&!p.moving&&p.grounded&&dist>2.42&&dist<11.2){
      const dx=target.x-p.pos.x,dz=target.z-p.pos.z,r=Math.hypot(dx,dz);
      const side=dz*Math.sin(yaw)-dx*Math.cos(yaw),front=dx*Math.sin(yaw)+dz*Math.cos(yaw);
      if(r<5.4&&front>r*.57){
        if(!frame.focus&&frame.weight<.01){
          const sign=side<-.09?-1:1;
          const room=s=>{
            const angle=yaw+s*.504,co=Math.cos(angle),si=Math.sin(angle);
            const aim={x:a.x-s*co*.448,y:a.y-.267,z:a.z+s*si*.448};
            return cameraLimit(aim,-si,.25,-co,dist);
          };
          frame.sign=room(sign)>=dist*.72?sign:Math.abs(side)<.28&&room(-sign)>=dist*.72?-sign:0;
          frame.focus=m;
        }
        if(frame.focus===m&&frame.sign){
          const align=qe(.795,.27,Math.abs(side)/r)*qe(-.36,-.12,pitch)*qe(.59,.245,pitch);
          weight=align*qe(5.4,2.77,r)*qe(2.42,3.54,dist)*qe(11.2,6.12,dist);
          if(speaker)weight*=.922*qe(4.471,2.751,r)*qe(.654,.14,Math.abs(side)/r);
        }
      }
    }
    if(frame.focus!==m||!m||manual||p.moving)frame.focus=null;
    frame.weight+=(weight-frame.weight)*(1-Math.exp(-dt*(manual?14:4.7)));
    const k=frame.weight;
    if(k<.002)return;
    const turn=frame.yaw=yaw+frame.sign*.504*k;
    frame.pitch=pitch+Math.max(0,.248-pitch)*k;
    const side=frame.sign*.448*k;
    const x=a.x-side*Math.cos(turn),z=a.z+side*Math.sin(turn);
    if(!bodies.blocked(x,z,a.y-.267*k)){a.x=x;a.y-=.267*k;a.z=z;}
    return frame;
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
  const atlas=greenhollowSketch(west,country.pasture,land);
  const chart=greenhollowChart(g,atlas,country.pasture);
  return {...survey,scenery,underground,glass,chart,sketch:atlas.sketch,feet:art.pasture.feet,show,rungs,rise,constrain,cameraLimit,shoulder,blocked,open,close,get interior(){return interior;}};
}
const bend=key=>greenhollowBend(Qe.roads.concat(Qe.chart.paths),key);
return {load,assemble,install,light,bend};
