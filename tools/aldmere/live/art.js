// The field renderer and the survey both use Three r170. Bind the small
// shared API here. The campaign owns the scene, camera, shaders and RAF.
const T={BufferAttribute:He,BufferGeometry:Oe,CanvasTexture:Ta,Color:me,DoubleSide:bi,
  DynamicDrawUsage:Ii,Float32BufferAttribute:be,FrontSide:0,Group:_t,InstancedMesh:Ma,
  Matrix4:Re,MeshBasicMaterial:Rt,MeshLambertMaterial:Yt,MeshDepthMaterial:uc,RGBADepthPacking:3201,
  Object3D:ft,PointLight:zs,
  Points:Sa,RepeatWrapping:Ts,SRGBColorSpace:jt,ShaderMaterial:Vt,Sphere:Qt,
  Texture:Xt,Vector2:re,Vector3:A,Vector4:$e,Mesh:we,BoxGeometry:dn};
let art;
async function load(){
  const raw=document.getElementById("western-scenes").textContent;
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  const packed=await new Response(stream).arrayBuffer();
  art=await westernPaint(T,{capabilities:{getMaxAnisotropy:()=>4}},packed,fieldPaving,fieldCloud,fieldFoliage);
  // Both banks of the mill use the same orchard and masonry meshes.
  // Reuse the far silhouettes already packed for the western road.
  for(const name of ['Russet','Drystone'])fieldKit.set('Far'+name,art.load('~'+name));
}
function geometry(positions,colors,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(indices)g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function makeBox(){
  const cube=new T.BoxGeometry(),mats=new Map();
  return function box(group,color,x,y,z,w,h,d,angle=0){
    if(!mats.has(color))mats.set(color,color==='shale'?art.shale:new T.MeshLambertMaterial({color}));
    const m=new T.Mesh(cube,mats.get(color));
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;
    m.castShadow=m.receiveShadow=true;group.add(m);return m;
  };
}
function buildArrivals(g,parent,box){
  const {kit,items}=Qe.chart.arrivals,mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const radii={Prison:3.4,Lodge:3.35,Barrel:.57,Crate:.68,Cart:1.26,Wreck:2,FrostFir:.39,Palm:.34};
  for(const [name,{p,c,f}] of Object.entries(kit)){
    const pos=[],rgb=[],palette=c.map(h=>new T.Color('#'+h));
    for(let i=0;i<f.length;i+=4){
      const tint=palette[f[i+3]];
      for(let j=0;j<3;j++){
        const k=f[i+j]*3;
        pos.push(p[k],p[k+1],p[k+2]);rgb.push(tint.r,tint.g,tint.b);
      }
    }
    const model=geometry(pos,rgb);
    for(const a of items.filter(a=>a.mesh===name)){
      const m=new T.Mesh(model,mat),scale=a.size||1;
      m.position.set(a.x,g.gen.height(a.x,a.z)+(a.dy||0),a.z);
      m.rotation.y=(a.yaw||0)*Math.PI/180;
      if(Array.isArray(scale))m.scale.set(...scale);
      else m.scale.setScalar(scale);
      m.castShadow=m.receiveShadow=true;parent.add(m);
      if(radii[name])g.terrain.addStatic(a.x,a.z,radii[name]*m.scale.x);
      if(name==='Rampart'||name==='BrokenGate'){
        model.computeBoundingBox();
        const r=model.boundingBox.max.x*m.scale.x;
        for(let u=.5-r;u<r;u+=.9){
          if(name==='BrokenGate'&&Math.abs(u)<2.57)continue;
          g.terrain.addStatic(a.x+u*Math.cos(m.rotation.y),a.z-u*Math.sin(m.rotation.y),.56);
        }
      }
    }
  }
  const [x,z]=Qe.rivers.find(r=>r.name==='Greymist').points.at(-1);
  const lip=Math.max(12,g.gen.waterAt(x,z),g.gen.height(x,z));
  for(let j=0;j<12;j++)box(parent,j%2?0x79d5dc:0xabe7df,x+j*7-39,lip*.5,z,7,lip+2,14+j%3);
}

// Fit a separate ribbon to the native two-metre triangles. Break at the
// Blender pads, bridges and hand-laid paths, keeping their own road beds.
function buildTrails(gen,land,country,parent){
  const tint=new T.Color(),paint=art.road;
  for(const r of [...Qe.roads,...Qe.chart.paths]){
    const pos=[],indices=[],rgb=[],profile=[];
    // The survey reaches each spawn. Let the visible tread disappear
    // under snow, cobbles or stepping stones before the arrival camera.
    const inset={'Understone path':55,'Snowline trail':15,'Root arch approach':13,
      'Cedar Spring trail':10,'Mill lane':2,'Wing Hill approach':4}[r.name];
    const end=r.points.at(-1),startPoint=r.points[0];
    const snow=r.name==='Snowline trail';
    let previous=null,station=0;
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[u,v]=r.points[i],d=Math.hypot(u-x,v-z);
      if(d<.001)continue;
      const steps=Math.ceil(d/1.1);
      for(let j=0;j<=steps;j++){
        const a=mix(x,u,j/steps),b=mix(z,v,j/steps);
        if(!r.link&&!gen.isWestern(a,b)){previous=null;continue;}
        const toSite=r.link?26:country.clearing(a,b),limit=r.foot?9.5:15.15,deck=land.deck(a,b);
        if(toSite<limit||deck!=null&&land.ground(a,b)<deck-.31){previous=null;continue;}
        const start=pos.length/3,scale=ease((toSite-limit)/17);
        let width=1;
        if(inset){
          width=ease((Math.hypot(a-end[0],b-end[1])-inset)/(snow?14:7));
          if(r.name==='Cedar Spring trail')width*=ease((Math.hypot(a-startPoint[0],b-startPoint[1])-9)/6);
          if(width<.04){previous=null;continue;}
        }
        const w=r.width*(.51+scale*.49)*.5*width;
        const forest=land.zone(a,b)?.id==='whisperwood';
        for(let t=-2;t<=2;t++){
          const edge=1+.068*Math.cos(a*1.2+b*.95+t*.97);
          const xx=a+(v-z)*t*.5*w*edge/d,zz=b-(u-x)*t*.5*w*edge/d;
          pos.push(xx,land.ground(xx,zz)+.04,zz);
          profile.push(t*.5*w*edge,r.foot?1:0,station+j*d/steps,t*.5);
          tint.set(snow?0xc1cfdf:forest?0x92724d:r.foot?0xb08e67:0xc9a16c);
          tint.multiplyScalar((Math.abs(t)===2?.76:1)*(.87+hash(Math.floor(a*2)+t,Math.floor(b*2))*.21));
          rgb.push(tint.r,tint.g,tint.b);
        }
        if(previous!=null)for(let t=0;t<4;t++){
          const k=previous+t,m=start+t;
          indices.push(k,m,k+1,k+1,m,m+1);
        }
        previous=start;
      }
      station+=d;
    }
    if(!indices.length)continue;
    const ribbon=new T.Mesh(geometry(pos,rgb,indices),paint);
    ribbon.geometry.setAttribute('roadProfile',new T.Float32BufferAttribute(profile,4));
    ribbon.receiveShadow=true;parent.add(ribbon);
  }
}
