// Places a Hand can read from the lane. Each stop is [east, south,
// seconds, facing in degrees]. A missing heading means keep looking along
// the line of travel. The first stop is also the persistent home point.
// The byways share the same local origins as the pieces in west/valley.js.
const hollowRanges=(()=>{
  const residents=[],original=new Map(),story=new Map();
  function add(origin,id,species,level,pace,stops,notice){
    const points=stops.map(([u,v,wait,a])=>({
      x:origin[0]+u,z:origin[1]+v,wait,yaw:a==null?null:a*Math.PI/180
    }));
    const plan={pace,points,notice};
    if(id.startsWith('expedition/'))story.set(id.slice(11),plan);
    else if(!species)original.set(id,plan);
    else residents.push({key:'hollow/'+id,zone:'greenhollow',wild:true,n:1,r:0,
      x:points[0].x,z:points[0].z,pool:[species],lv:[level,level],plan});
  }
  const pasture=origin=>(id,type,level,pace,...stops)=>add(origin,id,type,level,pace,stops);
  const old=(id,pace,...stops)=>add([0,0],id,null,0,pace,stops);
  const assignment=(origin,id,pace,...stops)=>add(origin,'expedition/'+id,null,0,pace,stops);

  // The cart ruts end in a meal. One animal is already at the basket.
  // Its companions come up the slope at different times. The fourth set
  // of tracks belongs to a young wolf, well beyond the ore cart.
  const vale=pasture([-5452.36,-3332]);
  vale('bruised-fruit','boar',1,'root',[22.219,-6.823,6.41,-108],[23.58,-4.126,1.251],[20.7,-5.43,4.354,174]);
  vale('turnip','boar',1,'root',[17.478,-9.897,2.38,34],[17.433,-6.482,4.938],[19.027,-7.982,2.114,42]);
  vale('shoulder','boar',2,'root',[25.451,-13.02,1.84,93],[23.691,-12.06,.87],[26.011,-9.261,5.67,28]);
  vale('brush-run','wolf_young',2,'scent',[47.1,-13.4,1.98,-112],[43.481,-9.836,2.871],[48.291,-4.61,.44],[51.81,-8.981,4.61,101]);
  vale('water-meadow','stag',1,'graze',[-44.132,-31.44,6.715,95],[-50.5,-34.68,2.392],[-48.21,-39.55,3.717,164],[-44.795,-34.161,.32],[-38.266,-30.75,1.84]);
  vale('willow','stag',2,'graze',[-47.352,-29.137,1.014,-83],[-45.63,-30.168,7.23],[-39.926,-29.41,3.871],[-35.716,-28.461,1.732]);
  vale('rill','stag',1,'graze',[-10.312,-1.647,5.735,54],[-10.853,-4.731,1.683],[-8.592,-9.548,5.28],[-10.743,-17.692,2.36]);
  // One observer checks the timber road. The lookout on the outer side
  // of the windbreak keeps the stacked timber and the fishing spot safe.
  vale('snarer','bandit',2,'watch',[-68.041,-20.127,5.173,120],[-65.62,-15.86,.52],[-59.572,-17.233,2.394,34],[-62.712,-20.843,.87]);

  // Only the two familiar boars greet a new Hand inside 60 m. The
  // deer move between the mill yard and the oak beyond the rows of
  // grain. Behind the wagon a second pair feeds by the broken hedge.
  old('-5509,-3649/0','root',[-5509,-3649,2.234,1],[-5508.4,-3646.4,4.912],[-5507.95,-3643.619,1.61]);
  old('-5524,-3652/0','root',[-5524,-3652,5.546,115],[-5524.32,-3656.074,1.32],[-5520.429,-3656.42,3.29]);
  const start=pasture([-5500,-3620]);
  start('chaff','boar',1,'root',[-38.117,54.325,7.684,93],[-36.871,55.46,2.641],[-40.68,57.189,2.6]);
  start('stubble','boar',1,'root',[-30.18,58.12,.728,26],[-33.6,61.89,6.482],[-35.647,57.79,1.397]);
  start('north-copse','stag',1,'graze',[19.312,-55.229,3.89,-38],[17.682,-53.147,5.974],[16.482,-56.41,1.39],[20.047,-59.574,3.45]);
  start('north-lawn','stag',1,'graze',[26.24,-60.15,5.947,-18],[22.627,-59.523,1.987],[23.88,-63.417,3.15],[28.339,-62.085,.76]);
  const fold=pasture([-5490,-3445]);
  fold('lost-calf','boar',1,'root',[-23.284,21.663,2.238,101],[-26.744,22.605,6.382],[-25.135,26.114,3.82]);
  fold('hayfield','boar',1,'root',[-28.638,19.662,5.185,23],[-30.712,21.037,1.182],[-29.018,23.118,4.08]);
  // A single wolf noses out toward the low side of the bend, then
  // retreats. The high side along the sheep fence offers a way around.
  fold('fold-wolf','wolf_young',2,'scent',[-19.113,45.151,2.607,113],[-15.933,43.118,1.173],[-13.228,42.575,1.576,-146],[-16.426,42.726,.271]);
  fold('west-bramble','wolf_young',2,'scent',[-26.414,41.215,.73,-34],[-24.6,42.889,3.81],[-29.729,43.46,2.513]);

  // Daylight brings two sentries to the turn in the wall. The third is
  // checking where the orders were stowed. Each has a separate pull.
  const camp=[-5500,-3220];
  assignment(camp,'scout1','watch',[1.83,3.72,2.617,27],[2.25,5.76,.47],[4.47,6.832,4.727,144],[2.14,5.659,.367]);
  assignment(camp,'scout2','watch',[-3.13,3.51,4.472,11],[-2.228,5.28,1.11],[-4.534,6.474,2.673,-37],[-2.773,5.23,.42]);
  assignment(camp,'scout3','watch',[3.27,-2.6,2.332,-112],[3.015,-4.31,.24],[4.61,-4.563,5.164,132],[2.339,-5.352,3.907,181],[1.84,-3.519,.31]);
  const press=[-5480,-2760];
  assignment(press,'boar1','root',[4,4,6.432,104],[2.028,3.546,3.811],[3.824,2.81,.718]);
  assignment(press,'boar2','root',[-5.8,1.6,3.751,48],[-7.231,2.246,5.221],[-8.114,-1.41,1.413]);
  assignment(press,'boar3','root',[3.1,-5.5,2.11,-124],[4.876,-6.811,3.45],[2.417,-7.612,5.591]);
  assignment([-5090,-2780],'blade','watch',[-3.52,.83,4.13,43],[-3.158,-1.896,2.186,-92],[-2.542,1.137,3.984,28]);
  assignment([-5090,-2780],'maul','watch',[3.57,1.19,2.51,-81],[4.153,.171,1.293],[3.745,-1.697,3.642,137]);
  assignment([-5090,-2780],'bow','look',[-.782,-3.774,3.718,12]);
  const den=[-5250,-1990];
  assignment(den,'wolf1','scent',[3.41,7.9,1.27,-13],[1.815,11.685,4.617],[5.342,12.453,.654],[6.523,8.805,1.047]);
  assignment(den,'wolf2','scent',[-4.82,5.2,3.642,-56],[-5.673,3.434,2.058],[-5.178,6.938,2.516]);
  assignment(den,'wolf3','scent',[1.13,1.29,.94,173],[-1.271,2.586,3.86],[-.836,-.413,1.725]);
  assignment(den,'leader','look',[.02,-2.21,2.316,11]);

  // A fork in the lane can move without separating the animals from
  // their food, cover or sight lines. Heading zero faces the approach.
  function range(key){
    const {x,z,turn}=liveLandscape.bend(key),a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    return function(id,type,level,pace,...stops){
      add([x,z],id,type,level,pace,stops.map(([u,v,wait,heading])=>[
        u*c+v*s,v*c-u*s,wait,heading==null?null:turn+heading]));
    };
  }
  const furrow=range('furrow'),hart=range('hart'),mow=range('mow'),apples=range('apples');
  furrow('bruiser','boar',1,'root',[-3.264,-1.839,4.36,131],[-1.728,.36,5.21],[-2.13,3.719,.663],[-4.82,3.674,4.62],[-2.632,.596,.627]);
  furrow('breach','boar',1,'root',[-5.66,-6.52,6.52,-39],[-8.724,-4.432,2.38],[-10.41,-5.746,2.301],[-7.327,-7.451,.5]);
  range('tailings')('twos','stag',2,'graze',[-11.319,-3.69,5.72,77],[-7.72,-10.42,.61],[-5.26,-13.1,4.83],[-12.173,-10.742,3.23]);
  hart('hind','stag',2,'graze',[6.797,4.513,6.67,160],[3.32,1.14,1.835,-32],[7.83,-2.62,.983],[12.35,.719,6.224]);
  hart('calf','stag',1,'graze',[9.384,5.813,2.348,138],[6.05,2.158,7.44],[12.712,3.613,1.741],[10.49,8.993,4.734]);
  hart('brow','stag',2,'graze',[-7.836,-4.941,5.08,81],[-3.66,-2.16,1.632],[-6.58,2.64,5.632],[-12.312,2.351,2.98]);
  hart('stalker','wolf_young',2,'scent',[-19.45,-8.5,2.41,84],[-16.9,-6.941,.74],[-16.141,-2.352,3.46,65],[-18.673,-1.252,.31],[-21.9,-7.692,3.88]);
  mow('strawback','boar',2,'root',[6.631,6.874,3.348,19],[8.161,4.862,.574],[9.988,.124,5.67],[6.326,1.463,4.744]);
  mow('gleaner','boar',1,'root',[9.51,7.49,6.671,-45],[11.367,3.72,2.619],[8.21,4.12,1.763]);
  mow('grist','boar',2,'root',[4.782,8.332,2.811,-23],[5.611,11.413,4.649],[10.478,12.41,.84],[7.816,8.286,6.1]);
  apples('sweet','boar',2,'root',[-4.48,-1.824,5.13,4],[-6.188,-3.641,3.51],[-7.875,-1.441,3.58,105]);
  apples('cooking','boar',2,'root',[-8.518,3.811,2.721,-137],[-8.922,6.71,2.36],[-6.422,8.416,.644],[-5.762,4.523,5.89]);
  apples('far-row','boar',2,'root',[5.712,-5.847,6.84,76],[5.824,-9.312,1.84],[9.175,-8.72,4.311],[10.23,-4.393,2.57],[7.512,-6.84,.517]);
  // A pair scavenge under the cart. Between the sacks one sentry moves,
  // the other keeps watch from the low side. Only the near lookout
  // covers the road. Skirting the logs puts the far guard in reach.
  const windfall=range('cider'),chase=range('chase'),pantry=range('order');
  windfall('pomace','boar',1,'root',[-3.867,.025,4.78,152],[-2.881,1.926,.871],[-5.265,2.067,4.113],[-4.703,-.696,3.586]);
  windfall('scrump','boar',2,'root',[-7.913,-3.983,4.85,87],[-9.082,-3.659,2.12],[-8.26,.123,6.229],[-6.98,-1.34,.93]);
  range('copse')('brush-stag','stag',3,'graze',[5.334,2.573,4.79,84],[5.386,-2.059,.628],[2.929,-4.612,5.674],[3.418,1.86,1.936]);
  chase('flagon','bandit',2,'watch',[-2.184,-1.853,4.798,6],[-1.012,1.432,2.172,12],[-.377,-3.51,.814],[-1.783,-4.38,4.912,-145]);
  chase('low-side','bandit',2,'watch',[8.584,1.45,7.218,-64],[10.61,4.628,.735],[10.131,4.989,3.816,-123],[9.482,-.312,6.109,-79]);
  range('neck')('toll','bandit_thug',3,'watch',[-10.38,.328,4.12,117],[-7.132,2.835,5.734,56],[-10.156,4.58,2.719,-128]);
  range('brush')('polecat','wolf_young',2,'scent',[-14.248,-.387,1.437,101],[-10.043,-5.414,2.28],[-9.226,-7.12,1.521],[-14.134,-9.41,3.783]);
  range('climb')('aftermath','stag',2,'graze',[-11.241,9.814,5.218,78],[-6.712,11.347,7.42],[-12.132,14.866,.6],[-15.225,10.392,4.761]);
  pantry('cellarman','bandit',2,'watch',[4.501,5.414,6.364,92],[3.647,3.628,2.334,153],[1.49,.62,3.771,28],[2.534,1.06,2.169,-106]);

  // The six saved boars share an orchard. Two pairs keep to separate
  // windrows. A sow checks the basket and one crosses the old grazing line.
  const row=range('scrap');
  row('-5087,-2699/0',null,0,'root',[-11.341,10.48,5.74,104],[-9.491,12.473,3.713],[-7.647,10.029,4.932],[-11.846,10.991,.497]);
  row('-5087,-2699/1',null,0,'root',[-19.79,4.439,2.24,57],[-16.873,5.68,6.53],[-16.29,1.437,4.036],[-20.856,2.478,1.786]);
  row('-5087,-2699/2',null,0,'root',[-15.492,-5.408,4.57,126],[-14.376,-7.326,1.284],[-15.573,-9.6,6.414],[-17.466,-5.526,1.477]);
  row('-5087,-2699/3',null,0,'root',[-15.431,12.445,1.769,-41],[-17.97,9.33,4.981],[-14.615,8.07,5.16],[-13.108,11.44,2.41]);
  row('-5087,-2699/4',null,0,'root',[-7.496,.358,2.45,-26],[-4.727,2.516,.817],[.32,.48,4.189],[-.377,-3.024,2.561],[-8.248,-3.266,2.39]);
  row('-5087,-2699/5',null,0,'root',[-6.84,-7.487,5.887,167],[-6.47,-5.257,.967],[-8.191,-7.037,4.684],[-7.216,-9.965,5.733]);

  // Along the ridge the young wolves follow the rails, never spilling
  // into the folds. Deer are drawn to shelter on the downhill side.
  // From the sundial on, leave the central trail clear for Tom.
  const westHill=range('cliff'),tuft=range('saddle'),shallows=range('wash'),hour=range('sundial');
  westHill('crest','stag',3,'graze',[6.216,15.872,5.191,-27],[8.014,19.614,.614],[11.643,21.616,3.546],[9.752,17.796,4.619]);
  westHill('thatch','stag',2,'graze',[14.271,18.547,6.178,37],[17.174,16.267,1.321],[18.827,20.11,4.291],[13.351,21.242,5.362]);
  westHill('sunward','wolf_young',2,'scent',[29.168,-13.513,2.18,-71],[26.111,-7.738,4.079],[28.046,-9.173,.532],[31.68,-17.269,1.724]);
  tuft('old-tuft','wolf_young',2,'scent',[-10.731,4.204,1.716,-41],[-10.342,9.712,3.28],[-6.521,8.429,.811],[-9.616,6.782,1.336]);
  tuft('stone-tail','wolf',3,'scent',[-13.328,7.349,.966,113],[-14.421,4.276,3.091],[-16.731,6.16,2.713],[-12.612,9.732,.721]);
  tuft('stone-deer','stag',2,'graze',[8.987,-22.348,4.614,136],[9.547,-26.134,3.721],[16.271,-25.812,.914],[13.347,-23.279,5.674]);
  shallows('silver-hart','stag',3,'graze',[7.247,1.647,5.477,-33],[3.327,.734,2.47],[4.358,4.231,5.941],[9.321,5.938,2.44]);
  shallows('playmate','stag',2,'graze',[3.286,-16.46,6.213,107],[7.112,-14.937,2.949],[9.381,-16.874,.743],[5.917,-20.636,1.371]);
  shallows('bark-wolf','wolf_young',2,'scent',[-12.44,-8.262,1.413,61],[-7.176,-6.37,2.691],[-6.615,-10.835,1.742],[-13.342,-11.27,.241]);
  hour('chaffinch','boar',2,'root',[-12.713,-3.835,2.719,-32],[-12.761,1.017,4.982],[-15.426,-1.511,.744],[-13.746,-3.621,4.473]);
  hour('forager','boar',2,'root',[-14.349,5.341,3.916,-29],[-16.135,8.976,1.386],[-9.857,7.316,4.271],[-10.64,4.873,.776]);
  hour('violet','stag',3,'graze',[16.038,-17.139,5.235,81],[20.266,-18.663,2.437],[18.356,-13.761,4.741],[24.368,-14.963,2.131]);
  hour('bellwether','stag',2,'graze',[6.912,-29.614,4.013,22],[10.563,-31.491,3.379],[7.391,-35.416,6.84],[4.682,-32.547,1.912]);
  range('crossroads')('verger','stag',2,'graze',[-11.136,1.419,4.612,154],[-13.421,2.862,2.48],[-12.432,9.771,6.362],[-10.378,5.43,1.091]);

  // One family feeding along the final fence. An older animal is
  // turning up the nearest cut row, well away from the little ones.
  const finalRow=range('lastRow'),felling=range('coppice');
  finalRow('leavings','boar',2,'root',[-3.091,3.57,5.48,176],[-2.028,5.719,1.314],[-4.979,7.342,3.241],[-3.348,6.143,.79]);
  finalRow('groundfruit','boar',2,'root',[-6.642,4.846,4.422,101],[-8.567,6.547,1.296],[-7.343,8.376,4.139],[-5.787,6.189,.433]);
  finalRow('sow','boar',3,'root',[7.685,4.116,2.171,-89],[9.729,1.123,4.948],[13.783,-.936,1.163],[11.715,4.011,6.121]);
  // The head of the slope is watched from behind the felled logs.
  // Slip through on the high side or wait for the gatherer to go back.
  felling('cutpurse','goblin',3,'watch',[9.998,3.141,1.163,-44],[7.491,.331,3.626],[6.68,-3.332,.512],[9.947,-3.611,5.316,133],[9.732,.086,.538]);
  felling('cap','goblin',3,'watch',[5.729,-6.514,3.881,-17],[1.637,-7.663,2.716],[2.718,-10.217,1.703],[7.641,-10.073,.942]);
  felling('tallgrass','stag',3,'graze',[-13.673,2.728,5.219,20],[-11.077,1.354,3.092],[-11.865,-1.741,4.874],[-16.451,-.716,1.876]);
  // A refuge between two working slopes. A pair range past the stumps
  // but there are no automatic fights while inspecting the fire bed.
  const smoulder=range('haul');
  smoulder('thicket','stag',3,'graze',[-10.419,.714,5.31,110],[-7.878,-1.762,3.147],[-6.129,-4.657,.863],[-10.869,-6.303,4.454]);
  smoulder('clearing','stag',2,'graze',[-12.853,-7.776,2.999,-77],[-11.114,-10.695,5.651],[-6.313,-10.654,3.917],[-8.115,-8.282,2.189]);
  smoulder('sourwood','boar',3,'root',[15.417,2.434,4.276,-47],[16.111,-.911,6.127],[19.039,1.728,3.061],[18.343,5.747,.742]);
  smoulder('clinker','boar',3,'root',[13.593,.121,6.711,85],[14.322,-2.066,4.637],[18.693,-2.941,3.437],[17.545,.714,1.286]);
  // Kobolds take turns between the lifting gear and the two workings.
  // Only one crosses the road. The lookout keeps a much longer vigil.
  const ore=range('cutbank');
  ore('slinger','kobold',4,'watch',[3.615,4.718,3.216,11],[1.912,7.753,.972],[1.785,10.81,3.124,-133],[3.233,9.703,5.68,71],[2.08,6.711,.662]);
  ore('weigher','kobold',4,'watch',[-2.89,.114,5.674,-63],[-1.28,1.319,1.687,-6],[2.94,1.418,.388],[5.387,2.603,4.938,17],[2.218,.733,.261],[-1.452,-.473,1.412]);
  ore('spoiler','kobold',5,'watch',[10.673,-1.317,6.687,94],[7.238,-4.184,2.823],[6.223,-7.693,.951],[9.167,-9.821,4.639,46],[9.732,-4.658,.567]);
  ore('shaft','kobold',5,'watch',[-16.863,-10.485,2.327,-147],[-14.471,-11.814,4.789,33],[-12.028,-10.916,6.688,83],[-14.251,-10.642,1.717]);
  range('dryturn')('seagrass','stag',3,'graze',[3.891,10.074,5.683,-27],[1.842,5.823,1.31],[1.538,8.414,3.837],[2.517,14.618,.46],[2.638,16.284,5.518]);

  // Along the edge of the forest the herd grazes from the bright side
  // to the shade. On the other side of the fence is the last of the fruit.
  const birch=range('shade'),lug=range('gap'),salt=range('table');
  birch('windfalls','boar',3,'root',[-9.387,11.316,5.784,177],[-13.286,12.41,.917],[-15.46,15.322,4.274],[-12.617,14.243,2.116]);
  birch('seedling','boar',3,'root',[-6.825,13.171,3.717,140],[-7.763,15.492,4.18],[-9.884,13.953,3.419],[-10.396,10.571,5.397]);
  birch('doe','stag',3,'graze',[3.093,-6.926,2.683,75],[4.62,-3.481,3.27],[11.742,-5.65,7.166],[7.344,-8.714,3.198]);
  birch('yearling','stag',3,'graze',[9.418,-10.841,4.13,38],[10.187,-6.919,2.061],[14.726,-5.843,5.346],[16.124,-10.175,3.716],[11.611,-13.513,2.122]);
  birch('split-antler','stag',4,'graze',[-1.758,-7.31,5.572,-31],[-4.407,-5.311,2.748],[-5.735,-7.822,4.031],[-2.837,-9.288,.88]);
  // One guards the load, one watches the gap, the last follows the
  // scattered boards back from the oak. They can be drawn out singly.
  lug('jack','bandit',3,'watch',[4.14,2.141,4.178,27],[2.233,2.791,1.418],[3.951,7.623,5.737,37],[5.776,5.016,.674],[5.888,1.416,3.769]);
  lug('lugger','bandit',4,'watch',[11.843,1.247,1.461,129],[15.787,-.381,1.686],[17.819,-2.433,4.867,102],[14.419,-1.233,1.221],[8.156,-.289,4.123,-108]);
  lug('tally','bandit_thug',4,'watch',[19.376,-9.068,6.021,125],[16.447,-7.686,2.483],[14.184,-5.812,1.434],[15.946,-5.02,6.152,71],[17.642,-7.651,1.223]);
  lug('slip','wolf_young',3,'scent',[-5.217,-11.795,2.73,126],[-5.273,-8.623,1.217],[-.282,-6.544,4.21],[-2.294,-10.084,.613]);
  // Let the player take a breath at the capstone. The animals at the
  // salt lick head deeper into the trees as the player comes to read it.
  salt('scrape','stag',4,'graze',[-10.671,-4.778,6.452,132],[-13.426,-3.767,1.423],[-17.171,-2.761,5.641],[-14.884,-6.654,2.718]);
  salt('salt','stag',4,'graze',[-7.112,-6.792,4.317,6],[-4.277,-4.472,4.315],[-8.026,-11.379,2.741],[-10.958,-8.077,5.735]);
  salt('hart','stag',4,'graze',[2.971,11.377,3.497,80],[2.774,16.734,1.357],[5.747,18.691,5.651],[7.692,13.946,.83],[3.578,13.576,4.014]);
  salt('silverback','boar',4,'root',[7.254,-3.931,4.983,-41],[4.211,-5.291,3.494],[8.189,-5.974,.739],[11.734,-4.376,4.057],[10.14,-1.668,1.153]);
  const flank=range('needles');
  flank('grey-flank','wolf',4,'scent',[-11.217,11.795,1.213,-137],[-7.297,8.231,2.657],[-9.421,6.717,.817],[-14.856,8.247,3.68]);
  flank('split-ear','wolf_young',3,'scent',[-4.411,7.017,.785,146],[-2.544,4.574,4.126],[.427,10.341,.686],[-2.116,8.073,3.622]);
  flank('tail','wolf_young',4,'scent',[-8.382,-11.718,2.165,36],[-11.674,-8.47,1.664],[-12.263,-13.87,.961],[-7.679,-16.644,3.138]);

  // The wolves investigate two separate disturbances. The yearlings
  // cross the empty track between visits. An adult scents the dropped kit
  // and a second smells the wind on the opposite side of the road.
  const trace=range('break'),ravine=range('turnout');
  trace('copper','wolf_young',3,'scent',[-4.838,-.929,2.983,-57],[-7.981,-2.863,.928],[-12.009,-4.631,4.489],[-10.46,-1.718,1.716]);
  trace('shadow','wolf',4,'scent',[-9.616,-8.367,1.114,4],[-5.427,-5.741,2.314],[-4.267,-1.616,3.126],[-5.175,-6.73,.781],[-12.672,-9.821,2.971]);
  trace('brush-tail','wolf_young',4,'scent',[6.027,-7.978,4.836,142],[1.624,-5.442,.918],[-2.441,-2.317,1.677],[.168,-4.044,.431],[5.072,-8.411,1.513]);
  trace('halo','wolf',4,'scent',[10.64,-3.94,1.975,-127],[12.839,-.836,4.13],[8.627,3.482,1.87],[6.077,-2.741,.847],[8.711,-6.389,3.744]);
  trace('leaderless','stag',3,'graze',[6.475,15.78,4.927,61],[4.036,12.137,2.126],[1.599,15.549,4.371],[.841,19.273,2.861]);
  trace('tracker','wolf_young',4,'scent',[-14.192,-21.736,3.478,-93],[-11.136,-24.874,2.869],[-8.093,-22.036,2.931],[-13.476,-20.408,.42]);
  // One sentry comes back under the arch alone. The wolf at the vein
  // faces away from the player on the approach to the bend.
  range('wind')('arch-wolf','wolf',4,'scent',[.238,-11.771,3.875,5],[-.311,-4.148,1.691],[.571,2.37,4.26],[.566,-3.458,.564],[.724,-8.54,1.028]);
  ravine('shepherd','wolf',4,'scent',[-7.744,1.713,2.433,169],[-12.847,3.281,3.763],[-12.511,-1.474,.97],[-8.929,-4.12,2.783],[-6.383,-2.814,4.214]);
  ravine('rust','wolf_young',4,'scent',[2.134,2.671,2.696,-174],[1.573,-3.73,2.112],[3.196,-6.173,3.421],[1.812,-2.524,1.481]);

  // Coal moves on the upper road. The loader works the tub while one
  // lookout checks the fork. The other sometimes walks behind the bank.
  const rock=range('split'),drovers=range('dam'),well=range('wick');
  rock('pick','kobold',4,'watch',[-5.729,-2.841,4.117,-83],[-3.242,-.667,1.235],[-1.972,3.713,3.913,17],[-2.176,-.197,.649]);
  rock('hauler','kobold',4,'watch',[6.817,1.983,4.768,-24],[3.893,.472,3.186],[2.614,3.788,1.127],[3.427,6.317,5.644,116],[2.841,2.184,.834]);
  rock('turner','kobold',5,'watch',[10.514,-1.082,1.037,77],[6.563,-3.344,4.226,-114],[6.388,-7.215,.901],[10.61,-9.376,3.821,176],[10.782,-5.684,1.313]);
  rock('rusthorn','stag',3,'graze',[5.492,-21.278,5.268,-37],[1.711,-22.09,2.693],[4.453,-25.064,4.267],[9.761,-24.83,6.012]);
  // One young wolf follows a scent through the break in the wall.
  // An older animal makes a much wider circuit on the uphill side.
  drovers('pale-heel','wolf_young',3,'scent',[4.566,-4.641,3.668,-113],[1.642,-6.028,1.457],[-3.937,-6.409,2.638],[-2.633,-4.426,.721],[4.121,-3.419,4.227]);
  drovers('she-wolf','wolf',4,'scent',[-10.182,-2.48,2.015,-151],[-8.23,-4.641,4.464],[-5.613,-7.793,1.374],[-6.727,-11.876,3.277],[-11.814,-11.681,2.37],[-11.299,-6.282,.793]);
  drovers('fallen-fruit','boar',3,'root',[11.556,3.409,5.169,117],[8.778,2.819,1.841],[9.051,5.142,4.681],[12.417,7.36,3.446]);
  drovers('runt','boar',3,'root',[15.728,3.813,6.553,-139],[11.274,5.226,2.242],[12.383,7.418,6.149],[16.479,6.153,3.168]);
  drovers('grey-brow','stag',4,'graze',[1.031,-23.178,6.629,-71],[3.621,-26.173,2.312],[6.642,-21.316,4.31],[3.018,-18.244,1.758]);
  // The grazing pass ends here, with a pair of thieves sizing up the
  // barrow below. The well itself stays safe to use on the return trip.
  well('counter','bandit',4,'watch',[-6.811,-13.02,4.174,132],[-3.712,-16.179,.783],[-1.511,-13.749,3.346,32],[-3.466,-10.841,2.511]);
  well('ratline','bandit',4,'watch',[6.939,-22.123,3.668,-87],[11.321,-20.127,3.279,73],[14.12,-23.971,1.277],[10.069,-26.328,4.629,-121],[7.156,-25.731,.526]);

  // The toll has an outward-facing lookout and a runner going between
  // both halves of the camp. The men under the canvas are occupied.
  const toll=range('loading'),pippin=range('fell');
  toll('pike','bandit_thug',5,'watch',[-3.518,8.231,5.172,18],[-3.521,11.347,2.688],[-1.614,12.689,1.411,-62],[-1.768,8.516,.513]);
  toll('collector','bandit',4,'watch',[5.763,.137,4.428,17],[2.49,.846,.728],[-2.441,1.631,1.638],[-3.927,.091,5.373,-89],[-1.164,.634,.619],[3.677,1.718,1.856]);
  toll('coney','bandit',4,'watch',[-4.917,-2.496,5.947,-121],[-4.566,1.371,3.126],[-5.691,2.726,3.624,-18],[-4.133,1.159,.544]);
  toll('cutter','bandit_thug',5,'watch',[6.162,-6.633,5.087,44],[2.798,-9.641,3.64,-106],[3.066,-12.266,2.316],[5.361,-10.178,4.246]);
  toll('shade-sow','boar',4,'root',[19.492,-8.746,2.05,16],[18.612,-11.514,4.854],[22.857,-12.031,5.37],[21.376,-7.597,3.873]);
  // The windfalls ripen slowly at this altitude. The orchard pigs
  // shelter beside the press and feed under the reddest tree.
  pippin('dapple','stag',3,'graze',[1.642,21.916,6.174,51],[1.87,17.673,5.678],[3.184,16.532,.712],[2.617,23.477,1.028]);
  pippin('rosy','boar',3,'root',[-8.212,6.476,3.677,-21],[-11.173,6.86,5.613],[-9.61,4.71,2.764],[-7.737,4.844,4.17]);
  pippin('grubber','boar',4,'root',[-14.43,5.062,4.165,-67],[-13.612,7.748,1.767],[-14.894,9.638,3.717],[-16.729,9.079,.631],[-15.139,7.844,2.148]);
  pippin('squeal','boar',3,'root',[-12.007,-6.244,7.728,-144],[-15.613,-7.134,4.117],[-14.32,-10.358,4.843],[-12.431,-9.528,.614]);
  pippin('padfoot','wolf_young',4,'scent',[-19.312,-25.976,1.731,101],[-17.287,-24.12,1.289],[-15.612,-23.217,.515],[-15.552,-20.264,1.922],[-17.868,-18.68,.78],[-19.813,-20.727,.911]);
  pippin('miser','goblin',5,'watch',[-28.419,-31.162,3.852,81],[-25.237,-30.674,4.184,-43],[-24.237,-27.169,1.381],[-26.781,-26.581,4.878]);
  pippin('old-bough','stag',4,'graze',[8.612,-9.617,5.132,-23],[5.432,-8.163,3.463],[7.636,-13.883,2.34],[12.784,-11.528,5.716]);
  pippin('meadow','stag',4,'graze',[13.648,-7.618,4.245,66],[16.253,-4.747,4.338],[19.89,-7.644,2.273],[16.187,-10.367,6.178]);

  // Three scavenge the ironwork, one guards the pile on the opposite
  // bank. Their pauses seldom line up. The track is safe when all four
  // are turned away. The next disturbance is further down the hill.
  const shunt=range('springend');
  shunt('joint','stag',3,'graze',[-13.733,35.836,2.52,57],[-10.543,32.296,6.212],[-9.541,38.489,6.184],[-14.525,43.776,2.636]);
  shunt('hopper','boar',4,'root',[-17.421,27.201,7.143,148],[-20.641,32.387,1.18],[-18.117,34.121,4.657],[-16.342,30.278,5.613]);
  shunt('grit','kobold',4,'watch',[6.482,10.451,5.281,94],[3.734,12.284,1.287,52],[4.654,15.777,2.514,-87],[6.818,13.417,3.717]);
  shunt('flint','kobold',4,'watch',[-6.154,-1.621,5.717,-89],[-6.517,1.126,1.722],[-4.341,3.326,3.162,21],[-2.63,-1.171,.966]);
  shunt('metal','kobold',5,'watch',[-5.723,-7.453,2.313,61],[-2.551,-8.843,4.513,126],[-5.991,-11.196,.481],[-8.248,-10.281,3.457,-56]);
  shunt('chain','kobold',4,'watch',[-9.831,-13.741,5.092,108],[-11.481,-15.571,5.451],[-10.479,-18.477,1.231,-27],[-9.916,-15.389,1.984]);
  shunt('trench','stag',4,'graze',[1.313,-29.487,1.417,-41],[4.342,-31.44,6.481],[1.565,-33.538,4.717],[.161,-35.046,6.544]);
  shunt('speckled','stag',4,'graze',[4.983,-25.442,2.441],[1.626,-23.531,3.166],[-.512,-26.223,2.469],[1.787,-29.441,1.48]);
  shunt('hunger','wolf_young',4,'scent',[-19.121,-50.617,5.163,-113],[-14.773,-51.279,2.383],[-14.682,-48.671,.37],[-20.137,-46.184,.68]);
  shunt('greypaw','wolf',5,'scent',[-10.177,-55.261,2.686,36],[-11.632,-51.478,1.164],[-7.113,-47.34,.544],[-6.879,-50.38,.482],[-9.917,-53.546,2.427]);
  shunt('spoor','wolf_young',4,'scent',[-16.636,-60.611,2.184,49],[-12.483,-59.38,1.469],[-12.129,-63.489,.481],[-17.174,-66.185,.988]);

  // Wagon to scouts. A shy pair in the downhill orchard and a boar in
  // the bank above the fruit. The scrap thief goes back and forth to the
  // cart. The watch itself belongs to the three quest scouts.
  const appleFence=range('verge'),outcrop=range('copseView'),watergate=range('wicket'),stile=range('timber');
  appleFence('hedge-boar','boar',1,'root',[8.909,1.949,5.873,114],[9.712,4.612,3.349],[12.464,6.261,4.067],[13.615,3.161,1.438],[11.051,4.059,2.214]);
  appleFence('pip','stag',1,'graze',[-11.47,-2.51,3.984,144],[-14.376,-5.195,2.693],[-17.094,-4.762,2.658],[-13.581,-3.304,6.712]);
  appleFence('monthling','stag',1,'graze',[-8.542,-1.147,2.183,125],[-12.195,-1.977,4.482],[-15.839,-4.655,6.169],[-12.013,-2.572,1.149]);
  outcrop('swindler','kobold',2,'watch',[10.149,-6.518,7.873,115],[9.236,-8.431,1.75],[8.603,-9.438,4.829,133],[7.879,-7.912,.729],[10.569,-5.255,3.162]);
  outcrop('hill-hog','boar',1,'root',[3.531,7.284,5.411,96],[1.627,8.371,2.576],[2.043,11.027,3.712],[1.468,9.182,.987]);
  outcrop('dry-russet','boar',1,'root',[3.872,16.911,3.348,49],[5.997,18.127,2.889],[8.748,17.625,4.371],[6.218,15.488,.563]);
  watergate('pool-fawn','stag',1,'graze',[3.607,-12.219,4.768,-123],[6.311,-12.167,4.823],[8.513,-10.387,1.614],[5.016,-11.411,6.593]);
  watergate('pool-stag','stag',1,'graze',[5.287,-14.169,1.986,-164],[1.497,-16.761,5.633],[2.147,-13.878,.983],[6.872,-15.473,3.544],[10.534,-14.233,4.433]);
  watergate('boletus','boar',1,'root',[.346,-20.306,3.834,104],[1.531,-21.278,1.526],[.833,-23.621,4.681],[-.631,-22.671,1.457]);
  // One route crosses the quiet meadow. A team looking for a fight can
  // follow the discarded shield to the two wolves behind the trees.
  stile('fallow','stag',1,'graze',[-2.84,5.953,3.772,86],[2.248,7.315,.679],[4.697,9.96,5.137],[3.691,6.378,4.028],[-1.204,7.163,3.101]);
  // Leave room even on a detour for scent. Otherwise a wolf can chase a
  // new arrival all the way to the scout who guards the gate.
  stile('stray-wolf','wolf_young',2,'scent',[19.671,14.864,4.37,-99],[18.083,12.472,2.593],[17.973,9.377,.618],[20.263,10.368,3.417],[21.931,13.119,2.93]);
  stile('rag-ear','wolf',2,'scent',[23.65,9.937,6.283,-36],[24.884,5.214,2.913],[23.498,1.438,.721],[22.37,5.773,3.712]);

  // Along the broken hedge above the sunken way. A return to the
  // stubble, then a different stride back to the windfalls.
  old('wild/-5011,-3489/0','root',[-5011,-3489,4.379,2],[-5014.63,-3487.284,5.219],
    [-5012.171,-3484.184,2.411,-119],[-5009.032,-3486.116,.361]);
  // Below the gate, spilt grain leads past the oak to a narrow
  // shelf between the split rail and the steep part of the bank.
  const flour=range('wheel'),stone=range('harrow');
  flour('bushel','boar',1,'root',[10.984,-25.318,5.49,-87],[9.634,-27.031,3.126],
    [12.377,-28.921,.632],[13.548,-26.255,2.117],[13.331,-24.521,3.741,165]);
  flour('husks','boar',1,'root',[11.328,-30.843,3.773,-76],[10.382,-32.273,6.718],
    [13.934,-31.913,.971],[13.773,-29.653,2.612],[11.02,-29.302,.573]);
  stone('strawberry','stag',1,'graze',[-5.117,-28.663,5.77,-1],[-3.444,-25.083,1.121],
    [-6.364,-21.83,6.823],[-8.838,-24.619,.592],[-5.902,-27.329,3.947]);
  stone('scree-fox','wolf_young',2,'scent',[19.795,8.551,3.27,-147],[18.442,4.217,1.824,-92],
    [21.937,2.527,.697],[24.448,6.827,4.416],[20.814,10.778,2.483]);
  const commons=range('garth');
  commons('burdock','stag',1,'graze',[-3.064,-18.485,2.849,59],[-4.783,-12.73,3.397],
    [-8.313,-10.841,4.119],[-10.414,-14.842,.617],[-4.414,-15.119,5.83]);
  commons('sedge','stag',1,'graze',[-11.873,-12.722,5.359,9],[-6.286,-9.934,1.407],
    [-4.723,-14.124,4.94],[-8.862,-14.711,2.113],[-14.76,-12.118,1.29]);
  // Once beyond the birches and the driven flock, a single lookout
  // keeps an eye on the far way around the orchard.
  commons('pear-thief','bandit',2,'watch',[19.129,-28.486,4.797,-60],[15.708,-25.373,.836],
    [15.811,-21.447,3.373,-123],[19.607,-18.686,.754],[22.892,-22.611,.528],[22.716,-28.517,2.451]);
  // Other walks
  // Between the two oaks on the far side of the burial hill. Keep this
  // high-level sentry clear of the deer run from the mill to the grain.
  old('wild/-5378,-3645/0','watch',[-5293.112,-3433.271,1.876,-42],
    [-5290.156,-3433.49,4.818,177],[-5289.71,-3429.18,1.361],[-5293.75,-3430.72,2.571]);
  // Older saves own these particular souls by key. Shift only the home
  // point and patrol, keeping their original species, gear and level roll.
  old('-5350,-3330/2','root',[-5341.61,-3316.83,2.117],[-5337.13,-3318.41,4.824],[-5342.06,-3314.6,1.441]);
  old('-5350,-3330/3','scent',[-5377.63,-3334.88,1.873],[-5376.37,-3330.66,.35],[-5374.285,-3324.52,4.721]);
  old('trail/-4748,-3475/0','root',[-4754.87,-3428.65,5.229],[-4757.7,-3433.21,1.681],[-4759.17,-3429.17,4.628]);
  old('wild/-5615,-3545/0','watch',[-5610.245,-3544.474,3.396],[-5609,-3542.62,1.26],[-5613.414,-3536.71,4.817]);
  old('wild/-5515,-2511/0','watch',[-5517.064,-2508.862,2.51],[-5519.718,-2516.25,4.672],[-5520.62,-2510.4,.613]);
  old('wild/-4764,-3085/0','watch',[-4767.118,-3087.62,2.168],[-4761.581,-3093.82,4.831],[-4764.812,-3094.89,1.485]);
  return {residents,original,story};
})();
