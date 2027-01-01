$('status').textContent='Grading roads and river crossings…';
await new Promise(resolve=>requestAnimationFrame(resolve));
const {anchors,pieces,trails}=makePlaces(map),land=makeLand(map,anchors,trails);
addWaysides(map,land,anchors,pieces);
const canvas=$('scene'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
$('status').textContent='Unpacking the western woods…';
const art=await westernPaint(T,renderer,await westData,groundSource,cloudSource,sprigSource);
const west=makeWest(map,land,anchors,pieces,art.meta),route=westernPath(map,west);
const country=westernRoadside(map,land,west,route,hash);
greenhollow(land,west,country,hash);
const localInk=greenhollowSketch(west,country.pasture,land);
const fields=westernFields(land,west,westernLayout(route),country);
const bodies=west.collider(west.placed.concat(country.plants),fields);
const scenery=westernScenery(T,land,art,west,country,hash,fields);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.08,3400);
const sun=new T.DirectionalLight(0xffedc8,2.1);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:345});
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.025;sun.shadow.bias=-.00012;
const sky=new T.HemisphereLight(0xfff9f0,0xb7afca,1.66);
scene.add(sun,sun.target,sky);
scene.fog=new T.FogExp2(0xc9e1eb,.00189);
scene.background=scene.fog.color;
const dome=new T.Mesh(new T.SphereGeometry(2900,40,20),new T.ShaderMaterial({
  uniforms:{haze:{value:scene.fog.color},zenith:{value:new T.Color(0x4583c1)},clouds:{value:art.clouds},
    west:art.west,woods:art.woods},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 haze,zenith;uniform sampler2D clouds;uniform float west,woods;
  void main(){
    vec3 ray=normalize(dir);float h=max(0.,ray.y);
    vec3 color=mix(haze,zenith,pow(clamp(h*1.7,0.,1.),.65));
    float azimuth=atan(ray.x,-ray.z)/6.2831853;
    float u=1.-abs(fract(azimuth*2.+.15)*2.-1.);
    vec3 sky=texture2D(clouds,vec2(.02+u*.96,.513+.47*clamp((h-.035)/.493,0.,1.))).rgb;
    float sun=max(0.,dot(ray,normalize(vec3(-.69,1.,.51))));
    float weight=smoothstep(.01,.18,h)*(1.-smoothstep(.48,.78,h));
    color=mix(color,sky,west*weight*(.92-.52*woods));
    color+=west*vec3(1.,.86,.64)*(.32*pow(sun,21.)+2.7*pow(sun,821.));
    gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  }`
}));
scene.add(dome);
function resize(){
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true;
}
const itemMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const floorMat=art.floor,riverMat=art.river,roadMat=art.road;
function geometry(positions,colors,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(indices)g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const models={};
for(const [name,{p,c,f}] of Object.entries(kit)){
  const pos=[],rgb=[],palette=c.map(h=>new T.Color('#'+h));
  for(let i=0;i<f.length;i+=4){
    const tint=palette[f[i+3]];
    for(let j=0;j<3;j++){
      const k=f[i+j]*3;
      pos.push(p[k],p[k+1],p[k+2]);
      rgb.push(tint.r,tint.g,tint.b);
    }
  }
  models[name]=geometry(pos,rgb);
}
const boxGeo=new T.BoxGeometry(),mats=new Map();
function material(color){
  if(color==='shale')return art.shale;
  if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
  return mats.get(color);
}
function box(group,color,x,y,z,w,h,d,angle=0){
  const m=new T.Mesh(boxGeo,material(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;
  m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
const underground=westernUnderground(T,west,scenery,box,hash);
const outside=new T.Group(),inside=underground.inside,buildings=new T.Group(),flora=new T.Group();
scene.add(outside,inside);outside.add(buildings,flora,scenery.outside);
const player={x:0,z:0,yaw:0,pitch:.42,dist:36};
const rad=Math.PI/180;
let cave=false,walking=false,editing=false,dirty=true,near=[],pickable=[],action=null;
let area=null;
const guide=walkGuide(route,player,valid);
const runner=westernRunner(T,scene,player,surface,valid,()=>{dirty=true;});
let lastX=1e5,lastZ=1e5;
function batch(parent,items,pick=false){
  const groups=new Map();
  for(const p of items){
    if(!groups.has(p.mesh))groups.set(p.mesh,[]);
    groups.get(p.mesh).push(p);
  }
  const dummy=new T.Object3D();
  for(const [key,list] of groups){
    const mesh=new T.InstancedMesh(models[key],itemMat,list.length);
    mesh.castShadow=mesh.receiveShadow=true;
    for(const [i,p] of list.entries()){
      dummy.position.set(p.x,(p.level?.95:p.y??land.ground(p.x,p.z))+(p.dy||0),p.z);
      dummy.rotation.y=(p.yaw||0)*rad;
      if(Array.isArray(p.size))dummy.scale.set(...p.size);
      else dummy.scale.setScalar(p.size||1);
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    }
    if(pick){mesh.userData.items=list;pickable.push(mesh);}
    parent.add(mesh);
  }
}
function empty(group){
  for(const c of group.children)c.dispose?.();
  group.clear();
}
const landColors=Object.fromEntries(Object.entries(habitats).map(([id,h])=>[id,new T.Color('#'+h[2])]));
const beach=new T.Color(0xf1d594),stone=new T.Color(0x897a68),snow=new T.Color(0xe4eff5),scree=new T.Color(0x655756);
const waterDeep=new T.Color(0x197e95),waterBright=new T.Color(0x6cd9c8);
const meadowColors={
  greenhollow:[new T.Color(0x769743),new T.Color(0xb9b560)],
  silk:[new T.Color(0x61894b),new T.Color(0x90ae59)],
  whisperwood:[new T.Color(0x344f40),new T.Color(0x62764a)]
};
const tiles=new Map(),tileSize=200;
function tileAt(x,z){
  const tile=new T.Group(),pos=[],rgb=[],wp=[],wc=[],faces=[],wet=[];
  // Match the stream and the narrow bench above the orchard to the
  // two-metre triangles in the live game.
  const fine=land.brook.fineTile(x+100,z+100);
  const unit=fine?2:land.step;
  const c=new T.Color(),stride=tileSize/unit+1;
  for(let j=0;j<stride;j++)for(let i=0;i<stride;i++){
    const u=x+i*unit,v=z+j*unit,k=land.index(u,v);
    const y=fine?land.ground(u,v):land.height[k],w=land.water[k],reg=land.zone(u,v),d=land.coast[k];
    const variation=noise(u,v,37)*.13+hash(u,v)*.1+noise(u,v,94)*.21;
    c.copy(landColors[reg?.id]||beach);
    if(!reg?.steep&&d<93)c.lerp(beach,ease((90-d)/39));
    if(reg?.steep&&d<52)c.lerp(stone,.78);
    if(land.bank[k]<11)c.lerp(stone,.53);
    if(y>290&&reg?.id==='cinder')c.lerp(scree,.7);
    if(y>375&&reg?.id==='frostpeak')c.lerp(snow,.78);
    if(land.road[k]<7)c.lerp(beach,.24);
    const tones=meadowColors[reg?.id];
    if(tones)c.lerpColors(tones[0],tones[1],country.swath(u,v));
    c.multiplyScalar(.72+variation);
    pos.push(u,y,v);rgb.push(c.r,c.g,c.b);
    wp.push(u,w,v);
    c.copy(waterDeep).lerp(waterBright,.13+variation*.6+.48*ease(1-(w-y)/2.4));
    wc.push(c.r,c.g,c.b);
    if(i&&j){
      const a=i+j*stride,b=a-1,d=a-stride,e=d-1;
      faces.push(e,b,d,b,a,d);
      if([a,b,d,e].some(q=>pos[q*3+1]<wp[q*3+1]+.05))wet.push(e,b,d,b,a,d);
    }
  }
  const ground=new T.Mesh(geometry(pos,rgb,faces),floorMat);
  ground.receiveShadow=true;tile.add(ground);
  if(wet.length)tile.add(new T.Mesh(geometry(wp,wc,wet),riverMat));
  outside.add(tile);return tile;
}
function streamTiles(){
  const cx=Math.floor(player.x/tileSize),cz=Math.floor(player.z/tileSize);
  if(cx===tiles.cx&&cz===tiles.cz)return;
  tiles.cx=cx;tiles.cz=cz;
  const keep=new Set();
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    const x=(cx+i)*tileSize,z=(cz+j)*tileSize,key=x+','+z;
    keep.add(key);
    if(!tiles.has(key))tiles.set(key,tileAt(x,z));
  }
  for(const [key,tile] of tiles)if(!keep.has(key)){
    for(const m of tile.children)m.geometry.dispose();
    outside.remove(tile);tiles.delete(key);
  }
}
// Follow the supporting terrain triangles, yielding to the actual village
// lanes on a site pad. Additional narrow trails never re-grade the island.
for(const r of [...map.roads,...trails,...route.tracks]){
  const pos=[],indices=[],rgb=[],profile=[],tint=new T.Color();
  let previous=null,station=0;
  for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[u,v]=r.points[i],d=Math.hypot(u-x,v-z);
    if(d<.001)continue;
    const steps=Math.ceil(d/(r.foot?1.1:1.75));
    for(let j=0;j<=steps;j++){
      const a=mix(x,u,j/steps),b=mix(z,v,j/steps);
      const western=west.inWest(a,b),toSite=western?country.clearing(a,b):60;
      const limit=r.foot?9.5:15.15;
      const deck=land.deck(a,b);
      if(toSite<limit||deck!=null&&land.ground(a,b)<deck-.31){previous=null;continue;}
      const start=pos.length/3,scale=ease((toSite-limit)/17);
      const w=country.width(r)*(.51+scale*.49);
      const h=western?.022+.016*scale:.068;
      const forest=land.zone(a,b)?.id==='whisperwood';
      for(let t=-2;t<=2;t++){
        const edge=western?1+.068*Math.cos(a*1.2+b*.95+t*.97):1;
        const xx=a+(v-z)*t*.5*w*edge/d,zz=b-(u-x)*t*.5*w*edge/d;
        pos.push(xx,land.ground(xx,zz)+h,zz);
        profile.push(t*.5*w*edge,r.foot?1:0,station+j*d/steps,t*.5);
        tint.set(forest?0x92724d:r.foot?0xb08e67:0xc9a16c);
        tint.multiplyScalar((Math.abs(t)===2?.76:1)*(.87+hash(Math.floor(a*2)+t,Math.floor(b*2))*.21));
        rgb.push(tint.r,tint.g,tint.b);
      }
      if(previous!=null)for(let t=0;t<4;t++){
        const k=previous+t,m=start+t;
        indices.push(k,m,k+1,k+1,m,m+1);
      }
      previous=start;
    }
    station+=d;
  }
  const ribbon=new T.Mesh(geometry(pos,rgb,indices),roadMat);
  ribbon.geometry.setAttribute('roadProfile',new T.Float32BufferAttribute(profile,4));
  ribbon.receiveShadow=true;outside.add(ribbon);
}
for(const b of map.bridges){
  if(b.road==='West road')continue;
  const span=new T.Group();
  span.position.set(b.x,b.deck,b.y);span.rotation.y=-b.angle;outside.add(span);
  const long=b.river==='Blackrift',edge=long?0x756b62:0x805136;
  box(span,edge,0,-.44,0,b.length,1.12,9.5);
  for(const side of [-1,1]){
    box(span,edge,0,1.05,side*4.44,b.length,.32,.27);
    for(let x=3-b.length/2;x<b.length/2;x+=8)box(span,edge,x,.58,side*4.44,.43,1.61,.43);
    for(let x=18-b.length/2;x<b.length/2;x+=29)
      box(span,edge,x,-25,side*3.48,long?5:1.55,49,1.88);
  }
}
// Greymist ends on the cliff face.
const [fallX,fallZ]=map.rivers.find(r=>r.name==='Greymist').points.at(-1);
for(let j=0;j<12;j++)box(outside,j%2?0x79d5dc:0xabe7df,fallX+j*7-39,35,fallZ,7,74,14+j%3);
const solids={Beacon:2.7,Market:1.55,Crag:2.16,Well:1.71,Cottage:3.4,Lodge:3.35,Manor:3.51,Keep:3.42,SunTower:3.2,Prison:3.4,Bell:1.1,
  Vat:1.14,Barrel:.57,Crate:.68,Mill:2.41,Cart:1.26,Wagon:1.28,Wreck:2,Oak:.48,Elder:1.1,
  Birch:.23,Fir:.39,Palm:.34,Boulder:1.41,Ice:1.25,Basalt:1.34,Sandstone:1.25};
function streamScenery(force=false){
  const {x,z}=player;
  if(!force&&Math.hypot(lastX-x,lastZ-z)<28)return;
  lastX=x;lastZ=z;
  const close=pieces.filter(p=>!p.retired&&!p.west&&Math.hypot(p.x-x,p.z-z)<820);
  empty(buildings);empty(flora);pickable=[];
  batch(buildings,close,true);
  const plants=[],local=anchors.filter(a=>Math.hypot(a.x-x,a.z-z)<650);
  function open(u,v,r=0){
    return !local.some(g=>Math.hypot(u-g.x,v-g.z)<g.r*.77+r);
  }
  for(let i=Math.floor((x-483)/9);i<=(x+483)/9;i++)for(let j=Math.floor((z-483)/9);j<=(z+483)/9;j++){
    const u=(i+hash(i,j)*.91)*9,v=(j+hash(j,i+11)*.91)*9;
    const d=Math.hypot(x-u,z-v),h=hash(i+3,j-4);
    if(d>470||d>270&&h>.32)continue;
    const reg=land.zone(u,v);
    if(!reg||west.inWest(u,v)||land.ground(u,v)<land.sea(u,v)+.5||!open(u,v,1.3))continue;
    const k=land.index(u,v),[,,,tree,count,rock]=habitats[reg.id];
    if(land.road[k]<10||land.bank[k]<8||land.deck(u,v)!=null)continue;
    const s=hash(j+799,i-3),cluster=noise(u,v,69);
    if(tree&&hash(j,i)<.0081*count*(.25+1.6*cluster)){
      plants.push({mesh:tree,x:u,z:v,size:(.7+s*.91)*(d>270?1.34:1),yaw:360*h});
    }else if(h<.071||!tree&&h<.25||land.coast[k]<40&&reg.steep){
      const b=(reg.steep&&land.coast[k]<40?3.5:rock?1.5:.75)*(.37+hash(i+43,j)*1.13);
      plants.push({mesh:rock||'Boulder',x:u,z:v,size:[b,b*(.38+2*s),b],yaw:360*s});
    }
  }
  // Ground cover is kept close to the camera. All scattering is world-locked.
  for(let i=Math.floor(x)-65;i<x+65;i+=2)for(let j=Math.floor(z)-65;j<z+65;j+=2){
    const u=Math.floor(i/2)*2,v=Math.floor(j/2)*2,h=hash(u,v);
    if(h>.35||Math.hypot(x-u,z-v)>62)continue;
    const reg=land.zone(u,v),k=land.index(u,v);
    if(!reg||west.inWest(u,v)||land.road[k]<7||land.bank[k]<6||land.coast[k]<16)continue;
    const field=reg.id==='goldenreach'||reg.id==='meadows';
    const barren=!habitats[reg.id][3]||['stonegrave','frostpeak','rimewatch'].includes(reg.id);
    const mesh=barren||land.coast[k]<61?'Boulder':field?'Wheat':h<.075?'Flowers':'Fern';
    if(!open(u,v,-4)&&mesh!=='Flowers')continue;
    if(mesh==='Boulder'&&h>.065)continue;
    plants.push({mesh,x:u+h*2,z:v+hash(v,u),size:mesh==='Boulder'?.058+h*1.63:.58+h*2.7,yaw:h*950});
  }
  batch(flora,plants);
  near=close.concat(plants).filter(p=>(solids[p.mesh]||['Rampart','Curtain','Fence'].includes(p.mesh))&&
    Math.hypot(p.x-x,p.z-z)<95);
}

const towns=new Map(anchors.map(a=>[a.id,a]));
const routeNames={greenhollow:'Greenhollow · Brackenford',silk:'Silkwood · Dyers’ yard',
  whisperwood:'Deepwood · Greenward Lodge',roots:'Deepwood · Root Room'};
const destinations=[
  ['Western route',route.stops.map(({id,name})=>({id,name:routeNames[id]||name}))],
  ['Side paths',anchors.filter(a=>west.sites.has(a.id)&&!route.stops.some(s=>s.id===a.id))],
  ['Underground',[{id:'hollowbank',name:'Hollowbank · High track'},{id:'sluice',name:'Hollowbank · Lower walk'},
    {id:'webs',name:'Silkwood · Inside the den'}]],
  ['Other regions',map.zones.filter(z=>!west.sites.has(z.id)).map(z=>({id:z.id,name:z.name+(z.town&&z.town.name!==z.name?' · '+z.town.name:'')}))],
  ['Other locations',anchors.filter(a=>!west.sites.has(a.id)&&!map.zones.some(z=>z.id===a.id))],
  ['Other bridges',map.bridges.map((b,i)=>({id:'bridge'+i,name:b.river+' · '+b.road+' bridge'})).filter(b=>!west.sites.has(b.id))]
];
const entries=destinations.flatMap(([,places])=>places);
map.bridges.forEach((b,i)=>towns.set('bridge'+i,{id:'bridge'+i,x:b.x,z:b.y,r:63}));
const aliases={brackenford:'greenhollow',town:'greenhollow',dyers:'silk',silkwood:'silk',winterlock:'stonegrave',
  deepwood:'whisperwood',lodge:'whisperwood',oakheart:'oak',emberfang:'cinder',caves:'hollowbank'};
let returnPoint=null,noticeTimer;
function notice(text){
  clearTimeout(noticeTimer);
  $('notice').textContent=text;
  if(text)noticeTimer=setTimeout(()=>{$('notice').textContent='';},2900);
}
function travel(id,write=true,position=null){
  notice('');
  id=Object.hasOwn(aliases,id)?aliases[id]:String(id||'');
  const field=id.startsWith('field-')&&fields.sites.get(id.slice(6));
  if(!field&&!entries.some(a=>a.id===id))id='wagon';
  guide.stop();
  returnPoint=null;
  if(editing)editMode();
  cave=['hollowbank','sluice','webs','roots'].includes(id)?id:false;
  area=underground.open(cave);
  inside.visible=!!cave;outside.visible=!cave;
  const start=field?{...field.approach,yaw:field.yaw*rad,pitch:.16,dist:17}:west.spawn(id);
  walking=!!(area||start);dirty=true;
  climbing=null;
  player.footY=field?.height;
  const g=towns.get(id);
  if(area){
    const [x,z,yaw,pitch]=area.start;
    Object.assign(player,{x,z,yaw,pitch,dist:4.7});
  }else if(start){
    Object.assign(player,position||start);
  }else{
    const capital=id==='bellhaven',large=g.r>=50;
    Object.assign(player,{x:g.x,z:g.z,yaw:-.31,pitch:large?.54:.44,dist:capital?168:large?92:39});
    if(g.r<30)Object.assign(player,{yaw:.08,pitch:.52,dist:19});
    if(['nightwood','obsidian','rimewatch','ashfall'].includes(id))
      Object.assign(player,{yaw:.01,pitch:.38,dist:23});
    if(['frostpeak','canopy'].includes(id))
      Object.assign(player,{yaw:.09,pitch:.41,dist:26});
    if(['boars','birch','moths','sleeper'].includes(id))
      Object.assign(player,{yaw:0,pitch:.19,dist:13});
    if(id==='saltwind')Object.assign(player,{yaw:-.47,pitch:.47,dist:32});
    if(id==='stonegrave')Object.assign(player,{yaw:.14,pitch:.41,dist:54});
    if(['quay','landing','copperquay'].includes(id))Object.assign(player,{yaw:2.66,pitch:.43,dist:55});
    if(id==='obsidian')Object.assign(player,{yaw:.21,pitch:.42,dist:61});
    if(id==='millwheel')Object.assign(player,{yaw:.17,pitch:.59,dist:32});
    if(id==='cinder')Object.assign(player,{yaw:.28,pitch:.7,dist:188});
    if(id.startsWith('bridge'))Object.assign(player,{yaw:Math.PI*.36-map.bridges[+id.slice(6)].angle,pitch:.44,dist:115});
  }
  if(!cave){streamTiles();streamScenery(true);scenery.show(player,walking?0:player.dist,true);}
  runner.reset();cameraHeight=null;
  $('target').value=field?field.zone:id;
  if(write)history.replaceState(null,'','#'+id);
}
function descend(id){
  const entry={...player};
  travel(id);
  returnPoint=entry;
}
function surface(x,z){
  if(climbing&&x===player.x&&z===player.z)return player.footY;
  if(area)return area.height(x,z);
  return land.deck(x,z,walking?player.footY:undefined)??bodies.floor(x,z,Math.max(land.ground(x,z),land.sea(x,z)));
}
function valid(x,z,fromX=player.x,fromZ=player.z){
  if(area)return area.valid(x,z);
  if(Math.abs(x)>6400||Math.abs(z)>6400)return false;
  if(!walking)return true;
  if(bodies.blocked(x,z,undefined,player.footY))return false;
  if(land.deck(x,z)==null&&land.sea(x,z)>land.ground(x,z)+.71)return false;
  if(Math.abs(surface(x,z)-surface(fromX,fromZ))>1.16)return false;
  for(const p of near){
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx)+Math.abs(dz)>15)continue;
    if(['Curtain','Rampart','Fence'].includes(p.mesh)){
      const a=p.yaw*rad,c=Math.cos(a),s=Math.sin(a),f=p.mesh==='Fence';
      if(Math.abs(c*dx-s*dz)<(f?2.16:5.17)&&Math.abs(dx*s+dz*c)<(f?.26:1.04))return false;
    }else if(Math.hypot(dx,dz)<solids[p.mesh]*p.size+.2&&
      Math.hypot(dx,dz)<Math.hypot(fromX-p.x,fromZ-p.z))return false;
  }
  return true;
}
function toggleCamera(){
  climbing=null;
  guide.stop();
  if(!walking&&!cave){
    const {x,z}=player;
    for(let i=0;i<420;i++){
      const u=x+Math.sin(i*2.4)*i*.12,v=z+Math.cos(i*2.4)*i*.12;
      if(!bodies.blocked(u,v)&&!near.some(p=>Math.hypot(u-p.x,v-p.z)<(solids[p.mesh]||3)*p.size+1.6)&&
          (land.deck(u,v)!=null||land.ground(u,v)>land.sea(u,v))){
        player.x=u;player.z=v;break;
      }
    }
  }
  walking=!walking;player.pitch=walking?.04:.51;
  runner.reset();cameraHeight=null;
  if(editing)editMode();
}
const temperatures={
  greenhollow:[0xf6e3ba,0x498cce,0xffefd0,0xfffaeb,0xe2c9b2,.0042,3.54,1.93],
  silk:[0xc7e3dd,0x5099bf,0xffefd5,0xe4f6ff,0xd7d1ef,.0057,3.83,1.96],
  whisperwood:[0x789f96,0x406d72,0xffdf96,0xbfdfd8,0x84729f,.0112,3.67,1.72]
};
const effects=[0,1,2].map(()=>{
  const light=new T.PointLight(0xffaf69,0,8);
  outside.add(light);
  return light;
});
const lights=[];
for(const p of west.placed){
  if(p.mesh==='Campfire')lights.push([p,0,.59,0,0xff8a39,19]);
  if(p.mesh==='Candles')lights.push([p,0,.45,0,0xffad5b,5.1]);
  if(['Lodge','Translator','Open house','Dye house'].includes(p.mesh))lights.push([p,0,2.38,.22,0xffcf83,12]);
  if(p.mesh==='Lantern')lights.push([p,0,2.57,.82,0xffc073,7.37]);
  if(p.mesh==='Elder')lights.push([p,0,1.84,-1,0x64deb9,6.64]);
}
function atmosphere(id,x,z,now){
  // Ease the change from golden pasture to the shadowed cedar forest across
  // a band of adjacent survey cells, including when walking backwards.
  const hot=['cinder','obsidian','ashfall'].includes(id);
  const oldForest=id==='nightwood',cool=cave==='webs'||cave==='roots';
  const base=cave?[cool?0x2d3747:0x544c49,0x25263b,0xffcf8a,0xb6cff1,0xa98aa9,.026,cool?.19:2.46,cool?.79:1.04]:
    [oldForest?0x75948d:hot?0xe4ac87:id==='stonegrave'?0xdde8fa:0xc9e1eb,hot?0xaa635d:0x4583c1,
      0xffedc8,0xfff9f0,0xb7afca,oldForest?.006:id==='greymist'?.009:.00189,2.1,oldForest?1.09:1.66];
  const colors=[scene.fog.color,dome.material.uniforms.zenith.value,sun.color,sky.color,sky.groundColor];
  colors.forEach(c=>c.setRGB(0,0,0));
  const color=new T.Color();
  scene.fog.density=sky.intensity=sun.intensity=art.west.value=art.woods.value=0;
  const add=(zone,weight)=>{
    const tint=temperatures[zone]||base;
    colors.forEach((c,i)=>c.add(color.set(tint[i]).multiplyScalar(weight)));
    scene.fog.density+=tint[5]*weight;sun.intensity+=tint[6]*weight;sky.intensity+=tint[7]*weight;
    if(temperatures[zone])art.west.value+=weight;
    if(zone==='whisperwood')art.woods.value+=weight;
  };
  if(cave)add(null,1);
  else{
    const weights=new Map();
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const key=land.zone(x+i*15,z+j*15)?.id;
      weights.set(key,(weights.get(key)||0)+(4-Math.abs(i))*(4-Math.abs(j))/256);
    }
    for(const [key,w] of weights)add(key,w);
    if(!walking)scene.fog.density*=mix(1,.31,ease(player.dist/254));
    const sources=lights.filter(([p])=>Math.abs(p.x-x)+Math.abs(p.z-z)<30);
    const dist=([p])=>(p.x-x)**2+(p.z-z)**2;
    sources.sort((a,b)=>dist(a)-dist(b));
    for(let i=0;i<effects.length;i++){
      const light=effects[i];
      if(!sources[i]){light.intensity=0;continue;}
      const [p,u,v,w,c,power]=sources[i],angle=p.yaw*rad;
      light.position.set(p.x+u+w*Math.sin(angle),p.y+v,p.z+w*Math.cos(angle));
      light.color.set(c);
      light.intensity=power*ease((25-Math.sqrt(dist(sources[i])))/10)*(1+.051*Math.sin(now*.009+i*3));
    }
  }
}
function updateLabels(now){
  const {x,z}=player,reg=land.zone(x,z);
  const field=!cave&&fields.nearest(x,z);
  const a=cave?null:anchors.find(g=>Math.hypot(g.x-x,g.z-z)<g.r+16);
  const theme=cave?'cave':(reg?.id||'sea');
  atmosphere(theme,x,z,now);
  const bridge=!area&&land.deck(x,z)!=null&&Math.hypot(x-map.bridges[0].x,z-map.bridges[0].y)<87;
  $('region').textContent=cave?(cave==='webs'?'Silkwood':cave==='roots'?'Deepwood':'Greenhollow'):'Aldmere   /   '+(reg?.name||'Open sea');
  $('name').textContent=cave?(cave==='webs'?'Spider den':cave==='roots'?'Root Room':'Hollowbank Caves'):
    bridge?'West road bridge':localInk.district(x,z)?.name||a?.name||field?.label||country.verge(x,z,true)||reg?.biome||'Outer waters';
  $('where').textContent=cave?area.label(x,z):walking?'':Math.abs(Math.round(x))+(x<0?' W　':' E　')+Math.abs(Math.round(z))+(z<0?' N　':' S　')+Math.round(surface(x,z))+' m';
  $('camera').textContent=walking?'Fly':'Walk';
  $('mode').hidden=!!cave||walking;
  $('compass').style.transform='rotate('+player.yaw+'rad)';
  $('guide').hidden=!!cave||!walking||!west.inWest(x,z);
  if(!$('guide').hidden){
    const q=guide.read();
    $('bearing').style.transform='rotate('+(player.yaw-q.heading)+'rad)';
    $('bearing').style.visibility=q.stop||q.away?'visible':'hidden';
    $('range').textContent=q.blocked?'Way blocked':q.stop||q.away?
      (q.away?'Rejoin':'Next')+' · '+Math.round(q.distance)+' m':'Beneath the oak';
    $('next').textContent=q.away?'Western path':q.stop?.name||'Root Room';
    $('follow').textContent=guide.active?'Pause · R':'Follow · R';
    $('follow').hidden=!q.canFollow;
  }
  action=null;
  let label='';
  const offer=(text,fn)=>{label=text+'  ·  E';action=fn;};
  if(cave){
    if(cave==='sluice'&&z>-0.92&&z<3.19)offer(underground.drained?'Raise water':'Drain sluice',()=>{underground.drain();dirty=true;});
    else if(cave==='webs'&&x>18&&z< -14)offer('Exit to Moth Glade',()=>travel('moths'));
    else offer('Return outside',()=>travel(area.exit,true,returnPoint));
  }else if(walking&&['dry','spring','spiders'].includes(a?.id)&&Math.hypot(x-a.x,z-a.z)<12&&z>a.z-2)
    offer('Enter '+(a.id==='spiders'?'spider den':'Hollowbank'),()=>descend({dry:'hollowbank',spring:'sluice',spiders:'webs'}[a.id]));
  else if(walking&&a?.id==='oak'&&Math.hypot(x-a.x+2.87,z-a.z-.443)<4.4)
    offer('Descend into the Root Room',()=>descend('roots'));
  else if(walking&&field&&fields.offer(x,z,bodies.blocked,player.footY))offer(field.node.prompt,()=>{
    const result=fields.take(field);
    if(!result)return;
    notice(result);
    if(field.node.kind==='chest')bodies.refresh();
    scenery.show(player,0,true);dirty=true;
  });
  if(climbing){label='Climb · W     Descend · S';action=null;}
  $('prompt').textContent=label;
  $('prompt').style.pointerEvents=label?'auto':'none';
}
$('prompt').onclick=()=>action?.();
$('camera').onclick=()=>{toggleCamera();dirty=true;};
function follow(){
  if(!walking||cave||!west.inWest(player.x,player.z))return;
  if(guide.active)guide.stop();else guide.start();
  dirty=true;
}
$('follow').onclick=follow;
let hintTimer;
$('quiet').onclick=e=>{
  const hidden=document.body.classList.toggle('clear');
  clearTimeout(hintTimer);
  $('restoreHint').hidden=!hidden||!e.detail;
  if(!$('restoreHint').hidden)hintTimer=setTimeout(()=>$('restoreHint').hidden=true,2100);
};
if(parent!==window){
  $('playHand').hidden=true;
  $('leave').hidden=false;
  $('leave').onclick=()=>parent.postMessage('aldmere.closeWalk','*');
}
// The scenery walk has no combat or stamina. It does use the world's
// actual ladder sockets, including the pull-up over each top rung.
let climbing;
function onLadder(f,dt){
  if(!walking||area||!f)return false;
  const p=player;
  if(!climbing){
    climbing=land.brook.grip(p.x,p.footY??surface(p.x,p.z),p.z,-Math.sin(p.yaw),-Math.cos(p.yaw),f<0);
    if(!climbing)return false;
  }
  const {base,u,top,end,at}=climbing;
  const h=(p.footY??surface(p.x,p.z))-base.y+dt*f*2.85;
  const [x,z]=at(h),[a,b]=base.loc(u,end);
  const t=ease(clamp((h-top+1.191)/1.191,0,1));
  p.x=mix(x,a,t);p.z=mix(z,b,t);
  p.footY=base.y+Math.min(top,h);
  if(h>=top&&f>0||p.footY<=land.ground(p.x,p.z)+.053&&f<0){
    climbing=null;
    p.footY=surface(p.x,p.z);
  }
  return true;
}
const keys=new Set();
let cameraHeight=null;
function frame(now){
  const dt=Math.min(.09,(now-(frame.last||now))/1000);frame.last=now;
  const beforeX=player.x,beforeZ=player.z;
  const key=k=>+keys.has(k);
  const f=key('KeyW')-key('KeyS'),s=key('KeyD')-key('KeyA');
  const sprint=key('ShiftLeft')||key('ShiftRight');
  if(!dialog.open&&!document.hidden){
    if(onLadder(f,dt)||climbing){
      guide.stop();dirty=true;
    }else if(f||s){
      guide.stop();
      const d=(walking?4.7:cave?9:Math.max(22,player.dist*.9))*dt*(sprint?3:1)/Math.hypot(f,s);
      const n=Math.max(1,Math.ceil(d/(walking?.131:.5))),c=Math.cos(player.yaw),v=Math.sin(player.yaw);
      for(let i=0;i<n;i++){
        const x=player.x+(s*c-f*v)*d/n,z=player.z-(f*c+s*v)*d/n;
        if(valid(x,z)){player.x=x;player.z=z;}
        else if(valid(x,player.z))player.x=x;
        else if(valid(player.x,z))player.z=z;
        if(walking&&!area)player.footY=surface(player.x,player.z);
      }
      dirty=true;
    }
    const turn=key('ArrowLeft')-key('ArrowRight'),tilt=key('ArrowDown')-key('ArrowUp');
    if(turn||tilt){
      guide.look();player.yaw+=turn*dt*1.83;
      player.pitch=clamp(player.pitch+tilt*dt*1.24,walking?-1.35:.045,1.52);dirty=true;
    }
    if(!climbing&&guide.update(dt,sprint))dirty=true;
  }
  if(dirty||!dialog.open&&!document.hidden&&(walking&&runner.active()||now-(frame.draw||0)>100)){
    frame.draw=now;
    if(!cave){streamTiles();streamScenery();scenery.show(player,walking?0:player.dist);}
    const {x,z,yaw,pitch,dist}=player;
    const floor=surface(x,z);
    player.footY=walking&&!area?floor:undefined;
    if(!walking||cameraHeight==null||Math.abs(cameraHeight-floor)>1)cameraHeight=floor;
    else cameraHeight=mix(cameraHeight,floor,1-Math.exp(-dt*21));
    const y=cameraHeight+(walking?1.7:2.2);
    const focus=new T.Vector3(x,y,z);
    const aim=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    const following=runner.show(camera,walking,area,cameraHeight,dt,x-beforeX,z-beforeZ,
      walking&&!area&&runner.active()?fields.nearest(x,z,2):null);
    if(walking&&!following){
      camera.position.copy(focus);camera.lookAt(focus.clone().sub(aim));
    }else if(!walking){
      let range=dist;
      if(cave){
        for(let i=1;i<dist;i+=.3)if(!area.valid(x+aim.x*i,z+aim.z*i)||aim.y*i>3.1){
          range=Math.max(.7,i-.45);break;
        }
      }
      camera.position.copy(focus).addScaledVector(aim,range);
      if(!cave)camera.position.y=Math.max(camera.position.y,surface(camera.position.x,camera.position.z)+1.4);
      camera.lookAt(focus);
    }
    dome.position.copy(camera.position);sun.target.position.copy(focus);
    sun.position.set(x-70,y+106,z+47);
    art.time.value=now*.001;
    updateLabels(now);renderer.render(scene,camera);dirty=false;
  }
  requestAnimationFrame(frame);
}

// The atlas and the ground share the exact same cell lookup.
const atlas=$('atlas'),ctx=atlas.getContext('2d'),dialog=$('travel');
let localMap=true;
const localBounds={x:-5900,z:-4290,w:3210};
const origin=()=>localMap?localBounds:{x:-map.half,z:-map.half,w:map.half*2};
let lastDestination='wagon';
function mapOptions(){
  const target=$('target'),layer=localMap&&$('fieldLayer').value;
  const previous=target.value;
  if(previous&&!previous.startsWith('field-'))lastDestination=previous;
  target.replaceChildren();
  const options=(label,items)=>{
    const g=document.createElement('optgroup');g.label=label;
    for(const a of items)g.append(new Option(a.name,a.id));
    target.append(g);
  };
  if(layer){
    const choices=[];
    for(const site of fields.sites.values()){
      if(site.node?.kind!==layer)continue;
      const d=Math.round(Math.hypot(site.x-player.x,site.z-player.z));
      const tag=fields.spent.has(site.id)?'✓ ':'';
      choices.push({id:'field-'+site.id,name:tag+site.label+' · '+d+' m',d});
    }
    choices.sort((a,b)=>a.d-b.d);
    options('Distance from you',choices);
    if(choices.some(a=>a.id===previous))target.value=previous;
  }else{
    for(const [name,places] of destinations)options(name,places);
    const here=cave||[...west.sites.values()].find(g=>Math.hypot(g.x-player.x,g.z-player.z)<42)?.id;
    target.value=here||lastDestination;
  }
  $('go').disabled=target.disabled=!target.options.length;
  $('go').textContent=layer?'Visit site':'Travel';
  drawAtlas();targetInfo();
}
function drawAtlas(){
  $('fieldLayer').hidden=!localMap;
  const layer=$('fieldLayer').value;
  const pouch=Array.from(fields.pouch,([item,count])=>item+' × '+count);
  $('pack').textContent=pouch.length?'This walk  ·  '+pouch.join('   ·   '):'';
  $('scope').textContent=localMap?'Whole island':'Western route';
  $('atlasTitle').textContent=localMap?'Western route':'Island atlas';
  $('districts').textContent=localMap?'3 regions · '+(route.length/1000).toFixed(1)+' km':map.zones.length+' regions';
  const bounds=origin(),scale=atlas.width/bounds.w;
  const toMap=x=>(x-bounds.x)*scale,toZ=z=>(z-bounds.z)*scale;
  ctx.fillStyle='#193c42';ctx.fillRect(0,0,780,780);
  for(let j=0;j<map.n;j++)for(let i=0;i<map.n;i++){
    const x=i*map.step-map.half,z=j*map.step-map.half;
    if(localMap&&(x<bounds.x-map.step||z<bounds.z-map.step||x>bounds.x+bounds.w||z>bounds.z+bounds.w))continue;
    const r=land.zone(x,z);
    if(!r)continue;
    ctx.fillStyle=r.color;
    ctx.fillRect(Math.floor(toMap(x)),Math.floor(toZ(z)),Math.ceil(map.step*scale)+1,Math.ceil(map.step*scale)+1);
  }
  for(const list of [[...map.roads,...trails],map.rivers])for(const r of list){
    ctx.beginPath();for(const [x,z] of r.points)ctx.lineTo(toMap(x),toZ(z));
    ctx.strokeStyle=r.width?'#36849d':'#69482a';ctx.lineWidth=(r.width||22)*scale;ctx.stroke();
  }
  ctx.textAlign='center';ctx.font='600 13px system-ui';ctx.lineWidth=3;
  if(localMap){
    localInk.sketch(ctx,{x:bounds.x+bounds.w*.5,z:bounds.z+bounds.w*.5},1/scale,atlas.width*.5);
    ctx.beginPath();ctx.setLineDash([5,4]);
    for(const track of route.tracks.filter(t=>t.branch)){
      const [x,z]=track.points[0];
      ctx.moveTo(toMap(x),toZ(z));
      for(const [u,v] of track.points)ctx.lineTo(toMap(u),toZ(v));
    }
    ctx.lineWidth=2.5;ctx.strokeStyle='#473b23';ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();
    for(const b of route.blocks)ctx.lineTo(toMap(b.x),toZ(b.z));
    ctx.lineWidth=7;ctx.strokeStyle='#403422';ctx.stroke();
    ctx.strokeStyle='#ffdd8f';ctx.lineWidth=3;ctx.stroke();
    const diamonds=[];
    if(layer)for(const site of fields.sites.values()){
      if(site.node?.kind!==layer)continue;
      const x=toMap(site.x),z=toZ(site.z);
      diamonds.push([x,z]);
      if($('target').value==='field-'+site.id){
        ctx.beginPath();ctx.arc(x,z,17,0,Math.PI*2);
        ctx.strokeStyle='#7d4925';ctx.lineWidth=7;ctx.stroke();
        ctx.strokeStyle='#fff4a8';ctx.lineWidth=3;ctx.stroke();
      }
      ctx.fillStyle=fields.spent.has(site.id)?'#758878':'#fff5b8';
      ctx.lineWidth=3;ctx.strokeStyle='#152a25';
      ctx.beginPath();ctx.moveTo(x,z-10);ctx.lineTo(x+8,z);ctx.lineTo(x,z+10);ctx.lineTo(x-8,z);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.font='600 19px system-ui';
    for(const [id,g] of west.sites){
      const x=toMap(g.x),y=toZ(g.z);
      ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#ffdf99';ctx.fill();
      ctx.lineWidth=2;ctx.strokeStyle='#162b23';ctx.stroke();
      const label=route.stops.find(s=>s.id===id)?.name||towns.get(id).name;
      let dy=['birch','silk','sleeper','den','raiders'].includes(id)?26:-16;
      const width=ctx.measureText(label).width*.5+11;
      const occupied=d=>diamonds.some(([u,v])=>Math.abs(u-x)<width&&Math.abs(v-y-d+6)<21);
      const flip=dy===26?-16:26;
      if(occupied(dy)&&!occupied(flip))dy=flip;
      ctx.strokeStyle='#142524';ctx.fillStyle='#fff6d8';ctx.lineWidth=5;
      ctx.strokeText(label,x,y+dy);ctx.fillText(label,x,y+dy);
    }
  }else{
    for(const z of map.zones){
      const a=towns.get(z.id),x=toMap(a.x),y=toZ(a.z),dy=z.id==='meadows'||z.id==='cairnmoor'?19:-10;
      ctx.fillStyle='#263233';ctx.beginPath();ctx.arc(x,y,3.8,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#fcf1d9cb';ctx.strokeText(z.name,x,y+dy);ctx.fillText(z.name,x,y+dy);
    }
    for(const a of anchors){
      if(map.zones.some(r=>r.id===a.id))continue;
      ctx.fillStyle='#ffedbe';ctx.strokeStyle='#352917';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(toMap(a.x),toZ(a.z),2.65,0,2*Math.PI);ctx.fill();ctx.stroke();
    }
  }
  if(!cave){
    ctx.save();ctx.translate(toMap(player.x),toZ(player.z));ctx.rotate(-player.yaw);
    ctx.fillStyle='#76fff4';ctx.strokeStyle='#182a26';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
}
function targetInfo(){
  const id=$('target').value,a=towns.get(id);
  if(localMap&&$('fieldLayer').value){
    const site=fields.sites.get(id.slice(6));
    if(!site){$('desc').textContent='No sites of this kind in the layout.';return;}
    const source=fields.originals.get(site.id);
    const trail=source&&site.x===source.x&&site.z===source.z?source.trail+' · '+source.mark+' m':'Custom placement';
    const used=fields.spent.has(site.id);
    $('desc').textContent=land.zone(site.x,site.z).name+' · '+trail+'. '+
      (used?'Already visited on this walk.':site.node.prompt+' with E. Choose a diamond or visit the selected site.');
    return;
  }
  const notes={
    wagon:'Take the cart track east to Brackenford. Look left under the first spreading oak for yellow sunlace. Press E to gather it.',
    greenhollow:'The four houses face the well. Take the southern lane out of the village to cross the West road bridge.',
    silk:'The copper vats sit beside the racks of indigo cloth. A footpath runs northwest to Birch Walk.',
    dry:'Take the upper rail track past the ore cart to the medicine cache. The sluice is below, through Spring Mouth.',
    spring:'Follow the water to the sluice. Drain it with E, then take the steps down to the rockfall.',
    birch:'Look for a cut in the white silk. The broken baskets lead east to the spider den.',
    spiders:'Press E at the webbed opening. The upper passage leads out into Moth Glade.',
    moths:'The two cedars on the hem point back to Greenward Lodge. Follow the forest path to the Cedar road.',
    whisperwood:'The green cedars mark the lodge. Look under the table, then take the woodland path west to Oakheart.',
    oak:'At the clearing, turn left around the stones. Walk between the roots of the old oak and press E.',
    webs:'Five connected chambers. Walk around the shaft to the upper passage or return to the birches.',
    roots:'Descend to the pool beneath Oakheart. Press E to return to the forest.'
  };
  $('desc').textContent=notes[id]||(a?land.zone(a.x,a.z)?.note:
    'Dry Mouth leads to the medicine cache on the high trestle. From Spring Mouth follow the water to the sluice, then drain the passage to the rockfall.');
}
function toggleAtlas(){
  if(dialog.open)return dialog.close();
  keys.clear();localMap=!!area||west.inWest(player.x,player.z);
  mapOptions();dialog.showModal();
}
$('scope').onclick=()=>{localMap=!localMap;mapOptions();};
$('fieldLayer').onchange=mapOptions;
$('target').onchange=()=>{targetInfo();if(localMap&&$('fieldLayer').value)drawAtlas();};
$('map').onclick=toggleAtlas;$('close').onclick=toggleAtlas;
$('go').onclick=()=>{travel($('target').value);dialog.close();};
atlas.onclick=e=>{
  const r=atlas.getBoundingClientRect(),b=origin();
  const x=(e.clientX-r.left)/r.width*b.w+b.x,z=(e.clientY-r.top)/r.height*b.w+b.z;
  if(localMap&&$('fieldLayer').value){
    const nearest=[...fields.sites.values()].filter(s=>s.node?.kind===$('fieldLayer').value)
      .sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0];
    if(nearest&&Math.hypot(x-nearest.x,z-nearest.z)<19*b.w/r.width){
      travel('field-'+nearest.id);dialog.close();return;
    }
  }
  const reg=land.zone(x,z);
  if(!reg)return;
  const spot=anchors.concat(towns.get('bridge0')).find(a=>Math.hypot(x-a.x,z-a.z)<(localMap?60:68));
  travel(spot?.id||reg.id);
  if(!spot&&Math.hypot(x-player.x,z-player.z)>105){
    player.x=x;player.z=z;player.dist=154;player.pitch=.71;walking=false;
  }
  dialog.close();
};
function editMode(){
  if(!editing&&walking)toggleCamera();
  editing=!editing;select(null);$('mode').setAttribute('aria-pressed',String(editing));$('edit').hidden=!editing;
}
const editor=westernPlacement({T,land,west,fields,pieces,scenery,outside,camera,tiles,notice,
  pickables:()=>pickable,redraw:()=>dirty=true,refresh(){
    bodies.refresh();streamScenery(true);scenery.show(player,player.dist,true);
  }});
const {pick,hover,rotate,select,revise,changes}=editor;
bodies.refresh();
$('mode').onclick=editMode;
let drag=null;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch};
};
canvas.onpointermove=e=>{
  if(!drag){if(editing)hover(e);return;}
  guide.look();
  player.yaw=drag.yaw-(e.clientX-drag.x)*.006;
  player.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,walking?-1.35:.045,1.52);
  dirty=true;
};
canvas.onpointerup=e=>{
  if(editing&&drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)pick(e);
  drag=null;
};
canvas.onpointercancel=()=>drag=null;
canvas.onwheel=e=>{
  e.preventDefault();
  if(walking&&runner.active())return runner.zoom(e.deltaY);
  if(walking)toggleCamera();
  player.dist=clamp(player.dist*Math.exp(e.deltaY*.0012),4,cave?34:720);dirty=true;
};
for(const el of document.querySelectorAll('[data-key]')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key);};
  el.onlostpointercapture=()=>keys.delete(el.dataset.key);
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target===$('traveller')||e.target===$('library'))return;
  if(e.code==='KeyM'&&!e.repeat)return toggleAtlas();
  if(dialog.open)return;
  keys.add(e.code);dirty=true;
  if(e.repeat)return;
  if(e.code==='KeyF')toggleCamera();
  if(e.code==='KeyV')runner.toggle();
  if(e.code==='KeyR')follow();
  if(e.code==='KeyH')$('quiet').click();
  if(e.code==='Escape'){
    if(document.body.classList.contains('clear'))document.body.classList.remove('clear');
    else if(guide.active)guide.stop();
    else if(!editing&&parent!==window)$('leave').click();
  }
  if(e.code==='KeyE')action?.();
  if(e.code==='Escape'&&editing&&!editor.cancel())editMode();
  if(e.code==='BracketLeft')rotate(-15);
  if(e.code==='BracketRight')rotate(15);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();drag=null;});
canvas.ondblclick=()=>{if(document.body.classList.contains('clear'))document.body.classList.remove('clear');};
addEventListener('resize',resize);
addEventListener('hashchange',()=>travel(location.hash.slice(1),false));
resize();travel(location.hash.slice(1),false);frame(performance.now());$('loading').remove();
if(parent!==window)parent.postMessage('aldmere.walkReady','*');
