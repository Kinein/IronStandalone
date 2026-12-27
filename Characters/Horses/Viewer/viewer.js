'use strict';

const $ = (query, el=document) => el.querySelector(query);
const $$ = (query, el=document) => [...el.querySelectorAll(query)];
const paths = {
  overlay:'M4 4h12v12H4zM8 16v4h12V8h-4',
  compare:'M2 5h8v14H2zM14 5h8v14h-8z',
  art:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 3 3 5-6 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  solo:'M10 5H5v5M5 5l6 6m3 8h5v-5m0 5-6-6',
  split:'M3 4h18v16H3zM12 4v16',
  down:'M6 9l6 6 6-6',
  minus:'M5 12h14', plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6 6 18',
  swap:'M3 8h17l-4-4M21 16H4l4 4', triangle:'M12 3 2 20h20Z',
  link:'M10 13.5a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7L11 5m2 14-2 2a5 5 0 0 1-7-7l3-3a5 5 0 0 1 7 0',
  unlink:'M8 3v3M3 8h3m12 8h3m-5 2v3M14 5l1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-5 0m-3 6-1 1a4 4 0 0 1-6-6l3-3a4 4 0 0 1 5 0',
  focus:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3m0 8v3q0 2-2 2h-3M8 21H5q-2 0-2-2v-3M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  fit:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5M9 9h6v6H9z',
  clay:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M5 15a9.5 9.5 0 0 0 14-9M9 18a11 11 0 0 0 11-9',
  reset:'M4 10a8.3 8.3 0 1 1 .5 6M4 4v6h6',
  orbit:'M17 7c3 .9 5 2.8 5 5 0 3-4.5 5-10 5s-10-2-10-5c0-2.2 2-4 5-5m2 7 3 3-3 3',
  pan:'M12 3v18M3 12h18M9 6l3-3 3 3M6 9l-3 3 3 3m12-6 3 3-3 3M9 18l3 3 3-3',
  wheel:'M5 10a7 7 0 1 1 14 0v5a7 7 0 1 1-14 0ZM12 6v4'
};
const icon = name => '<svg aria-hidden="true" class="icon glyph-'+name+'" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
function axes(canvas,c){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,156,156);
  const a=Math.cos(c.yaw),b=Math.sin(c.yaw),s=Math.sin(c.pitch),t=Math.cos(c.pitch);
  const directions=[[a,b*s,-b*t,'#ec9388','X'],[-b,a*s,-a*t,'#95cba8','Y'],[0,t,s,'#92b9f4','Z']];
  ctx.lineWidth=2.5;
  ctx.font='600 20px -apple-system, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  for(const [x,y,z,col,label] of directions.sort((l,r)=>l[2]-r[2])){
    if (z<-.97) continue;
    ctx.strokeStyle=ctx.fillStyle=col;
    ctx.beginPath();ctx.moveTo(78,78);ctx.lineTo(78+x*40,78-y*40);ctx.stroke();
    if(z<.96) ctx.fillText(label,78+55*x,79-55*y);
  }
  ctx.fillStyle='#e2e1de';ctx.beginPath();ctx.arc(78,78,4,0,2*Math.PI);ctx.fill();
}

// The two 04 snapshots share the same high-resolution colour atlas.
const textures=new Map();
function texture(png) {
  if(!textures.has(png)) {
    const img=new Image();
    img.src='data:image/png;base64,'+png;
    textures.set(png,img.decode().then(()=>img));
  }
  return textures.get(png);
}

// One expanded corner buffer preserves the faceted paint and custom normals.
// Both tack states share positions and use their own baked contact shadows.
async function unpack(snapshot) {
  const {triangles,bare,data,atlas,visibility,bridle=0,rear=false} = snapshot;
  const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const buffer = await new Response(stream).arrayBuffer();
  const count = 3*triangles, body=3*bare, images=[];
  const extra=(atlas ? 4*count+5*body : 0)+(visibility ? 4*count : 0)+5*bridle+(rear ? 9*count : 0);
  if (buffer.byteLength !== count*14+body+extra || count > 65536) throw Error('Incomplete horse geometry');
  let offset = 0;
  function lanes(Type, width, n=count) {
    const raw = new Type(buffer,offset,n*width);
    offset += raw.byteLength;
    const values = new Type(raw.length);
    for(let i=0;i<n;i++) for(let j=0;j<width;j++) values[i*width+j]=raw[j*n+i];
    return values;
  }
  const positions=lanes(Int16Array,3), normals=lanes(Int8Array,3), colors=lanes(Uint8Array,4);
  const shadow=offset;
  offset+=count+body;
  let uv, dx, dn, height, tackNormal, lightUV, turn, turnNormal;
  for(const png of [atlas,visibility].filter(Boolean)) images.push(await texture(png));
  if(atlas) {
    uv=lanes(Uint16Array,2);
    dx=lanes(Int16Array,1,body);
    dn=lanes(Int8Array,3,body);
  }
  if(bridle) {
    height=lanes(Int16Array,1,bridle);
    tackNormal=lanes(Int8Array,3,bridle);
  }
  if(rear) {
    turn=lanes(Int16Array,3);
    turnNormal=lanes(Int8Array,3);
  }
  if(visibility) lightUV=lanes(Uint16Array,2);
  function asset(n, shadowOffset) {
    const planeOffset=lightUV ? n*19+n%2 : 0;
    const vertex = new Uint8Array(planeOffset ? planeOffset+n*9 : n*19);
    if(lightUV) {
      // The Noble stage's secondary UV stream also selects the bake channel.
      const planes=new Uint16Array(vertex.buffer,planeOffset,n*3);
      for(let i=0;i<n;i++) {
        planes[3*i]=lightUV[2*i];
        planes[3*i+1]=lightUV[2*i+1];
        planes[3*i+2]=n===body ? 65535 : 0;
      }
    }
    new Int16Array(vertex.buffer,0,n*3).set(positions.subarray(0,n*3));
    if(uv) new Uint16Array(vertex.buffer,n*6,n*2).set(uv.subarray(0,n*2));
    new Int8Array(vertex.buffer,n*10,n*3).set(normals.subarray(0,n*3));
    for (let i=0;i<n;i++) vertex.set(colors.subarray(i*4,i*4+4),13*n+5*i);
    vertex.set(new Uint8Array(buffer,shadowOffset,n),18*n);
    const indices=Uint16Array.from({length:n},(_,i)=>i);
    const poses=[{vertex,indices}];
    if(dx) {
      const relaxed=vertex.slice();
      const xyz=new Int16Array(relaxed.buffer,0,n*3);
      const shading=new Int8Array(relaxed.buffer,n*10,n*3);
      for(let i=0;i<body;i++) xyz[i*3]+=dx[i];
      for(let i=0;i<dn.length;i++) shading[i]+=dn[i];
      if(n===count && bridle) {
        const first=3*(count-bridle);
        for(let i=0;i<height.length;i++) xyz[first+3*i+1]+=height[i];
        for(let i=0;i<tackNormal.length;i++) shading[first+i]+=tackNormal[i];
      }
      poses.push({vertex:relaxed,indices});
    }
    if(rear) {
      const turned=vertex.slice();
      const xyz=new Int16Array(turned.buffer,0,n*3);
      const shading=new Int8Array(turned.buffer,n*10,n*3);
      for(let i=0;i<xyz.length;i++) {
        xyz[i]+=turn[i];
        shading[i]+=turnNormal[i];
      }
      poses.push({vertex:turned,indices});
    }
    // Locate the four sole centres from the evaluated pose. This keeps the
    // contact shadows under the feet in both directions of the stride.
    for(const pose of poses) {
      const xyz=new Int16Array(pose.vertex.buffer,0,n*3);
      const scale=1/(.004*snapshot.scale*29000);
      const hooves=Array.from({length:4},()=>[Infinity,-Infinity,Infinity,-Infinity]);
      for(let i=0;i<n*3;i+=3) {
        if(265-xyz[i+1]*scale < 517.8) continue;
        const x=472+xyz[i]*scale, d=xyz[i+2]*scale;
        const box=hooves[(x>526?2:0)+(d>0?1:0)];
        box[0]=Math.min(box[0],x); box[1]=Math.max(box[1],x);
        box[2]=Math.min(box[2],d); box[3]=Math.max(box[3],d);
      }
      pose.feet=hooves.filter(b=>Number.isFinite(b[0])).map(([a,b,c,d])=>[(a+b)/2,(c+d)/2,518]);
    }
    return {poses,images,count:n,triangles:n/3,planeOffset,planes:rear?1:0};
  }
  const equipped=asset(count,shadow);
  if(bridle) {
    // The exported corner order is horse, saddle, then bridle and reins.
    // Keep the full vertex layout for the UV/pose offsets. Draw just the middle indices.
    const indices=equipped.poses[0].indices.subarray(body,count-bridle);
    const poses=equipped.poses.map(({vertex})=>({vertex,indices,feet:[]}));
    equipped.saddle={...equipped,poses,triangles:indices.length/3};
  }
  return {equipped,bare:asset(body,shadow+count)};
}

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const rad=Math.PI/180;
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
const main=$('main'), art=$('#art'), drawing=$('#drawing'), slider=$('#opacity');
const region=$('#focus'), artCanvas=$('canvas',art);
// Model coordinates in the supplied tack sheet, with 250 design pixels per metre.
// [X, depth toward camera, Y from top, width, height, depth]
const areas={
  body:[472,0,265,640,538,225],
  rear:[504,0,297,635,545,210],
  head:[241,0,112,208,220,116],
  muzzle:[199,0,168,88,84,66],
  brow:[236,0,65,123,128,100],
  neck:[319,0,143,314,271,138],
  mane:[320,0,88,316,172,121],
  saddle:[518,0,207,254,232,218],
  tack:[518,0,207,254,232,218],
  legs:[529,0,378,468,309,172],
  fore:[385,0,390,180,290,127],
  hind:[674,0,373,220,317,146],
  hoof:[403,32,477,88,102,58],
  tail:[680,0,261,218,269,158]
};
// Crops in 768-wide sheet coordinates. Each anchor maps a drawing landmark
// to the corresponding model landmark instead of fitting the entire collage.
const refs={
  faceted:['angularTack',[66,0,341,270],236,132.5,.5,'body'],
  rear:['rearArt',[0,0,768,512],384,256,768/900,'rear'],
  facetedBridle:['angularTack',[437,0,312,268],529.6,106.4,1.005,'head'],
  facetedSaddle:['angularTack',[45,270,290,242],181.4,384.3,1.006,'saddle'],
  facetedHoof:['angularTack',[339,271,164,241],413,406,2.035,'hoof'],
  facetedTail:['angularTack',[515,273,213,239],617,384,.831,'tail'],
  facetedSheet:['angularTack',[0,0,768,512]],
  equipped:['tack',[38,0,396,270],236,132.5,.5,'body'],
  bare:['profile',[0,0,768,768],383,365,1.376,'body'],
  front:['body',[382,0,143,291],452.5,145,.53,'body'],
  back:['body',[566,0,157,291],644.5,145,.53,'body'],
  'saddled-top':['saddledTop',[0,0,768,512],385,251,1.22,'body'],
  top:['body',[22,313,442,168],237,392.6,.591,'body'],
  bridle:['tack',[438,0,330,268],538.4,108,1.022,'head'],
  face:['body',[492,285,276,227],587,372,.827,'head'],
  saddle:['tack',[40,271,289,241],190,383,1.107,'saddle'],
  hoof:['tack',[333,272,169,240],417,411,2.01,'hoof'],
  tail:['tack',[511,269,233,243],615,381,.875,'tail'],
  tackSheet:['tack',[0,0,768,512]],
  bodySheet:['body',[0,0,768,512]]
};
function matchedAngles(name) {
  if(name==='rear') return {yaw:-Math.atan(.692),pitch:Math.atan(.164/Math.hypot(.692,1))};
  if(name==='tail') return {yaw:-5*rad,pitch:5*rad};
  if(['head','muzzle','brow'].includes(name)) return {yaw:23*rad,pitch:-1*rad};
  if(name==='saddle'||name==='tack') return {yaw:6*rad,pitch:4.4*rad};
  return {yaw:14*rad,pitch:3*rad};
}
const camera=()=>({...matchedAngles('body'),focus:'body',zoom:1,x:0,y:0});
function atMatch(c) {
  const view=matchedAngles(c.focus);
  return Math.cos(c.yaw-view.yaw)>.99999 && Math.abs(c.pitch-view.pitch)<.005;
}
const alignment=()=>({x:0,y:0,zoom:1});
let mode='side', active=0, linked=true, clay=false, third=false, models;
let manual=alignment(), detached=alignment(), frame=0;
const panes=['faceted','facetedRefined'].map((id,i)=>{
  const el=$('#panel').content.firstElementChild.cloneNode(true);
  main.insertBefore(el,art);
  const name=i?'B':'A';
  el.dataset.slot=i;
  el.setAttribute('aria-label','Model '+name);
  $('.letter',el).textContent=name;
  const canvas=$('.view',el), select=$('select',el), stance=$('.stance select',el);
  select.setAttribute('aria-label','Model '+name+' version and equipment');
  stance.setAttribute('aria-label','Model '+name+' stance');
  return {el,i,canvas,select,stance,id,cam:camera(),message:$('.message',el)};
});
for(const node of $$('i[data-icon]')) node.outerHTML=icon(node.dataset.icon);
if(!document.fullscreenEnabled) $('#full').hidden=true;

function setStance(p,value) {
  p.stance.value=value==='rear' && !p.id.startsWith('faceted')?'relaxed':value;
  $('.stance span',p.el).textContent=p.stance.selectedOptions[0].text;
  draw();
}
// In single-model views, keep the other cut of 04 ready for a like-for-like
// comparison. In A / B both selectors remain independent, including stance.
function matchAlternate(p) {
  const other=panes[1-p.i];
  if(mode==='pair'||!p.id.startsWith('faceted')||!other.id.startsWith('faceted')) return;
  const cut=['faceted','facetedbare'].includes(p.id)?'facetedRefined':'faceted';
  const id=p.id.endsWith('bare')?cut+'bare':cut;
  if(other.id!==id) equip(other,id);
  setStance(other,p.stance.value);
}
function equip(p,id) {
  p.id=p.select.value=id;
  const title=p.select.selectedOptions[0].text;
  const prefix=document.createElement('span');
  prefix.className='horse-name';
  prefix.textContent='Cinnamon ';
  $('.label',p.el).replaceChildren(prefix,title.slice(prefix.textContent.length));
  $('option[value="rear"]',p.stance).hidden=!id.startsWith('faceted');
  setStance(p,p.stance.value);
  p.canvas.setAttribute('aria-label',title+', interactive 3D model');
  showGeometry(p);
  draw();
}
function canIsolate(p) {
  return !!models?.[p.id]?.saddle && (mode!=='pair' || !linked || !!models[panes[1-p.i].id].saddle);
}
function showGeometry(p) {
  if(!models || !p.stage) return;
  const asset=models[p.id];
  const isolated=p.cam.focus==='tack' && !!asset.saddle;
  const mesh=isolated?asset.saddle:asset;
  if(p.stage.mesh===mesh) return;
  p.stage.set(mesh);
  $('.stance',p.el).hidden=isolated||p.id.startsWith('first');
  $('.stats',p.el).innerHTML=icon('triangle')+mesh.triangles.toLocaleString('en-US')+' tris';
  p.message.hidden=true;
}
function createStage(p){
  try {
    p.stage=new Noble.Stage(p.canvas, horseFragment);
    p.stage.gl.enable(p.stage.gl.CULL_FACE);
    equip(p,p.id);
  } catch(e) {
    p.message.hidden=false;
    p.message.textContent=e.message;
  }
}

function autoView(p) {
  const {pitch,yaw,focus}=p.cam;
  const bare=p.id.endsWith('bare');
  if(focus==='tack') return p.id.startsWith('faceted')?'facetedSaddle':'saddle';
  if(pitch>55*rad) return bare?'top':'saddled-top';
  if(Math.abs(Math.sin(yaw))>.78) return Math.sin(yaw)>0?'front':'back';
  if(p.id.startsWith('faceted')) {
    if(focus==='hoof') return 'facetedHoof';
    if(focus==='tail') return 'facetedTail';
    if(!bare) {
      if(['head','muzzle','brow'].includes(focus)) return 'facetedBridle';
      if(focus==='saddle') return 'facetedSaddle';
      if((focus==='rear'||focus==='body')&&Math.sin(yaw)<-.24) return 'rear';
      return 'faceted';
    }
  }
  if(['head','muzzle','brow'].includes(focus)) return bare?'face':'bridle';
  if(focus==='saddle' && !bare) return 'saddle';
  if(focus==='hoof' || focus==='tail') return focus;
  return bare?'bare':'equipped';
}
function updateControls() {
  const p=panes[active], c=p.cam;
  main.classList.toggle('clay',clay);
  for(const q of panes) q.el.classList.toggle('active',mode==='pair' && !linked && p===q);
  for(const b of $$('#angles button')) {
    if(b.hasAttribute('data-rear')) pressed(b,c.focus==='rear'&&atMatch(c));
    else if(b.hasAttribute('data-match')) pressed(b,c.focus!=='rear'&&atMatch(c));
    else pressed(b,Math.cos(c.yaw-b.dataset.angle*rad)>.99999 && Math.abs(c.pitch-(b.dataset.pitch||0)*rad)<.005);
  }
  $('option[value="tack"]',region).disabled=!canIsolate(p);
  region.value=c.focus;
  $('#focus-label').textContent=region.selectedOptions[0].text;
  const view=drawing.value==='auto'?autoView(p):drawing.value;
  $('#drawing-title').textContent=(drawing.value==='auto'?'Auto · ':'')+$('option[value="'+view+'"]',drawing).text;
  $('#blend output').textContent=slider.value+'%';
}
function layout(next) {
  mode=next;
  const pair=mode==='pair', overlay=mode==='overlay';
  // A linked older or bare model may not have a saddle draw range.
  if(models && pair && linked && !canIsolate(panes[active])) {
    for(const p of panes) if(p.cam.focus==='tack') p.cam.focus='saddle';
  }
  art.hidden=mode==='model'||(pair&&!third);
  main.className=mode+(!art.hidden&&!overlay?' with-art':'');
  $('#swap').hidden=$('#concept').hidden=!pair;
  $('#blend').hidden=!overlay;
  $('#adjust').hidden=art.hidden;
  $('#adjust span').textContent=overlay?'Alt + drag to align art':'Drag drawing to align';
  for(const b of $$('#modes button')) pressed(b,b.dataset.mode===mode);
  pressed($('#concept'),third);
  pressed($('#link'),linked);
  pressed($('#clay'),clay);
  $('#link').hidden=mode==='model';
  $('#link').innerHTML=icon(linked?'link':'unlink')+'<span>'+(linked?'Linked':'Separate')+'</span>';
  $('#link').title=pair?'Link model cameras (L)':'Link model zoom and pan to art (L)';
  $('#link').setAttribute('aria-label',linked?'Unlink cameras':'Link cameras');
  for(const p of panes) {
    p.el.hidden=!pair && p.i!==active;
    const button=$('.solo',p.el);
    button.innerHTML=icon(pair?'solo':'compare');
    button.title=pair?'Expand this horse':'Compare two models';
    button.setAttribute('aria-label',button.title);
  }
  artCanvas.tabIndex=overlay?-1:0;
  draw();
}
function activate(p){
  if(active!==p.i) {active=p.i;draw()}
}
function sync(p) {
  if(linked) Object.assign(panes[1-p.i].cam,p.cam);
  draw();
}
function resetArt() {manual=alignment();detached=alignment();draw()}
function reset() {
  for(const p of panes) {
    p.cam=camera();
    if(p.stance.value==='rear') setStance(p,'relaxed');
  }
  drawing.value='auto';
  slider.value='50';
  resetArt();
}
function focus(p,name) {
  if(name==='rear') return matchSheet('rear');
  if(p.cam.focus==='rear') {
    for(const q of panes) if((linked||q===p)&&q.stance.value==='rear') setStance(q,'relaxed');
  }
  if(atMatch(p.cam)) Object.assign(p.cam,matchedAngles(name));
  Object.assign(p.cam,{focus:name,zoom:1,x:0,y:0});
  resetArt();
  sync(p);
}
// The rear camera uses the same eye position as the Blender study.
const rearDistance=3.48/.004;
function orbit([x,d,y],cam) {
  x-=472; y=265-y;
  const a=Math.cos(cam.yaw), b=Math.sin(cam.yaw);
  const c=Math.cos(cam.pitch), s=Math.sin(cam.pitch), z=a*d-b*x;
  return [a*x+b*d, c*y-s*z, s*y+c*z];
}
function project(point,cam) {
  const [x,y,z]=orbit(point,cam);
  if(cam.focus!=='rear') return [x,y,1];
  const [u,v,w]=orbit(areas.rear,cam);
  const scale=1/(1-(z-w)/rearDistance);
  return [u+(x-u)*scale,v+(y-v)*scale,scale];
}
function unit(p) {
  const {clientWidth:w,clientHeight:h}=p.canvas, c=p.cam;
  const [,,,width,height,depth]=areas[c.focus];
  const a=Math.abs(Math.cos(c.yaw)), b=Math.abs(Math.sin(c.yaw));
  const sx=Math.max(width*a,depth*b)+Math.min(width*a,depth*b)*.28;
  const sy=Math.abs(Math.cos(c.pitch))*height+Math.abs(Math.sin(c.pitch))*(width*b+depth*a);
  const bottom=mode==='overlay'?60:h<320?37:48;
  return Math.max(.001,Math.min((w-24)/sx,(h-bottom-6)/sy));
}
function centerY(h) {
  const margin=mode==='overlay'?38:h<320?23:33;
  return h/2-Math.min(margin/2,h*.075);
}
function groundShadow(p,c,k,dx,dy,w,h,pose) {
  const ground=$('.ground',p.el);
  if(mode==='overlay'||!p.stage?.mesh) return;
  if(c.focus==='tack') {
    ground.style.backgroundImage='none';
    return;
  }
  const feet=p.stage.mesh.poses[pose].feet;
  const warm=mode==='side'&&!clay;
  const ink=warm?'68,28,12':'3,4,11';
  const shadows=[];
  function ellipse(x,y,rx,ry,opacity){
    const px=w/2+(x+dx)*k, py=h/2-(y+dy)*k;
    shadows.push(`radial-gradient(ellipse ${rx*k}px ${ry*k}px at ${px}px ${py}px, rgba(${ink},${opacity}), rgba(${ink},${opacity*.64}) 45%, transparent)`);
  }
  const pitch=Math.abs(Math.sin(c.pitch));
  for(const foot of feet) {
    const [x,y,s]=project(foot,c);
    ellipse(x,y,28*s,(3.8+20*pitch)*s,.57);
    ellipse(x+4,y,57*s,(8+38*pitch)*s,.22);
  }
  // Successive patches follow the projected spine in a three-quarter view.
  for(let i=0;i<5;i++){
    const [x,y]=project([355+i*96,0,518],c);
    ellipse(x,y,74+68*Math.abs(Math.cos(c.yaw)),8+78*pitch,c.focus==='rear' ? .35 : .19);
  }
  ground.style.backgroundImage=shadows.join(',');
  ground.style.opacity=String(1-clamp(-c.pitch*3,0,1));
}
function drawHorse(p) {
  showGeometry(p);
  const c=p.cam, k=unit(p)*c.zoom;
  const {clientWidth:w,clientHeight:h}=p.canvas;
  const [x,y]=project(areas[c.focus],c);
  const dx=c.x-x, dy=c.y-y+(h/2-centerY(h))/k;
  const factor=.004*ridingHorse04.scale;
  const pose=p.stance.value==='rear' ? 2 : p.stance.value==='relaxed' && p.stage?.mesh?.poses.length>1 ? 1 : 0;
  const perspective=c.focus==='rear' ?
    [...orbit(areas.rear,c).map(v=>v*factor),1/(rearDistance*factor)] : null;
  p.stage?.draw({...c,x:dx*factor,y:dy*factor,perspective},pose,k/factor,clay);
  p.canvas.style.opacity=mode==='overlay'?slider.value/100:1;
  groundShadow(p,c,k,dx,dy,w,h,pose);
  $('.percent',p.el).textContent=Math.round(100*c.zoom)+'%';
  axes($('.axes',p.el),c);
}
function draw() {
  if(frame) return;
  frame=requestAnimationFrame(()=>{
    frame=0;
    for(const p of panes) if(!p.el.hidden) drawHorse(p);
    if(!art.hidden) drawArt(panes[active]);
    updateControls();
  });
}

function drawArt(p) {
  const w=artCanvas.clientWidth,h=artCanvas.clientHeight;
  if(!w||!h) return;
  const dpr=Math.min(devicePixelRatio,2);
  if(artCanvas.width!==Math.round(w*dpr)||artCanvas.height!==Math.round(h*dpr)) {
    artCanvas.width=Math.round(w*dpr);
    artCanvas.height=Math.round(h*dpr);
  }
  const ctx=artCanvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const auto=drawing.value==='auto', key=auto?autoView(p):drawing.value;
  const [sheet,[left,top,width,height],ax,ay,ratio,anchor]=refs[key];
  const img=$('#'+sheet), msg=$('.message',art);
  msg.hidden=!!img.naturalWidth;
  if(!msg.hidden) {
    msg.textContent=img.complete?'Could not load the drawing.':'Opening concept…';
    return;
  }
  let x=w/2+manual.x, y=centerY(h)+manual.y;
  let scale=manual.zoom*Math.min((w-10)/width,(h-18)/height);
  const c=p.cam;
  const reflect=auto && !['front','back'].includes(key) && Math.cos(c.yaw)<0;
  if(auto) {
    // All side drawings share one scale per region. A pinned drawing is free
    // to move separately, including the complete multi-view sheets.
    const framing=linked || mode==='pair' ? c : detached;
    const k=unit(p)*framing.zoom;
    scale=k*manual.zoom/ratio;
    const [u,v]=project(areas[c.focus],c);
    const [a,b]=project(areas[anchor],c);
    x+=(a-u+framing.x)*k;
    y-=(b-v+framing.y)*k;
  }
  const source=img.naturalWidth/768;
  ctx.translate(x,y);
  ctx.scale(reflect?-scale:scale,scale);
  const dx=auto?left-ax:-width/2, dy=auto?top-ay:-height/2;
  ctx.drawImage(img,left*source,top*source,width*source,height*source,dx,dy,width,height);
  if(anchor) {
    // Blend the crop into the parchment without including adjacent drawings.
    ctx.globalCompositeOperation='destination-in';
    for(const vertical of [true,false]){
      const gradient=ctx.createLinearGradient(dx,dy,dx+(vertical?0:width),dy+(vertical?height:0));
      for(const stop of [0,.025,.975,1]) gradient.addColorStop(stop,stop===0||stop===1?'transparent':'black');
      ctx.fillStyle=gradient;
      ctx.fillRect(dx-1,dy-1,width+2,height+2);
    }
    ctx.globalCompositeOperation='source-over';
  }
}

function magnify(p,amount,x=0,y=0) {
  if(!p) {
    const next=clamp(manual.zoom*amount,.12,18);
    manual.x=x+(manual.x-x)*next/manual.zoom;
    manual.y=y+(manual.y-y)*next/manual.zoom;
    manual.zoom=next;
    draw();
    return;
  }
  const c=p.cam, k=unit(p), old=1/(k*c.zoom);
  c.zoom=clamp(c.zoom*amount,.27,20);
  const change=1/(k*c.zoom)-old;
  c.x+=x*change;
  c.y-=y*change;
  sync(p);
}
function interact(canvas,p) {
  const fingers=new Map();
  let moveDrawing=false, pan=false, moved=0, lastTap=0;
  const point=e=>{
    const r=canvas.getBoundingClientRect();
    return [e.clientX-r.left-r.width/2,e.clientY-r.top-centerY(r.height)];
  };
  function fit(){
    if(!p) return resetArt();
    activate(p);focus(p,'body');
  }
  canvas.ondblclick=fit;
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(p) activate(p);
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
    const target=e.altKey && mode==='overlay'?null:p;
    magnify(target,Math.exp(-clamp(delta*(e.ctrlKey ? .009 : .0019),-1,1)),...point(e));
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(p) activate(p);
    if(fingers.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    if(!fingers.size) {
      moveDrawing=!p||(mode==='overlay' && e.altKey);
      pan=moveDrawing||e.shiftKey||e.button!==0;
      moved=0;
    } else moved=20;
    fingers.set(e.pointerId,point(e));
    canvas.classList.add('dragging');
  };
  canvas.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const prev=fingers.get(e.pointerId), pt=point(e);
    let dx=pt[0]-prev[0],dy=pt[1]-prev[1];
    moved+=Math.hypot(dx,dy);
    if(fingers.size===2) {
      const other=[...fingers.values()].find(x=>x!==prev);
      const dist=v=>Math.max(3,Math.hypot(v[0]-other[0],v[1]-other[1]));
      magnify(moveDrawing?null:p,dist(pt)/dist(prev),(other[0]+prev[0])/2,(other[1]+prev[1])/2);
      dx/=2;dy/=2;
    }
    fingers.set(e.pointerId,pt);
    if(moveDrawing) {manual.x+=dx;manual.y+=dy;draw();return}
    const c=p.cam;
    if(pan||e.shiftKey||fingers.size===2) {
      c.x+=dx/(unit(p)*c.zoom);
      c.y-=dy/(unit(p)*c.zoom);
    } else {
      c.yaw+=dx*.009;
      c.pitch=clamp(c.pitch+dy*.008,-Math.PI/2,Math.PI/2);
    }
    sync(p);
  };
  canvas.onpointerup=e=>{
    if(e.pointerType==='touch' && moved<6) {
      const now=performance.now();
      if(lastTap && now-lastTap<320) fit();
      lastTap=now;
    }
  };
  canvas.onlostpointercapture=e=>{
    fingers.delete(e.pointerId);
    if(!fingers.size)canvas.classList.remove('dragging');
  };
  canvas.onkeydown=e=>{
    if(p) activate(p);
    const x=(e.key==='ArrowRight')-(e.key==='ArrowLeft');
    const y=(e.key==='ArrowDown')-(e.key==='ArrowUp');
    if(!x&&!y)return;
    e.preventDefault();
    if(!p){manual.x+=x*16;manual.y+=y*16;draw();return}
    const c=p.cam;
    if(e.shiftKey) {
      c.x+=x*24/(unit(p)*c.zoom);
      c.y-=y*24/(unit(p)*c.zoom);
    } else {
      c.yaw+=x*15*rad;
      c.pitch=clamp(c.pitch+y*15*rad,-Math.PI/2,Math.PI/2);
    }
    sync(p);
  };
}

const observer=new ResizeObserver(draw);
for(const p of panes) {
  const at=s=>$(s,p.el);
  createStage(p);
  p.canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();p.stage=null;
    p.message.hidden=false;p.message.textContent='Recovering graphics…';
  });
  p.canvas.addEventListener('webglcontextrestored',()=>createStage(p));
  p.el.onpointerdown=()=>activate(p);
  p.stance.onchange=()=>{
    activate(p);
    setStance(p,p.stance.value);
    matchAlternate(p);
  };
  p.select.onchange=()=>{
    activate(p);
    const current=p.id, other=panes[1-p.i];
    equip(p,p.select.value);
    if(p.cam.focus==='tack' && !models?.[p.id]?.saddle) focus(p,p.id.endsWith('bare')?'body':'saddle');
    // Keep an alternate ready when selecting gear from a single-model layout.
    if(mode!=='pair' && p.id===other.id) equip(other,current);
    matchAlternate(p);
    resetArt();
  };
  at('.in').onclick=()=>{activate(p);magnify(p,1.25)};
  at('.out').onclick=()=>{activate(p);magnify(p,.8)};
  at('.percent').onclick=()=>{activate(p);focus(p,'body')};
  at('.solo').onclick=()=>{activate(p);layout(mode==='pair'?(third?'side':'model'):'pair')};
  interact(p.canvas,p);
  observer.observe(p.canvas);
}
interact(artCanvas,null);
observer.observe(artCanvas);
for(const img of $$('img')) img.onload=img.onerror=draw;
for(const b of $$('#modes button')) b.onclick=()=>layout(b.dataset.mode);
for(const b of $$('#angles button')) b.onclick=()=>{
  if(b.hasAttribute('data-rear')) return matchSheet('rear');
  const p=panes[active];
  if(p.cam.focus==='rear' && !b.hasAttribute('data-match')) focus(p,'body');
  const angles={yaw:b.dataset.angle*rad,pitch:(b.dataset.pitch||0)*rad};
  Object.assign(p.cam,b.hasAttribute('data-match')?matchedAngles(p.cam.focus):angles);
  resetArt();sync(p);
};
function toggleArt() {
  if(mode==='pair'){third=!third;layout(mode)}
  else layout(mode==='model'?'side':'model');
}
$('#close').onclick=$('#concept').onclick=toggleArt;
$('#align').onclick=()=>{
  drawing.value='auto';
  resetArt();
  detached={...panes[active].cam};
};
drawing.onchange=resetArt;
slider.oninput=draw;
function matchSheet(view) {
  const top=view==='top'||view==='saddled-top', rear=view==='rear';
  const activePane=panes[active];
  for(const p of panes) {
    if(p!==activePane && !linked) continue;
    const prefix=p.id.replace(/bare$|^equipped$/g,'');
    equip(p,view==='top'?prefix+'bare':prefix||'equipped');
    setStance(p,top?'symmetric':rear?'rear':'relaxed');
    Object.assign(p.cam,camera(),top?{yaw:0,pitch:Math.PI/2}:rear?{focus:'rear',...matchedAngles('rear')}:{});
  }
  drawing.value='auto';
  resetArt();
}
region.onchange=()=>{
  if(['top','saddled-top','profile'].includes(region.value)) matchSheet(region.value);
  else focus(panes[active],region.value);
};
$('#reset').onclick=reset;
$('#swap').onclick=()=>{
  const [a,b]=panes;
  [a.cam,b.cam]=[b.cam,a.cam];
  const sa=a.stance.value,sb=b.stance.value;
  const first=a.id;
  equip(a,b.id);equip(b,first);
  setStance(a,sb);setStance(b,sa);
  activate(panes[1-active]);
};
$('#link').onclick=()=>{
  linked=!linked;
  if(linked)resetArt();
  else detached={...panes[active].cam};
  sync(panes[active]);layout(mode);
};
$('#clay').onclick=()=>{clay=!clay;pressed($('#clay'),clay);draw()};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('select,input'))return;
  const k=e.key.toLowerCase(), p=panes[active];
  const actions={r:'reset',l:'link',g:'clay',s:'swap'};
  if(Object.hasOwn(actions,k) && !$('#'+actions[k]).hidden)$('#'+actions[k]).click();
  if(k==='c')toggleArt();
  if(k==='o')layout(mode==='overlay'?'side':'overlay');
  if(k==='='||k==='+'||k==='-') magnify(e.target===artCanvas?null:p,k==='-' ? .8 : 1.25);
  if(k==='escape'&&mode!=='side')layout('side');
});
function preset(){
  const hash=location.hash.slice(1);
  const compare=hash.match(/^(before|original)(-|$)/);
  const view=compare ? hash.slice(compare[0].length)||'body' : hash;
  active=0;
  linked=true;clay=false;third=false;
  reset();
  equip(panes[0],view==='bare'?'facetedbare':'faceted');
  // Keep the older #pair comparison with 03 available by direct link.
  const previous=compare?.[1]==='original'?'facetedOriginal':'facetedRefined';
  equip(panes[1],view==='pair'?'equipped':previous+(view==='bare'?'bare':''));
  for(const p of panes) {
    setStance(p,['symmetric','head','brow','muzzle'].includes(view)?'symmetric':'relaxed');
    if(view==='symmetric') Object.assign(p.cam,{yaw:25*rad,pitch:5*rad});
  }
  if(view==='top'||view==='saddled-top') matchSheet(view);
  if(view==='sheet') drawing.value='facetedSheet';
  if(Object.hasOwn(areas,view))focus(panes[active],view);
  layout(compare?'pair':['model','overlay','pair'].includes(view)?view:'side');
}
window.addEventListener('hashchange',preset);
preset();
Promise.all([ridingHorse04,ridingHorse04Refined,ridingHorse04Original,ridingHorse03,ridingHorse02,ridingHorse].map(unpack)).then(([current,refined,original,data,last,first])=>{
  models={
    faceted:current.equipped,facetedbare:current.bare,
    facetedRefined:refined.equipped,facetedRefinedbare:refined.bare,
    facetedOriginal:original.equipped,facetedOriginalbare:original.bare,
    ...data,old:last.equipped,oldbare:last.bare,first:first.equipped,firstbare:first.bare
  };
  for(const p of panes) equip(p,p.id);
}).catch(e=>{
  for(const p of panes) p.message.textContent='Cannot load horse. '+e.message;
});
