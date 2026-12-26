const {anchors,pieces,trails}=makePlaces(map),land=makeLand(map,anchors,trails);
addWaysides(map,land,anchors,pieces);
const canvas=$('scene'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.12,3400);
const sun=new T.DirectionalLight(0xffedc8,2.1);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:345});
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.043;sun.shadow.bias=-.00022;
const sky=new T.HemisphereLight(0xfff9f0,0xb7afca,1.66);
scene.add(sun,sun.target,sky);
scene.fog=new T.FogExp2(0xc9e1eb,.00189);
scene.background=scene.fog.color;
const dome=new T.Mesh(new T.SphereGeometry(2900,40,20),new T.ShaderMaterial({
  uniforms:{haze:{value:scene.fog.color},zenith:{value:new T.Color(0x4583c1)}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 haze,zenith;
  void main(){float h=clamp(normalize(dir).y*1.7,0.,1.);gl_FragColor=vec4(mix(haze,zenith,pow(h,.65)),1.);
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
const floorMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const riverMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const roadMat=new T.MeshLambertMaterial({color:0xc9a16c,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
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
  if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
  return mats.get(color);
}
function box(group,color,x,y,z,w,h,d,angle=0){
  const m=new T.Mesh(boxGeo,material(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;
  m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
const outside=new T.Group(),inside=new T.Group(),buildings=new T.Group(),flora=new T.Group();
scene.add(outside,inside);outside.add(buildings,flora);
const player={x:0,z:0,yaw:0,pitch:.42,dist:36};
const rad=Math.PI/180;
let cave=false,walking=false,editing=false,dirty=true,selected=null,near=[],pickable=[],action=null;
let region='',lastX=1e5,lastZ=1e5;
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
const tiles=new Map(),tileSize=200;
function tileAt(x,z){
  const tile=new T.Group(),pos=[],rgb=[],wp=[],wc=[],faces=[],wet=[];
  const c=new T.Color(),stride=tileSize/land.step+1;
  for(let j=0;j<stride;j++)for(let i=0;i<stride;i++){
    const u=x+i*land.step,v=z+j*land.step,k=land.index(u,v);
    const y=land.height[k],w=land.water[k],reg=land.zone(u,v),d=land.coast[k];
    const variation=noise(u,v,37)*.13+hash(u,v)*.1+noise(u,v,94)*.21;
    c.copy(landColors[reg?.id]||beach);
    if(!reg?.steep&&d<93)c.lerp(beach,ease((90-d)/39));
    if(reg?.steep&&d<52)c.lerp(stone,.78);
    if(land.bank[k]<11)c.lerp(stone,.53);
    if(y>290&&reg?.id==='cinder')c.lerp(scree,.7);
    if(y>375&&reg?.id==='frostpeak')c.lerp(snow,.78);
    if(land.road[k]<7)c.lerp(beach,.41);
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
// Subdivide road ribbons so they follow the same triangles that support the walker.
for(const r of [...map.roads,...trails]){
  const pos=[],indices=[];
  let previous=null;
  for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[u,v]=r.points[i],d=Math.hypot(u-x,v-z);
    if(d<.001)continue;
    const steps=Math.ceil(d/2.5),w=r.minor?2.16:3.47;
    for(let j=0;j<=steps;j++){
      const a=mix(x,u,j/steps),b=mix(z,v,j/steps);
      if(land.deck(a,b)!=null){previous=null;continue;}
      const start=pos.length/3;
      for(let t=-1;t<=1;t++){
        const xx=a+(v-z)*t*w/d,zz=b-(u-x)*t*w/d;
        pos.push(xx,land.ground(xx,zz)+.068,zz);
      }
      if(previous!=null)for(let t=0;t<2;t++){
        const k=previous+t,m=start+t;
        indices.push(k,m,k+1,k+1,m,m+1);
      }
      previous=start;
    }
  }
  const ribbon=new T.Mesh(geometry(pos,null,indices),roadMat);
  ribbon.receiveShadow=true;outside.add(ribbon);
}
for(const b of map.bridges){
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
  const close=pieces.filter(p=>Math.hypot(p.x-x,p.z-z)<820);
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
    if(!reg||land.ground(u,v)<land.sea(u,v)+.5||!open(u,v,1.3))continue;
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
    if(!reg||land.road[k]<7||land.bank[k]<6||land.coast[k]<16)continue;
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

// Hollowbank is one open gorge with two superposed traversals. The den uses
// the planner's five chambers, connected horizontally beneath the birches.
const gorge=new T.Group(),den=new T.Group();
inside.add(gorge,den);
const gorgeProps=[],denProps=[];
function prop(list,mesh,x,y,z,yaw=0,size=1){list.push({mesh,x,y,z,yaw,size});}
for(let j=0;j<20;j++)prop(gorgeProps,'Trestle',-38+j*4,8,-4,90);
for(let s of [-1,1]){
  prop(gorgeProps,'Frame',s*38,s<0?8:0,s<0?-4:5,90,1.3);
  for(let j=0;j<24;j++){
    const x=-45+j*4,h=hash(j,s);
    prop(gorgeProps,j%4?'Boulder':'Basalt',x,-8,19*s+Math.sin(j)*1.25,66*j,[3.2,9+3*h,4.2]);
    if(j%3)prop(gorgeProps,'Boulder',x,14+h*3,s*(15+h*4),37*j,[4,3.8,5]);
  }
}
for(const x of [-40,40])for(let i=-2;i<=2;i++)
  prop(gorgeProps,'Basalt',x*1.135,-5,i*6,42*i,[4,11,4]);
for(let j=0;j<17;j++){
  const h=hash(j,3);
  prop(gorgeProps,'Boulder',-39+j*4.9,-4.28,5+Math.sin(j*.73)*1.3,36*j,[3.1,1.69,2.4]);
}
box(gorge,0x846949,0,-.8,5,80,1.6,4.5);
box(gorge,0x39464d,0,-7,0,100,2,47);
for(let x of [-8,31]){
  box(gorge,0x875332,x,7.77,-7,11,.4,5);
  prop(gorgeProps,'Tent',x-1,8,-8,5,.88);
  prop(gorgeProps,'Crate',x+2,8,-7,12);
  prop(gorgeProps,'Barrel',x+3,8,-8);
}
box(gorge,0x295397,33,9.52,-7,1,.61,.8);
prop(gorgeProps,'Minecart',-15,8,-4,90,.72);
for(let k=0;k<8;k++)prop(gorgeProps,'Boulder',-33+Math.sin(k*4)*2,-.25,4+Math.cos(k)*2,k*41,1.1+k*.11);
prop(gorgeProps,'Frame',8,0,4,0,1.45);
for(let i=0;i<9;i++){
  prop(gorgeProps,'Lantern',i*9-36,8,-5.7,0,1);
  prop(gorgeProps,'Boulder',i*9-35,-3,10,19*i,[2,2.18,2]);
  if(i%2===0)prop(gorgeProps,'Lantern',i*9-36,0,6.3,36*i,.91);
}
prop(gorgeProps,'Frame',-28,0,5,90);
const pool=box(gorge,0x238f9a,0,-2.14,0,88,5,25);
const gate=new T.Mesh(models.Sluice,itemMat);
gate.position.set(8,0,2.1);gate.scale.setScalar(1.38);gorge.add(gate);
for(let i=0;i<5;i++)box(gorge,0x5bcace,6+i,-.13,1.24,.92,3.6,.32);
let drained=false;
function sluice(){
  dirty=true;drained=!drained;pool.position.y=drained?-3.38:-2.14;gate.position.y=drained?2.45:0;
}
batch(gorge,gorgeProps);
const rooms=[[-22,16],[-20,-13],[1,-19],[0,11],[24,-1]];
const edges=[[0,1],[0,3],[1,2],[1,3],[2,4],[3,4]];
function inDen(x,z){
  return rooms.some(([u,v])=>Math.hypot(x-u,z-v)<7.8)||edges.some(([i,j])=>{
    const [u,v]=rooms[i],a=rooms[j][0]-u,b=rooms[j][1]-v,t=clamp(((x-u)*a+(z-v)*b)/(a*a+b*b));
    return Math.hypot(x-u-a*t,z-v-b*t)<3.42;
  });
}
for(let i=-9;i<=9;i++)for(let j=-8;j<=8;j++){
  if(inDen(i*4,j*4))continue;
  prop(denProps,'Basalt',i*4,-1,j*4,34*i,[1.73,2+hash(i,j)*3,1.7]);
  if(hash(j,i)<.25)prop(denProps,'Elder',i*4,4,j*4,18*j,1.7);
}
for(const [i,[x,z]] of rooms.entries()){
  const torch=new T.PointLight(i%2?0xa2e9fd:0xab9df6,103,23);
  torch.position.set(x-1,4,z-1);den.add(torch);
  prop(denProps,'Web',x,0,z-5,0,1.4);
  prop(denProps,'Web',x+5,0,z,90,.71);
  for(let j=0;j<7;j++){
    prop(denProps,'Fern',x+Math.sin(j)*4.5,0,z+Math.cos(j)*4.5,j*84,1.6);
    prop(denProps,'Boulder',x+Math.sin(j)*5.5,-.35,z+Math.cos(j)*5.5,j*27,.63);
  }
  if(i===0){
    prop(denProps,'Cart',x-3,0,z,45);prop(denProps,'Crate',x-2,0,z-2,43);
    prop(denProps,'Birch',x+4,0,z-3,23,1.3);
  }
  if(i===1)prop(denProps,'Trestle',x-3,3,z,0,1.44);
  if(i===2)for(let k=0;k<6;k++)prop(denProps,'Mushroom',x+4*Math.sin(k),0,z+4*Math.cos(k),k*17,.47);
  if(i===3){prop(denProps,'Frame',x-3,0,z+2,24,.82);prop(denProps,'Minecart',x-2,0,z+3,43);}
  if(i===4)for(const d of [-1,1])prop(denProps,'Crag',x+4*d,0,z-3,51*d,1.27);
}
box(den,0x544351,0,-1,0,86,2,72);
batch(den,denProps);
for(const [x,y,z] of [[-25,10,-4],[7,4,6],[31,12,-5],[-31,4,5]]){
  const light=new T.PointLight(0xffaf57,86,19);
  light.position.set(x,y,z);gorge.add(light);
}
const towns=new Map(anchors.map(a=>[a.id,a]));
const entries=[...map.zones.map(z=>({id:z.id,name:z.name+(z.town&&z.town.name!==z.name?' · '+z.town.name:'')})),
  ...anchors.filter(a=>!map.zones.some(z=>z.id===a.id)),
  ...map.bridges.map((b,i)=>({id:'bridge'+i,name:b.river+' · '+b.road+' bridge'})),
  {id:'hollowbank',name:'Hollowbank · High track'},{id:'sluice',name:'Hollowbank · Lower walk'},
  {id:'webs',name:'Silkwood · Inside the den'}];
map.bridges.forEach((b,i)=>towns.set('bridge'+i,{id:'bridge'+i,x:b.x,z:b.y,r:63}));
const aliases={brackenford:'greenhollow',silkwood:'silk',winterlock:'stonegrave',deepwood:'whisperwood',emberfang:'cinder',caves:'hollowbank'};
function travel(id,write=true){
  id=aliases[id]||id;
  if(!entries.some(a=>a.id===id))id='greenhollow';
  cave=['hollowbank','sluice','webs'].includes(id)?id:false;
  inside.visible=!!cave;outside.visible=!cave;
  gorge.visible=cave!=='webs';den.visible=!gorge.visible;
  if(editing)editMode();
  $('mode').hidden=!!cave;
  walking=false;region='';dirty=true;
  const g=towns.get(id);
  if(!cave){
    const capital=id==='bellhaven',large=g.r>=50;
    Object.assign(player,{x:g.x,z:g.z,yaw:-.31,pitch:large?.54:.44,dist:capital?168:large?92:39});
    if(g.r<30)Object.assign(player,{yaw:.08,pitch:.52,dist:19});
    if(['nightwood','obsidian','rimewatch','ashfall'].includes(id))
      Object.assign(player,{yaw:.01,pitch:.38,dist:23});
    if(['oak','whisperwood','frostpeak','canopy'].includes(id))
      Object.assign(player,{yaw:.09,pitch:.41,dist:26});
    if(['boars','birch','moths','sleeper'].includes(id))
      Object.assign(player,{yaw:0,pitch:.19,dist:13});
    if(id==='saltwind')Object.assign(player,{yaw:-.47,pitch:.47,dist:32});
    if(id==='stonegrave')Object.assign(player,{yaw:.14,pitch:.41,dist:54});
    if(['quay','landing','copperquay'].includes(id))Object.assign(player,{yaw:2.66,pitch:.43,dist:55});
    if(id==='obsidian')Object.assign(player,{yaw:.21,pitch:.42,dist:61});
    if(id==='millwheel')Object.assign(player,{yaw:.17,pitch:.59,dist:32});
    if(id==='oak')Object.assign(player,{yaw:-.1,pitch:.21,dist:15});
    if(id==='cinder')Object.assign(player,{yaw:.28,pitch:.7,dist:188});
    if(id.startsWith('bridge'))Object.assign(player,{yaw:Math.PI*.36-map.bridges[+id.slice(6)].angle,pitch:.44,dist:115});
    if(['dry','spring','spiders','den'].includes(id))Object.assign(player,{yaw:-.15,pitch:.22,dist:24,z:g.z+3});
    if(id==='greenhollow')Object.assign(player,{yaw:.44,pitch:.51,dist:38});
    streamTiles();streamScenery(true);
  }else if(cave==='webs')Object.assign(player,{x:-22,z:16,yaw:-.15,pitch:.32,dist:5});
  else Object.assign(player,{x:cave==='sluice'?12:-22,z:cave==='sluice'?5:-4,yaw:cave==='sluice'?1.24:-1.12,pitch:.27,dist:12});
  $('target').value=id;
  if(write)history.replaceState(null,'','#'+id);
}
function surface(x,z){
  if(cave)return cave==='hollowbank'?8:0;
  return land.deck(x,z)??Math.max(land.ground(x,z),land.sea(x,z));
}
function valid(x,z){
  if(cave==='webs')return inDen(x,z);
  if(cave==='hollowbank')return Math.abs(x)<40&&(Math.abs(z+4)<1.86||
    z<-4&&z>-9.2&&(Math.abs(x+8)<5||Math.abs(x-31)<5));
  if(cave)return x<40&&x>(drained?-34:5)&&Math.abs(z-5)<2.06;
  if(Math.abs(x)>6400||Math.abs(z)>6400)return false;
  if(!walking)return true;
  if(land.deck(x,z)==null&&land.sea(x,z)>land.ground(x,z)+.71)return false;
  if(Math.abs(surface(x,z)-surface(player.x,player.z))>1.16)return false;
  for(const p of near){
    const dx=x-p.x,dz=z-p.z;
    if(Math.abs(dx)+Math.abs(dz)>15)continue;
    if(['Curtain','Rampart','Fence'].includes(p.mesh)){
      const a=p.yaw*rad,c=Math.cos(a),s=Math.sin(a),f=p.mesh==='Fence';
      if(Math.abs(c*dx-s*dz)<(f?2.16:5.17)&&Math.abs(dx*s+dz*c)<(f?.26:1.04))return false;
    }else if(Math.hypot(dx,dz)<solids[p.mesh]*p.size+.2&&
      Math.hypot(dx,dz)<Math.hypot(player.x-p.x,player.z-p.z))return false;
  }
  return true;
}
function toggleCamera(){
  if(!walking&&!cave){
    const {x,z}=player;
    // Enter at an empty patch, keeping doors, towers and water out of the camera.
    for(let i=0;i<380;i++){
      const u=x+Math.sin(i*2.4)*i*.12,v=z+Math.cos(i*2.4)*i*.12;
      if(!near.some(p=>Math.hypot(u-p.x,v-p.z)<(solids[p.mesh]||3)*p.size+1.6)&&
          (land.deck(u,v)!=null||land.ground(u,v)>land.sea(u,v))){
        player.x=u;player.z=v;break;
      }
    }
  }
  walking=!walking;player.pitch=walking?.04:.46;
  if(editing)editMode();
}
function updateLabels(){
  const {x,z}=player,reg=land.zone(x,z);
  const a=cave?null:anchors.find(g=>Math.hypot(g.x-x,g.z-z)<g.r+16);
  const key=cave||a?.id||reg?.id||'ocean';
  const theme=cave?'cave':(reg?.id||'sea');
  if(region!==theme){
    region=theme;
    const forest=['nightwood','whisperwood'].includes(theme),hot=['cinder','obsidian','ashfall'].includes(theme);
    scene.fog.color.set(cave?0x373043:forest?0x75948d:hot?0xe4ac87:theme==='stonegrave'?0xdde8fa:0xc9e1eb);
    scene.fog.density=cave?.015:forest?.006:theme==='greymist'?.009:.00189;
    dome.material.uniforms.zenith.value.set(cave?0x1f1b27:hot?0xaa635d:forest?0x3c656d:0x4583c1);
    sky.intensity=cave?.84:forest?1.09:1.66;
    sun.intensity=cave?.75:2.1;
  }
  $('region').textContent=cave?(cave==='webs'?'Silkwood':'Greenhollow'):'Aldmere   /   '+(reg?.name||'Open sea');
  $('name').textContent=cave?(cave==='webs'?'Spider den':'Hollowbank Caves'):a?.name||reg?.biome||'Outer waters';
  $('where').textContent=cave?({hollowbank:'Upper trestle · Medicine cache',sluice:'Lower walk · '+(drained?'Drained':'Flooded'),webs:'Birch roots · Five chambers'}[key]):
    Math.abs(Math.round(x))+(x<0?' W　':' E　')+Math.abs(Math.round(z))+(z<0?' N　':' S　')+Math.round(surface(x,z))+' m';
  $('camera').textContent=walking?'Fly':'Walk';
  $('compass').style.transform='rotate('+player.yaw+'rad)';
  action=null;
  let label='';
  const offer=(text,fn)=>{label=text+'  ·  E';action=fn;};
  if(cave){
    if(cave==='sluice'&&Math.abs(x-8)<5.5)offer(drained?'Raise water':'Drain sluice',sluice);
    else offer('Return outside',()=>travel({hollowbank:'dry',sluice:'spring',webs:'spiders'}[cave]));
  }else if(['dry','spring','spiders'].includes(a?.id)&&Math.hypot(x-a.x,z-a.z)<14)
    offer('Enter '+(a.id==='spiders'?'spider den':'Hollowbank'),()=>travel({dry:'hollowbank',spring:'sluice',spiders:'webs'}[a.id]));
  $('prompt').textContent=label;
  $('prompt').style.pointerEvents=label?'auto':'none';
}
$('prompt').onclick=()=>action?.();
$('camera').onclick=()=>{toggleCamera();dirty=true;};
const keys=new Set();
function frame(now){
  const dt=Math.min(.09,(now-(frame.last||now))/1000);frame.last=now;
  const key=k=>+keys.has(k);
  const f=key('KeyW')-key('KeyS'),s=key('KeyD')-key('KeyA');
  if(f||s){
    const d=(walking?6:cave?9:Math.max(22,player.dist*.9))*dt*(key('ShiftLeft')||key('ShiftRight')?3:1)/Math.hypot(f,s);
    const n=Math.max(1,Math.ceil(d/.52)),c=Math.cos(player.yaw),v=Math.sin(player.yaw);
    for(let i=0;i<n;i++){
      const x=player.x+(s*c-f*v)*d/n,z=player.z-(f*c+s*v)*d/n;
      if(valid(x,player.z))player.x=x;
      if(valid(player.x,z))player.z=z;
    }
    dirty=true;
  }
  if(dirty){
    if(!cave){streamTiles();streamScenery();}
    const {x,z,yaw,pitch,dist}=player;
    const y=surface(x,z)+(walking?1.74:2.2);
    const focus=new T.Vector3(x,y,z);
    const aim=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    if(walking){
      camera.position.copy(focus);camera.lookAt(focus.clone().sub(aim));
    }else{
      let range=dist;
      if(cave==='webs'){
        for(let i=1;i<dist;i+=.3){
          const u=x+aim.x*i,v=z+aim.z*i;
          if(!inDen(u,v)){range=Math.max(.82,i-3);break;}
        }
      }else if(cave){
        for(let i=1;i<dist;i+=.4){
          if(Math.abs(x+aim.x*i)>40||Math.abs(z+aim.z*i)>10){range=i;break;}
        }
      }
      camera.position.copy(focus).addScaledVector(aim,range);
      if(!cave)camera.position.y=Math.max(camera.position.y,surface(camera.position.x,camera.position.z)+1.4);
      camera.lookAt(focus);
    }
    dome.position.copy(camera.position);sun.target.position.copy(focus);
    sun.position.set(x-70,y+106,z+47);
    updateLabels();renderer.render(scene,camera);dirty=false;
  }
  requestAnimationFrame(frame);
}

// The atlas and the ground share the exact same cell lookup.
const atlas=$('atlas'),ctx=atlas.getContext('2d'),dialog=$('travel');
const scale=atlas.width/(2*map.half),toMap=v=>(v+map.half)*scale;
for(const a of entries)$('target').add(new Option(a.name,a.id));
function drawAtlas(){
  ctx.fillStyle='#193c42';ctx.fillRect(0,0,780,780);
  for(let j=0;j<map.n;j++)for(let i=0;i<map.n;i++){
    const r=land.zone(i*map.step-map.half,j*map.step-map.half);
    if(!r)continue;
    ctx.fillStyle=r.color;ctx.fillRect(Math.floor(i*map.step*scale),Math.floor(j*map.step*scale),2,2);
  }
  for(const list of [[...map.roads,...trails],map.rivers])for(const r of list){
    ctx.beginPath();for(const [x,z] of r.points)ctx.lineTo(toMap(x),toMap(z));
    ctx.strokeStyle=r.width?'#36849d':'#69482a';ctx.lineWidth=(r.width||22)*scale;ctx.stroke();
  }
  ctx.textAlign='center';ctx.font='600 13px system-ui';ctx.lineWidth=3;
  for(const z of map.zones){
    const a=towns.get(z.id),x=toMap(a.x),y=toMap(a.z),dy=z.id==='meadows'||z.id==='cairnmoor'?19:-10;
    ctx.fillStyle='#263233';ctx.beginPath();ctx.arc(x,y,3.8,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#fcf1d9cb';ctx.strokeText(z.name,x,y+dy);ctx.fillText(z.name,x,y+dy);
  }
  for(const a of anchors){
    if(map.zones.some(r=>r.id===a.id))continue;
    ctx.fillStyle='#ffedbe';ctx.strokeStyle='#352917';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(toMap(a.x),toMap(a.z),2.65,0,2*Math.PI);ctx.fill();ctx.stroke();
  }
  if(!cave){
    ctx.fillStyle='#ffcb60';ctx.strokeStyle='#182a26';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(toMap(player.x),toMap(player.z),7,0,2*Math.PI);ctx.fill();ctx.stroke();
  }
}
function targetInfo(){
  const id=$('target').value,a=towns.get(id);
  $('desc').textContent=a?land.zone(a.x,a.z)?.note:
    id==='webs'?'Five chambers connected by webs beneath the birches.':
    'Dry Mouth leads to the medicine cache on the high trestle. From Spring Mouth follow the water to the sluice, then drain the passage to the rockfall.';
}
function toggleAtlas(){
  if(dialog.open)return dialog.close();
  keys.clear();drawAtlas();targetInfo();dialog.showModal();
}
$('target').onchange=targetInfo;
$('map').onclick=toggleAtlas;$('close').onclick=toggleAtlas;
$('go').onclick=()=>{travel($('target').value);dialog.close();};
atlas.onclick=e=>{
  const r=atlas.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*2*map.half-map.half,z=(e.clientY-r.top)/r.height*2*map.half-map.half;
  const reg=land.zone(x,z);
  if(!reg)return;
  const spot=anchors.find(a=>Math.hypot(x-a.x,z-a.z)<68);
  travel(spot?.id||reg.id);
  if(Math.hypot(x-player.x,z-player.z)>105){
    player.x=x;player.z=z;player.dist=154;player.pitch=.71;
  }
  dialog.close();
};
const keyName='aldmere.environment.placements.1',base=pieces.map(p=>({...p})),undo=[];
function applyPlacement(p,v){
  if(v&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&Number.isFinite(v.yaw)&&(p.level||land.zone(v.x,v.z)))
    Object.assign(p,{x:v.x,z:v.z,yaw:v.yaw});
}
try{
  const saved=JSON.parse(localStorage.getItem(keyName)||'[]');
  for(const {i,...v} of saved)if(pieces[i]?.mesh===v.mesh&&pieces[i].group===v.group)applyPlacement(pieces[i],v);
}catch{}
const cursor=new T.Mesh(new T.RingGeometry(1.77,2,48),new T.MeshBasicMaterial({color:0xffdd66,depthTest:false,side:T.DoubleSide}));
cursor.rotation.x=-Math.PI/2;cursor.renderOrder=10;cursor.visible=false;outside.add(cursor);
function select(p){
  selected=p;
  $('piece').textContent=p?p.mesh+' · '+Math.round(p.x)+', '+Math.round(p.z)+' · '+Math.round(p.yaw)+'°':'Pick a placed model';
  cursor.visible=!!p;
  if(p)cursor.position.set(p.x,land.ground(p.x,p.z)+.1,p.z);
  dirty=true;
}
function editMode(){
  if(!editing&&walking)toggleCamera();
  editing=!editing;select(null);$('mode').setAttribute('aria-pressed',String(editing));$('edit').hidden=!editing;
}
function changes(){
  return pieces.map((p,i)=>({...p,i})).filter(({i,x,z,yaw})=>x!==base[i].x||z!==base[i].z||yaw!==base[i].yaw);
}
function revise(p,v,remember=true){
  if(!p)return;
  if(remember)undo.push([p,{...p}]);
  applyPlacement(p,v);streamScenery(true);select(p);
  try{localStorage.setItem(keyName,JSON.stringify(changes()));}catch{$('piece').textContent+=' · export to keep';}
}
function rotate(d){if(selected)revise(selected,{...selected,yaw:selected.yaw+d});}
$('turn').onclick=()=>rotate(15);
$('mode').onclick=editMode;
$('undo').onclick=()=>{if(undo.length)revise(...undo.pop(),false);};
$('reset').onclick=()=>{if(selected)revise(selected,base[pieces.indexOf(selected)]);};
$('export').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(changes(),null,2)],{type:'application/json'}));
  a.download='aldmere-placements.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
function pick(e){
  const ray=new T.Raycaster();
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  const hits=ray.intersectObjects(pickable,false);
  if(hits.length){
    const h=hits[0];select(h.object.userData.items[h.instanceId]);return;
  }
  if(!selected)return;
  const hit=ray.intersectObjects(Array.from(tiles.values(),g=>g.children[0]),false)[0];
  if(!hit)return;
  const {x,z}=hit.point;
  if(selected.level||land.zone(x,z)&&land.ground(x,z)>=land.sea(x,z))revise(selected,{...selected,x,z});
}
let drag=null;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch};
};
canvas.onpointermove=e=>{
  if(!drag)return;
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
  if(walking)toggleCamera();
  player.dist=clamp(player.dist*Math.exp(e.deltaY*.0012),4,cave?34:720);dirty=true;
};
for(const el of document.querySelectorAll('[data-key]')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key);};
  el.onlostpointercapture=()=>keys.delete(el.dataset.key);
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='KeyM'&&!e.repeat)return toggleAtlas();
  if(dialog.open)return;
  keys.add(e.code);dirty=true;
  if(e.repeat)return;
  if(e.code==='KeyF')toggleCamera();
  if(e.code==='KeyE')action?.();
  if(e.code==='Escape'&&editing)selected?select(null):editMode();
  if(e.code==='BracketLeft')rotate(-15);
  if(e.code==='BracketRight')rotate(15);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
addEventListener('resize',resize);
addEventListener('hashchange',()=>travel(location.hash.slice(1),false));
resize();travel(location.hash.slice(1),false);frame(performance.now());$('loading').remove();
