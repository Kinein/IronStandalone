// Import the project's own Scree Spider LOD. Strip unused glTF channels
// from the one-file game. Keep joint origins and the painted vertex data.
const fs=require('node:fs'),path=require('node:path');
module.exports=function spider(){
  const raw=fs.readFileSync(path.resolve(__dirname,'../../../CreatureLODs/Understone/Scree-Spider/Scree-Spider-Nearby.glb'));
  const end=20+raw.readUInt32LE(12);
  const doc=JSON.parse(raw.toString('utf8',20,end));
  function accessor(id){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];
    const Type={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType];
    if(!Type||v.byteStride)throw Error('Unsupported spider mesh format');
    return new Type(raw.buffer,raw.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),
      a.count*({VEC4:4,VEC3:3,MAT4:16,SCALAR:1})[a.type]);
  }
  const skin=doc.skins[0],ibm=accessor(skin.inverseBindMatrices);
  const legs=new Map(),order=['Fore','Mid','Rear','Hind'];
  for(const [i,n] of skin.joints.entries()){
    const [leg,side]=doc.nodes[n].name.split('.');
    if(!order.includes(leg)||!['L','R'].includes(side))continue;
    const m=ibm.subarray(16*i,16*i+16),origin=[0,1,2].map(j=>
      -m[j*4]*m[12]-m[j*4+1]*m[13]-m[j*4+2]*m[14]);
    const phase=(side==='L'?0:1)+order.indexOf(leg);
    function branch(node){
      legs.set(skin.joints.indexOf(node),[...origin,phase%2?-1:1]);
      for(const child of doc.nodes[node].children??[])branch(child);
    }
    branch(n);
  }
  if(legs.size!==32)throw Error('Expected all eight articulated legs');
  const mesh=doc.meshes[0].primitives[0],attrs=mesh.attributes;
  const [pos,color,joints,weights]=['POSITION','COLOR_0','JOINTS_0','WEIGHTS_0'].map(k=>accessor(attrs[k]));
  const index=accessor(mesh.indices),count=pos.length/3,out=Buffer.alloc(count*14+index.byteLength);
  for(let i=0;i<count;i++){
    let dominant=0;
    for(let n=1;n<4;n++)if(weights[4*i+n]>weights[4*i+dominant])dominant=n;
    const pivot=legs.get(joints[4*i+dominant])??[0,0,0,0];
    for(let k=0;k<3;k++){
      out.writeInt16LE(Math.round(pos[i*3+k]*10000),i*6+2*k);
      out[count*6+i*3+k]=Math.round(255*Math.sqrt(color[i*4+k]/65535));
      out.writeInt8(Math.round(pivot[k]*88),count*9+i*4+k);
    }
    out.writeInt8(pivot[3],count*9+i*4+3);
  }
  out.set(new Uint8Array(index.buffer,index.byteOffset,index.byteLength),count*14);
  return {count,bytes:out.toString('base64')};
};
