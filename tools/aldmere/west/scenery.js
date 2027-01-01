// The return rope is fixed to the drum. Only the free fall shortens.
// A completed cast unloads on deck. Interrupting one lets the brake
// feed the still-full tub back down without losing the family harvest.
function westernHoist(T,art,outside,rig){
  if(!rig)return;
  const {frame,winch}=rig;
  const root=new T.Group();
  root.position.set(frame.x,frame.y,frame.z);
  root.rotation.y=frame.yaw*Math.PI/180;
  root.scale.fromArray(frame.size);
  outside.add(root);
  function part(name,y,z){
    const mesh=new T.Mesh(art.load(name),art.material(name));
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=name;
    mesh.position.set(0,y,z);
    root.add(mesh);
    return mesh;
  }
  const tub=part('Skip tub',.857,.536),ore=part('Skip ore',.857,.536);
  const rope=part('Skip ropes',7.244,.536),sheaves=part('Skip wheels',7.244,0);
  const drum=part('Skip drum',3.379,-1.136);
  let progress=0,last=0,released=-4,full=!winch.part.covered;
  return (x,z)=>{
    const t=art.time.value,dt=Math.max(0,Math.min(.2,t-last));
    last=t;
    root.visible=Math.hypot(x-frame.x,z-frame.z)<152;
    if(!root.visible){
      full=!winch.part.covered;progress=0;
      return;
    }
    if(full&&winch.part.covered&&progress>0){
      released=t;
      progress=1;
    }
    full=!winch.part.covered;
    if(rig.progress>0)progress=Math.max(progress,rig.progress);
    else if(t-released>.83)progress=Math.max(0,progress-dt*.644);
    const lift=4.056*progress*progress*(3-2*progress);
    ore.visible=full||t-released<.28;
    tub.position.y=ore.position.y=.857+lift;
    rope.scale.y=1-lift/4.747;
    sheaves.rotation.x=-lift/.536;
    drum.rotation.x=lift/.344;
  };
}

// Instance one copy of each Blender mesh. Near, middle and distant woods
// share the same roots and collision. Only replace buffers when they grow.
function westernScenery(T,land,art,west,roadside,hash,fields){
  const outside=new T.Group(),pickable=[],cache=new Map(),dummy=new T.Object3D();
  const wakes=[new T.Vector4(),new T.Vector4(),new T.Vector4()];
  const meadow=westernMeadow(T,land,roadside,art,hash,fields);
  const foliage=westernFoliage(T,art,hash);
  const grove=greenhollowGrove(T,land,art,foliage);
  const farms=roadside.pasture;
  if(farms)art.pasture.survey(land,west);
  const farmTrees=art.meta.pasture.trees;
  const hoist=westernHoist(T,art,outside,farms?.hoist);
  // Turn around the local windshaft, not the gallery origin. Rotating a
  // separate, rigid mesh also gives the blades a moving ground shadow.
  const spindles=[];
  function windmill(tower,name,height,reach,speed,offset){
    if(!tower)return;
    const wind=new T.Group(),sails=new T.Mesh(art.load(name),art.material(name));
    sails.castShadow=sails.receiveShadow=true;
    sails.position.set(0,height,reach);
    wind.add(sails);outside.add(wind);
    spindles.push({wind,sails,tower,speed,offset});
  }
  windmill(farms?.mill,'Windshaft',10.36,4.68,.161,-.66);
  windmill(farms?.pump,'Reefed sails',8.82,4.24,-.247,-.14);
  // Swing from the pin of each independent windlass. The collision
  // footprint belongs to the timbers, never to the moving load.
  const loads=(farms?.cuts||[]).map(({crane,x,y,z})=>{
    const bucket=new T.Mesh(art.load('Ore bucket'),art.material('Ore bucket'));
    bucket.castShadow=bucket.receiveShadow=true;
    bucket.position.set(x,y,z);
    bucket.rotation.order='YXZ';
    bucket.rotation.y=crane.yaw*Math.PI/180;
    bucket.scale.fromArray(crane.size);
    outside.add(bucket);
    return bucket;
  });
  // Swing from the two hooks. On the first approach a sheet slips off
  // the table and catches on the stones. It stays there until the family
  // returns. Drifting and rocking have no effect on the house colliders.
  const shop=farms?.shop;
  function hanging(p){
    if(!p)return;
    const mesh=new T.Mesh(art.load(p.mesh),art.material(p.mesh));
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.rotation.order='YXZ';
    mesh.scale.fromArray(p.size);
    outside.add(mesh);
    return mesh;
  }
  const sign=hanging(shop?.sign),page=hanging(shop?.pages[0]);
  let driftAt;
  function street(x,z){
    if(!shop)return;
    const s=shop.sign,p=shop.pages[0];
    const d=Math.hypot(s.x-x,s.z-z),t=art.time.value;
    sign.visible=d<106;
    if(sign.visible){
      sign.position.set(s.x,s.y,s.z);
      sign.rotation.set(.052*Math.sin(2.94*t)+.024*Math.sin(4.161*t),s.yaw*deg,0);
    }
    page.visible=d<42&&!p.covered;
    if(d>57)driftAt=undefined;
    if(page.visible){
      if(d<15&&driftAt===undefined)driftAt=t;
      const drop=driftAt==null?0:Math.min(1,Math.max(0,(t-driftAt)/2.971));
      const roll=Math.sin(Math.PI*drop),yaw=p.yaw*deg;
      const swing=.503*roll*Math.sin(9.4*drop),back=-.748*(1-drop);
      page.position.set(p.x+back*Math.sin(yaw)+swing*Math.cos(yaw),
        p.y+.783*(1-drop)+roll*(.329+.131*Math.sin(17*drop)),
        p.z+back*Math.cos(yaw)-swing*Math.sin(yaw));
      page.rotation.set(roll*.661*Math.sin(21*drop),yaw+roll*1.711,.591*roll*Math.cos(14*drop));
    }
  }
  // Blossoms fall on both sides of the trunk. At the comb a handful of
  // bees range between the hive mouths and the nearby foxgloves. Use the
  // same local pivots as the static pieces, including their facing.
  const drifting=[];
  const motes=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{seconds:art.time},
    vertexShader:`
      attribute vec3 drift;
      uniform float seconds;
      varying vec3 pollen;
      void main(){
        float t=seconds,seed=drift.z;
        float f=fract(drift.x+t*abs(drift.y));
        vec3 p=position;
        bool bee=drift.y<0.,apple=drift.x>1.;
        if(bee){
          float s=sin(6.283*f);
          p+=vec3(.32*sin(t*4.3+seed),.147*cos(t*6.05+seed),.217*sin(seed+5.33*t));
          p.x+=s*.412;
          p.y+=s*.199;
          p.z+=.277+1.62*abs(s);
        }else{
          p+=vec3(.45*sin(t*2.35+seed)+f*.607,(apple?-3.18:-4.32)*f,.529*cos(seed+t*1.728));
        }
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        float phase=seed+t*(bee?19.:3.72);
        gl_PointSize=clamp((bee?42.:51.+11.*sin(phase))/max(.1,-v.z),1.,21.);
        pollen=vec3(bee?1.:apple?-1.:0.,phase,(1.-smoothstep(14.,25.,-v.z))*
          smoothstep(.54,1.56,-v.z)*(bee?1.:smoothstep(.0,.13,f)*(1.-smoothstep(.83,1.,f))));
      }`,
    fragmentShader:`
      varying vec3 pollen;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float t=pollen.y;
        vec2 tilt=vec2(cos(t),sin(t));
        vec2 uv=vec2(dot(p,tilt),dot(p,vec2(-tilt.y,tilt.x)));
        vec3 pigment=pollen.x<-.5?vec3(1.,.616,.639):vec3(.989,.806,.561);
        float fill;
        if(pollen.x>.5){
          float shape=length(p*vec2(1.31,1.773));
          pigment=mix(vec3(.129,.063,.029),vec3(.937,.584,.081),1.-smoothstep(.08,.27,abs(p.x)));
          float wing=length(vec2((abs(p.x)-.372)*3.56,(p.y+.413)*1.916));
          if(shape>.91&&wing<1.)pigment=vec3(.984,.892,.677);
          fill=max((1.-smoothstep(.82,1.,shape)),.68*(1.-smoothstep(.48,.993,wing)));
        }else{
          uv.y*=1.24+.78*abs(sin(t*.619));
          fill=1.-smoothstep(.661,.974,length(uv));
        }
        gl_FragColor=vec4(pigment,fill*pollen.z);
        #include <colorspace_fragment>
      }`
  });
  for(const p of farms?.sets||[]){
    const apple=p.mesh==='Briar apple',bees=p.mesh==='Bee house';
    if(p.mesh!=='Late pear'&&!bees&&!apple)continue;
    const n=bees?9:apple?14:24,coords=[],seeds=[];
    for(let i=0;i<n;i++){
      const phi=i*2.4,r=Math.sqrt(hash(i,571))*3.676;
      if(bees)coords.push(i%3*.779-.81,.73+.81*(i%2),.36);
      else if(apple)coords.push(-1.826+r*.771*Math.cos(phi),3.411+.564*hash(i,292),.417*r*Math.sin(phi));
      else coords.push(1.79+r*Math.cos(phi),5.078+.77*hash(i,727),.576+.793*r*Math.sin(phi));
      seeds.push((apple?2:0)+hash(i,846),(bees?-1:1)*(.106+hash(i,288)*.136),i*1.714);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setAttribute('drift',new T.Float32BufferAttribute(seeds,3));
    geo.boundingSphere=new T.Sphere(new T.Vector3(0,2.2,0),8.83);
    const drops=new T.Points(geo,motes);
    drops.position.set(p.x,p.y,p.z);drops.rotation.y=p.yaw*Math.PI/180;
    drops.scale.fromArray(p.size);
    drifting.push(drops);outside.add(drops);
  }
  outside.add(meadow.group);
  const deg=Math.PI/180,boxes=new Map(),key=(i,j)=>i+j*4096;
  function plant(p){
    const id=key(Math.floor(p.x/64),Math.floor(p.z/64));
    if(!boxes.has(id))boxes.set(id,[]);
    boxes.get(id).push(p);
  }
  for(const p of roadside.plants)plant(p);
  function matrix(p){
    dummy.position.set(p.x,p.y,p.z);
    dummy.rotation.set((p.pitch||0)*deg,p.yaw*deg,(p.roll||0)*deg,'YXZ');
    dummy.scale.fromArray(p.size);
    dummy.updateMatrix();
    return dummy.matrix;
  }
  function object(name,count){
    const leaves=name.startsWith('+'),local=name.startsWith('@');
    const geo=name==='Wolf oak'?grove.arch():local?grove.geometry(name):leaves?foliage.sprays(name.slice(1)):art.load(name);
    const bark=geo.attributes.uv?foliage.detailed:foliage.crown;
    const m=new T.InstancedMesh(geo,local?grove.material:leaves?foliage.material:geo.userData.canopy?bark:art.material(name),count);
    m.name=name;
    m.receiveShadow=true;
    if(local)m.customDepthMaterial=grove.depth;
    m.castShadow=!leaves&&(!local||name[1]<'2')&&!name.endsWith(' · Lane')&&name[0]!=='^'&&!['FarHedgerow','FarSpelt'].includes(name);
    return m;
  }
  // Resolve the live tree for the editor's ghost without renaming a
  // placement. Click targets, saves and the collider use the original key.
  function pieceName(p){
    return west.canopies.has(p.mesh)&&grove.choose(p)||p.mesh;
  }
  function still(items){
    const group=new T.Group(),byName=new Map();
    for(const item of items){
      if(!byName.has(item.mesh))byName.set(item.mesh,[]);
      byName.get(item.mesh).push(item);
    }
    for(const [name,list] of byName){
      const mesh=object(name,list.length);
      list.forEach((p,i)=>mesh.setMatrixAt(i,matrix(p)));
      group.add(mesh);
    }
    return group;
  }
  function groundCover(x,z,add){
    const local=farms&&land.zone(x,z)?.id==='greenhollow';
    // Reserve the detailed Blender plants for groups of flowers and ferns.
    // The continuous layer between them is drawn by westernMeadow.
    if(!west.inWest(x,z)&&![-40,40].some(u=>[-40,40].some(v=>west.inWest(x+u,z+v))))return;
    // Occasional remains of the hard road bed and the short grass between
    // wheel marks. The camber of each stone follows the supporting slope.
    const profile={};
    for(let i=Math.floor(x)-32;i<=x+32;i++)for(let j=Math.floor(z)-32;j<=z+32;j++){
      const u=i+hash(i+387,j),v=j+hash(j+149,i);
      if((u-x)**2+(v-z)**2>980||!west.inWest(u,v))continue;
      const gap=roadside.verge(u,v,false,profile);
      if(local&&(farms.claimed(u,v)||hash(i-89,j)>.23))continue;
      if(gap>.14||roadside.clearing(u,v,17)<16||land.deck(u,v)!=null)continue;
      const edge=profile.edge,centre=gap+edge.width,h=hash(j-23,i+11);
      const coarse=.5+.24*Math.cos(u*.57+v*.49)+.26*Math.sin(u*.87-v*.23);
      const y=land.ground(u,v)+.042;
      if(edge.width>1.5&&centre<.36&&coarse>.52){
        add({mesh:'Tuft',x:u,y,z:v,yaw:h*360,size:[.34,.19+.27*h,.38],fixed:true});
      }else if(h<.08+coarse**3*(gap>-.83?.97:.68)){
        const yaw=hash(i+17,j+56)*Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
        const sx=land.ground(u+.5,v)-land.ground(u-.5,v);
        const sz=land.ground(u,v+.5)-land.ground(u,v-.5);
        const chips=hash(i,j+777)>.63,scale=.13+(chips?.38:.54)*hash(i-257,j);
        add({mesh:chips?'Rock chips':'Road stone',x:u,y:y-.009,z:v,yaw:yaw/deg,
          pitch:-Math.atan(sx*s+sz*c)/deg,roll:Math.atan(sx*c-sz*s)/deg,
          size:[scale,.36+.48*scale,scale],fixed:true});
      }
    }
    const a=Math.floor(x/1.65),b=Math.floor(z/1.65);
    for(let i=a-25;i<=a+25;i++)for(let j=b-25;j<=b+25;j++){
      const u=(i+hash(i,j+13))*1.65,v=(j+hash(j,i+31))*1.65;
      const d=(x-u)**2+(z-v)**2,h=hash(j-8,i);
      if(d>1156||h>.56||!west.inWest(u,v)||fields.cover(u,v)>.12)continue;
      if(local&&(farms.claimed(u,v)||hash(i,j+177)>.31))continue;
      const k=land.index(u,v),gap=roadside.verge(u,v),r=roadside.clearing(u,v,24);
      if(r<13.7||land.bank[k]<3||gap< -1.1||land.deck(u,v)!=null||land.coast[k]<14)continue;
      const wild=land.zone(u,v).id==='whisperwood',s=hash(i+357,j-4);
      const bloom=.5+.24*Math.cos(u*.347+v*.232)+.24*Math.sin(v*.457-u*.12);
      if(gap<-.08)continue;
      let mesh;
      if(gap<.15||s<.055)mesh='Rock chips';
      else if(gap>.65&&bloom>(wild?.63:.81)&&d<529&&h<.33)mesh='Fern';
      else if(!wild&&bloom<.22&&h<.39)mesh=roadside.swath(u,v)>.55?'Daisies':'Rose campion';
      else continue;
      const scale=(.64+h*1.26)*(mesh==='Fern'?.89:mesh==='Rock chips'?.83:1.13);
      add({mesh,x:u,y:land.ground(u,v)-.016,z:v,yaw:360*hash(i-317,j+19),size:[scale,scale,scale],fixed:true});
    }
  }
  // A little vapour above each copper vat and cookpot. Bind to the mesh
  // pivot so a move in the placement editor carries the plume with it.
  const pots=west.placed.concat(farms?.sets||[]).filter(p=>p.mesh==='Copper vat'||p.mesh==='Campfire'||p.mesh==='Charcoal kiln');
  if(farms?.chimney)pots.push(farms.chimney);
  if(farms?.bakehouse)pots.push(farms.bakehouse);
  const chimney=p=>p===farms?.chimney||p===farms?.bakehouse;
  const vapour=new T.Group();
  const vapourMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{seconds:art.time},
    vertexShader:`
      attribute vec3 drift;
      varying vec3 mist;
      uniform float seconds;
      void main(){
        bool smoke=drift.y<0.;
        float f=fract(seconds*abs(drift.y)+drift.x);
        float phase=drift.z+seconds*1.22+f*2.;
        vec3 offset=position+vec3(sin(phase)*.12+f*.212,1.24*f,.1*cos(phase));
        if(smoke){
          float bend=f*f*(3.-2.*f);
          offset=position+vec3(.21*sin(phase)+bend*(1.59+.723*cos(phase*.51)),
            f*5.619,.34*cos(phase)+.47*bend*sin(.7*seconds+f*2.9));
        }
        vec4 view=modelViewMatrix*vec4(offset,1.);
        mist=vec3(phase,f,smoothstep(.1,.87,-view.z)*(1.-smoothstep(16.,31.,-view.z)));
        if(smoke)mist.z=-smoothstep(.07,.79,-view.z)*(1.-smoothstep(80.,126.,-view.z));
        gl_Position=projectionMatrix*view;
        float width=smoke?.923+2.976*f:.26+f*.41;
        gl_PointSize=clamp(width*450./max(.08,-view.z),1.,158.);
      }`,
    fragmentShader:`
      varying vec3 mist;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        p.x+=.12*sin(mist.x*2.+p.y*4.);
        float phase=mist.y, falloff=max(0.,1.-dot(p,p));
        float w=smoothstep(0.,.21,phase)*(1.-smoothstep(.23,.98,phase));
        if(mist.z<0.){
          vec3 ash=mix(vec3(.219,.314,.455),vec3(.607,.69,.767),phase);
          gl_FragColor=vec4(ash,falloff*w*(-mist.z)*.483);
        }else gl_FragColor=vec4(1.,.978,.893,falloff*falloff*w*mist.z*.137);
        #include <colorspace_fragment>
      }`
  });
  const specks=[],flow=[];
  for(let i=0;i<26;i++){
    specks.push((hash(i,4)-.5)*.46,0,(hash(2,i)-.5)*.25);
    flow.push(i/26,.34+hash(i,7)*.113,hash(41,i)*6.28);
  }
  const steam=new T.BufferGeometry();
  steam.setAttribute('position',new T.Float32BufferAttribute(specks,3));
  steam.setAttribute('drift',new T.Float32BufferAttribute(flow,3));
  steam.boundingSphere=new T.Sphere(new T.Vector3(0,.65,0),1.5);
  const smoke=steam.clone();
  for(let i=0;i<26;i++)smoke.attributes.drift.setY(i,-.18-hash(i,71)*.066);
  smoke.boundingSphere=new T.Sphere(new T.Vector3(1,2.77,0),4.371);
  for(const p of pots)vapour.add(new T.Points(p.mesh==='Charcoal kiln'||chimney(p)?smoke:steam,vapourMat));
  outside.add(vapour);
  let px=Infinity,pz=Infinity,zoom=-1,brook,spill,race;
  // Hand the live game's visibility pass the bounds of each tree, wall
  // and prop in a large batch. The editor keeps its original click order.
  // Cache spheres and matrix slots across changes of scenery around us.
  const batches={root:outside,drawGroups:[]},buffers=new WeakMap();
  let culling=false,watching=false;
  function batch(mesh){
    let table=buffers.get(mesh);
    if(!table){
      table={mesh,bounds:[],transforms:[],slots:new Int32Array(mesh.instanceMatrix.count)};
      buffers.set(mesh,table);
    }
    const {bounds,transforms,slots}=table;
    const sphere=mesh.geometry.boundingSphere;
    for(let i=0;i<mesh.count;i++){
      const transform=transforms[i]??=new T.Matrix4();
      mesh.getMatrixAt(i,transform);
      const box=bounds[i]??=new T.Sphere();
      box.copy(sphere).applyMatrix4(transform);
      box.radius+=.54;
      slots[i]=i;
    }
    bounds.length=mesh.count;
    batches.drawGroups.push(table);
  }
  function show(player,distance,force=false,glass=false,clip=false){
    const {x,z}=player;
    art.pasture.eye.set(x,z);
    grove.update(x,z,distance,glass);
    street(x,z);
    hoist?.(x,z);
    foliage.pathCamera.value=distance<12&&land.zone(x,z)?.id==='greenhollow'?1:0;
    if(land.brook){
      const inView=Math.hypot(x-land.brook.x+19,z-land.brook.z+21)<291+distance;
      if(inView&&!brook){brook=westernStream(T,land,art,wakes);outside.add(brook);}
      if(brook)brook.visible=inView;
      const arch=land.brook.arch;
      if(farms?.repair){
        const see=Math.hypot(x-arch.x,z-arch.z)<237+distance;
        if(see&&!race){race=westernSpill(T,land,art,farms.repair,arch);outside.add(race);}
        if(race)race.visible=see;
      }
      const spout=farms?.channel;
      if(spout){
        const see=Math.hypot(x-spout.x,z-spout.z)<243+distance;
        if(see&&!spill){spill=westernSpill(T,land,art,spout);outside.add(spill);}
        if(spill)spill.visible=see;
      }
    }
    for(const p of drifting)p.visible=Math.hypot(p.position.x-x,p.position.z-z,distance*.36)<44;
    for(const load of loads){
      load.visible=Math.hypot(load.position.x-x,load.position.z-z,distance*.36)<137;
      if(load.visible)load.rotation.z=.036*Math.sin(2.42*art.time.value+load.position.x);
    }
    for(const {wind,sails,tower,speed,offset} of spindles){
      wind.visible=Math.hypot(x-tower.x,z-tower.z,distance*.36)<368;
      if(wind.visible){
        wind.position.set(tower.x,tower.y,tower.z);
        wind.rotation.y=tower.yaw*deg;wind.scale.fromArray(tower.size);
        sails.rotation.z=offset+speed*art.time.value;
      }
    }
    if(!force&&glass===watching&&clip===culling&&Math.abs(zoom-distance)<18&&(px-x)**2+(pz-z)**2<36)return;
    culling=clip;watching=glass;
    batches.drawGroups.length=0;
    px=x;pz=z;zoom=distance;
    const hollow=farms&&land.zone(x,z)?.id==='greenhollow';
    const byName=new Map(),extent=glass?476:Math.min(688,368+distance*.78);
    function add(p){
      if(p.covered||shop&&(p===shop.sign||p===shop.pages[0]))return;
      let d=Math.hypot(p.x-x,p.z-z,distance*.36);
      // Resolve the western field and its mill through the watch glass.
      // Keep the normal range and cost in every other direction.
      if(glass&&p.x<x-17&&Math.abs(p.z-z)<(x-p.x)*1.03+13)d*=.32;
      let name=p.mesh;
      if(p.border){
        if(d>29)return;
      }else if(p.grain||name==='Hedgerow'){
        if(d>(p.grain?171:148))return;
        if(d>(p.grain?23:38))name='Far'+name;
      }else if(p.shrub){
        if(land.zone(p.x,p.z)?.id==='greenhollow'){
          if(Math.hypot(p.x-x,p.z-z,distance*.36)>116)return;
          name='@3Hazel';
        }else{
          if(d>106)return;
          if(d<28)name='~'+name.slice(1);
        }
      }else if(west.canopies.has(name)||name==='Cut bank'||name==='Mossy boulder'){
        const s=p.size[0];
        if(d>extent||name==='Mossy boulder'&&d>72*s)return;
        const local=pieceName(p);
        if(local!==name)name=local;
        else if(p.copse&&d>67*s)name='^'+name;
        else if(p.copse&&d>13*s)name='~'+name;
        else if(farmTrees[name]){
          if(d>89*s)name='^'+name;
          else if(d>(p.station?24:17)*s)name='~'+name;
        }else if(d>94*s)name='^'+name;
        else if(d>(p.field?43:art.meta.field[name]?22:28)*s&&name!=='Mossy boulder')name='~'+name;
      }else if(west.dressing.has(name)){
        if(d>(name==='Paving'||name==='Road stone'||name==='Wheelstone'?57:name==='Fern'?23:34))return;
      }else if(!name.endsWith(' · Lane')){
        const {width,range}=art.meta.meshes[name];
        if(d>Math.min(extent,46+Math.max(...width)*28))return;
        if(hollow&&range&&d>range*Math.sqrt(p.size[1]))name='~'+name;
      }else if(d>225)return;
      if(!byName.has(name))byName.set(name,[]);
      byName.get(name).push(p);
      if(name==='Wolf oak'){
        const crown=grove.choose(p);
        if(crown){
          if(!byName.has(crown))byName.set(crown,[]);
          byName.get(crown).push(p);
        }
      }else if(name[0]!=='@'&&name[0]!=='^'&&!p.shrub&&(west.canopies.has(p.mesh)||p.mesh==='Elder')&&d<(farmTrees[p.mesh]?57:74)*p.size[0]){
        const leaves='+'+name;
        if(!byName.has(leaves))byName.set(leaves,[]);
        byName.get(leaves).push(p);
      }
    }
    const close=west.placed.concat(fields.parts);
    for(const p of close)if(Math.abs(x-p.x)<extent&&Math.abs(z-p.z)<extent)add(p);
    for(let i=Math.floor((x-extent)/64);i<=(x+extent)/64;i++)
      for(let j=Math.floor((z-extent)/64);j<=(z+extent)/64;j++){
        const cells=boxes.get(key(i,j));
        if(!cells)continue;
        for(const p of cells)add(p);
        if(Math.abs(i*64+32-x)<98&&Math.abs(j*64+32-z)<98)close.push(...cells);
      }
    meadow.show(x,z,distance,force);
    if(distance<60)groundCover(x,z,add);
    const marks=farms?fields.worn.concat(farms.worn):fields.worn;
    art.shade(x,z,close,force,marks);
    art.pasture.show(x,z,farms,marks,force);
    art.imprints.show(fields.nearest(x,z,12));
    for(let i=0;i<pots.length;i++){
      const p=pots[i],plume=vapour.children[i];
      const smoke=p.mesh==='Charcoal kiln'||chimney(p);
      plume.visible=!p.covered&&Math.hypot(x-p.x,z-p.z)<(smoke?glass?275:135:37);
      plume.position.set(p.x,p.y+(chimney(p)?0:smoke?3.629:p.mesh==='Campfire'?1.08:.98)*p.size[1],p.z);
      plume.scale.fromArray(p.size);
    }
    pickable.length=0;
    for(const mesh of cache.values())mesh.visible=false;
    for(const [name,items] of byName){
      let m=cache.get(name);
      if(!m||m.instanceMatrix.count<items.length){
        if(m){outside.remove(m);m.dispose();}
        m=object(name,2**Math.ceil(Math.log2(items.length)));
        m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        cache.set(name,m);outside.add(m);
      }
      m.count=items.length;
      m.visible=true;
      for(let i=0;i<items.length;i++)m.setMatrixAt(i,matrix(items[i]));
      m.instanceMatrix.needsUpdate=true;
      m.computeBoundingSphere();
      // The campaign doesn't edit placements. Cull each tree separately,
      // including groups containing a manually positioned landmark.
      if(clip&&name[0]==='@'&&m.count>1)batch(m);
      else if(name[0]!=='+'&&items.some(p=>!p.fixed)){
        m.userData.items=items;
        pickable.push(m);
      }else if(clip&&m.count>1&&m.count*m.geometry.attributes.position.count>7200)batch(m);
    }
    grove.prepare(byName);
  }
  return {outside,still,pieceName,plant,pickable,show,matrix,wakes,batches};
}
