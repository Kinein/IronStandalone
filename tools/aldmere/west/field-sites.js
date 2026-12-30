// Every cluster faces local +Z. Positive X is right as seen from the trail.
// Geometry, a short approach, ground wear and gameplay sockets move together.
const fieldTypes={
  sunlace:'Sunlace bank',bells:'Dyer’s bells',caps:'Mooncap stump',copper:'Copper seam',
  cache:'Hidden coffer',grist:'Mill store',till:'Lockbox',wallow:'Boar wallow',lookout:'Abandoned watch',
  web:'Webbed copse',wolves:'Wolf scrape'
};
const fieldPieces=['Pasture oak','River birch','Bank willow','Terrace cedar','Bent pine','Hollow snag','Nurse log',
  'Sun shelf','River stones','Lichen tor','Split slate','Moss slab','Rock shelter'];

function fieldPattern(type,zone,variant,{wet,place,wear,find,sign}){
  const green=zone==='greenhollow',deep=zone==='whisperwood';
  const tree=wet?'Bank willow':green?'Pasture oak':deep?(variant%3===2?'Bent pine':'Terrace cedar'):'River birch';
  const bright=green?'Sun shelf':deep?'Lichen tor':'Split slate';
  const mirror=variant%2?1:-1;
  const s=mirror;
  const tilt=variant%3;
  const fern=(x,z,k=1)=>place('Fern',x,z,67*x,k);
  const scatter=(x,z,k=1)=>place('Rock chips',x,z,107*z,k);
  const slab=(x,z,a,k=1)=>place(wet?'River stones':'Moss slab',x,z,a,k);
  const herb=(name,x,z,k)=>place(name,x,z,83*z,k,'take');
  if(fieldPieces.includes(type)){
    place(type,0,0);
    return;
  }
  if(type==='sunlace'||type==='bells'||type==='caps'){
    const dusk=type==='caps',sun=type==='sunlace';
    const name=sun?'Sunlace':dusk?'Mooncaps':'Dyer bells';
    const plant=sun?'Sunlace':dusk?'Mooncaps':'Dyer’s bells';
    if(dusk){
      if(tilt===1)place('Nurse log',-.69*s,-2.09,7*s,1.13);
      else place('Hollow snag',-1.75*s,-2.16,13*s+tilt*24,1.03);
      if(tilt!==1)place(tilt===2?'Bent pine':'Terrace cedar',3.3*s,-3.15,-47,1.14);
      slab(1.97*s,-1.41,31*s,.86);
      fern(-2.01*s,-.45,.95);fern(-2.61*s,.36,.61);
    }else if(sun){
      place(tilt===1?'Apple tree':'Pasture oak',-1.96*s,-2.14,18+tilt*64,.93+tilt*.108);
      if(tilt===0)place('Split rail',2.52*s,-2.85,-23*s);
      else if(tilt===2)place('Nurse log',2.47*s,-2.67,34*s,.83);
      slab(1.5*s,-1.38,-33*s,1.08);
      place('Daisies',-1.52*s,.27,34,1.19);
      place('Daisies',-2.53*s,-1.04,-48,.91);
    }else{
      place('River birch',-2.12*s,-1.87,-19*s,1.07);
      if(tilt===2)place('Nurse log',.61*s,-3.06,-13*s,.83);
      else place(wet?'Bank willow':'Silver birch',wet?2.8*s:1.64*s,-3.11,64,wet?.96:.78);
      slab(1.54*s,-1.91,21*s,wet?1.09:.94);
      if(tilt===1)place('Lost basket',-1.76*s,.29,-39,.82);
      fern(-1.77*s,-.6,.68);
    }
    const size=dusk?.98:sun?.851:.89;
    herb(name,0,.06,size);
    herb(name,.63*s,.41,size*.71);
    herb(name,-.58*s,-.31,size*.78);
    if(tilt===2)herb(name,1.32*s,.05,size*.52);
    fern(2.27*s,.05,.65);scatter(.89*s,.98,.79);
    wear(0,.1,2.52,1.89,.38);
    find('gather',0,.49,'Gather '+plant.toLowerCase(),[[plant,tilt===2?4:3]]);
  }else if(type==='till'){
    place('Trail coffer',0,-.17,0,.931,'open');
    wear(0,.29,1.22,1.046,.428);
    find('chest',0,.41,'Open lockbox',[['Silver',5]]);
  }else if(type==='grist'){
    place('Trail coffer',0,-.17,11,.964,'open');
    place('Packing crate',-.91,-1.06,22,1.07);
    place('Flour sack',-.97,-.12,-17,.952);
    place('Flour sack',.15,-1.349,26,1.05);
    place('Supply barrel',1.23,-.81,31,.93);
    place('Hedgerow',0,-2.61,4,1.32);
    place('Rope coil',.964,.066,14,.935);
    place('Daisies',-1.67,.43,18,1.06);
    scatter(-.56,1.27,.91);wear(.31,.1,2.51,2.41,.63);
    find('chest',0,.41,'Open the mill store',[['Silver',9],['Sunlace',2]]);
  }else if(type==='copper'){
    // Keep both pieces at the exact same socket even on sloping ground.
    const a=10*s;
    place('Split slate',0,0,a,1);
    place('Copper vein',0,0,a,1,'take');
    if(tilt===0){
      place(bright,-2.31,-.86,-31,1.12);
      place('Mossy boulder',2.37,-.37,48,1.07);
    }else if(tilt===1){
      place('Split slate',2.64,-.77,51,.71);
      slab(-2.18,.19,24,.94);
      place(tree,-3.19,-2.35,21,.817);
    }else{
      place('Lichen tor',-2.09,-1.31,-22,.94);
      place('Split slate',2.37,-.29,81,.94);
      if(green)place('Ore tub',-2.6,1.04,18,.84);
    }
    fern(-1.58,1.14,.72);
    scatter(-.38,1.35);scatter(1.26,1.59,1.16);scatter(.78,2.27,.69);
    wear(0,1.06,3.8,2.57,.96);
    find('mine',.16*s,1.26,'Mine copper',[['Copper ore',2+tilt]]);
  }else if(type==='cache'){
    // The crooked entrance hides the clasp from the main path. A coil
    // of rope or a basket on the open side gives the player a reason to turn.
    if(tilt===2){
      place('Rock shelter',0,-.83,0,1.16);
      place('Trail coffer',0,-.55,-8*s,.96,'open');
      place(tree,-3.41*s,-2.07,73*s,.93);
      place('Nurse log',3.04*s,1.21,39*s,.78);
      fern(1.38*s,1.47,.94);fern(-1.12*s,1.28,.71);
    }else{
      place('Trail coffer',0,-.55,-28*s,1,'open');
      place(tilt===1?'Lichen tor':bright,0,-2.26,165+19*tilt,1.23);
      place(deep?'Hollow snag':tree,-2.61*s,-1.56,32*s,1.08);
      if(tilt===0)place('Nurse log',-3.3*s,.33,67*s,.95);
      else slab(-2.72*s,.74,77*s,.85);
      place(tilt===0?'Lichen tor':'Sun shelf',2.21*s,.79,-72*s,1.03);
      slab(1.44*s,2.27,27*s,.92);
      fern(.66*s,1.37,.84);fern(-1.54*s,-.53,.81);
    }
    fern(1.8*s,3.37,1.05);
    if(tilt===2)place('Rope coil',-1.35*s,2.44,-55*s,1.04);
    else place('Broken basket',-1.94*s,2.43,-34*s,.84);
    scatter(-.97*s,1.68);
    wear(-.63*s,.65,2.04,2.61,.71);
    find('chest',-.29*s,.03,'Open coffer',[['Silver',7+variant%13],[deep?'Mooncaps':green?'Sunlace':'Dyer’s bells',2]]);
  }else{
    // Reserve the floor in front of the cover. No actors are created.
    if(type==='wallow'){
      place('Apple tree',-2.69*s,-2.35,31,1.26);
      if(tilt===0)place('Nurse log',2.87*s,-2.79,-19*s,.85);
      else if(tilt===1)place('Split rail',2.44*s,-2.41,23*s);
      else {
        place('Thrown wheel',2.61*s,-2.15,33*s,.86);
        place('Broken basket',2.06*s,-2.34,25*s,.82);
        fern(2.94*s,-1.47,.72);
      }
      place('Broken basket',-2.83*s,.47,62*s);
      place('Windfalls',-2.07*s,.48,34*s,1.28);
      slab(3.21*s,.31,51,.72);
      wear(-.73,.65,2.34,1.51,1);wear(1.11,-.54,1.86,1.52,.94);
      sign('boar','Examine the soil','Hoofprints cut through the fallen apples.',[[-1.26,.55],[.29,-.48],[1.46,.86]]);
    }else if(type==='web'){
      place('River birch',-2.65,-2.26,21,.91);
      place('Silver birch',2.63,-2.26,161,1.14);
      place(tilt===2?'Torn sheet':'Side web',0,-2.19,0,.787);
      if(tilt!==0)place('Empty cocoon',1.83,-1.81,-34,.59);
      if(tilt===1)place('Hollow snag',-3.86,.18,-76,.73);
      else slab(-2.88,.32,-34);
      fern(-2.16,1.46,.83);fern(2.19,-1.18,.81);
      sign('spider','Examine the silk','A fresh strand stretches between the birches.',[[-1.25,-.89],[.49,-.53],[1.68,.74]]);
    }else if(type==='lookout'){
      place('Pasture oak',2.84,-2.37,61,.913);
      if(tilt===0)place('Log pile',-2.79,-2.14,21,.94);
      else if(tilt===1){
        place('Nurse log',-3.06,-2.42,19,.78);
        place('Rope coil',-2.35,-1.12,-36,.92);
      }else place('Split rail',-2.82,-2.71,-18);
      fern(-3.52,-.72,.87);
      place('Packing crate',2.92,-.27,31);
      place('Supply barrel',2.26,-1.19,26);
      place('Thrown wheel',-2.67,-1.16,25,.75);
      wear(.58,-.34,4.14,2.74,.81);
      sign('bandit','Inspect the tracks','Bootprints lead from cover to the trail.',[[-1.58,.44],[.72,-1.26]]);
    }else if(type==='wolves'){
      if(!tilt)place('Rock shelter',0,-3.09,0,1.08);
      else {
        place('Lichen tor',-2.36*s,-2.67,34,1.04);
        place('Sun shelf',1.11*s,-3.47,10*s,1.25);
      }
      place('Hollow snag',4.31*s,-.33,-26*s,.92);
      fern(2.66*s,1.17,1.07);fern(-2.85*s,-.46,.83);
      wear(0,-.47,2.51,2.12,.82);
      sign('wolf','Read the tracks','Pawprints circle a hollow beneath the ledge.',[[-1.52,1.41],[.04,.028],[1.51,1.24]]);
    }
    scatter(1.17,1.26,.89);
    wear(0,0,4.72,3.65,.51);
  }
}


function westernFields(land,west,layout,country){
  function seed(id){
    let value=0;
    for(const ch of id)value=(value*31+ch.charCodeAt(0))%65521;
    return value;
  }
  const originals=new Map(layout.concat(country.pasture?.coffers??[]).map(p=>[p.id,{...p,variant:p.variant??seed(p.id)}]));
  const sites=new Map(),parts=[],worn=[],batches=new Map(),cleared=new Set();
  const types=new Set([...Object.keys(fieldTypes),...fieldPieces]);
  const spent=new Set(),pouch=new Map();
  const key=(x,z)=>Math.floor(x/16)+4096*Math.floor(z/16);
  const vegetation=new Map(),stations=country.plants.filter(p=>p.station);
  for(const p of country.plants){
    const k=key(p.x,p.z);
    if(!vegetation.has(k))vegetation.set(k,[]);
    vegetation.get(k).push(p);
  }
  function neighbourhood(x,z,r,visit){
    for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)
      for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)visit(i+4096*j);
  }
  function build(data){
    const {id,type,x,z,yaw}=data;
    const zone=land.zone(x,z)?.id;
    const site={id,type,x,z,yaw,label:fieldTypes[type]||type,zone,field:true,items:[],marks:[]};
    // A lockbox can be carried to or from the lookout in the field
    // editor. Its support is inferred, never taken from an imported file.
    const watch=land.brook?.watch;
    if(type==='till'&&watch?.near(x,z,9)){
      const u=watch.u(x,z),v=watch.v(x,z);
      if(u> -5.36&&u<2.82&&v>2.667&&v<3.628)site.height=watch.y+watch.walk;
    }
    const rad=Math.PI/180,angle=yaw*rad,c=Math.cos(angle),s=Math.sin(angle);
    const at=(u,v)=>({x:x+c*u+s*v,z:z+c*v-s*u});
    function place(mesh,u,v,turn=0,k=1,state){
      const p=at(u,v);
      const bury=west.canopies.has(mesh)?.147:mesh==='Hollow snag'?.235:
        ['Sun shelf','Lichen tor','Moss slab','Split slate','Copper vein','Rock shelter','River stones','Mossy boulder'].includes(mesh)?.111:mesh==='Windfalls'?-.044:.014;
      Object.assign(p,{mesh,field:site,yaw:yaw+turn,west:true,size:[k,k,k],state,
        y:(site.height??land.ground(p.x,p.z))-k*bury});
      if(site.height!=null)p.raised=true;
      else if(['Trail coffer','Windfalls','Log pile','Nurse log','Split rail','Thorn fence','Rope coil','Rock chips','Footprints','Side web','Torn sheet'].includes(mesh)){
        const a=p.yaw*rad,fx=land.ground(p.x+.5,p.z)-land.ground(p.x-.5,p.z);
        const fz=land.ground(p.x,p.z+.5)-land.ground(p.x,p.z-.5);
        p.pitch=-Math.atan(fx*Math.sin(a)+fz*Math.cos(a))/rad;
        p.roll=Math.atan(fx*Math.cos(a)-fz*Math.sin(a))/rad;
      }
      if(!p.raised&&mesh==='Trail coffer'&&Math.hypot(p.pitch,p.roll)>5){
        // A flat stone makes a level bed for the box on a steep hillside.
        p.pitch*=.32;p.roll*=.32;
        site.items.push({...p,mesh:'Paving',state:undefined,size:[1.62,2.36,1.68]});
        p.y+=.105;
      }
      site.items.push(p);
    }
    function wear(u,v,w,d,strength){
      if(site.height==null)site.marks.push({...at(u,v),yaw,w,d,strength,c,s});
    }
    function find(kind,u,v,prompt,rewards){
      site.node={...at(u,v),kind,prompt,rewards};
    }
    function sign(species,prompt,hint,slots){
      site.node={...at(0,.63),kind:'tracks',prompt,hint,species};
      site.spawns=slots.map(([u,v])=>{
        const pt=at(u,v);
        return {...pt,y:land.ground(pt.x,pt.z),yaw:yaw-Math.atan2(u,5-v)/rad,radius:.72};
      });
    }
    const variant=data.variant??originals.get(id)?.variant??seed(id);
    site.variant=variant;
    fieldPattern(type,zone,variant,{wet:land.bank[land.index(x,z)]<88,place,wear,find,sign});
    // Enter beside the screen of stone, with the latch on the open side.
    site.side=type==='cache'&&variant%3!==2?(variant%2?1:-1):0;
    if(type==='till'){
      const source=originals.get(id);
      if(source?.label){
        site.label=source.label;
        site.node.prompt='Open '+source.label;
        site.node.rewards=source.rewards;
      }
      site.approach=at(0,3.14);site.radius=1.27;
      return site;
    }
    site.approach=at(-.86*site.side,site.node?4.8:3.2);
    site.radius=site.spawns?6.6:site.node?5.85:west.canopies.has(type)?2.44:2.08;
    // The short run of worn turf ends at the clearing, without painting
    // permanent roads across a meadow when the group is moved.
    if(site.node){
      const w=type==='cache'?.81:1.04;
      wear(-.92*site.side,2.4,w,2.7,.56);
      wear(-.86*site.side,4.43,w*.8,1.77,.31);
    }
    return site;
  }
  function gatherParts(){
    parts.length=0;
    for(const site of sites.values()){
      for(const p of site.items){
        if(p.state==='take'&&spent.has(site.id))continue;
        if(p.state==='open')p.mesh=spent.has(site.id)?'Empty coffer':'Trail coffer';
        parts.push(p);
      }
    }
  }
  function refresh(){
    for(const p of cleared)delete p.covered;
    cleared.clear();worn.length=0;batches.clear();
    for(const site of sites.values()){
      const {x,z,radius}=site;
      worn.push(...site.marks);
      const source=originals.get(site.id);
      // Protect one oblique view of the resource from the approach. Let
      // caches stay screened. This reservation goes away with a moved site.
      if(source&&x===source.x&&z===source.z&&site.node?.kind!=='chest'){
        const a=source.sight,dx=x-a.x,dz=z-a.z;
        const len=Math.hypot(dx,dz),steps=Math.ceil(len/2);
        for(let i=1;i<steps;i++){
          const u=a.x+dx*i/steps,v=a.z+dz*i/steps;
          neighbourhood(u,v,6,k=>{
            for(const p of vegetation.get(k)||[]){
              if(p.station||p.covered)continue;
              const reach=p.mesh==='Cut bank'?5.4:west.canopies.has(p.mesh)?2.7:1.75;
              if((u-p.x)**2+(v-p.z)**2<=reach**2){p.covered=true;cleared.add(p);}
            }
          });
        }
      }
      neighbourhood(x,z,radius+5,k=>{
        if(!batches.has(k))batches.set(k,[]);
        batches.get(k).push(site);
        for(const p of vegetation.get(k)||[]){
          if(p.station)continue;
          const buffer=p.mesh==='Cut bank'?p.size[0]*4.3:Math.min(2,p.size[0]);
          if((x-p.x)**2+(z-p.z)**2<(radius+buffer)**2){
            p.covered=true;cleared.add(p);
          }
        }
      });
    }
    gatherParts();
  }
  // Also used by the grass and surface scatter. Keep the centre readable
  // with a ragged perimeter of taller grass, even after moving a group.
  function cover(x,z){
    let best=0;
    for(const site of batches.get(key(x,z))||[]){
      if(!site.node)continue;
      const gap=(x-site.x)**2+(z-site.z)**2;
      if(gap>55)continue;
      best=Math.max(best,.86-gap*.047);
      for(const m of site.marks){
        const dx=x-m.x,dz=z-m.z;
        const u=(m.c*dx-m.s*dz)/m.w,v=(m.s*dx+m.c*dz)/m.d;
        best=Math.max(best,(1-u*u-v*v)*1.62*m.strength);
      }
    }
    return Math.min(1,best);
  }
  function nearest(x,z,extra=0){
    return batches.get(key(x,z))?.find(s=>s.node&&Math.hypot(s.node.x-x,s.node.z-z)<Math.max(2.52,s.radius)+extra);
  }
  function offer(x,z,blocked,feet){
    const site=nearest(x,z);
    if(!site||spent.has(site.id))return;
    if(site.height!=null&&(feet==null||Math.abs(feet-site.height)>.78))return;
    const {node}=site,dist=Math.hypot(x-node.x,z-node.z);
    if(dist>(node.kind==='tracks'?3.16:2.51))return;
    // Don't offer a chest from behind the rocks that hide it.
    for(let d=.12;d<dist-.44;d+=.12){
      if(blocked(x+(node.x-x)*d/dist,z+(node.z-z)*d/dist,undefined,site.height))return;
    }
    return site;
  }
  function take(site){
    if(spent.has(site.id)||sites.get(site.id)!==site||!site.node)return;
    const {hint,rewards}=site.node;
    spent.add(site.id);
    if(hint)return hint;
    for(const [item,count] of rewards)pouch.set(item,(pouch.get(item)||0)+count);
    gatherParts();
    return rewards.map(([name,n])=>name+' × '+n).join('   ·   ');
  }

  // Save just the master transform, with a durable ID independent of the
  // array indices used by the existing house and prop editor.
  function record(id){
    const p=sites.get(id);
    return p?{field:id,type:p.type,x:p.x,z:p.z,yaw:p.yaw,variant:p.variant}:{field:id,removed:true};
  }
  function known(id){
    return typeof id==='string'&&(originals.has(id)||/^custom-[a-z0-9-]{1,60}$/.test(id));
  }
  function dry(x,z){
    return west.inWest(x,z)&&land.ground(x,z)>land.sea(x,z)&&land.deck(x,z)==null;
  }
  function preview(v,others=sites){
    const {field:id,type,x,z,yaw,variant}=v||{};
    const initial=originals.get(id);
    if(!known(id)||!types.has(type)||(initial&&initial.type!==type)||
       ![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>36000||
       (variant!==undefined&&(!Number.isInteger(variant)||variant<0||variant>=65521)))
      return {issue:'Unknown placement'};
    if(Math.max(Math.abs(x),Math.abs(z))>6400||!dry(x,z))
      return {issue:'Choose dry ground in the three western regions'};
    const site=build({id,type,x,z,yaw,variant});
    const group=!!site.node,height=site.height??land.ground(x,z);
    if(site.height!=null){
      // Check the whole route to the latch. A projection of the arches,
      // fields and plants on the ground below would reject every upper site.
      const watch=land.brook.watch;
      const a=site.approach;
      for(let i=0;i<=26;i++){
        const u=x+(a.x-x)*i/26,v=z+(a.z-z)*i/26;
        if(land.deck(u,v,height)!==height||land.brook.highSide(u,v,undefined,height)||
          Math.abs(watch.v(u,v)-3.163)>.838)
          return {site,issue:'Keep the lockbox and its approach on the lookout'};
      }
      for(const p of others.values())if(id!==p.id&&p.height===height&&Math.hypot(p.x-x,p.z-z)<2.78)
        return {site,issue:'Too close to '+p.label};
      return {site};
    }
    if(country.verge(x,z)<(group?4.4:west.canopies.has(type)?.92:site.radius))
      return {site,issue:'Leave the path clear'};
    if(group&&country.clearing(x,z)<23)return {site,issue:'Leave space around the settlement'};
    for(const p of site.items){
      if(!dry(p.x,p.z)||Math.abs(p.y-height)>1.26)
        return {site,issue:'Choose a gentler, dry slope'};
      if(country.verge(p.x,p.z)<1.24*p.size[0]&&!west.canopies.has(p.mesh))
        return {site,issue:'Leave the path clear'};
    }
    const a=site.approach;
    if(group&&(!dry(a.x,a.z)||Math.abs(land.ground(a.x,a.z)-height)>1.31))
      return {site,issue:'The approach needs firmer ground'};
    for(const p of others.values()){
      if(id===p.id)continue;
      const clearance=group||p.node?site.radius+p.radius:2.1;
      if((p.x-x)**2+(p.z-z)**2<clearance**2)return {site,issue:'Too close to '+p.label};
    }
    for(const p of stations)if((p.x-x)**2+(p.z-z)**2<(site.radius+1.5)**2)
      return {site,issue:'Leave the roadside stop clear'};
    for(const p of west.placed){
      if((p.x-x)**2+(p.z-z)**2<(site.radius+1.25)**2)
        return {site,issue:'Too close to '+p.mesh};
    }
    return {site};
  }
  function apply(v){
    if(!known(v?.field))return false;
    if(v.removed===true){sites.delete(v.field);return true;}
    const {site,issue}=preview(v);
    if(issue)return false;
    sites.set(site.id,site);
    return true;
  }
  // Rebuild an export against the original survey in one transaction. Two
  // groups may have exchanged places. Validate only their final positions.
  function restore(records){
    const ids=new Set();
    for(const v of records){
      if(!known(v?.field)||ids.has(v.field))return false;
      ids.add(v.field);
    }
    const next=new Map();
    for(const p of originals.values())if(!ids.has(p.id))next.set(p.id,build(p));
    for(const v of records){
      if(v.removed===true)continue;
      const {site,issue}=preview(v,next);
      if(issue)return false;
      next.set(site.id,site);
    }
    sites.clear();
    for(const [id,p] of next)sites.set(id,p);
    refresh();
    return true;
  }
  function changes(){
    const out=[];
    for(const [id,p] of sites){
      const o=originals.get(id);
      if(!o||o.x!==p.x||o.z!==p.z||o.yaw!==p.yaw||o.variant!==p.variant)out.push(record(id));
    }
    for(const id of originals.keys())if(!sites.has(id))out.push(record(id));
    return out;
  }
  function sockets(){
    return Array.from(sites.values()).filter(s=>s.node).map(site=>{
      const {id,type,zone,node,yaw,spawns}=site;
      return {id,type,zone,...node,y:site.height??land.ground(node.x,node.z),yaw,spawns,approach:site.approach};
    });
  }
  for(const p of originals.values())sites.set(p.id,build(p));
  refresh();
  return {sites,parts,worn,cover,nearest,offer,take,spent,pouch,apply,record,refresh,changes,preview,restore,
    sockets,originals,types:fieldTypes,pieces:fieldPieces};
}
if(typeof module!=='undefined')module.exports=westernFields;
