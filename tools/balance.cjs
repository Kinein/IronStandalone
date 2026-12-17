// Keep both pages standalone on file://. Snapshot the actual first spawn draws,
// including terrain rejections and the shared RNG stream within each group.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const check=process.argv.includes("--check");
const defaults=JSON.parse(read("balance.json"));
const json=value=>JSON.stringify(value).replaceAll("<","\\u003c");
const shared="const balanceDefaults="+json(defaults)+";\n"+read("balance-rules.js");
function replace(page,marker,content){
  const re=new RegExp("// BEGIN "+marker+"[\\s\\S]*?// END "+marker);
  if(!re.test(page))throw Error("Missing "+marker);
  return page.replace(re,()=>"// BEGIN "+marker+"\n"+content+"\n// END "+marker);
}
function sync(file,page){
  if(page===read(file))return;
  if(check)throw Error("Run node tools/balance.cjs to refresh "+file);
  fs.writeFileSync(path.join(root,file),page);
}
function catalog(page){
  const source=page.match(/<script type="module">([\s\S]*?)<\/script>/)[1].split("function boot(){")[0];
  const context={window:{addEventListener(){}},console,document:{getElementById(){return {}},createElement(){return {}},querySelectorAll(){return []}},
    localStorage:{getItem(){return null}},matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:800};
  vm.runInNewContext(source+`
    validateBalance(balanceDefaults,balanceDefaults);
    registerFieldData();
    globalThis.api={Qe,gen:new Oo(),Spawns:yl,inventoryItems,ju,balancedAbilities,recipes,quests};
  `,context);
  const {Qe,gen,Spawns,inventoryItems,ju,balancedAbilities,recipes,quests}=context.api;
  const spawns=new Spawns({gen});
  for(const grp of Qe.spawnGroups)spawns.layout({grp});
  const zones=Object.fromEntries(gen.zones.map(z=>[z.id,{name:z.name,levels:z.levels,units:[]}]));
  for(const p of spawns.points){
    const type=spawns.pick(p),level=p.grp.adaptive?null:spawns.rollLevel(p);
    if(!defaults.enemies[type]||level!==null&&(level<1||level>60))throw Error("Unknown spawn "+type+" "+level);
    zones[p.grp.zone].units.push([type,level]);
  }
  function map(list,fields){return Object.fromEntries(Object.entries(list).map(([id,t])=>[id,fields(t)]));}
  function same(a,b){
    if(JSON.stringify(Object.keys(a).sort())!==JSON.stringify(Object.keys(b).sort()))throw Error("Check balance keys for "+Object.keys(a).join(", "));
  }
  const items=map(Object.fromEntries(Object.entries(inventoryItems).filter(([,t])=>!t.wear)),({name,type,slot,hands})=>({name,type,slot,hands}));
  const enemies=map(ju,({name,family})=>({name,family}));
  const skills=map(balancedAbilities,nodes=>Object.fromEntries(nodes.map(({id,name,passive})=>[id,{name,passive}])));
  const rewards=Object.fromEntries(quests.map(({id,name,item})=>[id,{name,item}]));
  same(items,defaults.items);same(enemies,defaults.enemies);same(rewards,defaults.quests);
  for(const role in skills)same(skills[role],defaults.skills[role]);
  return {items,enemies,skills,quests:rewards,recipes:map(recipes,list=>list.map(([id])=>id)),zones};
}
const game=replace(read("index.html"),"BALANCE RULES",shared);
const world=catalog(game);
sync("index.html",game);
sync("control-panel.html",replace(replace(read("control-panel.html"),"BALANCE RULES",shared),"BALANCE CATALOG","const catalog="+json(world)+";"));
console.log(Object.keys(world.zones).length,"zones,",Object.values(world.zones).flatMap(z=>z.units).length,"spawn points");
