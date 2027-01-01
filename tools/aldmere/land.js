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
  const brook=hollowbrook();
  brook.lane.fit(map.roads.find(r=>r.name==='Wagon track'));
  return {zone,ground:brook.refine(ground),sea:(a,b)=>brook.water(a,b)||sea(a,b),
    deck:(a,b,from)=>brook.deck(a,b,from)??deck(a,b),index,road,bank,coast,step,n,water,height,brook};
}

// The same little watershed is sampled in the game, trials, map and
// walking preview. Each knot gives an offset and wetted half-width in metres.
// The two-metre lattice deliberately matches the player's collision surface.
function hollowbrook(){
  const x=-5452.36,z=-3332,heading=-4.5,deckY=65.59;
  // One socket for the timbers, the rail and the surface underfoot.
  const bridge=[1.71,1.16,1.58];
  const knots=[[23,5.6,1.3],[18,6.1,2.38],[12.5,4.31,1.91],[9.1,2.9,1.87],
    [6.8,2.26,3.95],[4.3,.96,3.67],[.3,.03,3.54],[-4,.36,3.38],
    [-9,1.33,2.87],[-14,-.27,2.91],[-18,-4.58,2.33],[-18.6,-10,1.88],
    [-20.4,-13.1,1.92],[-25,-15.7,2.65],[-29.12,-19.57,2.094],[-31,-26.91,2.36],
    [-34.4,-32.8,1.74],[-40.3,-35.6,2.45],[-43.37,-39.42,3.12],
    [-44,-44.75,5.38],[-48.97,-49.74,7.276],[-54.9,-51,4.61]];
  const spans=knots.slice(1).map(([a,b,r],i)=>{
    const [u,v,w]=knots[i],dx=a-u,dz=b-v;
    return {u,v,w,dx,dz,dr:r-w,q:1/(dx*dx+dz*dz)};
  });
  const inReach=(a,b)=>a>x-66&&a<x+65&&b>z-65&&b<z+29;
  const cap=t=>t<0?0:t>1?1:t;
  const ease=t=>(t=cap(t),t*t*(3-2*t));
  function bank(a,b){
    if(!inReach(a,b))return 1000;
    const u=a-x,v=b-z;
    let gap=1e3;
    for(const p of spans){
      const dx=u-p.u,dz=v-p.v;
      if(Math.abs(dx)>20||Math.abs(dz)>20)continue;
      const t=cap((p.dx*dx+p.dz*dz)*p.q);
      const h=dx-t*p.dx,k=dz-t*p.dz;
      gap=Math.min(gap,Math.sqrt(h*h+k*k)-p.w-p.dr*t);
    }
    return gap;
  }
  function stage(a,b){
    const u=a-x,v=b-z;
    const downstream=Math.max(0,-u-.63*v);
    // A lip above the crossing, a small fall, two shallow riffles,
    // then a nearly still watering pool in the scoop below the pens.
    return 65.044+1.54*ease((u-7.23)/1.92)+.839*ease((u-10.4)/14.6)
      -.46*ease(downstream/14.24)-.294*ease((downstream-8.73)/3.12)
      -.61*ease((downstream-12.31)/21.59)-.48*ease((downstream-38.26)/2.54)
      -.873*ease((downstream-37.3)/30.56);
  }
  const sin=Math.sin(heading*Math.PI/180),cos=Math.cos(heading*Math.PI/180);
  // A second crossing to the flowers below the spring. The tops of
  // the exposed shingle use the same coordinates as the Blender stones.
  const stones=[[3.621,-2.65,1.04,17,.088],[3.97,-1.76,1.07,-23,.097],[4.17,-.829,.974,41,.127],
    [4.288,.108,.92,78,.083],[4.4,1.119,1.131,-31,.117],[4.638,2.162,.879,41,.065],
    [4.828,3.065,.98,73,.147],[5.16,4.037,1.062,-71,.177],[5.22,4.981,.974,28,.208]];
  function deck(a,b,from){
    if(from!=null&&hoist.near(a,b,5))return highHoist(a,b,from);
    if(from!=null&&tower.near(a,b,5))return highTower(a,b,from);
    if(from!=null&&watch.near(a,b,18))return highWatch(a,b,from);
    if(from!=null&&log.near(a,b,11))return highPath(a,b,from);
    if(from!=null&&arch.near(a,b,19))return highRace(a,b,from);
    const dx=a-x,dz=b-z;
    if(dx>2.85&&dx<5.98&&dz>-3.47&&dz<5.73){
      for(const [u,v,k,,h] of stones)if((dx-u)**2+(dz-v)**2<(.581*k)**2)return stage(x+u,z+v)+h;
    }
    if(Math.abs(dx)>2.6||Math.abs(dz)>5.22)return;
    const u=Math.abs(dx*cos-dz*sin)/bridge[0],v=Math.abs(dx*sin+dz*cos)/bridge[2];
    if(u<1.173&&v<3.12)return deckY-.088*bridge[1]*ease((v-2.5)/.62);
  }
  // Carve a traversable bench across the natural 1 in 2 cross-slope.
  // Keep the rise along the path and feather into the untouched flanks.
  const ridge={x:-5001.08628,z:-2721.39381,turn:-40.02248};
  const rc=Math.cos(ridge.turn*Math.PI/180),rs=Math.sin(ridge.turn*Math.PI/180);
  const onRidge=(a,b)=>Math.abs(a-ridge.x)<56&&Math.abs(b-ridge.z)<56;
  function saddle(a,b,h){
    const dx=a-ridge.x,dz=b-ridge.z;
    const u=dx*rc-dz*rs,v=dx*rs+dz*rc;
    if(Math.abs(v)>48||u< -26||u>14)return h;
    const side=u+v*v*(.00416+.0000097*v);
    const blend=(1-ease((Math.abs(v)-22)/26))*(1-ease((Math.abs(side)-2.94)/10.53));
    const level=116.546-v*v*(.00655-.00000168*v*v)+side*.047;
    return h+(level-h)*blend;
  }
  // A low crown carries the split marker above the descending lane.
  // Leave the far tree on a separate, shallower shelf in the meadow.
  const mark=(a,b)=>Math.abs(a+4900)<33&&Math.abs(b+2957)<32;
  function pearBank(a,b,h){
    const u=a+4913.694,v=b+2949.257;
    const mound=1-ease((Math.hypot(u,v*.931)-1.732)/4.792);
    const rise=1-ease((Math.hypot(a+4892.992,(b+2961.617)*.831)-4)/12.6);
    return h+(1.156-.108*u+.054*v)*mound+rise*.629;
  }
  // Back the three excavations with the land they were cut into. Keep
  // their original thresholds level. A low lip holds a shallow pool
  // under the flume, away from the dry route to the sluice wheel.
  const ledges=[
    {x:-5390,z:-2375,h:13.33,skew:1},
    {x:-4730,z:-2100,h:11.86,skew:-1},
    {x:-5250,z:-1990,h:9.78,skew:-1}
  ];
  const spring=ledges[1],poolY=76.108;
  function cistern(a,b){
    const u=a-spring.x,v=b-spring.z;
    if(u< -24||u> -3||v< -.3||v>15)return 100;
    const west=(u+11.631)*.82,east=u+7.82;
    return Math.min(Math.hypot(west,v-6.426)-4.343,
      Math.hypot(east*.839,v-7.41)-2.892)+.268*Math.cos(.784*u+.524*v);
  }
  function apron(a,b){
    if(b< -2431||b> -1941||a> -4673||a< -5447)return;
    for(const ledge of ledges)
      if(Math.abs(a-ledge.x)<54&&b<ledge.z+42&&b>ledge.z-55)return ledge;
  }
  function hills(a,b,y){
    const ledge=apron(a,b);
    if(!ledge)return y;
    const u=a-ledge.x,v=b-ledge.z;
    const face=Math.abs(u),cross=1-ease((face-11)/41);
    const neck=ease((face-4)/13);
    const rise=1-ease((v+17-neck*(5.2+1.512*Math.sin(.356*u)))/11.673);
    const back=1-ease((-v-19)/33);
    const ledgeTop=ledge.h+1.317*Math.sin(.123*u-.146*v)+.681*Math.sin(.36*u+.098*v);
    const shoulder=1.916*ease((face-14)/18)*(1-ease((v-2)/16))*(.84+.43*Math.cos(.17*v+u*.181));
    y+=cross*back*(rise*ledgeTop+shoulder+ledge.skew*.09*u*rise);
    if(ledge===spring){
      const d=cistern(a,b);
      if(d<2.61)y+=(poolY-.626+.831*ease((d+1.263)/2.4)-y)*(1-ease((d-1)/1.61));
    }
    return y;
  }
  // Rotated working coordinates for surfaces that a player can pass both
  // over and under. Use the same origin for the survey and the meshes.
  function frame(x,z,turn){
    const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180);
    return {x,z,turn,loc:(u,v)=>[x+u*c+v*s,z-u*s+v*c],u:(a,b)=>(a-x)*c-(b-z)*s,v:(a,b)=>(a-x)*s+(b-z)*c,
      near:(a,b,r)=>Math.abs(a-x)<r&&Math.abs(b-z)<r};
  }
  // The crown and the road use one pivot. A column is solid below
  // the deck except in the two semicircular bores of the aqueduct.
  const arch=Object.assign(frame(-4943.06094,-2154.98258,-84.682),{
    y:87.354,walk:6.137,waterY:87.057,
    stone:{mesh:'Sun arch'},lip:{mesh:'High race'},ladder:{mesh:'Race ladder'}
  });
  function basin(u,v){
    if(u<3||u>19||v< -4||v>19)return 100;
    return Math.min(Math.hypot((u-8.787)*1.194,(v-4.478)*.714)-3.934,
      Math.hypot((u-11.582)*.892,(v-8.492)*.934)-3.413,
      Math.hypot((u-8.411)*1.34,v+.443)-2.456)+.163*Math.sin(.984*u+.427*v);
  }
  function waterway(a,b,h){
    const u=arch.u(a,b),v=arch.v(a,b);
    // The farm is on the long sunny shoulder beyond the main bore.
    // The dressed sill, table feet and hearth all take the same datum.
    if(v< -10){
      const lawn=Math.hypot((u+3.241)*1.276,v+35.769);
      const blend=1-ease((lawn-8.961)/15.318);
      h+=(arch.y+1.673+.03*(v+35.769)*ease((lawn-7.128)/12.832)-h)*blend;
    }
    // A natural causeway behind each pier. Keep both uphill paths open
    // so the ladder is a shortcut and the crown is accessible on foot.
    const side=u<0?-1:1;
    const run=side<0?-u-9.14:u-15.133;
    const curve=v+1.05+side*2.744*Math.sin(run*.197);
    const head=arch.y+arch.walk;
    const depth=1-ease((Math.abs(curve)-3.782)/14.66);
    const abutment=ease((run+4.943)/4.376)*(1-ease((run-3.991)/(side<0?16.29:21.88)));
    const grade=head-.07+.023*curve+.317*Math.sin(.29*run)*ease(run/3.5);
    const lane=1-ease((Math.abs(v)-3.811)/8.67);
    const approach=arch.y+u*.026-.009*v;
    h+=lane*(1-ease((Math.abs(u)-5.187)/5.977))*(approach-h);
    h+=depth*abutment*(grade-h);
    const d=basin(u,v);
    if(d<3.729){
      const bed=arch.waterY-.787+.918*ease((d+1.646)/2.431);
      h+=(bed-h)*(1-ease((d-1.339)/2.39));
    }
    return h;
  }
  function highRace(a,b,from){
    const u=arch.u(a,b),v=arch.v(a,b),y=arch.y+arch.walk;
    if(u< -9.43||u>15.46||v< -1.68||v>1.91||from<y-.512)return;
    const landing=Math.abs(u-4.565)<.72;
    if(v>.096){
      if(landing&&from>y+.391)return y+.693;
      if(v<1.516&&from>y+.389)return y+.548;
    }
    if(v<.29)return y;
  }
  function archSide(a,b,eye,feet){
    const u=arch.u(a,b),v=arch.v(a,b);
    if(u< -9.625||u>15.674||v< -1.923||v>4.214)return;
    const view=eye!==undefined;
    const y=(view?eye:feet??arch.y)-arch.y;
    if(y>=arch.walk-.476){
      if(v>-.028&&v<1.83&&y<arch.walk+(Math.abs(u-4.565)<.72?.584:.425))return arch.lip;
      return;
    }
    const pad=view?0:.277;
    if(Math.abs(u-4.563)<.627+pad&&v>1.427&&v<3.951-.289*Math.max(0,y)+pad)return arch.ladder;
    if(v>1.674+pad||v< -1.684-pad)return;
    const d=Math.abs(u),e=Math.abs(u-8.34);
    const ceiling=d<3.092-pad?1.921+Math.sqrt(3.18**2-d*d):
      e<2.227-pad?1.746+Math.sqrt(2.32**2-e*e):-Infinity;
    if(y+(view?.11:1.817)>ceiling)return arch.stone;
  }
  const log=Object.assign(frame(-5339.31,-2136.17,100.836),{
    y:60.681,slope:.069,wood:{mesh:'Pine crossing'},cord:{mesh:'Climbing rope'}
  });
  const hewn=v=>log.y-v*log.slope+.026;
  function cleft(a,b,h){
    const u=log.u(a,b),v=log.v(a,b);
    // Sleeper ends bed into each bank. Behind the far end is a small
    // terrace, with room to turn a mount and another exit on the left.
    const blend=(1-ease((Math.abs(u)-3.4)/6.7))*(1-ease((Math.abs(v+3.57)-12.3)/6.71));
    const level=hewn(v)-.106+.024*Math.sin(u*.842);
    h+=blend*(level-h);
    const bend=v-u*.219+.374*Math.sin(u*.632);
    const d=Math.abs(bend+.266*Math.cos(u*.847));
    const fade=(1-ease((Math.abs(u)-7.62)/14.43))*(1-ease((d-6.47)/1.82));
    // The cleft runs out at either end. Its steep sides leave a long,
    // straight walk below the trunk before rising onto the forest floor.
    const bed=54.214+.051*u+.288*Math.cos(u*.751+v*.39);
    return h+fade*(bed-h)*(1-ease((d-2.158)/5.426));
  }
  function highPath(a,b,from){
    if(from==null||!log.near(a,b,11))return;
    const u=log.u(a,b),v=log.v(a,b),top=hewn(v);
    if(Math.abs(v)<8.932&&Math.abs(u-.082*Math.sin(.53*v))<.842+.012*v&&from>top-.46)return top;
  }
  // Bramble Watch is a T. The short head looks out over the gate,
  // the longer limb rests against the intact wall of the high pier.
  // Keep the stair, arch, balcony and coffer in the same scaled frame.
  // Horizontal run grows more than the rise so each step stays gentle.
  const gate=frame(-5484.1,-3234.49,136),span=1.79,rise=1.26,depth=1.31;
  const watch={...gate,span,rise,depth,loc:(u,v)=>gate.loc(u*span,v*depth),
    u:(a,b)=>gate.u(a,b)/span,v:(a,b)=>gate.v(a,b)/depth,
    near:(a,b,r)=>gate.near(a,b,r*span),
    y:68.82,walk:5.544*rise,stair:{mesh:'Watch stair'},gallery:{mesh:'Watch trestle'},roof:{mesh:'Watch canopy'}
  };
  const stairRise=u=>Math.max(0,Math.min(watch.walk,(u+16.45)*.55*rise));
  function onWatch(u,v){
    return u>=-6.2&&u<=3.64&&v>1.828&&v<4.508||Math.abs(u)<1.17&&v> -1.768&&v<1.871;
  }
  function highWatch(x,z,from){
    const u=watch.u(x,z),v=watch.v(x,z);
    if(u< -16.45||u>3.64||v< -1.768||v>4.508)return;
    const h=from-watch.y;
    if(onWatch(u,v)&&h>watch.walk-.46)return watch.y+watch.walk;
    if(u< -6.2&&v>1.96&&v<4.36){
      const step=stairRise(u);
      if(h>step-.67)return watch.y+step;
    }
  }
  function watchSide(x,z,eye,feet){
    const u=watch.u(x,z),v=watch.v(x,z);
    if(u< -16.521||u>4||v< -1.996||v>5.071)return;
    const view=eye!==undefined,h=(view?eye:feet??watch.y)-watch.y;
    const pad=view?0:.268;
    if(u< -6.15&&v>1.934-pad&&v<4.391+pad){
      // A low handrail is solid up to the top rail. Both sides can be
      // vaulted, including a jump from downhill onto the first steps.
      const rise=stairRise(u);
      const side=Math.abs(Math.abs(v-3.18)-1.12)<.116+pad;
      if(h<rise+(side?.854*watch.rise:view?0:-.64)||feet==null&&!view)return watch.stair;
    }
    const above=h-watch.walk;
    if(above<-.458){
      if(v>3.516&&v<4.998&&u> -6.747){
        const half=(h<1.361?.451:.21)+pad;
        if(Math.abs(v-4.268)<half&&Math.min(Math.abs(u+5.989),Math.abs(u+3.831),
            Math.abs(u+1.984),Math.abs(u-2.775))<half)return watch.gallery;
      }
      if(onWatch(u,v)&&above>(view?-.611:-2.42))return watch.gallery;
      return;
    }
    if(view&&onWatch(u,v)&&above<.094)return watch.gallery;
    if(u> -6.614&&u< -1.692&&v>1.314&&v<5.048){
      if(view&&above>2.376*rise&&above<(4.63-.824*Math.abs(v-3.16))*rise)return watch.roof;
      if(above<2.786*rise&&Math.abs(Math.abs(v-3.18)-1.126)<.142+pad&&
        Math.abs(Math.abs(u+4.153)-1.837)<.14+pad)return watch.roof;
    }
    if(above>.882*rise)return;
    const d=.105+pad;
    if(u> -6.221&&u<3.632&&Math.abs(v-4.327)<d||
       v>1.931&&v<4.346&&Math.abs(u-3.455)<d||
       u> -6.26&&u< -4.211&&Math.abs(v-2.015)<d||
       Math.abs(u)<1.24&&Math.abs(v+1.606)<d)return watch.gallery;
  }
  // Timber tower above the south road. The lower bracing is walked
  // around at ground level. The ladder crosses the eaves at the open bay.
  const tower=Object.assign(frame(-5130,-3550,-141),{
    y:66.496,walk:7.867,wood:{mesh:'Southgate watch'}
  });
  // Dry Mouth. Coordinates for the timberwork, the ladder and the
  // gathering socket use the same headframe axes as mouths.py.
  const hoistScale=1.084;
  const hoist=Object.assign(frame(ledges[0].x-8.128,ledges[0].z+6.621,16),{
    scale:hoistScale,y:64.959,walk:6.1385*hoistScale,wood:{mesh:'Ore headframe'}
  });
  function highHoist(x,z,from){
    if(from<hoist.y+hoist.walk-.447)return;
    const u=Math.abs(hoist.u(x,z))/hoist.scale,v=Math.abs(hoist.v(x,z))/hoist.scale;
    if(u<2.438&&u>.826&&v<1.606)return hoist.y+hoist.walk;
  }
  function hoistSide(x,z,eye,feet){
    const u=hoist.u(x,z)/hoist.scale,v=hoist.v(x,z)/hoist.scale,r=Math.abs(u),s=Math.abs(v);
    const view=eye!==undefined,h=((view?eye:feet??hoist.y)-hoist.y)/hoist.scale;
    const pad=view?.041:.216;
    if(r>2.772||s>3.061)return;
    const rail=hoist.wood;
    // Keep a clear drop zone below the moving load.
    if(h<2.33&&u*u+(v-.536)**2<(.71+pad)**2)return rail;
    if(h<5.713){
      if(Math.abs(u+1.837)<.444+pad&&Math.abs(v-(2.706-.14754*h))<.114+pad)return rail;
      if(r<2.518&&r>.73&&s<1.632&&h>(view?5.614:4.012))return rail;
      if(h>1.75&&s<1.58+pad&&Math.abs(r-(1.879-.075*h))<.31+pad)return rail;
      return;
    }
    const above=h-6.1385;
    if(view&&(above<.03&&s<1.61&&r<2.44||s<2.172&&r<2.437&&
        above>1.812&&above<3.19-.337*r))return rail;
    if(above>2.198)return;
    if(v<-.96+pad&&v>-1.29-pad&&r<1.641+pad)return rail;
    if(Math.abs(v-1.071)<.237+pad&&Math.abs(u-(u<0?-1.053:1.415))<.241+pad)return rail;
    if(r<1.175+pad&&s<.518+pad)return rail;
    if(above<.964&&s<1.52+pad&&(
        Math.abs(r-2.308)<.106+pad||v>1.319-pad&&u>.911-pad))return rail;
  }
  const ladders=[
    {base:arch,u:4.563,v:3.795,rake:.2885,end:1.08,top:6.83},
    {base:tower,u:0,v:3.986,rake:.15,end:1.998,top:tower.walk},
    {base:hoist,u:-1.837*hoistScale,v:2.706*hoistScale,rake:.14754,end:.806*hoistScale,top:hoist.walk}
  ];
  for(const l of ladders){
    const t=l.base.turn*Math.PI/180;
    l.nx=Math.sin(t);l.nz=Math.cos(t);
    l.pitch=Math.atan(l.rake);
    l.at=h=>l.base.loc(l.u,l.v+.382-l.rake*h);
  }
  function grip(x,y,z,dx,dz,down=false){
    for(const l of ladders){
      const b=l.base;
      if(!b.near(x,z,10))continue;
      const h=y-b.y;
      if(down){
        // Back onto a ladder deliberately. Running or jumping out through
        // the opening still drops the Hand clear of it.
        const v=b.v(x,z)-l.end;
        if(Math.abs(h-l.top)<.179&&Math.abs(b.u(x,z)-l.u)<.54&&v>.294&&v<.826&&
            dx*l.nx+dz*l.nz<-.766)return l;
        continue;
      }
      if(h<-.5||h>l.top-1||Math.abs(b.u(x,z)-l.u)>.691||dx*l.nx+dz*l.nz>-.61)continue;
      const gap=b.v(x,z)-(l.v-l.rake*h);
      if(gap>-.161&&gap<.752)return l;
    }
  }
  function highTower(x,z,from){
    if(from>=tower.y+tower.walk-.456&&Math.abs(tower.u(x,z))<2.642&&
       Math.abs(tower.v(x,z))<2.642)return tower.y+tower.walk;
  }
  function towerSide(x,z,eye,feet){
    const u=Math.abs(tower.u(x,z)),v=tower.v(x,z),d=Math.abs(v),r=Math.max(u,d);
    const view=eye!==undefined,h=(view?eye:feet??tower.y)-tower.y;
    if(r>4.913)return;
    const pad=view?0:.262;
    if(h<tower.walk-.451){
      if(u<.608+pad&&Math.abs(v-(3.986-.15*h))<.142+pad)return tower.wood;
      if(r<2.667&&h>tower.walk-(view?.437:2.256))return tower.wood;
      // The posts taper inward above the four masonry footings.
      if(h>1.92&&u<2.246+pad&&d<2.246+pad&&Math.abs(r-(1.797-.033*h))<.251+pad)return tower.wood;
      return;
    }
    const above=h-tower.walk;
    if(view&&(above<.06&&r<2.663||above>2.612&&above<5.976-.972*r&&r<3.41))return tower.wood;
    if(above>2.84||r>2.709+pad)return;
    if(Math.abs(v+2.338)<.086+pad&&u<2.481+pad||
       Math.abs(u-2.338)<.142+pad&&Math.abs(d-2.338)<.142+pad)return tower.wood;
    if(above<.946&&Math.abs(r-2.456)<.105+pad&&(v<2.045||u>.711-pad))return tower.wood;
  }
  function highSide(a,b,eye,feet){
    if(hoist.near(a,b,6))return hoistSide(a,b,eye,feet);
    if(tower.near(a,b,7))return towerSide(a,b,eye,feet);
    if(watch.near(a,b,18))return watchSide(a,b,eye,feet);
    if(arch.near(a,b,19))return archSide(a,b,eye,feet);
    if(!log.near(a,b,11))return;
    const u=log.u(a,b),v=log.v(a,b);
    if(Math.abs(v)>8.95||Math.abs(u)>1.47)return;
    const top=hewn(v),r=.972+.016*v,side=u-.095*Math.sin(.53*v);
    if(eye!==undefined){
      if(Math.abs(side)<r&&eye>top-1.383*r&&eye<top+.19)return log.wood;
      return;
    }
    if(feet==null)return;
    if(Math.abs(v)<7.69&&side>r-.307&&side<r+.208&&feet>top-.72&&feet<top+.91)return log.cord;
    if(Math.abs(side)<r+.072&&feet<top-.46&&feet>top-1.31*r-1.72)return log.wood;
  }
  // A hollow way between two old orchards. Both ends are tangential to
  // the planned road. Retain the through line on the ten-metre survey,
  // then cut the soil, retaining walls and running surface at local scale.
  const lane=frame(-4992.449,-3513.936,-117.7941114);
  lane.centre=v=>{
    const lead=.24+.69*ease((v-31.71)/16.34),end=.58-.34*ease((v+28.91)/14);
    return lead+5.33*ease((45-v)/23.85)-7.546*ease((21.15-v)/22.735)+
      4.094*ease((-1.585-v)/14.15)-(1.878+.24-end)*ease((-12.565-v)/16.335);
  };
  lane.fit=road=>{
    if(!road||road.detour!=null)return;
    const points=road.points;
    const i=points.findIndex(([x,z])=>Math.abs(x+5035.38)<1&&Math.abs(z+3535.53)<1);
    const j=points.findIndex(([x,z])=>Math.abs(x+4967.14)<1&&Math.abs(z+3499.94)<1);
    if(i<0||j<=i)return;
    const old=points.slice(i,j+1),way=[old[0]];
    const length=list=>list.slice(1).reduce((d,[x,z],k)=>d+Math.hypot(x-list[k][0],z-list[k][1]),0);
    for(let v=46;v>=-26;v-=2)way.push(lane.loc(lane.centre(v),v));
    way.push(old.at(-1));
    // The wagon wheels take the hollow, bend around the baked bank
    // and rise again to the press. Keep the oven, village and entrance
    // tangents on their sockets. The atlas and the walk use these bends.
    const before=length(points);
    // Stay on the old alignment at the trail orchard (points 13–15).
    // The trees, encounter and discovery on this verge share a save key.
    const bends=[[0,0],[3,0],[6,-7.29],[8,0],[9,-4.22],[10,1.68],
      [11,2.816],[12,1.879],[13,0],[15,0],[17,4.731],[19,0],
      [20,0],[22,-5.86],[24,0],[25,0],[27,-5.062],[30,0]];
    for(let k=1;k<bends.length;k++){
      const [a,from]=bends[k-1],[b,to]=bends[k];
      for(let n=a;n<b&&n<i;n++)points[n][1]+=from+(to-from)*ease((n-a)/(b-a));
    }
    points.splice(i,j+1-i,...way);
    road.width=6.74;
    road.detour=length(points)-before;
  };
  function hollowWay(a,b,h){
    const u=lane.u(a,b),v=lane.v(a,b),x=u-lane.centre(v);
    if(v< -34||v>51||Math.abs(x)>39)return h;
    const g=ease((v+31.7)/22.6)*ease((49.7-v)/21.4);
    // Stand on the bank and look down on the wheels. A lower lip beside
    // the stile opens directly onto the crop without a drop back down.
    const sweeping=ease((Math.abs(x)-2.483)/4.983);
    const shelf=x<0?1.376+.514*ease((v-1.11)/15.4):.686+.217*Math.sin((v-2)*.104);
    const fall=1-ease((Math.abs(x)-13.2)/16.1);
    const crown=66.925-.018*v+3.46*ease((14.61-v)/49.44);
    const target=crown-.414+sweeping*(.414+shelf);
    return h+(target-h)*g*fall;
  }
  // A level, trampled shelf on the grain road. One frame and one sill
  // height for all the removable pieces under the awning.
  const oven=Object.assign(frame(-5357.11875,-3554.37338,-42.555),{y:76.456});
  // Cut a shelf into the descent. The lane falls towards the fold,
  // but its shoulders are close to level across a wagon's axle.
  const slope=(a,b)=>a> -5546&&a< -5501&&b> -3523&&b< -3452;
  const rib=[[-3524,-5523.66,83.15],[-3504,-5526.03,81.12],[-3491,-5527,79.21],
    [-3485,-5526.39,77.93],[-3479,-5524.82,76.29],[-3473,-5522.69,74.41],
    [-3460,-5517,69.92],[-3451,-5513,68.06]];
  function bankRoad(a,b,h){
    let k=1;
    while(rib[k][0]<b)k++;
    const [z,x,y]=rib[k-1],[v,u,t]=rib[k],mix=(b-z)/(v-z);
    // Give the uphill verge room to meet the pasture. A narrow, crowned
    // cut here left a steep bank through the boar run above the pens.
    const off=a-(x+(u-x)*mix),edge=1-ease((Math.abs(off)-2.03)/(off<0?12.4:8.31));
    const center=y+(t-y)*mix-.032*off-.013*off*Math.abs(off);
    return h+(center-h)*edge*ease((b+3523)/14)*ease((-3452-b)/11);
  }
  const refined=(a,b)=>slope(a,b)||watch.near(a,b,22)||lane.near(a,b,65)||oven.near(a,b,13)||inReach(a,b)||onRidge(a,b)||mark(a,b)||apron(a,b)||log.near(a,b,28)||arch.near(a,b,63);
  const fineTile=(a,b)=>slope(a,b)||Math.abs(a-x)<170&&Math.abs(b-z)<170||
    Math.abs(a-ridge.x)<164&&Math.abs(b-ridge.z)<164||
    Math.abs(a+4900)<165&&Math.abs(b+2957)<165||
    lane.near(a,b,174)||oven.near(a,b,146)||log.near(a,b,157)||arch.near(a,b,194)||ledges.some(p=>Math.abs(a-p.x)<166&&Math.abs(b-p.z)<166);
  function cut(a,b,h){
    if(slope(a,b))return bankRoad(a,b,h);
    if(watch.near(a,b,22)){
      const u=watch.u(a,b),v=watch.v(a,b);
      return h+(watch.y-h)*(1-ease((Math.abs(u+5.812)-12.341)/4.225))*(1-ease((Math.abs(v-1.88)-4.489)/6.27));
    }
    if(lane.near(a,b,65))return hollowWay(a,b,h);
    if(oven.near(a,b,13)){
      const u=Math.abs(oven.u(a,b)+1.426),v=Math.abs(oven.v(a,b)-.179);
      return h+(oven.y-h)*(1-ease((u-5.156)/4.684))*(1-ease((v-3.61)/3.466));
    }
    if(log.near(a,b,28))return cleft(a,b,h);
    if(arch.near(a,b,63))return waterway(a,b,h);
    if(mark(a,b))return pearBank(a,b,h);
    if(!inReach(a,b))return onRidge(a,b)?saddle(a,b,h):hills(a,b,h);
    const u=a-x,v=b-z;
    // The iron cut is an open bench in the same hill as the spring.
    // Leave room to stand below the rope, with a walk-up on either side.
    if(u>18&&u<64){
      const blend=ease((u-18)/10.21)*(1-ease((u-48.5)/15.35))*(1-ease((Math.abs(v-4.81)-8.4)/10.75));
      // The worked wall has a steep face. The earthen return runs
      // *around* it up the south end, out of the way of the hoist.
      const rise=4.46*ease((u-36.23+.065*(v-4))/4.176);
      const haul=ease((v-9.36)/6.814);
      const floor=69.762+.041*(u-31)+.031*(v-3.634);
      const ledge=floor+rise*(1-haul)+4.46*ease((u-29)/14.44)*haul;
      h+=(ledge-h)*blend;
    }
    const d=bank(a,b);
    if(d>5.85)return h;
    const width=.57+.18*Math.cos(u*.642+v*.63)+.104*Math.sin(u*1.1-v*.4);
    const depth=.315+.167*ease((-d-1)/2)+.368*ease((-d-3.68)/2.84);
    let bed=stage(a,b)-depth+(.452+depth)*ease((d+1.23)/(1.958+width*.46));
    // Undercut the lip to keep the 2 m terrain triangles beneath the fall.
    bed-=.427*(1-ease((Math.abs(u-7.5)-1.28)/1.2))*(1-ease((d+.85)/1.63));
    const apron=(1-ease((Math.abs(u*cos-v*sin)-2.49)/1.36))*ease((Math.abs(u*sin+v*cos)-3.06)/1.383);
    bed+=(deckY-.113-bed)*apron;
    return bed+(h-bed)*ease((d-1.15)/4.7);
  }
  function water(a,b){
    if(arch.near(a,b,21))return basin(arch.u(a,b),arch.v(a,b))<1.32?arch.waterY:0;
    if(!inReach(a,b))return cistern(a,b)<1.07?poolY:0;
    if(bank(a,b)>1.8)return 0;
    return stage(a,b);
  }
  function refine(ground){
    const sample=(a,b)=>cut(a,b,ground(a,b));
    return (a,b)=>{
      if(!refined(a,b))return ground(a,b);
      const u=Math.floor(a/2)*2,v=Math.floor(b/2)*2;
      const i=(a-u)*.5,j=(b-v)*.5;
      return i+j<=1?sample(u,v)*(1-i-j)+sample(u+2,v)*i+sample(u,v+2)*j:
        sample(u+2,v+2)*(i+j-1)+sample(u,v+2)*(1-i)+sample(u+2,v)*(1-j);
    };
  }
  return {x,z,heading,bridge,deckY,deck,cut,stage,water,bank,inReach,refine,knots,stones,fineTile,cistern,poolY,spring,log,highSide,arch,basin,watch,tower,hoist,ladders,grip,oven,lane};
}
if(typeof module!=='undefined')module.exports=Object.assign(makeLand,{hash});
