// The long sections use the planner roads after the bridge approaches have
// been graded. Narrow paths through the woods are local to the 3D walk.
function westernPath(map,west){
  const blocks=[],tracks=[],stops=[];
  const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const local=(id,...points)=>{
    const g=west.sites.get(id);
    return points.map(([x,z])=>[g.x+x,g.z+z]);
  };
  function road(name,start,end){
    const {points}=map.roads.find(r=>r.name===name);
    const closest=target=>points.reduce((best,p,i)=>d(p,target)<d(points[best],target)?i:best,0);
    return points.slice(start?closest(start):0,end?closest(end)+1:undefined);
  }
  function track(...knots){
    // Catmull-Rom with tangents limited by the short side at each bend.
    const tangent=(a,b,c,q)=>{
      const scale=Math.min(d(a,b),d(c,b))/Math.max(.001,d(a,c));
      return (c[q]-a[q])*scale;
    };
    const points=[];
    for(let i=1;i<knots.length;i++){
      const a=knots[i-2]||knots[0],b=knots[i-1],c=knots[i],e=knots[i+1]||c;
      const n=Math.ceil(d(b,c)/6);
      for(let j=0;j<n;j++){
        const f=j/n,g=1-f;
        points.push([0,1].map(q=>b[q]*g*g*(1+2*f)+c[q]*f*f*(1+2*g)+
          f*g*(g*tangent(a,b,c,q)-f*tangent(b,c,e,q))));
      }
    }
    points.push(knots.at(-1));
    tracks.push({name:'Woodland path',minor:true,foot:true,points});
    return points;
  }
  let length=0,last;
  function reach(id,name,points,look,pause=true){
    for(const p of points){
      if(last&&d(last,p)>.001){
        const dx=p[0]-last[0],dz=p[1]-last[1],size=Math.hypot(dx,dz);
        blocks.push({x:last[0],z:last[1],ux:dx/size,uz:dz/size,start:length,end:length+size});
        length+=size;
      }
      last=p;
    }
    stops.push({id,name,at:length,x:last[0],z:last[1],look,pause});
  }
  reach('wagon','Wagon camp',local('wagon',west.entry.wagon),west.entry.wagon.slice(2));
  reach('greenhollow','Brackenford',[
    ...local('wagon',[6.74,7.292],[11.481,6.604],[15.298,8.287]),
    ...road('Wagon track',[-5480,-3608],[-4954,-3493]),
    ...local('greenhollow',[-16.741,-8.512],[-13.2,-4.32],[-10.26,-3.69],
      [-7.36,-3.58],[-6.23,-3.38],[-3.45,-2.61],[-1.88,-1.41])
  ],[-1.99,.013]);
  const approach=road('West road',[-4926,-3462],[-3830,-2320]);
  const bridge=west.sites.get('bridge0');
  const centre=approach.findIndex(([x])=>x>bridge.x);
  reach('bridge0','West road bridge',[
    ...local('greenhollow',[-1.99,1.52],[-1.5,2.9],[.063,5.113],[1.123,8.07],[.417,14.407],[3.948,17.332]),
    ...approach.slice(0,centre),[bridge.x,bridge.z]
  ],null,false);
  reach('silk','Dyers’ yard',[
    ...approach.slice(centre),...road('Mire road',null,[-3680,-1680]),
    ...local('silk',[.515,-17.879],[-.6,-11.988],[-1.16,-7.2],[-1.08,-5.66],[-.33,-4.17],[.3,-1.8],
       [.448,2.063],[.055,4.109],[.82,7.62])
  ],[.108,-.052]);
  reach('birch','Birch Walk',[
    ...local('silk',[.47,9.12]),
    ...track([-3683,-1650],[-3696,-1648],[-3727,-1656],[-3752,-1695],[-3796,-1713],
      [-3858,-1808],[-3892,-1886],[-3919,-1919],[-3920,-1967],[-3981,-2042],
      [-4010,-2111],[-4051,-2147],[-4085,-2223],[-4080,-2240]),
    ...local('birch',[1.59,6.74])
  ],[.17,-.028]);
  reach('spiders','Spider den',[
    ...track([-4075,-2243],[-4057,-2245],[-4022,-2235],[-3948,-2202],[-3891,-2198],
      [-3825,-2152],[-3780,-2150],[-3708,-2116],[-3647,-2125],[-3549,-2097],[-3491,-2120],
      [-3428,-2098],[-3320,-2091],[-3236,-2054],[-3172,-2069],[-3106,-2061],[-3060,-2074],
      [-3036,-2070],[-3030,-2072])
  ],[0,-.074]);
  reach('moths','Moth Glade',[
    ...track([-3026,-2070],[-3015,-2071],[-3007,-2091],[-3011,-2125],[-3043,-2157],
      [-3071,-2219],[-3174,-2250],[-3236,-2296],[-3332,-2388],[-3368,-2455],
      [-3383,-2470],[-3382,-2501],[-3380,-2510]),
    ...local('moths',[.4,5.3])
  ],[.086,.092]);
  reach('whisperwood','Greenward Lodge',[
    ...track([-3386,-2515],[-3399,-2515],[-3451,-2536],[-3471,-2579],[-3548,-2605],
      [-3626,-2723],[-3698,-2782],[-3737,-2887],[-3770,-2912],[-3830,-2945]),
    ...road('West road',[-3830,-2945],[-3690,-3130]),
    ...road('Cedar road',null,[-3587,-3758]),
    ...local('whisperwood',[-5.54,16.77],[-2.05,14.88],[.31,12.85],[.38,8.92])
  ],[.071,-.116]);
  reach('oak','Oakheart',[
    ...local('whisperwood',[-.35,10.43],[-3.57,12.9]),
    ...track([-3586,-3766],[-3601,-3765],[-3635,-3776],[-3673,-3820],[-3741,-3826],
      [-3797,-3853],[-3849,-3848],[-3931,-3874],[-3965,-3919],[-4032,-3943],[-4108,-3932],
      [-4143,-3942],[-4157,-3957]),
    ...local('oak',[2.62,9.52])
  ],[.206,-.103]);
  // Keep the approach to the whole oak as a stop. The last few metres
  // turn left around the stones and finish in the opening between roots.
  reach('roots','Root Room',local('oak',[.28,8.68],[-1.44,8.06],[-1.97,7.37],
    [-1.97,5.7],[-1.88,4.21],[-2.08,2.48]),[.254,.046]);

  // Smaller paths branch from the expedition road. They appear on the
  // atlas and on the ground without diverting the walk through town.
  const widths={'Scout trail':4.45,'Boar run':3.61,'Camp path':3.47,'Orchard path':3.78,
    'Dry Mouth track':3.09,'Forest trail':2.74,'Spring Mouth track':3.24};
  const branch=(name,...knots)=>{
    track(...knots);
    Object.assign(tracks.at(-1),{name,branch:true,width:widths[name]});
  };
  branch('Scout trail',[-5497,-3613],[-5499,-3599],[-5517,-3566],[-5527,-3491],
    [-5517,-3460],[-5511,-3444],[-5511,-3420],[-5489,-3407],[-5464,-3382],
    // Reach the deck squarely, then swing past the bank and turn
    // through the stone gap before the arch.
    [-5452,-3334],[-5451.117,-3311.317],[-5466.71,-3288.583],[-5474,-3254],[-5486,-3232],[-5495,-3225]);
  branch('Boar run',[-5497,-3212],[-5494,-3192],[-5516,-3145],[-5532,-3075],
    [-5520,-2991],[-5469,-2903],[-5461,-2837],[-5479,-2778],[-5480,-2766]);
  branch('Camp path',[-5473,-2760],[-5443,-2756],[-5378,-2780],[-5301,-2773],
    [-5234,-2720],[-5178,-2707],[-5118,-2723],[-5091,-2756],[-5090,-2773]);
  branch('Orchard path',[-5178,-2707],[-5077,-2681],[-5004,-2718],[-4952,-2819],
    [-4929,-2932],[-4840,-3047],[-4775,-3038],[-4731,-3040],[-4703,-3058],[-4701,-3064]);
  branch('Dry Mouth track',[-5480,-2752],[-5477,-2723],[-5422,-2644],[-5410,-2535],
    [-5442,-2441],[-5443,-2387],[-5421,-2358],[-5400,-2358],[-5395,-2366]);
  branch('Forest trail',[-5421,-2358],[-5388,-2290],[-5337,-2262],[-5322,-2157],
    [-5343,-2076],[-5323,-1992],[-5280,-1959],[-5259,-1965],[-5251,-1982]);
  branch('Spring Mouth track',[-5421,-2358],[-5352,-2337],[-5267,-2372],[-5163,-2345],
    [-5096,-2242],[-5020,-2167],[-4903,-2150],[-4865,-2102],[-4790,-2074],
    [-4746,-2083],[-4733,-2091]);

  // Find the nearest point when joining the road on foot.
  function project(x,z){
    let best=Infinity,at=0;
    for(const block of blocks){
      const dx=x-block.x,dz=z-block.z;
      const v=Math.max(0,Math.min(block.end-block.start,dx*block.ux+dz*block.uz));
      const d=(dx-v*block.ux)**2+(dz-v*block.uz)**2;
      if(d<best){best=d;at=block.start+v;}
    }
    return {at,distance:Math.sqrt(best)};
  }
  function point(at){
    let lo=0,hi=blocks.length-1;
    while(lo<hi){
      const k=(lo+hi)>>1;
      if(blocks[k].end<at)lo=k+1;
      else hi=k;
    }
    const b=blocks[lo],distance=Math.max(0,Math.min(length,at))-b.start;
    return {x:b.x+b.ux*distance,z:b.z+b.uz*distance};
  }
  function next(at){return stops.find(stop=>stop.at>at+2.25);}
  // Survey distances of older field finds south of the town stay fixed
  // even when a bend is cut into the northern approach.
  const detour=map.roads.find(r=>r.name==='Wagon track')?.detour??0;
  return {blocks,stops,length,tracks,project,point,next,detour};
}

if(typeof module!=='undefined')module.exports=westernPath;
