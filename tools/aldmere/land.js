// Baseline elevation, relief, turf colour, canopy, trees per hectare, outcrop.
const habitats={
  greenhollow:[78,30,'91b94e','Oak',64], brine:[7,6,'cbd9b8','Palm',7],
  millbrook:[18,15,'aaca66','Oak',18],goldenreach:[132,30,'dfb547','Copper',7],
  wreckers:[206,127,'899766','Fir',19],longstrand:[12,11,'c7c875','Palm',27],
  vesper:[123,12,'735863','Cypress',13,'Basalt'],cairnmoor:[129,31,'927055','Cypress',15,'Basalt'],
  greymist:[147,75,'829b89','Fir',39],rift:[199,90,'686873','Fir',11,'Basalt'],
  rimewatch:[323,195,'d4e4e6','FrostFir',6,'Ice'],amberleaf:[169,44,'b89443','Copper',90],
  frostpeak:[312,112,'d8e6f4','FrostFir',27,'Ice'],russet:[274,68,'b26340','Fir',12],
  hrimstead:[234,47,'97a27e','Fir',19],pinehollow:[267,102,'688562','Fir',95],
  copper:[74,51,'b5a15b','Copper',27],stonegrave:[466,31,'c6d9e7','FrostFir',9,'Ice'],
  giantsteps:[243,120,'a19b75','Fir',14],chalk:[164,52,'d5cdab','Cypress',12],
  whisperwood:[95,42,'527b40','Elder',107],ashfall:[103,45,'776766',null,0,'Basalt'],
  cinder:[198,133,'684642',null,0,'Basalt'],sulphur:[123,75,'c2ac57',null,0,'Sandstone'],
  redrock:[129,108,'ce7641',null,0,'Sandstone'],mirefen:[13,11,'78894b','Cypress',44],
  canopy:[52,41,'51904b','Palm',86],nightwood:[84,32,'354f4c','Elder',123,'Basalt'],
  quartz:[91,79,'84ac83','Palm',20,'Ice'],blackwater:[12,9,'465c3a','Cypress',67],
  brightwater:[22,16,'76b069','Oak',29],meadows:[91,34,'afd064','Oak',27],
  bellhaven:[106,7,'beac7e','Cypress',9],silk:[68,31,'85b675','Birch',84],
  keys:[10,8,'bacc70','Palm',36],saltwind:[6,5,'cfce70','Palm',36],
  obsidian:[156,135,'504751',null,0,'Basalt'],loam:[49,29,'7f9b59','Mushroom',59]
};
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t),t*t*(3-2*t));
function hash(x,z){
  let h=Math.imul(x,283923481)^Math.imul(z,593862577);
  h=Math.imul(h^(h>>>16),2146121005);
  return ((h^(h>>>15))>>>0)/4294967296;
}
function noise(x,z,period){
  const u=Math.floor(x/=period),v=Math.floor(z/=period),t=ease(x-u);
  return mix(mix(hash(u,v),hash(u+1,v),t),mix(hash(u,v+1),hash(u+1,v+1),t),ease(z-v));
}
function makeLand(map,anchors,trails=[]){
  const H=map.half,step=map.step/2,n=2*map.n+1,len=n*n;
  const cells=Uint8Array.from(atob(map.cells),c=>c.charCodeAt(0));
  const field=(init=0)=>new Float32Array(len).fill(init);
  const height=field(),water=field(),coast=field(800),rough=field(),road=field(999),bank=field(999);
  const index=(x,z)=>clamp(Math.round((x+H)/step),0,n-1)+n*clamp(Math.round((z+H)/step),0,n-1);
  function zone(x,z){
    if(x < -H || z < -H || x>=H || z>=H)return;
    return map.zones[cells[Math.floor((x+H)/map.step)+map.n*Math.floor((z+H)/map.step)]-1];
  }
  function sample(array,x,z){
    const u=clamp((x+H)/step,0,n-1.001), v=clamp((z+H)/step,0,n-1.001);
    const i=Math.floor(u)+n*Math.floor(v),a=u%1,b=v%1;
    return a+b<=1 ? array[i]*(1-a-b)+array[i+1]*a+array[i+n]*b :
      array[i+n+1]*(a+b-1)+array[i+n]*(1-a)+array[i+1]*(1-b);
  }
  const ground=(x,z)=>sample(height,x,z),sea=(x,z)=>sample(water,x,z);
  function around(x,z,r,visit){
    const X=Math.round((x+H)/step),Z=Math.round((z+H)/step),k=Math.ceil(r/step);
    for(let v=Math.max(0,Z-k);v<=Math.min(n-1,Z+k);v++)
      for(let u=Math.max(0,X-k);u<=Math.min(n-1,X+k);u++){
        const d=Math.hypot(u*step-H-x,v*step-H-z);
        if(d<=r)visit(u+v*n,d);
      }
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*step-H,z=j*step-H,k=i+j*n,reg=zone(x,z);
    if(!reg){coast[k]=0;continue;}
    const [base,range]=habitats[reg.id];
    height[k]=base;
    rough[k]=range*((noise(x,z,281)-.5)*1.48+(noise(x,z,107)-.5)*.51+(noise(x,z,42)-.5)*.21);
  }
  // Two passes give a continuous inland distance on every island and inlet.
  for(const d of [1,-1]){
    for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
      const k=d===1?i+j*n:len-1-i-j*n;
      coast[k]=Math.min(coast[k],coast[k-d]+step,coast[k-d*n]+step,
        coast[k-d*n+1]+step*1.414,coast[k-d*n-1]+step*1.414);
    }
  }
  const temp=field();
  function smooth(a,r){
    for(let j=0;j<n;j++){
      let total=0;
      for(let i=-r;i<=r;i++)total+=a[j*n+Math.max(i,0)];
      for(let i=0;i<n;i++){
        temp[i+j*n]=total/(2*r+1);
        total+=a[Math.min(n-1,i+r+1)+j*n]-a[Math.max(0,i-r)+j*n];
      }
    }
    for(let i=0;i<n;i++){
      let total=0;
      for(let j=-r;j<=r;j++)total+=temp[i+n*Math.max(0,j)];
      for(let j=0;j<n;j++){
        a[i+j*n]=total/(2*r+1);
        total+=temp[i+n*Math.min(n-1,j+r+1)]-temp[i+n*Math.max(0,j-r)];
      }
    }
  }
  // Diffuse inland heights without dragging northern cliffs down to sea level.
  const mask=field();
  for(let i=0;i<len;i++)mask[i]=coast[i]?1:0;
  for(let t=0;t<3;t++){smooth(height,13);smooth(mask,13);smooth(rough,1);}
  for(let k=0;k<len;k++)if(coast[k])height[k]=Math.max(3,height[k]/mask[k]+rough[k]);
  const ridges=[
    [[-1960,-850],[-1730,-1780],[-1240,-2180],[-530,-2350],[210,-1820],[560,-1160]],
    [[560,-1160],[1240,-1340],[1760,-1810],[2090,-2290],[2580,-2440],[2800,-2160],[2710,-1720],[2250,-1550],[1760,-1810]],
    [[560,-1160],[900,-190],[1280,370],[1490,720]],
    [[-4930,-5390],[-4180,-5500],[-3440,-5500],[-3020,-4760]]
  ];
  const raised=field();
  ridges.forEach((line,j)=>{
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],steps=Math.ceil(Math.hypot(u-x,v-z)/65);
      for(let t=0;t<steps;t++){
        const a=t/steps,r=j===1?390:318;
        const peak=(j===1&&i>2?655:243)*(hash(i*79+t,j)*.4+.62);
        around(mix(x,u,a),mix(z,v,a),r,(k,d)=>raised[k]=Math.max(raised[k],peak*(1-d/r)**1.39));
      }
    }
  });
  for(let k=0;k<len;k++)height[k]+=raised[k];
  // The High Pass cuts the southern lip of the Frostpeak bowl.
  around(2300,-1620,416,(k,d)=>height[k]-=raised[k]*.78*ease(1-d/416));
  around(570,-1290,610,(k,d)=>height[k]+=d<115?228+d*1.18:364*(1-(d-115)/495));
  // Blend shore types through the headlands. Inland mountain heights must
  // remain independent of the distance-field cutoff.
  const cliff=rough;
  for(let k=0;k<len;k++)cliff[k]=zone((k%n)*step-H,Math.floor(k/n)*step-H)?.steep?1:0;
  smooth(cliff,9);smooth(cliff,6);
  for(let k=0;k<len;k++){
    const d=coast[k];
    if(!d){height[k]=-2.5;continue;}
    const rise=height[k],sand=Math.min(rise*ease(d/205),.15+d*.057+Math.max(0,d-76)*.52);
    const beach=mix(sand,rise,ease((d-115)/280));
    const headland=rise*(.14+.86*ease(d/86));
    height[k]=mix(beach,headland,ease(cliff[k]*2));
  }
  smooth(height,1);
  // Distance to the actual surveyed polylines, including tapering deltas.
  function trace(points,fn){
    let total=0;
    const dist=[0];
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[x,z]=points[i];
      dist.push(total+=Math.hypot(x-u,z-v));
    }
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[x,z]=points[i],count=Math.ceil((dist[i]-dist[i-1])/5);
      for(let j=0;j<count;j++){
        const f=j/count;
        fn(mix(u,x,f),mix(v,z,f),mix(dist[i-1],dist[i],f)/total);
      }
    }
  }
  // Preserve the planner centre and heading. Ease the approach curve onto
  // the straight span before drawing or grading the road underneath it.
  for(const b of map.bridges){
    const c=Math.cos(b.angle),s=Math.sin(b.angle);
    const road=map.roads.find(r=>r.name===b.road);
    road.points=road.points.map(([x,z])=>{
      const dx=x-b.x,dz=z-b.y,along=dx*c+dz*s,cross=dz*c-dx*s;
      if(Math.abs(cross)>95)return [x,z];
      const correction=cross*(1-ease((Math.abs(along)-b.length/2-14)/105));
      return [x+correction*s,z-correction*c];
    });
  }
  for(const r of [...map.roads,...trails])trace(r.points,(x,z)=>around(x,z,32,(i,d)=>road[i]=Math.min(road[i],d)));
  const graded=height.slice();smooth(graded,15);smooth(graded,14);
  for(let i=0;i<len;i++)if(road[i]<32&&coast[i]>38)
    height[i]=mix(height[i],graded[i],.93*ease((32-road[i])/23)*ease((coast[i]-38)/59));
  // Junction elevations match on both branches. The northern outlet drops at the cliff.
  const levels={Blackrift:[157,111],Greymist:[111,72],Brackenford:[59,0],Blackwater:[9,0],
    'White Scar':[127,23],Pearldown:[23,8],Rainveil:[37,0],Vinewatch:[42,15],
    Brightwater:[19,8],Millbrook:[8,0],'East delta':[8,0],Frostpeak:[211,0]};
  for(const r of map.rivers){
    const [start,end]=levels[r.name];
    trace(r.points,(x,z,t)=>{
      const w=mix(r.width,r.endWidth||r.width,t)/2;
      const level=mix(start,end,t);
      around(x,z,w+114,(k,d)=>{
        const b=d-w;
        if(b<bank[k]){bank[k]=b;water[k]=level;}
      });
    });
  }
  for(let i=0;i<len;i++){
    const d=bank[i];
    if(d>112||!coast[i]){water[i]=0;continue;}
    const h=water[i];
    if(d<0)height[i]=h+Math.max(-5,d*.31);
    else height[i]=mix(h+Math.min(d*.24,3.8),Math.max(height[i],h+1),ease(d/110));
    if(d>12)water[i]*=1-ease((d-12)/94);
  }
  // A level deck across the channel, feathered abutments on both banks.
  for(const b of map.bridges){
    b.deck=sea(b.x,b.y)+(b.river==='Blackrift'?28:5);
    const c=Math.cos(b.angle),s=Math.sin(b.angle);
    around(b.x,b.y,b.length/2+187,(k,d)=>{
      const x=(k%n)*step-H-b.x,z=Math.floor(k/n)*step-H-b.y;
      const end=Math.abs(x*c+z*s)-b.length/2,offset=Math.abs(z*c-x*s);
      const approach=Math.hypot(Math.max(0,end),offset);
      if(end<0){
        const cut=b.deck-Math.min(12,-end*.21);
        height[k]=mix(height[k],Math.min(cut,height[k]),1-ease((offset-15)/68));
      }
      if(bank[k]<4||end<-44)return;
      const ramp=1-ease((approach-19)/161);
      height[k]=mix(height[k],b.deck,ramp*ease((end+44)/27));
    });
  }
  // Greenhollow. Long shoulders enclose the grain fields. Leave a low
  // saddle at the cart road and a second gap where the south path bends
  // out of sight. These are real contours, shared with the collision grid.
  // [east, south, half length, half depth, bearing, lift] in metres.
  const shoulders=[
    [-5651,-3688,157,92,-42,33],[-5571,-3649,89,52,22,10],
    [-5547,-3774,117,63,-23,3],[-5434,-3751,87,68,31,16],
    [-5374,-3663,123,73,-36,25],[-5245,-3642,123,77,-14,31],
    [-5244,-3577,47,24,17,7.19],[-5160,-3641,101,64,43,17],[-5054,-3622,89,60,-4,21],
    [-5603,-3514,151,82,-64,21],[-5664,-3368,94,83,-52,32],
    [-5587,-3339,133,57,51,13],[-5369,-3470,113,73,-19,17],
    [-5313,-3368,136,87,-41,32],[-5376,-3294,103,63,38,10],
    [-5552,-3140,97,46,74,15],[-5398,-3093,144,61,-56,20],
    [-5630,-2956,133,82,46,26],[-5337,-2862,146,77,-47,27],
    [-5413,-2695,93,64,29,10],[-5174,-2921,141,96,39,23],
    [-5076,-2847,95,49,-18,13],[-4991,-2701,119,75,53,24]
  ];
  for(const [x,z,w,d,a,lift] of shoulders){
    const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);
    around(x,z,Math.max(w,d),(k,r)=>{
      const u=(k%n)*step-H-x,v=Math.floor(k/n)*step-H-z;
      const t=Math.hypot((c*u-s*v)/w,(s*u+c*v)/d);
      if(t>=1||coast[k]<42||bank[k]<33) return;
      const taper=ease((coast[k]-42)/70)*ease((bank[k]-33)/80);
      height[k]+=lift*ease(1-t)*taper;
    });
  }
  // Level the foundations, leaving the field on the other side of the
  // wall sloping. The stone plinths can take up the last few centimetres.
  for(const [x,z,radius=12] of [[-5504,-3698],[-5400.24,-3582.75],
      [-5490,-3450,19],[-5450,-3450,18],[-5130,-3550,10],[-5280,-3490,20]]){
    const y=ground(x,z);
    around(x,z,radius+16,(k,r)=>height[k]=mix(y,height[k],ease((r-radius)/16)));
  }
  for(const a of anchors){
    const shore=['quay','landing','copperquay','saltwind'].includes(a.id);
    const floor=shore?.95:Math.max(ground(a.x,a.z),sea(a.x,a.z)+1);
    around(a.x,a.z,a.r+48,(k,d)=>{
      if(shore&&!coast[k])return;
      height[k]=mix(height[k],floor,1-ease((d-a.r-5)/43));
    });
  }
  // Grade each pass along its direction of travel. Cut down steep sections
  // from both ends, preserving the surveyed crossing and settlement levels.
  const pad=mask.fill(0);
  for(const a of anchors)around(a.x,a.z,a.r+5,k=>pad[k]=1);
  for(const b of map.bridges)around(b.x,b.y,b.length/2+21,k=>pad[k]=1);
  for(const r of map.roads){
    const path=[];
    trace(r.points,(x,z)=>path.push({x,z,h:ground(x,z)}));
    for(let pass=0;pass<2;pass++){
      path.reverse();
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i];
        b.h=Math.min(b.h,a.h+.54*Math.hypot(b.x-a.x,b.z-a.z));
      }
    }
    for(const {x,z,h} of path){
      if(ground(x,z)<h+.24)continue;
      around(x,z,76,(k,d)=>{
        if(pad[k]||bank[k]<9||coast[k]<34)return;
        height[k]=Math.min(height[k],h+.51*d+.006*d*d);
      });
    }
  }
  const docks=anchors.filter(a=>a.parts.some(p=>p.level));
  function deck(x,z){
    for(const a of docks)for(const p of a.parts)if(p.level&&Math.abs(x-p.x)<2.57&&Math.abs(z-p.z)<2.62)return .95;
    for(const b of map.bridges){
      if(Math.abs(x-b.x)+Math.abs(z-b.y)>b.length)continue;
      const c=Math.cos(b.angle),s=Math.sin(b.angle),dx=x-b.x,dz=z-b.y;
      if(Math.abs(dx*c+dz*s)<=b.length*.5+.4&&Math.abs(dz*c-dx*s)<4.71)return b.deck+.16;
    }
  }
  return {zone,ground,sea,deck,index,road,bank,coast,step,n,water,height};
}
if(typeof module!=='undefined')module.exports=Object.assign(makeLand,{hash});
