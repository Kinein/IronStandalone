const StonegraveCourt=(()=>{
"use strict";
const {me,ho,Oa,Eo,WalkBuilder,walkTau,walkArch,banner,walkLantern,walkFir,walkKeep,
  wl,bl,or,Po,Rt,bi,we,dn,_t,Oe,be,A,fn}=StonegraveField;
const {smashReach,smashArc,sweepReach,bladeMoves}=Stonegrave;
// A flat, bounded court keeps every starting distance identical. The ruins
// are beyond the camera's maximum travel, so a roll never hides the player.
function buildStonegraveCourt(g){
  const scene=g.scene;
  scene.background=new me(0xacc5cc);scene.fog=new ho(0xacc5cc,16,76);
  const sun=new Oa(0xffdfb1,2.4);
  sun.position.set(-16,23,13);sun.castShadow=true;
  const shadow=sun.shadow;
  shadow.mapSize.set(2048,2048);shadow.bias=-.00036;shadow.normalBias=.025;
  Object.assign(shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:75});
  shadow.camera.updateProjectionMatrix();
  const rim=new Oa(0xbde4ff,.85);rim.position.set(6,5,-12);
  scene.add(sun,sun.target,rim,new Eo(0xe4f6ff,0xd7b9ac,1.48));
  const stone=["#535960","#656971","#717779","#686c74","#62626b"];
  const snow="#cfdae2",gold="#c09a5a";
  const b=new WalkBuilder(g,{x:0,z:0,base:0,yaw:0,name:"Stonegrave Court"});
  b.ground=()=>0;
  b.wall=draw=>draw();
  const point=(r,a,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  function band(inner,outer,y,color,n=96,gap=0,offset=0){
    for(let i=0;i<n;i++){
      const a=i*walkTau/n+offset,d=a+walkTau/n-gap;
      b.face(Array.isArray(color)?b.pick(color):color,point(inner,a,y),point(outer,a,y),point(outer,d,y),point(inner,d,y));
    }
  }
  b.on("ground",()=>{
    b.box("#373937",0,-.17,0,29,.28,29);
    for(let j=0;j<16;j++){
      const radius=.89*j;
      band(radius,radius+.869,0,stone,Math.max(24,4*j),.021/(radius+.5),j*.43);
    }
    for(const radius of [1.73,5.25,12.4,13.3])band(radius,radius+.055,.009,gold);
    band(12.54,13.21,.007,"#313d48",64,.005);
    for(let i=0;i<32;i++){
      const a=i*walkTau/32;
      b.face(gold,point(12.6,a,.015),point(12.89,a+.042,.015),point(13.16,a,.015),point(12.89,a-.042,.015));
      if(i%4===0){
        b.face("#a49574",point(.1,a,.011),point(1.33,a+.22,.011),point(i%8?3.5:5,a,.011),point(1.33,a-.22,.011));
      }
    }
    band(14,79,-.025,snow);
  });
  for(let i=0;i<64;i++){
    const a=walkTau*i/64;
    b.at(14.55*Math.sin(a+.16),0,14.55*Math.cos(a+.16),a+.16,()=>{
      b.box("#575660",0,.15,0,1.41,.4,1.1);
      b.box("#b6c1cc",0,.38,0,1.36,.1,1.09);
      if(i%4===0){
        b.loft("#43404a",[[0,.4,0,.37],[0,1.12,0,.26],[0,1.21,0,.44],[0,1.32,0,.4]],8);
        b.on("glow",()=>b.gem("#ffac48",0,1.44,0,.26,.42,.26));
        b.bulb(0,1.61,0,2);
      }
    });
  }
  for(let i=0;i<8;i++){
    const a=i*walkTau/8;
    b.at(26*Math.sin(a),0,26*Math.cos(a),a+Math.PI,()=>{
      for(let j=-1;j<=1;j++){
        walkArch(b,6*j,4.7,0,2.38,1.7,.62,stone);
        if(!j)continue;
        b.box("#4b4c53",6*j,2.31,-.5,4.9,4.8,1);
        banner(b,6*j,5.95,.2,4.6);
      }
      for(const x of [-9,-3,3,9]){
        for(let j=0;j<7;j++)b.box(b.pick(stone),x,.34+.68*j,0,1.23,.665,1.67);
        b.box("#aaa395",x,4.68,0,1.46,.24,1.9);
        b.box(snow,x,4.83,0,1.49,.12,1.95);
        walkLantern(b,x,3.8,1,1.62);
      }
    });
  }
  for(let i=0;i<135;i++){
    const a=b.random(0,walkTau),r=b.random(29,55);
    walkFir(b,Math.sin(a)*r,Math.cos(a)*r,b.random(6,18));
  }
  for(let i=0;i<46;i++){
    const a=b.random(0,walkTau),r=b.random(17,24);
    b.rock("#697181",Math.sin(a)*r,-.15,Math.cos(a)*r,b.random(.4,2.1),b.random(.4,2.2),1.2,snow);
    b.rock("#4d5562",Math.sin(a)*58,-1,Math.cos(a)*58,11,b.random(10,32),10,snow);
  }
  walkKeep(b,7,43,2.5);
  b.finish();
}

function stonegraveEffects(g){
  const {scene,fx}=g,scale={value:1};
  fx.trails=new wl(scene);fx.ring=new bl(scene,g.gen);
  fx.parts=new or(scene,scale);fx.dust=new or(scene,scale,620,Po);
  const material=(color,opacity)=>new Rt({color,opacity,transparent:true,side:bi,depthWrite:false});
  function strip(from,to,angle,mat,y){
    const pts=[];
    const pt=(i,d)=>[d*Math.sin(angle*(i/32-1)),y,d*Math.cos(angle*(i/32-1))];
    for(let i=0;i<64;i++)pts.push(...pt(i,from),...pt(i,to),...pt(i+1,to),...pt(i+1,to),...pt(i+1,from),...pt(i,from));
    const geo=new Oe();geo.setAttribute("position",new be(pts,3));
    const mesh=new we(geo,mat);mesh.renderOrder=4;return mesh;
  }
  const fan=new _t(),fill=material(0xff4821,.4),border=material(0xffd69a,.98);
  fan.add(strip(0,smashReach,smashArc,fill,.04),strip(smashReach-.09,smashReach,smashArc,border,.05));
  for(const sign of [-1,1]){
    const edge=new we(new dn(.065,.012,smashReach),border);
    edge.rotation.y=sign*smashArc;
    edge.position.set(Math.sin(edge.rotation.y)*smashReach/2,.055,Math.cos(smashArc)*smashReach/2);
    fan.add(edge);
  }
  const shock=strip(.86,1,Math.PI,material(0xffbd73,.9),.056);
  const ward=strip(.89,1,1.2,material(0x7dffed,.94),.09);
  const wheel=new _t();
  wheel.add(strip(0,sweepReach,Math.PI,fill,.04),strip(sweepReach-.1,sweepReach,Math.PI,border,.055));
  const wave=strip(.94,1,Math.PI,material(0xffcc79,.95),.12);
  const slash=strip(.89,1,1.08,material(0xffdf8d,.8),0);
  const defense=strip(.91,1,Math.PI,material(0x82fbe8,.8),0);
  scene.add(fan,wheel,wave,slash,defense,shock,ward);
  // Keep the sword guide hollow so it never obscures the enemy's telegraph.
  const guides=Object.entries(bladeMoves).map(([id,move])=>{
    const root=new _t(),line=material(0x83dcff,.9);
    root.add(strip(.975,1,move.arc,line,0));
    for(const angle of [-move.arc,0,move.arc]){
      const length=angle ? .17 : .09;
      const mark=new we(new dn(.018,.004,length),line);
      mark.rotation.y=angle;
      mark.position.set(Math.sin(angle)*(1-length/2),0,Math.cos(angle)*(1-length/2));
      mark.renderOrder=5;
      root.add(mark);
    }
    scene.add(root);
    return {root,line,id,move};
  });
  const pulse=(mesh,life,at,radius)=>{
    mesh.position.copy(at);mesh.visible=true;
    mesh.userData={age:0,life,radius};
  };
  const cues=(event,unit)=>{
    const p=g.player;
    if(event==="spawn"){
      pulse(wave,.46,unit.pos,2.4);
      fx.parts.burst(unit.pos,38,[1,.69,.22],{speed:3,size:.13,life:.65,dir:[0,1,0]});
    }
    if(event==="wall"||event==="rush"){
      pulse(wave,.42,p.pos,event==="rush"?1.5:3.3);
      fx.parts.burst(p.pos,36,[1,.71,.22],{speed:3,size:.13,life:.59,dir:[0,1,0]});
    }
    if(event==="finish"||event==="critical"){
      pulse(slash,.19,p.pos,2.1);
      slash.position.y=1.13;
      slash.rotation.set(-.19,p.yaw,.26,"YXZ");g.shake(.18);
    }
    if(event==="guard"){
      pulse(defense,.21,p.pos,.96);
      defense.position.y=1.19;
      defense.position.x+=Math.sin(p.yaw)*.65;defense.position.z+=Math.cos(p.yaw)*.65;
      defense.rotation.set(Math.PI/2,p.yaw,0,"YXZ");
    }
    if(event==="commit"){
      const tip=unit.gear.main?.userData.tip;
      if(tip)fx.parts.burst(tip.getWorldPosition(new A()),12,[1,.53,.2],{speed:2,size:.11,life:.27});
    }
  };
  const gate=strip(.9,1,Math.PI,material(0xffc15c,.83),.065);
  gate.visible=false;scene.add(gate);
  // Each living wolf in the gate wave maintains its own visible bond.
  const bonds=[0,1].map(()=>{
    const beam=new we(new dn(.052,.052,1),material(0x71f8fe,.83));
    beam.visible=false;scene.add(beam);return beam;
  });
  const halo=strip(.94,1,Math.PI,material(0x71f8fe,.92),.081);
  scene.add(halo);
  let impactAge=2,shake=0;
  const weather=fn(246);
  let flakes=0;
  g.shake=n=>{shake=Math.max(shake,Math.min(.11,n*.38));};
  g.impact=(m,missed)=>{
    if(m.smash.sweep){
      pulse(wave,.31,m.pos,sweepReach);
      g.shake(.16);g.signal("maul",m);
      for(let i=0;i<32;i++){
        const a=i*walkTau/32;
        fx.dust.emit(m.pos.x+3*Math.sin(a),.12,m.pos.z+3*Math.cos(a),Math.sin(a)*3,.88,Math.cos(a)*3,.87,.79,.64,.59,.46,.39,-1,.4);
      }
      return;
    }
    g.signal("ground",m);
    impactAge=0;shock.position.copy(m.pos);
    shock.position.x+=Math.sin(m.yaw)*2.5;shock.position.z+=Math.cos(m.yaw)*2.5;
    shock.material.color.set(missed?0xffdc98:0xff6939);
    g.shake(missed?.18:.34);
    fx.dust.burst(shock.position,42,[.86,.8,.71],{speed:5,size:.72,life:.67,dir:[0,.48,0]});
    fx.parts.burst(shock.position,48,[1,.65,.3],{speed:7,size:.19,life:.46,dir:[0,.55,0]});
    if(missed)m.anim.hitStop(.09);
  };
  g.guardImpact=(p,m)=>{
    g.signal("guard",p);
    const point=p.pos.clone().lerp(m.pos,.34);point.y=1.2;
    fx.parts.burst(point,42,[.48,1,.95],{speed:5,size:.21,life:.4,dir:[0,.4,0]});g.shake(.15);
  };
  return {
    cues,
    resize(height){scale.value=height/(2*Math.tan(g.camera.fov*Math.PI/360));},
    reset(){
      for(const {mesh} of fx.trails.map.values()){mesh.removeFromParent();mesh.geometry.dispose();}
      fx.trails.map.clear();fx.dust.update(3);fx.parts.update(3);
      for(const mesh of [wave,slash,defense])mesh.visible=false;
      impactAge=2;shake=0;
    },
    update(dt){
      const p=g.player,m=g.boss,a=m?.smash;
      g.timeU.value+=dt;
      // Light snow stays out of the hit flash and target highlights.
      flakes+=dt*28;
      while(flakes>=1){
        const x=weather()*34-17,z=weather()*34-17;
        fx.dust.emit(x,2+weather()*7,z,.35,-.84,.12,.91,.98,1,.68,.054,3.8,0,0);
        flakes--;
      }
      g.walkFeet?.value.copy(p.pos);
      fx.trails.update();fx.parts.update(dt);fx.dust.update(dt);
      fx.ring.update(p.target,g.locked?"#ffcd68":"#8affec",g.time);
      const swing=g.semi?.committed;
      for(const {root,line,id,move} of guides){
        root.visible=!!g.semi&&!g.finished&&p.rollT<0&&id===(swing?.id??"cut");
        if(!root.visible)continue;
        const yaw=swing?.yaw??g.yaw;
        root.position.copy(p.pos);root.position.y+=.087;
        root.rotation.y=yaw;
        root.scale.setScalar(g.semi.reach(move));
        const ready=g.semi.pick(move,yaw);
        line.color.set(swing&&move.cost?0xffd686:ready?0x69edff:0xcedfe9);
        line.opacity=ready||swing ? .94 : .54;
      }
      const links=g.protectedBy();
      halo.visible=!!links.length;
      if(halo.visible){halo.position.copy(m.pos);halo.scale.setScalar(1.48+.08*Math.sin(6*g.time));}
      bonds.forEach((beam,i)=>{
        const wolf=links[i];beam.visible=!!wolf;
        if(!wolf)return;
        const to=m.pos.clone();to.y+=1.38;
        const from=wolf.pos.clone();from.y+=.74;
        beam.position.copy(from).lerp(to,.5);beam.scale.z=from.distanceTo(to);
        beam.lookAt(to);
        beam.material.opacity=.69+.2*Math.sin(10*g.time);
      });
      const next=g.arrivals[0];
      gate.visible=!!next&&next.time-g.time<2.5;
      if(gate.visible){
        gate.position.set(next.x,0,next.z);
        gate.scale.setScalar(1.05+.19*Math.sin(g.time*9));
      }
      fan.visible=!!a&&!a.fired&&!a.sweep;
      wheel.visible=!!a&&!a.fired&&!!a.sweep;
      if(fan.visible||wheel.visible){
        wheel.position.copy(m.pos);
        fan.position.copy(m.pos);fan.rotation.y=m.yaw;
        fill.color.set(a.locked?0xff3215:0xff9a27);
        fill.opacity=(a.sweep?.12:.21)+.36*a.t/a.impact;
        border.color.set(a.locked?0xffedb5:0xffae41);
      }
      ward.visible=g.bracing()||g.wallUntil>g.time;ward.position.copy(p.pos);ward.rotation.y=p.yaw;
      for(const mesh of [wave,slash,defense]){
        if(!mesh.visible)continue;
        const u=mesh.userData,t=(u.age+=dt)/u.life;
        if(t>=1){mesh.visible=false;continue;}
        mesh.scale.setScalar(u.radius*(1-.83*(1-t)**3));mesh.material.opacity=.87*(1-t);
      }
      if(g.rush||g.wallUntil>g.time&&weather()<dt*12){
        fx.dust.emit(p.pos.x,.16,p.pos.z,0,1.7,0,1,.62,.18,.72,g.rush?.47:.12,.5,0,.4);
      }
      impactAge+=dt;shock.visible=impactAge<.42;
      shock.scale.setScalar(.3+impactAge*6);shock.material.opacity=Math.max(0,1-impactAge/.42);
      shake*=Math.exp(-dt*13);
      if(shake>.001&&!g.reducedMotion){g.camera.position.x+=Math.sin(g.time*107)*shake;g.camera.position.y+=Math.cos(g.time*86)*shake;}
    }
  };
}
// Short, locally synthesized cues use the animation and contact events.
// The audio context is created by a gesture and never needed for headless play.
function stonegraveSound(){
  let ctx,master,noise,muted=false;
  const rng=fn(9148);
  function enable(){
    if(muted||!window.AudioContext)return;
    try{
      if(!ctx){
        ctx=new AudioContext();
        const limiter=ctx.createDynamicsCompressor();
        master=ctx.createGain();master.gain.value=.42;
        master.connect(limiter);limiter.connect(ctx.destination);
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=rng()*2-1;
      }
      if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    }catch{muted=true;}
  }
  function voice(hz,end,life,volume,delay=0,air=false){
    const t=ctx.currentTime+delay,env=ctx.createGain();
    let source,tone;
    if(air){
      source=ctx.createBufferSource();source.buffer=noise;
      const filter=ctx.createBiquadFilter();filter.type="bandpass";filter.Q.value=.74;
      source.connect(filter);filter.connect(env);tone=filter.frequency;
    }else{
      source=ctx.createOscillator();source.connect(env);tone=source.frequency;
    }
    const peak=t+Math.min(.042,life*(air?.23:.045));
    tone.setValueAtTime(hz,t);tone.exponentialRampToValueAtTime(end,t+life);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,peak);
    env.gain.exponentialRampToValueAtTime(.0001,t+life);
    env.connect(master);source.start(t);source.stop(t+life+.01);
  }
  function play(event){
    if(!master||muted)return;
    const pitch=.95+rng()*.1;
    const thud=(low=48,vol=.58)=>{voice(155*pitch,low,.34,vol);voice(780,140,.18,vol,0,true);};
    const ring=(root,vol)=>[1,1.49,2.38,3.8].forEach((ratio,i)=>{
      const h=root*ratio;voice(h*1.013,h,.54-i*.075,vol/(i+1),.012);
    });
    switch(event){
      case "blade":voice(420,4200*pitch,.24,.31,.035,true);break;
      case "maul":voice(200,1140,.46,.39,.11,true);break;
      case "roll":case "rush":voice(1250,180,.46,.34,0,true);break;
      case "hit":thud(74,.43);ring(712*pitch,.074);break;
      case "critical":case "finish":thud(38);ring(499*pitch,.18);break;
      case "hurt":thud(42);voice(207,73,.23,.21);break;
      case "sweep":case "smash":voice(82,134,.86,.27);voice(180,960,.81,.39,0,true);break;
      case "commit":voice(540,3700,.41,.42,0,true);break;
      case "ground":thud(29,.72);voice(380,68,.76,.9,0,true);break;
      case "block":ring(425*pitch,.21);thud(78,.34);break;
      case "guard":ring(883,.35);ring(1321,.16);voice(5300,700,.23,.55,0,true);break;
      case "spawn":voice(140,67,.48,.28);voice(98,49,.55,.3);break;
      case "order":voice(660,500,.13,.12);break;
      case "ready":voice(660,660,.2,.11);voice(990,990,.26,.1,.07);break;
      case "wall":voice(146,220,.71,.21);voice(220,330,.68,.17);thud();break;
      case "victory":case "defeat":{
        const notes=event==="victory"?[220,330,440,554,660]:[220,196,147,110];
        notes.forEach((f,i)=>{voice(f,f,1.1,.22,i*.13);voice(2*f,f*2,1.04,.073,i*.13);});
      }
    }
  }
  return {enable,play,toggle(){
    muted=!muted;
    if(!muted)enable();
    if(master)master.gain.setTargetAtTime(muted?0:.42,ctx.currentTime,.012);
    return muted;
  }};
}

return {build:buildStonegraveCourt,effects:stonegraveEffects,sound:stonegraveSound};
})();
