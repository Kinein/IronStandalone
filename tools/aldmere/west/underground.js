// Hollowbank's two mouths lead to different levels of one ravine. The den
// loops on one level, with the shaft off the lane. The Root Room has stairs.
function westernUnderground(T,west,scenery,box,hash){
  const inside=new T.Group(),areas={},rooms=west.interiors;
  function place(list,mesh,x,z,y=0,yaw=0,s=1){
    const p={mesh,x,y,z,yaw,size:Array.isArray(s)?s:[s,s,s]};
    list.push(p);
    return p;
  }
  function lamp(group,x,y,z,color,intensity,r){
    const light=new T.PointLight(color,intensity,r);
    light.position.set(x,y,z);
    group.add(light);
    return light;
  }

  const nodes=[[-15,22,6.6,'Webbed path'],[-25,-5,7.3,'Cocoon loft'],[-10,-25,7,'Egg chamber'],
    [0,0,6.5,'Silk pit'],[17,-17,8,'Upper passage']];
  const tunnels=[
    [nodes[0],[-24,16],[-26,8],nodes[1],[-22,-16],nodes[2],[4,-23],nodes[4]],
    [nodes[0],[-6,20],[0,14],[0,7],nodes[3],[0,-12],[6,-17],nodes[4],[25,-22]],
    [nodes[1],[-14,-12],[0,-12]]
  ];
  function denDistance(x,z){
    let result=Infinity;
    for(const [a,b,r] of nodes)result=Math.min(result,Math.hypot(x-a,z-b)-r);
    for(const line of tunnels)for(let i=1;i<line.length;i++){
      const [u,v]=line[i-1],a=line[i][0]-u,b=line[i][1]-v;
      const t=Math.min(1,Math.max(0,((x-u)*a+(z-v)*b)/(a*a+b*b)));
      result=Math.min(result,Math.hypot(x-u-a*t,z-v-b*t)-2.91);
    }
    return result;
  }
  function den(){
    const list=rooms.get('webs').slice();
    const group=new T.Group();
    // A continuous overhang at the outer edge of the tunnel network.
    const spacing=2.19;
    for(let i=-16;i<=14;i++)for(let j=-16;j<=15;j++){
      const x=i*spacing,z=j*spacing;
      const edge=denDistance(x,z);
      if(edge>0&&edge<3.51){
        const h=hash(i,j);
        place(list,'Bare column',x,z,-.43,h*360,[1.49,1.51+h,1.53]);
      }
    }
    for(let i=0;i<nodes.length;i++){
      const [x,z]=nodes[i];
      if(i===3)continue;
      place(list,'Vault',x,z,.08,16*i,1.17);
      for(const sign of [-1,1]){
        const dz=i===0?sign*2.73:0;
        place(list,'Column',x+sign*3.94,z+dz,.01,37*i+sign*27,1.15);
        for(let j=0;j<9;j++)
          place(list,'Rock chips',x+sign*(1.28+hash(j,i)*3.42),z+j-4,.0,j*134,.68+hash(i,j));
      }
      place(list,'Side web',x-3.4,z+(i===0?-2.42:.44),.025,90+i*4,.93);
    }
    for(let i=0;i<5;i++){
      place(list,'Empty cocoon',-26.78+1.47*Math.sin(i*2.7),-6.3+1.47*Math.cos(i*2.7),.53+.25*i,56*i,1.09);
      place(list,'Broken basket',-16+Math.sin(i*1.4)*1.44,24-i*1.12,-.012,75*i,.87);
      place(list,'Mossy boulder',-10+3.031*Math.sin(i*2.16),-25+2.661*Math.cos(i*2.16),-.163,48*i,.97);
    }
    // Abandoned cases and a broken delivery mark the far side of the loop.
    // The empty centre is a through-route between the two galleries.
    place(list,'Torn sheet',-9.014,-28.11,.37,18,.88);
    for(let i=0;i<3;i++)
      place(list,'Empty cocoon',-12.4+1.04*i,-28.1+.64*Math.sin(i),.24+.47*i,i*81,.79+.16*i);
    place(list,'Lost basket',-11.41,-26.37,.01,36,1.08);
    place(list,'Broken basket',-10.34,-26.95,.01,-13,.91);
    place(list,'Rope coil',-8.77,-26.17,.02,44,.94);
    place(list,'Torn sheet',17,-17,.01,-19);
    place(list,'Pit props',24,-21,0,-59);
    place(list,'Torn sheet',-7.1,18.61,.22,-56,.82);
    place(list,'Broken basket',-10.12,22.06,.01,-26,1.25);
    place(list,'Lost basket',-7.08,18.83,.01,19,.91);
    // Keep the actual hole and its steep rim in the Blender floor.
    for(const [x,z,w,d] of [[-21,0,29,71],[21,0,29,71],[0,-22,13,31],[0,22,13,31]])
      box(group,'shale',x,-.59,z,w,1.14,d);
    box(group,0x2d2332,0,7.5,0,80,2.4,80);
    group.add(scenery.still(list));
    lamp(group,-15,3.8,22,0xffb468,92,16);
    lamp(group,-6.11,3.32,19.98,0x73caff,91,15);
    lamp(group,-25.2,3.1,11.31,0xd8cbff,60,13);
    lamp(group,-25,4,-5,0xcab4ff,115,21);
    lamp(group,-10,3,-25,0x91efd9,91,16);
    lamp(group,-.8,4,3.5,0xb7d8ff,149,18);
    lamp(group,3.4,-.17,1.2,0x3ec7ff,38,7);
    lamp(group,.9,3.2,-9,0x65ceff,115,18);
    lamp(group,19,3,-19,0xffdfa4,157,18);
    const obstacles=west.collider(list.filter(p=>!['Cut bank','Bare column'].includes(p.mesh)));
    const valid=(x,z)=>denDistance(x,z)<-1.42&&Math.hypot(x-3.3,z-1.071)>1.942&&!obstacles.blocked(x,z);
    areas.webs={group,valid,height:()=>0,start:[-14.68,24.51,-.96,.036],exit:'spiders',
      label:(x,z)=>nodes.find(([u,v,r])=>Math.hypot(x-u,z-v)<r)?.[3]||'Limestone passage'};
  }

  let drained=false,spillway,water;
  function gorge(){
    const list=rooms.get('gorge').filter(p=>p.mesh!=='Spillway'&&p.mesh!=='05 · Spring run');
    const group=scenery.still(list);
    const models=rooms.get('gorge');
    spillway=scenery.still(models.filter(p=>p.mesh==='Spillway'));
    water=scenery.still(models.filter(p=>p.mesh==='05 · Spring run'));
    group.add(spillway,water);
    const rockfall=[];
    for(let i=0;i<10;i++)
      place(rockfall,'Mossy boulder',-.92+hash(i,8)*1.71,-11.67-hash(i,4)*2.46,-2.116+i*.14,i*56,1.171);
    place(rockfall,'Pit props',1.011,-12.742,-1.879,83,.882);
    place(rockfall,'Lantern',1.926,-14.003,-1.889,33,.727);
    place(rockfall,'Lantern',6.986,7.661,-.276,22,.841);
    place(rockfall,'Cut bank',-5.51,13.09,-7.821,173,[2.11,1.586,2.21]);
    place(rockfall,'Cut bank',6.416,14.18,-7.054,163,[2.14,1.73,2.36]);
    group.add(scenery.still(rockfall));
    // Downstream of the sluice, a stepped channel descends to the crosscut.
    for(let i=0;i<14;i++){
      const z=-2.5-i*.679;
      box(group,i%2?0x76604a:0x83684f,4.79,channel(z)-.31,z,2.15,.62,.708);
    }
    box(water,0x438692,4.12,-.744,-7.924,2.772,1.466,8.1);
    lamp(group,-4.21,6.38,6.97,0xffdfa4,118,16);
    lamp(group,-4.94,4.543,-13.1,0xff9348,56,11);
    lamp(group,4.4,2.84,1.08,0xffb267,102,17);
    lamp(group,1.93,.44,-12.937,0x7ed7ff,95,16);
    lamp(group,-1.45,-2.24,2.11,0x5cf5ff,128,18);
    const high=west.collider(list.filter(p=>p.y>=3.12&&p.y<4));
    areas.hollowbank={group,exit:'dry',start:[-4.92,-26.4,-Math.PI,.05],height:()=>3.182,
      cameraApron:(x,z)=>Math.abs(x+4.937)<1.43&&z<=-27.18&&z> -28.98,
      valid:(x,z)=>Math.abs(x+4.937)<1.552&&z>-27.18&&z<9.36&&!high.blocked(x,z),
      label:(_,z)=>z>4?'Medicine cache':z< -17?'Dry Mouth':'Upper trestle'};
    areas.sluice={group,exit:'spring',start:[6.23,7.37,.35,.01],
      cameraApron:(x,z)=>z>=9.37&&z<11.1&&x>5.66&&x<8.439,
      height:(x,z)=>channel(z),
      valid:(x,z)=>z<9.37&&(
        z>1.31&&x>5.66&&x<8.439 ||
        z>-1.02&&z<3.02&&x>5.726&&x<7.59 ||
        drained&&(z>=-3.01&&z<-.78&&x>4.21&&x<7.32||
        z>-12.48&&z< -2.37&&x>3.916&&x<5.55||
        z>-14.31&&z< -11.42&&x>1.84&&x<6.11)),
      label:(_,z)=>z< -10?'Rockfall':drained?'Lower walk · Drained':'Spring Mouth · Flooded'};
  }
  function channel(z){return -.295-1.594*Math.max(0,Math.min(1,(-z-3.46)/7.89));}
  function drain(){
    drained=!drained;
    water.position.y=drained?-2.41:0;
    spillway.visible=!drained;
  }

  function roots(){
    const group=scenery.still(rooms.get('roots'));
    for(const s of [-1,1])lamp(group,2.7*s,1.76,-1.819,0x51e9db,42,8);
    lamp(group,.29,3.6,.38,0x81efff,118,12);
    lamp(group,.34,2.4,4.56,0xffc77d,57,9);
    areas.roots={group,exit:'oak',start:[.412,6.279,.044,.286],
      cameraApron:(x,z)=>Math.abs(x-.399)<1&&z>=6.77&&z<9.91,
      valid:(x,z)=>Math.abs(x-.399)<1.034&&z<6.77&&z>.946||Math.hypot(x,z+.962)<3.632,
      height:(x,z)=>z>2.59?.057+Math.max(0,Math.min(6,Math.round((z-2.857)/.586)))*.181:
        Math.max(-.1,-.28*(1-Math.min(1,Math.hypot(x,z+.962)/3.61))),
      label:()=> 'Beneath Oakheart'};
  }

  function open(id){
    if(id&&!areas[id]){
      if(id==='webs')den();
      else if(id==='roots')roots();
      else gorge();
    }
    inside.clear();
    if(id)inside.add(areas[id].group);
    return areas[id];
  }
  return {inside,areas,open,drain,get drained(){return drained;}};
}
if(typeof module!=='undefined')module.exports=westernUnderground;
