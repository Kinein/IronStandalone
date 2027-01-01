// Use a single road sample for the landscape, its patrols and its map
// mark. A local +Z axis points back towards the arriving traveller.
const greenhollowWaypoints={
  'Boar run':{furrow:6,tailings:14,hart:26,pear:42,mow:53,apples:67},
  'Camp path':{cider:9,copse:17,chase:26,neck:36,brush:42,climb:52,order:67},
  'Orchard path':{scrap:16,cliff:33,saddle:46,wash:60,sundial:75,crossroads:93,walking:111},
  'Dry Mouth track':{lastRow:9,coppice:23,haul:38,cutbank:52,dryturn:64},
  'Forest trail':{shade:11,gap:23,table:35,needles:45,break:55,wind:65,turnout:75},
  'Spring Mouth track':{split:13,dam:31,wick:47,loading:66,fell:81,bracken:98,springend:122},
  'Wagon track':{wheel:4,bread:11,harrow:19,coop:23,garth:30,fruit:57},
  'Scout trail':{verge:15,copseView:24,wicket:42,timber:69},
  'West road':{post:13}
};
function greenhollowBend(roads,key){
  const name=Object.keys(greenhollowWaypoints).find(n=>Object.hasOwn(greenhollowWaypoints[n],key));
  const line=roads.find(road=>road.name===name).points;
  const i=Math.min(line.length-1,greenhollowWaypoints[name][key]),[x,z]=line[i];
  const [u,v]=line[Math.max(0,i-3)],[a,b]=line[Math.min(line.length-1,i+3)];
  const turn=Math.atan2(u-a,v-b)*180/Math.PI;
  return {x,z,turn};
}

// Smaller places in Greenhollow. Each is laid out in metres from a local
// origin. Keep the harvestable pieces and their permanent sockets together.
function greenhollowVale({land,west,country,kit,grouping,piece,follow,bank,along,hash},byways=greenhollowByways){
  const r=land.brook;
  const resources=kit.resources=[],places=kit.places=[],cuts=kit.cuts=[];
  // A small box, tucked into an existing shelter. The approach is a
  // point on the byway, not a second road painted straight to the lid.
  const coffers=kit.coffers=[];
  function coffer(origin,id,label,u,v,yaw,approach,rewards){
    const {loc,turn}=grouping(origin);
    const [x,z]=loc(u,v),[x0,z0]=loc(...approach);
    coffers.push({id,label,type:'till',x,z,yaw:yaw+turn,trail:'Greenhollow byways',
      mark:coffers.length,approach:{x:x0,z:z0},rewards});
  }
  function clearing(origin,u,v,w,d,yaw=0){
    grouping(origin).reserve(u,v,w,d,yaw).vale=true;
  }
  kit.insideVale=(x,z,margin)=>kit.claimed(x,z,margin,true);
  function station(g,id,kind,mesh,u,v,turn,k,dy=0){
    const p=g.piece(mesh,u,v,turn,k,dy);
    resources.push({key:'glen/'+id,kind,part:p,x:p.x,z:p.z});
    return p;
  }
  function alder(g,id,u,v,turn,k){
    g.piece('Coppice stool',u,v,turn,k,-.069*k);
    const tree=station(g,id,3,'Barked alder',u,v,turn,k,-.069*k);
    kit.trees.push(tree);
    return tree;
  }
  function herb(g,id,u,v,turn,k){
    return station(g,id,2,'Wayleaf spires',u,v,turn,k,-.026);
  }
  function vein(g,id,u,v,turn,k,dy=0){
    const face=g.piece('Riven slate',u,v,turn,k,dy);
    const seam=station(g,id,4,'Iron flowers',u,v,turn,k,dy);
    // Stand between the broken faces. The interaction point stays on
    // the front of the outcrop, never inside the collision volume.
    const node=resources.at(-1);
    [node.x,node.z]=along(face.x,face.z,face.yaw*Math.PI/180,0,1.14*face.size[2]);
    return seam;
  }
  function hoist(g,u,v,turn,k,base){
    const crane=g.piece('Ore windlass',u,v,turn,k);
    if(base!==undefined)crane.y=base;
    const [x,z]=along(crane.x,crane.z,crane.yaw*Math.PI/180,0,2.19*k);
    cuts.push({crane,x,y:crane.y+2.75*k,z});
  }
  function setWater(mesh,u,v,yaw,k,above=0){
    const item=brook.piece(mesh,u,v,yaw,k);
    item.y=r.stage(item.x,item.z)+above;
    return item;
  }

  // The crossing. Walk directly towards the blue knot or leave the path
  // on the open side, across the pale stones to the medicinal flowers.
  const brook=grouping(r);
  clearing(r,-.69,1.25,28.46,12.32);
  clearing(r,-23.51,-16.13,9.12,26.21,29);
  clearing(r,-46.41,-45.14,16.43,18.75,19);
  places.push({x:r.x,z:r.z,label:'Washer’s Bridge',symbol:'crossing'});
  for(const name of ['Wash bridge','Washer rail'])brook.piece(name,0,0,r.heading,r.bridge).y=r.deckY;
  for(const [u,v,k,a,y] of r.stones)setWater('Shingle',u,v,a,k,y);
  brook.yard(.349,-5.06,2.426,2.513,-17,.828);
  brook.yard(-.486,5.34,2.128,2.486,-19,.761);
  brook.yard(2.58,-4.207,1.81,.812,-25,.473);
  brook.yard(4.432,5.702,1.141,1.821,-29,.386);

  // The old head of a wall frames the view upstream. The channel tapers
  // off behind the willow, out of sight of the bridge.
  for(const [u,v,a,w,h,d,dy] of [
    [7.985,-.317,72,.881,.781,.721,-.15],[9.304,.429,-34,.789,.641,.767,-.31],
    [6.821,-1.471,48,.713,.531,.78,-.13],[7.963,5.627,107,1.219,.76,.978,-.26],
    [11.793,6.897,-12,.896,.687,.651,-.06],[6.413,4.41,-12,.482,.343,.76,-.07],
    [16.842,3.031,34,.878,.78,.847,-.31],[22.383,6.314,109,1.21,.976,1.019,-.02],
    [23.314,4.25,49,.984,1.226,1.112,-.234],[20.731,7.61,-26,.955,.686,.85,-.06],
    [-4.26,-1.999,-16,.731,.432,.59,-.193],[-9.283,3.096,16,.791,.753,.801,-.134],
    [-16.691,-5.474,-73,.722,.643,.78,-.267],[-20.16,-11,48,.579,.527,.61,-.074],
    [-27.343,-20.004,29,.884,.717,1.15,-.093],[-31.65,-20.155,12,1.016,.873,.848,-.181],
    [-29.547,-27.633,-26,.759,.649,.86,-.263],[-35.815,-36.416,3,.869,.659,.58,-.114],
    [-46.121,-39.425,-64,1.184,.794,.78,-.31],[-42.685,-52.55,36,.757,.578,.725,-.227],
    [-56.289,-47.516,22,.736,.529,.746,-.084]]){
    const rock=brook.piece('Marl',u,v,a,[w,h,d],dy);
    if(h>.65){
      const moss=brook.piece('Moss',u+.126,v-.004,a+67,[.878*d,.24*h,.817*w]);
      moss.y=rock.y+1.184*h;
    }
  }
  for(const [u,v,a,k,dy] of [[2.938,-3.173,47,.79,.156],[3.019,3.733,-116,.811,.213],
    [4.857,3.295,18,.623,.137],[5.683,.051,-16,.859,.172],[6.249,-.32,91,.466,.145],
    [6.503,4.014,15,.884,.094],[9.964,1.725,126,.626,.063],[12.32,5.294,65,.82,.039],
    [-2.979,2.799,49,1.123,.139],[-3.762,-2.237,-9,1.167,.214],[-5.48,2.3,36,.828,.15],
    [-8.483,2.982,48,.473,.06],[-9.861,1.83,-5,.82,.047],[-10.77,.327,32,.566,.142],
    [-18.13,-8.3,16,.608,.023],[-19.91,-8.59,14,.78,.087],[-30.532,-25.72,74,.714,.071],
    [-31.63,-23.314,24,1.019,.13],[-33.281,-25.915,27,.56,.127],[-49.822,-42.681,21,1.38,.196]]){
    setWater('Shingle',u,v,a,k,dy);
  }
  // One gnarled oak shelters the gatherable on the near bank.
  // Leave a clear line over the water to the pasture and the watch.
  brook.grove([
    ['WindOak',7.33,-6.788,12,2.458,1.06],['Bank willow',20.491,10.74,213,1.288],
    ['HillOak',-20.532,20.382,123,2.16,1.12],
    ['Bank willow',-22.736,-18.896,28,1.291],
    ['River birch',-32.86,-34.67,58,1.52],['Bank willow',-43.61,-39.68,147,1.393]
  ]);
  for(const [u,v,a,k] of [[2.961,3.612,32,.812],[5.79,-1.783,174,.94],
    [5.981,4.149,94,.967],[9.92,5.371,23,.84],[13.521,3.283,99,1.193],
    [15.136,3.449,14,.76],[18.068,7.74,36,1.01],[-3.51,-2.882,73,.963],
    [-4.639,2.347,-59,.817],[-5.183,2.987,28,.98],[-8.349,-.25,48,.934],
    [-12.144,-1.175,31,.879],[-13.43,-1.999,-8,1.18],[-18.421,-1.708,81,.965],
    [-16.769,-7.135,28,.852],[-20.212,-10.984,2,1.065],[-26.814,-14.989,86,1.182],
    [-24.892,-13.345,113,.923],[-31.911,-21.644,16,1.12],[-33.398,-30.46,82,.894],
    [-41.515,-34.198,64,1.029],[-46.336,-40.056,-44,.879],[-45.284,-41.812,42,1.26],
    [-48.414,-42.621,-31,1.144],[-50.723,-43.247,-41,1.29],[-42.918,-50.75,36,.837],
    [-54.728,-48.182,61,.914],[-53.734,-46.378,159,1.043],[-47.54,-55.647,-36,1.176]]){
    brook.piece('Rushes',u,v,a,k,-.042).station=false;
  }
  for(const [u,v,a,k] of [[-5.668,-.204,163,.842],[-6.644,.463,3,.604],
    [17.36,6.772,19,.966],[16.557,6.648,-84,.697],[-13.881,.714,47,.81],
    [-25.946,-15.237,115,.914],[-44.793,-42.875,81,1.063],[-46.331,-44.257,87,.899],
    [-45.126,-43.974,27,.728],[-50.624,-46.037,19,.933],[-51.678,-46.745,126,1.163],
    [-52.485,-46.722,-48,.797],[-50.918,-47.829,86,.746],[-44.236,-49.178,6,.912],
    [-45.322,-49.135,-98,.739],[-46.358,-51.346,12,1.02],[-51.734,-53.221,-28,.782]]){
    setWater('Pool leaves',u,v,a,k,.006).station=false;
  }
  bank(brook,7.821,-4.517,-41,4.83,1.36,1.124,'Foxglove');
  bank(brook,6.662,7.923,33,5.317,1.45,1.151,'Daisy');
  bank(brook,-5.162,5.545,-21,4.13,1.612,1.037,'Foxglove');
  for(const [u,v,a,k] of [[5.387,-3.841,1,.697],[7.874,-4.377,67,.83],
    [-5.922,-1.862,37,.754],[-5.963,4.221,43,.931],[10.37,.647,6,.963],
    [21.367,4.381,95,1.17],[-17.361,-3.784,56,.883],[-28.018,-17.241,-67,1.061]]){
    brook.edge('Fern',u,v,a,k);
  }
  herb(brook,'foam',4.454,-6.102,-61,1.223);
  herb(brook,'sedge',-13.04,-5.293,106,.833);
  alder(brook,'shallows',-19.71,-3.673,63,1.216);
  // A side track peels off above the old stock pond. The creel is
  // visible through the trunks. Follow the empty skids up the bank and
  // look behind the last unbucked log for the woodcutters’ pay.
  const landing={x:r.x-60,z:r.z-40},wood=grouping(landing);
  places.push({...landing,label:'Alder Landing',symbol:'timber'});
  clearing(landing,-1,3,14,14,24);
  clearing(r,-39,-62,21,5,-12);
  clearing(r,-37,-19,16,6,-29);
  brook.path(3.61,[[-28.85,-68.86],[-33.74,-67.14],[-37.62,-64.26],[-42.86,-62.59],
    [-49.56,-63.142],[-54.944,-62.544],[-59.361,-59.819],[-61.547,-55.852],
    [-61.378,-51.822],[-59.932,-47.128],[-57.138,-43.629],[-56.163,-40.143],
    [-56.491,-36.845],[-55.373,-33.56],[-51.675,-30.411],[-45.318,-28.413],
    [-39.23,-25.819],[-35.41,-21.59],[-33.58,-16.88],[-30.49,-12.625],
    [-27.41,-10.746],[-25.824,-7.77],[-23.296,-3.499],[-22.976,1.97],
    [-20.67,4.432],[-17.68,6.544],[-16.128,10.838]]);
  wood.path(2.49,[[3.71,-.92],[6.341,-1.647],[7.54,-1.762]]);
  wood.yard(.288,1.089,6.127,4.776,12,.923);
  wood.yard(-2.844,1.565,5.055,4.607,19,.812);
  wood.yard(7.381,-1.589,1.14,1.26,-41,.639);
  const rod=wood.piece('Reed float',7.697,-2.523,-4,.993,-.016);
  resources.push({key:'glen/stock',kind:5,x:rod.x,z:rod.z});
  wood.piece('Log shelter',-4.232,.575,106,1.697,-.079);
  wood.piece('Rope coil',-.732,-.252,119,.822);
  wood.edge('Skid log',-1.682,7.875,75,[1.325,1.48,1.51]);
  wood.piece('Saw block',.284,4.481,125,1.278,-.097);
  wood.piece('Coppice stool',-7.371,-5.76,79,1.284,-.118);
  wood.grove([['WindOak',-16.31,-5.457,-18,2.341,1.062],
    ['River birch',-12.186,19.214,112,1.592]]);
  alder(wood,'creel',-5.795,-13.212,-45,1.244);
  alder(wood,'block',-.39,15.471,154,1.114);
  alder(wood,'springwood',-18.744,9.646,99,1.239);
  alder(wood,'felling',11.559,12.832,28,.917);
  alder(wood,'sapling',18.993,20.966,117,1.191);
  herb(wood,'lily',4.871,-4.909,-12,.931);
  wood.wall([[-7.211,10.355],[-2.622,11.548],[2.931,11.531]],-1,true);
  wood.wall([[1.032,-16.492],[3.273,-19.724],[7.771,-21.033]],0,true);
  wood.edge('Hurdle',-9.529,-5.828,115,1.137);
  wood.edge('Lost basket',-7.173,-5.483,156,.982);
  bank(wood,-8.622,-3.114,-41,5.956,1.949,1.13,'Daisy');
  bank(wood,7.282,4.967,76,4.682,2.284,1.092,'Foxglove');
  bank(wood,3.222,-8.152,-73,6.276,1.979,.958,'Daisy');
  bank(wood,-4.729,-6.267,-124,7.952,1.578,1.137,'Thistle');
  bank(wood,14.444,14.25,-22,7.682,2.184,1.107,'Daisy');
  bank(wood,24.329,11.368,51,7.325,2.583,.919,'Thistle');
  bank(wood,36.211,25.44,-17,5.419,1.83,.874,'Daisy');
  // Follow the shorter wheel marks uphill. The high outcrop shelters a
  // second, smaller cut on the far side of the windlass.
  places.push({x:r.x+32,z:r.z+4.7,label:'The Blue Cut',symbol:'mine'});
  clearing(r,38.41,4.956,23.18,20.36,9);
  clearing(r,16.81,-12.63,18.79,6.18,-15);
  clearing(r,17.39,23.71,21.46,7.44,17);
  brook.path(4.68,[[-.634,-17.628],[4.214,-15.521],[10.78,-14.399],[14.644,-12.877],
    [17.664,-10.761],[20.514,-9.443],[24.673,-8.179],[27.354,-5.735],
    [29.71,-2.813],[31.271,.577],[32.625,4.007],[32.913,7.088],[31.717,10.384]]);
  brook.path(2.94,[[32.13,8.699],[29.682,10.96],[28.741,13.745],[26.361,16.824],
    [22.96,19.65],[17.71,21.509],[12.68,22.058],[8.143,23.387],[3.912,25.89],
    [.15,26.599],[-5.934,26.224]]);
  brook.path(3.32,[[31.84,10.154],[33.703,13.438],[37.545,15.351],
    [42.154,15.633],[45.593,13.645],[46.782,9.493],[46.119,5.882],[43.245,4.639]]);
  brook.yard(32.163,4.213,6.158,8.437,-4,.918);
  brook.yard(30.791,-1.521,5.037,6.561,-28,.829);
  brook.yard(44.51,4.626,5.047,6.763,-8,.827);
  brook.yard(23.541,-7.079,3.531,2.872,16,.666);
  // A cut face flanks the crane. Keep the central working floor wide
  // enough to turn, mine and see the switchback behind both seams.
  const lip=brook.piece('Marl',39.872,4.922,-92,[1.926,2.251,1.936]);
  lip.y=71.645;
  hoist(brook,40.923,4.79,-96,1.456);
  vein(brook,'blue',36.68,4.893,-94,[1.661,1.974,1.517],-.186);
  vein(brook,'spur',35.97,-2.155,-128,[1.432,1.68,1.313],-.137);
  for(const [u,v,a,w,h,d,dy] of [
    [38.233,1.137,-85,1.036,1.123,1.202,-.754],
    [38.916,9.85,-61,.98,1.263,1.016,-.97],
    [39.154,-5.918,-125,.861,1.27,.947,-.852],
    [51.356,.088,-96,1.571,1.182,1.643,-.733],
    [53.983,9.411,-58,1.049,.768,1.191,-.969],
    [24.289,4.938,61,1.234,.814,1.285,-1.352]]){
    brook.piece('Slate scarp',u,v,a,[w,h,d],dy);
  }
  brook.piece('Marl',33.946,-7.821,-48,[1.424,1.711,1.524],-.247);
  brook.piece('Marl',24.174,.539,31,[1.286,1.117,1.184],-.019);
  brook.edge('Fallen cart',26.607,.581,153,1.424);
  brook.edge('Ore tub',43.194,8.323,47,1.241);
  brook.edge('Rope coil',43.851,7.747,10,1.112);
  brook.piece('Supply barrel',35.969,11.739,5,1.265,-.209);
  brook.edge('Shingle',27.321,1.741,-32,1).y+=.241;
  brook.edge('Mattock',28.432,1.814,15,1.337).y+=.127;
  for(const [u,v,a,k] of [[27.91,-.764,26,.684],[27.083,-1.529,54,.421],
    [35.261,2.349,26,.743],[36.61,8.027,48,.67],[27.03,6.42,-56,.76]]){
    brook.edge('Scree',u,v,a,k);
  }
  brook.wall([[24.224,-10.489],[20.331,-11.565],[17.103,-13.549]],0,true);
  brook.wall([[14.643,-10.159],[10.893,-11.113],[6.646,-11.251]],-1);
  brook.wall([[11.37,19.566],[16.276,18.672],[21.5,17.316]],0,true);
  brook.edge('Broken basket',20.85,-7.276,111,1.137);
  brook.edge('Flour sack',19.675,-7.087,51,1.18);
  brook.grove([['WindOak',23.734,-21.576,163,2.112,1.045],
    ['Bent pine',56.966,16.611,211,1.533],['WaysideOak',29.191,33.697,17,2.171]]);
  alder(brook,'sluice',19.941,11.811,-85,1.156);
  herb(brook,'waste',27.851,6.272,-24,1.137);
  bank(brook,9.425,-12.487,14,6.316,1.465,.949,'Daisy');
  bank(brook,20.86,-6.781,13,6.871,1.921,1.185,'Poppy');
  bank(brook,22.239,-11.881,16,6.96,1.442,1.224,'Daisy');
  bank(brook,27.435,-7.926,-19,4.298,1.461,1.109,'Thistle');
  bank(brook,28.912,5.92,-61,4.926,1.862,1.038,'Daisy');
  bank(brook,32.361,11.231,17,5.846,1.782,1.016,'Daisy');
  bank(brook,34.112,-4.815,-46,6.261,1.482,.961,'Thistle');
  bank(brook,27.199,13.56,-46,5.17,2.136,.986,'Thistle');
  bank(brook,14.12,19.673,-11,6.473,1.893,.986,'Daisy');
  coffer(landing,'woodcutters-pay','Woodcutters’ paybox',-5.827,6.471,65,[1.552,2.074],
    [['Silver',7],['Alder timber',2]]);
  coffer(r,'powder-box','Foreman’s stores',46.228,1.041,23,[46.6,6.762],
    [['Iron ore',2],['Silver',5]]);
  // In a road group the player walks from +Z to -Z. Positive X is
  // on the player's right. The pivot and heading follow the edited trail.
  const bends=kit.bends={};
  function bend(key,w,d,label,symbol){
    const origin=bends[key]=greenhollowBend(country.roads,key);
    const {x,z}=origin;
    clearing(origin,0,0,w,d);
    if(label)places.push({x,z,label,symbol});
    const g=grouping(origin);
    g.origin=origin;
    return g;
  }
  function rack(g,u,v,turn,k,loaded=true){
    const house=g.piece('Bee house',u,v,turn,k);
    const anchor=(name,l,h,d,yaw,size)=>{
      const [x,z]=along(house.x,house.z,house.yaw*Math.PI/180,l*k,d*k);
      const p=piece(name,x,z,house.yaw+yaw,k*size);
      p.y=house.y+h*k;
    };
    for(const [x,h,d,yaw,size] of [[-.784,.506,.031,7,1],[.159,.506,.082,-13,.924],
        [-.789,1.395,.025,5,.877],[-.045,1.395,.14,-5,.964],[.764,1.395,-.009,11,1.024]]){
      if(loaded||yaw===5||yaw===-13)anchor('Corn skep',x,h,d,yaw,size);
    }
    anchor('Honey crock',.849,.506,.337,-11,1.072);
    anchor('Broken comb',.613,.028,.953,-8,.904);
    if(!loaded){
      const p=g.edge('Corn skep',u+.79,v+1.619,turn+76,.884);
      p.roll+=89;p.y+=.301;
    }
  }

  // An old pear still in flower at harvest. The wind has carried the
  // petals past the tree, down the narrow detour to the keeper's money.
  const honey=bend('pear',23,24,'The Late Pear','hives');
  honey.grove([['Late pear',-3.463,.685,-17,1.031,.862],['HillOak',-13.691,6.418,-179,1.849],
    ['WindOak',-17.334,-4.146,41,1.327],['WaysideOak',-21.962,-8.673,9,1.467],
    ['Russet',-12.338,-13.471,109,.788],['River birch',-7.964,-14.351,9,1.319],
    ['River birch',-9.252,-16.418,163,.991],['WindOak',16.435,-4.682,28,2.211],
    ['HillOak',19.084,-12.734,156,1.531],['WaysideOak',8.378,12.531,-74,1.703],
    ['HillOak',22.26,16.331,-153,1.466],['River birch',-8.54,16.522,56,1.228],
    ['Russet',12.042,5.646,-88,.769],['Russet',11.343,.43,77,.816]]);
  honey.path(1.48,[[-.48,9.3],[-1.794,6.372],[-4.927,4.921],[-7.057,2.71],
    [-7.714,-.426],[-7.47,-3.896],[-4.842,-5.572],[-1.698,-5.969],[-.48,-6.376]]);
  honey.path(1.67,[[.07,5.15],[1.618,3.911],[3.992,2.573],[5.594,1.661]]);
  honey.yard(3.964,1.27,2.063,2.317,-61,.649);
  honey.yard(-3.76,3.371,2.442,1.104,-17,.409);
  honey.yard(-10.761,-3.963,2.861,1.854,61,.364);
  honey.wall([[-24.079,-11.491],[-17.83,-9.843],[-4.2,-8.875],[-2.413,-8.956]],-1);
  honey.wall([[1.843,-9.019],[6.15,-9.093],[14.932,-9.84],[21.866,-10.091]],-1);
  honey.wall([[6.969,10.031],[7.823,5.763],[8.216,1.058],[8.087,-4.472]],1);
  honey.wall([[-12.277,17.582],[-10.122,12.16],[-10.664,5.156]],-1,true);
  honey.edge('Crook light',-5.824,2.313,2,1.084);
  honey.edge('Pail',-6.061,2.567,-29,1.093);
  honey.edge('Marl',-3.12,2.085,-36,[.528,.413,.563]);
  honey.edge('Scree',-3.294,2.251,-62,.777);
  honey.edge('Moss slab',7.216,1.883,-24,.574);
  rack(honey,4.931,-.715,-33,1.148);
  for(const [u,v,a,k] of [[-1.742,2.262,51,.873],[-1.548,1.448,-34,1.293],[-1.483,-.397,28,.832],
    [-2.46,2.619,123,.627],[-5.729,-1.826,129,.996],[-6.492,-3.354,27,.919],[-5.267,-5.957,-21,.642]]){
    const drop=honey.edge('Pear drift',u,v,a,k);
    drop.y+=.048;drop.border=true;
    honey.yard(u,v,1.2*k,.635*k,a,.426);
  }
  honey.edge('Picker ladder',-12.024,-11.671,-21,.984);
  honey.edge('Lost basket',-11.428,-10.851,-64,.837);
  honey.edge('Dovecote',-16.674,-17.117,38,.842);
  honey.grain(12.326,-19.526,7.372,8.231,-6,.168);
  for(const [u,v,a,len,depth,k,flower] of [[-2.436,-1.85,72,5.692,2.138,1.054,'Daisy'],
    [-3.816,1.694,-23,4.27,1.481,1.124,'Daisy'],[-4.306,-8.867,-12,4.691,1.057,.86,'Daisy'],
    [2.598,-1.226,63,5.396,1.785,1.269,'Foxglove'],[5.98,-1.865,-6,4.516,1.863,1.069,'Foxglove'],
    [6.179,3.043,42,4.703,1.79,1.33,'Foxglove'],[-9.346,1.818,64,5.833,2.037,1.442,'Foxglove'],
    [-9.731,-5.765,17,5.986,1.38,1.013,'Daisy']])bank(honey,u,v,a,len,depth,k,flower);
  herb(honey,'nectar',2.52,1.728,114,1.16);
  herb(honey,'pollen',-7.134,-5.803,-69,1.261);
  alder(honey,'waxwood',-13.16,-2.433,23,1.153);
  coffer(honey.origin,'honey-purse','Keeper’s purse',-10.231,-3.417,79,[-7.312,-2.655],
    [['Silver',6],['Bramble berries',3]]);

  // The missing watch. Fresh tracks lead off the left shoulder into a
  // shaded gully. The fallen trunk rests on the limestone, not the path.
  const wind=bend('wind',26,34,'The Windthrow','windthrow');
  const log=wind.piece('Windthrow',.12,.1,-6,1.036,.721);
  wind.piece('Lost pennon',.12,.1,-6,1.036).y=log.y;
  wind.piece('Shield and pack',-2.528,6.598,28,1.125,-.024);
  wind.edge('Marl',-4.214,4.972,25,[1.139,.916,1.014]);
  wind.edge('Marl',-4.631,6.026,-14,[.931,.648,.813]);
  wind.edge('Marl',-4.818,7.533,64,[.58,.309,.472]);
  wind.edge('Marl',-6.726,3.951,130,[1.527,.732,.929]);
  wind.edge('Marl',-10.428,2.61,64,[1.079,1.076,1.377]);
  for(const [u,v,a,w,h,d,y] of [
    [6.537,.317,-62,1.129,1.413,1.213,-.026],[9.985,-1.318,-108,1.376,.92,.962,-.193],
    [5.14,4.817,-103,.932,.779,.743,-.08],[7.165,8.512,-57,1.126,.767,1.053,-.621],
    [5.164,10.367,-76,.583,.498,.704,-.418],[10.48,12.328,-44,1.481,1.011,.928,-.521],
    [5.184,-5.284,-34,.969,1.072,.903,-.221],[10.26,-7.12,-88,1.331,1.468,1.191,-.242],
    [6.301,-12.583,-106,.882,.721,.97,-.171],[-6.701,-.214,96,1.364,.772,1.017,-.09],
    [-6.918,-5.756,77,1.274,.827,1.148,-.346],[-11.151,-2.576,48,1.537,1.143,1.25,-.234],
    [-14.14,-8.332,87,1.277,1.261,.963,-.412],[-6.723,-14.739,142,.84,.704,.716,-.32],
    [-18.616,3.421,113,1.224,.663,1.014,-.386],[-9.294,12.196,37,1.431,.927,1.211,-.428],
    [-6.884,15.658,105,1.473,.568,.998,-.826]]){
    wind.piece('High shelf',u,v,a,[w,h,d],y);
  }
  wind.grove([['Cliff pine',-6.997,4.353,-32,1.411],['Cliff pine',-10.007,7.327,47,1.214],
    ['Cliff pine',-4.888,11.494,-117,1.426],['Cliff pine',-4.022,18.109,137,.943],
    ['Cliff pine',-9.461,19.221,14,1.152],['Cliff pine',-16.172,14.01,74,1.447],
    ['Cliff pine',3.636,13.964,-148,1.164],['Cliff pine',5.266,17.549,65,1.471],
    ['Cliff pine',9.456,6.623,11,1.322],['Cliff pine',13.269,4.157,80,1.66],
    ['Cliff pine',8.482,-13.379,-17,1.309],['Cliff pine',4.516,-16.011,-33,1.188],
    ['Cliff pine',10.731,-21.466,151,1.518],['Cliff pine',-5.936,-8.286,-16,1.369],
    ['Cliff pine',-4.936,-15.155,138,1.412],['Cliff pine',-9.688,-14.892,12,1.173],
    ['Cliff pine',-7.485,-24.642,73,1.112],['Cliff pine',-21.126,-12.894,43,1.339],
    ['Terrace cedar',-14.613,21.126,78,1.214],['Cedar',-17.341,20.515,35,1.537],
    ['Bent pine',-5.103,28.671,-38,1.144],['Cliff pine',1.646,23.427,-103,1.362],
    ['HillOak',5.158,28.871,6,1.549],['Cedar',11.064,26.787,174,1.177],
    ['Cliff pine',14.528,19.321,18,.932],['Terrace cedar',17.883,13.272,51,1.231],
    ['Cliff pine',-13.573,-22.466,-61,1.297],['Cliff pine',-13.986,-26.718,104,1.13],
    ['Terrace cedar',-18.725,-19.184,31,1.502],['Cliff pine',2.561,-26.678,133,1.216],
    ['Cedar',-18.771,9.041,-42,1.291],['Cliff pine',20.634,2.231,-10,1.684]]);
  wind.yard(-1.986,6.628,1.736,1.229,32,.717);
  wind.yard(-4.249,8.09,2.876,.74,-16,.482);
  wind.yard(-.033,.126,2.247,5.678,6,.426);
  wind.edge('Paired boots',-3.563,7.884,79,.997);
  for(const [x,z,a,k] of [[-2.334,8.146,76,1.072],[-4.972,8.638,101,1.094],
    [-6.867,7.892,81,.965],[-8.336,7.391,68,.76]])wind.edge('Footprints',x,z,a,k);
  for(const [x,z,a,k] of [[-2.465,4.879,91,1.136],[-2.143,3.486,143,.831],[-1.987,.757,75,1.237],
    [2.786,9.867,51,1.218],[1.784,9.061,97,.897],[2.109,5.714,-129,1.103],[1.796,4.968,-66,.858],
    [3.046,.773,88,1.103],[1.76,-.85,27,.929],[-3.79,-7.948,-62,1.331],[-2.597,-8.952,127,.823],
    [2.138,-10.93,121,1.388],[-5.447,9.614,43,1.181],[-3.791,11.117,-134,1.619]]){
    wind.edge('Brake',x,z,a,k);
    if(k>1.12)wind.edge('Brake',x+.27,z+.676,a+127,k*.576);
  }
  for(const [u,v,a,len,depth,k] of [[-2.1,2.753,89,5.984,1.176,.947],
    [1.894,6.707,89,6.243,1.157,1.068],[-3.451,13.971,63,7.72,1.736,1.218],
    [-3.187,-6.817,78,7.037,1.812,.953],[1.653,-3.775,74,6.14,1.107,.953]]){
    bank(wind,u,v,a,len,depth,k,'WoodSorrel');
  }
  wind.edge('Scree',.7,2.64,68,1.184);
  wind.edge('Scree',-.429,1.439,27,.713);
  wind.edge('Scree',-1.071,4.456,98,.951);
  wind.edge('Scree',1.366,7.836,59,.899);
  wind.edge('Scree',-.846,-6.116,-48,1.619);
  wind.edge('Shingle',-.312,-.876,32,[.714,1,.825]).y+=.069;
  wind.edge('Shingle',.442,-1.248,117,[.537,1,.614]).y+=.096;
  wind.edge('Shingle',.82,-2.452,59,[.621,1,.728]).y+=.076;
  wind.edge('Shingle',-.746,-4.315,18,[.811,1,.891]).y+=.082;
  herb(wind,'scabbard',-4.227,9.133,118,1.083);
  vein(wind,'ochre',2.836,-8.197,-83,.967,-.149);
  alder(wind,'widow',-8.216,22.764,121,1.214);

  byways({kit,land,west,country,grouping,clearing,bend,bank,alder,vein,herb,station,rack,hoist,coffer,hash});
}
if(typeof module!=='undefined')module.exports=args=>greenhollowVale(args,require('./byways.js'));
