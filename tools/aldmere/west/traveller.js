// The campaign owns the Hand. This scene owns only a disposable view of the
// rig, so moving on the survey never moves the player on the campaign map.
function westernRunner(T,scene,player,surface,valid,refresh){
  const picker=document.getElementById('traveller');
  let actor=null,selected=-1,last=0,facing,range,phase=0,elapsed=0,speed=0,zoom=4.7,shoulder;
  const root=new T.Group();
  const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 local;
      void main(){ local=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 local;
      void main(){ gl_FragColor=vec4(.038,.019,.011,.39*(1.-smoothstep(.01,.96,dot(local,local)))); }`
  }));
  scene.add(root,contact);
  function reset(){
    facing=undefined;range=undefined;shoulder=undefined;phase=speed=0;
  }
  function choose(index){
    picker.value=String(index);
    selected=index;
    if(index>=0){
      last=index;
      if(actor?.index!==index)
        parent.postMessage({type:'aldmere.chooseHand',index},location.protocol==='file:'?'*':location.origin);
    }
    reset();refresh();
  }
  function mount(index,model){
    root.traverse(p=>{if(p.geometry){p.geometry.dispose();p.material.dispose();}});
    root.clear();
    const bones=model.bones.map(b=>{
      const joint=new T.Group();
      joint.name=b.name;
      joint.position.fromArray(b.rest);
      return joint;
    });
    model.bones.forEach((b,i)=>(bones[b.parent]||root).add(bones[i]));
    for(const part of model.parts){
      const shape=new T.BufferGeometry();
      for(const field of ['position','normal','color'])if(part[field])
        shape.setAttribute(field,new T.BufferAttribute(part[field],3));
      if(part.index)shape.setIndex(new T.BufferAttribute(part.index,1));
      const color=new T.Color().fromArray(part.tint);
      const material=part.line?new T.LineBasicMaterial({color}):new T.MeshLambertMaterial({
        color,vertexColors:!!part.color,side:part.side,emissive:0x15111c});
      const mesh=part.line?new T.Line(shape,material):new T.Mesh(shape,material);
      mesh.matrix.fromArray(part.matrix);
      mesh.matrixAutoUpdate=false;
      mesh.castShadow=!part.line;mesh.receiveShadow=true;
      (bones[part.bone]||root).add(mesh);
    }
    actor={index,model,bones};
    reset();refresh();
  }
  picker.onchange=()=>{choose(Number(picker.value));picker.blur();};
  if(parent!==window)addEventListener('message',event=>{
    if(event.source!==parent)return;
    if(event.origin!==location.origin&&!(location.protocol==='file:'&&event.origin==='null'))return;
    const data=event.data;
    if(data?.type==='aldmere.roster'){
      picker.replaceChildren();
      data.names.forEach((name,i)=>picker.add(new Option(name,i)));
      picker.add(new Option('First person',-1));
      picker.hidden=false;
      choose(data.current);
    }else if(data?.type==='aldmere.traveller'&&data.index===selected){
      if(data.model)mount(data.index,data.model);
      else choose(-1);
    }
  });
  const a=new T.Quaternion(),b=new T.Quaternion(),c=new T.Quaternion();
  const hip=new T.Vector3(),offset=new T.Vector3(),point=new T.Vector3();
  // Interpolate the actual game clips by distance travelled. Use the same
  // phase through a gait change and blend out when a wall stops movement.
  function sample(name,t,weight){
    const {bones,model}=actor,{samples,frames}=model.clips[name];
    const stride=bones.length*4+3,f=(t%1)*samples,i=Math.floor(f),amount=f-i;
    let u=i*stride,v=((i+1)%samples)*stride;
    for(const bone of bones){
      a.fromArray(frames,u);b.fromArray(frames,v);
      c.slerpQuaternions(a,b,amount);
      bone.quaternion.slerp(c,weight);
      u+=4;v+=4;
    }
    offset.fromArray(frames,u).lerp(point.fromArray(frames,v),amount);
    hip.lerp(offset,weight);
  }
  function pose(dt,dx,dz){
    const {model,bones}=actor;
    const d=Math.hypot(dx,dz),h=model.scale;
    if(facing===undefined)facing=player.yaw+Math.PI;
    if(d>.0001){
      const turn=Math.atan2(dx,dz)-facing;
      facing+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*17));
    }
    root.rotation.y=facing;
    speed+=(d/Math.max(.001,dt)-speed)*(1-Math.exp(-dt*14));
    const ramp=(v,start,end)=>T.MathUtils.smoothstep(v,start,end);
    const stride=ramp(speed,2.6,4.6),fast=ramp(speed,7.6,10.2),moving=ramp(speed,.15,1.3);
    const cycle=model.clips;
    const mix=T.MathUtils.lerp;
    const length=mix(mix(cycle.walk.cycle,cycle.run.cycle,stride),cycle.sprint.cycle,fast);
    phase=(phase+Math.min(d/(length*h),2.85*dt))%1;
    elapsed+=dt;
    sample('idle',elapsed/cycle.idle.cycle,1);
    if(moving>0){
      if(stride<1)sample('walk',phase,moving);
      if(stride>0)sample('run',phase,stride*moving);
      if(fast>0)sample('sprint',phase,fast);
    }
    bones[0].position.fromArray(model.bones[0].rest).addScaledVector(hip,h);
  }
  const aim=new T.Vector3(),focus=new T.Vector3();
  function show(camera,walking,area,y,dt,dx,dz,site){
    root.visible=contact.visible=false;
    if(!walking||!active())return false;
    const {x,z,yaw,pitch}=player,h=actor.model.scale;
    root.position.set(x,surface(x,z)+.026,z);
    pose(dt,dx,dz);
    // Bring the lens in before the wall at doorways, in caves and under the
    // old oak. Return smoothly to the requested distance in open country.
    // Ease to the open shoulder when looking at a find. Leave the lens
    // centred on the run, including when passing a site on the main road.
    const s=Math.sin(yaw),c=Math.cos(yaw);
    let target=0;
    if(site){
      const u=site.node.x-x,v=site.node.z-z,dist=Math.hypot(u,v);
      const near=1-T.MathUtils.smoothstep(dist,4.25,7.26);
      const ahead=T.MathUtils.smoothstep(-(s*u+c*v)/Math.max(dist,.001),.34,.9);
      target=(site.side||1)*near*ahead;
      if(target&&!valid(x+c*target*.82,z-s*target*.82,x,z))target=0;
    }
    shoulder=shoulder===undefined?target:T.MathUtils.lerp(shoulder,target,1-Math.exp(-dt*5.7));
    const shift=shoulder*Math.min(zoom/4.7,1);
    const tilt=T.MathUtils.clamp(pitch+.24+Math.abs(shift)*.053,-.56,1.24);
    aim.set(s*Math.cos(tilt)+c*shift*.18,Math.sin(tilt),c*Math.cos(tilt)-s*shift*.18).normalize();
    focus.set(x+c*shift*.83,y+1.35*h,z-s*shift*.83);
    let limit=(area?Math.min(3.55,zoom):zoom)*Math.max(.93,h);
    for(let d=.25;d<=limit+.2;d+=.16){
      const u=focus.x+aim.x*d,v=focus.z+aim.z*d;
      if((!valid(u,v,u,v)&&!area?.cameraApron?.(u,v))||surface(u,v)+.27>focus.y+aim.y*d){
        limit=Math.max(.1,d-.28);break;
      }
    }
    range=range===undefined?limit:Math.min(limit,range+dt*6.8);
    if(range<1.53*h)return false;
    root.visible=contact.visible=true;
    const slopeX=surface(x+.25,z)-surface(x-.25,z),slopeZ=surface(x,z+.25)-surface(x,z-.25);
    contact.rotation.set(Math.atan(slopeZ*2)-Math.PI/2,0,Math.atan(slopeX*2),'ZXY');
    contact.scale.set(.97*h,.8*h,1);
    contact.position.set(x,root.position.y+.038,z);
    camera.position.copy(focus).addScaledVector(aim,range);
    camera.lookAt(focus);
    return true;
  }
  function active(){return !!actor&&actor.index===selected;}
  return {reset,show,active,root,
    toggle(){if(!picker.hidden)choose(selected===-1?last:-1);},
    zoom(delta){zoom=T.MathUtils.clamp(zoom*Math.exp(delta*.001),2.75,7.5);refresh();}};
}
