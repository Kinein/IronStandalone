'use strict';

const $ = (query, el=document) => el.querySelector(query);
const $$ = (query, el=document) => [...el.querySelectorAll(query)];
const paths = {
  female:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 15v7m-3-3h6',
  male:'M15 14.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M13.2 9.8L21 2m-7 0h7v7',
  art:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 3 3 5-6 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  solo:'M10 5H5v5M5 5l6 6m3 8h5v-5m0 5-6-6',
  split:'M3 4h18v16H3zM12 4v16',
  prev:'M15 6l-6 6 6 6', next:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',
  minus:'M5 12h14', plus:'M5 12h14M12 5v14', close:'M6 6l12 12M18 6 6 18',
  swap:'M3 8h17l-4-4M21 16H4l4 4', triangle:'M12 3 2 20h20Z',
  link:'M10 13.5a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7L11 5m2 14-2 2a5 5 0 0 1-7-7l3-3a5 5 0 0 1 7 0',
  unlink:'M8 3v3M3 8h3m12 8h3m-5 2v3M14 5l1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-5 0m-3 6-1 1a4 4 0 0 1-6-6l3-3a4 4 0 0 1 5 0',
  pose:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 15l1-6h8l1 6m-7-6v6l-1 7m5-13v6l1 7',
  focus:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3m0 8v3q0 2-2 2h-3M8 21H5q-2 0-2-2v-3M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  fit:'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5M9 9h6v6H9z',
  clay:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M5 15a9.5 9.5 0 0 0 14-9M9 18a11 11 0 0 0 11-9',
  reset:'M4 10a8.3 8.3 0 1 1 .5 6M4 4v6h6',
  orbit:'M17 7c3 .9 5 2.8 5 5 0 3-4.5 5-10 5s-10-2-10-5c0-2.2 2-4 5-5m2 7 3 3-3 3',
  pan:'M12 3v18M3 12h18M9 6l3-3 3 3M6 9l-3 3 3 3m12-6 3 3-3 3M9 18l3 3 3-3',
  wheel:'M5 10a7 7 0 1 1 14 0v5a7 7 0 1 1-14 0ZM12 6v4'
};
const icon = name => '<svg aria-hidden="true" class="icon glyph-'+name+'" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
const all = {
  f: Array.from({length:16},(_,i)=>'f'+String(i+1).padStart(2,'0')),
  m:['m1','m2','mB','mB2','mB3','mB4','mB5','mB6','mB7','mB8','mB9','mB10','mB11','mB12','mB13'],
  hf:['hf01','hf02','hf03','hf04','hf05','hf06','hf07','hf08','hf09','hf10','hf12','hf13'],
  h:['h01','h02','h03'],
  huf:['huf01','huf02','huf03','huf04','huf05','huf06','huf07','huf08'],
  hu:['hu01','hu02','hu03','hu04','hu05','hu06','hu07','hu08','hu09','hu10','hu11','hu12','hu13']
};
const seriesName = {f:'Noble Female',m:'Noble Male',hf:'Halfling Female',h:'Halfling Male',huf:'Human Female',hu:'Human Male'};
const seriesOf = id => id.match(/^(huf|hu|hf)/)?.[0] ?? id[0];
const references = {
  f:{pixels:727,middle:390,front:[0,861,419],side:[861,1194,1025],back:[1194,2061,1636]},
  m:{pixels:716,middle:371,front:[0,872,432.4],side:[872,1182,1025],back:[1182,2061,1630]},
  hf:{pixels:721,middle:380.5,front:[0,850,399.8],side:[850,1184,1018],back:[1184,2061,1657]},
  huf:{pixels:730.5,middle:382.75,front:[0,850,426.95],side:[850,1184,1027],back:[1184,2060,1633.6]},
  hu:{pixels:724,middle:380,front:[0,850,408.65],side:[850,1184,1009],back:[1184,2061,1641.6]},
  h:{pixels:715,middle:380.5,front:[0,850,402.25],side:[850,1184,1022],back:[1184,2061,1641.1]}
};
function title(id){
  const series=seriesOf(id);
  const prefix={f:'Female ',m:'Male ',hf:'Halfling F',h:'Halfling M',huf:'Human F',hu:'Human M'};
  return prefix[series]+id.slice(series.length).replace(/^([12])$/, '0$1');
}
const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
const pressed = (el,state) => el.setAttribute('aria-pressed',String(state));
const camera = () => ({yaw:0,pitch:0,anchor:0,pivotX:0,x:0,y:0,zoom:1,focus:'body'});
const main=$('main'), art=$('#art'), drawing=$('#drawing');
let pose=0, linked=true, clay=false, active=1, solo=-1;
let artZoom=1, artX=0, artY=0, artImage=null, artSerial=0;
const panes = [0,1].map(i=>{
  const el=$('#panel').content.firstElementChild.cloneNode(true);
  main.insertBefore(el,art);
  el.dataset.slot=i;
  const name = i ? 'B' : 'A';
  el.setAttribute('aria-label','Model '+name);
  $('.letter',el).textContent=name;
  const select=$('select',el);
  select.setAttribute('aria-label','Model '+name+' version');
  for(const [series,keys] of Object.entries(all)){
    const group=document.createElement('optgroup');
    group.label=seriesName[series];
    for(const id of keys) group.append(new Option(title(id),id));
    select.append(group);
  }
  const canvas=$('.view',el);
  const p={el,canvas,i,select,cam:camera(),message:$('.message',el),id:'',serial:0};
  try { p.stage=new Noble.Stage(canvas); }
  catch(e) { p.message.textContent=e.message; }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    p.message.textContent='Recovering graphics…';
    p.message.hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    p.stage=new Noble.Stage(canvas);
    choose(p,p.id);
  });
  return p;
});
for (const el of $$('i[data-icon]')) el.outerHTML=icon(el.dataset.icon);
if (!document.fullscreenEnabled) $('#full').hidden=true;

function commonSeries(){
  const series=seriesOf(panes[0].id);
  return series===seriesOf(panes[1].id) ? series : '';
}
function activate(p){
  active=p.i;
  for (const q of panes) q.el.classList.toggle('active',!linked && p===q && solo===-1);
  updateControls();
}
const angleOf = button => Number(button.dataset.angle)*Math.PI/180;
const pitchOf = button => Number(button.dataset.pitch || 0)*Math.PI/180;
function updateControls(){
  const c=panes[active].cam;
  for(const b of $$('#series button')) pressed(b,b.dataset.series===commonSeries());
  for(const b of $$('#angles button'))
    pressed(b,Math.cos(c.yaw-angleOf(b))>.99999 && Math.abs(c.pitch-pitchOf(b))<.005);
  $('#focus').value=c.focus;
  $('#focus-label').textContent=$('#focus').selectedOptions[0]?.text || 'Custom';
}
async function choose(p,id){
  const serial=++p.serial;
  p.id=p.select.value=id;
  const versions=all[seriesOf(id)];
  $('.label',p.el).textContent=title(id);
  $('.prev',p.el).disabled=id===versions[0];
  $('.next',p.el).disabled=id===versions.at(-1);
  p.canvas.setAttribute('aria-label',title(id)+', interactive 3D model');
  $('.stats',p.el).textContent='';
  p.canvas.style.visibility='hidden';
  p.el.dataset.ready='false';
  updateControls();
  if(!p.stage) return;
  p.message.hidden=false;
  p.message.textContent='Opening model…';
  try {
    const mesh=await Noble.model(id);
    if(p.serial!==serial) return;
    p.stage.set(mesh);
    $('.stats',p.el).innerHTML=icon('triangle')+mesh.triangles.toLocaleString('en-US')+' tris';
    p.message.hidden=true;
    p.canvas.style.visibility='';
    p.el.dataset.ready='true';
    draw();
  } catch(e) {
    if(p.serial!==serial) return;
    p.message.textContent=e.message;
    console.error(e);
  }
}
function selectVersion(p,id){
  const seriesChanged=seriesOf(p.id)!==seriesOf(id);
  activate(p);
  choose(p,id);
  if(commonSeries() || solo!==-1) switchReference(seriesOf(id));
  if(seriesChanged && p.cam.focus) focus(p,p.cam.focus);
  sync(p);
}

function unit(p){
  const {clientWidth:w,clientHeight:h}=p.canvas;
  const broad = linked && solo===-1 ? panes.some(q=>q.id.startsWith('h')) : p.id.startsWith('h');
  const width = broad ? (pose ? 2.18 : 1.24) : (pose ? 2.03 : .81);
  return Math.max(.1,Math.min((h-38)/2.03,(w-24)/width));
}
function scale(p){return unit(p)*p.cam.zoom}
// Keep a close-up anchored as the camera tilts. Orbit about the model's
// centerline, except for an arm or hand which has its own off-axis pivot.
function orbit(c,yaw,pitch){
  const x = c.focus ? c.pivotX : 0;
  const y = c.anchor;
  const projectedY=(a,b)=>Math.cos(b)*y+Math.sin(b)*Math.sin(a)*x;
  c.x+=x*(Math.cos(c.yaw)-Math.cos(yaw));
  c.y+=projectedY(c.yaw,c.pitch)-projectedY(yaw,pitch);
  c.yaw=yaw;
  c.pitch=pitch;
}
function focus(p,name){
  const c=p.cam;
  const regions=p.id.startsWith('huf') ? {
    body:[2.03,pose?2.18:1.24,0],head:[.385,.40,.788],
    chest:[.42,.80,.50],torso:[.76,.78,.365],hips:[.51,.70,.045],legs:[1.08,.78,-.455],
    arm:pose?[.42,.89,.54,.563]:[.86,.54,.225,.31],
    feet:[.35,.74,-.81],hand:pose?[.35,.48,.54,.808]:[.48,.5,-.05,.34]
  } : p.id.startsWith('hu') ? {
    body:[2.03,pose?2.18:1.24,0],head:[.36,.40,.80],
    chest:[.42,.84,.53],torso:[.76,.86,.37],hips:[.56,.74,.02],legs:[1.1,.81,-.44],
    arm:pose?[.43,.88,.53,.59]:[.86,.52,.225,.31],
    feet:[.35,.76,-.81],hand:pose?[.35,.48,.53,.858]:[.48,.5,-.05,.34]
  } : p.id.startsWith('h') ? {
    body:[2.03,pose?2.18:1.24,0],head:[.48,.55,.734],
    chest:[.53,1.04,.43],torso:[.80,.96,.275],hips:[.61,.86,-.157],legs:[1.02,.92,-.48],
    arm:pose?[.43,.93,.46,.56]:[.86,.52,.205,.374],
    feet:[.39,.94,-.79],hand:pose?[.39,.51,.46,.86]:[.53,.47,-.095,.466]
  } : {
    body:[2.03,pose?2.03:.81,0],head:[.405,.52,.814],
    chest:[.408,.507,.58],torso:[.86,.8,.405],hips:[.64,.72,.03],legs:[1.34,.66,-.337],
    arm:pose?[.41,.94,.55,.55]:[.93,.48,.25,.27],
    feet:[.39,.78,-.815],hand:pose?[.36,.42,.535,.811]:[.4,.4,-.085,.282]
  };
  const [height,width,y,x=0]=regions[name];
  c.pivotX=x;
  c.anchor=y;
  c.x=-x*Math.cos(c.yaw);
  c.y=-y*Math.cos(c.pitch)-x*Math.sin(c.pitch)*Math.sin(c.yaw);
  c.zoom=name==='body'?1:clamp(Math.min(p.canvas.clientHeight/height,p.canvas.clientWidth/width)/unit(p),.45,25);
  c.focus=name;
}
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

let raf=0;
function draw(){
  if(raf) return;
  raf=requestAnimationFrame(()=>{
    raf=0;
    for(const p of panes){
      if(p.el.hidden) continue;
      const c=p.cam, k=scale(p);
      p.stage?.draw(c,pose,k,clay);
      const shadow=$('.ground',p.el);
      shadow.style.width=k*.93+'px';
      shadow.style.height=k*(.08+Math.max(0,Math.sin(c.pitch))*.35)+'px';
      shadow.style.left=p.canvas.clientWidth/2+c.x*k+'px';
      shadow.style.top=p.canvas.clientHeight/2+(.936*Math.cos(c.pitch)-c.y)*k+'px';
      shadow.style.opacity=String(Math.max(0,1-Math.abs(c.pitch)*1.6));
      $('.percent',p.el).textContent=Math.round(100*c.zoom)+'%';
      axes($('.axes',p.el),c);
    }
    updateControls();
    paintArt();
  });
}

function sync(p){
  if(linked) Object.assign(panes[1-p.i].cam,p.cam);
  draw();
}
function centerArt(){artZoom=1;artX=0;artY=0;draw()}
function switchReference(series){
  if(series===$('#art-series').value) return;
  $('#art-series').value=series;
  if(!art.hidden) loadArt();
}
async function loadArt(){
  const series=$('#art-series').value;
  const face=$('option[value="face"]',drawing);
  face.hidden=face.disabled=series!=='f';
  if(face.hidden && drawing.value==='face') drawing.value='auto';
  const serial=++artSerial;
  const status=$('.message',art);
  $('#art-title').textContent=seriesName[series]+' concept';
  artImage=null;
  status.hidden=false;status.textContent='Opening concept…';
  centerArt();
  try{
    const img=await Noble.picture(drawing.value==='face'?'portrait-f':'art-'+series);
    if(artSerial!==serial)return;
    artImage=img;
    status.hidden=true;draw();
  }catch(e){if(serial===artSerial)status.textContent=e.message}
}
function paintArt(){
  if(art.hidden)return;
  const cv=$('canvas',art),ctx=cv.getContext('2d');
  const w=cv.clientWidth,h=cv.clientHeight, dpr=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  if(!artImage)return;
  const p=panes[active],cam=p.cam,series=$('#art-series').value;
  const raw=drawing.value, isAuto=raw==='auto';
  const cosine=Math.cos(cam.yaw);
  const view=isAuto?(cosine>.707?'front':cosine<-.707?'back':'side'):raw;
  const mirror=isAuto && view==='side' && Math.sin(cam.yaw)>0;
  $('#art-choice').textContent=isAuto ? 'Auto · '+view : drawing.selectedOptions[0].text;
  const img=artImage, full=view==='sheet'||view==='face';
  const ranges=references[series];
  const [start,end,center]=full?[0,img.width,img.width/2]:ranges[view];
  const pixels=ranges.pixels;
  let k=Math.min(w/(end-start), (h-55)/img.height);
  if(!full) {
    const width=view==='side' ? .75 : series.startsWith('h') ? 2.18 : 2.03;
    const fit=isAuto ? Math.min(unit(p),(h-38)/2.03) : Math.min((h-38)/2.03,(w-24)/width);
    k=fit*1.88/pixels;
    if(isAuto)k*=cam.zoom;
  }
  k=Math.max(.001,k)*artZoom;
  const x=w/2+artX+(isAuto?cam.x*pixels/1.88*k:0);
  const offset = cam.y+cam.anchor*(Math.cos(cam.pitch)-1);
  const y=h/2+artY-(isAuto?offset*pixels/1.88*k:0);
  const middle=full?img.height/2:ranges.middle;
  ctx.translate(x,y);
  ctx.scale(mirror?-k:k,k);
  ctx.drawImage(img,start,0,end-start,img.height,start-center,-middle,end-start,img.height);
}

function layout(){
  for (const p of panes){
    p.el.hidden=solo!==-1 && solo!==p.i;
    const button=$('.solo',p.el);
    button.innerHTML=icon(solo===-1?'solo':'split');
    button.title=solo===-1?'Expand this model':'Return to comparison';
    button.setAttribute('aria-label',button.title);
  }
  main.classList.toggle('one',solo!==-1);
  main.classList.toggle('with-art',!art.hidden);
  $('#swap').hidden=solo!==-1;
  pressed($('#concept'),!art.hidden);
  draw();
}
function toggleArt(){
  art.hidden=!art.hidden;
  if(!art.hidden){
    $('#art-series').value=seriesOf(panes[active].id);
    loadArt();
  }
  layout();
}
function zoom(p,factor,x=0,y=0){
  const c=p.cam, old=1/scale(p);
  c.zoom=clamp(c.zoom*factor,.45,25);
  const shift=1/scale(p)-old;
  c.x+=x*shift;
  c.y-=y*shift;
  c.focus='';
  if(Math.abs(c.pitch)<.7)c.anchor=clamp(-c.y/Math.cos(c.pitch),-.93,.93);
  sync(p);
}
function interact(canvas,p){
  const touches=new Map();
  let pan=false, lastTap=0, moved=0;
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2];
  }
  function magnify(k,x,y){
    if(p)zoom(p,k,x,y);
    else {
      const next=clamp(artZoom*k,.12,20);
      artX=x+(artX-x)*next/artZoom;
      artY=y+(artY-y)*next/artZoom;
      artZoom=next;draw();
    }
  }
  function fit(){
    if(!p)return centerArt();
    activate(p);focus(p,'body');sync(p);
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.ondblclick=fit;
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(p)activate(p);
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
    magnify(Math.exp(-clamp(delta*(e.ctrlKey ? .009 : .0019),-1,1)),...point(e));
  },{passive:false});
  canvas.onpointerdown=e=>{
    if(p)activate(p);
    if(touches.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,point(e));
    canvas.classList.add('dragging');
    moved=touches.size===1?0:20;
    pan=e.button!==0||e.shiftKey||!p;
  };
  canvas.onpointermove=e=>{
    if(!touches.has(e.pointerId))return;
    const prev=touches.get(e.pointerId), pt=point(e);
    let dx=pt[0]-prev[0],dy=pt[1]-prev[1];
    moved+=Math.hypot(dx,dy);
    if(touches.size===2){
      const other=[...touches.values()].find(v=>v!==prev);
      const dist=v=>Math.max(3,Math.hypot(v[0]-other[0],v[1]-other[1]));
      magnify(dist(pt)/dist(prev),(other[0]+prev[0])/2,(other[1]+prev[1])/2);
      dx/=2;dy/=2;
    }
    touches.set(e.pointerId,pt);
    if(!p){artX+=dx;artY+=dy;draw();return}
    const c=p.cam;
    if(pan||e.shiftKey||touches.size===2) {
      c.x+=dx/scale(p);
      c.y-=dy/scale(p);
      c.focus='';
      if(Math.abs(c.pitch)<.7)c.anchor=clamp(-c.y/Math.cos(c.pitch),-.93,.93);
    } else {
      orbit(c,c.yaw+dx*.009,clamp(c.pitch+dy*.008,-Math.PI/2,Math.PI/2));
    }
    sync(p);
  };
  canvas.onpointerup=e=>{
    if(e.pointerType==='touch' && moved<6){
      if(lastTap && performance.now()-lastTap<320)fit();
      lastTap=performance.now();
    }
  };
  canvas.onlostpointercapture=e=>{
    touches.delete(e.pointerId);
    if(!touches.size)canvas.classList.remove('dragging');
  };
  canvas.onkeydown=e=>{
    if(!p)return;
    activate(p);
    const x=(e.key==='ArrowRight')-(e.key==='ArrowLeft');
    const y=(e.key==='ArrowDown')-(e.key==='ArrowUp');
    if(x||y) {
      e.preventDefault();
      if(e.shiftKey){p.cam.x+=x*24/scale(p);p.cam.y-=y*24/scale(p);p.cam.focus=''}
      else orbit(p.cam,p.cam.yaw+x*Math.PI/12,clamp(p.cam.pitch+y*Math.PI/12,-Math.PI/2,Math.PI/2));
      sync(p);
    }
  };
}

for(const p of panes){
  const at=s=>$(s,p.el);
  const step=i=>{const list=all[seriesOf(p.id)];selectVersion(p,list[list.indexOf(p.id)+i])};
  p.select.onchange=()=>selectVersion(p,p.select.value);
  p.el.onpointerdown=()=>{activate(p);draw()};
  at('.prev').onclick=()=>step(-1);
  at('.next').onclick=()=>step(1);
  at('.in').onclick=()=>{activate(p);zoom(p,1.25)};
  at('.out').onclick=()=>{activate(p);zoom(p,.8)};
  at('.percent').onclick=()=>{activate(p);focus(p,'body');sync(p)};
  at('.solo').onclick=()=>{
    solo=solo===-1?p.i:-1;
    activate(p);
    if(solo!==-1)switchReference(seriesOf(p.id));
    layout();
  };
  interact(p.canvas,p);
}
interact($('canvas',art),null);
function showSeries(series,versions=all[series]){
  const single=versions.length===1;
  panes.forEach((p,i)=>choose(p,versions.at(i-2) ?? versions[0]));
  if(single){
    solo=active;
    if(art.hidden)toggleArt();
    else layout();
  } else if(solo!==-1){
    solo=-1;
    layout();
  }
  switchReference(series);
  if(series.startsWith('hu') && art.hidden===Boolean(pose))toggleArt();
  for(const p of panes) if(!p.el.hidden && p.cam.focus) focus(p,p.cam.focus);
  sync(panes[active]);
}
for(const button of $$('#series button')){
  button.onclick=()=>{
    if(button.dataset.series.startsWith('hu')){
      $('#pose').value='1';
      $('#pose').dispatchEvent(new Event('change'));
    }
    showSeries(button.dataset.series);
  };
}
for(const button of $$('#angles button')){
  button.onclick=()=>{
    const p=panes[active];
    orbit(p.cam,angleOf(button),pitchOf(button));
    sync(p);
  };
}
$('#concept').onclick=$('#close').onclick=toggleArt;
$('#art-series').onchange=drawing.onchange=loadArt;
$('#fit-art').onclick=()=>{
  if(drawing.value==='auto'){
    drawing.value=Math.cos(panes[active].cam.yaw)>.707?'front':Math.cos(panes[active].cam.yaw)<-.707?'back':'side';
  }
  centerArt();
};
$('#swap').onclick=()=>{
  const [a,b]=panes;
  [a.cam,b.cam]=[b.cam,a.cam];
  const old=a.id;
  choose(a,b.id);choose(b,old);
  activate(panes[1-active]);
};
$('#link').onclick=()=>{
  linked=!linked;
  pressed($('#link'),linked);
  $('#link').setAttribute('aria-label',linked?'Unlink cameras':'Link cameras');
  $('#link').innerHTML=icon(linked?'link':'unlink')+'<span>'+(linked?'Linked':'Separate')+'</span>';
  activate(panes[active]);
  sync(panes[active]);
};
$('#pose').onchange=e=>{
  pose=Number(e.target.value);
  $('#pose-label').textContent=e.target.selectedOptions[0].text;
  for(const p of panes){
    if(p.cam.focus && !p.el.hidden)focus(p,p.cam.focus);
  }
  sync(panes[active]);
};
$('#clay').onclick=()=>{clay=!clay;pressed($('#clay'),clay);draw()};
$('#focus').onchange=e=>{
  const p=panes[active];
  focus(p,e.target.value);
  centerArt();
  sync(p);
};
$('#reset').onclick=()=>{
  for(const p of panes)p.cam=camera();
  centerArt();
  draw();
};
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('select,input'))return;
  const k=e.key.toLowerCase(), p=panes[active];
  const actions={r:'reset',l:'link',g:'clay',c:'concept',s:'swap'};
  if(Object.hasOwn(actions,k) && !$('#'+actions[k]).hidden)$('#'+actions[k]).click();
  if(k==='='||k==='+')zoom(p,1.25);
  if(k==='-')zoom(p,.8);
  if(k==='escape'&&solo!==-1){solo=-1;layout()}
});
const resize = new ResizeObserver(()=>{
  for(const p of panes){
    if(!p.el.hidden && p.cam.focus && p.cam.focus!=='body')focus(p,p.cam.focus);
  }
  if(linked)sync(panes[active]);else draw();
});
for(const p of panes)resize.observe(p.canvas);
resize.observe($('canvas',art));
layout();
function openSeries(){
  const view=location.hash;
  const standingPair={
    '#human-08-09':['hu08','hu09'],
    '#human-08-10':['hu08','hu10'],
    '#human-09-10':['hu09','hu10'],
    '#human-10-11':['hu10','hu11'],
    '#human-shoulders':['hu11','hu12']
  }[view];
  const standing=!!standingPair || view==='#human-relaxed' || view==='#human-female-relaxed' || view==='#halfling-female-relaxed';
  const series=standingPair ? 'hu' : {
    '#human-female':'huf', '#human-female-face':'huf', '#human-female-relaxed':'huf',
    '#human':'hu', '#human-face':'hu', '#human-arm':'hu', '#human-relaxed':'hu', '#human-curve':'hu',
    '#halfling-female':'hf', '#halfling-female-relaxed':'hf', '#halfling':'h'
  }[view] ?? 'f';
  $('#pose').value=series.startsWith('h') && !standing?'1':'0';
  pose=Number($('#pose').value);
  $('#pose-label').textContent=$('#pose').selectedOptions[0].text;
  // Keep the face study on the two versions with different temple shading.
  showSeries(series,view==='#human-face' ? ['hu05','hu06'] : standingPair ?? all[series]);
  if(series.startsWith('hu')){
    const shoulders=view==='#human-shoulders' || view==='#human-10-11';
    clay=shoulders || view==='#human-arm';
    pressed($('#clay'),clay);
    const region=shoulders?'torso':view==='#human-curve'?'chest':view==='#human-arm'?'arm':view.endsWith('-face')?'head':'body';
    for(const p of panes)focus(p,region);
    centerArt();
    sync(panes[active]);
  }
  if(series==='hf' && art.hidden!==standing)toggleArt();
}
window.addEventListener('hashchange',openSeries);
openSeries();
