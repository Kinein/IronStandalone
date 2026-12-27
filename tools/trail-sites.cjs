// Run with node tools/trail-sites.cjs after changing Aldmere's geography.
// Bake positions so loading a save (or a simulation worker) never has to
// survey the whole island. Use exactly the terrain shipped in the one-file game.
const fs=require("node:fs"),path=require("node:path");
const file=path.resolve(process.argv.find(arg=>arg.endsWith(".html"))??path.join(__dirname,"../index.html"));
const html=fs.readFileSync(file,"utf8");
const {Qe,gen,fn,Ns,Xn,at}=Function(html.slice(html.indexOf("var mt=(s,e,t,i,n,a,r={}"),html.indexOf("const worldLimit"))+
  "\nreturn {Qe,gen:new Oo(),fn,Ns,Xn,at}")();
const speed=Number(html.match(/footRunSpeed=([\d.]+)/)[1]);
const rng=fn(Qe.seed),spacing=speed*24,maxLeg=speed*29;
const additions=[],sites=[...Qe.landmarks],cells=new Map();
const key=(x,z)=>Math.floor(x/at)*100+Math.floor(z/at);
function index(p){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const k=key(p.x,p.z)+100*i+j;
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(p);
  }
}
for(const p of sites)index(p);
// A landmark can be larger than its map dot. Protect the actual yards,
// switchbacks, bridges and cliff stairs, including the former Wing Hill.
const walks=[...Qe.vistas,Qe.chart.wings].filter(v=>v.box);
const occupied=(x,z,margin)=>walks.some(({x:a,z:b,box:[l,t,r,d]})=>
  x>a+l-margin&&z>b+t-margin&&x<a+r+margin&&z<b+d+margin);
function nearest(x,z){
  let d=Infinity;
  for(const p of cells.get(key(x,z))??[]){
    d=Math.min(d,(x-p.x)**2+(z-p.z)**2);
  }
  return Math.sqrt(d);
}
const reserved=[
  ...Qe.zones.map(({graveyard:[x,z]})=>({x,z,r:15})),
  ...Qe.spawnGroups.map(p=>({...p,r:p.r+8}))
];
function plot(x,z,clearance,road=false,narrow=false){
  x=Math.round(x);z=Math.round(z);
  if(occupied(x,z,9))return;
  const local=cells.get(key(x,z))??[];
  if(local.some(p=>(p.x-x)**2+(p.z-z)**2<Math.max(clearance,(p.flatten??0)+25)**2))return;
  if(gen.coastDistance(x,z)<12||reserved.some(p=>(p.x-x)**2+(p.z-z)**2<p.r*p.r))return;
  if(gen.lakes.some(p=>(p.x-x)**2+(p.z-z)**2<(p.r+(road?8:85))**2))return;
  const cell=gen.cellAt(x,z);
  if(cell?.rs.some(p=>Xn(x,z,p)<(narrow?7:11))||cell?.br.some(p=>Xn(x,z,p)<p.half+7))return;
  const y=gen.height(x,z);
  if(gen.roadFactor(x,z)>0||gen.slope>(narrow?1.15:.32)||y<gen.waterAt(x,z,true)+.28)return;
  let relief=0;
  if(!narrow)for(const [dx,dz] of [[-3,0],[3,0],[0,3],[0,-3]]){
    const h=gen.height(x+dx,z+dz);
    if(h<gen.waterAt(x+dx,z+dz,true)+.15)return;
    relief=Math.max(relief,Math.abs(h-y));
    if(relief>.74)return;
  }
  const zone=gen.zones[gen.zoneAt(x,z)];
  const p={x,z,zone:zone.id,road,relief,narrow};
  sites.push(p);additions.push(p);index(p);
  return p;
}

// Measure along the entire winding road, including its bends and junctions.
// A stop counts only if the runner reaches it from the centre of the lane.
function roadGaps(road){
  const segments=gen.roadSegs.filter(s=>s.road===road);
  let length=0;
  const stations=[0];
  for(const s of segments){
    const len=Math.sqrt(s.len2);
    // A built street or bridge is a stop in its own right.
    for(let d=0;d<len;d+=12){
      const x=s.ax+d*s.dx/len,z=s.az+d*s.dz/len;
      if(occupied(x,z,0)||gen.cellAt(x,z)?.br.some(b=>Xn(x,z,b)<b.half))stations.push(length+d);
    }
    for(const p of sites){
      if(Xn(p.x,p.z,s)<=21)stations.push(length+s._t*len);
    }
    for(const lake of gen.lakes){
      if(Xn(lake.x,lake.z,s)<=lake.r)stations.push(length+s._t*len);
    }
    length+=len;
  }
  stations.push(length);stations.sort((a,b)=>a-b);
  return stations.slice(1).map((b,i)=>({a:stations[i],gap:b-stations[i]}));
}
function roadside(road,station,narrow=false){
  for(const s of gen.roadSegs){
    if(s.road!==road)continue;
    const len=Math.sqrt(s.len2);
    if(station>len){station-=len;continue;}
    const dx=s.dx/len,dz=s.dz/len,side=rng()<.5?1:-1;
    for(const offset of narrow?[9,-9,12,-12,16,-16,19,-19]:[14,-14,18,-18,12,-12]){
      if(plot(s.ax+station*dx+side*offset*dz,s.az+station*dz-side*offset*dx,narrow?44:62,true,narrow))return true;
    }
    return false;
  }
  return false;
}
// Place a shared stop at road junctions outside existing landmarks.
for(const road of Qe.roads){
  for(const [x,z] of [road.points[0],road.points.at(-1)]){
    if(nearest(x,z)<=45)continue;
    for(let i=0;i<36;i++){
      if(plot(x+18*Math.sin(i*2.4),z+18*Math.cos(i*2.4),44,true,i>=18))break;
    }
  }
}
for(const road of Qe.roads){
  for(const {a,gap} of roadGaps(road)){
    const n=Math.max(Math.round(gap/spacing),Math.ceil(gap/maxLeg));
    for(let i=1;i<n;i++){
      for(const delta of [0,5,-5,10,-10,18,-18,27,-27,38,-38,55,-55]){
        if(roadside(road,a+gap*i/n+delta))break;
      }
    }
  }
}
// A narrow beacon needs only a single post on steep cuts.
for(const narrow of [false,true])for(const road of Qe.roads){
  // A pass can have several successive kilometres without a level yard.
  // Subdivide both halves after each successful beacon.
  let added;
  do{
    added=false;
    for(const {a,gap} of roadGaps(road)){
      if(gap<=maxLeg)continue;
      for(let i=0;i<gap/2;i+=4){
        if(roadside(road,a+gap/2+i,narrow)||roadside(road,a+gap/2-i,narrow)){
          added=true;break;
        }
      }
    }
  }while(added);
}

function fill(x,z,clearance){
  for(let i=0;i<22;i++){
    const angle=i*2.4,r=i?Math.sqrt(i)*11:0;
    if(plot(x+r*Math.cos(angle),z+r*Math.sin(angle),clearance))return true;
  }
}
// Stagger the rows and shift each candidate independently. Keep existing
// settlement centres, encounter clearings and lake beds free.
for(let j=0;j*spacing*.866<Qe.size;j++){
  for(let i=0;i*spacing<Qe.size;i++){
    const x=(i+.5*(j%2))*spacing-Qe.size/2+(rng()-.5)*38;
    const z=j*spacing*.866-Qe.size/2+(rng()-.5)*38;
    if(gen.coastDistance(x,z)>-25&&nearest(x,z)>117)fill(x,z,125);
  }
}

// Scan for holes left by rejected candidates along cliffs and shores.
for(let z=-6100;z<=6200;z+=34)for(let x=-6100;x<=6100;x+=34){
  if(nearest(x,z)<149||gen.coastDistance(x,z)<0)continue;
  if(gen.ground(x,z)>gen.waterAt(x,z)&&gen.slope<.9&&!fill(x,z,114))plot(x,z,114,false,true);
}
// Do not treat opposite banks or the top and bottom of a cliff as a
// runnable pair. Sample the ground between the two arrival areas, including
// bridge decks. The player slides above a grade of 1.3.
function passable(p,q){
  const d=Math.hypot(p.x-q.x,p.z-q.z);
  const n=Math.ceil(d/3),step=d/n;
  let previous;
  for(let i=0;i<=n;i++){
    if(i*step<Math.max(p.flatten||0,16)||(n-i)*step<Math.max(q.flatten||0,16))continue;
    const x=p.x+(q.x-p.x)*i/n,z=p.z+(q.z-p.z)*i/n;
    const y=gen.ground(x,z);
    if(y<gen.waterAt(x,z)-.35||previous!==undefined&&Math.abs(y-previous)>step*1.25)return false;
    previous=y;
  }
  return true;
}
function hasRoute(p){
  return cells.get(key(p.x,p.z)).some(q=>q!==p&&(p.x-q.x)**2+(p.z-q.z)**2<=maxLeg**2&&passable(p,q));
}
const orphans=sites.filter(p=>!hasRoute(p));
for(const p of orphans){
  if(hasRoute(p))continue;
  const start=rng()*Math.PI*2;
  // Search inward from a normal run to the closest clear landing.
  for(let i=0;i<11*45;i++){
    const a=start+i*2.4,r=170-Math.floor(i/45)*13;
    const x=Math.round(p.x+r*Math.cos(a)),z=Math.round(p.z+r*Math.sin(a));
    if(!passable(p,{x,z}))continue;
    if(plot(x,z,78)||plot(x,z,40,false,true))break;
  }
}
// Discard only a generated dead end. Never discard an authored site.
for(const p of additions.slice()){
  if(hasRoute(p))continue;
  for(const list of [sites,additions])list.splice(list.indexOf(p),1);
  for(const list of cells.values())if(list.includes(p))list.splice(list.indexOf(p),1);
}
const longest=Math.max(...Qe.roads.flatMap(r=>roadGaps(r).map(g=>g.gap)));
if(longest>speed*30)throw Error("Road gap of "+longest+" m");
for(const p of sites)if(!hasRoute(p))throw Error("Isolated site at "+p.x+","+p.z);

// Prefer working yards on flat ground by a road and natural formations in
// the backcountry. Avoid repeating a silhouette at neighbouring stops.
const plots={};
for(const p of additions){
  const {x,z,zone,relief,road,narrow}=p;
  const biome=gen.zones[gen.zoneIndex[zone]].terrain.type;
  const ice=["frostpeak","hrimstead","rimewatch","stonegrave"].includes(zone);
  const wet=["coast","beach","marsh","lakeland"].includes(biome);
  const woods=["forest","marsh","taiga"].includes(biome);
  const rural=["meadow","farmland","city"].includes(biome);
  const rocks=["canyon","crags","highlands","cliffs","volcanic"].includes(biome);
  const choices=["cairn","arch","dolmen","outcrop"];
  if(road||!rocks)choices.push("bell");
  if(road||woods||biome==="moor")choices.push("bivouac");
  if(ice||rocks||zone==="quartz")choices.push("crystals","hoist");
  if(woods&&!ice)choices.push("toadstools","toadstools");
  if(rural)choices.push("orchard","orchard");
  if(ice)choices.push("refuge");
  if(wet)choices.push("fishery");
  if(road||rural||biome==="dunes")choices.push("well");
  if(road&&relief<.28&&!ice)choices.push("wagon","market");
  if(road&&relief<.28)choices.push("wagon");
  const adjacent=cells.get(key(x,z)).filter(q=>(q.x-x)**2+(q.z-z)**2<235**2);
  const fresh=choices.filter(t=>!adjacent.some(q=>q.type===t));
  const options=fresh.length?fresh:choices;
  p.type=narrow?"beacon":options[Ns(x,z,Qe.seed)%options.length];
  const region=plots[zone]??={};
  (region[p.type]??=[]).push(x,z);
}
const rows=Qe.zones.map(({id})=>{
  const lines=Object.entries(plots[id]).map(([type,pairs])=>"    "+type+":"+JSON.stringify(pairs));
  return "  "+id+":{\n"+lines.join(",\n")+"\n  }";
});
const output=html.replace(/const trailPlots=\{[\s\S]*?\};/,"const trailPlots={\n"+rows.join(",\n")+"\n};");
if(!html.includes("const trailPlots={"))throw Error("Trail data section missing");
if(process.argv.includes("--check")){
  if(output!==html)throw Error("Regenerate the trail sites with node tools/trail-sites.cjs");
}else fs.writeFileSync(file,output);
console.log(additions.length+" trail sites across "+Qe.zones.length+" regions, "+
  additions.filter(p=>p.road).length+" roadside. Longest road gap "+(longest/speed).toFixed(2)+" s.");
