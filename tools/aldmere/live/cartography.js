// Greenhollow field sheet. All drawing coordinates in the placement pass
// are CSS pixels, independent of atlas resolution and the size of the zone.
Object.assign(chartSketches,{
  hives:[
    ['gold','M5 26Q3 22 6 19Q4 14 8 12Q8 5 15 5Q24 4 24 12Q28 14 26 19Q30 24 27 26Z'],
    ['wood','M3 25H29V28H3Z'],['line','M7 12Q15 9 25 12M6 19Q17 16 26 19'],
    ['ink','M12 25V22A4 3 0 0 1 20 22V25Z'],['light','M10 15L13 14M13 8H16']
  ],
  kiln:[
    ['stone','M4 28Q3 13 14 12L15 7H12V4H23V7H21L22 14Q27 15 28 28Z'],
    ['slate','M1 22Q4 10 16 11Q28 12 31 22Z'],
    ['wood','M2 22H30V28H2Z'],['ink','M11 28V24C11 18 21 18 21 24V28Z'],
    ['light','M14 26Q13 24 16 22L17 25L19 24L18 26M7 18Q10 14 14 14']
  ],
  oven:[
    ['clay','M19 18V4H26V18Z'],['stone','M18 3H27V7H18Z'],
    ['stone','M3 27V21Q3 11 15 11Q27 11 27 21V27Z'],
    ['ink','M8 27V22A7 6 0 0 1 22 22V27Z'],
    ['gold','M9 26Q9 21 14 21Q20 21 21 26Z'],['wood','M2 26H30V29H2Z'],
    ['fine','M14 12V16M7 15L10 18M22 14L20 17']
  ],
  sundial:[
    ['stone','M5 29V25H9L11 17H20L22 25H26V29Z'],
    ['gold','M4 14A12 11 0 1 0 24 6L20 10L18 3Q4 3 4 14Z'],
    ['stone','M9 14A7 7 0 1 0 23 14A7 7 0 0 0 9 14Z'],
    ['line','M11 5L13 8M5 14L9 14M16 21L16 25M23 15L27 15M9 22L12 19M21 19L24 22'],
    ['ink','M12 17L18 9L18 16Z']
  ],
  waterway:[
    ['water','M3 25Q9 21 15 24T30 24V28Q24 30 18 28T3 29Z'],
    ['stone','M2 25V6H30V25H27V17Q23 6 20 17V25H13V17Q9 6 5 17V25Z'],
    ['water','M2 3H30V8H2Z'],['shade','M18 8H25L28 22L22 25Z'],
    ['glass','M19 6H24L28 25L23 27Z'],['light','M21 7L25 22']
  ],
  iron:[
    ['shade','M2 25L5 12L15 15L19 24Z'],['slate','M8 23L13 7L23 4L29 21L21 26Z'],
    ['silver','M13 7L23 4L18 13L9 20Z'],['clay','M12 24L16 17L27 13L29 23L22 28Z'],
    ['light','M17 20L25 17']
  ],
  berry:[
    ['leaf','M16 14Q3 16 2 4Q13 2 16 14Q19 3 30 4Q29 15 16 14Z'],
    ['clay','M11 13A6 6 0 1 0 13 13ZM21 12A6 6 0 1 0 23 12Z'],
    ['clay','M15 17A6 6 0 1 0 17 17Z'],['light','M12 15L10 17M21 15L23 16M14 21L16 20']
  ],
  flask:[
    ['wood','M11 2H21V9H11Z'],['glass','M10 7H22V10L20 11V14Q32 26 19 29H12Q1 24 12 14V11L10 10Z'],
    ['water','M9 19Q15 22 23 18Q30 26 18 28H12Q5 26 9 19Z'],['light','M14 13Q14 15 11 17M10 22L11 24']
  ],
  loaf:[
    ['wood','M3 21Q3 12 13 8Q27 2 30 14Q30 22 18 26Q4 30 3 21Z'],
    ['straw','M3 20Q2 12 13 8Q26 2 29 12Q28 17 16 22Q4 27 3 20Z'],
    ['line','M8 11L13 16M13 8L18 13M19 7L23 10']
  ]
});
const valleyNotes={
  crossing:['bridge','Follow the brook uphill to the falls.'],
  timber:['alder','The sawyers haul their timber down to the pond.'],
  mine:['hoist','Look for iron where the slate splits.'],
  hives:['hives','The bees fly between the pear and the skeps.'],
  windthrow:['alder','A torn pennon hangs over the wolf trail.'],
  pass:['orchard','A cider cart went through the fence.'],
  pump:['windmill','A trough catches water from the hill pump.'],
  sun:['sundial','One ray has broken off the stone wheel.'],
  kiln:['kiln','Charcoal from these ovens feeds the ironworks.'],
  log:['bridge','Take the high log or the sheltered track below.'],
  stone:['dolmen','Deer gather among the old stones.'],
  waterway:['waterway','A ladder leads to the watercourse.'],
  farm:['farm','Follow the channel to the farm.'],
  toll:['post','Look for a footpath around the toll.'],
  grist:['windmill','The road to the mill climbs above the wheat.'],
  lookout:['watchtower','Steps run up the side of the gate.'],
  oven:['oven','Fresh loaves cool on the board.']
};
const produceMarks=['berry','flask','wayleaf','alder','iron','fishery','loaf'];

function greenhollowChart(g,atlas,kit){
  const stops=atlas.sites.map(s=>{
    const [type,hint]=valleyNotes[s.symbol]??['post',''];
    return {...s,type,hint,field:true};
  });
  const copied=()=>!!g.expedition?.progress.survey;
  const guiding=()=>g.expedition?.guiding()&&g.expedition.next();
  function key(){
    const t=guiding();
    return [copied(),t?.site,t?.id].join('|');
  }

  // Wheel zoom stays anchored to the point under the cursor. The button
  // centres on the Hand, even at the north edge of the region.
  function focus(m,level,point,sliding=false){
    const full=m.region.frame;
    m.transition=m.sheet=null;
    m.clearHover();
    if(level){
      const span=full.span/[1,2.4,5.25,10.8,20.72][level],d=(full.span-span)*.5;
      const x=point.x-((point.u??.5)-.5)*span,z=point.z-((point.v??.5)-.5)*span;
      m.loupe={x:$s(x,full.x-d,full.x+d),z:$s(z,full.z-d,full.z+d),level,span};
    }else m.loupe=null;
    if(!sliding)m.header();
    m.ui.drawWorldMap();
  }
  function zoom(m,step,p){
    if(!p)return;
    const level=m.loupe?.level??0,to=$s(level+step,0,4);
    if(to!==level)focus(m,to,p);
  }
  function drag(m,d,e){
    const dx=e.clientX-d.start.r.left-d.start.u*d.start.r.width;
    const dz=e.clientY-d.start.r.top-d.start.v*d.start.r.height;
    if(!m.preventClick&&dx*dx+dz*dz<12)return;
    m.preventClick=true;
    focus(m,d.level,{x:d.x-dx*d.start.unit,z:d.z-dz*d.start.unit},true);
    m.canvas.style.cursor='grabbing';
  }

  const paths=kit.lanes.filter(l=>l.name&&l.points.some(([x,z])=>x< -4440&&z< -1720));
  function tracery(m,c,r,pixel){
    if(!copied()||m.sheet.survey.revealed)return;
    c.save();c.clip(m.sheet.paths[m.region.id]);
    c.setLineDash([pixel*3.4,pixel*4.9]);
    c.lineWidth=1.38*pixel;c.strokeStyle='#edc779ad';
    c.beginPath();
    for(const lane of paths){
      let on=false;
      for(const [x,z] of lane.points){
        if(m.sheet.survey.uncovered(x,z))on=false;
        else if(on)c.lineTo(...r(x,z));
        else{c.moveTo(...r(x,z));on=true;}
      }
    }
    c.stroke();c.restore();
  }

  function marks(m,c,project,survey){
    const sheet=m.sheet,level=m.loupe?.level??0;
    const size=m.ui.mapCss,pixel=c.canvas.width/size,r=atlasProjection(m.frame,size);
    tracery(m,c,project,pixel);
    const pins=sheet.inkMarks=[],queue=[],boxes=[];
    sheet.mailOffsets=new Map();
    function reserve(x,y,w,h=w){boxes.push({x,y,w,h});}
    function free(x,y,w,h=w){
      if(x<w+2||x>size-w-2||y<h+2||y>size-h-2)return false;
      for(const b of boxes)if(Math.abs(x-b.x)<w+b.w&&Math.abs(y-b.y)<h+b.h)return false;
      return true;
    }
    const add=(pin,order,width,label)=>{
      if(!m.contains(pin))return;
      const [x,y]=r(pin.x,pin.z);
      queue.push({pin,order,width,label,x,y});
    };
    const seen=new Set(),titles=new Set(),normal=s=>s?.trim().toLowerCase();
    const t=guiding();
    if(t&&m.contains(t.position)){
      const name=expeditionPlaces[t.site];
      add({x:t.position.x,z:t.position.z,type:'readyQuest',name,hint:t.label},0,23,true);
      seen.add(normal(name));
    }
    for(const q of quests){
      if(family.turned.includes(q.id)||!survey.uncovered(q.x+2,q.z+2))continue;
      add({x:q.x+2,z:q.z+2,type:credit(q)>=q.goal?'readyQuest':'quest',name:q.name},2,16,false);
    }
    const small=size<471;
    for(const site of survey.mailboxes())if(m.ui.mailGuide.visible(site))add({...site,post:site},1,20,false);
    // The surveyor has the town and the public approaches to the pits,
    // but no knowledge of the robbery, the wolves or the lost villagers.
    const roads=copied()?Qe.landmarks.filter(p=>['Brackenford','Wagon camp','Dry Mouth',
      'Spring Mouth','Southgate Watch'].includes(p.name)):[];
    for(const p of roads)if(!seen.has(normal(p.name)))
      add({...p,traced:!survey.uncovered(p.x,p.z)},p.type==='village'?.5:3,(small?17:22)+level*2,true);
    for(const p of survey.landmarks(g)){
      if(roads.some(other=>other.x===p.x&&other.z===p.z))continue;
      if(p.minor&&level===0&&size<550)continue;
      const settlement=['village','camp','town','keep'].includes(p.type);
      if(settlement&&seen.has(normal(p.name)))continue;
      const named=!p.minor&&p.key||settlement;
      const width=named?(small?17:21)+level*2:p.minor?12+level*1.72:14+level*2;
      add(p,p.type==='village'?.5:settlement?3:named?6:8,width,named||level>=2);
    }
    for(const s of stops){
      const known=survey.uncovered(s.x,s.z);
      if(!known&&!copied())continue;
      add(known?s:{...s,traced:true},known?4:5,(small?14:17)+level*2.345,true);
    }
    // The survey records a place, not its contents. Show nearby available
    // resources only at walking scale and within the actual field of view.
    if(level>=3)for(const p of produce(survey,g.player.pos,89)){
      add({x:p.position.x,z:p.position.z,type:produceMarks[p.kind],name:p.label},9,14.6,false);
    }
    c.save();c.scale(pixel,pixel);c.textAlign='center';
    for(const b of sheet.borders??[])reserve(...b.map(x=>x/pixel));
    reserve(.047*size,.064*size,size*.04,size*.051);
    reserve(.088*size,.949*size,size*.072,size*.03);
    if(!g.atHome&&m.contains(g.player.pos))reserve(...r(g.player.pos.x,g.player.pos.z),9);
    for(const grave of m.ui.graveGuide.marks())reserve(grave.x,grave.y,12);

    function caption(mark){
      const {pin,x,y,width,order,label}=mark;
      if(!label||!pin.name||pin.unknown||titles.has(normal(pin.name)))return;
      const font=order===0?14.5:order===3?14:small?11:level?13:12.5;
      c.font=font+'px Georgia, serif';
      const w=c.measureText(pin.name).width*.5+3,h=font*.622;
      const a=width*.501+2,delta=h+a;
      const sides=[[0,-delta],[0,delta],[w+a,0],[-w-a,0]];
      if(order<4)sides.push([w+a*.457,delta],[-w-a*.457,delta],[w+a*.457,-delta],[-w-a*.457,-delta]);
      for(const [dx,dy] of sides){
        const cx=$s(x+dx,w+3,size-w-3),cy=y+dy;
        if(!free(cx,cy,w,h))continue;
        reserve(cx,cy,w,h);
        mark.caption={x:cx,y:cy,w,h,font};

        titles.add(normal(pin.name));
        break;
      }
    }

    // Prioritise the current objective, settlements and their services.
    // Nudge a crowded symbol just clear of its neighbours with a leader
    // back to the real position. Lesser marks resolve as we zoom in.
    for(const item of queue.sort((a,b)=>a.order-b.order)){
      const {x,y,pin,width,order}=item,w=width*.46;
      let slot;
      const ty=pin.unknown ? .29:.12;
      for(const radius of [0,.49,.86,1.18,1.56,2.1]){
        if(radius>(order===9?0:order>=8 ? .49:order>=3?1.18:2.1))break;
        for(const a of [0,.5,-.5,1,-1,.25,-.25,.75,-.75]){
          const u=x+Math.sin(Math.PI*a)*radius*width,v=y-ty*width-Math.cos(Math.PI*a)*radius*width;
          if(free(u,v-(pin.unknown?width*.18:0),w,w+(pin.unknown?width*.19:0))){slot=[u,v];break;}
          if(!radius)break;
        }
        if(slot)break;
      }
      if(!slot){
        if(order>=3)continue;
        slot=[$s(x,w,size-w),$s(y-w,w,size-w)];
      }
      const [u,v]=slot;
      reserve(u,v-(pin.unknown?width*.18:0),w,w+(pin.unknown?width*.19:0));
      if(Math.hypot(u-x,v-y)>width*.71){
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
        c.strokeStyle='#1f2218ce';c.lineWidth=2.6;c.stroke();
        c.strokeStyle='#d7bd85';c.lineWidth=1.1;c.stroke();
      }
      if(pin.post)sheet.mailOffsets.set(pin.post,[u-x,v-y]);
      else{
        const mark={...item,x:u,y:v};
        if(order<4||level>0)caption(mark);
        pins.push(mark);
      }
    }
    if(!level)for(const mark of pins)if(mark.order>=4)caption(mark);
    for(const item of pins){
      const {pin,x,y,width}=item;
      c.globalAlpha=pin.traced ? .84:1;
      drawChartMark(c,pin.type,x,y,width,pin.unknown);
    }
    c.globalAlpha=1;
    for(const {pin,order,caption} of pins)if(caption){
      const {x,y,font}=caption;
      m.label(c,pin.name,x,y+font*.33,font,order===0?'#ffe287':pin.traced?'#dcc49d':pin.field?'#f5e1ad':'#fff0d4');
    }
    c.restore();
  }
  function near(m,p){
    const x=p.u*m.ui.mapCss,y=p.v*m.ui.mapCss;
    let best=null,reach=Infinity;
    for(const mark of m.sheet.inkMarks){
      const q=mark.caption;
      if(q&&Math.abs(q.x-x)<q.w&&Math.abs(q.y-y)<q.h)return mark.pin;
      const d=Math.hypot(x-mark.x,y-mark.y);
      if(d<reach&&d<Math.max(9,mark.width*.56)){best=mark.pin;reach=d;}
    }
    return best;
  }
  function* produce(survey,pos,range){
    for(const node of g.interactables){
      if(!node.gather||!produceMarks[node.kind])continue;
      const {x,z}=node.position;
      if((x-pos.x)**2+(z-pos.z)**2<=range*range&&survey.uncovered(x,z)&&node.available())yield node;
    }
  }
  function compass(c,r,n){
    const survey=surveyFor(g),points=[],cx=n,cy=n;
    const task=guiding();
    if(task){
      const p=task.mob?.pos??task.position,[x,y]=r(p.x,p.z);
      const d=Math.hypot(x-cx,y-cy);
      if(d>8){
        const k=Math.min(1,(n-9)/d);
        points.push(['readyQuest',cx+(x-cx)*k,cy+(y-cy)*k,18]);
      }
    }
    function add(type,x,y,width,unknown){
      const d=(x-cx)**2+(y-cy)**2;
      if(d<10**2||d>(n-width*.42)**2)return;
      if(points.some(q=>(q[1]-x)**2+(q[2]-y)**2<((width+q[3])*.433)**2))return;
      points.push([type,x,y,width,unknown]);
    }
    for(const p of survey.landmarks(g))if(!p.minor)
      add(p.type,...r(p.x,p.z),p.type==='waystone'?16:20,p.unknown);
    for(const p of stops)if(survey.uncovered(p.x,p.z))add(p.type,...r(p.x,p.z),17);
    for(const p of survey.landmarks(g))if(p.minor)add(p.type,...r(p.x,p.z),14,p.unknown);
    for(const p of produce(survey,g.player.pos,96))
      add(produceMarks[p.kind],...r(p.position.x,p.position.z),13);
    for(const p of points.reverse())drawChartMark(c,...p);
  }
  return {...atlas,key,zoom,focus,drag,marks,near,compass};
}
