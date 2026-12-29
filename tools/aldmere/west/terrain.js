// The survey is east/up/south in metres. Convert once, keeping the local
// origin of every building so the in-game editor can also move its contents.
function makeWest(map,land,anchors,pieces,library){
  const radians=Math.PI/180;
  const ids={town:'greenhollow',dyers:'silk',silk:'birch',lodge:'whisperwood',bridge:'bridge0'};
  const regions=new Set(['greenhollow','silk','whisperwood']);
  const inWest=(x,z)=>regions.has(land.zone(x,z)?.id);
  const sites=new Map(),interiors=new Map(),stands=[],modelSet=new Set(library.models);
  const canopies=new Map([['Silver birch',.193],['Woodland oak',.49],['Oak',.49],['Cedar',.284],['Apple tree',.308]]);
  for(const [name,info] of Object.entries(library.field))if(info.radius)canopies.set(name,info.radius);
  for(const [name,radius] of Object.entries(library.pasture?.trees||{}))canopies.set(name,radius);
  const dressing=new Set(['Tuft','Daisies','Rose campion','Fern','Rock chips','Paving','Road stone','Footprints']);
  const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const masks=new Map(Object.entries(library.masks).map(([name,[x,z,unit,w,h,bits,crown]])=>
    [name,{x,z,unit,w,h,bits:unpack(bits),crown:crown&&unpack(crown)}]));
  const rooms=new Set(['Open house','Translator','Lodge','Dye house']);
  const entry={
    wagon:[3.44,7.61,.489,.059],scouts:[2.13,6.83,.356,.072],boars:[.08,7.57,.045,.1],
    raiders:[.2,8.85,.039,.08],greenhollow:[1.2,10.94,.118,.008],
    dry:[2.05,9,.231,-.053],spring:[.8,9,.215,-.04],den:[.88,8.18,.09,-.05],
    sleeper:[.45,7.74,.026,.186],silk:[.91,8.92,.109,-.041],birch:[1.59,6.74,.17,-.028],
    spiders:[-.62,8.33,-.073,-.044],moths:[1.36,5.77,.172,.051],
    whisperwood:[.5,10.225,.062,-.075],oak:[2.62,9.52,.192,-.124]
  };
  const names={whisperwood:'Greenward Lodge',silk:'Dyers’ yard'};
  function piece(row,group,owner){
    const [mesh,dx,dy,dz,angle,sx,sy,sz,pitch,roll]=row;
    const c=Math.cos(owner.yaw*radians),s=Math.sin(owner.yaw*radians);
    return {mesh,group,west:true,x:owner.x+c*dx+s*dz,z:owner.z+c*dz-s*dx,y:owner.y+dy,
      yaw:owner.yaw+angle,size:[sx,sy,sz],pitch,roll};
  }
  const parents=new Map(),children=new Map();
  function sceneParts(rows,site){
    const list=[];
    for(const row of rows){
      const owner=list[row[10]];
      const p=piece(row,site.id,owner||site);
      if(owner){
        parents.set(p,owner);
        if(!children.has(owner))children.set(owner,[]);
        children.get(owner).push([p,row]);
      }
      list.push(p);
    }
    return list;
  }
  for(const [key,{at,items}] of Object.entries(library.sites)){
    const id=ids[key]||key,isBridge=key==='bridge';
    const a=isBridge?map.bridges.find(b=>b.road==='West road'):anchors.find(g=>g.id===id);
    const x=a.x,z=isBridge?a.y:a.z;
    if(Math.hypot(at[0]-x,at[2]-z)>.01)throw Error('Survey and planner disagree at '+id);
    const site={id,x,z,y:isBridge?a.deck:land.ground(x,z),yaw:isBridge?-a.angle/radians:at[3]};
    if(!isBridge&&names[id])a.name=names[id];
    site.items=sceneParts(items,site);
    sites.set(id,site);
    if(isBridge)entry[id]=[0,0,-Math.PI/2-a.angle,.02];
    for(const p of site.items){
      p.fixed=isBridge||!modelSet.has(p.mesh)||dressing.has(p.mesh);
      // Leave shoulder room beside the cart, the vat shed and the old oak.
      // Keep these as game placements so the Blender compositions stay intact.
      if(p.mesh==='Mossy boulder'){
        const by=(u,v)=>Math.hypot(p.x-x-u,p.z-z-v)<.04;
        if(id==='greenhollow'&&by(-5.72,-2.17))p.z+=.81;
        if(id==='silk'&&by(-1.05,-4))p.x-=.86;
        if(id==='oak'&&by(1.16,6.36))p.x-=.61;
      }
    }
  }
  // Old save entries use their original indices. Mark replaced blockouts
  // inactive instead of renumbering pieces anywhere else on the island.
  for(const p of pieces)if(sites.has(p.group)||inWest(p.x,p.z))p.retired=true;
  const placed=Array.from(sites.values()).flatMap(s=>s.items);
  pieces.push(...placed);
  for(const [name,rows] of Object.entries(library.rooms))
    interiors.set(name,sceneParts(rows,{id:name,x:0,y:0,z:0,yaw:0}));
  for(const [mesh,points] of Object.entries(library.woods)){
    for(const [x,y,z,yaw,w,h] of points)
      stands.push({west:true,mesh,x,y,z,yaw,size:[w,h,w],fixed:true,stand:true});
  }
  // Attach a detail to an existing authored model without changing any
  // saved placement indices. Moving the owner then carries it along.
  function attach(parent,mesh,x,z,turn=0,k=1,y=0){
    const row=[mesh,x,y,z,turn,k,k,k];
    const p={...piece(row,parent.group,parent),fixed:true};
    parents.set(p,parent);
    if(!children.has(parent))children.set(parent,[]);
    children.get(parent).push([p,row]);
    placed.push(p);
    return p;
  }
  function owner(p){return parents.has(p)?owner(parents.get(p)):p;}
  function relocate(p,initial){
    p.y=land.ground(p.x,p.z)+initial.y-land.ground(initial.x,initial.z);
    function follow(part){
      for(const [child,row] of children.get(part)||[]){
        Object.assign(child,piece(row,part.group,part));
        follow(child);
      }
    }
    follow(p);
  }
  function spawn(id){
    if(!sites.has(id))return;
    const [u,v,yaw,pitch]=entry[id],g=sites.get(id);
    return {x:g.x+u,z:g.z+v,yaw,pitch,dist:id==='bridge0'?64:18};
  }

  // Collision is independent of render distance and silhouette swaps. Look up
  // the traveller-height contour in mesh space, including rotated thresholds.
  function collider(list,fields){
    const bins=new Map(),stride=4096,cell=12,code=(x,z)=>Math.floor(x/cell)+stride*Math.floor(z/cell);
    const at=(x,z)=>bins.get(code(x,z))||[];
    function refresh(){
      bins.clear();
      for(const p of fields?list.concat(fields.parts):list){
        if(p.covered)continue;
        const {mesh,x,z,size,yaw}=p;
        let r=canopies.get(mesh);
        if(mesh==='Mossy boulder'&&size[1]>.8)r=.768;
        const mask=masks.get(mesh);
        if(!r&&!mask)continue;
        const extent=mask?Math.hypot(mask.w*size[0],mask.h*size[2])*mask.unit:Math.max(size[0],size[2])*r+.3;
        const model=library.meshes[mesh];
        const rise=model?model.lo[1]+model.width[1]:Infinity;
        const top=p.y+rise*size[1];
        // Low evergreen branches project well beyond the slender trunk.
        const cameraRadius=mesh==='Cypress'?Math.max(extent,size[0]*1.3+.21):extent;
        const item={p,r,mask,top,cameraRadius,cos:Math.cos(yaw*radians),sin:Math.sin(yaw*radians),extent};
        for(let i=Math.floor((x-cameraRadius)/cell);i<=Math.floor((x+cameraRadius)/cell);i++)
          for(let j=Math.floor((z-cameraRadius)/cell);j<=Math.floor((z+cameraRadius)/cell);j++){
            const k=i+stride*j;
            if(!bins.has(k))bins.set(k,[]);
            bins.get(k).push(item);
          }
      }
    }
    // Player and actor clearance stays two-dimensional. For the camera
    // also check the height at the ray sample, in world metres.
    function blocked(x,z,eye){
      for(const {p,r,mask,cos,sin,extent,top,cameraRadius} of at(x,z)){
        if(eye!==undefined&&eye>top+.13)continue;
        const dx=x-p.x,dz=z-p.z;
        const radius=eye===undefined?extent:cameraRadius;
        if(Math.abs(dx)>radius||Math.abs(dz)>radius)continue;
        if(r){
          if(dx*dx+dz*dz<radius*radius)return p;
        }else{
          const u=Math.round(((dx*cos-dz*sin)/p.size[0]-mask.x)/mask.unit);
          const v=Math.round(((dx*sin+dz*cos)/p.size[2]-mask.z)/mask.unit);
          if(u<0||u>=mask.w||v<0||v>=mask.h)continue;
          const i=u+v*mask.w;
          if(!(mask.bits[i>>3]&(1<<(i&7))))continue;
          if(eye!==undefined&&mask.crown&&eye>p.y+mask.crown[i]*p.size[1]*.05+.13)continue;
          return p;
        }
      }
    }
    function floor(x,z,base){
      for(const {p,cos,sin} of at(x,z)){
        if(!rooms.has(p.mesh))continue;
        const dx=x-p.x,dz=z-p.z;
        const u=(dx*cos-dz*sin)/p.size[0],v=(dx*sin+dz*cos)/p.size[2];
        if(p.mesh==='Lodge'){
          if(Math.abs(u)<3.19&&v>=-2.67&&v<4.13)return p.y+.161*p.size[1];
        }else if(p.mesh==='Dye house'){
          if(Math.abs(u)<3.21&&Math.abs(v)<2.57)return p.y+.093*p.size[1];
        }else if(Math.abs(u)<3.03&&v>=-2.62&&v<2.66)return p.y+.239*p.size[1];
      }
      return base;
    }
    // Sample at eye level so a lane rail won't hide an idle target while
    // the chapel wall and tent still screen the activity on the far side.
    function screened(a,b){
      const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,d=Math.hypot(dx,dz);
      for(let i=.72;i<d-.55;i+=.31){
        const t=i/d;
        if(blocked(a.x+dx*t,a.z+dz*t,a.y+dy*t+1.54))return true;
      }
      return false;
    }
    refresh();
    return {blocked,floor,refresh,screened};
  }
  return {sites,stands,interiors,placed,entry,spawn,collider,inWest,owner,attach,relocate,canopies,dressing};
}

if(typeof module!=='undefined')module.exports=makeWest;
