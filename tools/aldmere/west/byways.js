// Greenhollow beyond the wagon. Groups have their own pivots and use the
// heading of the trail. The walk is from +Z to -Z in each local frame.
// Room for an encounter is part of the arrangement, including on the way back.
function greenhollowByways({kit,land,west,country,grouping,clearing,bend,bank,alder,vein,herb,station,rack,hoist,coffer,hash},hollows=greenhollowBanks,uplands=greenhollowUplands,waterway=greenhollowWaterway,lanes=greenhollowLanes){
  function flowers(g,mesh,...beds){
    for(const [x,z,yaw,w,d,k] of beds)bank(g,x,z,yaw,w,d,k,mesh);
  }
  function edge(g,mesh,...items){for(const args of items)g.edge(mesh,...args);}
  function copse(g,mesh,...trunks){g.grove(trunks.map(t=>[mesh,...t]));}
  function berry(g,key,u,v,turn,size){
    g.border('Meadow',u,v,3,turn,.841);
    return station(g,key,0,'Bramble',u,v,turn,size,-.066);
  }
  // At the broken fence the fruits trail through the gap. This side
  // belonged to the orchard before the raiders moved their tents uphill.
  const gate=bend('furrow',25,17);
  gate.wall([[-19.17,8.483],[-16.517,3.319],[-4.461,-2.433],[-2.556,-3.517]],-1,true);
  gate.wall([[1.628,-5.168],[9.776,-8.163],[14.738,-12.734]],0,true);
  gate.grove([['HillOak',9.314,8.146,62,1.396],['HillOak',16.321,3.844,177,1.779],
    ['WindOak',-6.708,1.378,-15,1.93],['Russet',-8.49,-5.762,97,.927],
    ['Russet',-14.4,-3.265,47,.811],['River birch',-18.724,1.128,151,1.064],
    ['WaysideOak',-23.662,-8.235,53,1.812],['Russet',6.756,-13.917,162,.845]]);
  gate.edge('Hurdle',-3.797,-2.61,93,.86);
  edge(gate,'Windfalls',[-2.479,-2.5,23,1.013],[-1.947,-.21,151,.754],[-5.136,-4.225,-64,.936]);
  gate.yard(-3.449,-3.042,3.45,1.428,-16,.53);
  gate.edge('Lost basket',-5.184,-2.714,-11,.887);
  berry(gate,'thorns',3.874,-4.62,91,1.22);
  flowers(gate,'Daisy',[-8.462,3.093,19,6.476,1.936,1.039],[5.171,-5.614,18,6.514,1.483,1.18]);

  // A cut on the windward slope. The vein is visible all the way up
  // the rise. No mine buildings here, only one abandoned pick.
  const bankhead=bend('tailings',21,21);
  bankhead.grove([['WindOak',-4.954,4.914,32,1.132],['HillOak',-8.985,10.891,-47,1.47],
    ['Pasture oak',-16.028,-1.936,116,1.282],['Cliff pine',11.726,-5.164,123,1.012],
    ['Cliff pine',15.74,-2.94,78,.78],['WindOak',7.062,-10.542,94,1.378],
    ['WaysideOak',5.716,9.516,-57,1.942],['River birch',8.286,11.685,52,1.221]]);
  edge(bankhead,'Marl',[6.835,-4.168,-11,[1.34,.83,1.731]],[8.741,1.876,32,[1.179,.844,1.37]],
    [9.376,4.113,141,[1.123,.573,1.02]],[6.523,3.871,6,[1.153,.519,.781]]);
  bankhead.piece('High shelf',10.19,-1.322,-82,[1.189,.726,1.281],-.581);
  bankhead.edge('Mattock',3.765,2.44,-32,.926).y+=.114;
  vein(bankhead,'roadcut',4.876,-.586,-73,1.174,-.218);
  bankhead.yard(3.256,1.086,3.214,1.819,-32,.682);
  edge(bankhead,'Scree',[2.811,-.84,16,.721],[4.148,2.334,43,.951],[1.73,2.074,74,.472]);
  bankhead.edge('Sun shelf',-7.73,-1.214,76,.713);
  edge(bankhead,'Brake',[6.021,2.64,74,1.142],[5.531,-5.721,16,1.267],[-4.54,6.231,37,.865]);
  flowers(bankhead,'Thistle',[4.832,6.192,71,6.776,2.148,1.111],[-7.085,3.011,32,5.697,1.916,1.093]);

  // A second windbreak screens a long, low deer meadow. At its edge a
  // double blaze indicates the young trees that can actually be felled.
  const lawn=bend('hart',28,34);
  lawn.grove([['WindOak',5.085,17.92,12,1.864],['WaysideOak',8.691,25.656,113,2.017],
    ['HillOak',13.871,20.16,118,1.776],['River birch',-12.941,22.621,-31,1.376],
    ['WindOak',-18.466,19.713,-101,1.447],['HillOak',-7.163,12.473,-123,1.244],
    ['WaysideOak',-21.87,3.358,62,1.963],['HillOak',-26.457,-8.817,34,2.168],
    ['WindOak',22.41,6.143,99,1.397],['River birch',21.64,-3.432,141,1.441],
    ['River birch',18.153,-5.112,-33,1.184],['HillOak',16.831,-13.089,43,1.436],
    ['WindOak',-7.809,-12.594,102,2.223],['River birch',-12.45,-17.349,23,1.611],
    ['River birch',-14.767,-15.218,167,1.065],['WaysideOak',-3.711,-22.571,178,1.743],
    ['HillOak',11.681,-28.894,-31,1.326]]);
  alder(lawn,'hurdle',2.472,-8.421,83,1.171);
  alder(lawn,'yearling',6.144,-13.035,-111,.941);
  edge(lawn,'Skid log',[-7.11,9.39,-16,1.027],[-9.176,-10.46,-51,.884]);
  edge(lawn,'Moss slab',[-10.367,11.827,-21,1.47],[12.717,-8.387,59,1.591]);
  flowers(lawn,'Poppy',[-5.61,10.871,106,7.143,2.12,1.453],[9.754,14.55,-63,9.638,2.774,1.661],
    [5.683,10.292,-61,5.831,2.072,1.027],[4.393,8.164,-79,3.83,1.774,.874]);
  flowers(lawn,'Daisy',[-11.861,-9.246,33,12.635,2.369,1.451],[12.606,-5.241,-42,6.754,2.173,1.336]);
  herb(lawn,'hart',-6.174,-9.921,12,1.036);
  lawn.edge('Nurse log',8.026,-14.586,-54,1.149);

  // The press is downhill from the hives. Stop the planted rows short
  // of the old copper seam to the east. A branch of the path leads to it.
  const cut=bend('mow',26,19);
  cut.grain(12.671,6.366,9.216,11.496,-3,.81);
  cut.wall([[3.094,19.128],[2.697,9.853],[3.214,-5.213],[5.562,-10.626],
    [19.285,-11.743]],0,true);
  edge(cut,'Hayrick',[10.212,-6.855,17,1.31],[8.364,-7.631,99,.964],[12.719,-6.331,147,1.014]);
  cut.edge('Hay cart',6.423,-5.859,-89,1.021);
  cut.edge('Sheaf',5.216,-6.788,-123,.917);
  cut.grove([['HillOak',-4.618,7.764,37,1.842],['River birch',-11.223,2.194,48,1.421],
    ['River birch',-9.735,4.423,177,1.127],['HillOak',-20.484,7.464,106,1.448],
    ['WindOak',7.792,-15.731,21,1.773],['Russet',19.905,-14.565,-73,.953]]);
  cut.path(1.32,[[-.032,2.243],[-2.621,-.96],[-6.618,-4.218],[-8.446,-6.47]]);
  cut.edge('Split slate',-5.236,-6.241,121,.891);
  flowers(cut,'Thistle',[-6.791,3.883,-31,5.316,1.722,1.28],[2.457,-1.988,89,6.114,1.191,.872]);
  const yard=bend('apples',24,22);
  yard.grove([['WaysideOak',-6.182,16.695,67,1.755],['River birch',-9.429,13.651,-84,1.273],
    ['WindOak',12.649,18.42,97,1.746],['HillOak',9.312,9.154,-141,1.649],
    ['HillOak',17.13,-13.171,14,1.832],['WindOak',-14.391,-11.155,145,1.227]]);
  copse(yard,'Russet',[-6.913,.937,91,1.016],[-13.927,3.336,58,1.073],[-19.667,4.013,101,.899],
    [-6.463,-7.662,-46,.981],[-13.63,-5.261,21,.883],[-20.573,-4.216,33,1.061],
    [7.736,-4.452,64,.942],[6.112,-13.411,128,.937],[13.097,-8.116,-71,1.054]);
  yard.edge('Picker ladder',-5.34,1.762,32,.934);
  yard.edge('Broken basket',-4.671,.08,-13,1.2);
  edge(yard,'Windfalls',[-4.818,-.735,-21,1.294],[-6.846,-2.148,29,.975],[6.543,-5.381,168,1.182]);
  yard.wall([[-3.359,8.483],[-2.846,4.319]],0,true);
  yard.wall([[-3.178,-2.616],[-3.681,-10.512],[-2.825,-20.765]],0,true);
  yard.wall([[3.453,3.191],[3.636,-1.172]],0,true);
  yard.yard(-4.306,.698,3.772,1.823,24,.583);
  flowers(yard,'Daisy',[-4.052,-6.656,76,6.619,1.381,1.167],[6.687,-1.497,18,7.672,1.379,1.027]);
  berry(yard,'lowrow',3.86,-1.683,112,1.113);

  // A dropped load of cider points along the captains' path. Follow
  // the kegs to a narrow saddle, then find their stores below the crest.
  const crush=bend('cider',19,21);
  copse(crush,'Russet',[-6.292,12.391,31,.923],[-13.214,9.54,115,1.103],[-6.729,4.728,163,.873],
    [-12.759,.609,151,.982],[-16.37,-7.171,-114,.947],[6.68,6.014,-47,1.011],[14.919,10.324,66,1.05]);
  crush.grove([['HillOak',9.779,-4.32,38,1.711],['WindOak',-8.827,-13.896,-41,1.536],
    ['River birch',-12.431,-14.971,11,1.214],['WindOak',5.312,-18.284,188,1.34]]);
  crush.wall([[-18.17,-10.443],[-11.46,-8.697],[-2.583,-8.7]],0,true);
  crush.wall([[2.292,-8.569],[7.624,-8.276],[14.482,-4.119]],-1);
  crush.edge('CiderCart',-4.696,-3.18,49,1.124);
  crush.edge('Supply barrel',-3.63,-1.416,-17,.914);
  crush.edge('Supply barrel',-5.62,-.248,34,.834).roll+=13;
  crush.edge('Jug',-2.418,-3.244,68,.823);
  crush.edge('Lost basket',-2.23,-1.711,-15,.952);
  edge(crush,'Windfalls',[-1.718,-2.253,97,1.121],[-3.444,-.161,-48,.895],[-6.23,3.346,57,1.296]);
  crush.yard(-3.812,-2.416,3.264,1.994,56,.708);
  crush.edge('Worn sill',-2.752,-2.24,29,.691);
  flowers(crush,'Daisy',[5.567,-6.912,-27,9.618,2.218,1.113],[-8.288,.362,-41,5.344,1.416,.956]);
  berry(crush,'sweetbriar',4.283,-6.06,78,1.113);
  const hazel=bend('copse',25,20);
  hazel.grove([['WindOak',4.207,7.435,-173,1.906],['HillOak',12.357,14.814,-41,1.5],
    ['WaysideOak',-18.22,8.75,97,1.925],['River birch',-14.974,3.82,34,1.337],
    ['River birch',-12.181,1.559,84,1.421],['Pasture oak',-3.457,-5.023,48,1.067],
    ['WindOak',7.834,-9.327,-112,1.733],['WaysideOak',19.299,-6.872,121,1.821],
    ['River birch',15.432,-3.912,8,1.37]]);
  alder(hazel,'cellar',6.144,-5.419,37,1.113);
  hazel.edge('Nurse log',8.331,-.085,-124,1.138);
  hazel.edge('Marl',-6.121,-4.911,-44,[1.22,.544,.877]);
  edge(hazel,'Brake',[-8.631,-4.533,-78,1.441],[-8.076,-4.231,3,.913],[7.618,2.443,11,.834]);
  hazel.path(1.37,[[.354,.577],[-3.642,-.111],[-7.379,-1.793],[-10.283,-4.281]]);
  // The rock lip on the uphill side makes a natural ambush. Low logs
  // on the downhill side leave a second way around the ambushers.
  const chase=bend('chase',25,28,'Cider Pass','pass');
  chase.grove([['HillOak',13.713,18.145,91,1.672],['WindOak',-6.751,16.413,-28,1.512],
    ['HillOak',-15.356,6.743,53,2.01],['Cliff pine',-11.741,2.239,15,1.186],
    ['Cliff pine',-12.324,-2.277,143,1.094],['River birch',-9.83,-7.421,103,1.639],
    ['WindOak',-5.312,-14.249,72,1.557],['Pasture oak',11.836,1.437,133,1.195],
    ['WaysideOak',13.797,-10.243,-61,1.962],['River birch',9.416,-13.247,-41,1.413],
    ['HillOak',10.813,-22.59,-60,1.418]]);
  chase.piece('High shelf',-6.184,2.521,89,[1.099,.692,1.19],-.863);
  chase.piece('High shelf',-9.436,-3.486,137,[1.231,.821,1.39],-.747);
  edge(chase,'Marl',[-7.341,9.394,-14,[1.643,.78,1.173]],[-4.992,6.218,66,[1.212,.688,.922]],
    [-4.477,-3.466,58,[1.22,.83,1.143]],[-5.802,-7.427,68,[1.426,.579,.945]]);
  edge(chase,'Skid log',[4.423,4.663,-71,1.167],[6.819,-5.27,84,.937]);
  chase.yard(4.619,-.287,3.391,1.69,23,.476);
  chase.edge('Supply barrel',-3.285,-1.493,-37,.924);
  chase.edge('Packing crate',-3.846,-.431,12,1.094);
  chase.edge('Jug',-2.747,-1.289,49,1.067);
  chase.edge('Footprints',2.52,1.319,68,1.214);
  chase.edge('Footprints',5.571,.066,57,.932);
  herb(chase,'spill',6.139,4.049,84,1.061);
  edge(chase,'Brake',[-3.064,4.076,33,.941],[-2.233,2.987,7,1.421],[-6.394,-4.63,63,.873],
    [6.541,-3.377,71,1.056],[7.704,-5.181,-43,1.143]);
  flowers(chase,'Foxglove',[-3.754,7.973,73,6.253,1.821,1.184],[5.067,-4.881,99,4.719,2.046,.923]);

  const hunt=bend('neck',26,18);
  hunt.grove([['HillOak',-16.971,14.621,-54,1.767],['WindOak',-7.273,6.133,104,1.604],
    ['HillOak',12.021,12.082,29,1.347],['WaysideOak',17.614,2.421,-87,2.19],
    ['River birch',13.418,-3.893,95,1.411],['River birch',15.717,-6.126,-41,1.093],
    ['WindOak',6.716,-11.545,-126,1.647],['WaysideOak',-13.062,-6.641,86,1.632],
    ['Cliff pine',-19.71,-9.651,114,1.149]]);
  hunt.edge('Moss slab',7.669,-5.384,64,1.631);
  hunt.edge('Wheat marker',-4.968,.361,67,.826);
  hunt.edge('Rock shelter',-16.941,-.621,103,1.077);
  flowers(hunt,'Poppy',[-5.162,.844,-9,6.411,1.374,1.207],[9.812,-4.379,46,9.925,2.549,1.226]);
  berry(hunt,'hedge',-9.744,-3.343,163,1.273);
  coffer(hunt.origin,'lost-pay','Missing purse',-12.163,1.072,96,[-4.374,.518],[['Silver',11],['Alder timber',1]]);
  const brush=bend('brush',18,12);
  brush.grove([['WindOak',-4.833,7.175,63,1.365],['HillOak',-9.161,1.465,124,1.742],
    ['River birch',-13.312,3.714,181,1.138],['HillOak',8.944,-4.695,-133,1.683]]);
  brush.wall([[4.933,8.612],[4.473,2.136],[5.51,-4.841],[11.717,-11.563]],-1,true);
  brush.edge('Hurdle',3.689,-6.316,-57,1.131);
  alder(brush,'lookout',-6.218,-3.819,28,1.161);
  const grade=bend('climb',25,21);
  grade.grove([['HillOak',-18.114,-1.339,-41,1.716],['River birch',-12.346,-5.613,166,1.387],
    ['River birch',-13.16,-7.886,32,1.218],['WindOak',14.478,12.438,24,1.684],
    ['Cypress',13.665,-2.816,43,1.344],['Cypress',16.499,-2.896,-73,.983]]);
  grade.grain(-12.166,8.164,7.392,6.633,14,.718);
  grade.wall([[-3.488,17.157],[-3.997,6.731],[-3.429,-1.643],[-5.841,-8.62]],1);
  grade.edge('Hayrick',-6.947,4.219,-64,.911);
  grade.edge('Hayrick',-9.146,5.618,41,1.085);
  grade.edge('Supply barrel',-4.576,-2.288,11,.874);
  flowers(grade,'Thistle',[-3.14,9.326,96,11.021,1.872,1.068],[8.429,.659,21,6.552,2.713,1.349]);

  const edgewatch=bend('order',22,21);
  edgewatch.grove([['River birch',-9.74,9.636,77,1.472],['WindOak',-18.336,7.237,93,1.719],
    ['HillOak',7.864,14.721,-47,1.614],['WaysideOak',11.237,5.836,73,1.587],
    ['WindOak',19.712,-4.76,111,1.361],['HillOak',6.853,-13.685,-108,2.029],
    ['River birch',9.891,-16.962,-79,1.161],['Russet',-8.693,-8.638,19,.935]]);
  edgewatch.wall([[-18.14,-4.843],[-12.468,-2.623],[-7.832,-3.792],[-4.439,-4.778]],0,true);
  edgewatch.edge('Packing crate',5.411,4.618,-54,.984);
  edgewatch.edge('Supply barrel',6.189,3.94,58,.914);
  edgewatch.edge('CiderCart',7.623,6.337,134,.976);
  edgewatch.edge('Rope coil',7.341,4.596,92,1.187);
  edgewatch.edge('Broken basket',4.893,3.717,6,.961);
  edgewatch.edge('Windfalls',4.456,3.212,37,.826);
  edgewatch.yard(6.926,5.102,4.861,2.67,25,.627);
  edgewatch.path(2.07,[[-.374,8.498],[2.928,7.629],[5.038,6.309]]);
  flowers(edgewatch,'Daisy',[-6.083,-5.052,42,7.481,2.323,1.082]);
  berry(edgewatch,'orders',-6.688,-4.733,61,.939);


  // Along the orchard road a few stolen apples have reached the top of
  // the bank. This is the original sounder from the public game.
  const windrow=bend('scrap',25,24);
  windrow.grove([['Russet',-9.717,8.874,-83,1.121],['Russet',-17.923,7.14,31,.917],
    ['Russet',-13.167,-4.931,73,.873],['Russet',-9.981,-8.024,141,.953],
    ['HillOak',-7.233,16.55,-125,1.783],['HillOak',-17.366,-12.732,21,1.399],
    ['WindOak',6.429,2.214,96,1.376],['WindOak',11.573,15.613,33,1.697],
    ['HillOak',20.619,16.48,137,1.489],['Cliff pine',9.871,-16.219,-41,1.137]]);
  edge(windrow,'Windfalls',[-9.687,10.177,38,1.393],[-17.487,8.02,114,1.032],
    [-13.074,11.415,157,.714],[-8.336,-6.843,-29,1.143],[-7.379,-9.173,11,.877]);
  windrow.edge('Broken basket',-6.392,-8.687,-34,1.011);
  windrow.yard(-9.147,-7.883,5.016,2.66,-28,.534);
  windrow.edge('Marl',-9.489,-16.314,103,[1.246,.689,1.34]);
  windrow.edge('Marl',-9.161,-18.767,124,[.967,.411,.943]);
  windrow.edge('Marl',-7.697,-20.777,91,[.736,.421,.523]);
  berry(windrow,'tart',-5.253,-10.842,-81,1.164);
  flowers(windrow,'Thistle',[4.217,4.31,87,9.382,2.071,1.043],[-11.357,-14.169,25,9.957,3.126,.942]);

  // The ridge bends away on the drop. Keep the yew, the V of the path
  // and the scarlet cloth against separate pieces of sky. The pump is
  // visible from both trails before the village below it comes into view.
  const hill=bend('cliff',34,35);
  const pump=kit.pump=hill.piece('Windpump',19.121,-1.231,-76,1,-.038);
  kit.places.push({x:pump.x,z:pump.z,label:'Red Sail',symbol:'pump'});
  hill.path(2.176,[[-1.402,17.716],[1.931,14.982],[4.363,11.01],[7.493,8.166],[11.763,5.116],
    [13.844,3.144],[15.622,2.073]]);
  hill.path(1.165,[[12.128,4.861],[14.328,5.871],[15.271,7.62]]);
  hill.path(1.779,[[12.346,4.61],[12.928,1.172],[12.163,-3.773],[8.614,-7.533],
    [5.218,-9.615],[2.981,-12.911],[-1.053,-15.149]]);
  hill.piece('Pump trough',17.184,7.146,-103,1,-.052);
  const [drawX,drawZ]=hill.loc(15.455,6.759);
  kit.resources.push({key:'glen/red-sail',kind:1,x:drawX,z:drawZ});
  hill.yard(15.68,6.263,3.81,2.789,24,.75);
  hill.yard(14.303,2.619,2.424,2.175,26,.713);
  hill.yard(11.721,3.172,2.437,4.11,18,.38);
  hill.edge('Pail',16.438,5.64,43,1.014);
  hill.edge('Rope coil',17.011,4.655,-19,.801);
  hill.edge('Flour sack',18.04,3.898,48,.883);
  hill.edge('Flour sack',18.731,4.08,13,.962);
  hill.edge('Mattock',17.989,8.578,19,.921);
  hill.edge('Split slate',20.977,7.497,-84,.845);
  hill.grain(15.312,17.546,8.956,5.544,27,.089);
  hill.grain(25.812,10.916,4.882,10.361,-6,.43);
  hill.grain(22.826,-16.274,8.793,6.407,-23,.143);
  hill.wall([[9.916,14.744],[15.948,11.222],[22.631,8.871],[24.112,6.574]]);
  hill.wall([[24.499,1.812],[23.782,-5.244],[20.828,-8.977],[15.697,-12.737]],-1);
  hill.wall([[-7.092,28.143],[-5.672,20.017],[-5.179,16.131]]);
  hill.wall([[-3.208,9.872],[-2.75,4.871],[-3.027,-.662],[-4.364,-5.709]]);
  hill.grove([['Scarp yew',-5.058,13.114,7,1.03,1.086],['Scarp yew',-7.826,-14.395,-2,.836],
    ['Cypress',13.868,-11.518,133,1.267],['Cypress',15.927,-11.284,-34,1.552],
    ['Cypress',26.31,-4.037,66,1.41],['Cypress',29.124,-5.384,18,1.017],
    ['HillOak',22.211,25.441,19,1.536],['WindOak',14.957,29.784,-31,1.962],
    ['River birch',11.645,28.944,65,1.214],['Cypress',27.868,1.274,-63,1.18]]);
  copse(hill,'Cliff pine',[-13.144,12.41,-63,1.454],[-13.726,18.994,57,1.112],
    [-19.49,14.342,115,1.016],[-22.419,21.637,-21,1.636],[-13.789,-24.642,74,1.253],
    [-18.422,-22.416,161,1.387],[-10.946,-26.041,59,.863]);
  // The far slope falls nearly twelve metres here. These shelves form
  // the outcrop below the lane, with one accessible seam beside the fork.
  for(const [x,z,a,w,h,d] of [[-9.327,-.815,-84,1.34,1.12,1.14],[-9.146,-7.227,-119,1.33,1.147,1.05],
    [-10.772,6.396,-69,1.263,1.267,1.318],[-11.128,14.546,-109,1.478,1.083,1.323],
    [-16.074,-12.114,-124,1.746,1.865,1.211],[-17.912,5.266,-77,1.596,1.687,1.46],
    [-19.143,-3.547,-79,1.524,1.803,1.176],[-7.717,-11.618,-78,1.016,.826,1.337],
    [8.764,-22.946,54,1.25,1.217,1.357],[9.037,-16.734,57,1.164,.794,1.217]])
    hill.piece('High shelf',x,z,a,[w,h,d],-.271);
  edge(hill,'Marl',[3.944,5.671,43,[1.376,1.195,1.233]],[5.98,3.655,-26,[1.243,.839,1.261]],
    [2.713,4.554,19,[.813,.469,.724]],[3.541,7.454,83,[.736,.417,.661]],
    [-3.634,-10.512,-14,[1.017,.614,.866]],[7.012,-1.779,-88,[1.481,1.039,1.573]],
    [8.733,-3.403,3,[1.106,.788,1.029]],[8.117,-12.413,43,[1.551,.763,1.243]],
    [20.617,5.741,76,[.942,.487,.812]],[4.381,18.437,-31,[1.21,.714,1.366]]);
  vein(hill,'ferric',5.376,-3.393,-143,.894,-.233);
  herb(hill,'lee',-2.043,12.041,113,1.181);
  flowers(hill,'Daisy',[-2.439,10.357,80,11.141,1.864,1.156],[3.642,6.672,-13,4.163,2.276,1.288],
    [13.124,10.938,23,11.816,1.722,1.021],[18.321,8.991,-31,5.524,1.947,.872],
    [5.553,-1.639,14,7.66,2.174,1.214],[6.291,-12.171,-31,5.832,1.797,.942]);
  flowers(hill,'Poppy',[16.46,12.631,29,8.643,1.623,1.015],[11.467,-9.738,-47,5.084,1.827,1.162]);
  hill.piece('Red Sail fork',1.196,11.452,-5,.879,-.018);
  hill.edge('Worn sill',4.419,10.537,35,1.025);

  // A shaded stock path joins the high road where the wind lifts. The
  // open side gives a last view back up to Red Sail. Grazing on that
  // bank is good. The other side has mostly exposed roots and stone.
  const saddle=bend('saddle',26,33);
  saddle.grove([['Cliff pine',13.177,22.621,-29,1.426],['Cliff pine',15.941,24.551,-76,.948],
    ['WindOak',-11.831,21.347,-87,1.776],['HillOak',-15.112,17.812,97,1.462],
    ['Cypress',5.366,9.23,31,1.618],['Cypress',6.768,8.671,163,.981],
    ['Scarp yew',-6.871,-3.729,-56,1.061],['River birch',-12.354,-4.73,78,1.261],
    ['HillOak',-19.32,1.108,136,2.008],['River birch',-16.822,-12.742,-48,1.277],
    ['HillOak',15.22,-9.821,-104,1.854],['WindOak',23.45,-4.317,4,1.481],
    ['HillOak',6.28,-17.463,31,1.631],['WindOak',-8.239,-23.177,-131,1.962],
    ['WaysideOak',-12.478,-26.317,-61,1.479]]);
  saddle.edge('Sun shelf',-7.86,-6.219,39,1.011);
  saddle.edge('Marl',-6.708,1.873,-32,[1.423,.773,1.66]);
  saddle.edge('Skid log',-6.311,4.267,-117,1.218);
  saddle.edge('Brake',-4.825,2.658,-26,1.173);
  saddle.edge('Nurse log',20.629,-12.354,-154,1.172);
  saddle.wall([[7.539,22.79],[5.763,13.691],[4.131,6.731],[3.133,2.145]],-1);
  saddle.wall([[3.689,-6.712],[5.146,-9.69],[13.17,-14.116],[21.743,-14.682]],0,true);
  saddle.wall([[-7.749,19.442],[-3.997,14.962],[-4.147,10.367]],0,true);
  saddle.edge('Stock trough',5.14,4.652,81,.896);
  saddle.edge('Pail',5.467,2.975,72,.881);
  saddle.yard(6.483,2.119,2.731,3.012,-17,.553);
  flowers(saddle,'Daisy',[5.712,-7.282,35,7.284,2.676,1.083],[-5.112,-4.342,89,6.124,1.419,1.272]);
  herb(saddle,'tuppence',-4.163,-2.131,151,1.071);
  berry(saddle,'high-briar',2.604,5.712,-78,.892);

  // The split trunks lead off the lane to the original field find.
  // Leave the entire west approach and its return route open.
  const low=bend('wash',28,31);
  low.grove([['Pasture oak',11.156,19.043,123,1.319],['River birch',8.63,17.55,54,1.521],
    ['HillOak',-17.431,20.13,145,1.859],['WaysideOak',-21.417,15.269,-136,1.717],
    ['HillOak',-16.512,3.937,-67,1.96],['WindOak',-9.778,-1.65,-36,1.911],
    ['River birch',11.688,-4.527,32,1.491],['River birch',9.386,-6.152,-73,1.327],
    ['River birch',14.876,-8.664,14,1.157],['River birch',17.213,-3.632,-114,1.617],
    ['River birch',19.324,-5.572,132,.831],['HillOak',-17.588,-14.778,-77,1.766],
    ['WaysideOak',-8.813,-19.675,51,2.054],['WindOak',13.667,-25.757,-27,1.594],
    ['HillOak',18.59,-31.37,101,1.833]]);
  low.edge('Nurse log',10.269,-9.431,18,1.09);
  low.edge('Moss slab',7.353,-7.663,118,1.476);
  low.edge('Moss slab',8.521,-8.37,36,.853);
  low.edge('Brake',5.82,-8.413,17,1.476);
  low.edge('Brake',9.178,-7.997,31,1.177);
  alder(low,'whitebark',6.379,-5.718,-35,1.177);
  alder(low,'cuttings',12.662,2.247,8,.863);
  flowers(low,'Foxglove',[7.812,-2.273,32,7.167,1.279,1.105],[-7.921,-.477,12,8.817,1.707,1.221]);
  flowers(low,'Daisy',[-7.469,-17.391,-34,11.347,2.229,1.256],[-5.185,-14.163,-42,7.519,1.913,.976]);
  low.edge('Broken basket',4.653,-3.528,69,.881);
  low.edge('Scree',3.786,-4.643,72,.755);
  herb(low,'flagstone',5.091,-4.161,-35,.915);

  // An old orchard marker on the turn towards Brackenford. The white
  // pear beyond it sits in the broken circle when approaching on foot.
  // Violets run from the missing segment to the pear on the bare bank.
  const hour=bend('sundial',34,48,'The Missing Hour','sun');
  hour.piece('Sun wheel',4.724,-1.163,-26,1.091,-.021);
  kit.silk=hour.piece('Wayward silk',4.724,-1.163,-26,1.091,-.021);
  hour.edge('Lost hour',5.778,.787,-9,1.297);
  hour.edge('Pear drift',3.615,.767,-71,.894);
  hour.grove([['Late pear',-6.726,3.719,9,1.184],['Late pear',15.726,-22.617,55,.702],
    ['Russet',-15.736,12.137,133,1.032],['Russet',-18.965,3.78,54,1.057],
    ['Russet',-14.182,-7.821,-37,1.168],['Russet',-8.264,-12.849,-7,.901],
    ['HillOak',-16.871,-26.134,77,1.717],['WindOak',-12.338,-29.651,171,1.593],
    ['HillOak',-6.217,-38.631,-48,1.687],['River birch',-9.17,-40.823,49,1.151],
    ['River birch',14.253,34.232,94,1.297],['HillOak',11.819,21.387,-116,1.628],
    ['HillOak',22.153,26.171,14,1.921],['Cypress',-8.362,16.297,13,.997],
    ['Cypress',-10.02,17.316,139,1.426],['WindOak',-5.377,28.46,71,2.117],
    ['WaysideOak',-12.467,32.43,45,1.744],['River birch',-4.431,35.245,169,1.314],
    ['Pasture oak',24.977,9.264,12,1.102],['WindOak',32.655,2.4,74,1.613],
    ['Cliff pine',36.322,-28.664,137,.917],['HillOak',30.111,-35.768,42,1.651]]);
  hour.wall([[-23.261,16.917],[-15.163,17.41],[-6.392,16.344],[-4.001,13.341]],-1);
  hour.wall([[-4.307,10.977],[-5.391,6.468],[-6.372,5.617]],0);
  hour.wall([[2.773,22.958],[3.17,18.783],[5.171,16.47],[14.109,14.014],[18.344,13.19]]);
  hour.wall([[19.367,-35.144],[21.743,-27.171],[26.812,-19.312],[32.945,-16.219]]);
  hour.edge('Bench',-4.219,4.817,91,.968);
  hour.edge('Old tablet',-4.84,2.436,72,.72);
  hour.edge('Pear drift',-3.937,2.371,44,1.397);
  hour.edge('Pear drift',-4.713,.122,-8,1.242);
  hour.edge('Pear drift',14.391,-20.56,13,1.316);
  hour.edge('Pear drift',16.946,-20.427,-41,1.242);
  hour.edge('Pear drift',18.273,-21.761,-122,.948);
  hour.edge('Marl',-8.865,-1.893,15,[1.521,.844,1.386]);
  hour.edge('Moss slab',-6.271,-.716,24,1.471);
  hour.edge('Moss slab',7.31,1.171,14,1.121);
  hour.edge('Marl',8.61,-.374,29,[1.178,.554,1.312]);
  hour.edge('Heartsease',5.762,1.153,-18,1.842);
  hour.edge('Heartsease',6.416,.957,61,1.28);
  hour.edge('Heartsease',3.582,-.861,-114,1.663);
  hour.edge('Marl',18.726,-26.11,18,[1.687,.831,1.541]);
  hour.edge('Worn sill',2.591,.238,29,.923);
  hour.yard(3.772,-.028,2.719,1.654,7,.489);
  hour.edge('Wheelstone',2.867,-.049,29,1.151);
  hour.edge('Wheelstone',1.387,-3.38,-38,.819);
  hour.path(1.11,[[-.267,1.43],[1.46,-1.647],[2.217,-4.571],[7.936,-8.173],
    [11.796,-11.228],[14.447,-16.724],[14.719,-19.762]]);
  flowers(hour,'Heartsease',[4.729,.326,47,5.029,1.526,1.377],[-5.61,1.439,18,6.412,2.119,1.584],
    [4.706,-4.047,-47,5.341,1.339,1.967],[11.378,-12.465,-53,7.114,1.674,1.872],
    [16.627,-21.144,-32,7.143,1.917,1.473],[16.345,-22.829,24,8.861,1.934,1.68]);
  flowers(hour,'Daisy',[-6.121,13.838,-17,9.113,1.718,1.263],[14.347,14.264,13,8.163,2.381,1.463],
    [-12.382,-11.287,23,11.629,3.049,1.088],[6.278,-32.165,-27,11.342,2.763,1.442]);
  herb(hour,'hour',3.986,-2.579,109,.958);
  coffer(hour.origin,'pear-box','Sunkeeper’s box',15.04,-26.289,-58,[11.116,-20.948],
    [['Silver',9],['Wayleaf',3]]);

  // Three open wedges. The road from the mill crosses the footpath at
  // an angle. A low stone seat on the old side faces the first white tree.
  const cross=bend('crossroads',31,37);
  cross.grove([['HillOak',9.72,22.641,66,2.067],['WaysideOak',16.461,24.274,118,1.732],
    ['HillOak',-13.31,18.424,41,1.911],['River birch',-7.421,15.419,-13,1.432],
    ['River birch',-8.812,13.191,145,1.031],['WindOak',-8.638,-2.636,11,2.233],
    ['Late pear',8.496,-13.471,99,.978],
    ['WindOak',-15.795,-25.542,177,1.931],['HillOak',-21.132,-29.063,67,1.477],
    ['Cypress',-8.818,-19.541,-14,.993],['Cypress',-10.274,-21.37,58,1.614],
    ['Russet',19.582,13.771,17,.973],['Russet',26.661,14.916,141,.929],
    ['WaysideOak',30.461,-10.984,106,1.418]]);
  cross.wall([[-7.39,17.177],[-3.63,9.568],[-4.291,-2.996],[-6.438,-6.461],[-17.493,-11.472]],-1);
  cross.wall([[-8.026,-22.934],[-14.264,-27.227],[-23.451,-30.694]],1);
  cross.wall([[5.21,6.897],[5.043,3.717],[9.246,3.982],[18.467,7.157],[24.673,9.209]],0,true);
  cross.edge('Bench',-6.928,-5.271,-171,1.109);
  cross.edge('Old tablet',-4.841,-6.079,85,1.052);
  cross.edge('Crook light',-5.167,-5.489,63,1.147);
  cross.edge('Marl',-11.876,-3.244,44,[1.34,.677,1.186]);
  cross.edge('Moss slab',7.23,-15.167,-81,1.418);
  cross.edge('Pear drift',6.714,-14.327,-71,1.138);
  cross.edge('Pear drift',8.264,-15.473,-39,1.137);
  cross.edge('Footprints',4.885,-16.736,-192,1.028);
  cross.edge('Footprints',4.463,-18.022,-163,.982);
  cross.edge('Footprints',5.498,-20.264,-197,.872);
  cross.yard(-4.804,-7.411,4.236,1.832,-21,.579);
  cross.grain(-15.377,5.732,8.153,8.776,9,.177);
  cross.edge('Sheaf',-10.982,-.676,72,1.261);
  cross.edge('Sheaf',-12.461,-.714,82,1.042);
  flowers(cross,'Heartsease',[7.329,-14.661,-43,7.431,1.549,1.636],[-5.459,-3.762,-57,8.735,1.781,1.372]);
  flowers(cross,'Poppy',[-16.72,-8.717,22,12.673,1.838,1.18],[-13.49,-6.069,24,7.718,2.637,1.416]);
  berry(cross,'why',6.351,4.421,-81,.928);

  // The baskets stop here. On the other side of the gap Tom has gone
  // barefoot under the boughs and left his picking line untended.
  const call=bend('walking',24,28);
  call.grove([['HillOak',-5.792,19.415,-131,1.764],['River birch',-11.461,24.158,-62,1.201],
    ['River birch',-13.88,19.428,17,1.064],['Russet',-9.165,8.814,-113,1.195],
    ['Russet',-16.739,9.526,64,1.091],['Russet',-7.451,.826,89,.981],
    ['Russet',-13.712,1.462,-47,1.075],['Russet',-17.216,-7.314,133,.916],
    ['Late pear',-8.142,-8.478,31,.963],['Late pear',10.761,-3.917,172,1.258],
    ['Cypress',6.615,11.391,37,1.089],['Cypress',7.382,13.448,179,1.512],
    ['HillOak',14.316,18.821,149,1.654],['WindOak',20.794,8.614,68,2.024],
    ['River birch',16.531,-10.471,132,1.446],['HillOak',12.867,-18.379,36,1.721],
    ['WaysideOak',5.029,-23.628,61,1.972],['HillOak',-18.021,-18.461,122,1.25]]);
  call.wall([[-5.741,16.742],[-3.414,8.937],[-3.16,4.517]],0,true);
  call.wall([[-3.237,-1.876],[-3.83,-7.413],[-6.44,-12.714]],0,true);
  call.wall([[5.417,15.222],[3.887,9.973],[3.783,.688],[3.167,-4.18]],-1);
  call.edge('Hurdle',-4.141,-.918,-36,1.05);
  call.edge('Broken basket',-3.277,3.193,-37,1.032);
  call.edge('Windfalls',-2.843,1.911,33,1.146);
  call.edge('Windfalls',-2.586,.821,-119,.686);
  call.edge('Picker ladder',-8.139,9.872,41,.861);
  call.edge('Pear drift',-5.386,-9.244,136,1.236);
  call.edge('Pear drift',7.129,-3.345,88,1.362);
  call.edge('Pear drift',-3.642,-10.411,42,.812);
  call.edge('Footprints',-.74,1.442,196,1.048);
  call.edge('Footprints',.174,-.381,166,.896);
  call.edge('Footprints',-.519,-3.141,182,1.047);
  call.edge('Footprints',-2.53,-15.331,187,.933);
  call.edge('Footprints',-3.621,-17.213,203,.891);
  call.edge('Footprints',-4.58,-19.543,207,.942);
  flowers(call,'Daisy',[-6.411,6.743,53,8.182,1.77,1.187],[3.483,4.147,81,8.931,1.45,1.146]);
  flowers(call,'Heartsease',[-5.891,-11.223,68,7.141,1.926,1.614],[6.419,-5.768,38,10.437,2.207,1.348]);
  herb(call,'fall',-5.518,-6.681,13,1.022);

  // Other walks
  const tools={kit,land,west,country,grouping,clearing,bend,bank,alder,vein,herb,station,rack,hoist,coffer,
    hash,flowers,edge,copse,berry};
  uplands(tools);
  waterway(tools);
  hollows(tools);
  lanes(tools);
}
if(typeof module!=='undefined')module.exports=args=>greenhollowByways(args,require('./hollowbank.js'),require('./uplands.js'),require('./waterway.js'),require('./lanes.js'));
