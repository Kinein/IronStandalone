// The tracker, atlas and journal read the very same targets as F and
// combat. Fast travel goes to the approach, never to the far side of a gate.
function expeditionGuide(g,api){
  const el=(tag,css,text)=>{
    const node=document.createElement(tag);if(css)node.className=css;
    if(text!=null)node.textContent=text;return node;
  };
  const button=(label,action,style='sbtn')=>{
    const b=el('button',style,label);b.type='button';b.onclick=action;return b;
  };
  const icon=label=>el('span','chapterGlyph',label);
  const number=i=>String(i+1).padStart(2,'0');
  const panel=el('dialog');panel.id='expeditionBook';
  panel.setAttribute('aria-label','Expedition journal');
  document.body.append(panel);
  const {main,errands}=westernStory,progress=api.progress,flags=progress.done;
  const hud=heroElement('hud'),track=button('',()=>show(),'expeditionTracker');
  track.title='Open the expedition journal and travel · J';
  track.setAttribute('aria-label','Expedition journal and travel');
  const overline=el('span','expeditionHint'),heading=el('strong'),instruction=el('span','expeditionAction'),distance=el('span','expeditionRange');
  const meter=el('progress');meter.max=100;
  track.append(overline,heading,instruction,meter,distance);
  const markers=el('div','expeditionMarks'),bubble=el('aside','expeditionLine');
  const speaker=el('b'),dialogue=el('span');bubble.append(speaker,dialogue);bubble.hidden=true;
  bubble.setAttribute('aria-live','polite');
  hud.append(track,markers,bubble);
  let current=null,shownSignal,points=[],last=null;
  function location(t){return expeditionPlaces[t.site]??t.site;}
  function taskTitle(t){
    if(t.id==='enter-webs')return 'Caught in the silk';
    if(t.id==='leave'||t.id==='upper')return location(t);
    return api.title(t.q)??api.title(api.objectives.find(o=>o.site===t.enter)?.q)??location(t);
  }
  function allAt(q){return api.objectives.filter(t=>t.q===q);}
  function hasEnded(q){return flags[api.ends[q]];}
  function qNumber(){
    const t=api.next();
    return t?.q??api.objectives.find(o=>o.site===t?.enter)?.q??api.objectives[0]?.q??18;
  }
  function selectHand(site){
    const hands=livingHands();
    if(!hands.length){
      panel.close();g.openExpeditionCreator?.(site);return;
    }
    const contents=el('div','chapterSelection'),close=button('Close',()=>panel.close());
    const title=el('div','chapterHeader');
    title.append(el('h2','',expeditionPlaces[site]),close);
    contents.append(title,el('p','','Choose a Hand to travel here. You’ll keep your gear and quest progress.'));
    for(const hand of hands){
      const p=hand.profile;
      const go=button(p.name+'   ·   Lv. '+(hand.state.level??1)+' '+heroClasses[p.role].name,()=>{
        panel.close();g.expeditionDestination={id:p.id,site};g.switcher.choose(p.id);
      });
      contents.append(go);
    }
    openPanel(contents);
  }
  function openPanel(contents){
    g.input.keys.clear();g.input.unlock();g.input.jump=g.input.lmb=g.input.rmb=false;
    panel.replaceChildren(contents);
    if(!panel.open)panel.showModal();
  }
  function go(site){
    if(g.atHome)return selectHand(site);
    panel.close();api.travel(site);
  }
  function travelButtons(section,sites){
    const choices=el('div','chapterChoices');
    for(const site of sites)choices.append(button(expeditionPlaces[site],()=>go(site)));
    section.append(choices);
  }
  function show(selected=qNumber()){
    const content=el('div','chapterContent'),header=el('div','chapterHeader');
    const active=api.objectives,rows=el('div','chapterList'),detail=el('section','chapterDetail');
    const section=el('div','chapterBody');
    header.append(el('h2','','Expedition journal'),button('Close  ×',()=>panel.close()));
    const done=main.filter((q,i)=>hasEnded(i)).length;
    rows.append(el('h3','','The western road  ·  '+done+' / '+main.length));
    function paint(i){
      current=i;
      for(const row of rows.querySelectorAll('button'))row.setAttribute('aria-current',String(+row.dataset.chapter===i));
      const q=main[i]??errands[i-main.length],available=allAt(i),complete=hasEnded(i);
      const note=el('div','chapterTag',complete?'Completed':available.length?'Active'+(available[0].side?'  ·  Optional':''):'Later');
      detail.replaceChildren(note,el('h3','',api.title(i)),el('b','',q.giver));
      if(!complete&&!available.length){
        detail.append(el('p','',q.side?'This job becomes available during the expedition.':i>=main.length?'Return the hunters’ badges to Anwen to help in the village.':'Follow the earlier leads to uncover this chapter.'));
      }else{
        detail.append(el('p','',q.text));
        if(complete&&q.clue)detail.append(el('blockquote','',q.clue));
        const recent=progress.notes?.[i];
        if(recent&&recent.body!==q.clue&&recent.body!==q.text)
          detail.append(el('blockquote','',recent.label+'   ·   '+recent.body));
        if(i===6&&!complete)detail.append(el('p','chapterScore','Town control  ·  '+westernScore(flags)+' / 100'));
        if(!complete){
          const ctas=el('div','chapterChoices');
          ctas.append(button(progress.track===i?'Follow nearest lead':'Track this quest',()=>{
            api.track(progress.track===i?null:i);panel.close();
          },'sbtn chapterGo'));
          const spots=new Set();
          const seen=new Set();
          for(const task of available){
            const entry=expeditionDoors[task.site]||task.site;
            if(!spots.has(entry)){
              ctas.append(button('Travel to '+expeditionPlaces[entry],()=>go(entry)));
              spots.add(entry);
            }
            if(!seen.has(task.label))detail.append(el('li','',task.label+'  ·  '+location(task)));
            seen.add(task.label);
          }
          detail.append(ctas);
        }
      }
      detail.scrollTop=0;
    }
    for(let i=0;i<api.ends.length;i++){
      if(i===main.length)rows.append(el('h3','','Brackenford errands'));
      const row=button('',()=>paint(i),'chapterRow');
      row.dataset.chapter=i;
      const available=active.some(t=>t.q===i);
      const iconText=hasEnded(i)?'✓':available?'◆':i<main.length?number(i):'·';
      row.append(icon(iconText),el('span','',api.title(i)));
      if(available)row.classList.add('currentLead');rows.append(row);
    }
    const travel=el('section','chapterDestinations');
    travel.append(el('h3','','Field travel'));
    travelButtons(travel,['wagon','town','dyers','lodge','oak','wings','snow','beach']);
    const extra=el('details');extra.append(el('summary','','Camps, crossings and cave entrances'));
    travelButtons(extra,['scouts','boars','raiders','dry','spring','den','sleeper','bridge0','silk','spiders','moths','post']);
    travel.append(extra);
    const finds=Object.entries(progress.pouch).map(([name,n])=>name+' × '+n);
    if(finds.length)travel.append(el('p','chapterFinds','Found on the road   ·   '+finds.join('   ·   ')));
    section.append(rows,detail);content.append(header,section,travel);
    openPanel(content);paint(selected);
    const selectedRow=rows.querySelector('[aria-current=true]');
    if(selectedRow)rows.scrollTop=Math.max(0,selectedRow.offsetTop-rows.offsetTop-rows.clientHeight*.36);
  }
  function toggle(){if(panel.open)panel.close();else show();}
  function changed(){last=null;if(panel.open&&current!=null&&panel.querySelector('.chapterList'))show(current);}
  function render(){
    const player=g.player,room=g.westlands?.interior;
    const active=!g.atHome&&!player.dead&&!g.ui.mapOpen&&!g.handContext&&!g.walkPreview&&!g.memorials?.replay;
    markers.hidden=track.hidden=!active;
    if(!active){bubble.hidden=true;return;}
    const pos=player.pos,local=api.guiding();
    const task=local?api.next():null;
    const band=local&&task?.q===6;
    let hint=task?.label;
    const target=task?.mob?.pos??task?.position;
    const dist=target&&Math.hypot(target.x-pos.x,target.z-pos.z);
    const bearing=target&&Math.atan2(target.x-pos.x,pos.z-target.z);
    const direction=['N','NE','E','SE','S','SW','W','NW'][(Math.round(bearing*4/Math.PI)+8)%8];
    if(task?.id==='safe'&&api.stagger)hint='Hold fire  ·  '+Math.max(1,Math.ceil(api.stagger.until-g.time))+' s';
    if(task?.id==='sheet'&&dist<12)hint=api.windowTime()?'Stitches  ·  '+(3-api.windowTime())+' / 3':'Draw the sheet back now';
    if(task?.id==='cut'&&dist<12)hint=api.windowTime()?'Wait for Will to call':'Will is calling  ·  Cut now';
    const where=local&&task?location(task)+'   ·   '+(dist<3?'Within reach':direction+'  '+Math.round(dist)+' m'):'';
    const status=(band?'Brackenford  ·  '+westernScore(flags)+'%':task?.side?'Optional':'Journey');
    const legacy=heroElement('familyTracker').textContent;
    const key=[task?.id,hint,where,local,legacy,status].join('/');
    if(key!==last){
      last=key;
      overline.textContent=status;
      heading.textContent=local&&task?taskTitle(task):'Expedition journal';
      instruction.textContent=local&&task?hint:legacy||'View quests and travel';
      distance.textContent=where;meter.hidden=!band;
      if(band)meter.value=westernScore(flags);
    }
    if(api.signal!==shownSignal){
      shownSignal=api.signal;
      if(shownSignal){speaker.textContent=shownSignal.label;dialogue.textContent=shownSignal.body;}
    }
    bubble.hidden=!api.signal;
    let used=0;
    const recent=[];
    for(const step of [task,...api.tasks]){
      if(!local||!step||step.field||step.room!==room?.id||recent.includes(step))continue;
      if(step!==task&&(step.enter||step.species))continue;
      const p=step.mob?.pos??step.position;
      if(!p||step.mob?.dead)continue;
      const d=Math.hypot(p.x-pos.x,p.z-pos.z);
      if(d>(step===task?70:18))continue;
      const actor=step.speaker&&api.actors.people.get(step.speaker);
      const head=actor?.skin?2.151*actor.rig.meta.H:step.speaker?1.89:1.04;
      const screen=g.ui.project(p.x,p.y+(step.species?(step.mob?.height??1.7)+.62:head)+.37,p.z);
      if(!screen||screen.y<61||screen.y>innerHeight-107||screen.x<20||screen.x>innerWidth-20)continue;
      recent.push(step);
      let node=points[used++];
      if(!node){node=el('div');points.push(node);markers.append(node);}
      node.hidden=false;
      node.className=(step===task?'lead ':'')+(step.species?'danger':step.side?'optional':'');
      const name=step.speaker==='Anwen'?'Mayor Anwen':step.speaker;
      const label=d<12&&!step.species&&name?name:step===task&&d>14?Math.round(d)+' m':'';
      if(node.textContent!==label)node.textContent=label;
      const top=screen.y+(step===task?Math.sin(g.time*3)*2:0);
      node.style.transform='translate('+Math.round(screen.x)+'px,'+Math.round(top)+'px) translate(-50%,-100%)';
      if(used===6)break;
    }
    for(let i=used;i<points.length;i++)points[i].hidden=true;
  }
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
  panel.addEventListener('close',()=>{if(!g.atHome&&!g.ui.mapOpen)g.canvas.focus();});
  heroElement('expeditionWagon').onclick=()=>selectHand('wagon');
  heroElement('expeditionAtlas').onclick=()=>show();
  Object.assign(api,{toggle,show,selectHand,panel});
  return {changed,render};
}
