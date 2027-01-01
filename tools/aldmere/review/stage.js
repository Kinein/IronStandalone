'use strict';
(function(){
  const api=window.Studio,{S,A,$,C,icon,on,ratio,selected,current,mayLeave,toast}=api;
  const views=['art','game'],W=$('workspace'),bar=$('divider');
  const colors={note:'#ffce82',keep:'#87f1b6',change:'#ff8779'};
  const ns='http://www.w3.org/2000/svg';
  function svg(kind,atts={}){
    const v=document.createElementNS(ns,kind);
    for(const [k,t] of Object.entries(atts))v.setAttribute(k,t);
    return v;
  }
  function svgRoot(){return svg('svg',{'class':'annotations','aria-hidden':'true'})}
  const panes={};
  for(const side of views){
    const box=$(side),pane=box.querySelector('.pane'),media=api.el('div',null,'media'),ink=svgRoot();
    panes[side]={side,box,pane,media,ink};
    pane.append(media,ink);
  }
  let sequence=0,gesture=null,handles=new Map(),inkDraft=null;
  const fitPx=x=>Math.round(x*100)/100+'px';
  function sizeBox(e,x,y,w,h){
    Object.assign(e.style,{left:fitPx(x),top:fitPx(y),width:fitPx(w),height:fitPx(h)});
  }
  function paint(root,n,geom,active=false,hover=false){
    const color=colors[n.tone],g=svg('g',{'data-id':n.id||0});
    const XY=pt=>C.position(geom,...pt);
    const p=n.points.map(XY),[a,b]=p;
    function stroke(type,attrs){
      const points={...attrs,'stroke-linecap':'round','stroke-linejoin':'round','fill':'none'};
      g.append(svg(type,{...points,stroke:'#0c1216','stroke-width':5,'stroke-opacity':.68}),
        svg(type,{...points,stroke:color,'stroke-width':2.6}));
      if(hover)g.append(svg(type,{...points,stroke:'transparent','stroke-width':16,class:'hit','pointer-events':'stroke'}));
    }
    if(n.tool==='oval'&&b)stroke('ellipse',{cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,
      rx:Math.max(1,Math.abs(a[0]-b[0])/2),ry:Math.max(1,Math.abs(a[1]-b[1])/2)});
    if(n.tool==='arrow'&&b){
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const r=Math.min(17,Math.hypot(a[1]-b[1],a[0]-b[0])*.5);
      const head=z=>[b[0]-r*Math.cos(angle+z),b[1]-r*Math.sin(angle+z)];
      stroke('path',{d:'M'+a+' L'+b+' M'+head(-.48)+' L'+b+' L'+head(.48)});
    }
    if(n.tool==='pen'&&p.length>1)stroke('polyline',{points:p.join(' ')});
    const [x,y]=XY(C.anchor(n)),w=Number(root.getAttribute('width'))||geom.width,h=Number(root.getAttribute('height'))||geom.height;
    const r=n.id>999?17:n.id>99?15:12;
    // Offset labels inside the frame when a mark touches an edge. Keep the point itself exact.
    const cx=x< -r||x>w+r?x:C.clamp(x,r+3,w-r-3),cy=y< -r||y>h+r?y:C.clamp(y,r+3,h-r-3);
    const pt=svg('g',{transform:'translate('+cx+' '+cy+')'});
    if(Math.hypot(x-cx,y-cy)>r&&n.tool==='pin')stroke('path',{d:'M'+[x,y]+' L'+[cx,cy]});
    if(active)pt.append(svg('circle',{r:r+5,fill:'none',stroke:'white','stroke-width':2}));
    pt.append(svg('circle',{r:r+1,cy:1,fill:'#0b1615','fill-opacity':.75}),
      svg('circle',{r,fill:color,stroke:'#14201f','stroke-width':1.9}));
    const t=svg('text',{fill:'#101716',y:.4});t.textContent=n.id||'+';pt.append(t);
    if(hover)pt.append(svg('circle',{r:r+5,fill:'transparent',class:'hit'}));
    g.append(pt);root.append(g);
  }
  function draw(){
    if(!S.ready)return;
    const vis=$('visibility');on(vis,S.shows);icon(vis.querySelector('i'),S.shows?'eye':'hidden');
    const draft=inkDraft||S.draft;
    for(const side of views){
      const {box,ink,geom}=panes[side];ink.replaceChildren();
      if(!geom||box.hidden)continue;
      const relevant=n=>n.scene===S.scene.id&&n.image===current()[side];
      if(S.shows)for(const n of S.notes){
        if(relevant(n)&&n.id!==draft?.id)paint(ink,n,geom,n.id===S.selected,true);
      }
      if(draft&&relevant(draft))paint(ink,draft,geom,true);
    }
  }
  function onScreen(n){
    const surface=panes[api.isArt(S.scene,n.image)?'art':'game'];
    if(!surface.geom)return;
    const {left,top}=surface.pane.getBoundingClientRect();
    const [x,y]=C.position(surface.geom,...C.anchor(n));
    return [left+x,top+y];
  }
  function fit(side,x,y,width,height,barHeight){
    const v=panes[side],r=ratio(selected(side));
    v.box.hidden=false;
    sizeBox(v.box,x,y,width,height+barHeight);
    v.geom=C.rect(width,height,r,S.zoom,S.panX,S.panY);
    sizeBox(v.media,v.geom.left,v.geom.top,v.geom.width,v.geom.height);
    v.ink.setAttribute('width',width);v.ink.setAttribute('height',height);
    v.ink.setAttribute('viewBox','0 0 '+width+' '+height);
    v.ink.setAttribute('preserveAspectRatio','none');
    v.pane.style.clipPath='';v.width=width;v.height=height;
  }
  function wipe(){
    const a=panes.art,percentage=S.split*100;
    if(S.mode!=='wipe')return;
    // Each pane accepts events only on the visible side of the divider.
    a.pane.style.clipPath='inset(0 '+(100-percentage)+'% 0 0)';
    panes.game.pane.style.clipPath='inset(0 0 0 '+percentage+'%)';
    bar.setAttribute('aria-valuenow',Math.round(percentage));
    const r=a.pane.getBoundingClientRect(),b=W.getBoundingClientRect();
    sizeBox(bar,r.left-b.left+r.width*S.split-15,r.top-b.top,30,r.height);
  }
  function layout(){
    if(!S.ready||!W.clientWidth||!W.clientHeight)return;
    const w=W.clientWidth,h=W.clientHeight;
    const ra=ratio(selected('art')),rg=ratio(selected('game'));
    const pad=matchMedia('(max-width:760px)').matches?30:40,gap=parseFloat(getComputedStyle(W).columnGap)||12;
    const hh=Math.max(10,h-pad);
    const row=Math.min((w-gap)/(ra+rg),hh);
    const col=Math.min(w,Math.max(10,(h-2*pad-gap)/(1/ra+1/rg)));
    const stack=(col*col*(1/ra+1/rg)>row*row*(ra+rg)*1.1&&w<1000)||w<580;
    W.dataset.mode=S.mode;
    const paired=S.mode==='pair',split=S.mode==='wipe';
    bar.hidden=!split;
    for(const k of views){
      const v=panes[k];
      v.box.hidden=!paired&&!split&&k!==S.mode;
      v.pane.style.clipPath='';
      const b=v.box.querySelector('.max');icon(b.querySelector('i'),S.mode===k?'pair':'expand');
      b.setAttribute('aria-label',S.mode===k?'Restore pair':'Enlarge '+(k==='art'?'concept':'game capture'));
      b.title=b.getAttribute('aria-label');
    }
    for(const b of $('mode').children)on(b,b.dataset.view===S.mode);
    if(paired&&stack){
      const h1=col/ra,h2=col/rg;
      const top=(h-2*pad-gap-h1-h2)/2;
      fit('art',(w-col)/2,top,col,h1,pad);
      fit('game',(w-col)/2,top+pad+gap+h1,col,h2,pad);
    }else if(paired){
      const width=row*ra,margin=(w-gap-row*(ra+rg))/2;
      fit('art',margin,(hh-row)/2,width,row,pad);
      fit('game',margin+width+gap,(hh-row)/2,row*rg,row,pad);
    }else{
      const aspect=split?rg:ratio(selected(S.mode)),height=Math.min(hh,w/aspect);
      // For very wide references leave the labels as wide as the available screen.
      const width=Math.min(w,Math.max(height*aspect,Math.min(w,split?620:370)));
      for(const side of views)if(split||S.mode===side)fit(side,(w-width)/2,(hh-height)/2,width,height,pad);
      wipe();
    }
    $('percent').textContent=Math.round(S.zoom*100)+'%';
    $('out').disabled=S.zoom<=1;$('in').disabled=S.zoom>=6;
    draw();api.placeComposer();
  }
  function reset(){
    S.zoom=1;S.panX=S.panY=.5;S.split=.5;
  }
  async function load(fullReset){
    cancel();
    const seq=++sequence;
    if(fullReset)reset();
    const images=[];
    for(const side of views){
      const v=panes[side],p=selected(side);
      // A panel, its full sheet and a second panel can share one image URL.
      if(v.source!==p){
        v.source=p;
        v.img=api.imageNode(p,(side==='art'?'ImageGen · ':'Game · ')+S.scene.title+' · '+p.name);
        v.media.replaceChildren(v.img);
      }
      images.push(v.img);
    }
    W.classList.add('busy');$('loading').classList.remove('failed');$('loading').textContent='Loading views…';
    layout();
    try{
      await Promise.all(images.map(im=>im.decode()));
      if(seq!==sequence)return;
      W.classList.remove('busy');layout();
    }catch{
      if(seq!==sequence)return;
      $('loading').textContent='One of these views could not load. Check the local source files or choose a different scene.';
      $('loading').classList.add('failed');
    }
  }
  function zoom(factor,v,anchor){
    const s=v||panes[S.mode==='art'?'art':'game'];
    if(!s.geom)return;
    if(!factor){reset();layout();return}
    const [x,y]=anchor||[s.width/2,s.height/2];
    const [u,q]=C.unproject(s.geom,x,y);
    S.zoom=C.clamp(S.zoom*factor,1,6);
    const g=C.rect(s.width,s.height,ratio(selected(s.side)),S.zoom,.5,.5);
    S.panX=g.width>s.width?C.clamp((g.width*u-x)/(g.width-s.width)):.5;
    S.panY=g.height>s.height?C.clamp((g.height*q-y)/(g.height-s.height)):.5;
    layout();
  }
  const tips={
    pin:'Click either image to add a note',oval:'Drag around a detail to circle it',arrow:'Drag toward the detail you mean',
    pen:'Draw a line, then add your note',pan:'Drag to pan · Scroll to zoom'
  };
  function tool(name){
    if(!mayLeave())return;
    cancel();S.tool=name;W.dataset.tool=name;
    document.querySelectorAll('button[data-tool]').forEach(b=>on(b,b.dataset.tool===name));
    $('hint').textContent=tips[name];
  }
  function pixel(v,e){
    const r=v.pane.getBoundingClientRect();
    return [e.clientX-r.left,e.clientY-r.top];
  }
  const bounded=q=>q.map(x=>C.clamp(x));
  function cancel(){
    const handling=!!gesture;
    handles.clear();gesture=null;inkDraft=null;
    document.body.classList.remove('grabbing');
    draw();
    return handling;
  }
  function newPin(v,p){
    S.shows=true;api.edit({image:current()[v.side],tool:'pin',points:[p]});
  }
  function pinch(){
    const [[x,y],[a,b]]=[...handles.values()];
    return {gap:Math.max(2,Math.hypot(x-a,y-b)),centre:[(x+a)/2,(y+b)/2]};
  }
  function down(v,e){
    if(!S.ready||e.button>1||W.classList.contains('busy'))return;
    if(S.draft){if(!mayLeave())return;e.preventDefault();return}
    if(gesture&&gesture.v!==v)return;
    const pixelPoint=pixel(v,e);
    const start=C.unproject(v.geom,...pixelPoint);
    if(!gesture&&start.some(k=>k<0||k>1))return;
    e.preventDefault();
    if(e.pointerType==='mouse')v.pane.focus({preventScroll:true});
    v.pane.setPointerCapture(e.pointerId);
    handles.set(e.pointerId,pixelPoint);
    if(handles.size>1){
      inkDraft=null;gesture={v,op:'pinch',...pinch()};draw();return;
    }
    const mark=e.target.closest('[data-id]'),n=mark&&S.notes.find(m=>m.id===Number(mark.dataset.id));
    const pan=S.tool==='pan'||document.body.classList.contains('pan')||e.button===1;
    const op=pan?'pan':n?'move':S.tool;
    gesture={v,op,id:e.pointerId,start,last:start,origin:pixelPoint,n,dx:S.panX,dy:S.panY,far:0};
    if(op==='pan'||op==='move')document.body.classList.add('grabbing');
    if(!pan&&!n){
      S.shows=true;
      inkDraft={scene:S.scene.id,image:current()[v.side],points:[start],tone:'note',tool:op};
      draw();
    }
  }
  function drag(v,e){
    const t=gesture;
    if(!t||t.v!==v||!handles.has(e.pointerId))return;
    const p=pixel(v,e);handles.set(e.pointerId,p);
    if(t.op==='pinch'){
      if(handles.size!==2)return;
      const {gap,centre}=pinch();
      zoom(gap/t.gap,v,centre);t.gap=gap;t.centre=centre;
      return;
    }
    const dx=p[0]-t.origin[0],dy=p[1]-t.origin[1];
    t.far=Math.max(t.far,Math.hypot(dx,dy));
    const point=bounded(C.unproject(v.geom,...p));
    if(t.op==='pan'){
      if(v.geom.width>v.width)S.panX=C.clamp(t.dx-dx/(v.geom.width-v.width));
      if(v.geom.height>v.height)S.panY=C.clamp(t.dy-dy/(v.geom.height-v.height));
      layout();return;
    }
    if(t.op==='move'){
      if(t.far>4)inkDraft={...t.n,points:C.translate(t.n.points,point[0]-t.start[0],point[1]-t.start[1])};
    }else if(t.op==='pen'){
      const [a,b]=C.position(v.geom,...inkDraft.points.at(-1));
      if(Math.hypot(p[0]-a,p[1]-b)>2.1){
        if(inkDraft.points.length>=400)inkDraft.points=inkDraft.points.filter((_,idx)=>idx%2===0);
        inkDraft.points.push(point);
      }
    }else if(t.op==='pin')inkDraft.points=[point];
    else inkDraft.points=[t.start,point];
    t.last=point;draw();
  }
  function finish(v,e){
    if(!gesture||gesture.v!==v||!handles.has(e.pointerId))return;
    drag(v,e);
    const t=gesture,mark=inkDraft;
    cancel();
    if(t.op==='pinch'||t.op==='pan')return;
    if(t.op==='move'){
      if(mark&&t.far>4)api.move(t.n,mark.points);
      else api.edit(t.n);
      return;
    }
    if(t.far<5||mark.tool==='pin'||mark.points.length<2)return newPin(v,t.last);
    api.edit(mark);
  }
  for(const v of Object.values(panes)){
    const pane=v.pane;
    pane.onpointerdown=e=>down(v,e);pane.onpointermove=e=>drag(v,e);pane.onpointerup=e=>finish(v,e);
    pane.onpointercancel=()=>cancel();
    pane.onlostpointercapture=e=>{if(handles.has(e.pointerId))cancel()};
    pane.addEventListener('wheel',e=>{
      e.preventDefault();
      if(!gesture&&!S.draft)zoom(Math.exp(-e.deltaY*(e.deltaMode===1?.05:.0025)),v,pixel(v,e));
    },{passive:false});
    pane.onkeydown=e=>{
      if(e.key==='Enter'&&!S.draft){
        e.preventDefault();
        const x=S.mode==='wipe'?(v.side==='art'?S.split/2:(1+S.split)/2):.5;
        newPin(v,bounded(C.unproject(v.geom,v.width*x,v.height/2)));
      }
    };
  }
  function slide(e){
    const r=panes.art.pane.getBoundingClientRect();
    S.split=C.clamp((e.clientX-r.left)/r.width,.02,.98);
    wipe();
  }
  bar.onpointerdown=e=>{
    if(e.button!==0||!mayLeave())return;
    bar.setPointerCapture(e.pointerId);slide(e);
  };
  bar.onpointermove=e=>{if(bar.hasPointerCapture(e.pointerId))slide(e)};
  bar.onkeydown=e=>{
    const action={ArrowLeft:-.025,ArrowRight:.025,Home:-1,End:1}[e.key];
    if(!action)return;
    e.preventDefault();e.stopPropagation();S.split=C.clamp(S.split+action,.02,.98);wipe();
  };
  bar.ondblclick=()=>{S.split=.5;wipe()};
  $('visibility').onclick=()=>{if(mayLeave()){S.shows=!S.shows;draw()}};
  $('percent').onclick=()=>zoom(0);$('in').onclick=()=>zoom(1.25);$('out').onclick=()=>zoom(.8);
  document.querySelectorAll('button[data-tool]').forEach(b=>b.onclick=()=>tool(b.dataset.tool));
  window.addEventListener('blur',()=>{cancel();document.body.classList.remove('pan')});
  window.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('resize',api.placeComposer);
  new ResizeObserver(layout).observe(W);
  Object.assign(api,{load,layout,draw,onScreen,paint,svgRoot,zoom,tool,cancel});
})();
