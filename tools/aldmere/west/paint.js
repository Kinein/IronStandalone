// A trail occupies six metres of the floor. Paint the impressions into the
// ground material, so the rims follow slopes and never float above the mud.
function westernTracks(T){
  const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
  sheet.width=1536;sheet.height=512;
  g.fillStyle='#808080';g.fillRect(0,0,sheet.width,sheet.height);
  const hoof=new Path2D('M .013 -.108 Q .115 -.029 .083 .055 Q .066 .095 .015 .066 Z');
  const sole=new Path2D('M -.082 -.013 C -.16 -.244 .105 -.253 .098 -.089 L .079 .037 L -.061 .032 Z');
  const heel=new Path2D('M -.061 .065 L .075 .07 L .067 .147 Q .019 .193 -.066 .141 Z');
  function oval(path,x,z,u,v,a=0){
    path.moveTo(x+Math.cos(a)*u,z+Math.sin(a)*u);
    path.ellipse(x,z,u,v,a,0,Math.PI*2);path.closePath();
  }
  const paw=new Path2D('M -.086 .071 Q -.084 .046 -.021 -.004 Q .014 -.027 .07 .052 Q .095 .105 .037 .096 Q .007 .08 -.025 .098 Q -.094 .116 -.086 .071');
  for(const s of [-1,1]){
    oval(paw,s*.038,-.064,.026,.046,-s*.13);
    oval(paw,s*.098,-.019,.024,.036,-s*.41);
  }
  function impress(path){
    g.save();
    g.translate(.008,.015);
    g.strokeStyle='#c1ae95';g.lineWidth=.027;g.stroke(path);
    g.restore();
    g.strokeStyle='#5e5147';g.lineWidth=.019;g.stroke(path);
    g.fillStyle='#211c16';g.fill(path);
  }
  function step(i,x,z,turn,k,weight){
    g.save();g.translate(256+i*512,256);g.scale(512/6,512/6);
    g.translate(x,z);g.rotate(turn);g.scale(k,k);g.globalAlpha=weight;
    if(i===0){
      for(const mirror of [-1,1]){
        g.save();g.scale(mirror,1);impress(hoof);
        const spur=new Path2D();oval(spur,.09,.12,.021,.015,-.6);
        impress(spur);g.restore();
      }
    }else if(i===1)impress(paw);
    else {impress(sole);impress(heel);}
    g.restore();
  }
  // An uneven pair of hooves veers into the apple spill. A lighter trail
  // circles the wolf scrape. Boot heels lead out from behind the supplies.
  for(const p of [
    [.19,2.52,-.04,.89,.41],[-.18,2.04,-.05,1,.75],[.11,1.67,-.29,1.07,.91],
    [-.43,1.19,-.68,1.12,.88],[-.55,.76,-1.06,1.03,.96],[-1.11,.96,-1.38,1.13,.77],
    [-1.46,.46,-1.59,1.04,.6]
  ])step(0,...p);
  for(let i=0;i<8;i++){
    const t=-1.24+i*.367,r=i%2?1.69:1.41;
    step(1,r*Math.sin(t),r*Math.cos(t)-.35,Math.PI*.5-t,i%2?1.06:1.14,.91-.026*(i-3)**2);
  }
  for(let i=0;i<6;i++){
    const s=i%2?-1:1;
    step(2,s*.185-.82+i*.213,i*.595-.67,2.81+s*.155,i%2?1.07:1,.89-.069*(i-2)**2);
  }
  const sheetMap=new T.CanvasTexture(sheet);
  sheetMap.flipY=false;sheetMap.anisotropy=4;
  const transform=new T.Vector4(),slot={value:-1};
  function show(site){
    slot.value=['boar','wolf','bandit'].indexOf(site?.node.species);
    if(slot.value===0&&site.variant%2===0)slot.value=3;
    if(slot.value<0)return;
    const a=site.yaw*Math.PI/180;
    transform.set(site.x,site.z,Math.cos(a),Math.sin(a));
  }
  return {show,uniforms:{tracks:{value:sheetMap},trace:{value:transform},slot}};
}

// Decode the Blender kit once. Each model retains its local coordinates,
// per-face pigment, UV seams and material class, including the thin silk.
async function westernPaint(T,renderer,packed,groundSource,cloudSource,sprigSource){
  const n=new DataView(packed).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(packed,4,n)));
  const start=n+4;
  if(meta.format!==1)throw Error('Unknown western scenery format');
  async function jpeg(src){
    const image=new Image();
    image.src=src;
    await image.decode();
    const tex=new T.Texture(image);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate=true;
    return tex;
  }
  const grain=URL.createObjectURL(new Blob([new Uint8Array(packed,start+meta.brush[0],meta.brush[1])],{type:'image/jpeg'}));
  const sprigs=new Image();
  sprigs.src=sprigSource;
  const images=Promise.all([jpeg(grain),jpeg(groundSource),jpeg(cloudSource),sprigs.decode()]).finally(()=>URL.revokeObjectURL(grain));
  const linear=Float32Array.from({length:256},(_,i)=>new T.Color(i*0x010101).r);
  const meshes=new Map();
  function load(name){
    if(meshes.has(name))return meshes.get(name);
    const m=meta.meshes[name];
    const point=new Uint16Array(packed,start+m.p,m.n*3),faces=new Uint16Array(packed,start+m.f,m.t*3);
    const paint=new Uint8Array(packed,start+m.c,m.t*(m.uniform?3:9));
    const variety=m.mat==null?null:new Uint8Array(packed,start+m.mat,m.t);
    const pos=new Float32Array(9*m.t),rgb=new Float32Array(9*m.t),surface=new Uint8Array(3*m.t);
    const farm=!!meta.pasture.trees[name.replace(/^[~^]/,'')];
    const tree=farm||!!meta.field[name.replace(/^[~^]/,'')]?.radius||
      /^[~^]?(Oak|Apple tree|Silver birch|Woodland oak|Cedar|Elder)$/.test(name);
    const pale=tree&&name.endsWith('birch'),pine=tree&&/(?:cedar|pine|cypress)$/i.test(name);
    for(let i=0;i<faces.length;i++){
      const v=faces[i]*3,base=3*i,f=(i/3)|0,c=m.uniform?f*3:base;
      for(let j=0;j<3;j++){
        pos[base+j]=point[v+j]*m.width[j]/65535+m.lo[j];
        rgb[base+j]=linear[paint[c+j]];
      }
      if(variety)surface[i]=variety[f];
      if(name==='Southgate watch'&&surface[i]===4&&pos[base+1]>14)surface[i]=10;
      if(name==='Wayward silk')surface[i]=12;
      if(name==='Charcoal kiln'){
        const distance=Math.hypot(pos[base]*.937,pos[base+1]-.49,(pos[base+2]-1.874)*1.218);
        // Share the heat with the brick reveal and individual charred
        // logs without the cost of a new scene light at every distance.
        surface[i]=surface[i]===3?127:13+Math.round(96*Math.max(0,1-distance*.684));
      }
      if(name==='Hedgerow'||name==='FarHedgerow'){
        const t=Math.max(0,Math.min(1,(pos[base+1]-m.lo[1])/m.width[1]));
        const leaf=rgb[base+1];
        rgb[base]=.014+.103*t*t+leaf*.23;
        rgb[base+1]=.055+.153*t*t+leaf*.5;
        rgb[base+2]=.024+.015*t+leaf*.061;
      }
      // Cool the shadows at the bottom of each crown. Preserve the warm
      // green of new growth on top and the silver bark of the birches.
      if(pale&&rgb[base]>.231&&rgb[base+2]>rgb[base]*.45&&rgb[base+1]<rgb[base]*1.18){
        surface[i]=8;
      }else if(name.endsWith('Late pear')&&pos[base+1]>2.5&&rgb[base]>.52&&rgb[base+1]>rgb[base]*.52&&rgb[base+2]>rgb[base]*.21){
        surface[i]=11;
      }else if(tree&&(!name.endsWith('alder')||pos[base+1]>2.2)&&rgb[base+1]>rgb[base]*.87&&rgb[base+2]<rgb[base+1]*(pine?1.13:.77)){
        surface[i]=9;
        const height=(pos[base+1]-m.lo[1])/m.width[1];
        rgb[base]*=farm?.48+.32*height:.39+.46*height;
        rgb[base+1]*=farm?1.12+.13*height:.83+.27*height;
        rgb[base+2]=rgb[base+2]*1.12+.053*rgb[base+1];
        if(name.endsWith('Cypress')){
          rgb[base]+=.19*rgb[base+1];rgb[base+2]*=.48;
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.userData.canopy=tree;
    // The hand-laid village lanes don't carry a road profile. Mark only
    // exposed edges of their original indexed mesh before expanding faces.
    if(name.endsWith(' · Lane')){
      const edges=new Set(),rim=new Uint8Array(m.n);
      for(let f=0;f<faces.length;f+=3)for(let k=0;k<3;k++){
        const a=faces[f+k],b=faces[f+(k+1)%3],pair=Math.min(a,b)*65536+Math.max(a,b);
        if(!edges.delete(pair))edges.add(pair);
      }
      for(const pair of edges)rim[Math.floor(pair/65536)]=rim[pair%65536]=1;
      geometry.setAttribute('rim',new T.BufferAttribute(Float32Array.from(faces,i=>rim[i]),1));
    }
    geometry.setAttribute('position',new T.BufferAttribute(pos,3));
    geometry.setAttribute('color',new T.BufferAttribute(rgb,3));
    geometry.setAttribute('finish',new T.BufferAttribute(surface,1));
    if(m.uv!=null)geometry.setAttribute('uv',new T.BufferAttribute(new Uint16Array(packed,start+m.uv,m.t*6),2,true));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    meshes.set(name,geometry);
    return geometry;
  }
  const [brush,ground,clouds]=await images;
  const time={value:0},woods={value:0},west={value:0};
  // Soft contact on the ground, including the side of objects away from
  // the sun. Repaint only when entering a new patch or moving a prop.
  const shadows=document.createElement('canvas'),pens=shadows.getContext('2d');
  shadows.width=shadows.height=768;
  const shadow=new T.CanvasTexture(shadows),centre=new T.Vector2(1e6,1e6);
  shadow.flipY=false;
  const wear=document.createElement('canvas'),press=wear.getContext('2d');
  wear.width=wear.height=512;
  const bare=new T.CanvasTexture(wear);
  bare.flipY=false;
  const disk=document.createElement('canvas'),ink=disk.getContext('2d');
  disk.width=disk.height=96;
  const paintShadow=ink.createRadialGradient(48,48,0,48,48,48);
  for(const [offset,value] of [[0,1],[.3,.8],[.66,.25],[1,0]])paintShadow.addColorStop(offset,'rgba(0,0,0,'+value+')');
  ink.fillStyle=paintShadow;ink.fillRect(0,0,96,96);
  function shade(x,z,items,force,marks){
    // Quantise in world space so a contact patch already on screen
    // paints onto exactly the same texels as we enter the next patch.
    x=24*Math.round(x/24);z=24*Math.round(z/24);
    if(!force&&centre.x===x&&centre.y===z)return;
    centre.set(x,z);
    pens.setTransform(1,0,0,1,0,0);
    pens.globalAlpha=1;pens.fillStyle='#fff';pens.fillRect(0,0,768,768);
    for(const p of items){
      if(p.covered||p.grain||p.border||Math.abs(x-p.x)>65||Math.abs(z-p.z)>65||p.mesh.includes(' · ')||p.mesh==='Bridge span')continue;
      const {width:w,lo}=meta.meshes[p.mesh];
      const tree=meta.pasture.trees[p.mesh]||meta.field[p.mesh]?.radius||w[1]>5&&/oak|birch|Cedar|Elder|Apple tree/i.test(p.mesh);
      if(w[1]<.28||p.mesh==='Footprints')continue;
      pens.setTransform(6,0,0,6,384+(p.x-x)*6,384+(p.z-z)*6);
      pens.rotate(-p.yaw*Math.PI/180);
      pens.scale(p.size[0],p.size[2]);
      if(tree){
        pens.globalAlpha=.22;pens.drawImage(disk,-5.7,-5.7,11.4,11.4);
        pens.globalAlpha=.63;pens.drawImage(disk,-1.7,-1.7,3.4,3.4);
      }else{
        pens.globalAlpha=w[1]>1.2?.54:.38;
        pens.drawImage(disk,lo[0]-.37,lo[2]-.37,w[0]+.74,w[2]+.74);
      }
    }
    shadow.needsUpdate=true;
    press.setTransform(1,0,0,1,0,0);
    press.globalAlpha=1;press.fillStyle='#fff';press.fillRect(0,0,512,512);
    for(const m of marks){
      if(Math.abs(x-m.x)>70||Math.abs(z-m.z)>70)continue;
      press.setTransform(4,0,0,4,256+(m.x-x)*4,256+(m.z-z)*4);
      press.rotate(-m.yaw*Math.PI/180);
      press.globalAlpha=m.strength;
      press.drawImage(disk,-m.w,-m.d,2*m.w,2*m.d);
    }
    bare.needsUpdate=true;
  }
  const paint=new T.MeshLambertMaterial({vertexColors:true,map:brush});
  const distant=new T.MeshLambertMaterial({vertexColors:true});
  // The smaller chambers extend past the authored centre floor. Give their
  // slabs one continuous stone surface, including at tunnel junctions.
  const shale=new T.MeshLambertMaterial({color:0x645763});
  shale.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:ground};
    shader.vertexShader='varying vec2 rock;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nrock=(modelMatrix*vec4(position,1.)).xz;');
    shader.fragmentShader='uniform sampler2D grain; varying vec2 rock;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=rock*mat2(.866,.5,-.5,.866);
        vec2 a=abs(fract(p*.123)*2.-1.), b=abs(fract(rock*.067)*2.-1.);
        float patina=texture2D(grain,.006+a*.488).g+texture2D(grain,.006+b*.488).g;
        diffuseColor.rgb*=.41+1.32*patina+.1*cos(p.y*2.7+sin(p.x*.88));
      `);
  };
  // A single draw can include enamel, candle wicks, silk and several metals.
  // Numbers correspond to MATERIALS in export.py.
  paint.onBeforeCompile=shader=>{
    shader.uniforms.seconds=time;
    shader.vertexShader='attribute float finish; varying float coating; uniform float seconds;\n'+shader.vertexShader
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        coating=finish;
        // The metal fittings and mast stay still. The free edge of the
        // pennant trails the wind, with a much smaller fold at the lacing.
        if(finish>12.5){
          float t=seconds*6.37+position.z*7.;
          if(finish>114.)transformed.y+=.018*sin(t+position.x*9.);
        }else if(finish>11.5){
          float t=seconds*3.67-position.x*3.012;
          float span=smoothstep(1.59,4.27,position.x);
          transformed.z+=span*(.114*sin(t*.71)-.109*cos(t*.817));
          transformed.y+=span*(.129*sin(t)+.146*cos(.594*t));
          coating=5.;
        }else if(finish>9.5){
          float t=seconds*3.43-position.x*1.98;
          float span=smoothstep(.03,3.86,position.x);
          transformed.z+=span*(.322*sin(t)+.186*sin(t*.71+.31*position.y));
          transformed.y+=span*.136*cos(.573*t);
          coating=4.;
        }`);
    shader.fragmentShader='varying float coating; uniform float seconds;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        float glint=max(0.,dot(normal,normalize(vec3(-.25,.84,.42)+normalize(vViewPosition))));
        if(coating>12.5){
          float flicker=.973+.119*sin(seconds*11.1)+.143*cos(seconds*6.1+coating*.022);
          float gain=max(0.,(coating-13.)/96.);
          if(coating>114.)outgoingLight=diffuseColor.rgb*flicker*2.35;
          else outgoingLight+=vec3(.967,.136,.013)*gain*gain*gain*flicker;
        }else if(coating>.5 && coating<2.5) {
          vec3 shine=coating>1.5?vec3(1.,.51,.19):vec3(.71,.81,.94);
          outgoingLight+=shine*(.066*rim+.38*pow(glint,26.));
        } else if(coating>2.5 && coating<3.5) {
          outgoingLight+=diffuseColor.rgb*(2.5+.23*sin(seconds*9.));
        } else if(coating>4.5 && coating<6.5) {
          outgoingLight+=vec3(.6,.81,1.)*(.225*rim*rim+.087*pow(glint,11.));
          if(coating>5.5)outgoingLight+=diffuseColor.rgb*.56;
        } else if(coating>6.5) {
          outgoingLight+=diffuseColor.rgb*(.28+rim*.36)+vec3(.04,.081,.099)*pow(glint,16.);
        }
        #include <opaque_fragment>`);
  };
  // A seamless patch of embedded gravel. The darker lower plane gives each
  // chipped stone a lip without adding thousands of colliders to the road.
  function roadBed(){
    const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
    sheet.width=sheet.height=1024;
    g.fillStyle='#808080';g.fillRect(0,0,1024,1024);
    for(let i=0;i<5800;i++){
      const pebble=i>=4580,fleck=i<3500;
      const x=hash(i,8)*1024,y=hash(271,i)*1024;
      const r=fleck?1+hash(i,11)*3:pebble?1.8+Math.pow(hash(i,435),4)*13:3+hash(i,216)*24;
      const turn=hash(i,73)*Math.PI,c=Math.cos(turn),s=Math.sin(turn);
      const h=pebble?.41+hash(89,i)*.41:.13+hash(i,43)*.49;
      const path=new Path2D();
      for(let j=0;j<7;j++){
        const a=j*6.283/7,w=r*(.67+hash(i,j+177)*.46);
        path.lineTo(w*Math.cos(a),w*Math.sin(a)*h);
      }
      path.closePath();
      const shade=hash(i,91);
      for(const u of [x,x<512?x+1024:x-1024])for(const v of [y,y<512?y+1024:y-1024]){
        if(u< -34||u>1058||v< -34||v>1058)continue;
        if(pebble){
          g.setTransform(c,s,-s,c,u+r*.09,v+r*.22);
          g.fillStyle='#4e4541';g.fill(path);
          g.setTransform(c,s,-s,c,u,v);
          g.fillStyle=shade<.43?'#726d6b':shade<.76?'#a69986':'#bdb3a2';g.fill(path);
          g.setTransform(c*.81,s*.81,-s*.75,c*.75,u-r*.09,v-r*.16);
          g.fillStyle='#fff0d73e';g.fill(path);
        }else{
          g.setTransform(c,s,-s,c,u,v);
          g.fillStyle=shade<.5?'#5e525024':'#bfbaa423';g.fill(path);
        }
      }
    }
    const tex=new T.CanvasTexture(sheet);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return tex;
  }
  const gravel=roadBed(),imprints=westernTracks(T);
  function groundPaint(kind){
    const onRoad=kind==='road',lane=kind==='lane';
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:onRoad?T.DoubleSide:T.FrontSide,
      polygonOffset:onRoad||lane,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    mat.customProgramCacheKey=()=>kind;
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{turf:{value:ground},woods,west,contact:{value:shadow},centre:{value:centre}});
      if(!onRoad&&!lane)Object.assign(shader.uniforms,{bare:{value:bare}},imprints.uniforms);
      if(onRoad||lane)shader.uniforms.gravel={value:gravel};
      const profile=onRoad?'varying vec4 ribbon;':lane?'varying float laneRim;':'';
      shader.vertexShader=profile+'varying vec3 field;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        ${onRoad?'ribbon=roadProfile;':lane?'laneRim=rim;':''}
        vec4 fieldVertex=vec4(position,1.);
        #ifdef USE_INSTANCING
          fieldVertex=instanceMatrix*fieldVertex;
        #endif
        field=(modelMatrix*fieldVertex).xyz;`);
      if(onRoad)shader.vertexShader='attribute vec4 roadProfile;\n'+shader.vertexShader;
      if(lane)shader.vertexShader='attribute float rim;\n'+shader.vertexShader;
      shader.fragmentShader=profile+`
        uniform sampler2D turf,contact,gravel,bare,tracks;
        uniform vec4 trace;
        uniform float slot;
        uniform vec2 centre;
        uniform float woods,west;
        varying vec3 field;
        float splotch(vec2 q){
          vec2 b=floor(q),p=fract(q);
          p=p*p*(3.-2.*p);
          vec4 v=dot(b,vec2(59.371,23.271))+vec4(0.,59.371,23.271,82.642);
          v=fract(sin(v)*7179.19);
          return mix(mix(v.x,v.y,p.x),mix(v.z,v.w,p.x),p.y);
        }
        vec3 tile(vec2 q,vec2 origin){
          vec2 uv=1.-abs(fract(q*.5)*2.-1.);
          return textureGrad(turf,origin+uv*.489+.0055,dFdx(q)*.489,dFdy(q)*.489).rgb;
        }
        vec3 paintPatch(vec2 q,vec2 origin){
          vec2 p=q*mat2(.962,.275,-.275,.962);
          vec3 a=tile(p,origin);
          vec3 b=tile(mat2(.62,.722,-.722,.62)*p+.35,origin);
          return mix(a,b,smoothstep(.22,.74,.5+.28*sin(p.x*3.13)+.27*cos(p.y*3.47)+.32*(a.g-b.g)));
        }
        `+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 uv=field.xz;
          float dapple=sin(uv.x*1.36+uv.y*.97)*cos(uv.y*.65)+.65*cos(uv.y*2.39-uv.x*.77);
          float dry=splotch(uv*.11);
          ${onRoad||lane?`
            vec3 soil=paintPatch(uv*.323,vec2(0.));
            float scuff=splotch(uv*1.52);
            float grain=splotch(uv*7.4);
            vec2 gravelUV=uv*mat2(.912,.41,-.41,.912)*.142;
            vec3 stone=texture2D(gravel,gravelUV).rgb;
            vec3 fines=texture2D(gravel,uv*.306).rgb;
            vec3 dirt=(.63+soil*1.11)*(.69+.26*dry+.22*scuff+.16*grain);
            dirt*=vec3(.88,.96,1.08)*(1.+(fines-.5)*.84+(stone-.5)*(.85+.91*scuff));
            diffuseColor.rgb*=mix(vec3(1.),dirt,${lane?'1.':'west'});
          `:`
            vec3 grass=paintPatch(uv*.357,vec2(.5,0.));
            vec3 soil=tile(uv*.346,vec2(0.));
            vec3 tint=mix(grass*vec3(1.33,1.34,2.1),soil*vec3(.72,1.18,.74),woods*.72);
            diffuseColor.rgb*=mix(vec3(1.),.531+tint*1.55+.047*dapple,west);
            diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.48,.72,.68),vec3(1.18,1.,.86),
              smoothstep(.16,.91,dry*.56+splotch(uv*.047)*.53)),west);
            vec2 groundUV=(uv-centre)/128.;
            float use=1.-texture2D(bare,groundUV+.5).r;
            float worn=smoothstep(.12,.79,use*(.39+1.23*splotch(uv*2.7)+.4*splotch(uv*8.)));
            vec3 trampled=mix(vec3(.182,.089,.036),vec3(.077,.058,.039),woods);
            diffuseColor.rgb=mix(diffuseColor.rgb,trampled*(.54+soil*2.25),
              worn*(1.-smoothstep(.31,.48,max(abs(groundUV.x),abs(groundUV.y)))));
            if(slot>=0.){
              vec2 p=uv-trace.xy;
              vec2 local=mat2(trace.z,trace.w,-trace.w,trace.z)*p/6.;
              if(max(abs(local.x),abs(local.y))<.493){
                if(slot==3.)local.x=-local.x;
                vec2 printUV=vec2((local.x+.5+mod(slot,3.))/3.,local.y+.5);
                vec3 imprint=texture2D(tracks,printUV).rgb-vec3(.502);
                diffuseColor.rgb*=1.+1.97*imprint;
              }
            }
          `}
          ${lane?`
            float margin=laneRim+.66*(grain-.5)+.46*(scuff-.5);
            if(margin>.79)discard;
            diffuseColor.rgb*=mix(vec3(.94,.93,.91),vec3(.39,.66,.29),smoothstep(.1,.94,margin));
          `:''}
          ${onRoad?`
            // Wheel ruts are measured in metres so they stay narrow on a
            // broad road. A footpath has a single worn strip instead.
            float lateral=ribbon.x+.077*sin(.58*ribbon.z)+.19*(dry-.5)+.067*(scuff-.5);
            float across=abs(lateral);
            float rut=across-.81+.037*sin(.95*ribbon.z+3.*lateral)+.049*(grain-.5);
            float wheels=(1.-smoothstep(.03,.159,abs(rut)))*(1.-ribbon.y);
            float lip=(1.-smoothstep(.01,.08,abs(rut-.148)))*(1.-ribbon.y);
            float wear=1.-smoothstep(.09,.76,mix(abs(rut),across,ribbon.y));
            float ridge=1.-smoothstep(.05,.69,across);
            float ragged=abs(ribbon.w)+.24*(scuff-.5)+.27*(grain-.5)+.24*(dry-.5);
            float edge=smoothstep(.52,.97,ragged);
            float groove=smoothstep(.22,.74,.51*scuff+.3*dry+.19*grain);
            float dust=.79+.32*wear+(.22*lip-.51*wheels)*(.19+.83*groove);
            float moss=clamp(edge*.91+ridge*(1.-ribbon.y)*smoothstep(.36,.75,scuff*.53+dry*.47)*.91,0.,1.);
            vec3 verge=mix(vec3(.39,.61,.17),vec3(.26,.64,.31),woods);
            diffuseColor.rgb*=mix(vec3(1.),dust*mix(vec3(1.),verge,moss),west);
            if(west>.5 && ragged>.941)discard;
          `:''}
          vec2 offset=(uv-centre)/128.;
          float shaded=texture2D(contact,offset+.5).r;
          diffuseColor.rgb*=1.-(1.-shaded)*(1.-smoothstep(.27,.477,max(abs(offset.x),abs(offset.y))));
        `);
    };
    return mat;
  }
  const river=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  river.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{seconds:time,west});
    shader.vertexShader='varying vec3 flow;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n flow=position;');
    shader.fragmentShader='varying vec3 flow;uniform float seconds,west;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=flow.xz;
      float w=sin(uv.y*2.3+seconds*1.3+sin(uv.x*.93))*cos(uv.x*.76-uv.y*3.2+seconds*.74);
      float rim=1.-normalize(cameraPosition-flow).y;
      diffuseColor.rgb+=west*(vec3(.02,.048,.045)*w+smoothstep(.88,.96,w)*vec3(.24,.25,.23)
                        +vec3(.22,.20,.27)*rim*rim);
    `);
  };
  const floor=groundPaint('floor'),road=groundPaint('road'),lane=groundPaint('lane');
  function material(key){
    return key.endsWith(' · Lane')?lane:meta.meshes[key].uv==null?distant:paint;
  }
  const pasture=westernPasturePaint(T,ground,gravel,shadow,centre);
  pasture.bind(floor);pasture.bind(road,true);pasture.bind(lane,true);
  return {meta,material,load,floor,road,river,woods,west,time,clouds,shade,shale,imprints,pasture,sprigs};
}
