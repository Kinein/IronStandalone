'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {tmpdir}=require('node:os');
const {once}=require('node:events');
const Core=require('../tools/aldmere/review/core.js');
const {build,digest,frames}=require('../tools/aldmere/review/cameras.json');
const {list,details,references}=require('../tools/aldmere/review/catalog.cjs');
const {makeAlbum,root,verifyGame,dimensions}=require('../tools/aldmere/review/album.cjs');
const {open}=require('../tools/aldmere/review/server.cjs');

const album={build,digest,scenes:list.map(s=>({...s,shots:{hud:{path:'current.jpg',name:'HUD on'},
  clean:{path:'current-clear.jpg',name:'HUD off'}}}))};
const pin={id:1,scene:'bridge',image:'hollowbrook-crossing',tool:'pin',tone:'keep',points:[[.5,.5]],text:'Stone arch'};
const mark={id:2,scene:'bridge',image:'hud',tool:'oval',tone:'change',points:[[.1,.05],[.32,.68]],text:'Trunk'};
const packet=notes=>Core.packet(album,notes);

test('every view has a unique camera and all ten original gameplay concepts match their buttons',()=>{
  assert.equal(list.length,42);
  assert.equal(new Set(list.map(s=>s.id)).size,list.length);
  assert.deepEqual(list.map(s=>s.frame).sort(),Object.keys(frames).sort());
  assert.deepEqual(list.filter(s=>s.stop).map(s=>s.stop),[1,2,3,4,5,6,7,8,9,10]);
  const sources=new Set();
  for(const s of list){
    const frame=frames[s.frame];
    assert.equal(Object.keys(frame).length,1);
    if(s.stop){
      assert.equal(frame.stop,s.stop);
      const first=Object.values(s.refs)[0];
      assert.equal(first.path,'screenshots/aldmere-gameplay/'+s.frame+'.png');
      assert.ok(fs.existsSync(path.join(root,first.path)));
    }else if(frame.pose){
      assert.ok([4,5].includes(frame.pose.length)&&frame.pose.every(Number.isFinite));
    }else assert.ok(frame.spawn||frame.travel);
    for(const ref of Object.values({...s.refs,...references(details[s.id]||[])})){
      sources.add(ref.path);
      if(!ref.crop)continue;
      const [x,y,w,h]=ref.crop;
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=1&&y+h<=1,ref.name);
    }
  }
  assert.equal(sources.size,54);
});
test('the bridge uses the lower panel and the road above stays separate',()=>{
  const s=Core.sceneFor(album,'bridge');
  const [crossing,road,sheet]=Object.values(s.refs);
  assert.equal(crossing.path,road.path);
  assert.equal(crossing.path,sheet.path);
  assert.equal(sheet.crop,undefined);
  assert.ok(crossing.crop[1]>.5&&road.crop[1]===0);
  const xy=Core.pointsInSource(crossing,pin.points)[0];
  assert.deepEqual(xy,[.5,.750713]);
  assert.match(Core.describe(album,[pin,mark]),/50\.0%, 75\.1%/);
  const doc=packet([pin,mark]);
  assert.equal(doc.frames['bridge/hud'].source,'current.jpg');
  assert.equal(doc.frames['bridge/'+pin.image].source,crossing.path);
  assert.deepEqual(Core.parse(album,doc),[pin,mark]);
});
test('pins survive different panels, pixel densities, zoom and pan',()=>{
  for(const [w,h] of [[320,172],[700,412],[1280,610],[500,900]]){
    for(const zoom of [1,2.4,6]){
      const g=Core.rect(w,h,1122/699,zoom,.2,.78);
      for(const pt of [[0,0],[1,1],[.42,.07]]){
        const back=Core.unproject(g,...Core.position(g,...pt));
        assert.deepEqual(back.map(Core.round),pt);
      }
    }
  }
  assert.deepEqual(Core.translate(mark.points,2,-.9).map(p=>p.map(Core.round)),[[.78,0],[1,.63]]);
  assert.deepEqual(Core.anchor({...mark,points:[[.5,.3]]}),[.5,.3]);
});
test('imports reject unknown frames, invalid numbers, unsafe keys and incomplete drawings',()=>{
  const good=packet([pin]);
  for(const override of [{image:'__proto__'},{image:'constructor'},{scene:'unknown'},
    {tool:'oval'},{tool:'pen'},{points:[[2,.2]]},{points:[[null,.45]]},{id:-1},{tone:'bad'},
    {text:' '},{text:'x'.repeat(3001)}]){
    assert.throws(()=>Core.parse(album,{...good,notes:[{...pin,...override}]}));
  }
  assert.throws(()=>Core.parse(album,{...good,build:'older'}));
  assert.throws(()=>Core.parse(album,{...good,notes:[pin,pin]}));
  const escaped={...pin,text:'</textarea> & деревья'};
  assert.equal(Core.parse(album,packet([escaped]))[0].text,escaped.text);
  assert.throws(()=>dimensions(Buffer.from([255,216,0,255,217])));
});
test('two tabs keep independent new marks and reject contradictory edits',()=>{
  const another={...mark,id:1},old=[pin,mark],edit={...pin,text:'More light'};
  assert.deepEqual(Core.mergeNotes([], [another], [pin]),[pin,mark]);
  assert.deepEqual(Core.mergeNotes([], [pin], [pin]),[pin]);
  assert.deepEqual(Core.mergeNotes(old,[edit,mark],[pin]),[edit]);
  assert.deepEqual(Core.mergeNotes(old,[pin],old),[pin]);
  assert.equal(Core.mergeNotes(old,[edit,mark],[mark]),null);
  assert.equal(Core.mergeNotes(old,[edit,mark],[{...pin,text:'Keep shadows'},mark]),null);
  assert.deepEqual(old,[pin,mark]);
});
test('game entry uses the same pose for a capture and a walk',()=>{
  const family=Core.reviewFamily();
  family.hands[0].profile.name='Tester';
  assert.equal(Core.reviewFamily().hands[0].profile.name,'Laurel');
  const calls=[];
  const world={game:{
    player:{placeAt:(...a)=>calls.push(a)},camRig:{update:()=>calls.push('update')},
    expedition:{travel:id=>calls.push(id)}
  },document:{querySelectorAll:()=>[{click:()=>calls.push('travel 1')}]}};
  for(const key of ['start','descent','dyers','01-brackenford'])Core.enterView(world,frames[key]);
  assert.deepEqual(calls,[[-5525.9,-3485,.39],'update','dyers','travel 1']);
  assert.equal(world.game.camRig.distT,5.7);
});

// Local images, captures and edited notes stay out of the repository. The HTTP test always
// allocates a disposable notes folder, even on a machine with a finished review.
test('the private service preserves marks across restarts and refuses stale writes', {
  skip:process.env.ALDMERE_REVIEW_CHECK!=='1'
},async t=>{
  assert.ok(verifyGame());
  const {album:a,media}=makeAlbum();
  assert.ok(a.scenes.length>=10);
  const dir=fs.mkdtempSync(path.join(tmpdir(),'aldmere-art-review-'));
  let server;
  async function start(){
    server=open({data:dir});
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    return 'http://127.0.0.1:'+server.address().port;
  }
  const close=()=>new Promise(resolve=>server.close(resolve));
  t.after(async()=>{
    if(server?.listening)await close();
    fs.rmSync(dir,{recursive:true,force:true});
  });
  let url=await start();
  const headers={Origin:url,'X-Aldmere-Review':'1','Content-Type':'application/json'};
  const write=(data,h=headers)=>fetch(url+'/api/notes',{method:'PUT',headers:h,body:JSON.stringify(data)});
  assert.equal((await fetch(url+'/feedback.json')).status,404);
  assert.equal((await fetch(url+'/local-specs/greenhollow-revision/feedback.json')).status,404);
  assert.equal((await (await fetch(url+'/ready')).json()).images,media.size);
  const s=Core.sceneFor(a,'brackenford');
  const first={...pin,scene:s.id,image:Object.keys(s.refs)[0]};
  const data={...Core.packet(a,[first]),revision:0};
  assert.equal((await write(data,{...headers,Origin:'https://example.org'})).status,403);
  assert.equal((await write({...data,notes:[{...first,image:'missing'}]})).status,400);
  assert.equal((await write(data)).status,200);
  assert.equal((await write({...data,notes:[]})).status,409);
  const photo=fs.readFileSync(media.get(s.shots.hud.url));
  const upload=body=>fetch(url+'/api/takes',{method:'POST',headers:{...headers,'Content-Type':'image/jpeg',
    'X-Scene-Id':s.id,'X-Review-Camera':'[1,2,3,0,0,5,60]'},body});
  assert.equal((await upload(Buffer.from([255,216,0,255,217]))).status,400);
  const response=await upload(photo);
  assert.equal(response.status,201);
  const {id,item}=await response.json();
  assert.equal((await fetch(url+item.url)).status,200);
  assert.equal((await write({...data,revision:1,notes:[first,{...mark,scene:s.id,image:id}]})).status,200);
  await close();
  url=await start();
  const saved=await (await fetch(url+'/api/notes')).json();
  assert.equal(saved.notes.length,2);
  assert.equal(saved.notes[1].image,id);
  assert.deepEqual(saved.views[0].item.pose,{x:1,y:2,z:3,yaw:0,pitch:0,distance:5,fov:60});
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'feedback.json.previous'))).revision,1);
});
