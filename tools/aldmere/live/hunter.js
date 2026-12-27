// Only the visual changes. Keep the live combat rig, hit reactions, spells,
// targeting and corpse events. The legs move in alternating groups of four.
let hunterMesh;
function spiderBody(mob,boss,small){
  if(!hunterMesh){
    const {count,bytes}=hunterModel;
    const data=Uint8Array.fromBase64?Uint8Array.fromBase64(bytes):Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
    const geometry=new Oe();
    const vertices=new Int16Array(data.buffer,0,count*3);
    const colors=new Uint8Array(data.buffer,count*6,count*3);
    const limbs=new Int8Array(data.buffer,count*9,count*4);
    geometry.setAttribute('position',new be(Float32Array.from(vertices,v=>v/10000),3));
    geometry.setAttribute('color',new be(Float32Array.from(colors,v=>(v/255)**2),3));
    geometry.setAttribute('hip',new be(Float32Array.from(limbs,(v,i)=>i%4===3?v:v/88),4));
    geometry.setIndex(new He(new Uint16Array(data.buffer,count*14),1));
    geometry.computeVertexNormals();
    hunterMesh=geometry;
  }
  const mat=new Yt({vertexColors:true,side:bi});
  const gait={value:new re(0,0)};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.gait=gait;
    shader.vertexShader='attribute vec4 hip; uniform vec2 gait;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(abs(hip.w)>.5){
        vec3 limb=transformed-hip.xyz;
        float turn=sin(gait.x)*hip.w*gait.y*.32*sign(hip.z);
        float lift=max(0.,cos(gait.x)*hip.w)*gait.y*.24*sign(hip.z);
        limb.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*limb.xz;
        limb.zy=mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*limb.zy;
        transformed=limb+hip.xyz;
      }`);
    if(boss)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float lum=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      diffuseColor.rgb=mix(vec3(.034,.024,.064),vec3(.79,.70,.58),smoothstep(.012,.54,lum));`);
  };
  mat.customProgramCacheKey=()=>boss?'pale-widow':'wood-hunter';
  const mesh=new we(hunterMesh,mat),scale=boss?1.09:small?.29:.56;
  for(const child of mob.root.children)child.visible=false;
  mob.root.add(mesh);mesh.rotation.y=Math.PI/2;
  mesh.scale.setScalar(scale);mesh.castShadow=mesh.receiveShadow=true;
  mob.height=2.53*scale;mob.radius=1.28*scale;
  mob.animateHunter=dt=>{
    const active=mob.dead||mob.frozenT>0?0:Math.min(1,mob.curSpeed*.38);
    gait.value.x+=dt*(2+active*10);
    gait.value.y+=((active||.026)-gait.value.y)*Math.min(1,dt*14);
    const strike=mob.anim.action?.t??0;
    const fall=mob.dead?Math.min(1,mob.deadT*2.7):0;
    mesh.position.y=scale*(fall*1.72+.025*Math.cos(gait.value.x));
    mesh.rotation.x=fall*2.76-.25*Math.max(0,Math.sin(strike*7));
    mat.emissive.setRGB(mob.flash*.4,mob.flash*.1,mob.flash*.08);
  };
  mob.disposeHunter=()=>{mesh.removeFromParent();mat.dispose();};
}
