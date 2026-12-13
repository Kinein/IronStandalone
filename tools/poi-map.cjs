// Refresh the offline constructor's geographic reference from the standalone game.
// The hand-written chapters and any exported projects are independent of this snapshot.
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib");
const root=path.join(__dirname,".."),target=path.join(root,"poi-constructor.html");
const game=fs.readFileSync(path.join(root,"index.html"),"utf8");
const between=(a,b)=>{
  const start=game.indexOf(a),end=game.indexOf(b,start);
  if(start<0||end<0)throw Error("Game section missing: "+a);
  return game.slice(start,end);
};
const {world,gen,regions,inks,sketches}=Function(
  between("var mt=(s,e,t,i,n,a,r={}","const worldLimit")+
  "const Js=wt,discoverySites=[];"+
  between("function atlasZone(","function regionPath(")+
  between("const chartInks=","const chartMarkCache=")+
  "const gen=new Oo();return {world:Qe,gen,regions:atlasRegions(gen),inks:chartInks,sketches:chartSketches};"
)();
const zones=regions.map(({zone,loops})=>({
  id:zone.id,name:zone.name,biome:zone.biome,levels:zone.levels,site:zone.site,
  terrain:zone.terrain.type,color:zone.palette.grassB,
  loops:loops.map(r=>r.map(([x,z])=>[Math.round(x),Math.round(z)]))
}));
const points=world.landmarks.map(({zone,name,type,x,z})=>({zone,name,icon:type,x,z}));
for(const {type,name,x,z} of world.features){
  if(["volcano","lake","peak"].includes(type))
    points.push({zone:zones[gen.zoneAt(x,z)].id,name,icon:type,x,z});
}
const rivers=gen.rivers.map(r=>Array.from({length:Math.ceil(r.n/3)},(_,i)=>
  [Math.round(r.xs[3*i]),Math.round(r.zs[3*i]),Math.round(r.hw[3*i])]));
const art={inks,sketches};
const data={size:world.size,speed:Number(game.match(/footRunSpeed=([\d.]+)/)[1]),zones,points,roads:world.roads,rivers,art};
// Height in half metres, zero reserved for water. Delta code along each row
// before compression. The editor uses it for hillshade and contour lines.
const n=1300,step=world.size/n,grid=Buffer.alloc(n*n*2);
for(let row=0;row<n;row++){
  let last=0;
  for(let col=0;col<n;col++){
    const x=(col+.5-n/2)*step,z=(row+.5-n/2)*step;
    const h=gen.rawHeight(x,z),value=h<gen.waterAt(x,z,true)?0:1+Math.round(h*2);
    grid.writeInt16LE(value-last,2*(row*n+col));last=value;
  }
}
const json=JSON.stringify({...data,n,heights:zlib.deflateSync(grid,{level:9}).toString("base64")}).replaceAll("<","\\u003c");
const page=fs.readFileSync(target,"utf8"),marker=/(<script id="geography" type="application\/json">)[\s\S]*?(<\/script>)/;
if(!marker.test(page))throw Error("Missing geography section");
const output=page.replace(marker,(_,a,b)=>a+json+b);
if(process.argv.includes("--check")){
  if(output!==page)throw Error("Refresh the map with node tools/poi-map.cjs");
}else fs.writeFileSync(target,output);
console.log(zones.length,"regions,",points.length,"landmarks,",json.length,"bytes");
