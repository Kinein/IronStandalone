// One line per placement. Distances are measured along the actual walking
// line. A negative offset is left of the trail, positive is right. Face the
// opening toward the traveller, then turn the composition by the last angle.
function westernLayout(route){
  const sites=[];
  function along(trail,rows){
    const points=trail&&route.tracks.find(track=>track.name===trail).points;
    function at(d){
      if(!points)return route.point(d);
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[u,v]=points[i];
        const span=Math.hypot(u-x,v-z);
        if(d<=span)return {x:x+(u-x)*d/span,z:z+(v-z)*d/span};
        d-=span;
      }
      throw Error('Field placement beyond '+trail);
    }
    for(const [id,type,distance,across,turn=0,variant] of rows){
      const mark=distance+(!trail&&distance>550?route.detour??0:0);
      const p=at(mark),a=at(mark-2),b=at(mark+2);
      const angle=Math.atan2(b.z-a.z,b.x-a.x);
      sites.push({id,type,x:p.x-Math.sin(angle)*across,z:p.z+Math.cos(angle)*across,
        yaw:(across>0?180:0)-angle*180/Math.PI+turn,trail:trail||'Western route',
        mark,approach:p,sight:at(mark-18),variant});
    }
  }
  along(null,[
    // The wagon, the village slope and the river crossing.
    ['first-oak','sunlace',67,-9.17,-24,0],
    ['cart-cut','copper',256,9.3,18],
    ['orchard-stash','cache',483,-13.5,26,4],
    ['apple-fall','wallow',768,12.5,23],
    ['hay-bank','sunlace',1000,-9,-41],
    ['red-bank','copper',1249,12,8],
    ['bridge-stash','cache',1606,-23.4,28,2],
    // The white trunks across the water lead to the dyers. More silk
    // catches on the trees toward the den, thinning again after the glade.
    ['ford-flowers','bells',1842,-9.6,-21],
    ['split-bank','copper',2011,16.3,41],
    ['rack-stash','cache',2402,-15.6,21],
    ['dye-bank','bells',2614,9.1,14,2],
    ['birch-fork','bells',2877,-25,-12],
    ['windfall','cache',3174,11.4,19],
    ['snared-birch','web',3397,-10.9,-12],
    ['canvas-bank','bells',3577,7.8,29],
    ['silk-cut','copper',3942,11.8,33],
    ['first-web','web',4206,-9.4,-12,2],
    ['thorn-pocket','cache',4431,22,-9],
    ['blue-slope','bells',4619,8.1,-18],
    ['outer-web','web',4783,-7.6,-31],
    ['upper-web','web',5192,13.7,-9,0],
    ['glade-stash','cache',5419,-18.7,22],
    ['last-birch','bells',5704,8.6,8],
    ['road-cut','copper',5985,-9.9,-28],
    // Under cedar branches, then off the road and into the old trees.
    ['cedar-stump','caps',6148,8.7,18],
    ['cedar-scrape','wolves',6347,-13.2,0],
    ['green-stash','cache',6490,-10,19,3],
    ['grey-cut','copper',6826,-10.6,-8],
    ['lodge-stump','caps',7069,7.7,21],
    ['fern-hollow','wolves',7347,-10.5,0,3],
    ['oak-stump','caps',7480,10.6,23],
    ['root-stash','cache',7669,-16.3,-17]
  ]);
  along('Scout trail',[
    ['vanished-patrol','lookout',93,-8.4,8],
    ['scout-bank','sunlace',328,13.43,11]
  ]);
  along('Boar run',[
    ['rooted-soil','wallow',210,9,17],
    ['field-bank','sunlace',323,-13.7,-12]
  ]);
  along('Camp path',[
    ['camp-stash','cache',103,-19,21],
    ['broken-watch','lookout',269,11,24]
  ]);
  along('Orchard path',[
    ['orchard-wallow','wallow',156,12,0,0],
    ['apple-bank','sunlace',343,-8,27],
    ['press-stash','cache',583,16,-14]
  ]);
  along('Dry Mouth track',[
    ['shaft-turn','copper',88,-8.7,-21],
    ['upper-spoil','copper',308,14.4,34,3]
  ]);
  along('Forest trail',[
    ['forest-stash','cache',148,20,-8],
    ['fresh-tracks','wolves',357,-12,-36]
  ]);
  along('Spring Mouth track',[
    ['quarry-bank','sunlace',118,-11.7,0],
    ['barrow-cut','copper',312,9.7,13],
    ['miners-stash','cache',523,-28,25],
    ['lower-spoil','copper',705,9.8,25,2]
  ]);
  // A local spur off the wagon fork. Measure this one from the grain door,
  // keeping all distances and IDs on the longer quest path unchanged.
  sites.push({id:'miller-store',type:'grist',trail:'Mill path',mark:91,
    x:-5497.15,z:-3702.3,yaw:-7,variant:1,approach:{x:-5498.16,z:-3695.3},
    sight:{x:-5497.51,z:-3681.21}});
  return sites;
}
if(typeof module!=='undefined')module.exports=westernLayout;
