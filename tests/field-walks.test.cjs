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
    Group:_t,Gen:Oo,crownFrame,summitRoad,crownRoad,groveRoad,visitPoint,streamWalks,heroLook,x0,wearFieldLook,poseFieldLook,releaseFieldLook};
`,context);
const {api} = context;
context.document.getElementById=id=>id==="field-walks"?{textContent:inline}:undefined;

test("the offline page ships the current Blender GLB and imports finite, painted triangles",async()=>{
  assert.deepEqual(gunzipSync(Buffer.from(inline,"base64")),read("assets/field-walks.glb"));
  const paving=html.match(/const fieldPaving="data:image\/jpeg;base64,([^"]+)"/)[1];
  const foliage=html.match(/const fieldFoliage="data:image\/png;base64,([^"]+)"/)[1];
  assert.deepEqual(Buffer.from(paving,"base64"),read("tools/fieldwalks/concepts/causeway.jpg"));
  assert.deepEqual(Buffer.from(foliage,"base64"),read("tools/fieldwalks/concepts/leafwork.png"));
  const clouds=html.match(/const fieldCloud="data:image\/jpeg;base64,([^"]+)"/)[1];
  assert.deepEqual(Buffer.from(clouds,"base64"),read("tools/fieldwalks/concepts/clouds-study.jpg"));
  await api.loadFieldKit();
  for(const [name,geo] of api.fieldKit){
    const {position,normal,color,uv}=geo.attributes;
    assert.ok(position.count>0 && !(position.count%3),name);
    assert.equal(position.count,normal.count,name);
    assert.equal(position.count,color.count,name);
    assert.ok(color.normalized && color.itemSize===4,name);
    assert.ok(Number.isFinite(geo.boundingSphere.radius) && geo.boundingSphere.radius>0,name);
    assert.ok(position.array.every(Number.isFinite),name);
    if(uv){
      assert.equal(uv.count,position.count,name);
      assert.ok(uv.normalized && uv.itemSize===2,name);
      assert.ok(uv.array.every(v=>v>0 && v<65535),name);
    }
  }
  for(const name of ["Wingpost","Cottage","Coin","Elk","Jeweller","ArchingRoot"])
    assert.ok(api.fieldKit.has(name),name);
});

test("the painted scenery shares the packed brushwork and addresses every triangle",async()=>{
  const glb=read("assets/field-walks.glb");
  const size=glb.readUInt32LE(12);
  const doc=JSON.parse(glb.toString("utf8",20,20+size));
  assert.equal(doc.images.length,1);
  const image=doc.images[0],view=doc.bufferViews[image.bufferView],start=28+size+view.byteOffset;
  assert.equal(image.mimeType,"image/jpeg");
  assert.deepEqual(glb.subarray(start,start+view.byteLength),read("tools/fieldwalks/concepts/brushwork.jpg"));
  await api.loadFieldKit();
  for(const {name,primitives:[p]} of doc.meshes){
    const paint=doc.materials[p.material].pbrMetallicRoughness.baseColorTexture;
    const geo=api.fieldKit.get(name);
    assert.equal(!!geo.attributes.uv,!!paint,name);
    if(paint)assert.equal(doc.textures[paint.index].source,0,name);
    const index=doc.accessors[p.indices],count=doc.accessors[p.attributes.POSITION].count;
    assert.equal(index.componentType,count>=65536?5125:5123,name);
    assert.equal(geo.attributes.position.count,index.count,name);
    const offset=28+size+doc.bufferViews[index.bufferView].byteOffset;
    const Type=index.componentType===5125?Uint32Array:Uint16Array;
    const ids=new Type(glb.buffer,glb.byteOffset+offset,index.count);
    assert.ok(ids.every(id=>id<count),name);
  }
  for(const name of ["Miller","Wheel","Goldsmith","Lantern","ArchingRoot","RoyalFern","Shelves","BankStone"])
    assert.ok(api.fieldKit.get(name).attributes.uv,name);
  for(const name of ["Elk","Coin","Jeweller","Porter","Pilgrim","Picker"])
    assert.equal(api.fieldKit.get(name).attributes.uv,undefined,name);
});

test("walks use the exported meshes in the overworld and hand the skeleton back on exit",async()=>{
  await api.loadFieldKit();
  const g={gen:new api.Gen(),scene:new api.Group(),time:1,timeU:{value:1},mats:{},
    lab:{},switcher:{},solids:{add(){}}};
  const rig=api.x0(api.heroLook({role:"ranger",race:"dwarf",face:"oval",color:"Chestnut"}));
  g.player={rig,root:rig.root,rollT:-1};
  const models={
    mill:["Wheel","Span","Miller","RaceWall","MillRail","WaysideOak","Spray","WoodSorrel",
      "Monument","HillRuins","HillFragments","Ridge","Scarp","WindOak","Meadow","Hedgerow",
      "Grist","Thistle","Apothecary","WheelBay","Flue","Trellis","Scree"],
    gate:["Goldsmith","Jeweller","Coin","Indigo","Lancet","GatePier","CrownKeep","Ridge","KingRoad",
      "WardHouse","WardTower","WardWall","Cypress","Donjon","BellSpire","Mantlet","SlateDormer",
      "PosyBox","Festival","Cartouche","Parterre","Brocade","Oriel","LanternArm","Trellis"],
    brook:["Elk","Step","ArchingRoot","Lichen","BankStone","Foxbells","Sprig","Spray",
      "Ancient","CrownBough","GroveFir","Cascade","Ripple","LicoriceFern","Hemlock","Linden",
      "RootFan","Haircap","MercyBell","Scree"]
  };
  for(const v of api.walks.slice(0,3)){
    api.streamWalks(g,v.x,v.z);
    const walk=g.walks.get(v);
    assert.equal(walk.root.parent,g.scene);
    if(v.id==="gate"){
      assert.equal(g.rainLights.value.length,20);
      for(const light of g.rainLights.value){
        assert.ok(light.toArray().every(Number.isFinite));
        assert.ok(light.y>0,"reflection source above paving");
      }
    }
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

test("the roads follow the terrain and Bellhaven has separate upper and lower crossings",async()=>{
  await api.loadFieldKit();
  const gen=new api.Gen();
  const g={gen,scene:new api.Group(),time:1,timeU:{value:1},mats:{},lab:{},switcher:{},solids:{add(){}}};
  const [mill,gate,brook]=api.walks;
  const point=(frame,x,z)=>{
    const scale=frame===api.crownFrame?frame.scale:1;
    return api.visitPoint(frame,x*scale,z*scale);
  };
  for(const [site,frame,path] of [[mill,mill,api.summitRoad],[gate,api.crownFrame,api.crownRoad],
    [brook,brook,api.groveRoad]]){
    api.streamWalks(g,site.x,site.z);
    const height=([x,z])=>gen.height(...point(frame,x,z));
    let previous=height(path[0]),peak=previous;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
      const n=Math.ceil(Math.hypot(dx,dz)*2*(frame===api.crownFrame?frame.scale:1));
      for(let j=1;j<=n;j++){
        const point=[x+dx*j/n,z+dz*j/n],h=height(point);
        assert.ok(Math.abs(h-previous)<.50,site.id+" abrupt change at "+point);
        previous=h;
        peak=Math.max(peak,h);
      }
    }
    if(site!==brook)assert.ok(peak-height(path[0])>(site===mill?14:7),site.id);
    api.streamWalks(g,...point(frame,...path.at(-1)));
    assert.ok(g.walks.get(site).root.visible);
  }

  // Check real model transforms in metres, independently of the arrival cameras.
  function dimensions(site,name){
    const mesh=g.walks.get(site).root.getObjectByName(name);
    const m=mesh.matrix.clone();
    mesh.getMatrixAt(0,m);
    mesh.geometry.computeBoundingBox();
    const {min,max}=mesh.geometry.boundingBox;
    return [0,1,2].map(k=>(max.getComponent(k)-min.getComponent(k))*
      Math.hypot(...m.elements.slice(k*4,k*4+3)));
  }
  assert.ok(dimensions(mill,"Monument")[0]>135);
  assert.ok(dimensions(gate,"CrownKeep")[1]>39);
  assert.ok(dimensions(gate,"Donjon")[1]>108);
  assert.ok(dimensions(brook,"ArchingRoot")[0]>29);
  assert.ok(dimensions(brook,"Ancient")[1]>54);
  const crossing=x=>point(api.crownFrame,x,0);
  const [ax,az]=crossing(-60),[bx,bz]=crossing(-15);
  assert.ok(Math.abs(Math.hypot(bx-ax,bz-az)-90)<.01);
  let y=gen.height(...crossing(-60));
  for(let i=0;i<=180;i++){
    const p=crossing(-60+i/4);
    const next=gen.ground(...p,y);
    assert.ok(Math.abs(next-y)<.12,"gap in the viaduct at "+p);
    y=next;
  }
  assert.ok(Math.abs(y-gen.height(...crossing(-15)))<.10);
  const mid=crossing(-32.5),low=gen.height(...mid);
  for(const z of [-1.25,1.25]){
    const edge=point(api.crownFrame,-32.5,z);
    assert.ok(Math.abs(gen.ground(...edge)-gen.ground(...mid))<.01);
  }
  assert.ok(gen.ground(...mid)>low+6);
  assert.equal(gen.ground(...mid,low),low);
});
