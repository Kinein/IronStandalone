// Bake the approved world survey into the campaign. Do this at build time so
// that characters, map workers and simulations all read the same centimetres.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const places=require('../places.js'),landscape=require('../land.js');
const makeWest=require('../west/terrain.js'),makeRoute=require('../west/path.js');
const root=path.resolve(__dirname,'../../..');
function readWorld(html=fs.readFileSync(path.join(root,'world.html'),'utf8')){
  function unpack(b64){return zlib.gunzipSync(Buffer.from(b64,'base64'));}
  const {map,kit}=JSON.parse(unpack(html.match(/JSON\.parse\(await decode\("([A-Za-z0-9+/=]+)"\)\)/)[1]));
  const payload=html.split('/*western@1*/"')[1].split('"')[0],buf=unpack(payload);
  const meta=JSON.parse(buf.toString('utf8',4,4+buf.readUInt32LE(0)));
  const {anchors,pieces,trails}=places(map),land=landscape(map,anchors,trails);
  const west=makeWest(map,land,anchors,pieces,meta),route=makeRoute(map,west);
  return {map,anchors,pieces,trails,land,west,meta,payload,route,kit};
}
// Signed variable length differences, with a run for repeated slopes. The
// alphabet is safe in HTML, JSON, Blob workers and the standalone simulator.
function encode(values,step=1){
  const bytes=[],alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function put(n){
    while(n>=32){bytes.push(alphabet[(n&31)+32]);n>>>=5;}
    bytes.push(alphabet[n]);
  }
  let prev=0,delta=0,run=0;
  function flush(){
    if(!run)return;
    const d=delta<0?-delta*2-1:delta*2;
    put(d+1);
    if(run>1){put(0);put(run-1);}
  }
  for(const sample of values){
    const value=Math.round(sample*step),change=value-prev;
    if(change!==delta){flush();run=0;delta=change;}
    prev=value;run++;
  }
  flush();return bytes.join('');
}
function readPlan(html){
  const body=html.slice(html.indexOf('  const caveQuests='),html.indexOf('  const voiceQuests='));
  const all=html.slice(html.indexOf('  const voiceQuests='),html.indexOf('  const stops={',html.indexOf('  const voiceQuests=')));
  const errands=html.slice(html.indexOf('  const mayor=',html.indexOf('  const voiceQuests=')),html.indexOf('];',html.indexOf('  const townErrands='))+2);
  const fights=html.slice(html.indexOf('  const townSites='),html.indexOf('\n  };',html.indexOf('  const rescueScenes='))+5);
  const quests=Function(body+all+errands+fights+
    ';return {main:voiceQuests,errands:townErrands,townTasks,townPoints,below:belowScenes,rescue:rescueScenes}')();
  if(quests.main.at(-1)?.site!=='oak'||quests.errands.length!==7)throw Error('Western story data changed');
  return quests;
}
function makeSurvey(prior,pack){
  const {map,land,anchors,route}=pack,{zones,sites,bridges}=map,byId=id=>zones.find(z=>z.id===id);
  const roads=map.roads.map(r=>({...r,width:r.width??(r.minor?4.3:6.9)}));
  const foot=route.tracks.map(r=>({...r,width:r.width??(r.branch?1.76:2.36)}));
  // Bind the old crossing to the Lodge-to-Oakheart line. The crossing
  // itself already has a hand-built path, two fords and a ridge stair.
  const final=foot.find(t=>t.points[0][0]===-3586);
  final.points=final.points.filter(([x])=>x>-3765);
  final.points.push([-3771,-3824],[-3819,-3810],[-3831,-3815],[-3841,-3819],[-3851,-3819],[-3857,-3818],[-3863,-3826],[-3863,-3838],[-3860,-3850]);
  final.name='Root arch approach';
  foot.push({name:'Cedar Spring trail',minor:true,foot:true,width:2.36,points:[
    [-3865,-3956],[-3873,-3963],[-3884,-3967],[-3902,-3965],[-3931,-3952],
    [-3974,-3955],[-4032,-3943],[-4108,-3932],[-4143,-3942],[-4157,-3957]]});
  // Keep the new village on the original planner streets. The last fork
  // crosses Orchard Gate to the mill bridge. The old hill path is in Gullcrag.
  foot.push({name:'Mill lane',foot:true,width:3.4,points:[[-4929,-3471],[-4927,-3464],[-4921,-3464],[-4916,-3465],[-4911,-3464],[-4908,-3460],[-4904,-3459]]},
    {name:'Wing Hill approach',foot:true,width:4,points:[[-5210,-4970],[-5221,-4921],[-5230,-4870],[-5297,-4867],[-5360,-4858],[-5446,-4862],[-5502,-4854],[-5518,-4857]]},
    {name:'Understone path',foot:true,width:3,grade:[null,null,180.65,184,177,168.2,169.87,null],points:[[-980,-3200],[-959,-3219],[-935,-3240],[-911,-3225],[-896,-3207],[-872,-3201],[-840,-3200],[-840,-3259]]},
    {name:'Snowline trail',foot:true,width:2.6,points:[[2326,-1615],[2305,-1610],[2285,-1629],[2259,-1629],[2225,-1656],[2204,-1653],[2182,-1624]]});
  for(const path of foot)if(['Root arch approach','Cedar Spring trail','Mill lane','Wing Hill approach','Understone path','Snowline trail'].includes(path.name))path.link=true;
  const rivers=map.rivers.map(r=>({...r,levels:r.points.map(([x,z])=>+land.sea(x,z).toFixed(3))}));
  const chart={n:map.n,step:map.step,half:map.half,cells:encode(Buffer.from(map.cells,'base64')),
    height:encode(land.height,100),water:encode(land.water,100),
    coast:encode(Uint16Array.from(land.coast,c=>Math.round(c))),
    bank:encode(Uint8Array.from(land.bank,c=>Math.max(0,Math.min(100,Math.round(c))))),
    anchors:anchors.map(({id,name,x,z,r})=>({id,name,x,z,r})),sites,bridges,paths:foot};
  const arrivals=pack.pieces.filter(p=>p.group==='stonegrave'||p.group==='saltwind');
  chart.arrivals={items:arrivals,kit:Object.fromEntries(arrivals.map(p=>[p.mesh,pack.kit[p.mesh]]))};
  const landmarks=[],points=[],features=[],pins={};
  const dist=(x,z,a,b)=>Math.hypot(x-a,z-b);
  function pin(id,x,z,base,box,fade){
    const orig=prior.vistas.find(v=>v.id===id||(id==='wings'&&v.id==='mill'));
    // Keep the 2 m sampling lattice unchanged for existing steps and decks.
    x=orig.x+2*Math.round((x-orig.x)/2);z=orig.z+2*Math.round((z-orig.z)/2);
    const y=base??Math.round(land.ground(x,z)-orig.base)+orig.base;
    pins[id]={...orig,id,x,z,base:y,dx:x-orig.x,dz:z-orig.z,dy:y-orig.base,box,fade,seedX:orig.x,seedZ:orig.z};
  }
  pin('mill',-4844,-3468,land.ground(...sites.town.at),[-72,-110,53,35],32);
  pin('gate',-2505,-3007,11.72,[-523,-416,397,181],267);
  pin('oven',-2535,-3060,11.68);
  pin('brook',-3860,-3850,null,[-47,-136,48,38],53);
  pin('forge',-840,-3260,null,[-69,-86,72,66],74);
  pin('fen',-4470,-855,0,[-72,-93,72,72],90);
  pin('downs',820,-2940,null,[-72,-93,72,72],85);
  pin('tide',-225,5825,0,[-31,-29,32,31],46);
  pin('crag',-3550,-5420,454,[-74,-119,57,51],145);
  pin('camp',2182,-1624,488,[-100,-66,115,168],152);
  pin('wings',-5520,-4840,Math.round(land.ground(-5520,-4840)),[-104,-394,173,-8],135);
  Object.assign(pins.wings,{name:'Wing Hill',r:15,water:null,replace:false});
  const vistas=prior.vistas.map(v=>pins[v.id]);
  chart.wings=pins.wings;
  const within=(p,x,z,a=0)=>p.box&&x>=p.x+p.box[0]-a&&x<=p.x+p.box[2]+a&&z>=p.z+p.box[1]-a&&z<=p.z+p.box[3]+a;
  function reserve(x,z,r=38){points.push({x,z,r});}
  const reserved=(x,z,r)=>points.some(p=>(x-p.x)**2+(z-p.z)**2<(p.r+r)**2);
  for(const p of Object.values(sites))reserve(...p.at,26);
  for(const p of bridges)reserve(p.x,p.y,25);
  for(const a of anchors)if(!byId(a.id)?.town)reserve(a.x,a.z,a.r+5);
  for(const v of Object.values(pins))reserve(v.x,v.z,v.r+20);
  const siteOf=id=>{
    const z=byId(id);return z.town?[z.town.x,z.town.y]:z.center;
  };
  // Keep the old frost and burial encounters out of the prison start.
  const region=(zone,name)=>{
    if(zone==='stonegrave')return 'frostpeak';
    if(zone==='frostpeak'&&!['Snowline Camp','Hearthpine','Cliff Watch','White Seam'].includes(name))return 'stonegrave';
    return zone;
  };
  const oldSite=id=>prior.zones.find(q=>q.id===id).site;
  const target={
    greenhollow:[-5240,-3190],whisperwood:[-3890,-3610],silk:[-3600,-2010],
    bellhaven:[-2320,-3140],mirefen:[-4680,-760],vesper:[2579,-3687],
    saltwind:[-180,5430],rift:[-870,-3270],giantsteps:[-3800,-5080],
    stonegrave:[2450,-2040],frostpeak:oldSite('frostpeak'),wreckers:[-5130,-4760]
  };
  function local(id,x,z){
    const [u,v]=oldSite(id),[a,b]=target[id]||siteOf(id);
    return [Math.round(a+x-u),Math.round(b+z-v)];
  }
  const exact={
    'Brackenford':sites.town.at,'Greenward':sites.lodge.at,'Oakheart':sites.oak.at,
    'Hollowbrook Camp':[-5450,-3450],'Hollowbrook Pens':[-5490,-3445],
    "Watcher's Ring":[-5160,-3780],'Tillman Farm':[-5150,-3310],'Tillman Mill':[-5020,-3190],
    "Widow's Cottage":[-5740,-3010],'Old Bell Cairn':[-5550,-3880],'Boarback Den':[-5100,-2960],
    'Hollow Rest':[-5280,-3490],'Southgate Watch':[-5130,-3550],
    'Bell Court':siteOf('bellhaven'),'Bakers’ Row':[pins.oven.x,pins.oven.z],
    'Snowline Camp':[pins.camp.x+28,pins.camp.z-56],'White Seam':[2296,-2190],'Hearthpine':siteOf('frostpeak'),
    'Castaway Camp':[-331,5055],'Wreck of the Swift':[-352,5025],
    'Castaway Pier':[-183,5815],'Sunken Abbey':[-4290,-820],
    'Silkwood':sites.dyers.at,'Understone':siteOf('rift'),'Temple of the Last Sun':siteOf('vesper'),
    'Dunewatch':siteOf('longstrand')
  };
  for(const z of zones)if(z.town&&!exact[z.town.name])exact[z.town.name]=siteOf(z.id);
  const samples=new Map();
  function candidates(id){
    if(samples.has(id))return samples.get(id);
    const a=[];
    for(let x=-6220;x<=6220;x+=20)for(let z=-6220;z<=6220;z+=20)if(land.zone(x,z)?.id===id)a.push([x,z]);
    samples.set(id,a);return a;
  }
  function fit(id,u,v,r,options={}){
    const {edge=false,slope=.6,road=false,coast=25,lake=false}=options;
    const eligible=(x,z,ease)=>{
      const k=land.index(x,z);
      if(land.zone(x,z)?.id!==id||land.coast[k]<(ease?8:coast)||land.height[k]<land.water[k]+(ease?.1:.46))return false;
      if(land.bank[k]<(ease?0:r+8)||!road&&land.road[k]<(ease?6:Math.max(14,r*.66)))return false;
      if(reserved(x,z,r*(ease?.44:1)))return false;
      if(Object.values(pins).some(p=>within(p,x,z,ease?-4:7)&&p.id!=='gate'))return false;
      if(lake&&waysDistance(x,z)<(ease?28:r+21))return false;
      if(edge&&!ease&&land.coast[k]>72&&land.bank[k]>55)return false;
      const h=land.ground(x,z),d=Math.max(6,r);
      if(!ease)for(const [a,b] of [[d,0],[-d,0],[0,d],[0,-d]]){
        if(Math.abs(h-land.ground(x+a,z+b))>d*slope||land.zone(x+a,z+b)?.id!==id)return false;
      }
      return true;
    };
    if(eligible(u,v,false))return [u,v];
    for(const ease of [false,true]){
      let cost=Infinity,best;
      for(const [x,z] of candidates(id)){
        const d=(x-u)**2+(z-v)**2;
        if(d<cost&&eligible(x,z,ease)){cost=d;best=[x,z];}
      }
      if(best)return best;
    }
    throw Error('Survey exhausted '+[id,u,v,r]);
  }
  const sitesByName={};
  function insert(item,x,z){
    const s={...item,x,z};
    if(land.zone(x,z)?.id!==s.zone)throw Error('Bad anchor '+[s.name,x,z,s.zone,land.zone(x,z)?.id]);
    landmarks.push(s);sitesByName[s.name]=s;reserve(x,z,(s.flatten||12)+13);
  }
  // Existing mailbox indices remain stable. Story locations append to this list.
  for(const entry of prior.landmarks){
    const {name}=entry,zone=region(entry.zone,name),item={...entry,zone};
    if(['Brackenford','Greenward','Oakheart','Silkwood','Wreck of the Swift'].includes(name))item.authored=true;
    if(name==='Dunewatch'){item.name='Longstrand City';item.type='town';item.flatten=61;}
    const raw=exact[name]||local(entry.zone,entry.x,entry.z);
    const wanted=land.zone(...raw)?.id===zone;
    const keep=wanted&&(!!exact[name]||zone==='bellhaven'||zone==='hrimstead'||zone==='millbrook');
    const [x,z]=keep?raw:fit(zone,...raw,Math.max(9,item.flatten*.85),{edge:['dock','wreck'].includes(item.type)});
    if(item.authored)item.flatten=0;
    if(name==='Southgate Watch'||name==='Hollow Rest')item.authored=true;
    // Keep the two existing map and mailbox identities, the encounter
    // exclusion radii, and the same foundations as in the landscape preview.
    if(name==='Hollowbrook Pens'||name==='Hollowbrook Camp'){
      item.authored=true;
      item.resources=name==='Hollowbrook Pens'?{3:[45,9]}:{4:[-84,-22]};
    }
    insert(item,x,z);
  }
  insert({type:'camp',name:'Wagon camp',zone:'greenhollow',post:[-3,9],flatten:0,authored:true},...sites.wagon.at);
  insert({type:'keep',name:'Winterlock Gaol',zone:'stonegrave',flatten:0,authored:true},5100,-4840);
  for(const [id,p] of Object.entries(sites)){
    if(['wagon','town','lodge','oak','dyers'].includes(id))continue;
    const zone=land.zone(...p.at).id;
    insert({zone,type:['spring','dry','spiders','den'].includes(id)?'cave':'camp',name:p.name,authored:true,story:true,flatten:0},...p.at);
  }
  // Give the full-scale monuments their own atlas entries. Geometry is
  // already supplied by the hand-built walks at these exact positions.
  const sceneryPin=(name,type,x,z)=>insert({type,name,zone:land.zone(x,z).id,authored:true,flatten:0},x,z);
  const gate=pins.gate;
  sceneryPin('Crown Viaduct','bridge',Math.round(gate.dx-601-80*Math.cos(.806)),Math.round(gate.dz+3520+80*Math.sin(.806)));
  sceneryPin('Wing Hill','monolith',pins.wings.x+64,pins.wings.z-286);
  sceneryPin('Cedar Post','post',pins.brook.x+4.611,pins.brook.z-73.17);
  const westBridge=bridges.find(b=>b.road==='West road');
  sceneryPin('West road bridge','bridge',westBridge.x,westBridge.y);
  const wagon=pack.west.spawn('wagon');
  const starts={
    farm:{zone:'greenhollow',camp:'Wagon camp',x:wagon.x,z:wagon.z,yaw:Math.PI+wagon.yaw,pitch:wagon.pitch,
      name:'Expedition scout',story:'Your expedition came to investigate Brackenford’s shared dream. Bandits stripped the wagon. The captain and provisioner need you.'},
    snow:{zone:'stonegrave',camp:'Winterlock Gaol',x:5100,z:-4816,yaw:Math.PI,
      name:'Prison escapee',story:'Winterlock’s gate is broken. You escaped with the other prisoners. The road off the plateau leads to Pinehollow.'},
    beach:{zone:'saltwind',camp:'Castaway Camp',x:-336,z:5043,yaw:-2.385,
      name:'Shipwreck survivor',story:'The Swift broke apart off Saltwind. Search the shore, then set out for the Pearl Keys.'}
  };
  const fixes={stonegrave:[1,10],frostpeak:[30,40],silk:[6,14],whisperwood:[12,20]};
  const regions=zones.map(z=>{
    const base=prior.zones.find(r=>r.id===z.id);
    const s=siteOf(z.id),graveyard=fit(z.id,s[0]+53,s[1]+69,9,{slope:.25,road:true});
    reserve(...graveyard,12);
    const region={...base,site:s,center:z.center,name:z.name,levels:fixes[z.id]||base.levels,graveyard};
    if(z.id==='stonegrave'||z.id==='frostpeak'){
      const snow=prior.zones.find(q=>q.id==='frostpeak');
      Object.assign(region,{...Object.fromEntries(['atmo','grass','props','palette','terrain'].map(k=>[k,snow[k]])),biome:z.id==='stonegrave'?'Prison plateau':'Alpine heights'});
    }
    if(z.id==='giantsteps')region.palette={...region.palette,snowLine:504};
    return region;
  });
  const grouped=[];
  for(const p of prior.spawnGroups){
    const zone=region(p.zone),[min,max]=regions.find(z=>z.id===zone).levels;
    const bound=n=>Math.min(max,Math.max(min,n));
    const special={den_keeper:'Boarback Den',grave_reader:'Hollow Rest',ash_warden:'Old Bell Cairn'}[p.pool[0]];
    const a=sitesByName[special],o=prior.landmarks.find(s=>s.name===special);
    // The wreck moved to the north shore. Keep the two easy crab packs
    // on that shore and the bandits inland, away from the first recruits.
    const wanted=p.zone==='saltwind'?[p.x-190,10970-p.z]:local(p.zone,p.x,p.z);
    const [x,z]=a?[a.x+p.x-o.x,a.z+p.z-o.z]:fit(zone,...wanted,Math.max(9,p.r*.73),{slope:.42});
    const levels=p.lv.map(v=>bound(v+(zone==='whisperwood'?-26:zone==='silk'?-6:0)));
    grouped.push({...p,zone,x,z,lv:levels,keyBase:p.x+','+p.z});
    reserve(x,z,p.r*.55+5);
  }
  const white=sitesByName['White Seam'];
  grouped.push({zone:'frostpeak',pool:['kobold'],x:white.x+18,z:white.z+18,n:6,r:13,lv:[30,31]});
  // A planner road cell records only distances within 32 m. Protect the
  // entire banks of larger lakes, including unmapped quest approach paths.
  function waysDistance(x,z){
    let best=Infinity;
    for(const r of [...roads,...foot])for(let i=1;i<r.points.length;i++){
      const [a,b]=r.points[i-1],[u,v]=r.points[i];
      if(Math.abs(x-a)>180||Math.abs(z-b)>180)continue;
      const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t));
    }
    return best;
  }
  const lakeZones=['greenhollow','millbrook','longstrand','cairnmoor','amberleaf','amberleaf','stonegrave','sulphur','sulphur','mirefen','mirefen','blackwater','brightwater'];
  for(const f of prior.features.filter(f=>f.type==='lake')){
    const id=lakeZones.shift(),r=Math.min(f.r,92);
    // Brightwater's large lake still fits on the empty eastern floodplain.
    if(id==='brightwater'&&land.zone(2104,2772)?.id===id&&waysDistance(2104,2772)>285){
      features.push({...f,x:2104,z:2772,level:land.ground(2104,2772)-1.4});
      reserve(2104,2772,f.r+17);
      continue;
    }
    const [x,z]=fit(id,...siteOf(id),r*1.14,{slope:.24,coast:r,lake:true});
    const distance=waysDistance(x,z);
    const radius=Math.max(12,Math.min(r,distance*.68,...points.map(a=>dist(a.x,a.z,x,z)*.62)));
    features.push({...f,x,z,r:radius,level:Math.max(.7,land.ground(x,z)-1.4)});
    reserve(x,z,radius+17);
  }
  features.push({...prior.features.find(f=>f.name==='Wing Hill'),x:pins.wings.x+64,z:pins.wings.z-286});
  for(const f of prior.features.filter(f=>f.type==='peak'||f.type==='volcano')){
    const shrine=prior.landmarks.find(p=>p.x===f.x&&p.z===f.z);
    const anchor=f.type==='volcano'?{x:570,z:-1290}:sitesByName[shrine.name];
    features.push({...f,x:anchor.x,z:anchor.z});
  }
  // Scatter with the original species and density. The three western
  // forests have their own planted silhouettes and navigation masks.
  const woods={
    'Oakfold Wood':'wings','East Brow Wood':'wings','Splinter Vale':'rimewatch','The Snags':'rimewatch',
    'The Gilded Wood':'amberleaf','Frogmire Rushes':'amberleaf','Blackpine':'pinehollow',
    'The Pale Channels':'mirefen','Orchid Roof':'canopy','Night Roof':'nightwood',
    'Whitebark Shore':'brightwater','Physic Garden':'gate','Sailmakers’ Palms':'tide'
  };
  for(const f of prior.features.filter(f=>f.type==='grove'&&woods[f.name])){
    const id=woods[f.name],frame=pins[id];
    let [x,z]=frame?[f.x+frame.dx,f.z+frame.dz]:local(id,f.x,f.z);
    if(!frame&&land.zone(x,z)?.id!==id)[x,z]=byId(id).center;
    if(f.name==='Whitebark Shore'){x=1840;z=2975;}
    features.push({...f,x,z});
  }
  // A region's centroid can land inside its enclave. Make space for
  // both lines of each title and a finger-sized gap on the small atlas.
  const labels={
    meadows:[-2110,-2350],cairnmoor:[2320,-4250],vesper:[2570,-3540],
    rimewatch:[1510,-5120],hrimstead:[3990,-3730],pinehollow:[4730,-3000],
    brine:[2820,925],goldenreach:[920,-3060],russet:[3460,-5110],
    stonegrave:[4970,-4630],chalk:[-2350,-1204],nightwood:[-917,-1435],
    redrock:[3435,-357],sulphur:[1992,-567],rift:[-555,-3082],
    greymist:[24,-4780],canopy:[-1170,1300],keys:[-354,3320]
  };
  for(const z of zones){
    labels[z.id]??=land.zone(...z.center)?.id===z.id?z.center:siteOf(z.id);
    if(land.zone(...labels[z.id])?.id!==z.id)throw Error('Move the atlas label for '+z.name);
  }
  return {vistas,zones:regions,roads,rivers,features,spawnGroups:grouped,landmarks,starts,start:starts.farm,chart,labels};
}
module.exports={readWorld,readPlan,makeSurvey,encode};
