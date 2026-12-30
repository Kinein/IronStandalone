// Pack the published Brackenford skins into the single-file game. Equal
// positions share a deformation but every painted corner keeps its own
// colour. The weight quartet at each vertex sums to exactly one.
const fs=require('node:fs'),path=require('node:path');
const library={boar:'Briar-Boar',stag:'Meadow-Moose',ox:'Old-Mill-Aurochs',ram:'Thistle-Ram',
  hare:'Burrtail-Hare',goose:'Copperbill-Goose',moth:'Hedgerow-Moth',wolf:'Hollowfang'};
const outfits={redmask:'Redmask',collector:'Collector',captain:'Captain',mossfang:'Mossfang',deepdelve:'Deepdelve',hexer:'Hexer'};
const workers={herdsman:'Herdsman',picker:'Picker'};
const crew={pathfinder:'Pathfinder',cook:'Provisions',anwen:'Anwen',scribe:'Translator'};
function read(name,detail){
  // The campaign's wolf has its own study folder. Leave the published
  // creature manifest and the artist's high-resolution models untouched.
  const source=Object.values(workers).includes(name)?'../west/Fieldhands':
    Object.values(crew).includes(name)?'../west/Travellers':
    Object.values(outfits).includes(name)?'../west/Redmasks':
    name==='Hollowfang'?'../west/Hollowfang':'../../../CreatureLODs/Brackenford/'+name;
  const raw=fs.readFileSync(path.resolve(__dirname,source,name+'-'+detail+'.glb'));
  const end=20+raw.readUInt32LE(12);
  const doc=JSON.parse(raw.toString('utf8',20,end));
  function accessor(id){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];
    const Type={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType];
    if(!Type||v.byteStride)throw Error('Unsupported western mesh format');
    return new Type(raw.buffer,raw.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),
      a.count*({VEC4:4,VEC3:3,MAT4:16,SCALAR:1})[a.type]);
  }
  if(doc.skins.length!==1||doc.meshes.length!==1||doc.meshes[0].primitives.length!==1)
    throw Error('Expected one skinned mesh in '+name);
  const skin=doc.skins[0],ibm=accessor(skin.inverseBindMatrices);
  // Rotate from the modeling viewport to +Z forward. Rest positions come
  // from the inverse bind matrices, never from a frame of the demo action.
  const forward=(x,y,z)=>[z,y,-x];
  const bones=skin.joints.map((n,i)=>{
    const parent=skin.joints.findIndex(k=>doc.nodes[k].children?.includes(n));
    const m=ibm.subarray(16*i,16*i+16),origin=[0,1,2].map(j=>
      -m[j*4]*m[12]-m[j*4+1]*m[13]-m[j*4+2]*m[14]);
    if(parent>=i||!origin.every(Number.isFinite))throw Error('Check joint order for '+name);
    return [doc.nodes[n].name,parent,...forward(...origin).map(n=>Math.round(n*1e4)/1e4)];
  });
  const mesh=doc.meshes[0].primitives[0];
  const [pos,color,joints,weights]=['POSITION','COLOR_0','JOINTS_0','WEIGHTS_0'].map(k=>accessor(mesh.attributes[k]));
  const order=accessor(mesh.indices),seen=new Map(),vertices=[];
  const pigment=Buffer.alloc(order.length*3),faces=Buffer.alloc(order.length*2);
  if(!(color instanceof Uint16Array)||color.length!==4*pos.length/3)throw Error('Check palette for '+name);
  for(const [i,index] of order.entries()){
    const k=4*index,j=3*index;
    const xyz=forward(pos[j],pos[j+1],pos[j+2]).map(n=>Math.round(n*8000));
    const parts=[];
    for(let n=0;n<4;n++){
      const w=Math.round(255*weights[k+n]);
      if(w>0)parts.push([joints[k+n],w]);
    }
    parts.sort((a,b)=>b[1]-a[1]);
    if(!parts.length)throw Error('Missing influence for '+name);
    parts[0][1]+=255-parts.reduce((a,p)=>a+p[1],0);
    const key=xyz.join(',')+':'+parts.flat().join(',');
    if(!seen.has(key)){
      seen.set(key,vertices.length);
      const record=Buffer.alloc(14);
      xyz.forEach((v,a)=>record.writeInt16LE(v,a*2));
      for(const [j,[bone,w]] of parts.entries()){
        record[6+2*j]=bone;record[7+2*j]=w;
      }
      vertices.push(record);
    }
    faces.writeUInt16LE(seen.get(key),i*2);
    for(let n=0;n<3;n++)pigment[3*i+n]=Math.round(255*Math.sqrt(color[k+n]/65535));
  }
  return {bones,ibm,count:vertices.length,corners:order.length,bytes:Buffer.concat([...vertices,faces,pigment]).toString('base64')};
}
function pack(){
  const result={};
  for(const [id,name] of Object.entries({...library,...outfits,...crew,...workers})){
    const near=read(name,'Nearby'),far=read(name,'Distant'),bones=near.bones;
    if(JSON.stringify(bones)!==JSON.stringify(far.bones)||near.ibm.length!==far.ibm.length||
       near.ibm.some((v,i)=>!Number.isFinite(v)||v!==far.ibm[i]))throw Error('Mismatched rigs for '+name);
    delete near.bones;delete far.bones;delete near.ibm;delete far.ibm;
    result[id]={bones,near,far};
  }
  return result;
}
module.exports=pack;
