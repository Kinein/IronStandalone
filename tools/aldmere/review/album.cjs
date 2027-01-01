'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {list,details,references}=require('./catalog.cjs');
const root=path.resolve(__dirname,'../../..');
const local='local-specs/greenhollow-revision';
const dir=path.join(root,local);
const {build,digest,frames}=require('./cameras.json');
const code=['core.js','app.js','stage.js','play.js'];
const read=p=>fs.readFileSync(p,'utf8');
const sizes=new Map();
function imageSize(file){
  if(!sizes.has(file))sizes.set(file,dimensions(fs.readFileSync(file)));
  return sizes.get(file);
}
function dimensions(buf){
  let size;
  if(buf[0]===137&&buf.toString('ascii',1,4)==='PNG'){
    size=[buf.readUInt32BE(16),buf.readUInt32BE(20)];
  }else if(buf[0]===0xff&&buf[1]===0xd8){
    for(let i=2;i<buf.length-10;){
      if(buf[i++]!==255)break;
      while(buf[i]===255)i++;
      const marker=buf[i++];
      if([192,193,194].includes(marker)){size=[buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];break}
      if(marker===218||buf.readUInt16BE(i)<2)break;
      i+=buf.readUInt16BE(i);
    }
  }
  if(!size?.every(n=>n>0))throw Error('Unreadable image size.');
  return size;
}
// Retain exact archived prompts when available. A design brief is not a generation prompt.
function prompts(){
  const out={};
  function blocks(file,re,prefix){
    const target=path.join(root,file);
    if(!fs.existsSync(target))return;
    const txt=read(target),parts=[...txt.matchAll(re)],intro=txt.slice(0,parts[0]?.index||0);
    parts.forEach((m,i)=>{
      const base=m[1].trim().replace(/^.*\]\(([^)]+)\)$/,'$1');
      const key=prefix+base+(base.includes('.')?'':'.png');
      const body=txt.slice(m.index+m[0].length,parts[i+1]?.index).trim().replace(/^> ?/gm,'');
      out[key]=(intro.includes('COMMON PROMPT')?intro.split('COMMON PROMPT')[1].trim()+'\n\n':'')+body;
    });
  }
  blocks('local-specs/Aldmere-Gameplay-prompts.txt',/^(\d\d-.+\.png)\s*$/gm,'screenshots/aldmere-gameplay/');
  blocks('local-specs/Aldmere-Winged-Post-prompts.txt',/^(\d\d-.+\.png)\s*$/gm,'screenshots/aldmere/');
  blocks('tools/fieldwalks/concepts/README.md',/^#{2,4} (.+)$/gm,'tools/fieldwalks/concepts/');
  blocks('local-specs/greenhollow-brook/concepts/prompts.md',/^## (.+)$/gm,'local-specs/greenhollow-brook/concepts/');
  blocks('tools/aldmere/concepts/README.md',/^## (.+)$/gm,'tools/aldmere/concepts/');
  const oak=path.join(root,'local-specs/greenhollow-canopy/concept-prompt.txt');
  if(fs.existsSync(oak))out['local-specs/greenhollow-canopy/canopy-direction.png']=read(oak);
  // Four of the nine location sheets have only a condensed art brief in the archive.
  for(const match of read(path.join(root,'tools/fieldwalks/concepts/README.md')).matchAll(/^- \[([^\]]+)\]\(([^)]+\.jpg)\)(.*)$/gm)){
    const key='tools/fieldwalks/concepts/'+match[2];
    if(!out[key])out[key]={brief:match[1]+match[3]};
  }
  return out;
}
function makeAlbum({offline=false}={}){
  const lookup=prompts(),texts={},media=new Map(),seen=new Map(),scenes=[];
  function image(p){
    const file=path.join(root,p.path);
    if(!fs.existsSync(file))return;
    if(!seen.has(file)){
      const uri='/images/'+String(seen.size)+'-'+path.basename(file);
      seen.set(file,offline?'../../'+p.path:uri);
      media.set(uri,file);
      if(lookup[p.path])texts[p.path]=lookup[p.path];
    }
    const [width,height]=imageSize(file);
    return {...p,width,height,url:seen.get(file)};
  }
  for(const row of list){
    const cap=local+'/cameras/'+row.frame;
    const record=path.join(root,cap+'.json');
    if(!fs.existsSync(record))continue;
    const {game,request:recorded,actual,scene}=JSON.parse(read(record));
    const request=frames[row.frame];
    if(scene!==row.frame||game!==digest||!actual.alive||!request||
       (!request.spawn&&JSON.stringify(recorded)!==JSON.stringify(request))||
       (row.stop&&request.stop!==row.stop))throw Error('Check the game build and pose of '+row.frame);
    const refs={};
    for(const [key,info] of Object.entries(row.refs)){
      const p=image(info);
      if(p)refs[key]=p;
    }
    const hud=image({name:'HUD on',path:cap+'.jpg'});
    const clean=image({name:'HUD off',path:cap+'-clear.jpg'});
    if(Object.keys(refs).length&&hud&&clean){
      scenes.push({...row,refs,shots:{hud,clean},request,
        camera:{x:actual.position[0],y:actual.position[1],z:actual.position[2],yaw:actual.pose[0],pitch:actual.pose[1],distance:actual.pose[2],fov:actual.fov}});
    }
  }
  // Register supporting art last so a new study doesn't change the original image URLs.
  for(const {id,refs} of scenes){
    for(const [key,info] of Object.entries(references(details[id]||[]))){
      const p=image(info);
      if(p)refs[key]=p;
    }
  }
  if(!scenes.length)throw Error('No matching gameplay captures. See tools/aldmere/review/README.md.');
  return {album:{scenes,prompts:texts,build,digest,offline},media};
}
function verifyGame(){
  const file=path.join(dir,'published.html');
  if(!fs.existsSync(file))throw Error('The current review has no pinned game. See README.md.');
  const hash=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if(hash!==digest)throw Error('The game file has changed. Use the same version as the captures.');
  return file;
}
function pack(){
  const {album}=makeAlbum({offline:true});
  const js=src=>'<script>\n'+src.replace(/<\/script/gi,'<\\/script')+'\n</script>';
  const html=read(path.join(__dirname,'index.html'))
    .replace('<link rel="stylesheet" href="review.css">',()=>'<style>'+read(path.join(__dirname,'review.css'))+'</style>')
    .replace('<script src="album.js"></script>',()=>js('window.ALBUM='+JSON.stringify(album)))
    .replace(/<script src="(\w+\.js)"><\/script>/g,(_,file)=>js(read(path.join(__dirname,file))));
  fs.writeFileSync(path.join(dir,'Aldmere-Review.html'),html);
  console.log('Local copy · '+album.scenes.length+' scenes');
}
if(require.main===module)pack();
module.exports={makeAlbum,imageSize,dimensions,verifyGame,dir,local,root,code,read,build,digest};
