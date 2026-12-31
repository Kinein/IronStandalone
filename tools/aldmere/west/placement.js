// Existing buildings keep their numerical survey indices. New scenery uses
// stable string IDs, so adding a tree never renumbers somebody's saved town.
function westernLayoutStore(pieces,west,land,fields){
  const indices=new Map(pieces.map((p,i)=>[p,i]));
  const base=pieces.map(p=>({x:p.x,z:p.z,yaw:p.yaw}));
  function movable(p){
    return !!p&&(!p.west||!p.fixed&&west.owner(p)===p);
  }
  function valid(p,v){
    return movable(p)&&[v.x,v.z,v.yaw].every(Number.isFinite)&&
      Math.max(Math.abs(v.x),Math.abs(v.z))<=6400&&Math.abs(v.yaw)<=36000&&
      !!(p.level||land.zone(v.x,v.z));
  }
  function move(p,v){
    if(!indices.has(p)||!valid(p,v))return false;
    Object.assign(p,{x:v.x,z:v.z,yaw:v.yaw});
    if(p.west)west.relocate(p,base[indices.get(p)]);
    return true;
  }
  function changes(){
    const out=[];
    pieces.forEach((p,i)=>{
      const v=base[i];
      if((p.x!==v.x||p.z!==v.z||p.yaw!==v.yaw)&&movable(p)){
        const {mesh,group,x,z,yaw}=p;
        out.push({i,mesh,group,x,z,yaw});
      }
    });
    return out.concat(fields.changes());
  }
  function load(layout){
    if(!Array.isArray(layout)||layout.length>pieces.length+2048)return false;
    const groups=[],props=new Map();
    for(const v of layout){
      if(typeof v?.field==='string'){groups.push(v);continue;}
      const p=pieces[v?.i];
      if(!Number.isInteger(v?.i)||!valid(p,v)||v.mesh!==p.mesh||v.group!==p.group||props.has(p))return false;
      props.set(p,v);
    }
    // Validate the final positions of both buildings and scenery. Roll back
    // moved furniture along with its house on a failed layout import.
    if(groups.length>2048)return false;
    const before=changes();
    for(const v of before)if(v.i!=null)move(pieces[v.i],base[v.i]);
    for(const [p,v] of props)move(p,v);
    if(fields.restore(groups))return true;
    for(const p of props.keys())move(p,base[indices.get(p)]);
    for(const v of before)if(v.i!=null)move(pieces[v.i],v);
    return false;
  }
  function original(p){
    if(p.field){
      const o=fields.originals.get(p.id);
      if(o)return {field:p.id,x:o.x,z:o.z,yaw:o.yaw,type:o.type,variant:o.variant};
    }else return base[indices.get(p)];
  }
  return {changes,load,move,original};
}
if(typeof module!=='undefined')module.exports=westernLayoutStore;

// This panel and its ground guides exist only while placing scenery. A
// template previews its actual Blender meshes and every gameplay position.
function westernPlacement({T,land,west,fields,pieces,scenery,outside,camera,tiles,pickables,refresh,redraw,notice}){
  const store=westernLayoutStore(pieces,west,land,fields);
  const keyName='aldmere.environment.placements.1',undo=[];
  let selected=null,brush=null,preview=null,hit=null;
  const library=$('library'),note=$('placeNote');
  try{
    const saved=localStorage.getItem(keyName);
    if(saved&&!store.load(JSON.parse(saved)))note.textContent='Saved layout could not be applied.';
  }catch{note.textContent='Local storage unavailable. Export to keep edits.';}
  const options=(label,list)=>{
    const g=document.createElement('optgroup');
    g.label=label;
    for(const [id,title] of list)g.append(new Option(title,id));
    library.append(g);
    return g;
  };
  options('Field sets',Object.entries(fields.types));
  options('Trees & stone',fields.pieces.map(name=>[name,name]));
  const removed=options('Restore removed sets',[]);
  function refreshLibrary(){
    removed.replaceChildren();
    for(const [id,p] of fields.originals)if(!fields.sites.has(id))
      removed.append(new Option(fields.types[p.type]+' · '+id,'restore-'+id));
    removed.hidden=!removed.children.length;
    if(!note.textContent)note.textContent='Edits save on this device.';
  }
  refreshLibrary();

  const guides=new T.Group(),line=new T.RingGeometry(.955,1,64);
  outside.add(guides);
  const gold=0xffd77b,teal=0x70ffda,red=0xff7b5d;
  const dot=new T.RingGeometry(.825,1,32);
  function ring(color,geometry=dot){
    const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;m.renderOrder=10;
    guides.add(m);return m;
  }
  const pivot=ring(gold,line),interaction=ring(gold),slots=[ring(teal),ring(teal),ring(teal)];
  const arrow=new T.Mesh(new T.ConeGeometry(.31,.82,3),pivot.material);
  arrow.renderOrder=10;guides.add(arrow);
  function circle(m,p,r){
    m.visible=!!p;
    if(!p)return;
    m.position.set(p.x,land.ground(p.x,p.z)+.09,p.z);
    m.scale.set(r,r,1);
  }
  function outline(p,issue){
    guides.visible=!!p;
    if(!p)return;
    const r=p.radius||2;
    pivot.material.color.setHex(issue?red:gold);
    circle(pivot,p,r);
    circle(interaction,p.node,.45);
    slots.forEach((m,i)=>circle(m,p.spawns?.[i],p.spawns?.[i]?.radius));
    const a=p.yaw*Math.PI/180;
    arrow.position.copy(pivot.position);
    arrow.position.x+=Math.sin(a)*r;
    arrow.position.z+=Math.cos(a)*r;
    arrow.rotation.set(Math.PI/2,a,0,'YXZ');
  }
  function clearPreview(){
    if(!preview)return;
    outside.remove(preview);
    for(const mesh of preview.children)mesh.dispose();
    preview=null;
  }
  function ghost(site){
    if(!site){clearPreview();return;}
    // Streams of pointer events update existing instance matrices in place.
    const names=site.items.map(scenery.pieceName),signature=names.join('|');
    if(preview?.name!==signature){
      clearPreview();
      preview=scenery.still(site.items.map((p,i)=>({...p,mesh:names[i]})));
      preview.name=signature;
      for(const m of preview.children)m.castShadow=false;
      outside.add(preview);
    }
    for(const m of preview.children){
      let i=0;
      for(let j=0;j<names.length;j++)if(m.name===names[j])m.setMatrixAt(i++,scenery.matrix(site.items[j]));
      m.instanceMatrix.needsUpdate=true;
      m.computeBoundingSphere();
    }
  }
  function help(p,issue){
    const text=issue||(p?.spawns?'Mint rings reserve '+p.spawns.length+' spawn points. ':
      p?.node?'The small ring marks the interaction. ':'')+
      (brush?'Click the ground to place. [ ] turn 15°.':
       p?'Click open ground to move. [ ] turn 15°.':
       'Pick a model or add scenery. Drag to orbit and scroll to zoom.');
    $('placeHelp').textContent=text;
    $('placeHelp').classList.toggle('warn',!!issue);
  }
  function describe(p){
    $('piece').textContent=p?(p.label||p.mesh)+'  ·  '+Math.round(p.yaw)+'°':'Western field kit';
    help(p);
  }
  function controls(){
    $('arrange').hidden=!selected?.node||!!brush;
    $('turn').disabled=!selected&&!brush;
    $('copy').disabled=$('remove').disabled=!selected?.field||!!brush;
    $('move').disabled=!selected||!!brush;
    $('reset').disabled=!selected||!!brush||!store.original(selected);
    $('undo').disabled=!undo.length;
    $('stopPlace').hidden=!selected&&!brush;
    $('stopPlace').textContent=brush?'Cancel':'Deselect';
  }
  function select(p){
    selected=p?.field===true?p:p?.field||(p?west.owner(p):null);
    brush=null;hit=null;library.value='';
    clearPreview();outline(selected);describe(selected);controls();redraw();
  }
  function cancel(){
    if(!brush&&!selected)return false;
    select(brush?selected:null);
    return true;
  }
  function save(before,target){
    if(before){
      undo.push(before);
      if(undo.length>80)undo.shift();
    }
    refresh();select(target);refreshLibrary();
    const records=store.changes();
    try{
      localStorage.setItem(keyName,JSON.stringify(records));
      note.textContent='Saved locally · '+records.length+' change'+(records.length===1?'':'s');
    }catch{note.textContent='Export to keep edits on this device.';}
  }
  function change(v){
    const before=store.changes();
    if(!fields.apply(v)){
      help(selected,fields.preview(v).issue||'Cannot place here');
      return;
    }
    fields.refresh();
    save(before,fields.sites.get(v.field));
  }
  function revise(p,v){
    if(!p)return;
    if(p.field){
      const {x,z,yaw}=v;
      change({...fields.record(p.id),x,z,yaw});
    }else{
      const before=store.changes();
      if(store.move(p,v))save(before,p);
    }
  }
  const ray=new T.Raycaster();
  function aim(e){
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  }
  function groundHit(){
    return ray.intersectObjects(Array.from(tiles.values(),g=>g.children[0]),false)[0]?.point;
  }
  function display(point){
    hit=point;
    const label=fields.types[brush.type]||brush.type;
    const {site,issue}=point?fields.preview({...brush,x:point.x,z:point.z}):{};
    ghost(site);outline(site,issue);
    const p=site||{label,yaw:brush.yaw};
    describe(p);
    if(issue)help(p,issue);
    redraw();
  }
  function hover(e){
    if(!brush||brush.legacy)return;
    aim(e);display(groundHit());
  }
  function begin(type,source=null,copy=false){
    const field=(!source||copy)?'custom-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-'):source.id;
    brush={field,type,variant:source?.variant,yaw:source?.yaw||0};
    controls();display(null);
  }
  function pick(e){
    aim(e);
    if(!brush){
      const h=ray.intersectObjects(pickables().concat(scenery.pickable),false)
        .find(v=>!v.object.userData.items[v.instanceId].fixed);
      if(h){select(h.object.userData.items[h.instanceId]);return;}
    }
    if(!selected&&!brush)return;
    const point=groundHit();
    if(!point)return;
    const {x,z}=point;
    if(brush&&!brush.legacy){
      change({...brush,x,z});
    }else if(selected.level||land.zone(x,z)&&land.ground(x,z)>=land.sea(x,z)){
      revise(selected,{x,z,yaw:selected.yaw});
    }
  }
  function rotate(d){
    if(brush&&!brush.legacy){
      brush.yaw+=d;display(hit);
    }else if(selected)revise(selected,{x:selected.x,z:selected.z,yaw:selected.yaw+d});
  }
  library.onchange=()=>{
    const choice=library.value;
    select(null);library.blur();
    if(choice.startsWith('restore-')){
      const id=choice.slice(8);
      change(store.original({id,field:true}));
    }else if(choice)begin(choice);
  };
  $('stopPlace').onclick=cancel;
  $('move').onclick=()=>{
    if(selected.field)begin(selected.type,selected);
    else {brush={legacy:true};controls();help(selected);}
  };
  $('copy').onclick=()=>begin(selected.type,selected,true);
  $('remove').onclick=()=>change({field:selected.id,removed:true});
  $('arrange').onclick=()=>{
    const v=fields.record(selected.id);
    // Keep the site ID and collection state when trying a new composition.
    change({...v,variant:(v.variant+1)%65521});
  };
  $('turn').onclick=()=>rotate(15);
  $('undo').onclick=()=>{
    if(undo.length&&store.load(undo.at(-1))){
      undo.pop();save(null,null);
    }
  };
  $('reset').onclick=()=>{
    const initial=store.original(selected);
    if(selected.field)change(initial);
    else revise(selected,initial);
  };
  function download(name,data){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='aldmere-'+name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  $('export').onclick=()=>download('placements',store.changes());
  $('sockets').onclick=()=>download('field-sites',fields.sockets());
  $('import').onclick=()=>$('layoutFile').click();
  $('layoutFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      if(file.size>2e6)throw Error();
      const layout=JSON.parse(await file.text());
      const before=store.changes();
      if(!store.load(layout))throw Error();
      save(before,null);
      notice('Layout imported · Undo to return');
    }catch{notice('Could not read this layout. Choose an Aldmere placements file.');}
  };
  select(null);
  return {select,pick,hover,rotate,revise,cancel,changes:store.changes,get selected(){return selected;}};
}
