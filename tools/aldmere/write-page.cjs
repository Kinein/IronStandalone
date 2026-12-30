// Both single-file pages embed their last good model pack and can be
// their own input on the next build. A short write must leave it intact.
const fs=require('node:fs');
module.exports=function writePage(file,source){
  const next=file+'.'+process.pid+'.tmp';
  const descriptor=fs.openSync(next,'wx',fs.existsSync(file)?fs.statSync(file).mode:0o644);
  try{
    try{fs.writeFileSync(descriptor,source);}
    finally{fs.closeSync(descriptor);}
    fs.renameSync(next,file);
  }catch(error){
    fs.rmSync(next,{force:true});
    throw error;
  }
};
