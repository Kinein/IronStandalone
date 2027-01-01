'use strict';
// A loopback-only studio. It exposes this catalog, not a file server for the checkout.
const {createServer}=require('node:http');
const fs=require('node:fs'),path=require('node:path'),{randomUUID}=require('node:crypto');
const {read,code,dir,local,makeAlbum,verifyGame,imageSize,dimensions}=require('./album.cjs');
const Core=require('./core.js');
const port=48642;
const endpoint=n=>'http://127.0.0.1:'+n;
const types={'.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.png':'image/png'};
function must(ok,reason,status=400){
  if(!ok)throw Object.assign(new Error(reason),{status});
}
async function limited(req,limit){
  const chunks=[];
  let length=0;
  for await(const chunk of req){
    length+=chunk.length;
    must(length<=limit,'That file is too large.',413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
function saveJSON(where,body){
  const temp=where+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(body,null,2)+'\n',{mode:0o600,flag:'wx',flush:true});
  fs.renameSync(temp,where);
}
function parse(raw){
  try{return JSON.parse(raw)}catch{must(false,'Expected valid JSON.')}
}
function open({data=dir}={}){
  const {album,media}=makeAlbum();
  const game=verifyGame(), feedback=path.join(data,'feedback.json'),takes=path.join(data,'takes');
  fs.mkdirSync(takes,{recursive:true});
  const assets=new Map(['index.html','review.css',...code].map(name=>['/'+name,path.join(__dirname,name)]));
  assets.set('/',assets.get('/index.html'));
  assets.set('/game/index.html',game);
  const savedViews=[];
  function register(file){
    const shot=JSON.parse(read(path.join(takes,file)));
    const scene=Core.sceneFor(album,shot.scene);
    const id=path.basename(file,'.json');
    if(!scene||shot.build!==album.build||!/^take-[a-z0-9-]{8,64}$/.test(id))return;
    const pic=path.join(takes,id+'.jpg'),url='/takes/'+id+'.jpg';
    if(!fs.existsSync(pic))return;
    const [width,height]=imageSize(pic);
    const item={name:shot.name,width,height,url,path:local+url,pose:shot.pose};
    scene.shots[id]=item;
    media.set(url,pic);
    const view={id,item,scene:scene.id};
    savedViews.push(view);
    return view;
  }
  for(const f of fs.readdirSync(takes).filter(f=>f.endsWith('.json')).sort())register(f);
  function state(){
    if(!fs.existsSync(feedback))return {revision:0,notes:[]};
    const saved=JSON.parse(read(feedback));
    return {revision:saved.revision,notes:Core.parse(album,saved)};
  }
  state(); // Fail closed on a damaged saved review instead of replacing it with an empty set.
  return createServer(async(req,res)=>{
    const send=(status,value,mime='application/json; charset=utf-8')=>{
      res.writeHead(status,{'Content-Type':mime,'Cache-Control':'no-store'});
      res.end(typeof value==='string'?value:JSON.stringify(value));
    };
    try{
      const origin=endpoint(req.socket.localPort);
      const url=req.url.split('?')[0],isGame=url==='/game/index.html';
      res.setHeader('X-Content-Type-Options','nosniff');
      res.setHeader('Cross-Origin-Resource-Policy','same-origin');
      res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('X-Frame-Options',isGame?'SAMEORIGIN':'DENY');
      must(req.headers.host===origin.slice(7),'Local requests only.',403);
      if(req.method!=='GET'){
        must(req.headers.origin===origin&&req.headers['x-aldmere-review']==='1','Use the local review page.',403);
        if(req.method==='PUT'&&url==='/api/notes'){
          must(req.headers['content-type']==='application/json','Expected JSON.');
          const raw=parse((await limited(req,5*1024*1024)).toString('utf8'));
          let notes;
          try{notes=Core.parse(album,raw)}catch(error){must(false,error.message)}
          // The comparison and write happen in one synchronous turn. A second tab cannot win a stale write.
          const current=state();
          must(current.revision===raw.revision,'Another tab saved a newer review. Reopen the page or export your local copy.',409);
          const revision=current.revision+1;
          const next={...Core.packet(album,notes),revision,savedAt:new Date().toISOString()};
          if(current.revision)fs.copyFileSync(feedback,feedback+'.previous');
          saveJSON(feedback,next);
          return send(200,{revision});
        }
        if(req.method==='POST'&&url==='/api/takes'){
          must(req.headers['content-type']==='image/jpeg','Expected a game frame.');
          const scene=Core.sceneFor(album,req.headers['x-scene-id']);
          must(scene,'Unknown location.');
          const data=parse(req.headers['x-review-camera']);
          must(Array.isArray(data)&&data.length===7&&data.every(Number.isFinite),'Check the camera data.');
          const buf=await limited(req,4*1024*1024);
          must(buf[0]===255&&buf[1]===216&&buf.at(-2)===255&&buf.at(-1)===217,'Expected a JPEG frame.');
          let size;
          try{size=dimensions(buf)}catch{must(false,'The game frame could not be read.')}
          must(size.every(n=>n<=2560),'Please capture a smaller game frame.');
          must(savedViews.length<80,'The review already has 80 custom frames. Your existing views are safe.');
          const id='take-'+Date.now()+'-'+randomUUID().slice(0,8);
          const now=path.join(takes,id);
          const [x,y,z,yaw,pitch,distance,fov]=data;
          fs.writeFileSync(now+'.jpg',buf,{mode:0o600,flag:'wx'});
          const n=1+Object.keys(scene.shots).filter(key=>key.startsWith('take-')).length;
          saveJSON(now+'.json',{build:album.build,scene:scene.id,pose:{x,y,z,yaw,pitch,distance,fov},name:'My view '+n});
          return send(201,register(id+'.json'));
        }
        return send(405,{error:'Unsupported action.'});
      }
      if(url==='/api/notes')return send(200,{...state(),views:savedViews});
      if(url==='/album.js')return send(200,'window.ALBUM='+JSON.stringify(album)+';',types['.js']);
      if(url==='/ready')return send(200,{name:'Aldmere art review',build:album.build,scenes:album.scenes.length,images:media.size});
      const file=assets.get(url)||media.get(url);
      if(!file)return send(404,{error:'Unknown review asset.'});
      const ext=path.extname(file),len=fs.statSync(file).size;
      if(ext==='.html'&&!isGame)res.setHeader('Content-Security-Policy',
        "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; form-action 'none'");
      res.writeHead(200,{'Content-Type':types[ext],'Content-Length':len,
        'Cache-Control':media.has(url)||isGame?'private, max-age=300':'no-store'});
      fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    }catch(error){
      if(res.headersSent)return res.destroy();
      if(!error.status)console.error(error.message);
      send(error.status||500,{error:error.status?error.message:'Could not save to the local review folder. Your copy is still in this tab.'});
    }
  });
}
if(require.main===module){
  const n=Number(process.env.ALDMERE_REVIEW_PORT||port);
  const launch=process.argv.includes('--open');
  const data=process.argv.includes('--test')?fs.mkdtempSync(path.join(dir,'QA-')):dir;
  const s=open({data});
  const show=()=>require('node:child_process').execFile('/usr/bin/open',[endpoint(n)]);
  s.on('error',async e=>{
    if(launch&&e.code==='EADDRINUSE'){
      try{
        const active=await (await fetch(endpoint(n)+'/ready',{redirect:'error'})).json();
        if(active.name==='Aldmere art review')return show();
      }catch{}
    }
    console.error(e.message);
    process.exitCode=1;
  });
  s.listen(n,'127.0.0.1',()=>{
    console.log('Aldmere · '+endpoint(n)+'/\nReview data · '+data);
    if(launch)show();
  });
}
module.exports={open};
