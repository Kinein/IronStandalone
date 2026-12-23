const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const {gunzipSync} = require("node:zlib");

const read = file => fs.readFileSync(path.resolve(__dirname,"..",file));
const html = read("index.html").toString();
const inline = html.match(/<script id="field-walks" type="application\/octet-stream">([^<]+)<\/script>/)[1];
const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].split("function boot(){")[0];
const context = vm.createContext({
  window:{addEventListener(){}}, document:{getElementById(){}}, console, TextDecoder, Blob, Response,
  DecompressionStream, atob, innerWidth:1280, innerHeight:720
});
vm.runInContext(source+`
  globalThis.api={fieldKit,loadFieldKit,fieldLooks,walks:Qe.vistas,
    Group:_t,Gen:Oo,streamWalks,heroLook,x0,wearFieldLook,poseFieldLook,releaseFieldLook};
`,context);
const {api} = context;
context.document.getElementById=id=>id==="field-walks"?{textContent:inline}:undefined;

test("the offline page ships the current Blender GLB and imports finite, painted triangles",async()=>{
  assert.deepEqual(gunzipSync(Buffer.from(inline,"base64")),read("assets/field-walks.glb"));
  await api.loadFieldKit();
  for(const [name,geo] of api.fieldKit){
    const {position,normal,color}=geo.attributes;
    assert.ok(position.count>0 && !(position.count%3),name);
    assert.equal(position.count,normal.count,name);
    assert.equal(position.count,color.count,name);
    assert.ok(color.normalized && color.itemSize===4,name);
    assert.ok(Number.isFinite(geo.boundingSphere.radius) && geo.boundingSphere.radius>0,name);
    assert.ok(position.array.every(Number.isFinite),name);
  }
  for(const name of ["Wingpost","Cottage","Coin","Elk","Jeweller","ArchingRoot"])
    assert.ok(api.fieldKit.has(name),name);
});

test("walks use the exported meshes in the overworld and hand the skeleton back on exit",async()=>{
  await api.loadFieldKit();
  const g={gen:new api.Gen(),scene:new api.Group(),time:1,timeU:{value:1},mats:{},
    lab:{},switcher:{},solids:{add(){}}};
  const rig=api.x0(api.heroLook({role:"ranger",race:"dwarf",face:"oval",color:"Chestnut"}));
  g.player={rig,root:rig.root,rollT:-1};
  const models={
    mill:["Wheel","Span","Miller","RaceWall","MillRail","WaysideOak","Spray","WoodSorrel"],
    gate:["Goldsmith","Jeweller","Coin","Indigo","Lancet","GatePier","CrownKeep","Ridge","KingRoad"],
    brook:["Elk","Step","ArchingRoot","Lichen","BankStone","Foxbells","Sprig","Spray"]
  };
  for(const v of api.walks.slice(0,3)){
    api.streamWalks(g,v.x,v.z);
    const walk=g.walks.get(v);
    assert.equal(walk.root.parent,g.scene);
    for(const name of models[v.id]){
      assert.equal(walk.root.getObjectByName(name).geometry,api.fieldKit.get(name));
    }
    walk.root.traverse(obj=>{
      if(!obj.isInstancedMesh)return;
      assert.ok(obj.instanceMatrix.array.every(Number.isFinite),obj.name);
      assert.ok(obj.count>0,obj.name);
    });
    api.wearFieldLook(g,v);
    g.walkPreview=v;
    api.poseFieldLook(g);
    assert.equal(g.fieldLook.root.name,api.fieldLooks[v.id]);
    assert.ok(!rig.bones[0].visible);
    g.walkPreview=null;
    rig.bones[rig.B.thighL].rotation.x=.67;
    api.poseFieldLook(g);
    assert.ok(g.fieldLook.bones.thighL.quaternion.equals(rig.bones[rig.B.thighL].quaternion));
    api.streamWalks(g,v.x,v.z);
    assert.equal(g.walks.get(v),walk);
    g.player.inCombat=true;
    api.poseFieldLook(g);
    assert.equal(g.fieldLook,null);
    assert.ok(rig.bones[0].visible);
    assert.equal(rig.root.children.length,1);
    g.player.inCombat=false;
  }
});
