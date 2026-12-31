// Refresh the self-contained campaign after a planner or Blender change.
// Keep edits outside a named section. The rest of index.html belongs to the game.
const fs=require('node:fs'),path=require('node:path');
const {readWorld,readPlan,makeSurvey}=require('./survey.cjs');
const file=relative=>path.join(__dirname,relative),read=name=>fs.readFileSync(file(name),'utf8');
const json=obj=>JSON.stringify(obj,(k,v)=>typeof v==='number'?Math.round(v*1e5)/1e5:v).replace(/</g,'\\u003c');
function bake(page,plan,world,herds=false){
  const legacy=page.slice(page.indexOf('var mt=(s,e,t,i,n,a,r={}'),page.indexOf('/* ALDMERE:survey */'));
  const original=Function(legacy+';return buildAldmere()')();
  const pack=readWorld(world),survey=makeSurvey(original,pack);
  const campaign={...survey};delete campaign.chart;
  const js=name=>read(name+'.js').replace(/^if\(typeof module!==.*$/gm,'').trim();
  const land=js("../land");
  const math=land.split("function makeLand(")[0].split("const clamp=")[1];
  const brook=land.slice(land.indexOf('function hollowbrook()'));
  const shared=['terrain','path','roadside','pathsheet','hollowbank','waterway','lanes','uplands','byways','valley','greenhollow','field-layout','field-sites','meadow','foliage','arbor','sapwood','grove','pasture-paint','paint','stream','scenery','underground'].map(n=>js('../west/'+n));
  // Match the western mesh pack. An ordinary planner rebuild reuses the
  // published bodies even while the artist is working on a newer skin.
  const stored=page.match(/^const pastureModels=(\{[^\n]+\});$/m);
  const animals=!herds&&stored?stored[1]:json(require('./herds.cjs')());
  const parts={
    horizon:js('horizon'),
    survey:'const Qe=(()=>{\n  const legacy=buildAldmere();\n  return {...legacy,legacy,...'+json(campaign)+',chart:'+json(survey.chart)+'};\n})();',
    terrain:js('ground').replace('  // Local watershed',()=>brook)+'\nif(Qe.chart)Oo=chartTerrain(Oo,createTerrain(Qe.legacy,a0),Qe,{Va,Xn,qe,at,wt});',
    visuals:'const liveLandscape=(()=>{\n'+['const clamp='+math,js('art'),...shared,js('cartography'),js('lookout'),js('landscape')].join('\n\n')+'\n})();',
    narrative:['const westernStory='+json(readPlan(plan))+';',
      'const pastureModels='+animals+';',
      'const hunterModel='+json(require('./spider.cjs')())+';',
      ...['hunter','herds','faces','ranges','ecology','objectives','encounters','caves','guide','story'].map(js)].join('\n\n'),
    save:js('save'),
    css:read('interface.css').trim()
  };
  for(const [name,value] of Object.entries(parts)){
    const start='/* ALDMERE:'+name+' */',end='/* END ALDMERE:'+name+' */';
    const a=page.indexOf(start),b=page.indexOf(end);
    if(a===-1||b<=a||page.lastIndexOf(start)!==a||page.lastIndexOf(end)!==b)throw Error('Missing or duplicate section '+name);
    page=page.slice(0,a+start.length)+'\n'+value+'\n'+page.slice(b);
  }
  const key='<script id="western-scenes" type="application/octet-stream">';
  const a=page.indexOf(key)+key.length,b=page.indexOf('</script>',a);
  if(a<key.length||b<a)throw Error('Missing scene payload');
  return page.slice(0,a)+pack.payload+page.slice(b);
}
if(require.main===module){
  const f=file('../../../index.html');
  const page=fs.readFileSync(f,'utf8');
  const next=bake(page,read('../../../poi-constructor.html'),read('../../../world.html'),process.argv.includes('--herds'));
  if(process.argv.includes('--check')){
    if(next!==page)throw Error('Refresh the campaign with node tools/aldmere/live/build.cjs');
    console.log('Campaign matches the world and planner.');
  }else{
    if(next!==page)require('../write-page.cjs')(f,next);
    console.log('Rebuilt the campaign. Run node tools/trail-sites.cjs and node tools/balance.cjs after changing terrain.');
  }
}
module.exports=bake;
