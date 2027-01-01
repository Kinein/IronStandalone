// Worksites and animal tracks on the way to Hollowbank. Local +Z points
// back to the traveller. Each bend turns the scenery and encounters together.
function greenhollowUplands({kit,land,west,country,grouping,clearing,bend,bank,alder,vein,herb,station,rack,hoist,coffer,
  hash,flowers,edge,copse,berry}){
  // Three visible stages of the trade. A path from the alder stools
  // ends at the chopping block, the two handles of the coal basket
  // face the passing cart, the cart is already down the coast road.
  const kiln=bend('haul',26,30,'The Black Kiln','kiln');
  kiln.grove([['HillOak',-13.48,5.217,-75,1.92],['River birch',-2.95,6.17,66,1.187],
    ['River birch',-3.758,5.883,8,.761],['River birch',-5.743,3.127,173,1.22],
    ['River birch',-7.964,-3.176,32,1.022],['WindOak',-18.139,-10.433,138,1.742],
    ['HillOak',-13.112,-14.307,96,1.612],['WindOak',-4.684,-9.327,-51,1.46],
    ['Silver birch',-9.719,9.688,-91,1.446],['HillOak',-4.519,12.613,-29,1.759],
    ['River birch',-3.914,22.621,-29,1.317],['Cedar',-12.516,18.726,41,1.49],
    ['River birch',-13.42,22.468,9,.964],['Terrace cedar',-18.841,20.56,116,1.322],
    ['WindOak',14.433,6.671,71,1.731],['River birch',11.644,-.932,-83,1.031],
    ['River birch',10.684,-2.712,123,.914],['River birch',14.56,-8.418,103,1.243],
    ['HillOak',16.738,-6.985,142,1.735],['WindOak',12.357,-14.25,-136,1.428],
    ['HillOak',7.916,-18.874,57,1.948],['River birch',17.468,11.917,-148,1.217],
    ['HillOak',23.62,13.835,84,1.713],['River birch',9.475,15.791,-11,1.154],
    ['WindOak',8.748,23.82,32,1.329],['HillOak',-7.635,-23.662,-36,1.33]]);
  kiln.piece('Charcoal kiln',5.988,-1.178,-27,1,-.027);
  kiln.piece('Ash awning',8.122,1.903,-44,1);
  kiln.piece('Charcoal basket',6.986,2.402,-47,.901);
  kiln.piece('Cleaved billets',3.238,-.463,-26,.982);
  kiln.piece('Saw block',2.792,2.172,59,1.064);
  kiln.piece('Marl',9.247,-.921,65,[1.212,.761,.831],-.139);
  kiln.piece('Marl',11.147,3.105,9,[1.019,.545,1.218],-.206);
  kiln.piece('Skid log',12.136,6.357,121,.718);
  kiln.piece('Cleaved billets',10.432,1.032,22,.793);
  kiln.yard(6.513,1.361,5.318,4.597,-24,.879);
  kiln.yard(4.643,3.413,4.941,1.633,14,.794);
  kiln.yard(3.142,-1.383,1.887,4.318,-34,.588);
  kiln.yard(1.47,2.292,1.869,2.46,33,.527);
  edge(kiln,'Scree',[2.376,1.328,76,.917],[4.868,1.475,-54,1.012],[4.173,2.892,167,.947]);
  edge(kiln,'Shingle',[4.427,1.211,-16,[.581,1,.581]],[4.963,1.574,32,[.414,.713,.553]]);
  edge(kiln,'Brake',[-2.453,6.673,-37,1.138],[-2.163,5.21,96,1.212],[-2.477,2.313,17,.912],
    [-2.919,1.339,37,1.27],[-4.917,3.027,41,1.174],[-5.745,5.614,31,1.076],
    [6.943,5.719,35,1.294],[8.745,4.965,-71,.918],[2.523,-4.915,27,.841]);
  edge(kiln,'Marl',[-4.447,4.379,-44,[.793,.533,.674]],[7.913,5.51,33,[.893,.739,1.191]]);
  flowers(kiln,'Foxglove',[-2.827,4.111,83,7.387,1.786,1.467],[-4.631,.778,36,6.337,2.417,1.47],
    [9.754,5.153,8,7.987,1.872,1.224],[-6.232,-10.794,121,13.374,1.986,1.523]);
  flowers(kiln,'WoodSorrel',[6.534,6.048,131,5.442,1.555,1.276],[3.776,-4.522,107,7.66,1.582,1.17]);
  kiln.path(1.276,[[.068,3.962],[-4.374,1.53],[-8.093,.261],[-10.911,-1.793],[-13.581,-2.153]]);
  alder(kiln,'chop',-8.735,1.865,-88,1.167);
  alder(kiln,'staves',-12.417,-4.037,111,1.071);
  kiln.piece('Coppice stool',-6.924,1.211,47,.872);
  kiln.piece('Coppice stool',-8.084,.995,23,1.008);
  kiln.piece('Coppice stool',-9.674,-1.974,113,.764);
  kiln.edge('Skid log',-14.293,.736,31,.976);
  kiln.edge('Skid log',-16.334,-1.152,89,1.043);
  herb(kiln,'soot',-3.541,-1.21,167,1.122);
  herb(kiln,'red-cap',5.511,5.641,89,1.046);

  // A far corner of the orchard. The last baskets go to the camp.
  // Pairs of cut rows carry the eye to the low lip of the next rise.
  const row=bend('lastRow',20,18);
  row.grain(12.49,4.137,8.243,5.712,16,.838);
  row.wall([[-18.819,5.234],[-12.622,5.063],[-7.213,3.588],[-2.462,.197]],1,true);
  row.wall([[2.357,-1.682],[5.124,-3.284],[13.385,-5.844],[17.314,-5.827]],0,true);
  row.grove([['Russet',-4.385,4.373,37,.994],['Russet',-10.933,9.409,75,1.097],
    ['HillOak',-13.274,-6.514,119,1.233],['Russet',-16.867,7.284,-34,.934],
    ['HillOak',-5.138,-4.696,23,1.533],['HillOak',-8.864,-11.834,-42,1.989],
    ['River birch',3.607,-5.783,112,1.187],['WindOak',6.217,-10.387,32,1.314],
    ['HillOak',16.384,-14.986,-71,1.882],['Russet',11.469,-11.973,73,1.128],
    ['WindOak',-17.784,-14.472,119,1.668]]);
  row.edge('Hurdle',-3.63,-.459,57,1.049);
  row.edge('Sheaf',5.876,1.243,54,1.042);
  row.edge('Sheaf',6.414,1.817,-81,.842);
  row.edge('Windfalls',-3.229,3.083,94,.916);
  row.edge('Lost basket',-5.682,4.159,-46,.77);
  row.yard(1.45,-1.086,3.741,1.34,41,.585);
  berry(row,'reaping',-6.411,1.485,-32,1.082);
  flowers(row,'Poppy',[4.731,-2.61,-41,6.784,1.825,1.069],[-9.921,3.483,2,8.629,1.423,1.187]);
  // The feller has taken a second path between two patches of light.
  // The skids run down the hill. The stump line opens into the woods.
  const stools=bend('coppice',26,28);
  stools.grove([['WindOak',-4.535,5.532,72,1.647],['HillOak',-11.212,9.048,116,1.983],
    ['River birch',-7.66,6.923,33,1.106],['HillOak',-18.22,5.619,132,1.735],
    ['Pasture oak',-13.848,-11.97,-46,1.072],['HillOak',-16.311,-13.388,14,1.518],
    ['River birch',-3.619,-7.113,114,.888],['River birch',-4.612,-9.244,47,1.173],
    ['WindOak',-5.037,-13.929,6,1.512],['HillOak',-3.361,-22.172,18,1.838],
    ['Cedar',-12.31,-25.843,63,1.167],['HillOak',-18.956,-19.339,-42,1.983],
    ['WaysideOak',-3.436,18.792,-27,1.612],['WindOak',4.283,14.555,63,1.461],
    ['River birch',4.14,10.847,-31,1.12],['River birch',12.598,6.874,32,.976],
    ['HillOak',15.817,4.251,-44,1.77],['HillOak',19.543,-1.266,24,1.88],
    ['River birch',13.79,-7.646,181,1.167],['WindOak',8.974,-13.684,78,1.474],
    ['HillOak',14.64,-18.845,-32,2.206],['River birch',-19.63,-.61,101,1.319]]);
  stools.yard(4.874,1.162,3.241,7.332,19,.628);
  stools.yard(7.797,3.328,2.467,6.483,26,.42);
  edge(stools,'Coppice stool',[8.17,8.111,44,1.04],[12.68,3.699,111,1.355],
    [6.921,-.637,116,1.129],[6.341,-2.201,88,.87],[3.231,-6.771,104,1.241]);
  edge(stools,'Skid log',[4.592,.938,78,1.327],[5.437,2.212,71,1.28],[7.08,4.814,29,.847]);
  stools.edge('Mattock',6.424,-1.149,145,.839);
  stools.edge('Marl',-4.178,2.348,22,[1.297,.641,.91]);
  stools.edge('Marl',-6.881,3.544,73,[.912,.486,.873]);
  stools.edge('Brake',-3.628,3.378,22,1.218);
  alder(stools,'above',-5.133,-1.939,63,1.367);
  alder(stools,'shavings',-8.639,-4.186,148,1.077);
  alder(stools,'harrier',-10.955,-3.179,13,1.183);
  herb(stools,'matched',7.358,-3.728,-103,1.264);
  flowers(stools,'Foxglove',[-4.614,3.773,11,6.43,2.174,1.082],[10.592,-4.992,21,6.54,2.37,1.412]);
  flowers(stools,'Daisy',[2.992,7.811,-75,6.812,1.337,1.411],[-3.974,-11.97,74,7.623,1.528,1.142]);

  // The winch puts its next load on the edge of the road. Look
  // beneath it or go around the tailings to the richer exposed seam.
  const spoil=bend('cutbank',26,24);
  spoil.grove([['Scarp yew',12.27,8.137,117,1.023],['HillOak',-5.69,11.337,-83,1.531],
    ['Scarp yew',-16.345,-12.745,87,1.146],['Cliff pine',-8.843,-9.687,103,1.429],
    ['Cliff pine',-7.436,-13.857,121,1.267],['River birch',-11.497,-16.575,76,1.01],
    ['WindOak',4.843,-16.434,141,1.293],['Cliff pine',7.462,-18.883,103,1.218],
    ['Cedar',-13.131,17.334,-46,1.229],['HillOak',16.867,18.617,27,1.985],
    ['River birch',3.897,16.734,121,1.094],['River birch',5.987,17.6,-53,.848]]);
  spoil.piece('Blast face',-10.392,2.461,79,[1.031,.913,.891],-1.189);
  spoil.piece('High shelf',-7.062,-3.378,47,[1.074,.89,.836],-.157);
  spoil.piece('High shelf',-12.153,-3.786,9,[1.24,1.179,1.139],-.425);
  spoil.edge('Marl',-5.11,4.425,44,[1.154,.704,.932]);
  spoil.edge('Marl',-3.776,-5.548,98,[1.232,.68,1.053]);
  spoil.edge('Marl',-4.919,-8.123,56,[.947,.723,1.081]);
  hoist(spoil,5.18,7.673,114,.927);
  spoil.piece('Rope coil',6.433,8.955,71,1.084);
  spoil.piece('Ore tub',5.242,5.789,-27,1.016);
  spoil.edge('Cleaved billets',7.775,9.269,-132,.844);
  spoil.piece('Charcoal basket',3.724,6.425,12,.924);
  spoil.piece('Charcoal basket',4.195,7.749,112,.849);
  spoil.piece('Rail stop',7.123,4.841,116,.841);
  spoil.yard(5.617,6.269,4.397,2.767,12,.847);
  spoil.yard(1.758,5.128,3.436,2.744,51,.642);
  spoil.yard(-3.568,.284,2.397,3.611,17,.727);
  spoil.path(1.362,[[.632,2.522],[4.368,1.169],[8.733,1.736],[10.274,.183]]);
  spoil.edge('Mattock',-4.14,2.384,81,.849);
  vein(spoil,'charcoal',-5.311,.123,83,1.116,-.127);
  vein(spoil,'incline',-14.573,-8.711,169,1.134,-.164);
  flowers(spoil,'Thistle',[-4.316,5.299,-5,6.76,1.637,1.287],[-5.459,-7.28,7,5.423,2.669,1.164],
    [8.892,-6.59,14,11.37,2.446,1.487]);
  // A quiet place to look back. A break in this fence is deliberate.
  // The lip is traversable and the player can walk around the overlook.
  const lip=bend('dryturn',21,22);
  lip.wall([[3.68,19.316],[5.661,11.372],[5.212,6.613],[5.673,3.213]],0,true);
  lip.wall([[5.617,-3.253],[5.836,-11.449],[3.641,-15.683]],0,true);
  lip.grove([['Scarp yew',6.463,-6.032,137,.973],['Cliff pine',-4.427,-1.983,97,1.354],
    ['Cliff pine',-6.084,-5.365,44,1.177],['Cliff pine',-13.441,-10.146,26,1.477],
    ['Cliff pine',-11.815,1.723,13,1.566],['Terrace cedar',-11.931,8.18,-43,1.317],
    ['River birch',-6.227,10.696,102,1.172],['Scarp yew',-8.416,16.368,23,1.051],
    ['HillOak',-9.647,-16.519,177,1.68]]);
  lip.edge('Bench',4.233,-1.923,86,1.137);
  lip.edge('Marl',5.755,3.674,86,[1.061,.841,.997]);
  lip.edge('Marl',9.458,-2.617,131,[1.453,.997,1.361]);
  lip.piece('High shelf',-9.075,3.469,46,[1.472,.784,1.063],-.767);
  lip.piece('Blue schist',-8.663,6.072,128,[1.041,.682,.971],-.547);
  lip.piece('Marl',-3.943,1.265,68,[1.183,.914,1.248],-.176);
  lip.piece('Marl',-5.343,8.023,136,[.947,.738,1.287],-.308);
  lip.yard(4.081,.169,3.281,1.774,16,.718);
  herb(lip,'windfall',6.182,1.6,-43,1.167);
  flowers(lip,'Thistle',[4.699,5.64,67,6.128,2,1.142],[5.339,-4.381,101,5.721,1.744,1.123]);
  flowers(lip,'WoodSorrel',[-4.813,1.856,8,7.116,2.437,1.357]);

  // The missing patrol took a shortcut. One way to the purse is over
  // the felled trunk. The lower cleft remains open from either end.
  const log=land.brook.log,wash=grouping(log);
  bend('needles',34,31,'The Cleft','log');
  clearing(log,0,-1.7,26,18);
  for(const name of ['Pine crossing','Climbing rope']){
    const p=wash.piece(name,0,0);
    p.y=log.y;p.pitch=Math.atan(log.slope)*180/Math.PI;
  }
  wash.yard(0,9.816,1.3,1.975,-11,.837);
  wash.yard(.34,-10.217,1.721,2.573,17,.683);
  wash.yard(-.541,-.01,2.413,1.273,-31,.451);
  wash.edge('Footprints',-.33,9.976,166,.856);
  wash.edge('Footprints',.369,-10.775,157,.834);
  coffer(log,'huntsmans-bag','Huntsman’s coffer',-2.023,-14.355,4,[.072,-10.231],[['Silver',13],['Linen splint',1],['Hearth roast',1]]);

  // A split in the limestone, not a row of freestanding boulders.
  // Both layers of rock use the incline of the water-cut floor below.
  function cliffside(u,v,angle,k,h,d,y,mesh='Blue schist'){
    const p=wash.piece(mesh,u,v,angle,[k,h,d]);
    p.y=log.y+y;
    p.raised=p.y>land.ground(p.x,p.z)+1;
    return p;
  }
  cliffside(-9.516,-7.977,18,.934,1.22,1.196,-5.138);
  cliffside(-5.818,-6.486,-8,.884,1.386,.981,-5.144);
  cliffside(-3.297,-6.015,-17,.866,.823,1.011,-5.037,'High shelf');
  cliffside(.777,-6.237,-9,1.076,1.071,1.144,-5.262);
  cliffside(6.886,-4.536,-18,.817,1.184,1.017,-5.172);
  cliffside(11.618,-3.117,-2,1.172,.871,.944,-4.414);
  cliffside(1.412,-5.347,-27,1.014,.624,.986,-2.21,'High shelf');
  cliffside(7.901,-3.546,-28,.86,.873,.817,-2.431,'High shelf');
  cliffside(-6.147,-6.323,34,1.083,.926,1.053,-2.499,'High shelf');
  cliffside(-9.286,4.783,157,.739,1.043,.938,-5.636);
  cliffside(-4.729,4.829,177,.79,1.028,1.021,-5.439);
  cliffside(2.837,6.014,156,1.014,.932,.916,-5.181);
  cliffside(4.217,5.476,148,1.035,.819,.917,-3.59,'High shelf');
  cliffside(8.926,9.023,-151,1.183,.799,1.082,-3.986);
  cliffside(-.496,5.885,-175,.89,.705,.978,-3.132,'High shelf');
  cliffside(-5.643,3.719,171,.844,.88,.716,-3.484,'High shelf');
  // The cut side opens onto a dry stone and a rich seam in the shade.
  vein(wash,'falling',-6.522,1.424,156,.968,-.318);
  wash.piece('Marl',-8.724,1.972,142,[1.461,.787,1.072],-.368);
  wash.piece('Marl',-3.277,2.733,141,[1.254,.75,1.219],-.382);
  wash.piece('Marl',.017,-3.765,9,[1.098,.784,1.213],-.397);
  wash.piece('Marl',3.981,-2.964,27,[1.179,.712,1.371],-.35);
  wash.piece('Marl',2.496,3.847,-141,[1.149,.851,1.091],-.512);
  wash.piece('Marl',9.547,-1.512,14,[1.34,.884,.912],-.437);
  // Face the fruiting bodies towards the damp side of each trunk.
  // Local centre and radius interpolate the two bottom rings of Cliff pine.
  function bracket(g,u,v,turn,k,angle,height){
    const t=(height-.54)/2.226;
    const a=turn*Math.PI/180,b=angle*Math.PI/180;
    const x=-.1046-.175*t,z=.164+.113*t,r=.507-.093*t;
    const p=g.piece('Shelf caps',u+k*(x*Math.cos(a)+z*Math.sin(a)+r*Math.sin(b)),
      v+k*(z*Math.cos(a)-x*Math.sin(a)+r*Math.cos(b)),angle,k*.939);
    p.y=land.ground(...g.loc(u,v))+(height-.08)*k;
  }
  bracket(wash,3.367,10.674,62,1.34,-107,.668);
  bracket(wash,7.353,-12.853,18,1.478,-66,.829);
  wash.edge('Brake',-5.786,-3.066,13,1.034);
  edge(wash,'Scree',[-8.462,-2.333,67,1.337],[-7.231,-1.276,31,1.367],
    [-4.427,-1.028,-11,.911],[.667,1.327,24,1.181],[4.142,1.121,62,1.321],[6.26,2.881,99,1.716]);
  edge(wash,'Brake',[-8.933,-.081,41,.79],[-8.077,-3.197,108,1.31],[-6.371,-3.393,51,.873],
    [-3.61,.987,33,1.214],[-1.88,-1.618,6,.912],[1.046,1.662,53,1.271],
    [5.899,-.287,168,1.158],[7.614,-.809,78,1.317],[9.235,.633,-59,1.198],[12.72,1.14,-31,1.243]);
  flowers(wash,'WoodSorrel',[-4.419,-3.086,11,5.413,1.694,1.148],[9.826,.716,17,6.87,1.782,1.057]);
  herb(wash,'cleft',6.82,.18,71,.913);
  wash.yard(-6.237,-1.084,3.261,1.227,-7,.656);
  wash.yard(6.618,1.976,3.749,1.393,-14,.517);
  // One watcher's gear left behind. The pack hides the latch on the
  // approach but leaves space to open it from either side of the fire.
  wash.piece('Rock shelter',-2.378,-17.463,13,1.323,-.487);
  wash.piece('Shield and pack',-4.994,-13.379,39,1.143,-.064);
  wash.piece('Campfire',2.132,-12.664,-81,.842);
  wash.edge('Nurse log',4.283,-14.873,-58,.984);
  wash.edge('Marl',-5.616,-10.297,-38,[1.283,.823,1.372]);
  wash.piece('Marl',4.486,-10.313,-25,[1.211,.787,.918],-.259);
  wash.piece('Marl',5.281,11.419,8,[1.287,.735,1.286],-.204);
  wash.piece('Marl',-3.233,9.275,9,[.987,.762,1.101],-.113);
  wash.piece('Crook light',1.586,9.132,-79,.934,-.066);
  wash.yard(.79,-12.629,3.694,2.632,17,.831);
  wash.yard(1.388,12.266,2.287,3.732,24,.487);
  wash.path(1.435,[[1.31,15.244],[.947,13.798],[.212,11.64],[0,9.321]]);
  // Light the log and shelter from the open bank. The two pines with
  // bracket fungi still mark the ends of the crossing.
  wash.grove([['Cliff pine',3.367,10.674,62,1.34],
    ['Cedar',-5.461,8.237,115,1.627],['Cliff pine',10.799,13.487,118,1.447],
    ['Terrace cedar',18.162,8.323,166,1.38],['Cliff pine',20.04,18.761,99,1.271],
    ['Cedar',8.444,27.123,63,1.953],['Bent pine',2.171,19.877,-167,.987],
    ['HillOak',-11.867,19.073,17,1.988],['Cliff pine',-15.568,12.676,72,1.645],
    ['Cliff pine',-23.196,8.013,37,1.597],['Bent pine',-19.712,-7.27,-43,1.161],
    ['Cliff pine',-18.862,-16.461,57,1.822],['Cliff pine',-6.221,-14.667,13,1.677],
    ['Terrace cedar',-10.133,-16.81,103,1.277],['Bent pine',2.231,-18.091,-46,1.463],
    ['Cliff pine',7.353,-12.853,18,1.478],['Cliff pine',14.767,-4.251,33,1.868],
    ['Cliff pine',18.242,-16.131,168,1.521]]);
  edge(wash,'Brake',[2.442,9.812,113,1.357],[-3.341,10.472,11,1.229],
    [-3.84,-11.29,67,1.097],[3.236,-9.393,33,1.357]);
  flowers(wash,'WoodSorrel',[5.387,10.627,8,7.17,2.246,1.183],
    [-5.992,-10.663,139,8.674,2.668,1.318]);
  alder(wash,'deadfall',8.483,-14.847,-47,1.281);

  // The final orchard wall has given way. A clear view of the white
  // birches from the rock cut, then an opening onto the grazing slope.
  const gate=bend('shade',22,28);
  gate.wall([[-23.132,14.683],[-16.719,9.117],[-7.459,6.347],[-4.34,6.481]],-1,true);
  gate.wall([[2.731,5.276],[6.922,3.985],[12.713,-.891]],0,true);
  gate.grove([['HillOak',-14.192,7.619,106,2.147],['Russet',-9.17,8.503,13,.951],
    ['Russet',-13.662,17.114,79,1.154],['Russet',-18.382,16.573,-141,.77],
    ['River birch',7.379,2.117,83,1.573],['River birch',10.387,1.472,4,1.146],
    ['Silver birch',-6.675,1.743,-46,1.472],
    ['Cliff pine',-19.278,-3.589,79,1.621],['Cedar',-5.127,-15.599,65,1.546],
    ['HillOak',9.627,-17.167,-115,2.131],['River birch',18.577,-9.466,93,1.496],
    ['Cliff pine',-18.89,-21.133,-42,1.523],['Bent pine',-18.419,-26.136,82,1.423],
    ['Terrace cedar',-3.447,-28.641,11,1.413]]);
  gate.edge('Wheelstone',2.296,5.123,56,1.217);
  gate.edge('Windfalls',-8.772,11.043,126,1.21);
  gate.piece('Marl',-4.337,-11.992,-67,[1.097,.692,1.128],-.388);
  gate.edge('Nurse log',8.431,-1.895,13,.959);
  gate.edge('Hurdle',-4.911,7.664,-24,.846);
  alder(gate,'gatepost',11.431,5.133,-32,1.263);
  berry(gate,'hawthorn',-4.789,4.511,-17,1.181);
  herb(gate,'forest-verge',2.874,.64,-43,1.213);
  edge(gate,'Brake',[4.037,5.796,17,1.19],[8.712,-2.671,32,1.074],
    [-4.117,-13.122,19,1.168],[-5.688,-13.38,4,1.443],[-6.437,-14.973,73,.891]);
  flowers(gate,'Foxglove',[5.313,2.636,38,7.638,2.761,1.057],[-5.127,5.585,12,5.431,2.161,.837]);
  flowers(gate,'Daisy',[7.727,-10.834,13,16.15,5.29,1.19],[12.189,-7.228,48,9.437,2.791,1.066]);

  // A snapped axle at the corner and drag marks running away from the
  // bend. The original roadside cache stays under its own oak beyond.
  const hide=bend('gap',25,27);
  hide.grove([['Cliff pine',-5.644,9.332,51,1.673],['Cedar',-8.244,8.864,13,1.416],
    ['Cedar',-6.179,16.136,71,1.176],['River birch',-1.446,14.818,158,1.052],
    ['Cliff pine',-3.325,2.773,-11,1.302],['Cliff pine',-5.712,-3.857,46,1.633],
    ['Terrace cedar',-8.476,-7.183,136,1.191],['Cedar',-15.29,-4.436,72,1.917],
    ['Bent pine',-20.881,.354,139,1.412],['Cliff pine',-15.754,-9.513,171,1.513],
    ['River birch',-9.714,-13.566,65,1.379],['River birch',-8.382,-15.937,37,.937],
    ['Cedar',.665,-14.327,55,1.728],['Cliff pine',-.322,-17.323,34,1.47],
    ['Cliff pine',-3.673,-21.433,138,1.236],['Cedar',1.875,-24.171,14,1.622],
    ['Cedar',-13.25,-24.318,117,1.828],['Cliff pine',-11.463,-26.069,-76,1.367],
    ['Cliff pine',16.147,21.267,-54,1.71],['HillOak',15.797,14.31,26,2.066],
    ['Cedar',20.476,11.934,116,1.743],['Bent pine',23.141,7.271,114,1.252],
    ['River birch',10.183,8.994,59,1.562],['Cedar',10.617,6.491,45,1.671],
    ['Cliff pine',13.442,5.638,141,1.452],['Cedar',8.737,-7.581,-71,1.739],
    ['Cliff pine',14.394,-9.29,119,1.593],['Cliff pine',16.612,-16.313,33,1.476],
    ['Terrace cedar',23.618,-18.845,-92,1.27],['Cedar',13.193,-19.279,38,1.577],
    ['Cliff pine',21.428,-25.819,76,1.597],['Cliff pine',23.797,-24.355,-61,.927]]);
  hide.piece('Blue schist',-8.668,1.578,72,[.716,.722,.914],-.781);
  hide.piece('High shelf',-6.712,-4.176,46,[1.053,.844,.652],-1.171);
  hide.piece('Marl',-4.677,-2.633,118,[1.128,.896,.749],-.389);
  hide.piece('Marl',-3.91,.833,47,[1.014,.582,1.183],-.314);
  hide.edge('Fallen cart',4.219,-1.679,-38,.819);
  hide.edge('Thrown wheel',6.161,-2.327,-45,1.018);
  hide.edge('Broken basket',4.469,.424,-93,1.111);
  hide.yard(4.14,-1.373,2.476,1.923,33,.88);
  hide.yard(8.99,.287,4.047,.767,-3,.661);
  hide.yard(14.747,-1.348,3.743,1.109,19,.518);
  edge(hide,'Footprints',[7.776,.02,-93,1.13],[10.461,-.327,-82,1.128],[15.187,-1.816,-62,1.021]);
  hide.edge('Supply barrel',13.818,-3.62,-57,1.097);
  hide.edge('Loose board',11.131,-.984,111,.861);
  hide.piece('Nurse log',17.463,3.848,8,1.023,-.163);
  bracket(hide,-3.325,2.773,-11,1.302,78,.691);
  bracket(hide,13.442,5.638,141,1.452,-128,.957);
  edge(hide,'Brake',[3.712,-2.372,8,1.12],[-3.14,1.432,55,1.248],[-1.935,2.239,-38,1.083],
    [-2.939,-1.634,35,1.429],[-3.121,-4.161,-12,1.129],[8.948,-6.176,52,1.348],
    [13.708,4.638,58,.889],[14.812,4.314,-15,1.22],[14.97,-3.119,107,1.091]);
  alder(hide,'swing',8.314,5.908,134,1.216);
  vein(hide,'cedar',-5.486,4.212,36,1.083,-.146);
  flowers(hide,'WoodSorrel',[-3.849,-.37,83,10.971,1.486,.952],[8.916,6.257,38,6.702,2.387,1.183]);
  flowers(hide,'Thistle',[10.684,-5.665,14,7.145,1.358,1.083]);

  // Light through a narrow opening above an old capstone on the left.
  // The salt lick belongs to the deer. The empty saddlebag doesn't.
  const table=bend('table',27,31);
  const [stoneX,stoneZ]=table.loc(-16.6,-11.33);
  kit.places.push({x:stoneX,z:stoneZ,label:'Huntsman’s Table',symbol:'stone'});
  table.grove([['Cliff pine',-6.652,26.681,-71,1.479],['Cedar',-10.253,23.497,27,1.421],
    ['Terrace cedar',4.942,24.673,134,1.431],['Cliff pine',9.571,26.803,101,1.627],
    ['Cliff pine',-3.117,17.146,23,1.373],['Cedar',-5.287,13.269,-127,1.68],
    ['Cliff pine',-7.438,15.148,-107,1.54],['Terrace cedar',-18.278,9.918,135,1.29],
    ['Bent pine',-21.93,2.351,75,1.255],['Cliff pine',-18.569,4.822,87,1.47],
    ['Cedar',-13.51,2.726,151,1.647],['Cliff pine',-9.883,.161,-48,1.656],
    ['River birch',-7.529,2.217,-51,1.276],['River birch',-6.126,1.449,16,.942],
    ['Scarp yew',-25.228,-9.438,36,1.212],['HillOak',-22.97,-15.521,127,1.768],
    ['Cedar',-22.981,-20.264,89,1.846],['Cliff pine',-18.763,-21.197,73,1.811],
    ['Cliff pine',-15.625,-21.662,-23,1.371],['Cliff pine',-24.318,-27.867,84,1.708],
    ['River birch',-10.181,-20.627,47,1.248],['Cedar',-7.382,-24.19,145,1.913],
    ['Cliff pine',-4.184,-19.296,-119,1.351],['Cliff pine',-6.892,-28.543,11,1.618],
    ['Bent pine',5.128,12.213,23,1.035],['Cliff pine',9.644,15.276,147,1.643],
    ['Cedar',7.243,9.598,46,1.419],['Cliff pine',3.114,7.355,-37,1.44],
    ['Cliff pine',12.284,5.132,78,1.672],['Terrace cedar',16.521,8.782,116,1.386],
    ['Cliff pine',18.226,-3.216,141,1.746],['Bent pine',9.431,-7.76,111,.887],
    ['Cliff pine',12.655,-12.302,-131,1.562],['Cedar',4.348,-11.591,-57,1.791],
    ['River birch',3.593,-16.849,-77,1.386],['River birch',4.267,-16.351,64,1.148],
    ['Terrace cedar',20.976,-18.761,64,1.062],['Cedar',16.236,-23.741,-47,1.422],
    ['Cliff pine',21.66,-28.064,31,1.743],['Bent pine',8.286,-25.976,-129,1.015]]);
  table.piece('High shelf',-23.584,-17.155,47,[1.34,.836,1.011],-1.11);
  table.piece('Blue schist',-18.684,-22.234,17,[1.63,.843,1.267],-.915);
  table.piece('Marl',-24.127,-12.117,24,[1.072,.917,1.432],-.276);
  table.piece('Marl',-10.168,-17.647,-36,[1.459,.846,1.18],-.18);
  table.piece('Marl',-9.11,-1.811,-3,[1.094,.777,1.347],-.391);
  table.piece('Marl',-2.692,-22.627,11,[.963,.773,.862],-.587);
  table.piece('Marl',6.184,-9.821,-34,[1.541,1.183,.843],-.328);
  table.piece('High shelf',8.48,-12.336,-42,[.886,.651,.95],-1.149);
  table.piece('Blue schist',4.211,3.664,-87,[.659,.712,.591],-.863);
  table.piece('Marl',3.747,.967,-57,[.954,.621,.797],-.328);
  table.edge('Nurse log',-6.471,4.377,11,1.121);
  table.edge('Broken basket',-5.143,3.166,146,.811);
  table.piece('Medicine satchel',-4.824,2.123,172,1.12,-.009);
  table.edge('Moss slab',-9.169,-3.393,22,.937);
  bracket(table,-4.184,-19.296,-119,1.351,71,1.082);
  bracket(table,3.114,7.355,-37,1.44,-96,.784);
  table.yard(-13.669,-8.938,3.616,3.037,24,.572);
  table.yard(-9.57,-4.368,2.109,1.894,-37,.663);
  table.edge('Footprints',-2.62,-1.138,64,.943);
  table.edge('Footprints',-5.347,-2.241,53,.833);
  table.path(1.237,[[.032,.176],[-2.622,-1.174],[-5.036,-2.221],[-7.781,-4.769],[-10.974,-6.598],[-13.354,-9.584]]);
  edge(table,'Brake',[-3.538,3.989,26,1.26],[-4.528,3.53,-133,.747],[-5.767,.885,112,1.034],
    [-8.419,-.426,37,.931],[4.781,6.378,-149,1.181],[2.217,1.77,42,1.126],[3.177,-.172,73,1.17],
    [5.347,-8.441,-81,1.128],[4.247,-9.52,71,1.169],[3.116,-10.751,-42,.933],
    [-3.516,-18.112,58,1.081],[-4.697,-17.387,-124,1.398],[-6.373,-17.02,52,.836],
    [-10.306,-16.257,8,1.469],[-12.462,-17.851,-83,1.12],[-19.623,-13.379,46,1.314]);
  flowers(table,'WoodSorrel',[-4.283,2.834,4,7.618,2.109,1.464],[3.281,-.253,92,6.678,1.814,1.076],
    [-3.601,-20.461,70,7.712,1.878,1.33],[6.419,-8.642,11,7.143,2.63,1.169]);
  flowers(table,'Heartsease',[-11.564,-15.349,26,9.481,3.71,1.141],[-17.456,-6.377,-26,5.652,2.291,1.413]);
  herb(table,'table',-12.412,-14.351,72,1.291);
  alder(table,'saddle',-8.233,6.861,-74,1.149);
  berry(table,'deer',5.148,-7.468,116,1.257);

  // Three torn-up patches and fresh tracks at the opening. The windthrow
  // is visible between the two tall trees, well before reaching it.
  const chase=bend('break',26,30);
  chase.grove([['Cedar',-12.946,24.172,18,1.644],['Cliff pine',-8.172,20.217,83,1.476],
    ['Terrace cedar',-17.683,15.683,141,1.591],['Cedar',-12.446,12.328,-43,1.623],
    ['Cliff pine',-16.514,10.177,-134,1.762],['River birch',-7.342,12.427,47,1.199],
    ['River birch',-6.391,11.754,14,1.399],['Cedar',-6.364,7.573,99,1.427],
    ['HillOak',-13.141,-.46,86,1.917],['Cliff pine',-22.387,-9.141,48,1.617],
    ['River birch',-19.639,-14.327,126,1.269],['River birch',-18.449,-15.58,-36,1.478],
    ['Cliff pine',-10.479,-13.341,41,1.486],['Terrace cedar',-6.613,-16.044,-2,1.343],
    ['Cliff pine',-6.218,-24.219,38,1.473],['Cedar',-7.687,-28.433,71,1.416],
    ['Cliff pine',1.814,21.863,77,1.572],['Cliff pine',4.641,19.315,3,1.269],
    ['Cedar',8.826,23.118,-53,1.643],['Cliff pine',7.811,13.773,128,1.531],
    ['Cedar',2.741,8.07,42,1.862],['HillOak',13.713,6.531,87,1.897],
    ['Terrace cedar',17.842,-1.269,179,1.394],['Cliff pine',13.577,-7.456,-24,1.723],
    ['Cliff pine',16.172,-12.781,78,1.168],['Bent pine',12.357,-18.679,-126,.993],
    ['Cedar',5.067,-18.772,141,1.528],['Cliff pine',4.387,-23.48,61,1.334],
    ['Cedar',14.866,-26.136,-18,1.851],['Cliff pine',20.01,-20.127,173,1.53],
    ['Cliff pine',22.931,-6.111,108,1.671]]);
  chase.piece('Marl',-8.742,11.245,-37,[1.363,.723,.963],-.225);
  chase.piece('Marl',-6.26,3.951,-91,[1.232,1.126,1.152],-.271);
  chase.edge('Hollow snag',-6.877,2.351,38,1.148);
  chase.piece('High shelf',13.92,12.632,-67,[1.244,.866,1.347],-1.153);
  chase.piece('Blue schist',13.814,15.913,-23,[1.032,.841,.861],-1.273);
  chase.piece('Marl',10.632,11.671,-47,[1.306,.984,1.347],-.297);
  chase.piece('Marl',11.093,-14.443,168,[1.461,.716,1.258],-.218);
  chase.edge('Nurse log',7.891,-12.55,-63,1.082);
  chase.edge('Brake',-4.737,4.418,51,1.118);
  chase.edge('Loose board',-7.093,1.117,42,.769);
  chase.edge('Thrown wheel',-7.729,-.154,36,.982);
  chase.yard(-6.348,.484,2.285,1.742,17,.761);
  chase.yard(1.425,-4.614,3.224,1.014,39,.644);
  chase.yard(5.826,-8.613,2.333,1.293,-37,.702);
  chase.yard(-9.077,-23.112,2.112,1.013,22,.786);
  chase.yard(-5.327,-21.126,1.618,.797,17,.661);
  chase.edge('Footprints',-5.744,-21.44,64,1.109);
  chase.edge('Footprints',-8.334,-22.77,52,.984);
  edge(chase,'Brake',[-8.37,10.272,132,1.375],[-5.296,10.628,31,.968],
    [-6.479,2.624,61,1.329],[-7.218,1.344,-48,.942],[-8.279,2.737,55,1.227],
    [-8.267,-12.738,75,1.49],[-6.414,-14.253,-31,1.246],[-4.312,-15.578,66,1.11],
    [3.219,9.81,31,1.251],[3.731,8.826,133,.916],[6.818,-12.772,-63,1.154],
    [9.165,-10.286,58,1.496],[10.262,-10.743,-118,.899],[7.783,-15.327,19,1.336]);
  bracket(chase,1.814,21.863,77,1.572,-126,.744);
  flowers(chase,'WoodSorrel',[-6.171,3.187,104,8.763,2.138,1.106],[-8.428,-15.432,13,7.531,2.796,1.413],
    [8.674,-12.217,41,8.677,3.027,1.238],[2.464,10.691,63,7.652,1.553,1.093]);
  flowers(chase,'Thistle',[4.961,-5.121,17,7.619,2.821,1.183]);
  herb(chase,'snag',-3.729,1.411,137,1.103);
  alder(chase,'knock',9.36,-16.721,-41,1.018);
  vein(chase,'clearing',10.134,9.034,-127,1.113,-.113);

  // The light narrows to a wedge here. Deep ochre under the shelves on
  // the right, pale herbs on the left. The main tree at the mouth keeps
  // its solitary silhouette from this last stretch of trail.
  const turn=bend('turnout',27,24);
  turn.grove([['Cedar',-6.936,17.576,-71,1.584],['Cliff pine',-11.31,13.585,42,1.687],
    ['Cliff pine',-16.877,10.641,73,1.413],['Cedar',-22.171,9.474,110,1.554],
    ['River birch',-5.75,6.481,168,1.307],['River birch',-4.117,5.931,11,1.012],
    ['Cliff pine',-17.947,2.612,123,1.713],['Terrace cedar',-17.232,-5.141,-37,1.122],
    ['Cliff pine',-12.372,-10.356,96,1.659],['Cedar',-8.971,-12.349,26,1.519],
    ['HillOak',9.718,21.182,-94,1.829],['Cliff pine',12.311,13.883,63,1.373],
    ['Cedar',5.672,14.517,118,1.546],['Cliff pine',18.476,8.23,-149,1.698],
    ['Cliff pine',20.414,5.626,-101,1.35],['Cliff pine',4.13,3.118,64,1.521],
    ['Cedar',15.037,-3.231,44,1.367],['Cedar',21.667,-6.771,18,1.793],
    ['Bent pine',7.273,-8.273,85,.934],['Terrace cedar',12.486,-12.934,-56,1.224],
    ['Cliff pine',18.414,-11.773,4,1.823],['Cedar',7.614,-19.476,65,1.412],
    ['Cliff pine',1.994,-20.696,23,1.576],['Cliff pine',14.613,-24.416,111,1.672]]);
  turn.piece('Blue schist',10.613,3.469,-62,[1.398,1.244,1.174],-.653);
  turn.piece('High shelf',8.61,-1.272,-21,[1.312,1.067,1.311],-1.203);
  turn.piece('High shelf',7.986,7.419,-121,[.914,.984,1.262],-1.426);
  turn.piece('Marl',4.678,-1.121,-46,[1.194,.987,.923],-.344);
  turn.piece('Marl',4.407,5.427,-76,[1.013,.891,.827],-.374);
  turn.piece('Marl',8.123,-14.318,28,[1.493,.915,1.247],-.198);
  turn.piece('Marl',-11.733,-6.661,-51,[1.562,.727,1.433],-.293);
  turn.piece('Nurse log',-7.471,-8.683,41,.93,-.217);
  turn.edge('Marl',-14.883,-4.87,36,[1.23,.84,.931]);
  turn.edge('Footprints',-2.599,-15.628,161,1.039);
  turn.yard(-3.177,-14.123,1.329,2.546,12,.583);
  turn.edge('Paired boots',-6.231,-6.637,171,.963);
  bracket(turn,4.13,3.118,64,1.521,-39,.996);
  edge(turn,'Brake',[-5.276,4.864,106,1.259],[-4.33,4.791,32,.862],[-7.884,-6.836,-23,1.078],
    [-4.081,-10.127,54,1.167],[3.081,4.671,-35,.958],[2.661,2.433,117,1.239],
    [2.763,-.911,-87,1.081],[3.862,-2.628,112,1.337],[5.374,-4.643,21,.937],[7.394,-12.591,-107,1.368]);
  flowers(turn,'WoodSorrel',[-5.371,5.984,116,7.342,2.832,1.193],[-6.631,-8.752,22,6.786,3.476,1.069],
    [3.477,1.841,104,10.629,2.318,.96],[5.896,-12.536,37,8.681,2.14,1.129]);
  berry(turn,'blackthorn',-4.076,7.677,34,1.146);
  herb(turn,'tracks',-9.627,-3.934,13,1.327);
  vein(turn,'gorge',3.881,.939,-94,.927,-.138);

  // Other walks
}
if(typeof module!=='undefined')module.exports=greenhollowUplands;
