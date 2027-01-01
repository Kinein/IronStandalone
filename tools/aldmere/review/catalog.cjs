'use strict';
// All coordinates below describe apertures on original artwork. The pixels are never repainted.
// A subject and its full sheet are two views. Marks remember the exact one the reviewer saw.
const field='tools/fieldwalks/concepts/';
const brook='local-specs/greenhollow-brook/concepts/';
const west='tools/aldmere/concepts/West.png';
const island='tools/aldmere/concepts/Island.png';
const canopy='local-specs/greenhollow-canopy/canopy-direction.png';
const dates={wing:'16 Dec 2026',game:'17 Dec 2026',model:'23 Dec 2026',horizon:'23 Dec 2026',atlas:'23–24 Dec 2026',island:'26 Dec 2026',land:'24 Dec 2026',
  west:'26 Dec 2026',brook:'29–30 Dec 2026',oak:'31 Dec 2026'};
const source=(name,path,kind,crop)=>({name,path,kind,date:dates[kind],...(crop?{crop}:{})});
const art=(key,title,area)=>source(title,field+key+'.jpg','land',area);
const origin=source('Canopy mock-up',canopy,'oak');
const oaks=art('valley-oaks','Valley oaks',[0,0,1,632/1024]);
const sheets={
  'hollowbrook':[1402,699,703], 'bramble-watch':[1024,509,514],
  'the-missing-cart':[1402,701,706], 'the-grain-road':[1402,699,702],
  'the-village-lane':[1402,695,705], 'pear-and-pine':[974,481,488],
  'highmill-and-spring':[1402,699,703], 'the-missing-hour':[1402,762,766],
  'the-black-kiln':[1381,689,693]
};
function panel(key,name,lower=false){
  const [h,end,start]=sheets[key];
  return source(name,brook+key+'.png','brook',lower?[0,start/h,1,1-start/h]:[0,0,1,end/h]);
}
function route(name,x,y){
  return source(name,west,'west',[x*.5+.005,y*.5+.005,.49,.49]);
}
const lane=panel('hollowbrook','Wagon lane'), pens=panel('bramble-watch','Sheep valley',true);
const village=panel('the-village-lane','Village threshold',true);
const store=panel('the-missing-cart','Iron workings',true);
const green='Greenhollow', original='Travel bar', side='Landmarks';
const list=[];
function references(sources){
  const refs={};
  for(const img of sources){
    const k=img.key||img.path.split('/').pop().split('.')[0]+'-'+img.kind;
    refs[k]=img;
    if(img.crop&&!img.key)refs[k+'-full']=source('Full sheet · '+img.name,img.path,img.kind);
  }
  return refs;
}
function add(group,id,frame,title,detail,model,...sources){
  list.push({group,id,frame,title,detail,model,refs:references(sources)});
}
const trees='Greenhollow-Trees.blend', farm='Greenhollow.blend', bank='Hollowbrook.blend',
  arch='Bramble.blend', garth='Garth.blend', town='Western-Route.blend', walks='Field-Walks.blend';
const spot=(...a)=>add(green,...a);
spot('pens','descent','Hollowbrook Pens','The downhill view behind the canopy study. The farmhouse, wall and cart are the common landmarks.',trees,origin,oaks,pens);
spot('bridge','water','Washer’s Bridge','Look beyond the handrail towards Bramble Watch. The brook cuts across the orchard path.',bank,
  {...panel('hollowbrook','Orchard crossing',true),key:'hollowbrook-crossing'},lane);
spot('road','pass','The wagon lane','The top painting was based on this bend in the road to Brackenford.',farm,lane,oaks);
spot('camp','start','Wagon camp','The captain and provisioner were designed on a character sheet. The wagon is shown at its actual starting point.',town,source('Expedition crew',brook+'travellers.png','brook'),lane);
spot('meadow','mutton','Sheep valley','The hurdle, the red cloth and the open field are the landmarks in the lower painting.',bank,pens,origin);
spot('woodpile','shed','Alder landing','The blue shelter and the marked trunks belong to the little work yard beside the pond.',bank,panel('the-missing-cart','Woodcutter’s shelter'));
spot('ore','cut','Blue Cut','The overturned cart sits beside the vein here. The large hoist was built at Hollowbank.',bank,store);
spot('watch','fullwatch','Bramble Watch','The arch, tower and oak frame the approach to the scouts.',arch,panel('bramble-watch','Forest gate'));
spot('scouts','tent','Scout camp','This sheet defined the raiders. The game view shows the camp just past the arch.','redmasks.py',source('Redmask lineup',brook+'redmasks.png','brook'),panel('bramble-watch','Forest gate'));
spot('oven','sheaf','The Sheaf Oven','The roadside oven sits to the left of the lane. The lookout is farther down the road.',arch,panel('the-grain-road','Field bakery'));
spot('lime','curl','Under the old lime','Approach from the fields, where the branches hang over the dry stone wall.',garth,panel('the-village-lane','Village approach'));
spot('lane','downlane','Brackenford lane','The translator’s blue quill faces a striped stall. The mill bridge is a separate stop in the travel bar.',garth,village,route('Four houses',0,0));
spot('porch','ink','Translator’s porch','The sign, the timber frame and the blue roof identify the translator’s house.',garth,village,route('First village layout',0,0));
spot('hives','flower','The pear orchard','The path runs between the flowering pear and the beehives.',bank,panel('pear-and-pine','Orchard hives'));
spot('sail','rise','Red Sail','This is the windpump above the orchard. The larger mill at the wagon has a different job.',bank,panel('highmill-and-spring','Orchard windpump'));
spot('hour','ring','The missing hour','A broken stone circle on the hillside frames the turn in the path.',bank,panel('the-missing-hour','Sun wheel'));
spot('mine','wayIn','Hollowbank','The hoist at the dry entrance and the flooded lower passage developed from two different studies.',bank,store,route('Cave section',1,0));
spot('kiln','open','The Black Kiln','The smoke and the glow of the charcoal oven mark this turn into the woods.',bank,panel('the-black-kiln','Kiln clearing'));
spot('cleft','entrance','The Cleft','A fallen trunk spans the path into the wolf hollow.',bank,panel('pear-and-pine','Wolf hollow',true));
spot('stair','concept','Water Stair','Follow the road through the arch. The spillway and ladder share its right side.',bank,panel('the-black-kiln','Aqueduct',true));
spot('spring','cool','Spring Mouth','The timber flume and the path into the cave reach the water together.',bank,panel('highmill-and-spring','Wet entrance',true),route('Cave section',1,0));
spot('den','heartbeat','Wolf den','The clearing beyond the fallen tree. The character sheet shows the pack leader in isolation.','wolf.py',panel('the-missing-hour','Pack leader',true),panel('pear-and-pine','Wolf hollow',true));

const stops=[
 ['brackenford','morning-post','Brackenford','Mill bridge','The courier arrives between the waterwheel and the stalls. Wing Hill moved to Gullcrag.'],
 ['bellhaven','call-the-toss','Bellhaven','Market gate','The lanterns, the arch and the coin stall share one sightline at dusk.'],
 ['deepwood','deepwood','Deepwood','Root arch','The crossing sits on the quest route between the lodge and the ancient oak.'],
 ['understone','hold-the-crossing','Understone','Lava crossing','The arena is built. The painting imagines a fight at the crossing.'],
 ['bakers-row','first-bite','Bakers’ Row','Bakery','The arrival is inside the shop. The illustration includes the baker and a Wick Fox.'],
 ['mirefen','six-seconds','Mirefen','Boardwalk','The boardwalk is playable. The glowing echo belongs to the mock-up.'],
 ['goldenreach','goldenreach','Goldenreach','Horse country','The original painting imagines two riders on the road past the horse statues.'],
 ['saltwind','saltwind','Saltwind','Drowned road','The steps lead into shallow water. The ray belongs to the concept.'],
 ['giantsteps','giantsteps','Giantsteps','Cliff face','The travel button puts the player on a ledge. The mock-up shows a climb.'],
 ['snowline-camp','letters-from-home','Snowline Camp','Frostpeak','The fire and tents sit in Frostpeak, south of the prison start.']
];
stops.forEach(([slug,early,name,place,desc],i)=>{
  const code=('0'+(i+1)).slice(-2)+'-', frame=code+slug;
  const sources=[
    source('Gameplay mock-up','screenshots/aldmere-gameplay/'+frame+'.png','game'),
    source('The Winged Post','screenshots/aldmere/'+code+early+'.png','wing')
  ];
  if(i<3)sources.push(source('Model reference',field+frame+'.png','model'),source('Landscape study',field+frame+'-study.jpg','model'));
  if(i===0)sources.push(oaks);
  add(original,slug,frame,name,desc,i<3?walks:'Field travel',...sources);
  Object.assign(list.at(-1),{stop:i+1,place});
});
const vista=(...a)=>add(side,...a);
vista('silkwood','dyers','Silkwood dye yard','The first western sheet set the direction for the silver birches, fabric racks and dye vats.',town,route('Dye works',0,1));
// Retain the split between the original farm and the relocated summit.
vista('orchard-gate','orchard1','Orchard Gate','The post house at the far end of the mill lane sits above two approaches. The stairs take the shorter line.',walks,
  art('orchard-post','Orchard arch',[0,0,1,585/941]),art('harvest','Orchard steps',[0,0,1,586/941]));
vista('upper-farm','oakroad','The north road','The old oak study placed the wings above these farm walls. That skyline now belongs to Gullcrag.',walks,oaks,art('upper-farm','Dovecote',[0,0,1,541/1024]));
vista('dovecote','dove','The Dovecote','The round tower, the hanging sign and the roofs beyond the grain fields mark this fork.',walks,art('upper-farm','Dovecote',[0,0,1,541/1024]),oaks);
vista('wings','wings2','Wing Hill','The wings and their switchbacks now stand in Gullcrag, away from the farm and the mill.',walks,
  source('Wing Hill','tools/fieldwalks/concepts/01-brackenford-study.jpg','model',[0,0,1,357/941]),oaks);
vista('court','clock2','Signal Court','Beyond the market, the winch and the clock share a square with the covered arcade.',walks,art('signal-court','Clock tower',[0,0,1,541/941]));
vista('bakehouse','front','Bakehouse','The glowing shop windows face the market. Travel stop 05 takes you inside.',walks,art('bakehouse','Bakery exterior',[0,0,1,571/940]));
vista('water-gate','watergate3','Water Gate','The canal under the viaduct is seen here from the towpath beside the landing.',walks,art('underpass','Canal approach',[0,0,1,598/1024]));
vista('dial','orb2','West Dial','The globe and brass wind rose sit on the terrace at the end of the viaduct.',walks,art('west-spur','Terrace study',[0,0,1,543/941]));
vista('cedar','cedar2','Cedar Post','The raised writing desk is just upstream from the root arch in Deepwood.',walks,art('cedar-relay','Footbridge',[0,0,1,592/1024]),route('First forest study',1,1));
// Reuse the original artwork for skyline and texture questions. These choices are deliberately
// secondary to the gameplay images and are kept off the location strip.
const horizon=(name,i)=>source(name,field+'04-horizons.png','horizon',[0,[0,421,839][i]/1254,1,413/1254]);
const palette=(name,file)=>source(name,field+file,'atlas');
const leaves=palette('Foliage sheet','leafwork.png');
const ground=palette('Ground swatches','causeway.jpg');
const bark=palette('Bark and building materials','materials.png');
const sky=palette('Painted skies','clouds-study.jpg');
const details={
  pens:[leaves,bark],bridge:[leaves],road:[ground],wings:[horizon('Wing Hill skyline',0)],
  brackenford:[horizon('Original skyline',0),leaves,ground,bark,sky],
  bellhaven:[horizon('Dusk skyline',1),source('Capital study',island,'island',[.005,.505,.49,.49]),sky],
  deepwood:[horizon('Forest depth',2),leaves,bark],
  saltwind:[source('Shipwreck study',island,'island',[.005,.005,.49,.49])],
  cedar:[horizon('Distant trunks',2)],court:[horizon('City lights',1)]
};
module.exports={list,details,references};
