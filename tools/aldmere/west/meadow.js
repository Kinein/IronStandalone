// Low, non-blocking cover. Reuse the same patch of bent blades throughout
// the west. Keep its roots on the surveyed triangles even on a hillside.
function westernMeadow(T,land,country,art,hash,fields){
  const group=new T.Group(),active=new Map(),pool=[];
  const pos=[],pigment=[],normals=[],indices=[];
  function point(x,y,z,tone){
    pos.push(x,y,z);
    pigment.push(tone*.99,tone,tone*.96);
    normals.push(0,1,0);
  }
  for(let i=0;i<24;i++){
    const a=2.4*i,r=.71*Math.sqrt(hash(i,79)),b=6.28*hash(i,303);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const dx=Math.cos(b),dz=Math.sin(b),w=.014+.0187*hash(107,i);
    const h=.32+.471*hash(i,71),bend=.118+.27*hash(i,321),base=pos.length/3;
    const tone=.86+.27*hash(709,i);
    point(x-w*dz,-.074,z+w*dx,.66*tone);
    point(x+w*dz,-.074,z-w*dx,.66*tone);
    if(i%2===0){
      point(x+dx*bend*.24-w*dz*.63,h*.61,z+dz*bend*.24+w*dx*.63,tone);
      point(x+dx*bend*.24+w*dz*.63,h*.61,z+dz*bend*.24-w*dx*.63,tone);
      indices.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4);
    }else indices.push(base,base+1,base+2);
    point(x+dx*bend,h,z+dz*bend,1.275*tone);
  }
  const grass=new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  grass.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
  grass.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  grass.setIndex(indices);
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const reach={value:64};
  material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=art.time;shader.uniforms.grassReach=reach;
    shader.vertexShader='uniform float seconds,grassReach;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      float reach=1.-smoothstep(grassReach*.49,grassReach,distance(cameraPosition,root));
      float breeze=sin(dot(root.xz,vec2(.31,.19))-seconds*1.54);
      transformed.y=mix(-.08,position.y,reach);
      transformed.xz+=position.y*position.y*breeze*reach*
        vec2(instanceMatrix[0].x,instanceMatrix[2].x)*.094;
    `);
    // A tuft catches skylight on both sides. Dark back faces produce
    // sparkling black streaks when a player runs past.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  const colors={
    greenhollow:[new T.Color(0x658237),new T.Color(0xa6a938)],
    silk:[new T.Color(0x48783a),new T.Color(0x93ac4c)],
    whisperwood:[new T.Color(0x345637),new T.Color(0x66813e)]
  };
  const mat=new T.Matrix4(),color=new T.Color();
  const side=16;
  function fill(i,j){
    const patch=pool.pop()||new T.InstancedMesh(grass,material,side*side);
    patch.receiveShadow=true;
    patch.count=0;
    for(let a=i*side;a<(i+1)*side;a++)for(let b=j*side;b<(j+1)*side;b++){
      const x=a+hash(a,b+17),z=b+hash(b-84,a),id=land.zone(x,z)?.id;
      const tones=colors[id];
      if(!tones)continue;
      const k=land.index(x,z),edge=country.verge(x,z);
      const pasture=id==='greenhollow'?country.pasture:null;
      if(pasture&&pasture.track(x,z)<.426)continue;
      if(edge<.06+.29*hash(b,a+924)||land.bank[k]<4||land.coast[k]<18||
        country.clearing(x,z,15)<(pasture?6:14)||land.deck(x,z)!=null)continue;
      const y=land.ground(x,z),dx=land.ground(x+.5,z)-land.ground(x-.5,z);
      const dz=land.ground(x,z+.5)-land.ground(x,z-.5);
      if(dx*dx+dz*dz>.55||y<=land.sea(x,z))continue;
      const band=country.swath(x,z);
      const patchiness=.5+.22*Math.cos(.38*x+z*.71)+.28*Math.sin(x*.67-z*.31);
      const deep=id==='whisperwood';
      if(hash(b+37,a)>(deep?.24:pasture?.43:.56)+.55*band+.25*patchiness)continue;
      const cover=fields.cover(x,z);
      if(cover>.84)continue;
      const margin=Math.min(1,.38+edge*.36)*(1-cover);
      // A low grazed sward, with one taller drift on the outer edge.
      const lush=pasture?.claimed(x,z)?(.416+.22*band):pasture?.785:1;
      const height=(.22+band*.83+patchiness*.32)*(.6+hash(a+453,b)*.5)*margin*(deep?.68:1)*lush;
      const angle=hash(a-15,b)*6.283,span=(1.01+.41*hash(b,a+35))*margin;
      const c=Math.cos(angle)*span,s=Math.sin(angle)*span;
      mat.set(c,0,s,x,dx*c-dz*s,height,dx*s+dz*c,y,-s,0,c,z,0,0,0,1);
      color.lerpColors(tones[0],tones[1],band*band).multiplyScalar(.82+.23*patchiness);
      if(pasture&&z> -2450){
        const shade=art.pasture.pineShade(x,z);
        color.r*=1-.626*shade;color.g*=1-.369*shade;color.b+=.011*shade;
      }
      patch.setMatrixAt(patch.count,mat);
      patch.setColorAt(patch.count++,color);
    }
    patch.instanceMatrix.needsUpdate=true;
    if(patch.instanceColor)patch.instanceColor.needsUpdate=true;
    patch.visible=patch.count>0;
    if(patch.visible)patch.computeBoundingSphere();
    return patch;
  }
  // Only refill tiles crossing the outer edge. The blades have already
  // faded into the meadow colour by the time a tile leaves this window.
  function show(x,z,height,force){
    if(force){
      for(const patch of active.values()){group.remove(patch);pool.push(patch);}
      active.clear();
    }
    const keep=new Set();
    reach.value=land.zone(x,z)?.id==='greenhollow'?47:64;
    if(height<82)for(let i=Math.floor(x/side)-5;i<=Math.floor(x/side)+5;i++)
      for(let j=Math.floor(z/side)-5;j<=Math.floor(z/side)+5;j++){
        if(((i+.5)*side-x)**2+((j+.5)*side-z)**2>(reach.value+18)**2)continue;
        const key=i+4096*j;
        keep.add(key);
        if(!active.has(key)){
          const patch=fill(i,j);
          active.set(key,patch);group.add(patch);
        }
      }
    for(const [key,patch] of active)if(!keep.has(key)){
      group.remove(patch);active.delete(key);pool.push(patch);
    }
  }
  return {group,show};
}
