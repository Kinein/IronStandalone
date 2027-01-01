// Distances to actual road edges, rather than a rounded terrain cell.
// Used for path widths, the woodland verge and the gaps around a traveller.
function westernRoadside(map,land,west,path,random){
  const sections=new Map(),cell=32,code=(i,j)=>i+j*4096;
  const roads=[...map.roads,...path.tracks];
  function width(r){return r.width&&(r.branch||r.name==='Wagon track')?r.width*.5:r.foot?1.18:r.minor?2.16:3.47;}
  for(const r of roads){
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[u,v]=r.points[i];
      if(!west.inWest(x,z)&&!west.inWest(u,v))continue;
      const dx=u-x,dz=v-z,sq=dx*dx+dz*dz;
      if(sq<.001)continue;
      const segment={x,z,dx,dz,sq,width:width(r),name:r.name};
      for(let a=Math.floor((Math.min(x,u)-18)/cell);a<=Math.floor((Math.max(x,u)+18)/cell);a++)
        for(let b=Math.floor((Math.min(z,v)-18)/cell);b<=Math.floor((Math.max(z,v)+18)/cell);b++){
          const k=code(a,b);
          if(!sections.has(k))sections.set(k,[]);
          sections.get(k).push(segment);
        }
    }
  }
  function verge(x,z,nameOnly=false,profile=null){
    let d=99,nearest;
    const local=sections.get(code(Math.floor(x/cell),Math.floor(z/cell)));
    if(local)for(const edge of local){
      const dx=x-edge.x,dz=z-edge.z;
      const t=Math.max(0,Math.min(1,(dx*edge.dx+dz*edge.dz)/edge.sq));
      const gap=Math.sqrt((dx-t*edge.dx)**2+(dz-t*edge.dz)**2)-edge.width;
      if(gap<d){d=gap;nearest=edge;}
    }
    if(profile)profile.edge=nearest;
    return nameOnly?(d<2.5?nearest?.name:undefined):d;
  }
  const sites=[...west.sites.values()].filter(a=>a.id!=='bridge0');
  function clearing(x,z,r=60){
    let sq=r*r;
    for(const a of sites)sq=Math.min(sq,(a.x-x)**2+(a.z-z)**2);
    return Math.sqrt(sq);
  }
  const veg=west.stands.filter(p=>verge(p.x,p.z)>Math.max(1.6,p.size[0]*(p.mesh==='Cut bank'?5.02:.98)));
  function put(mesh,x,z,yaw=0,size=1,dy=0){
    const p={mesh,x,y:land.ground(x,z)+dy,z,yaw,west:true,fixed:true,size:[size,size,size]};
    veg.push(p);return p;
  }
  // Fill the margins of the roads, leaving the surveyed pasture between
  // groups. Each copse is deterministic from every direction of approach.
  for(const [key] of sections){
    const i=((key+2048)&4095)-2048,j=(key-i)/4096;
    for(let a=i*4;a<i*4+4;a++)for(let b=j*4;b<j*4+4;b++){
      const x=8*(a+random(a,b)),z=8*(b+random(b,a-4)),k=land.index(x,z);
      const d=verge(x,z);
      if(!west.inWest(x,z)||d<1.6||d>18||land.bank[k]<12||land.deck(x,z)!=null||clearing(x,z)<22)continue;
      const green=land.zone(x,z).id==='greenhollow',deep=land.zone(x,z).id==='whisperwood';
      const shade=.41*Math.cos(x*.023+z*.011)+.34*Math.sin(z*.036-x*.019)+.26*Math.sin(x*.107+z*.157);
      const h=random(a-55,b+137),s=random(b-71,a+110);
      const chance=(green?.156:deep?.69:.52)+shade*(green?.26:.48);
      if(h<chance){
        let key='Oak';
        if(deep)key=s<.37?'Cedar':'Woodland oak';
        else if(!green)key=s<.17?'Oak':'Silver birch';
        else if(s<.19)key='Apple tree';
        const scale=(.796+random(b-31,a)*.88)*(green?.93:deep?1.36:1.04);
        put(key,x,z,s*360,scale,-.108*scale);
      }else if(random(b+37,a)<.131){
        const scale=.462+1.788*s;
        put('Mossy boulder',x,z,h*360,scale,-.16*scale);
      }
    }
  }
  // Frame each clearing with uneven groups. Keep sight lines along the
  // entrance lanes, and leave the meadow outside the settlement open.
  for(const {id,x,z} of sites){
    const zone=land.zone(x,z).id,green=zone==='greenhollow',deep=zone==='whisperwood';
    const count=deep?58:green?24:36;
    for(let i=0;i<count;i++){
      const a=i*2.4+random(x,i)*.29,r=20+random(i,z)*24;
      const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      const h=random(z-37,i),s=random(i-3,x+27);
      if(verge(u,v)<2.3||!west.inWest(u,v)||land.bank[land.index(u,v)]<8)continue;
      if(green&&id!=='wagon'&&Math.sin(a*3.13)>.07)continue;
      if(id==='wagon'&&u>x+8&&v>z-4)continue;
      const name=deep?(h<.26?'Cedar':'Woodland oak'):green?(h<.35?'Apple tree':'Oak'):'Silver birch';
      const k=(.71+.88*s)*(deep?1.41:1.03);
      put(name,u,v,h*360,k,-.098*k);
    }
  }
  // Landmark clusters break up the long hauls. Place each work yard on a
  // level shoulder. Its open side faces the road in both travel directions.
  const selected=new Set(),stations=[
    [156,1,'timber'],[362,-1,'orchard'],[1109,1,'timber'],[1478,-1,'rest'],
    [2154,-1,'indigo'],[2776,-1,'indigo'],[3740,1,'birch'],[5813,1,'indigo'],
    [6642,-1,'rest'],[6930,1,'cedar'],[7643,1,'stone']
  ];
  for(const [mark,sign,kind] of stations){
    for(let offset=0;offset<=68;offset+=4){
      const a=path.point(mark+offset),b=path.point(mark+offset+1);
      const angle=Math.atan2(b.z-a.z,b.x-a.x)+(sign<0?Math.PI:0);
      const c=Math.cos(angle),s=Math.sin(angle);
      const x=a.x-s*7.7,z=a.z+c*7.7;
      if(!west.inWest(x,z)||land.bank[land.index(x,z)]<12||verge(x,z)<3.5||
        Math.max(Math.abs(land.ground(x+3,z)-land.ground(x-3,z)),
          Math.abs(land.ground(x,z+3)-land.ground(x,z-3)))>.91)continue;
      const place=(mesh,u,v,turn=0,k=1)=>{
        const px=x+c*u-s*v,pz=z+c*v+s*u;
        if(verge(px,pz)<1.9)return;
        const p=put(mesh,px,pz,180-angle*180/Math.PI+turn,k);
        p.station=true;
        selected.add(p);
      };
      if(kind==='timber'){
        place('Log pile',-2,.35);place('Chopping block',.66,-.24,-22);
        place('Hay cart',3.24,.47,21);place('Oak',-4.9,1.81,30,1.28);
      }else if(kind==='orchard'){
        for(let i=-1;i<=1;i++){
          place('Split rail',i*3.71,0);place('Apple tree',i*4.74,2.54,i*117,1.13);
        }
        place('Lost basket',-1,-1.15);place('Hay cart',7,1.36,45);
      }else if(kind==='rest'){
        place('Torn shelter',-1.6,1.55,11);place('Supply barrel',2.71,-.89);
        place('Bench',1.45,-1.21,-17);place('Lantern',3.89,-1.18,30);
      }else if(kind==='indigo'){
        place('Indigo rack',0,.52,8);
        place('Silver birch',-2.95,.49,71,1.31);place('Lost basket',1.6,-.6);
      }else if(kind==='cedar'||kind==='stone'){
        for(const t of [-1,1])place('Cedar',t*3.6,.02,t*101,1.39);
        if(kind==='stone')place('Lintel',0,1);
        else {place('Lantern',1.81,-.43,5);place('Bench',0,0,9);}
      }else{
        place('Silver birch',-3,.17,31,1.17);place('Silver birch',1.9,1.28,-63,1.37);
        place('Mossy boulder',.12,.15,26,1.72);
        place('Lost basket',-1.42,-.45,62);
      }
      break;
    }
  }
  const extra=[...selected];
  const plants=veg.filter(p=>selected.has(p)||!extra.some(a=>(a.x-p.x)**2+(a.z-p.z)**2<6.25));
  fillWoodland(map,land,west,plants,verge,clearing,random);
  // Use the new silhouettes in groups according to the slope and exposure.
  // Keep the density, old sites and the low brush beneath existing stands.
  for(const p of plants){
    if(p.shrub||p.station||clearing(p.x,p.z,27)<26)continue;
    const {x,z,mesh}=p,k=random(Math.floor(x*8),Math.floor(z*8));
    const fold=.5+.24*Math.cos(x*.033+z*.044)+.26*Math.sin(x*.066-z*.023);
    let scale=1;
    const wet=land.bank[land.index(x,z)]<88;
    if(wet&&(mesh==='Oak'||mesh==='Silver birch')&&k<.58&&verge(x,z)>4.4){
      p.mesh='Bank willow';scale=.926;
    }else if(wet&&mesh==='Mossy boulder'&&k<.71&&p.size[0]>.96&&verge(x,z)>3.9){
      p.mesh='River stones';scale=.735;
    }else if(mesh==='Cedar'&&p.y>92&&k>.56+.34*fold&&verge(x,z)>3.6){
      // A prevailing wind links the pines on an exposed slope.
      p.mesh='Bent pine';scale=.88;p.yaw=-28+57*fold+23*(k-.5);
    }else if(mesh==='Oak'&&k<.16+.42*fold&&verge(x,z)>2.7){
      p.mesh='Pasture oak';scale=.83;
    }else if(mesh==='Cedar'&&k<.19+.44*fold){
      p.mesh='Terrace cedar';scale=.82;
    }else if(mesh==='Silver birch'&&k<.1+.53*fold){
      p.mesh='River birch';scale=.86;
    }else if(mesh==='Mossy boulder'&&p.size[0]>1.31&&verge(x,z)>3.7&&k<.48){
      p.mesh='Moss slab';scale=.84;
    }else if(mesh==='Cut bank'&&k<.77){
      p.mesh=land.zone(x,z)?.id==='greenhollow'?'Sun shelf':'Lichen tor';
      scale=1.36;
    }else continue;
    p.size=p.size.map(s=>s*scale);
    p.y=land.ground(x,z)-.13*p.size[1];
  }
  // One pattern for the distant ground pigment and the height and colour
  // of the grass up close. The bends run across the rolling fields.
  function swath(x,z){
    return .5+.27*Math.sin(.085*x+.158*z+1.4*Math.sin(.076*z-.029*x))+
      .16*Math.sin(.071*x-.092*z)+.07*Math.cos(.37*x+.43*z);
  }
  return {plants,verge,clearing,width,swath,roads};
}

// Grow into holes between the surveyed stands. A three-second run is 42 m.
// Keep the middle of a gap within about half that distance of a tree, with
// more space in the hay meadows and smaller openings under cedars.
function fillWoodland(map,land,west,plants,verge,clearing,hash){
  const bins=new Map(),key=(x,z)=>Math.floor(x/28)+4096*Math.floor(z/28);
  function index(p){
    const k=key(p.x,p.z);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(p);
  }
  for(const p of plants)index(p);
  for(const p of west.placed)if(west.canopies.has(p.mesh))index(p);
  function room(x,z,gap){
    const k=key(x,z);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const local=bins.get(k+i+4096*j);
      if(!local)continue;
      for(const p of local){
        const d=west.canopies.has(p.mesh)?gap:p.mesh==='Cut bank'?4*p.size[0]:2.6;
        if((p.x-x)**2+(p.z-z)**2<d*d)return false;
      }
    }
    return true;
  }
  function dry(x,z){
    const k=land.index(x,z);
    return west.inWest(x,z)&&land.coast[k]>=28&&land.bank[k]>=12&&land.deck(x,z)==null&&
      verge(x,z)>2.6&&clearing(x,z,22)>=22&&land.ground(x,z)>land.sea(x,z)&&
      Math.hypot(land.ground(x+2,z)-land.ground(x-2,z),land.ground(x,z+2)-land.ground(x,z-2))<2.35;
  }
  function place(mesh,x,z,yaw,s,sink){
    const p={mesh,x,z,y:land.ground(x,z)-sink*s,yaw,size:[s,s,s],fixed:true,west:true};
    plants.push(p);index(p);
    return p;
  }
  // Visit the four quarters of each map cell on separate passes so new
  // groves don't line up with either the roads or the survey grid.
  const cells=[],step=map.step;
  for(let x=-map.half;x<map.half;x+=step)for(let z=-map.half;z<map.half;z+=step){
    if(west.inWest(x,z))cells.push([x,z]);
  }
  for(let pass=0;pass<4;pass++)for(const [a,b] of cells){
    const q=(pass+Math.floor(4*hash(a,b)))%4,i=a+pass,j=b-pass;
    const x=a+((q&1)+hash(i+53,j))*.5*step,z=b+((q>>1)+hash(j-93,i))*.5*step;
    const id=land.zone(x,z).id,green=id==='greenhollow',deep=id==='whisperwood';
    const meadow=.5+.28*Math.sin(x*.035+z*.012)+.22*Math.cos(z*.048-x*.021);
    const spacing=green?14+10*meadow:deep?10+6*meadow:16+6*meadow;
    if(!room(x,z,spacing)||!dry(x,z))continue;
    const h=hash(i-73,j),s=hash(j+93,i);
    const species=green?(h<.24?'Apple tree':'Oak'):deep?(h<.43?'Cedar':'Woodland oak'):'Silver birch';
    const scale=(.84+.59*s)*(deep?1.21:1);
    place(species,x,z,360*hash(i,j+12),scale,.16);
    // Younger companions prefer sheltered pockets. Leave field trees alone.
    if(hash(j-124,i)<.58-meadow*.55){
      const angle=6.283*hash(i+37,j),r=5.2+hash(j,i)*4;
      const u=x+r*Math.cos(angle),v=z+r*Math.sin(angle);
      if(land.zone(u,v)?.id===id&&room(u,v,5)&&dry(u,v))
        place(deep?'Cedar':green?'Apple tree':species,u,v,360*s,.67+h*.39,.17);
    }
  }
  // Short seams of exposed stone in the grass, with a broken run of split
  // rail on some gentle contours in the farm country around Brackenford.
  for(const [a,b] of cells){
    const x=a+hash(a+43,b)*step,z=b+hash(b,a-37)*step;
    const green=land.zone(x,z).id==='greenhollow';
    if(hash(b+614,a)>(green?.32:.23)||!room(x,z,3)||!dry(x,z))continue;
    const angle=hash(b-31,a)*Math.PI,c=Math.cos(angle),s=Math.sin(angle);
    const big=.97+hash(a+73,b)*1.37;
    const outcrop=place('Mossy boulder',x,z,-angle*180/Math.PI,big,.19);
    outcrop.size[1]*=.85+.51*hash(a-71,b);
    outcrop.roll=hash(b,a-77)*27-13.5;
    for(const sign of [-1,1]){
      const t=hash(a+sign,b-83),r=big*(.68+.74*t);
      const u=x+sign*c*r+s*t,v=z+sign*s*r-c*t;
      if(dry(u,v))place('Mossy boulder',u,v,360*t,big*(.28+.31*t),.24);
    }
    if(!green||hash(a,b+347)>.18)continue;
    const dx=land.ground(x+2,z)-land.ground(x-2,z),dz=land.ground(x,z+2)-land.ground(x,z-2);
    const turn=Math.atan2(-dx,dz),cx=Math.cos(turn),sz=Math.sin(turn);
    for(let n=0;n<3;n++){
      const d=big+1.95+n*3.81,u=x+cx*d,v=z+sz*d;
      if(!dry(u,v)||!room(u,v,2.6)||verge(u,v)<4.5||
        Math.abs(land.ground(u+cx*2,v+sz*2)-land.ground(u-cx*2,v-sz*2))>.18)break;
      place('Split rail',u,v,-turn*180/Math.PI,1,.073);
    }
  }
  // Reuse the simplified oak crowns as low brush, burying the trunk.
  // These have no collision. They grow in groups at the foot of a larger
  // tree or outcrop and leave long views across the middle of a meadow.
  const sources=plants.length;
  for(let n=0;n<sources;n++){
    const p=plants[n],rock=p.mesh==='Mossy boulder';
    if(rock?p.size[0]<1.3:!west.canopies.has(p.mesh))continue;
    const a=Math.floor(p.x*4),b=Math.floor(p.z*4),deep=land.zone(p.x,p.z)?.id==='whisperwood';
    if(hash(a,b+918)>(rock?.54:deep?.42:.26))continue;
    const theta=hash(a-238,b)*6.283,r=rock?p.size[0]+.45:2.7;
    const count=1+Math.floor(3*hash(b+861,a));
    for(let q=0;q<count;q++){
      const x=p.x+Math.cos(theta+q*.69)*r,z=p.z+Math.sin(theta+q*.69)*r;
      if(!dry(x,z))continue;
      const h=hash(a+q,b-812),s=(.18+.16*h)*(1-.15*q);
      plants.push({mesh:deep?'^Woodland oak':'^Oak',x,y:land.ground(x,z)-2.14*s,z,
        yaw:360*hash(b+q,a-513),size:[s,s*.61,s*.91],fixed:true,west:true,shrub:true});
    }
  }
}
if(typeof module!=='undefined')module.exports=westernRoadside;
