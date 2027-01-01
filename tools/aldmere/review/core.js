// Shared by the browser, the feedback writer and the tests. Store only normalized image points.
// This makes comments independent of panel layout, screen scale, camera zoom and future visits.
(function(root){
  'use strict';
  const format='aldmere-review/1';
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
  const round=v=>Math.round(v*1e6)/1e6;
  function sceneFor(album,id){return album.scenes.find(s=>s.id===id)}
  function photo(scene,key){
    if(!scene||typeof key!=='string')return;
    for(const bank of [scene.refs,scene.shots])if(own(bank,key))return bank[key];
  }
  function pointsInSource(p,points){
    const [x,y,w,h]=p.crop||[0,0,1,1];
    return points.map(([a,b])=>[round(x+w*a),round(y+h*b)]);
  }
  function check(test,message){if(!test)throw new Error(message)}
  function parse(album,payload){
    check(payload?.format===format,'Choose an Aldmere review JSON file.');
    check(payload.build===album.build,'This file belongs to another build. Keep its original images with the notes.');
    check(Array.isArray(payload.notes)&&payload.notes.length<=2000,'Expected at most 2,000 notes.');
    const seen=new Set();
    return payload.notes.map(n=>{
      const s=sceneFor(album,n?.scene),p=photo(s,n?.image);
      check(p,'Missing reference or local capture for note '+n?.id+'.');
      const {id,scene,image,tool,tone,points,text}=n;
      check(Number.isSafeInteger(id)&&id>=1&&id<1000000&&!seen.has(id),'Note numbers must be positive and unique.');
      seen.add(id);
      check(['change','note','keep'].includes(tone),'Invalid feedback type.');
      check(typeof text==='string'&&text.trim()&&text.length<=3000,'Enter up to 3,000 characters for each note.');
      check(Array.isArray(points)&&['pin','arrow','oval','pen'].includes(tool)&&(
        tool==='pin'?points.length===1:tool==='pen'?points.length>=2&&points.length<=400:points.length===2
      ),'Invalid mark.');
      const pairs=points.map(pair=>{
        check(Array.isArray(pair)&&pair.length===2&&pair.every(c=>Number.isFinite(c)&&c>=0&&c<=1),'A mark lies outside the image.');
        return pair.map(round);
      });
      return {id,scene,image,tool,tone,points:pairs,text:text.trim()};
    });
  }
  // Two review tabs may have assigned the same number to independent new marks. Keep both,
  // and stop for a human decision if both tabs changed an existing mark in different ways.
  function mergeNotes(base,local,disk){
    const index=rows=>new Map(rows.map(n=>[n.id,n]));
    const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const previous=index(base),changed=index(local),next=index(disk);
    let last=Math.max(0,...previous.keys(),...changed.keys(),...next.keys());
    for(const [id,old] of previous){
      const a=changed.get(id),b=next.get(id);
      if(equal(old,a)||equal(a,b))continue;
      if(!equal(old,b))return null;
      if(a)next.set(id,a);else next.delete(id);
    }
    for(const [id,mark] of changed){
      if(previous.has(id)||equal(next.get(id),mark))continue;
      if(next.has(id))next.set(++last,{...mark,id:last});
      else next.set(id,mark);
    }
    return [...next.values()];
  }
  function packet(album,notes){
    const frames={};
    for(const n of notes){
      const key=n.scene+'/'+n.image;
      if(own(frames,key))continue;
      const s=sceneFor(album,n.scene),p=photo(s,n.image);
      frames[key]={location:s.title,source:p.path,name:p.name,
        crop:p.crop||[0,0,1,1],kind:p.kind||'game',model:s.model,
        camera:p.pose||s.camera,travelButton:s.stop||undefined};
    }
    return {format,build:album.build,indexSha256:album.digest,
      coordinates:'Points are fractions of the visible frame from top left. Crop is [left, top, width, height] in fractions of the source. Arrow starts at the label and ends at the tip.',
      frames,notes};
  }
  function anchor(n){
    if(n.tool==='oval'&&n.points.length>1){
      const [a,b]=n.points;
      return [(a[0]+b[0])/2,Math.min(a[1],b[1])];
    }
    return n.points[0];
  }
  function describe(album,notes){
    const rows=['Aldmere · Art review · '+album.build.slice(0,8),
      'Positions are percentages from the top left of each original image.'];
    const pos=([x,y])=>(x*100).toFixed(1)+'%, '+(y*100).toFixed(1)+'%';
    for(const n of notes){
      const s=sceneFor(album,n.scene),p=photo(s,n.image),pts=pointsInSource(p,n.points);
      let where=pos(pts[0]);
      if(n.tool==='arrow')where+=' → '+pos(pts[1]);
      if(n.tool==='oval'||n.tool==='pen'){
        const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);
        where=pos([Math.min(...xs),Math.min(...ys)])+' to '+pos([Math.max(...xs),Math.max(...ys)]);
      }
      rows.push('', '#'+n.id+' · '+s.title+' · '+(p.kind?'AI':'Game')+' · '+p.name,
        p.path+' · '+n.tool+' at '+where, n.tone.toUpperCase()+' — '+n.text);
    }
    return rows.join('\n');
  }
  function position(geom,u,v){
    return [geom.left+geom.width*u,geom.top+geom.height*v];
  }
  function unproject(geom,x,y){
    return [(x-geom.left)/geom.width,(y-geom.top)/geom.height];
  }
  // Fit and zoom without distorting either original. Pan is in fractions of excess width/height.
  function rect(w,h,ratio,zoom,px,py){
    const width=Math.min(w,h*ratio)*zoom,height=width/ratio;
    return {left:(w-width)*(width>w?px:.5),top:(h-height)*(height>h?py:.5),width,height};
  }
  function translate(points,dx,dy){
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    dx=clamp(dx,-Math.min(...xs),1-Math.max(...xs));
    dy=clamp(dy,-Math.min(...ys),1-Math.max(...ys));
    return points.map(([x,y])=>[clamp(x+dx),clamp(y+dy)]);
  }
  // A throwaway character and the same camera entry points for the screenshot pass and Play here.
  function reviewFamily(){
    const profile={id:'review',name:'Laurel',race:'elf',role:'ranger',backstory:'farm',
      hair:'knot',face:'angular',color:'Copper'};
    return {version:1,hands:[{version:1,profile,state:{level:6,main:'bow'}}],
      turned:[],vault:{},purse:40,nodes:{},souls:{},relic:'dormant'};
  }
  function enterView(world,request){
    const g=world.game;
    if(request.stop)return world.document.querySelectorAll('#fieldTravel button')[request.stop-1].click();
    if(request.travel)return g.expedition.travel(request.travel);
    if(request.spawn)return;
    const [x,z,yaw,pitch,dist=5.7]=request.pose;
    g.player.placeAt(x,z,yaw);
    Object.assign(g.camRig,{yaw,pitch,dist,distT:dist,pivY:null,colD:null});
    g.camRig.update(.01,{});
  }
  const api={reviewFamily,enterView,mergeNotes,format,own,clamp,round,sceneFor,photo,parse,packet,anchor,pointsInSource,describe,rect,position,unproject,translate};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ReviewCore=api;
})(globalThis);
