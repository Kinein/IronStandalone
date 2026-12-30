// The first two roads branch at the broken wheel. The gristmill and
// fold remain the existing destinations. Smaller paths and resources
// belong to a person or a process you can see along the way.
function greenhollowLanes(tools){
  wagonMill(tools);
  brambleWatch(tools);
  scoutApproach(tools);
  southgate(tools);
  grainRoad(tools);
  cattleCrossing(tools);
  sunkenWay(tools);
  villageStreet(tools);
}

function wagonMill({kit,west,grouping,alder,vein,herb,station,flowers,edge,berry}){
  const origin=west.sites.get('wagon'),mill=grouping(origin);
  const [x,z]=mill.loc(-4,-78);
  kit.places.push({x,z,label:'Miller’s Hill',symbol:'grist'});
  // The brambles already in the opening view are real gathering spots.
  // Leave the fire, doors, mailbox and the two quest sockets clear.
  station(mill,'porridge',0,'Bramble',-8.188,3.864,-8,1.24);
  station(mill,'flints',0,'Bramble',9.83,-.784,-112,.974);
  herb(mill,'tent',-6.731,3.627,63,1.059);
  herb(mill,'campwall',8.636,-5.392,-18,.932);

  // The rock behind the resting place is open on its bench side. Iron
  // exposed by wall building is the first seam you can see from a path.
  mill.edge('Marl',-13.647,-12.616,-41,[.89,.57,.918],-.343);
  vein(mill,'bench',-10.249,-11.227,66,.81,-.164);
  mill.edge('Scree',-9.044,-11.257,87,.839);
  mill.edge('Pail',-9.281,-13.394,-12,.739);
  mill.path(1.217,[[-1.147,-13.347],[-3.837,-13.199],[-6.431,-12.144],[-8.248,-12.491]]);
  mill.yard(-8.552,-12.141,2.526,1.546,104,.59);
  alder(mill,'beam',-3.682,-7.984,61,.886);
  flowers(mill,'Daisy',[-6.041,-8.367,19,6.244,1.547,1.12],[-7.295,-11.087,-21,2.242,.761,.833]);
  edge(mill,'Brake',[-8.391,-9.327,-43,.861],[-9.932,-14.141,-57,1.172]);
  // The wheel track through the grain is raised and dry. The lee of
  // the bank catches blossom around one split tree and its old picker.
  mill.grove([['Late pear',-8.682,-40.54,34,1.202],['River birch',-7.136,-35.492,-54,.917],
    ['River birch',-5.648,-38.472,11,1.247],['HillOak',-31.471,-39.283,-89,1.641],
    ['Russet',-9.918,-53.26,73,.946],['Cypress',-11.868,-57.441,19,1.012],
    ['Cypress',-10.32,-57.56,81,1.18],['HillOak',-28.517,-61.711,146,1.793],
    ['Pasture oak',29.224,-51.048,-108,1.473],['River birch',27.996,-55.89,103,.991],
    ['WindOak',-23.028,-80.203,14,1.636],['WaysideOak',-19.683,-94.711,47,1.805],
    ['River birch',-13.483,-93.911,93,1.112],['River birch',-9.472,-91.521,45,.82],
    ['Cypress',13.871,-84.339,37,1.329],['Cypress',15.781,-88.022,78,1.031]]);
  mill.edge('Pear drift',-6.472,-39.411,41,1.124);
  mill.piece('Marl',-5.286,-41.8,56,[.891,.767,1.221],-.376);
  mill.edge('Moss slab',-7.584,-42.533,27,1.039);
  mill.edge('Basket',-4.631,-39.762,57,1.043);
  mill.edge('Windfalls',-5.187,-39.274,12,.893);
  mill.edge('Windfalls',-4.049,-39.017,36,.661);
  mill.edge('Lost basket',-3.932,-38.619,-32,.902);
  herb(mill,'lee-bank',-2.505,-42.679,-11,.934);
  flowers(mill,'Poppy',[-5.706,-37.212,9,4.637,1.368,.973],[-4.287,-47.638,69,11.417,2.208,1.491],
    [-1.992,-54.209,-72,5.61,1.694,1.354],[6.563,-48.738,-64,2.308,1.091,1.078]);
  flowers(mill,'WoodSorrel',[-4.522,-43.254,34,6.313,2.239,1.165],[4.937,-52.836,79,6.937,1.434,1.062]);
  mill.edge('Skid log',-6.976,-50.491,14,.757);
  alder(mill,'dry',-5.144,-52.164,38,.983);
  // A return gate in the rail. The oxen and the people drawing the cart
  // use the same trough. Their feet wear a second path around the barrel.
  mill.wall([[14.271,-61.978],[10.23,-60.072],[6.97,-59.71]],0,true);
  mill.edge('Stock trough',13.204,-64.513,103,1.116);
  mill.edge('Hay crib',13.93,-68.772,6,.952);
  mill.edge('Pail',12.103,-63.412,47,.88);
  mill.edge('Wool hurdles',14.396,-73.202,-58,.948);
  mill.edge('Crook light',5.38,-65.628,61,1.07,-.283);
  mill.yard(9.269,-64.071,4.971,2.974,48,.862);
  mill.yard(9.048,-68.64,4.452,3.681,-48,.42);
  mill.path(1.738,[[1.132,-60.821],[2.158,-62.69],[2.079,-65.821],
    [3.692,-67.159],[6.817,-67.191],[8.892,-66.748],[9.527,-64.229]]);
  mill.edge('Sheaf',-5.249,-65.339,13,1.086);
  mill.edge('Sheaf',-6.161,-64.127,78,.947);
  mill.edge('Sheaf',-6.812,-64.852,-54,1.189);
  mill.edge('Basket',-5.372,-66.103,71,.884);
  mill.edge('Pail',-13.406,-71.749,-28,.873);
  flowers(mill,'Poppy',[-4.071,-63.622,46,5.643,1.239,1.103],[10.396,-59.404,8,7.959,1.52,1.068]);
  const [u,v]=mill.loc(11.78,-64.917);
  kit.resources.push({key:'glen/draught',kind:1,x:u,z:v});
  berry(mill,'miller',-12.852,-74.172,-73,.967);
  mill.wall([[-23.839,-86.933],[-16.344,-88.604],[-10.222,-88.192],[-6.628,-87.56]],-1);
  mill.wall([[.419,-93.671],[4.492,-93.803],[9.231,-91.491]],1,true);
  mill.piece('Marl',-11.643,-86.377,42,[1.229,.881,1.169],-.237);
  mill.edge('Moss slab',-12.828,-84.65,33,1.013);
  herb(mill,'wildrye',-8.98,-85.661,-25,1.01);
}

function brambleWatch({kit,land,grouping,clearing,herb,coffer,edge}){
  // An old road of dressed stone, a patched-in timber gallery and the
  // same strip of cloth caught in the apple hedge farther up the trail.
  const n=land.brook.watch,watch=grouping(n);
  kit.bends.watch=n;
  kit.places.push({x:n.x,z:n.z,label:'Bramble Watch',symbol:'lookout'});
  clearing(n,-3.3,4.933,19.453,10.497);
  function mount(mesh,u,v,h=0,turn=0,k=1){
    const p=watch.piece(mesh,u,v,turn,k);
    p.y=n.y+h;
    return p;
  }
  mount('Watch stair',0,0);
  mount('Watch trestle',0,0);
  mount('Watch canopy',-4.153,3.16,n.walk);
  mount('Watch drape',1.479,4.372,n.walk+.925);
  mount('Watch ivy',-3.451,4.475,n.walk-.192);
  mount('Spill ivy',-.765,4.49,n.walk-.277,0,1.278);
  mount('Spill ivy',-6.121,4.498,5.148,-4,1.684);
  mount('Spill ivy',-.897,-1.709,5.291,179,1.161);
  mount('Latcher',2.769,4.451,3.727,-9,1.032);
  watch.grove([['Crest oak',5.917,3.338,-13,.906,1.158],['River birch',-15.584,-2.61,64,1.075],
    ['Cypress',-17.519,-3.981,-64,1.12],['River birch',-14.29,-3.721,-45,.843]]);
  watch.yard(-16.227,3.246,3.322,1.523,-3,.668);
  watch.path(1.386,[[3.171,12.803],[.628,11.636],[-3.178,10.228],[-6.652,9.662],
    [-12.241,9.41],[-16.212,8.118],[-18.106,5.773],[-18.137,4.341],[-16.642,3.204]]);
  for(const [u,v,a,w,h,d,y] of [[-5.363,5.264,17,.813,.741,.674,-.271],
    [-3.455,5.131,63,.641,.561,.646,-.123],[-8.574,4.567,37,.934,1.583,.671,-.263],
    [-10.546,4.863,-6,.762,.84,.697,-.252],[-6.373,6.135,-36,.791,.57,.721,-.317],
    [5.548,5.381,41,.691,.592,.674,-.176],[8.826,4.279,-16,.953,.73,.771,-.269],
    [11.397,2.127,78,.777,.516,.643,-.267],[-15.17,4.536,45,.395,.335,.283,-.175]]){
    watch.piece('Marl',u,v,a,[w,h,d],y);
  }
  edge(watch,'Gold bracken',[-2.534,5.222,42,1.19],[-6.959,5.697,-17,.843],
    [4.227,5.997,-78,1.148],[9.723,4.789,114,.978]);
  edge(watch,'Crab rose',[10.984,3.158,57,1.114],[-8.182,5.682,16,1.079],[-12.744,4.81,11,.902]);
  edge(watch,'Cornbells',[-3.924,6.341,-2,.899],[5.41,6.466,-8,.761],[-14.682,5.477,-12,1.077],
    [-16.421,1.374,23,.952],[8.326,5.958,47,1.117]);
  edge(watch,'Tread flags',[-.414,.338,13,1.248,.008],[1.098,3.923,27,.846,.014],
    [2.414,7.138,29,.692,.015],[-.649,-3.619,-167,.839,.009],[-16.818,3.345,69,.689,.022]);
  herb(watch,'crenel',-10.951,6.141,42,.903);
  watch.edge('Scree',-16.864,2.054,17,.912);
  watch.edge('Scree',3.897,5.632,17,.719);
  watch.edge('River stones',-4.473,5.651,-70,.733);
  coffer(n,'watch-keeper','Lookout’s pay',2.559,3.182,-88.9,[-3.119,3.195],
    [['Silver',9],['Linen splint',1]]);
}

function scoutApproach({kit,bend,alder,vein,herb,flowers,edge,berry}){
  const bendFruit=bend('verge',29,30);
  // A single trail from the wreck. The rider cut through the fence and
  // scattered fruit downhill. The next clue is the packing yard below.
  bendFruit.grove([['Briar apple',5.229,6.927,-14,1.102,1.121],
    ['River birch',13.549,-2.974,-13,.902],['River birch',12.799,-.791,-34,1.121],
    ['WindOak',-9.558,24.017,36,1.281,1.163],['Cypress',-17.428,20.837,-17,1.156],
    ['Russet',-20.132,.314,-14,.911],['Russet',-22.631,-4.593,14,.879],
    ['WindOak',-38.296,-12.712,166,1.657]]);
  bendFruit.piece('Marl',6.26,13.114,116,[.785,.58,.624],-.254);
  bendFruit.piece('Marl',5.153,15.383,69,[.719,.664,.546],-.174);
  bendFruit.edge('Marl',6.678,4.26,47,[.947,.771,.684],-.201);
  bendFruit.edge('Spilled pippins',3.874,9.847,19,1.119,.022);
  bendFruit.edge('Tread flags',1.389,12.746,-24,.64,.003);
  bendFruit.edge('Tread flags',-.583,8.084,8,.826,.007);
  bendFruit.edge('Crab rose',4.779,13.771,69,1.127,-.127);
  bendFruit.edge('Crab rose',4.286,16.843,-13,.809,-.127);
  edge(bendFruit,'Cornbells',[-3.699,10.873,72,1.074],[-4.873,9.546,5,.79],
    [5.692,2.729,23,.981],[-7.761,21.536,-33,.823]);
  edge(bendFruit,'Pear drift',[3.223,7.143,128,.753,.032],[2.614,5.483,-41,.875,.044]);
  flowers(bendFruit,'Daisy',[-4.619,14.315,66,8.249,1.264,1.048],[3.327,4.173,59,3.575,1.787,.814]);
  // The cut bank runs out into grass. Leave the line over the fold open.
  bendFruit.wall([[7.613,6.797],[7.29,.715]],0,true);
  // One torn strip catches over the top split, still visible past the
  // apple trunk. Follow the rail's slope, including the downhill end.
  const bar=bendFruit.edge('Split rail',5.988,-.894,-51.4,1.066,-.062);
  const rag=bendFruit.piece('Rail ribbon',5.369,-1.319,-51.4,[1.78,1.143,1.176]);
  Object.assign(rag,{y:bar.y+1.052-.737*Math.sin(bar.roll*Math.PI/180),pitch:bar.pitch,roll:bar.roll-1.24});
  bendFruit.wall([[4.645,-2.438],[5.01,-6.285]],-1,true);
  bendFruit.piece('Marl',6.361,-6.687,-41,[.897,.748,1.075],-.147);
  bendFruit.edge('Scree',5.644,-8.213,107,1.22);
  herb(bendFruit,'pippin',5.011,4.836,47,.993);
  berry(bendFruit,'steep',3.975,-7.228,47,1.064);
  bendFruit.edge('Tread flags',-.756,-7.624,8,.482,.017);
  bendFruit.edge('Windfalls',7.915,1.715,8,.889);
  bendFruit.wall([[-7.32,6.963],[-10.721,3.92],[-13.998,.84]],0,true);
  bendFruit.edge('Footprints',-1.026,-9.109,45,1.041);
  bendFruit.edge('Footprints',.247,-10.428,119,1.091);
  bendFruit.edge('Hurdle',-4.684,-2.155,83,.93);
  alder(bendFruit,'bundle',-6.089,-4.372,-9,1.081);
  bendFruit.edge('Skid log',-6.936,-3.178,-52,.784);
  flowers(bendFruit,'WoodSorrel',[-6.593,-3.621,5,4.649,1.766,1.142],
    [7.367,-9.623,72,5.193,1.242,1.306],[3.72,-17.916,98,8.546,2.261,1.139]);
  bendFruit.grove([['HillOak',9.268,-17.417,-1,1.742],['Cypress',11.459,-21.041,-41,.928],
    ['River birch',16.655,-28.732,68,.917],['Russet',-16.84,-23.607,99,1.03]]);
  bendFruit.edge('Marl',6.594,-22.143,-48,[.828,.658,1.112],-.292);
  bendFruit.edge('Gold bracken',5.676,-21.116,82,.821);
  bendFruit.edge('Moss slab',5.363,-23.479,53,1.024);
  bendFruit.edge('Fern',4.537,-24.331,35,1.095);

  // The cottage has a line of trampled grass running from the pasture to
  // a narrow lode. Its stonework came from exactly the same hillside.
  const pasture=bend('copseView',22,28);
  pasture.grove([['River birch',4.607,13.557,43,.951],['River birch',6.342,12.41,18,1.153],
    ['WindOak',-12.468,18.483,-33,1.385],['WaysideOak',10.269,-19.041,116,1.798],
    ['HillOak',-12.913,-9.261,90,1.373],['Cypress',13.687,-20.879,19,1.231]]);
  pasture.piece('Marl',7.609,5.439,45,[.943,.867,1.312],-.268);
  pasture.edge('Split slate',7.282,-1.227,28,.832);
  pasture.edge('Marl',14.783,-6.649,11,[1.113,1.369,1.616],-.344);
  pasture.edge('Marl',16.414,-9.272,3,[1.846,1.903,1.188],-.252);
  pasture.edge('Scree',10.143,-7.268,37,1.144);
  pasture.edge('Ore tub',9.749,-10.747,-65,.972);
  pasture.edge('Rope coil',9.189,-10.85,87,.906);
  pasture.edge('Tread flags',6.676,-7.363,-115,.791,.028);
  pasture.path(1.262,[[-.093,-3.815],[3.382,-5.616],[6.883,-7.43],[8.892,-8.258],[10.296,-8.548]]);
  pasture.yard(9.939,-8.93,2.792,1.919,-19,.741);
  vein(pasture,'cut-wall',11.71,-7.566,-91,.896,-.227);
  berry(pasture,'seeds',-5.597,-6.102,-81,.976);
  alder(pasture,'strut',4.067,-18.589,42,.936);
  edge(pasture,'Crab rose',[-6.263,1.673,64,.942],[6.279,-16.849,-57,1.069]);
  edge(pasture,'Gold bracken',[4.416,3.537,58,1.017],[4.669,4.561,135,.873],
    [12.914,-12.926,-14,1.014]);
  flowers(pasture,'Foxglove',[-5.883,-2.134,82,5.664,1.217,.842],[4.643,7.997,101,6.443,1.259,.811]);
  flowers(pasture,'Daisy',[2.861,-20.576,46,5.814,2.318,1.202],[-6.543,-11.681,134,3.86,.959,.912]);
  herb(pasture,'lime-bank',2.477,-1.763,-106,.851);

  // Downstream a watering place is cut into the pen. The line right
  // passes the tool basket and continues through the trees to the lake.
  const pen=bend('wicket',21,33);
  pen.wall([[-15.744,8.589],[-11.594,5.13],[-9.519,3.051],[-9.131,.147]],0,true);
  pen.wall([[-9.235,-3.487],[-11.294,-8.512],[-16.344,-11.597]],1,true);
  pen.edge('Stock trough',-8.986,6.927,39,1.173);
  pen.edge('Pail',-7.427,6.589,101,.983);
  pen.edge('Hurdle',-9.224,-1.487,82,.876);
  pen.edge('Hay crib',-12.894,11.081,75,.874);
  pen.yard(-7.279,9.544,4.522,2.273,44,.717);
  pen.path(1.379,[[.111,9.141],[-1.761,10.32],[-3.689,10.796],[-5.883,10.612],[-7.622,8.781]]);
  const [wx,wz]=pen.loc(-8.234,7.99);
  kit.resources.push({key:'glen/shepherd',kind:1,x:wx,z:wz});
  pen.edge('Marl',-6.187,-2.682,-48,[.828,.689,.72],-.306);
  alder(pen,'shepherds-crook',-9.683,-3.166,104,1.244);
  edge(pen,'Crab rose',[-4.733,-1.89,37,.923],[-13.581,8.38,53,1.094]);
  edge(pen,'Cornbells',[-3.993,.809,139,.991],[-7.66,4.532,26,.924]);
  flowers(pen,'WoodSorrel',[-7.742,-1.866,73,4.344,1.782,.987],
    [-10.563,4.816,147,4.701,1.379,.927]);
  pen.edge('Tread flags',-.397,-3.841,61,.743,.006);
  pen.grove([['Briar apple',6.829,4.338,30,.988,1.059],['River birch',6.416,7.853,-91,1.087],
    ['River birch',10.317,6.277,17,1.119],['HillOak',11.642,-9.327,-19,1.479],
    ['WindOak',-14.736,-11.782,71,1.579],['River birch',-7.314,-15.268,116,.923],
    ['River birch',-6.384,-17.717,-42,1.109],['Russet',-4.794,-26.611,-13,.844],
    ['WindOak',-12.613,-29.761,81,1.452],['Cypress',13.647,-22.695,23,.983],
    ['Cypress',16.624,-23.741,-117,1.296]]);
  pen.edge('Crab rose',5.263,3.313,-41,.853);
  pen.edge('Rope coil',6.733,1.711,138,1.126);
  pen.edge('Lost basket',7.29,1.839,24,1.036);
  pen.edge('Picker ladder',6.627,4.824,-23,.767);
  pen.edge('Pear drift',4.312,3.226,63,.677,.018);
  pen.edge('Windfalls',4.788,2.858,81,.977);
  pen.edge('Marl',4.759,-6.515,41,[.774,.58,.67],-.291);
  pen.edge('Scree',5.221,-4.451,25,.898);
  pen.edge('Old tablet',4.331,-5.385,37,.931,-.127);
  pen.path(1.164,[[6.208,-1.437],[7.926,.19],[7.585,1.18]]);
  herb(pen,'scribe',3.607,-5.368,119,.902);
  pen.edge('Gold bracken',5.462,-6.936,19,.852);
  pen.edge('Scree',-4.799,-15.099,-67,1.097);
  pen.edge('Moss slab',-5.824,-16.144,151,1.11);
  pen.edge('Nurse log',-3.311,-21.492,-28,1.244);
  alder(pen,'fishing-pole',-4.212,-17.466,101,.991);
  berry(pen,'stray',-1.228,-21.746,-35,1.188);
  pen.edge('Marl',12.991,-21.427,98,[1.014,.772,.954],-.396);
  herb(pen,'fishbone',10.953,-19.871,-37,1.159);
  pen.edge('Tread flags',2.449,-19.723,-58,.698,.008);
  flowers(pen,'Daisy',[2.424,3.936,-18,4.086,1.844,1.122],[7.067,7.818,-16,5.721,1.652,.905],
    [5.703,-6.213,11,5.263,1.779,.874],[-3.17,-20.777,34,6.052,2.586,.772]);
  flowers(pen,'Foxglove',[10.862,-21.745,-51,6.995,1.614,.866]);

  // The climb out of the brook frames the watch. Keep the first view
  // of the gate open across low pasture. Tracks break toward the thicket.
  const hill=bend('timber',25,24);
  hill.grove([['Cypress',-17.441,19.608,71,1.102],['Cypress',-15.164,17.989,52,1.308],
    ['WindOak',-9.823,24.931,-104,1.664,1.097],['River birch',-9.584,8.447,51,.924],
    ['HillOak',-24.698,1.278,134,1.564],['Briar apple',11.182,1.034,61,1.163],
    ['River birch',9.612,4.246,-146,1.371],['River birch',11.386,6.747,3,1.132],
    ['WindOak',17.681,-10.738,118,1.589],['Cypress',22.113,-14.116,11,1.068]]);
  hill.edge('Marl',-8.319,23.149,84,[1.142,.657,1.184],-.273);
  hill.edge('Moss slab',-6.241,21.955,76,.973);
  hill.edge('Scree',-4.59,21.46,-18,1.078);
  hill.edge('Marl',6.196,14.249,57,[.929,.993,.911],-.36);
  hill.edge('Gold bracken',5.074,13.269,11,.896);
  hill.edge('Moss slab',5.168,15.913,-47,1.297);
  hill.edge('Shield and pack',4.581,14.061,-49,1.169);
  hill.edge('Tread flags',.788,15.813,24,.716,.011);
  hill.yard(3.819,13.643,1.516,.991,19,.621);
  hill.edge('Footprints',3.612,13.601,-6,.984);
  hill.edge('Footprints',2.291,11.392,39,1.122);
  herb(hill,'torn',7.672,12.148,-117,.914);
  hill.wall([[-12.937,6.014],[-9.611,3.826],[-5.107,3.361],[-3.021,1.927]],1);
  hill.wall([[3.836,-.127],[6.813,-1.223],[10.296,.07]],0);
  hill.edge('Hurdle',-3.214,.818,131,.927);
  hill.edge('Marl',8.318,-2.267,22,[1.032,.659,.873],-.278);
  hill.edge('Loose board',7.172,-2.579,-41,.868,.019);
  hill.edge('Tread flags',-.679,2.188,-4,1.161,.007);
  hill.edge('Tread flags',1.112,1.364,-134,.754,.015);
  hill.edge('Tread flags',.627,-.818,16,.894,.004);
  hill.edge('Tread flags',.038,-7.244,-168,.6,.011);
  hill.edge('Gold bracken',3.674,-1.512,46,.913);
  edge(hill,'Cornbells',[-3.6,2.943,34,.911],[-5.469,2.897,-24,.846],[8.013,-3.186,42,.769]);
  berry(hill,'stile',-8.18,2.136,74,.916);
  hill.edge('Skid log',-12.983,4.857,57,.687);
  hill.edge('Crab rose',9.517,-4.136,64,.889);
  alder(hill,'crossing',-11.887,1.482,54,.981);
  flowers(hill,'Daisy',[-9.23,1.598,42,4.322,1.27,.979],[11.193,-5.416,-24,8.216,1.751,1.014]);
  flowers(hill,'Poppy',[-4.663,-6.061,44,7.254,1.613,.951],[-8.673,20.913,47,5.457,1.216,1.227]);
}

function southgate({kit,land,grouping,bend,alder,herb,flowers,edge}){
  // Along the grain road the bakery is visible from both the wagon
  // and the watch. The desk and eyepiece stand on the gallery itself.
  const nock=land.brook.tower,study=grouping(nock);
  kit.bends.southgate=nock;
  const raised=(g,y,up=false)=>(mesh,u,v,h=0,yaw=0,k=1)=>{
    const p=g.piece(mesh,u,v,yaw,k);
    p.y=y+h;
    if(up)p.raised=true;
    return p;
  };
  const top=raised(study,nock.y+nock.walk,true);
  kit.scope=top('Watch glass',1.428,.106,.007,-40.2);
  kit.desk=top('Chart desk',-.604,-1.647,.004);
  top('Hollow chart',-.853,-1.587,.928);
  top('North needle',-.082,-1.336,.928,141);
  top('Rope coil',-1.752,-1.389,.031,53,.697);
  top('Latcher',-1.627,2.528,.968,0,.778);

  const bake=bend('bread',26,28,'Sheaf Oven','oven');
  const brick=land.brook.oven,bakery=grouping(brick);
  const lay=raised(bakery,brick.y);
  lay('Sheaf oven',0,0);
  lay('Hearth hook',1.863,.921,0,13);
  lay('Bread peel',-1.272,1.753);
  lay('Oven shelter',-3.03,0);
  lay('Sheaf awning',-3.03,1.239,2.911);
  lay('Bakeboard',-3.03,1.01);
  kit.loaves=lay('Brown loaves',-3.03,1.01,1.012);
  const [shareX,shareZ]=brick.loc(-3.03,1.971);
  kit.resources.push({key:'glen/sheaf',kind:6,x:shareX,z:shareZ,part:kit.loaves});
  const [steamX,steamZ]=brick.loc(.749,-.69);
  kit.bakehouse={x:steamX,z:steamZ,y:brick.y+4.183,size:[.629,.764,.629]};
  lay('Flour sack',-3.81,-.549,.008,-22,.924);
  lay('Flour sack',-3.421,-.351,.014,17,.735);
  lay('Supply barrel',-4.935,-.879,0,26,1.046);
  lay('Pail',-4.945,-.061,.014,-52,.88);
  lay('Tread flags',-.553,2.279,.006,8,1.152);
  lay('Tread flags',-2.612,2.085,.007,-166,.892);
  bakery.yard(-1.861,.972,4.117,3.994,12,.763);
  bakery.path(1.678,[[-3.036,2.553],[-1.131,2.873],[1.263,3.481],[3.931,4.479],[5.49,5.677]]);
  // A short footpath joins the existing drive through the wheat.
  bake.path(1.436,[[-6.751,9.575],[-5.01,6.728],[-4.817,4.296],[-5.431,2.731]]);
  bake.grove([['Crest oak',-15.516,1.985,172,1.143,1.181],['River birch',-17.621,-1.347,37,1.129],
    ['Briar apple',-16.671,-5.894,61,1.042],['Late pear',-8.314,-15.167,-76,.997],
    ['Apple tree',-16.014,-11.396,-74,.88],['HillOak',20.192,-13.277,17,1.461]]);
  bake.wall([[-7.042,5.329],[-10.918,10.423],[-13.184,16.414],[-15.416,22.184]],0,true);
  bake.wall([[-8.081,-3.186],[-8.538,-7.057],[-6.825,-10.141],[-4.841,-17.71]],0,true);
  // A narrow strip stands uncut on the near side of the three stacks.
  bake.grain(6.403,15.46,3.241,19.667,3.173,.094);
  bake.grain(8.563,-12.003,4.611,6.682,9,.087);
  bake.wall([[3.994,29.784],[2.991,23.179],[3.457,16.217],[3.919,10.884]],0,true);
  flowers(bake,'Poppy',[4.819,17.549,86,11.172,1.397,1.121],[4.299,2.276,84,6.72,1.527,.963]);
  bake.edge('Cornbells',3.832,9.886,37,1.024);
  bake.grain(-17.128,15.791,4.81,8.168,-22,.051);
  edge(bake,'Cornbells',[-5.941,5.661,28,.93],[-7.251,8.887,-91,1.31],
    [-6.221,-4.637,-37,.882],[-7.391,-7.491,66,1.376],[3.842,-5.641,73,.957]);
  edge(bake,'Gold bracken',[-9.271,-3.967,17,.998],[-10.573,2.761,-59,1.103]);
  flowers(bake,'Poppy',[-5.721,7.526,-67,6.393,2.114,1.184],
    [-5.832,-6.192,69,5.611,1.473,1.155],[6.643,-5.274,76,6.218,1.812,.874]);
  bake.piece('Marl',-4.923,-6.119,-133,[1.073,.577,.973],-.423);
  bake.piece('Marl',4.641,-4.051,-13,[1.167,.736,1.001],-.549);
  bake.edge('River stones',4.782,-2.671,63,.855);
  herb(bake,'millstone',4.272,-6.475,32,1.194);
  alder(bake,'peel',-17.984,6.388,-39,1.023);
}

// The wagon way loses height in three pitches. Give the player time
// to see the next landmark before the trees close around it.
function grainRoad({bend,alder,vein,herb,berry,flowers,edge}){
  // The field wall ends at the gate that serves the mill. Grain left
  // on the verge attracts a hare, then a pair of boars below the bank.
  const gate=bend('wheel',16,19);
  gate.grove([['Briar apple',-6.541,-1.778,-25,.914,1.116],
    ['River birch',-7.527,-4.165,61,.724],['River birch',-8.922,-2.671,-35,.958],
    ['Pasture oak',16.942,-22.432,-127,1.16],['WaysideOak',23.843,-13.21,114,1.142],
    ['WindOak',-16.606,-26.481,31,1.31]]);
  gate.edge('Wool hurdles',-6.191,-6.984,104,1.091);
  gate.edge('Sheaf',-5.73,-5.029,-12,1.043);
  gate.edge('Sheaf',-5.394,-5.916,74,.884);
  gate.edge('Basket',-4.611,-5.388,-42,.917);
  gate.edge('Tread flags',-2.067,-4.694,19,.78,.021);
  gate.yard(-4.986,-4.342,2.127,3.072,2,.741);
  flowers(gate,'Poppy',[-5.735,.731,-68,4.997,1.324,.968],
    [-6.817,5.651,-88,6.237,1.029,1.273],[4.914,-23.28,56,7.648,1.427,1.174]);
  gate.edge('Crab rose',-6.652,.418,62,.876);
  gate.edge('Cornbells',-5.799,-3.172,142,.741);
  // One side of the descent is left open to the hill, the other
  // follows the split rail. The existing first oak stays accessible.
  gate.wall([[6.965,-23.358],[7.469,-19.633],[10.327,-16.907]],0,true);
  gate.piece('Marl',8.512,-14.655,36,[.858,.992,.703],-.36);
  gate.edge('Moss slab',7.482,-12.843,-57,.846);
  gate.edge('Scree',6.713,-13.889,-37,.583);
  alder(gate,'grainfall',6.788,-9.558,22,1.148);
  herb(gate,'straw',5.289,-11.648,6,.841);
  edge(gate,'Brake',[6.321,-10.302,-16,1.179],[7.077,-16.198,76,.911]);
  gate.edge('Windfalls',10.727,-10.274,17,.886);
  gate.edge('Windfalls',11.364,-25.996,-73,.618);
  gate.edge('Sheaf',9.824,-30.451,-32,.723);
  gate.edge('Gold bracken',13.803,-10.03,-48,1.178);
  gate.edge('Gold bracken',13.527,-8.161,11,.713);
  gate.edge('Gold bracken',-4.064,-19.576,103,.928);
  gate.edge('Flax border',-4.62,-20.214,-71,.872);
  berry(gate,'barley',-7.528,-17.615,46,1.093);

  // The rest chapel uses stone from the split shelf across the road.
  // Leave the copper cart where it was. A shallower seam faces it.
  const cut=bend('harrow',19,24);
  cut.grove([['Scarp yew',-14.438,14.386,51,1.215],['Cypress',-17.713,11.465,-74,1.312],
    ['River birch',-18.472,4.836,17,1.321],['Cypress',-6.13,-9.587,-16,1.041],
    ['Cypress',-7.173,-8.552,43,.712],['River birch',16.787,10.728,89,1.166],
    ['WindOak',16.42,-.788,-63,1.396],['River birch',14.696,-3.514,112,.842],
    ['River birch',17.182,-4.996,-8,1.036],['Briar apple',-7.674,-30.164,-108,1.119]]);
  cut.piece('Marl',-8.864,6.838,-16,[1.382,.954,1.087],-.383);
  vein(cut,'slates',-6.319,7.876,49,1.116,-.249);
  cut.edge('Mattock',-5.633,9.201,-27,.878).y+=.093;
  cut.edge('Scree',-5.659,6.977,21,1.114);
  cut.edge('Scree',-3.408,8.796,-11,.729);
  cut.path(1.326,[[-1.262,13.787],[-3.458,11.597],[-4.523,9.449],[-4.459,7.214]]);
  cut.yard(-4.965,8.47,2.437,2.744,24,.732);
  cut.edge('Marl',-8.268,-5.793,-36,[1.427,.659,1.154],-.326);
  cut.edge('Brake',-4.899,3.933,39,.986);
  cut.edge('Brake',-6.377,-.119,-21,1.241);
  flowers(cut,'Thistle',[-6.921,12.919,-26,5.83,1.526,1.003],
    [-4.841,-1.859,-59,6.866,1.486,.981],[13.779,7.649,62,4.809,1.226,1.069]);
  herb(cut,'vigil',-4.053,-5.446,-19,1.149);
  cut.wall([[16.787,5.543],[13.213,3.392],[10.352,-.451],[8.93,-4.126]],0);
  cut.edge('White ramble',10.749,.899,-56,1.217);
  cut.edge('White ramble',13.191,2.356,14,.889);
  cut.edge('Old tablet',8.413,-4.593,-16,.799,-.113);
  cut.edge('Pail',7.659,-4.002,42,.804);
  cut.edge('Cornbells',7.386,-4.641,-23,.818);
  cut.edge('Windfalls',-5.225,-29.754,-112,.879);
  cut.edge('Pear drift',-6.236,-29.017,84,.989);
  cut.edge('Spilled pippins',-5.182,-27.492,27,.926);
  edge(cut,'Gold bracken',[-8.542,-26.123,-32,1.061],[-6.441,-32.513,73,1.217]);

  // On the last rise the sight line to the watch should break just
  // once, at the end of the orchard wall. Leave the far downs clear.
  const press=bend('coop',17,23);
  press.grove([['Late pear',-8.148,7.968,-12,1.071],['HillOak',9.871,11.329,-94,1.273],
    ['River birch',11.189,14.538,-28,.972],['River birch',13.543,13.329,-22,.893],
    ['River birch',-11.524,-23.891,76,1.173]]);
  press.edge('Picker ladder',-9.853,4.521,53,.918);
  press.edge('Pear drift',-6.083,8.545,48,1.111);
  press.edge('Basket',-7.213,7.512,53,.973);
  press.edge('Windfalls',-5.967,8.235,68,1.011);
  press.edge('Windfalls',-4.113,7.247,35,.747);
  press.edge('Crab rose',-6.933,5.067,-32,.869);
  flowers(press,'Daisy',[-9.466,8.582,-41,5.132,1.191,1.283],
    [-5.721,3.429,-48,4.041,.953,1.024],[6.597,13.047,-68,8.521,1.648,1.121]);
  press.edge('Moss slab',7.543,13.062,28,1.183);
  press.piece('Marl',10.479,12.459,51,[.921,.438,1.214],-.18);
  press.wall([[7.588,10.681],[7.312,6.203],[8.622,2.572]],0,true);
  press.edge('Gold bracken',6.825,8.662,54,.998);
  berry(press,'fallpears',-4.38,1.96,24,.829);
  herb(press,'haymead',6.752,5.844,57,.794);
  alder(press,'pomace',-6.827,-22.928,-42,1.059);
  press.edge('Lost basket',-6.421,-21.823,132,.801);
  press.edge('Windfalls',-6.697,-20.622,9,1.261);
  press.edge('Flax border',-5.926,-24.422,-84,.841);
}

// From the watch, a pale cattle track cuts across the wagon road and
// drops behind the bank. The spring grass beyond the gate is grazed down.
// An old drove path through the wall is still wide enough for a mount.
function cattleCrossing({kit,bend,alder,herb,flowers,edge}){
  const drove=bend('garth',23,33);
  drove.grove([['Crest oak',-6.846,9.253,51,.904,1.076],
    ['River birch',-12.744,13.245,-74,1.036],['WindOak',-27.848,7.823,34,1.713],
    ['HillOak',9.116,23.467,-83,1.026],['River birch',8.905,19.797,49,.879],
    ['Pasture oak',12.601,-6.956,108,1.47],['HillOak',21.481,-9.152,71,1.606],
    ['River birch',-8.134,-18.439,27,1.14],['River birch',-12.227,-19.813,-97,1.276],
    ['WaysideOak',-19.682,-16.552,48,1.633],['WindOak',-7.294,-31.418,-21,1.176],
    ['Cypress',-16.553,-28.484,-76,.948],['Cypress',-17.234,-27.359,34,1.211],
    ['Russet',19.426,-22.775,81,1.174],['River birch',11.027,-31.617,-143,.984]]);
  // The head of the path opens beyond the original yard. Don't
  // straighten it where the cattle round the exposed stones.
  drove.wall([[-9.908,9.424],[-9.519,5.668],[-6.017,3.911]],0,true);
  drove.wall([[-5.008,-1.842],[-7.902,-4.13],[-12.422,-5.332],[-15.839,-2.682],[-17.562,.718]],-1);
  drove.wall([[6.975,.983],[7.411,4.931],[6.79,8.48],[6.9,12.878]],0,true);
  drove.wall([[7.129,-5.914],[6.761,-9.829],[7.517,-13.477],[10.025,-16.32]],0,true);
  drove.path(2.346,[[-13.112,6.69],[-10.784,3.118],[-7.148,1.676],[-3.997,1.574],
    [.014,-.251],[3.282,-2.341],[6.892,-2.456],[9.81,-1.277],[10.963,.641],
    [13.946,1.419],[17.107,.883],[20.093,-1.564]]);
  drove.piece('Marl',-7.492,4.859,23,[1.187,.782,.886],-.346);
  drove.edge('Moss slab',-5.581,5.111,-23,1.172);
  drove.edge('Moss slab',-4.799,-3.274,-74,.902);
  drove.edge('Wool hurdles',-13.711,8.615,-43,1.096);
  drove.edge('Hay crib',-14.139,-.853,-51,.936);
  drove.edge('Sheaf',-13.377,-1.484,22,.788);
  drove.edge('Stock trough',-9.893,-4.049,14,1.012);
  drove.edge('Pail',-8.285,-3.944,47,.904);
  const [x,z]=drove.loc(-9.619,-3.079);
  kit.resources.push({key:'glen/common-trough',kind:1,x,z});
  drove.edge('Crook light',7.058,.763,-96,1.069,-.212);
  drove.edge('Worn sill',4.192,-2.657,8,1.279);
  drove.edge('Tread flags',-2.083,.926,13,1.169,.01);
  drove.edge('Tread flags',8.162,-2.459,-26,1.267,.012);
  drove.yard(-10.866,-.18,4.968,3.273,12,.691);
  drove.yard(6.521,-2.795,2.214,2.661,28,.477);
  drove.edge('Marl',9.152,-6.864,-26,[1.441,.927,.816],-.32);
  drove.edge('Scree',6.439,-5.591,37,.892);
  herb(drove,'grazing',5.961,-6.997,-32,.971);
  edge(drove,'Crab rose',[-7.169,5.941,16,1.127],[-5.389,4.846,44,.855],[-7.161,-3.731,21,.773]);
  edge(drove,'Cornbells',[6.517,2.481,-18,.877],[5.907,3.445,34,.626],[-6.883,-4.938,-12,.818]);
  flowers(drove,'Daisy',[-5.627,8.42,71,6.751,1.486,.947],[-6.31,18.866,72,8.854,2.756,1.292],
    [6.491,5.911,-82,8.379,1.364,.906],[-6.746,-6.534,45,5.371,1.872,1.023]);
  // One last open piece of common, where the deer come to the verge.
  // The fence ends well short of the orchard cache on the far hill.
  drove.edge('Marl',-7.986,-19.411,-21,[1.465,.812,1.632],-.433);
  edge(drove,'Brake',[-8.336,-16.836,43,1.109],[-5.873,-20.061,-65,.968],[10.203,-13.316,86,1.064]);
  drove.edge('Nurse log',-12.491,-23.081,-28,.735,-.174);
  drove.edge('Gold bracken',-9.173,-22.467,41,.862);
  drove.edge('Gold bracken',-10.681,-23.765,9,1.11);
  alder(drove,'common',-6.851,-16.623,67,.912);
  flowers(drove,'Poppy',[8.106,-11.634,-63,9.857,1.956,1.273],
    [-5.793,-28.319,-74,5.126,1.635,.861]);
}

function sunkenWay({kit,land,grouping,clearing,alder,herb,flowers,edge,berry}){
  // Meet the returning traveller under a single low bough. On the high
  // side the roots have grown around the courses of the retaining wall.
  // Leave two ribbons of blue flowers on the sunny side of the stones.
  const lane=kit.bends.lane=land.brook.lane,way=grouping(lane);
  clearing(lane,1,7,23,39);
  const seat=[-3.278,16.21,23.43],a=seat[2]*Math.PI/180;
  way.grove([['Summer lime',...seat,1]]);
  const ivy=way.piece('Lime ivy',...seat,1,-.08);
  way.piece('Boundary wall',seat[0]+Math.cos(a)*3.149,seat[1]-Math.sin(a)*3.149,seat[2]).y=ivy.y-1.722;
  way.wall([[1.014,17.989],[1.488,22.276],[1.041,25.701],[-.335,29.859]]);
  way.wall([[-1.668,11.818],[-3.566,8.187],[-5.756,4.422],[-6.456,.794],[-6.264,-3.288]]);
  way.wall([[-6.453,-3.315],[-4.892,-7.774],[-3.884,-10.51]],1,true);
  way.edge('White ramble',1.954,21.341,66,.889);
  way.edge('Brake',.274,29.418,27,.956);
  way.edge('River stones',-.182,30.212,-17,1.174);
  way.edge('White ramble',-5.837,.426,102,.724);
  way.edge('River stones',1.957,18.787,27,.847);
  way.edge('River stones',-1.376,11.406,-47,.709);
  edge(way,'Brake',[1.751,17.842,-64,1.121],[.935,16.006,9,1.013],[-1.764,10.837,79,.914],
    [-1.297,9.994,-42,.704],[-5.631,2.489,-22,.94],[1.267,23.343,39,1.17]);
  edge(way,'Flax border',[2.023,19.01,89,.855],[1.995,19.976,67,1.05],[-1.848,9.985,61,.926],
    [-4.736,3.664,69,.627],[-5.279,2.748,74,.831],[-5.443,1.887,59,.891]);
  way.edge('River stones',1.68,16.566,-36,.935);
  way.edge('Gold bracken',1.469,17.093,-71,.852);
  way.edge('Moss slab',1.716,17.076,77,.61,-.15);
  herb(way,'lime',.346,13.908,-33,.99);
  flowers(way,'Daisy',[2.213,21.618,89,6.037,1.375,.84],[-3.587,6.413,61,6.84,1.312,.94]);
  flowers(way,'WoodSorrel',[.513,15.156,61,5.789,1.228,.894],[.396,25.376,97,5.116,2.712,1.236]);

  // A stile between the hedges. Keep the red strip and the field cross
  // in line from the wheel ruts. The treads have no collision on the
  // approach side except the actual height of the boards.
  const sv=13.2,su=lane.centre(sv)+4.2;
  const stile=kit.stile=way.piece('Lane stile',su,sv,-65,1,-.354);
  way.piece('Ditch rag',su+.268,sv+.575,-65).y=stile.y+1.133;
  way.wall([[su-.619,sv-1.358],[4.852,8.129],[3.136,4.511],[2.451,1.291],[2.657,-2.531]]);
  way.wall([[su+.667,sv+1.495],[9.657,18.195],[10.262,22.044],[10.061,25.859]]);
  way.edge('White ramble',8.657,17.289,-58,1.062);
  way.edge('Gold bracken',8.141,15.583,-128,.743);
  way.edge('White ramble',9.648,19.922,-81,.711);
  way.edge('White ramble',1.978,1.145,-85,.904);
  way.edge('Tread flags',5.81,12.762,-68,.779,.012);
  way.yard(6.747,12.684,1.698,1.05,31,.609);
  way.yard(8.389,11.736,2.495,.86,37,.648);
  way.yard(10.591,10.489,2.211,.841,14,.413);
  const rook=way.piece('Rook ward',13.839,6.117,-27,1.227,-.086);
  way.piece('Field ribbon',13.836,6.165,-27,1.227).y=rook.y+2.147*1.227;
  way.grain(15.473,4.976,6.823,5.034,-7,.052);
  way.grain(16.094,18.554,5.056,6.708,4,.081);
  way.grain(17.431,27.298,6.101,3.574,-17,.28);
  edge(way,'Flax border',[6.835,10.498,-63,1.368],[6.073,8.634,-69,1.491],
    [5.406,7.287,-72,1.617],[4.609,5.734,-49,1.327],[4.133,3.839,-72,1.187],
    [3.62,2.011,-81,.951],[8.043,9.008,-25,1.272],[7.356,7.351,-31,1.217],
    [6.481,5.231,-47,1.529],[6.11,4.114,-71,1.096],[8.471,5.567,-78,1.061],
    [10.647,18.933,-44,1.066],[9.777,16.357,-61,.812]);
  edge(way,'Cornbells',[6.576,10.077,-8,1.178],[4.716,6.978,93,.889],[5.187,4.347,-121,1.021]);
  flowers(way,'Daisy',[4.504,8.874,65,6.377,1.207,.839],[8.216,16.479,66,3.725,1.168,.901],
    [9.476,22.458,91,5.609,1.374,.841]);
  edge(way,'Brake',[6.168,10.869,-59,.874],[3.568,6.472,58,.783],[8.471,16.405,-55,.873],
    [8.395,17.842,64,.667],[9.925,24.341,19,1.107]);
  edge(way,'Moss slab',[9.102,22.627,122,.578],[10.376,26.171,-53,.936]);

  // The climb out of the cutting opens to the village roofs. Alternate
  // orchard trees across the road. Keep the centre of the climb bare.
  way.grove([['Briar apple',-7.964,1.655,35,1.274,1.213],['Russet',-12.14,-3.278,-31,1.232],
    ['River birch',-7.218,-6.483,41,.957],['Russet',-5.062,-11.291,79,1.471],
    ['Briar apple',-6.213,-18.865,109,1.053],['Briar apple',6.411,-4.143,-129,1.332],
    ['Russet',9.088,-10.128,-5,1.069],['Cypress',13.263,-14.365,138,1.339],
    ['River birch',-15.082,13.591,44,1.48],['Cypress',-17.546,10.731,163,1.36],
    ['Pasture oak',-19.283,21.113,63,1.229],['Russet',-5.153,26.663,59,1.159],
    ['River birch',-6.331,29.656,-153,1.352],['River birch',-5.189,31.942,93,1.014]]);
  way.edge('Spilled pippins',-6.893,2.914,36,.914);
  way.edge('Spilled pippins',4.982,-3.348,-63,1.011);
  way.edge('Flax border',2.773,-3.076,34,.834);
  edge(way,'Gold bracken',[-7.739,-1.061,-91,.844],[-6.641,-5.785,87,.993]);
  way.wall([[4.207,-5.713],[5.623,-9.484],[7.097,-13.351],[7.608,-19.071]],0,true);
  way.edge('White ramble',6.948,-19.636,-61,.713);
  berry(way,'garth',5.182,-10.367,-88,.931);
  flowers(way,'Poppy',[4.314,-7.872,-61,5.856,1.36,.911],[7.164,-16.589,-83,9.791,1.879,1.081]);
  flowers(way,'WoodSorrel',[-4.417,-9.336,-66,6.113,2.278,1.158],[-5.102,-18.071,73,4.117,2.638,1.226]);
  edge(way,'Scree',[9.141,21.091,-31,.692],[8.907,20.411,-48,.581],
    [-5.064,-3.54,16,.803],[-4.992,-4.445,101,.589]);
  alder(way,'sapwood',-8.307,23.659,126,1.235);
}

function villageStreet({kit,west,grouping,flowers}){
  // The face of each shop is relative to the house, including its
  // hanging sign. The compact survey and the river town use different
  // yards for the market. Both have a clear line through the well.
  const town=west.sites.get('greenhollow'),village=grouping(town);
  const house=town.items.find(p=>p.mesh==='Translator');
  const farm=town.items.find(p=>p.mesh==='Open house'&&p.x<town.x);
  const river=house.z<town.z-12;
  const shop=kit.shop={};
  const attach=west.attach;
  const bracket=attach(house,'Quill bracket',-3.041,2.788,-90,.93,3.669);
  shop.sign=attach(bracket,'Blue quill',1.116*.93,0,0,.93);
  attach(house,'Dyer shutter',-2.612,2.877,17,.893,1.82);
  attach(house,'Dyer shutter',2.621,2.881,166,.891,1.814);
  attach(house,'Box geranium',-3.216,1.475,-90,.993,1.179);
  attach(house,'Box geranium',-3.222,-1.551,-89,1.024,1.177);
  attach(house,'White ramble',-3.207,2.263,-86,.77,.033);
  attach(house,'Kiln jars',1.427,3.173,19,.952);
  const table=attach(house,'Writing bench',-2.042,3.58,-4,.919);
  attach(table,'Open ledger',-.073,0,0,.919,.723);
  attach(table,'Quill pot',.623,.011,4,.919,.723);
  shop.pages=[
    attach(table,'Windblown page',.35,.673,32,1.061,.042),
    attach(table,'Windblown page',-.429,1.266,-8,1.133,.04)
  ];
  // Open the stall towards the street. The fallen fruit, spilled paper
  // and strip of red cloth are cleared with the family rescue.
  const [mx,mz,ma]=river?[-9.19,.413,-167]:[-13.734,3.613,-137];
  const dx=mx-(farm.x-town.x),dz=mz-(farm.z-town.z),turn=farm.yaw*Math.PI/180;
  const stall=shop.stall=attach(farm,'Cider stall',dx*Math.cos(turn)-dz*Math.sin(turn),
    dx*Math.sin(turn)+dz*Math.cos(turn),ma-farm.yaw);
  attach(stall,'Fair canopy',0,0);
  attach(stall,'Fruit trays',-.709,-.077,0,1,1.046);
  attach(stall,'Press cask',.987,-.159,0,1,1.046);
  shop.spill=attach(stall,'Market spill',-.769,1.627);
  shop.rag=attach(stall,'Madder strip',1.211,.544,0,1,1.046);
  shop.cups=attach(stall,'Tasting cups',.158,.301,0,1,1.046);
  shop.honey=attach(stall,'Honey crock',-.304,.39,9,.527,1.046);
  attach(farm,'Box geranium',-3.169,-1.425,-90,.927,1.159);
  attach(farm,'Box geranium',-3.181,1.436,-90,1.011,1.185);
  attach(farm,'White ramble',-2.334,2.959,11,.834);
  village.yard(mx,mz,2.553,2.158,ma,.876);
  village.edge('White ramble',-13.623,-2.367,-168,.803);
  village.edge('Worn sill',-11.742,-1.981,14,.869);
  flowers(village,'Daisy',[-13.413,-1.568,1,3.834,1.168,.967]);
  flowers(village,'WoodSorrel',[-13.521,-6.09,67,3.642,1.379,.876]);
  flowers(village,'Poppy',[4.46,10.452,-5,4.125,1.411,.897]);
}

if(typeof module!=='undefined')module.exports=greenhollowLanes;
