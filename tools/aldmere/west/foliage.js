// Leaf sprays sit tangent to the actual crowns in the Blender kit. Near
// and middle trees share the same sampled positions, including at the LOD
// boundary. The original trunks, fruit, supports and collision stay intact.
function westernFoliage(T,art,hash){
  const {load,time}=art;
  const atlas=document.createElement('canvas'),g=atlas.getContext('2d');
  atlas.width=atlas.height=512;
  // Each quarter holds one short branch with overlapping, folded leaves.
  for(let k=0;k<4;k++){
    const u=(k%2)*256,v=(k>>1)*256;
    g.save();g.beginPath();g.rect(u,v,256,256);g.clip();
    for(let i=0;i<52;i++){
      const a=i*2.399+k,r=96*(1-i/52)**.54;
      const x=u+128+Math.cos(a)*r,y=v+128+Math.sin(a)*r*.92;
      const length=17+hash(k*73+19,i)*20;
      const width=length*(k===3?.24:.34+.15*hash(k+91,i));
      const angle=a+.95*(hash(i,k+308)-.5);
      const c=Math.cos(angle),s=Math.sin(angle);
      const value=107+Math.floor(hash(k+77,i)*69+i*1.25);
      g.setTransform(c,s,-s,c,x-c*length*.46,y-s*length*.46);
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(-2,0);
        g.quadraticCurveTo(length*.29,side*width*1.64,length,0);
        g.lineTo(length*.57,1.25);g.closePath();
        const t=value+(side<0?15:-8);
        g.fillStyle='rgb('+t+','+t+','+(t-9)+')';g.fill();
      }
    }
    g.restore();
  }
  const leaves=new T.CanvasTexture(atlas);
  leaves.anisotropy=4;
  // Under the outer sprays, lay smaller leaf shadows directly across the
  // canopy. Wrap the paint at the seams and mip it down into the distance.
  const paint=document.createElement('canvas'),ink=paint.getContext('2d');
  paint.width=paint.height=1024;
  ink.fillStyle='#737373';ink.fillRect(0,0,1024,1024);
  for(let i=0;i<160;i++){
    const x=hash(i,29)*1024,y=hash(i,264)*1024,w=98+hash(i,523)*152;
    const k=i%4;
    ink.globalAlpha=.5+hash(i,70)*.46;
    for(const u of [x,x-1024])for(const v of [y,y-1024]){
      if(u+w>0&&v+w>0)ink.drawImage(atlas,(k%2)*256,(k>>1)*256,256,256,u,v,w,w);
    }
  }
  const tone=new T.CanvasTexture(paint);
  tone.wrapS=tone.wrapT=T.RepeatWrapping;
  const crown=new T.MeshLambertMaterial({vertexColors:true});
  const detailed=new T.MeshLambertMaterial({vertexColors:true,map:art.material('Oak').map});
  detailed.onBeforeCompile=crown.onBeforeCompile=shader=>{
    shader.uniforms.leafTone={value:tone};
    shader.vertexShader='attribute float finish; varying vec3 branch;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        if(finish>8.5)objectNormal=normalize(objectNormal+vec3(0.,.51,0.));
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        branch=vec3(position.xz+position.y*vec2(.73,-.84),finish);
      `);
    shader.fragmentShader='uniform sampler2D leafTone; varying vec3 branch;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float tone=texture2D(leafTone,branch.xy*.157).g;
        if(branch.z>8.5)diffuseColor.rgb*=.24+1.12*tone;
      `);
  };
  const material=new T.MeshLambertMaterial({map:leaves,side:T.DoubleSide,
    vertexColors:true,alphaTest:.43,alphaToCoverage:true});
  material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=time;
    shader.vertexShader='uniform float seconds;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 anchor=(instanceMatrix*vec4(position,1.)).xyz;
      float breeze=sin(dot(anchor.xz,vec2(.72,.49))+seconds*1.36);
      transformed.xz+=vec2(.034,.024)*breeze*sin(.95*anchor.y+seconds*.69);
    `);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
      .replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*.085;
        #include <opaque_fragment>`);
  };
  const generated=new Map();
  function sprays(name){
    if(generated.has(name))return generated.get(name);
    const mid=name.startsWith('~'),key=mid?name.slice(1):name;
    const {position,color}=load(key).attributes;
    const pine=key==='Cedar',birch=key==='Silver birch',old=key==='Elder';
    const base=old?1.88:pine?.98:birch?1.04:key==='Apple tree'?.96:1.55;
    const pos=[],rgb=[],normals=[],uv=[],faces=[];
    const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
    const side=new T.Vector3(),up=new T.Vector3(),normal=new T.Vector3();
    for(let i=0;i<position.count;i+=3){
      const r=color.getX(i),green=color.getY(i),blue=color.getZ(i);
      if(green<r*.87||blue>green*.77)continue;
      p.fromBufferAttribute(position,i);
      a.fromBufferAttribute(position,i+1).sub(p);
      b.fromBufferAttribute(position,i+2).sub(p);
      n.crossVectors(a,b);
      const area=n.length()*.5;
      if(area<.025||hash(i,138)>(mid?1.1:3.72)*area/(base*base))continue;
      n.normalize();
      p.addScaledVector(a,.333).addScaledVector(b,.333).addScaledVector(n,base*.119);
      const angle=hash(i,17)*Math.PI*2;
      side.set(Math.cos(angle),.64*(hash(i,43)-.5),Math.sin(angle));
      up.crossVectors(n,side).normalize();side.crossVectors(up,n);
      normal.copy(n);normal.y=normal.y*.67+.94;normal.normalize();
      const scale=base*(.42+.32*hash(i,95))*(mid?1.23:1);
      const sx=(pine?1:hash(i,141)>.5?1:0)*.5,sy=(pine?0:hash(i,334)>.5?.5:0);
      const first=pos.length/3,lit=.77+.27*hash(i,87);
      for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const u=x*scale,v=y*scale*(pine?.59:.88);
        pos.push(p.x+side.x*u+up.x*v,p.y+side.y*u+up.y*v,p.z+side.z*u+up.z*v);
        normals.push(normal.x,normal.y,normal.z);
        rgb.push((r*.98+green*.18)*lit,green*1.35*lit,blue*1.28*lit);
        uv.push(sx+.25+x*.247,sy+.25+y*.247);
      }
      faces.push(first,first+1,first+2,first,first+2,first+3);
    }
    const geometry=new T.BufferGeometry();
    for(const [id,values] of Object.entries({position:pos,normal:normals,color:rgb,uv}))
      geometry.setAttribute(id,new T.Float32BufferAttribute(values,id==='uv'?2:3));
    geometry.setIndex(faces);generated.set(name,geometry);
    return geometry;
  }
  return {sprays,material,crown,detailed};
}
