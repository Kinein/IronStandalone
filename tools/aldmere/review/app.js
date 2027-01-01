'use strict';
(function(){
  const A=window.ALBUM,C=window.ReviewCore,$=id=>document.getElementById(id);
  const icons={
    pair:'M3 4h18v16H3z M12 4v16',
    wipe:'M9 5H3v14h6 M15 5h6v14h-6 M12 2v20',
    comments:'M21 13a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z M8 8h8 M8 12h5',
    send:'M12 15V3 M7 8l5-5 5 5 M4 13v7h16v-7',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.3Q12 12.6 12 14 M12 17v.3',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M11 11h1v6h1 M12 7v.3',
    play:'M5 3v18l15-9z',chev:'M6 9l6 6 6-6',expand:'M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6',
    moveH:'M9 6l-6 6 6 6 M15 6l6 6-6 6',
    pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    circle:'M22 12a10 8.5 0 1 1-20 0 10 8.5 0 1 1 20 0',
    arrow:'M4 20L20 4 M8 4h12v12',
    pen:'M2 19q3-5 5 .5q1.5 3.2 5-1.5 M11 12L19 2l3 3-9 9-4 2z',
    pan:'M7.5 13V5A1.5 1.5 0 0 1 11 5v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3.2 0v6.5a7.6 7.6 0 0 1-14.1 4L2.7 13a1.7 1.7 0 0 1 2.8-2z',
    undo:'M9 4L3 10l6 6 M4 10h10a6 6 0 0 1 6 6v3',redo:'M15 4l6 6-6 6 M20 10H10a6 6 0 0 0-6 6v3',
    eye:'M1 12Q12-4 23 12Q12 28 1 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    hidden:'M3 3l18 18 M9 5q7-2 14 7l-3 3 M16 18Q9 22 1 12l4-5 M10 10a3 3 0 0 0 4 4',
    minus:'M5 12h14',plus:'M5 12h14M12 5v14',focus:'M3 5h18v14H3z M3 15h18 M9 15v4 M15 15v4',
    left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',grid:'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
    x:'M5 5l14 14 M19 5L5 19',trash:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
    camera:'M3 7h4l2-3h6l2 3h4l1 13H2z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    reset:'M5 4v6h6 M5 10a8 8 0 1 1 1 8',back:'M11 5l-7 7 7 7 M4 12h17',
    copy:'M9 9h12v12H9z M6 15H3V3h12v3',save:'M12 3v12 M7 10l5 5 5-5 M4 14v6h16v-6',
    print:'M6 8V3h12v5 M6 17H3V8h18v9h-3 M6 14h12v7H6z M16 11h2'
  };
  function icon(el,id){
    el.dataset.icon=id;
    el.innerHTML='<svg viewBox="0 0 24 24" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
    return el;
  }
  document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
  function el(tag,txt,cls){
    const e=document.createElement(tag);
    if(txt!=null)e.textContent=txt;
    if(cls)e.className=cls;
    return e;
  }
  const btn=(txt,cls,fn,i)=>{
    const b=el('button',txt,cls);
    b.type='button';b.onclick=fn;
    if(i)b.prepend(icon(el('i'),i));
    return b;
  };
  const on=(e,v)=>e.setAttribute('aria-pressed',String(!!v));
  const actions=(id,key,fn)=>$(id).querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>fn(b.dataset[key]));
  const groups=[...new Set(A.scenes.map(s=>s.group))];
  const S={mode:'pair',tool:'pin',shows:true,split:.5,zoom:1,panX:.5,panY:.5,select:{},notes:[],done:[],undone:[],filter:'here',next:1,draft:null,scene:A.scenes[0],clean:false};
  let timer;
  function toast(msg,delay=3600){
    clearTimeout(timer);$('notice').textContent=msg;$('notice').hidden=false;
    timer=setTimeout(()=>$('notice').hidden=true,delay);
  }
  function modal(kind,title){
    const d=$('pop');
    $('popTitle').textContent=title;d.dataset.dialog=kind;
    const c=$('contents');c.replaceChildren();
    if(!d.open)d.showModal();
    d.scrollTop=0;
    return c;
  }
  const api=window.Studio={A,C,S,$,el,btn,on,icon,toast,actions,modal};
  const key='aldmere:review:v1:'+A.build;
  const local=key+(A.offline?':file':':outbox');
  const order=n=>String(n).padStart(2,'0');
  const current=()=>S.select[S.scene.id];
  const selected=side=>C.photo(S.scene,current()[side]);
  const isArt=(s,k)=>C.own(s.refs,k);
  function label(s,k){
    return (isArt(s,k)?'Concept':'Game')+' · '+C.photo(s,k).name;
  }
  // A pending save belongs to its own tab. The file-only edition has no separate disk writer.
  const storage=()=>A.offline?localStorage:sessionStorage;
  function safeGet(k){try{return JSON.parse(storage().getItem(k))}catch{return null}}
  function safePut(k,v){try{storage().setItem(k,JSON.stringify(v));return true}catch{return false}}
  function safeClear(k){try{storage().removeItem(k)}catch{}}
  function status(v,txt){
    $('sync').dataset.state=v;$('sync').lastElementChild.textContent=txt;
    $('sync').title=txt+' · Select for storage details';
    $('sync').setAttribute('aria-label',$('sync').title);
  }
  let generation=0,busy=false,revision=0,unsaved=false,conflict=false;
  let base=[];
  const headers={'Content-Type':'application/json','X-Aldmere-Review':'1'};
  const parsed=notes=>C.parse(A,{format:C.format,build:A.build,notes});
  async function readReview(){
    const res=await fetch('/api/notes',{cache:'no-store'});
    if(!res.ok)throw Error('Could not read your notes. Reload this review to retry.');
    const data=await res.json();
    for(const {scene,id,item} of data.views||[]){
      const row=C.sceneFor(A,scene);
      if(row&&!C.own(row.shots,id))row.shots[id]=item;
    }
    return {revision:data.revision,notes:parsed(data.notes)};
  }
  function adopt(data,notes){
    revision=data.revision;base=data.notes;
    S.notes=parsed(notes);S.selected=null;S.done=[];S.undone=[];
    S.next=Math.max(S.next,1+Math.max(0,...S.notes.map(n=>n.id)));
    setOptions();refresh();
  }
  async function pull(){
    const idle=()=>S.ready&&!A.offline&&!busy&&!unsaved&&!S.draft&&!$('playWindow').open&&!$('pop').open;
    if(!idle())return;
    const n=generation;
    try{
      const data=await readReview();
      if(!idle()||n!==generation)return;
      if(data.revision>revision)adopt(data,data.notes);
      else setOptions();
    }catch{} // Keep the open images and marks available offline.
  }
  window.addEventListener('focus',pull);
  window.addEventListener('storage',e=>{if(e.key===key+':revision')pull()});
  function cache(){
    return safePut(local,{revision,base,...C.packet(A,S.notes)});
  }
  function persist(){
    generation++;
    unsaved=true;
    const stored=cache();
    if(A.offline){
      unsaved=!stored;
      status(stored?'ok':'error',stored?'Saved in browser':'Export to keep');
      return;
    }
    if(!conflict)flush();
  }
  async function flush(){
    if(busy||!unsaved||conflict||A.offline)return;
    busy=true;const n=generation,sent=S.notes;
    status('busy','Saving…');
    try{
      const body=JSON.stringify({revision,...C.packet(A,sent)});
      const r=await fetch('/api/notes',{method:'PUT',headers,body,keepalive:body.length<18000});
      const reply=await r.json();
      if(r.status===409){
        const data=await readReview();
        const merged=C.mergeNotes(base,S.notes,data.notes);
        if(merged&&!S.draft&&data.revision>revision){
          adopt(data,merged);cache();generation++;
          toast('Included changes from the other tab.');
          return;
        }
        conflict=true;
      }
      if(!r.ok)throw Error(reply.error);
      revision=reply.revision;base=sent;
      try{localStorage.setItem(key+':revision',String(revision))}catch{}
      if(generation===n){
        unsaved=false;safeClear(local);status('ok','Saved on this Mac');
      }else cache();
    }catch(e){
      status('error',conflict?'Review changed':'Save pending');
      toast(conflict?'Another tab has saved changes. Export your notes before reloading.':'Could not save to disk. Click the save status to retry or export a backup.',5800);
    }finally{
      busy=false;
      if(n!==generation&&!conflict)flush();
    }
  }
  window.addEventListener('online',flush);
  window.addEventListener('beforeunload',e=>{
    if(unsaved||draftChanged()){e.preventDefault();e.returnValue=true}
  });
  function savedInfo(){
    const c=modal('storage','Your notes');
    const text=A.offline?'This file keeps notes in this browser on this device. Use Share notes to copy or download them.':
      'This review runs on your Mac. Every saved comment goes into the project’s private review folder. Tell Codex when you’re ready for the next pass.';
    c.append(el('p',text));
    if(!A.offline)c.append(el('p','local-specs/greenhollow-revision/feedback.json','srcname'));
    if(unsaved)c.append(el('p',conflict?'Another copy changed. Download your notes, then reload this tab to compare.':'Some changes are pending. Keep this tab open and retry the save or download your notes.'));
    const row=el('div',null,'row');
    if(unsaved&&!conflict&&!A.offline)row.append(btn('Retry save','gold',()=>{$('pop').close();flush()}));
    row.append(btn('Share notes','quiet',share,'send'));
    if(conflict)row.append(btn('Reload saved copy','quiet',()=>{
      if(!confirm('Discard changes from this tab and open the saved version?'))return;
      unsaved=false;safeClear(local);location.reload();
    }));
    c.append(row);
  }
  function setLocation(id){
    try{history.replaceState(null,'','#'+id)}catch{}
  }
  function byGroup(g){return A.scenes.filter(s=>s.group===g)}
  function imageNode(p,alt){
    const im=el('img');im.alt=alt;im.draggable=false;im.decoding='async';
    const [x,y,w,h]=p.crop||[0,0,1,1];
    Object.assign(im.style,{width:(100/w)+'%',height:(100/h)+'%',left:(-100*x/w)+'%',top:(-100*y/h)+'%'});
    im.src=p.url;
    return im;
  }
  function ratio(p){const c=p.crop;return p.width*(c?c[2]:1)/(p.height*(c?c[3]:1))}
  function aperture(p){
    const f=el('div',null,'aperture');f.style.aspectRatio=String(ratio(p));f.append(imageNode(p,p.name));return f;
  }
  function thumb(s){
    const b=btn('', 'thumb',()=>{if($('pop').open)$('pop').close();go(s)});
    b.dataset.scene=s.id;
    b.setAttribute('aria-current',String(s===S.scene));
    const im=el('img');im.alt='';im.loading='lazy';im.decoding='async';im.src=s.shots.clean.url;im.draggable=false;
    const text=(s.stop?order(s.stop)+'  ':'')+s.title;
    b.title=text;b.append(im,el('span',text),el('b'));
    return b;
  }
  function counts(){
    $('total').textContent=S.notes.length;
    document.querySelectorAll('.thumb').forEach(b=>{
      const n=S.notes.filter(a=>a.scene===b.dataset.scene).length;
      const badge=b.querySelector('b');badge.textContent=n;badge.hidden=!n;
    });
  }
  function gallery(){
    const c=modal('gallery','All scenes');
    for(const group of groups){
      const tiles=el('div',null,'groupGrid');
      for(const s of byGroup(group))tiles.append(thumb(s));
      c.append(el('h3',group,'eyebrow'),tiles);
    }
    counts();
    c.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'});
  }
  function navigation(){
    const s=S.scene,strip=$('thumbs'),items=byGroup(s.group);
    $('scene').textContent=s.title;
    $('scene').title=s.detail;
    document.title=s.title+' · Aldmere art review';
    $('region').textContent=s.group;$('counter').textContent=order(items.indexOf(s)+1)+' / '+order(items.length);
    $('sections').replaceChildren(...groups.map(g=>{
      const tile=btn(g,'',()=>go(byGroup(g).find(a=>a.id===S.lastGroup?.[g])||byGroup(g)[0]));
      on(tile,g===s.group);
      tile.append(el('span',byGroup(g).length));return tile;
    }));
    if(strip.dataset.group!==s.group){
      strip.dataset.group=s.group;strip.replaceChildren(...items.map(thumb));
    }
    for(const b of strip.children) b.setAttribute('aria-current',String(b.dataset.scene===s.id));
    const b=strip.querySelector('[aria-current=true]');
    const box=strip.getBoundingClientRect(),r=b.getBoundingClientRect();
    if(r.left<box.left+2||r.right>box.right-2)strip.scrollLeft+=r.left+r.width/2-box.left-box.width/2;
    counts();
  }
  function setOptions(){
    for(const side of ['art','game']){
      const bank=side==='art'?S.scene.refs:S.scene.shots,menu=$(side+'Choice');
      const options=Object.entries(bank).filter(([k])=>side==='art'||k!=='clean');
      menu.replaceChildren(...options.map(([k,p])=>new Option(k==='hud'?'Current build':p.name,k)));
      const val=current()[side];
      menu.value=val==='clean'?'hud':val;
      menu.disabled=options.length<2;
      menu.parentElement.querySelector('span').textContent=menu.selectedOptions[0]?.text||'';
      menu.title=menu.selectedOptions[0]?.text||'';
    }
    $('hud').hidden=!['clean','hud'].includes(current().game);
    on($('hud'),current().game==='hud');
  }
  function draftChanged(){
    if(!S.draft)return false;
    const saved=S.notes.find(n=>n.id===S.draft.id);
    return $('words').value.trim()!==S.draft.text||!!saved&&S.draft.tone!==saved.tone;
  }
  function mayLeave(){
    if(!S.draft)return true;
    if(draftChanged()){
      $('words').focus();toast('Save or cancel the open note first.');return false;
    }
    closeEdit();return true;
  }
  function go(s,{mode,art,game,focus}={}){
    if(!s||!mayLeave()){setOptions();return}
    S.scene=s;
    S.lastGroup??={};S.lastGroup[s.group]=s.id;
    S.select[s.id]??={art:Object.keys(s.refs)[0],game:S.clean?'clean':'hud'};
    if(art)current().art=art;
    if(game)current().game=game;
    if(mode)S.mode=mode;
    setLocation(s.id);setOptions();navigation();
    S.selected=focus||null;
    refresh();api.load(true);
  }
  function step(n){
    const all=A.scenes;go(all[(all.indexOf(S.scene)+n+all.length)%all.length]);
  }
  function changePhoto(side,k){
    if(!mayLeave()){setOptions();return}
    if(side==='game'&&['hud','clean'].includes(k)){
      S.clean=k==='clean';
      for(const entry of Object.values(S.select))if(['hud','clean'].includes(entry.game))entry.game=k;
    }
    current()[side]=k;
    S.selected=null;setOptions();refresh();api.load(side==='art'||k.startsWith('take-'));
  }
  function setMode(mode){
    if(!mayLeave())return;
    S.mode=mode;api.load(true);
  }
  $('artChoice').onchange=e=>changePhoto('art',e.target.value);
  $('gameChoice').onchange=e=>changePhoto('game',e.target.value);
  $('hud').onclick=()=>changePhoto('game',current().game==='hud'?'clean':'hud');
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  $('thumbs').addEventListener('wheel',e=>{
    if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
      $('thumbs').scrollLeft+=e.deltaY;e.preventDefault();
    }
  },{passive:false});
  actions('mode','view',setMode);
  for(const side of ['art','game'])$(side).querySelector('.max').onclick=()=>setMode(S.mode===side?'pair':side);
  $('all').onclick=gallery;$('sync').onclick=savedInfo;

  function commit(notes){
    try{notes=C.parse(A,{format:C.format,build:A.build,notes})}
    catch(e){toast(e.message);return false}
    S.done.push(S.notes);if(S.done.length>100)S.done.shift();
    S.notes=notes;S.undone=[];changed();return true;
  }
  function changed(){
    S.next=Math.max(S.next,1+Math.max(0,...S.notes.map(n=>n.id)));
    refresh();persist();
  }
  function historyStep(undo){
    const from=undo?S.done:S.undone,to=undo?S.undone:S.done;
    if(!from.length||!mayLeave())return;
    to.push(S.notes);S.notes=from.pop();S.selected=null;
    changed();toast(undo?'Undid change':'Redid change',1500);
  }
  function closeEdit(){
    if(!S.draft)return;
    S.draft=null;S.selected=null;$('composer').hidden=true;
    if(S.ready)refresh();
  }
  function placeComposer(){
    if(!S.draft)return;
    const form=$('composer'),v=window.visualViewport;
    const point=api.onScreen(S.draft);
    const [x,y]=point||[innerWidth/2,innerHeight/2];
    const ww=v?.width||innerWidth,hh=v?.height||innerHeight,t=v?.offsetTop||0,l=v?.offsetLeft||0;
    form.style.maxHeight=(hh-20)+'px';
    let w=form.offsetWidth,h=form.offsetHeight;
    const left=x+w+25<ww?x+24:x-w-24;
    let top=y-h*.37;
    if(ww<680)top=y>hh/2?t+12:t+hh-h-12;
    Object.assign(form.style,{left:C.clamp(left,l+10,l+ww-w-10)+'px',top:C.clamp(top,t+10,t+hh-h-10)+'px'});
  }
  function tone(value){
    if(!S.draft)return;
    S.draft.tone=value;
    $('number').dataset.tone=value;
    for(const b of $('feel').children)on(b,b.dataset.tone===value);
    api.draw();
  }
  function edit(n){
    if(!mayLeave())return;
    const fresh=!n.id;
    S.draft={id:fresh?S.next:n.id,scene:S.scene.id,text:'',tone:'note',...n};
    const draft=S.draft;
    S.selected=draft.id;
    $('number').textContent=draft.id;
    $('editingImage').textContent=label(S.scene,draft.image);
    $('words').value=draft.text;
    $('submit').textContent=fresh?'Add note':'Save edit';
    $('remove').hidden=fresh;
    $('composer').hidden=false;
    $('words').style.height='';
    tone(draft.tone);placeComposer();
    $('words').focus({preventScroll:true});
  }
  function move(n,points){
    if(!mayLeave())return;
    commit(S.notes.map(item=>item.id===n.id?{...item,points}:item));
  }
  $('composer').onsubmit=e=>{
    e.preventDefault();
    if(!S.draft)return;
    const n={...S.draft,text:$('words').value.trim()};
    if(!n.text){$('words').focus();return}
    const fresh=n.id===S.next;
    const next=fresh?[...S.notes,n]:S.notes.map(item=>item.id===n.id?n:item);
    if(commit(next)){closeEdit();toast('Note '+n.id+(fresh?' added':' updated'),1350)}
  };
  $('words').onkeydown=e=>{
    if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&!e.isComposing){e.preventDefault();$('composer').requestSubmit()}
  };
  $('remove').onclick=()=>{
    const id=S.draft.id;
    closeEdit();
    if(commit(S.notes.filter(n=>n.id!==id)))toast('Note '+id+' deleted. Undo to restore.');
  };
  actions('feel','tone',tone);
  $('undo').onclick=()=>historyStep(true);
  $('redo').onclick=()=>historyStep(false);
  function drawer(show){
    $('drawer').hidden=!show;$('notes').setAttribute('aria-expanded',String(show));
    if(show)renderList();
    requestAnimationFrame(()=>{api.layout();navigation()});
  }
  function openNote(id){
    const n=S.notes.find(q=>q.id===id);if(!n||!mayLeave())return;
    if(innerWidth<=940)drawer(false);
    const s=C.sceneFor(A,n.scene),side=isArt(s,n.image)?'art':'game';
    S.shows=true;
    go(s,{mode:S.mode==='pair'?'pair':side,[side]:n.image,focus:id});
    if(innerWidth<=940)requestAnimationFrame(()=>edit(n));
    else toast('Click the number to edit or drag it to move.',2300);
  }
  function renderList(){
    const list=$('noteList');
    const counts=[S.notes.filter(n=>n.scene===S.scene.id).length,S.notes.length];
    [...$('filters').children].forEach((b,i)=>{
      b.textContent=(i?'All scenes':'This scene')+' ('+counts[i]+')';
      on(b,b.dataset.filter===S.filter);
    });
    list.replaceChildren();
    const visible=S.notes.filter(n=>n.scene===S.scene.id||S.filter==='all');
    for(const n of visible){
      const s=C.sceneFor(A,n.scene);
      const line=btn('','snippet',()=>openNote(n.id));line.dataset.tone=n.tone;
      line.dataset.note=n.id;
      line.classList.toggle('current',n.id===S.selected);
      const title=el('div',null,'caption');title.append(el('b',n.id),el('span',s.title));
      const meta=el('div',null,'snipMeta');
      meta.append(el('span',n.tone,'noteType'),el('span',label(s,n.image)));
      line.append(title,el('p',n.text),meta);list.append(line);
    }
    if(!visible.length){
      const f=el('div',null,'blank');
      f.append(icon(el('i'),'pin'),el('b',S.notes.length?'No notes here yet':'Mark what stands out'),
        el('span','Pin a detail or draw around an area on either image. You can flag it to keep or change.'));
      if(S.notes.length)f.append(btn('See all notes','flat',()=>{S.filter='all';renderList()}));
      list.append(f);
    }
  }
  function refresh(){
    $('undo').disabled=!S.done.length;$('redo').disabled=!S.undone.length;
    counts();if(!$('drawer').hidden)renderList();
    api.draw?.();
  }
  actions('filters','filter',v=>{S.filter=v;renderList()});
  $('notes').onclick=()=>drawer($('drawer').hidden);
  function sources(){
    const c=modal('sources','Behind this view');
    const s=S.scene,concept=selected('art'),shot=selected('game');
    c.append(el('h3',s.title),el('p',s.detail));
    const previews=el('div',null,'preview');
    previews.append(aperture(concept),aperture(shot));
    c.append(previews,el('h3','ImageGen · '+concept.date));
    const explains={
      game:'The third-person mock-up drawn for this travel stop.',
      wing:'The early cinematic pitch. The later gameplay mock-up set the player’s framing.',
      west:'The first four-panel study of the western route.',
      model:'A design study for the handmade scenery, based on the earlier gameplay mock-up.',
      horizon:'A close view of the background proposed in the early gameplay studies.',
      atlas:'A source texture study for the original field walks. It shows the painted materials and shapes used in that pass.',
      island:'An early four-panel environment study for the wider island.',
      oak:'A later paint-over based on the game camera, painted oak studies and approved model references.',
      land:'A study of the earlier landscape and the props made for it.',
      brook:'Art direction for this part of the Greenhollow expedition.'
    };
    c.append(el('p',explains[concept.kind]),el('p',concept.path,'srcname'));
    const raw=el('a','Open original image ↗');raw.href=concept.url;raw.target='_blank';raw.rel='noopener';
    c.append(raw);
    if(A.prompts[concept.path]){
      const p=el('details');
      const original=A.prompts[concept.path];
      p.append(el('summary',original.brief?'Archived art brief · condensed':'Archived prompt and references'),el('div',original.brief||original,'prompt'));
      c.append(p);
    }
    const pose=shot.pose||s.camera;
    c.append(el('h3','Current game · '+A.build.slice(0,7)),
      el('p',shot.pose?'Your own view from the game canvas.':s.stop?'Travel button '+order(s.stop)+' · '+s.place+'. The first three stops pose a costumed traveller. The other stops use the review character.':'A real camera in the published game, positioned for this comparison. The layouts and compositions can differ.'),
      el('p','Player at '+[pose.x,pose.y,pose.z].map(x=>x.toFixed(2)).join(', ')+' m · '+Math.round(pose.fov)+'° field of view.','small'),
      el('p','Scene source · '+s.model,'small'));
    const orig=el('a','Open game capture ↗');orig.href=shot.url;orig.target='_blank';orig.rel='noopener';c.append(orig);
    c.append(el('p','HUD off hides the interface. Foliage, water and moving characters can differ slightly between frames.','small'));
  }
  $('info').onclick=sources;
  function help(){
    const c=modal('keys','Review controls');
    c.append(el('p','Pick a scene, then click a detail or drag a shape on either image. Add a comment and choose Keep or Change if useful. Click a number to edit it, or drag it to move the mark.'));
    const list=el('ul');
    for(const [name,keys] of [
      ['Previous or next scene','←   →'],['All scenes','G'],['Pair, wipe, concept, game','1   2   3   4'],
      ['Pin, circle, arrow, draw','P   O   A   D'],['Pan while zoomed','Hold Space'],['Zoom · fit','−   +   0'],
      ['Show interface · marks','H   M'],['Notes · filmstrip','N   F'],['Undo · redo','⌘Z   ⇧⌘Z'],['Save note','⌘ Enter'],['Close or cancel','Esc']
    ]){
      const line=el('li');line.append(el('span',name),el('kbd',keys));list.append(line);
    }
    c.append(list,el('p','Zoom with the wheel or pinch. In wipe view, move the white divider. The selected source and HUD setting stay with each note.'));
    if(!A.offline)c.append(el('p','Play here opens a private copy of index.html at the chosen camera. Walk with WASD. Press P or choose Capture view for a new photo without the HUD. Play here returns to the selected photo’s position. Your campaign save stays separate.'));
  }
  $('help').onclick=help;
  function exportJSON(){
    const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(C.packet(A,S.notes),null,2)],{type:'application/json'}));
    a.download='Aldmere-art-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  async function restore(file){
    if(!file)return;
    try{
      if(file.size>5242880)throw Error('Please choose a smaller JSON file.');
      const parsed=C.parse(A,JSON.parse(await file.text()));
      const entries=S.notes.slice();let next=S.next;
      for(const n of parsed){
        if(entries.some(m=>m.scene===n.scene&&m.image===n.image&&m.text===n.text&&m.tone===n.tone&&m.tool===n.tool&&JSON.stringify(m.points)===JSON.stringify(n.points)))continue;
        const id=entries.some(m=>m.id===n.id)?next:n.id;
        entries.push({...n,id});next=Math.max(next,id+1);
      }
      const count=entries.length-S.notes.length;
      if(!count){toast('No new notes in this file.');$('pop').close();return}
      if(!commit(entries))throw Error('The imported notes exceed the review limits.');
      $('pop').close();S.filter='all';drawer(true);toast('Imported '+count+' new '+(count===1?'note':'notes')+'.');
    }catch(e){$('pop').close();toast(e.message,6500)}
  }
  async function printNotes(){
    const sheet=$('paper');sheet.replaceChildren();
    const groups=new Map();
    for(const n of S.notes){
      const key=n.scene+'/'+n.image;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(n);
    }
    for(const notes of groups.values()){
      const first=notes[0],s=C.sceneFor(A,first.scene),p=C.photo(s,first.image);
      const section=el('section'),fig=aperture(p);
      const w=695,h=w/ratio(p);
      const svg=api.svgRoot();svg.setAttribute('viewBox','0 0 '+w+' '+h);
      for(const n of notes)api.paint(svg,n,{left:0,top:0,width:w,height:h},false);
      fig.append(svg);
      if(h>600)fig.style.width=100*600/h+'%';
      section.append(el('div','ALDMERE   /   '+A.build.slice(0,7),'folio'),el('h2',s.title+' · '+label(s,first.image)),fig,el('div',p.path,'folio'));
      for(const n of notes){
        const line=el('p');line.append(el('b','#'+n.id+'  '+n.tone.toUpperCase()+'   '),document.createTextNode(n.text));section.append(line);
      }
      sheet.append(section);
    }
    $('pop').close();
    try{await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()));window.print()}
    catch{toast('The print view could not load every source. The JSON remains available.')}
  }
  function share(){
    if(!mayLeave())return;
    const c=modal('share','Share notes');
    const total=S.notes.length;
    c.append(el('p',A.offline?'Copy your feedback into chat or attach the JSON to keep the exact marks.':'Notes stay on this Mac. When you finish, tell Codex to read this review. No upload is needed.'));
    if(total){
      const data=el('textarea');data.readOnly=true;data.setAttribute('aria-label','Text feedback');data.value=C.describe(A,S.notes);
      const row=el('div',null,'row');
      row.append(btn('Copy for chat','gold',async e=>{
        const b=e.currentTarget;
        try{await navigator.clipboard.writeText(data.value);b.textContent='Copied'}
        catch{data.focus();data.select();b.textContent='Select and copy'}
      },'copy'),btn('Download JSON','quiet',exportJSON,'save'),btn('Print with marks','quiet',printNotes,'print'));
      c.append(el('h3',total+(total===1?' note':' notes')+' · '+new Set(S.notes.map(n=>n.scene)).size+(new Set(S.notes.map(n=>n.scene)).size===1?' location':' locations')),data,row);
    }else c.append(el('p','Add a note to enable copying, JSON download and printing with marks.','small'));
    const input=el('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
    input.onchange=()=>restore(input.files[0]);
    c.append(input,btn('Import saved notes…','flat',()=>input.click()),el('p','Import adds missing comments without removing yours. Custom frames stay in this local review folder.','small'));
  }
  $('share').onclick=share;
  function toggleFocus(){
    $('bottom').hidden=!$('bottom').hidden;on($('focus'),$('bottom').hidden);
    requestAnimationFrame(navigation);
  }
  $('focus').onclick=toggleFocus;
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.close;
    if(k==='composer')return closeEdit();
    if(k==='drawer')return drawer(false);
    $(k).close();
  });
  $('pop').addEventListener('click',e=>{
    if(e.target!==$('pop'))return;const r=$('pop').getBoundingClientRect();
    if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)$('pop').close();
  });
  window.addEventListener('hashchange',()=>go(C.sceneFor(A,location.hash.slice(1))));
  window.addEventListener('keydown',e=>{
    if(!S.ready||$('pop').open||$('playWindow').open)return;
    if(e.key==='Escape'){
      if(S.draft){closeEdit();return}
      if(api.cancel())return;
      if(!$('drawer').hidden)return drawer(false);
      if(S.mode!=='pair')return setMode('pair');
      return;
    }
    if(S.draft||e.target.closest('input,select,textarea')||e.altKey)return;
    if(e.metaKey||e.ctrlKey){
      if(e.key.toLowerCase()==='z'){e.preventDefault();historyStep(!e.shiftKey)}
      return;
    }
    if(e.code==='Space'&&!e.target.closest('button')){document.body.classList.add('pan');e.preventDefault();return}
    const k=e.key.toLowerCase(),fn={
      arrowleft:()=>step(-1),arrowright:()=>step(1),n:()=>$('notes').click(),h:()=>!$('hud').hidden&&$('hud').click(),
      f:toggleFocus,m:()=>$('visibility').click(),g:gallery,'?':help,'+':()=>api.zoom(1.25),'=':()=>api.zoom(1.25),
      '-':()=>api.zoom(.8),0:()=>api.zoom(0),1:()=>setMode('pair'),2:()=>setMode('wipe'),3:()=>setMode('art'),4:()=>setMode('game'),
      p:()=>api.tool('pin'),o:()=>api.tool('oval'),a:()=>api.tool('arrow'),d:()=>api.tool('pen')
    }[k];
    if(fn){e.preventDefault();fn()}
  });
  window.addEventListener('keyup',e=>{if(e.code==='Space')document.body.classList.remove('pan')});
  async function init(){
    try{
      const cached=safeGet(local);
      if(!A.offline){
        const data=await readReview();
        S.notes=base=data.notes;
        revision=data.revision;
        status('ok','Saved on this Mac');
      }else status('ok','Browser only');
      if(cached){
        const previous=C.parse(A,cached);
        if(A.offline)S.notes=previous;
        else if(JSON.stringify(previous)===JSON.stringify(S.notes))safeClear(local);
        else if(cached.revision===revision){S.notes=previous;persist()}
        else{
          const merged=cached.base&&C.mergeNotes(parsed(cached.base),previous,base);
          if(merged){S.notes=parsed(merged);persist()}
          else{
            S.notes=previous;
            conflict=unsaved=true;status('error','Review changed');savedInfo();
          }
        }
      }
      S.next=Math.max(0,...S.notes.map(n=>n.id))+1;
      S.ready=true;
      go(C.sceneFor(A,location.hash.slice(1))||A.scenes[0]);
    }catch(error){
      $('loading').classList.add('failed');
      $('loading').textContent=error.message;status('error','Cannot open');
      console.error(error);
    }
  }
  Object.assign(api,{go,current,selected,isArt,label,imageNode,aperture,ratio,mayLeave,edit,move,placeComposer,refresh,closeEdit,changePhoto,headers,init});
  window.addEventListener('DOMContentLoaded',init);
})();
