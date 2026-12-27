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
    walkDistrict,quayOrigin,spurOrigin,silkRoad,upperAvenue,clockLane,orchardRoad,loftLane,threshingLane,cedarSpur,cedarFord,cedarBank,cedarSpring,cedarSteps,
    cityBlocks,settledGround,fieldDetail,fieldGroup,fieldVisibility,Camera:Nt,Instance:Ma,
    Group:_t,Gen:Oo,wingApproach,crownFrame,summitRoad,crownRoad,groveRoad,visitPoint,streamWalks,heroLook,x0,wearFieldLook,poseFieldLook,releaseFieldLook};
`,context);
const {api} = context;
let kit;
const loadKit=()=>kit??=api.loadFieldKit();
context.document.getElementById=id=>id==="field-walks"?{textContent:inline}:undefined;

test("the offline page ships the current Blender GLB and imports finite, painted triangles",async()=>{
  assert.deepEqual(gunzipSync(Buffer.from(inline,"base64")),read("assets/field-walks.glb"));
  const paving=html.match(/const fieldPaving="data:image\/jpeg;base64,([^"]+)"/)[1];
  const foliage=html.match(/const fieldFoliage="data:image\/png;base64,([^"]+)"/)[1];
  assert.deepEqual(Buffer.from(paving,"base64"),read("tools/fieldwalks/concepts/causeway.jpg"));
  assert.deepEqual(Buffer.from(foliage,"base64"),read("tools/fieldwalks/concepts/leafwork.png"));
  const clouds=html.match(/const fieldCloud="data:image\/jpeg;base64,([^"]+)"/)[1];
  assert.deepEqual(Buffer.from(clouds,"base64"),read("tools/fieldwalks/concepts/clouds-study.jpg"));
  await loadKit();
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
  for(const name of ["Wingpost","Cottage","Coin","Elk","Jeweller","ArchingRoot","Wayleaf","Bramble","BandedAlder"])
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
  await loadKit();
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
  await loadKit();
  const g={gen:new api.Gen(),scene:new api.Group(),time:1,timeU:{value:1},mats:{},
    lab:{},switcher:{},solids:{add(){}}};
  const rig=api.x0(api.heroLook({role:"ranger",race:"dwarf",face:"oval",color:"Chestnut"}));
  g.player={rig,root:rig.root,rollT:-1};
  const models={
    mill:["Wheel","Span","Miller","RaceWall","MillRail","WaysideOak","Spray","WoodSorrel",
      "WindOak","Grist","Apothecary","WheelBay","Flue","Trellis","Scree",
      "Dovecote","HighRoad","Spelt","Drystone","PostHouse","Peal","Russet","CiderCart","PippinStep"],
    wings:["Monument","HillRuins","HillFragments","Ridge","Scarp","WindOak","Meadow","Hedgerow","Thistle"],
    gate:["Goldsmith","Jeweller","Coin","Indigo","Lancet","GatePier","CrownKeep","Ridge","KingRoad",
      "WardHouse","WardTower","WardWall","Cypress","Donjon","BellSpire","Mantlet","SlateDormer",
      "PosyBox","Festival","Cartouche","Parterre","Brocade","Oriel","LanternArm","Trellis",
      "SignalTower","BellWinch","HourLance","MinuteLance","KingStair","Loggia","VelvetAwning",
      "Bakehouse","BreadWindow","LoafSign","BreadBracket","NightSkiff","WaterGate","Crook","Dray",
      "Mooring","Quayside","Landing","LockStair","PierBase","Embankment","Garden",
      "WestDial","StarGlobe","SilkGate","WindRose","Quatrefoil","LampPier","GardenSeat"],
    brook:["Elk","Step","ArchingRoot","Lichen","BankStone","Foxbells","Sprig","Spray",
      "Ancient","CrownBough","GroveFir","Cascade","Ripple","LicoriceFern","Hemlock","Linden",
      "RootFan","Haircap","MercyBell","Scree","PackBridge","CedarPost","CedarStair","FordSlab",
      "Skerry","MotherCedar","ForkedElm","Pigeonholes","MailScrip"]
  };
  for(const v of api.walks.slice(0,3)){
    api.streamWalks(g,v.x,v.z);
    const walk=g.walks.get(v);
    assert.equal(walk.root.parent,g.scene);
    if(v.id==="gate"){
      const globe=walk.root.getObjectByName("StarGlobe");
      const axis=globe.position.clone();
      for(const tick of walk.actions)tick(0);
      const start=globe.quaternion.clone();
      for(const tick of walk.actions)tick(8);
      assert.ok(globe.position.equals(axis));
      assert.ok(Math.abs(start.angleTo(globe.quaternion)-8*.086)<1e-5);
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
  const {x,z}=api.wingApproach;
  api.streamWalks(g,x+64,z-286);
  assert.equal(g.gen.zoneAt(x+64,z-286),g.gen.zoneIndex.wreckers);
  assert.equal(g.wingWalk.root.parent,g.scene);
  assert.equal(g.walks.get(api.walks[0]).root.getObjectByName("Monument"),undefined);
  for(const name of models.wings){
    assert.equal(g.wingWalk.root.getObjectByName(name)?.geometry,api.fieldKit.get(name),name);
  }
  g.wingWalk.root.traverse(obj=>{
    if(obj.isInstancedMesh)assert.ok(obj.count>0&&obj.instanceMatrix.array.every(Number.isFinite),obj.name);
  });
});

test("the roads follow the terrain and Bellhaven has separate upper and lower crossings",async()=>{
  await loadKit();
  const gen=new api.Gen();
  const g={gen,scene:new api.Group(),time:1,timeU:{value:1},mats:{},lab:{},switcher:{},solids:{add(){}}};
  const [,gate,brook]=api.walks,wing=api.wingApproach;
  const walk=site=>site===wing?g.wingWalk:g.walks.get(site);
  const point=(frame,x,z)=>{
    const scale=frame===api.crownFrame?frame.scale:1;
    return api.visitPoint(frame,x*scale,z*scale);
  };
  for(const [site,frame,path] of [[wing,wing,api.summitRoad],[gate,api.crownFrame,api.crownRoad],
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
    if(site!==brook)assert.ok(peak-height(path[0])>(site===wing?14:7),site.id);
    api.streamWalks(g,...point(frame,...path.at(-1)));
    assert.ok(walk(site).root.visible);
  }

  // Check real model transforms in metres, independently of the arrival cameras.
  function dimensions(site,name){
    const mesh=walk(site).root.getObjectByName(name);
    const m=mesh.matrix.clone();
    mesh.getMatrixAt(0,m);
    mesh.geometry.computeBoundingBox();
    const {min,max}=mesh.geometry.boundingBox;
    return [0,1,2].map(k=>(max.getComponent(k)-min.getComponent(k))*
      Math.hypot(...m.elements.slice(k*4,k*4+3)));
  }
  assert.ok(dimensions(wing,"Monument")[0]>135);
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

test("each post is on a connected walking surface, including both ends of the high bridge",async()=>{
  await loadKit();
  const gen=new api.Gen(),g={gen,scene:new api.Group(),time:1,timeU:{value:1},mats:{},
    lab:{},switcher:{},solids:{add(){}},wardLots:[]};
  const [mill,gate,brook]=api.walks;
  api.cityBlocks(gen,g.wardLots);
  assert.ok(g.wardLots.length);
  for(const site of [mill,gate,brook])api.streamWalks(g,site.x,site.z);
  const at=(site,p)=>api.visitPoint(site,...p);
  const entry=api.crownRoad[0].map(x=>x*api.crownFrame.scale);
  const [ax,az]=at(gate,api.upperAvenue.at(-1)),[bx,bz]=at(api.crownFrame,entry);
  assert.ok(Math.hypot(ax-bx,az-bz)<.001);
  assert.ok(Math.hypot(ax-gate.x,az-gate.z)>330);
  const bridge=[api.cedarBank.at(-1),[6.1,-73.17],[13.58,-73.17],[13.58,-71.55],api.cedarSteps[0]];
  for(const [site,paths] of [[mill,[api.orchardRoad,api.loftLane,api.threshingLane]],
      [gate,[api.upperAvenue,api.clockLane]],
      [brook,[api.cedarSpur,api.cedarFord,api.cedarBank,bridge,api.cedarSteps,api.cedarSpring]]]){
    for(const path of paths){
      let y=gen.ground(...at(site,path[0]));
      for(let j=1;j<path.length;j++){
        const [x,z]=path[j-1],du=path[j][0]-x,dw=path[j][1]-z;
        const n=Math.ceil(Math.hypot(du,dw)*4);
        for(let i=1;i<=n;i++){
          const pos=at(site,[x+du*i/n,z+dw*i/n]),next=gen.ground(...pos,y);
          assert.ok(Math.abs(next-y)<.26,site.id+" discontinuous grade at "+pos);
          assert.ok(next>gen.waterAt(...pos)+.1,site.id+" submerged path at "+pos);
          y=next;
        }
      }
    }
  }
  // The lower path shares a crossing with the viaduct. Keep the
  // sampling height at the water's edge instead of the upper road.
  const quay=(x,z)=>at(api.crownFrame,[x-40*api.crownFrame.scale,z]);
  const lane=[[56,-10],[15,-10],[15,10],[14.5,-12],[10,-15.3],[6.46,-15.3],
    [10.5,-15.3],[11.7,-23],[10.23,-26.34],[-10.29,-26.34],[-12.15,-20],
    [-12.44,6],[-10.9,11.47]];
  let h=gen.height(...quay(...lane[0]));
  for(let j=1;j<lane.length;j++){
    const [u,w]=lane[j-1],du=lane[j][0]-u,dw=lane[j][1]-w;
    const steps=Math.ceil(Math.hypot(du,dw)*4);
    for(let i=1;i<=steps;i++){
      const target=quay(u+du*i/steps,w+dw*i/steps);
      const next=gen.ground(...target,h);
      assert.ok(Math.abs(next-h)<.28,"gap between towpath and stair at "+target);
      assert.ok(next>gen.waterAt(...target)+.4,"wet landing at "+target);
      h=next;
    }
  }
  assert.ok(gen.height(...quay(3,-12))<gen.waterAt(...quay(3,-12))-.8);
  assert.ok(Math.abs(gen.ground(...quay(6.46,-15.3))-.721)<.01);

  // The viaduct continues all the way to the existing western crossroads.
  // Check a corridor wide enough for a traveller taking the turns off-centre.
  const west=(x,z)=>at(api.crownFrame,[x+api.spurOrigin,z]);
  const [cx,cz]=west(...api.silkRoad.at(-1));
  assert.ok(Math.hypot(cx-gate.dx+760,cz-gate.dz-3650)<.01);
  for(let i=1;i<api.silkRoad.length;i++){
    const [x,z]=api.silkRoad[i-1],[u,w]=api.silkRoad[i];
    const dx=u-x,dz=w-z,length=Math.hypot(dx,dz),steps=Math.ceil(length*5);
    for(const offset of [-.35,0,.35]){
      let h;
      for(let j=0;j<=steps;j++){
        const point=west(x+dx*j/steps+offset*dz/length,z+dz*j/steps-offset*dx/length);
        const next=gen.ground(...point);
        assert.ok(Number.isFinite(next)&&(j===0||Math.abs(h-next)<.2),"step on the Silk Road");
        h=next;
      }
    }
  }

  const [x,z]=at(brook,[.8,-73.17]);
  assert.ok(gen.ground(x,z)>gen.height(x,z)+1.2,"the bridge must span the live river");
  for(const p of api.clockLane)assert.ok(api.settledGround(...at(gate,p)));

  const [letter,loft]=g.walks.get(mill).posts,[slip,ledger,winch,dial]=g.walks.get(gate).posts;
  const [page]=g.walks.get(brook).posts;
  const notes=[];
  g.chat=(msg)=>notes.push(msg);
  for(const [post,name] of [[letter,"Orchard Gate"],[loft,"The Dovecote"],[slip,"Water Gate"],
      [ledger,"Signal Court"],[winch,"Signal Court"],[dial,"West Dial"],[page,"Cedar Post"]]){
    const label=api.walkDistrict(post.position);
    assert.equal(label?.name,name);
    assert.ok(label.minor);
    assert.equal(api.walkDistrict(post.position),label);
    const {x,y,z}=post.position;
    assert.ok(Math.abs(gen.ground(x,z)-y)<1.9,post.label);
  }
  const [qx,qz]=at(api.crownFrame,[api.quayOrigin,0]);
  assert.equal(api.walkDistrict({x:qx,z:qz,y:1.41}).name,"Water Gate");
  assert.equal(api.walkDistrict({x:qx,z:qz,y:23}).name,"Crown Viaduct");
  assert.equal(api.walkDistrict(gate),null);
  dial.interact();
  assert.match(notes.at(-1),/Silk Road/);
  slip.interact();
  assert.match(notes.at(-1),/blue satchel/);
  winch.interact();
  assert.equal(g.postAnswered,undefined);
  assert.match(notes.at(-1),/Cedar Post/);
  page.interact();
  assert.equal(winch.label,"Ring twice for home");
  g.time=30;
  winch.interact();
  g.time=31;
  winch.interact();
  assert.equal(g.postAnswered,30,"the winch gives a single reply");
  letter.interact();
  assert.match(notes.at(-1),/bread/);
  loft.interact();
  assert.match(notes.at(-1),/returned/);
  slip.interact();
  assert.match(notes.at(-1),/hot rolls/);
});

test("distant scenery switches back when the camera turns, without moving the close models",async()=>{
  await loadKit();
  for(const name in api.fieldDetail){
    const far=api.fieldKit.get(name==="Foxbells"?"FarMercyBell":"Far"+name);
    assert.ok(far&&far.attributes.position.count<api.fieldKit.get(name).attributes.position.count,name);
  }
  const scene=new api.Group(),root=new api.Group(),walk={root};
  const g={scene,walks:new Map([["gate",walk]])};
  const geo=api.fieldKit.get("WardHouse"),mesh=new api.Instance(geo,undefined,3);
  const placements=[-17,-243,93].map(z=>root.matrix.clone().makeTranslation(0,0,z));
  placements.forEach((m,i)=>mesh.setMatrixAt(i,m));
  root.add(mesh);
  scene.add(root);
  api.fieldVisibility(g);
  api.fieldGroup(walk,"WardHouse",mesh,placements);
  const {distant}=walk.drawGroups[0];
  const camera=new api.Camera(55,16/9,.1,1000);
  function visible(z,forward){
    camera.position.set(0,2,z);
    camera.lookAt(0,2,z+forward);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    scene.onBeforeRender({shadowMap:{enabled:false}},scene,camera);
    return [mesh,distant].map(o=>Array.from({length:o.count},(_,i)=>o.instanceMatrix.array[i*16+14]));
  }
  assert.deepEqual(visible(0,-1),[[-17],[-243]]);
  assert.deepEqual(visible(62,1),[[93],[]]);
  assert.deepEqual(visible(-222,-1),[[-243],[]]);
  assert.deepEqual(visible(0,-1),[[-17],[-243]]);
});
