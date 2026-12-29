// Instance one copy of each Blender mesh. Near, middle and distant woods
// share the same roots and collision. Only replace buffers when they grow.
function westernScenery(T,land,art,west,roadside,hash,fields){
  const outside=new T.Group(),pickable=[],cache=new Map(),dummy=new T.Object3D();
  const meadow=westernMeadow(T,land,roadside,art,hash,fields);
  const foliage=westernFoliage(T,art,hash);
  const farms=roadside.pasture;
  const farmTrees=art.meta.pasture.trees;
  // Turn around the local windshaft, not the gallery origin. Rotating a
  // separate, rigid mesh also gives the blades a moving ground shadow.
  const wind=new T.Group(),mill=farms?.mill;
  let sails;
  if(mill){
    sails=new T.Mesh(art.load('Windshaft'),art.material('Windshaft'));
    sails.castShadow=sails.receiveShadow=true;
    sails.position.set(0,10.36,4.68);
    wind.add(sails);outside.add(wind);
  }
  outside.add(meadow.group);
  const deg=Math.PI/180,boxes=new Map(),key=(i,j)=>i+j*4096;
  for(const p of roadside.plants){
    const id=key(Math.floor(p.x/64),Math.floor(p.z/64));
    if(!boxes.has(id))boxes.set(id,[]);
    boxes.get(id).push(p);
  }
  function matrix(p){
    dummy.position.set(p.x,p.y,p.z);
    dummy.rotation.set((p.pitch||0)*deg,p.yaw*deg,(p.roll||0)*deg,'YXZ');
    dummy.scale.fromArray(p.size);
    dummy.updateMatrix();
    return dummy.matrix;
  }
  function object(name,count){
    const leaves=name.startsWith('+');
    const geo=leaves?foliage.sprays(name.slice(1)):art.load(name);
    const bark=geo.attributes.uv?foliage.detailed:foliage.crown;
    const m=new T.InstancedMesh(geo,leaves?foliage.material:geo.userData.canopy?bark:art.material(name),count);
    m.name=name;
    m.receiveShadow=true;
    m.castShadow=!leaves&&!name.endsWith(' · Lane')&&name[0]!=='^'&&!['FarHedgerow','FarSpelt'].includes(name);
    return m;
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
  const pots=west.placed.concat(farms?.sets||[]).filter(p=>p.mesh==='Copper vat'||p.mesh==='Campfire');
  const vapour=new T.Group();
  const vapourMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{seconds:art.time},
    vertexShader:`
      attribute vec3 drift;
      varying vec3 mist;
      uniform float seconds;
      void main(){
        float f=fract(seconds*drift.y+drift.x);
        float phase=drift.z+seconds*1.22+f*2.;
        vec3 offset=position+vec3(sin(phase)*.12+f*.212,1.24*f,.1*cos(phase));
        vec4 view=modelViewMatrix*vec4(offset,1.);
        mist=vec3(phase,f,smoothstep(.1,.87,-view.z)*(1.-smoothstep(16.,31.,-view.z)));
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((.26+f*.41)*450./max(.08,-view.z),1.,138.);
      }`,
    fragmentShader:`
      varying vec3 mist;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        p.x+=.12*sin(mist.x*2.+p.y*4.);
        float phase=mist.y, falloff=max(0.,1.-dot(p,p));
        float w=smoothstep(0.,.21,phase)*(1.-smoothstep(.23,.98,phase));
        gl_FragColor=vec4(1.,.978,.893,falloff*falloff*w*mist.z*.137);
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
  for(const p of pots)vapour.add(new T.Points(steam,vapourMat));
  outside.add(vapour);
  let px=Infinity,pz=Infinity,zoom=-1;
  function show(player,distance,force=false){
    const {x,z}=player;
    art.pasture.eye.set(x,z);
    if(sails){
      wind.visible=Math.abs(x-mill.x)<459&&Math.abs(z-mill.z)<459&&Math.hypot(x-mill.x,z-mill.z,distance*.36)<368;
      if(wind.visible){
        wind.position.set(mill.x,mill.y,mill.z);
        wind.rotation.y=mill.yaw*deg;wind.scale.fromArray(mill.size);
        sails.rotation.z=-.66+.161*art.time.value;
      }
    }
    if(!force&&Math.abs(zoom-distance)<18&&(px-x)**2+(pz-z)**2<36)return;
    px=x;pz=z;zoom=distance;
    const byName=new Map(),extent=Math.min(688,368+distance*.78);
    function add(p){
      if(p.covered)return;
      const d=Math.hypot(p.x-x,p.z-z,distance*.36);
      let name=p.mesh;
      if(p.border){
        if(d>29)return;
      }else if(p.grain||name==='Hedgerow'){
        if(d>(p.grain?171:148))return;
        if(d>(p.grain?23:38))name='Far'+name;
      }else if(p.shrub){
        if(d>106)return;
        if(d<28)name='~'+name.slice(1);
      }else if(west.canopies.has(name)||name==='Cut bank'||name==='Mossy boulder'){
        const s=p.size[0];
        if(d>extent||name==='Mossy boulder'&&d>72*s)return;
        if(p.copse&&d>67*s)name='^'+name;
        else if(p.copse&&d>13*s)name='~'+name;
        else if(farmTrees[name]){
          if(d>89*s)name='^'+name;
          else if(d>(p.station?24:17)*s)name='~'+name;
        }else if(d>94*s)name='^'+name;
        else if(d>(p.field?43:art.meta.field[name]?22:28)*s&&name!=='Mossy boulder')name='~'+name;
      }else if(west.dressing.has(name)){
        if(d>(name==='Paving'||name==='Road stone'?57:name==='Fern'?23:34))return;
      }else if(!name.endsWith(' · Lane')){
        const span=art.meta.meshes[name].width;
        if(d>Math.min(extent,46+Math.max(...span)*28))return;
      }else if(d>225)return;
      if(!byName.has(name))byName.set(name,[]);
      byName.get(name).push(p);
      if(name[0]!=='^'&&!p.shrub&&(west.canopies.has(p.mesh)||p.mesh==='Elder')&&d<(farmTrees[p.mesh]?57:74)*p.size[0]){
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
    art.pasture.show(x,z,land,west,roadside,marks,force);
    art.imprints.show(fields.nearest(x,z,12));
    for(let i=0;i<pots.length;i++){
      const p=pots[i],plume=vapour.children[i];
      plume.visible=Math.hypot(x-p.x,z-p.z)<37;
      plume.position.set(p.x,p.y+(p.mesh==='Campfire'?1.08:.98)*p.size[1],p.z);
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
      if(name[0]!=='+'&&items.some(p=>!p.fixed)){
        m.userData.items=items;
        pickable.push(m);
      }
    }
  }
  return {outside,still,pickable,show,matrix};
}
