// One set of leaves for the footpath, meadow and ridge. Large sprays
// carry the silhouette. The outer shoots add a handful of lobes up close.
// Atlas channels encode value and coverage, leaving hue to the tree.
function greenhollowPaint(sprigs){
  const atlas=document.createElement('canvas'),bark=document.createElement('canvas');
  atlas.width=2048;atlas.height=1024;bark.width=bark.height=512;
  const g=atlas.getContext('2d'),ink=bark.getContext('2d');
  let seed=31;
  function roll(){seed=seed*16807%2147483647;return seed/2147483647;}
  const grey=v=>'rgb('+[v,v,v].map(Math.round).join(',')+')';
  function leaf(x,y,a,len,w,tone){
    g.save();g.translate(x,y);g.rotate(a);
    const lean=roll()*.32-.16;
    g.transform(w,0,len*lean,len,0,0);
    for(const side of [1,-1]){
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(.39*side,.17,.96*side,.31,.79*side,.56);
      g.bezierCurveTo(1.047*side,.68,.86*side,.87,.531*side,.91);
      g.quadraticCurveTo(.27*side,1.005,.01,1);
      g.quadraticCurveTo(-.04*side,.71,.029*side,.4);
      g.lineTo(-.04*side,.22);g.closePath();
      g.fillStyle=grey(tone-side*18);g.fill();
    }
    g.fillStyle=grey(tone+38);
    g.beginPath();g.moveTo(-.02,.04);g.lineTo(.05,.35);g.lineTo(-.03,.82);
    g.lineTo(-.04,.47);g.closePath();g.fill();g.restore();
  }
  function tile(i,fn){
    // Three's canvas texture starts at the lower left.
    g.save();g.translate((i>3?1024:0)+i%2*512,i%4<2?512:0);g.beginPath();g.rect(0,0,512,512);g.clip();
    fn();g.restore();
  }
  // Use the original painted oak and the tooth-edged birch from the
  // field kit. Keep the darker gaps below the sunlit leaves. A pair of
  // different crops avoids a repeated diagonal along a whole bough.
  const half=sprigs.naturalWidth/2;
  function branch(x,y,w,h,lean=0,mirror=false,birch=false){
    g.save();g.translate(x,y);g.rotate(lean);if(mirror)g.scale(-1,1);
    g.drawImage(sprigs,birch?0:half,0,half,half,-w/2,-h/2,w,h);g.restore();
  }
  tile(0,()=>{
    // A shadowed underskirt. Keep the centre solid, then break its
    // perimeter into tapered hands visible between the forks.
    g.fillStyle=grey(126);g.beginPath();g.ellipse(255,259,116,132,.36,0,Math.PI*2);g.fill();
    branch(218,192,365,301,-.58);
    branch(340,289,314,343,1.51,true);
    branch(197,344,366,339,3.54);
  });
  tile(1,()=>branch(255,252,492,497));
  tile(4,()=>branch(254,253,488,487,.02,false,true));
  tile(6,()=>{
    branch(323,254,344,343,-.16,true);
    branch(182,265,338,404,.14);
    branch(287,195,289,302,.16,true);
  });

  // Short terminal shoots. The notches, veins and folded sunny edges
  // remain visible under a crown even when most of it is in shadow.
  function lobe(x,y,turn,length,width,tone){
    g.save();g.translate(x,y);g.rotate(turn);g.scale(width,length);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);g.beginPath();g.moveTo(-.016,.028);
      g.bezierCurveTo(.22,.18,.81,.092,.718,.262);
      g.bezierCurveTo(.642,.364,.281,.344,.614,.381);
      g.bezierCurveTo(1.18,.414,1.064,.583,.658,.604);
      g.bezierCurveTo(.48,.634,.935,.624,.823,.748);
      g.bezierCurveTo(.723,.85,.348,.771,.384,.871);
      g.quadraticCurveTo(.431,.945,0,1);g.lineTo(-.018,.391);
      const light=g.createLinearGradient(.031,.114,.391,.923);
      light.addColorStop(0,grey(tone-27+side*14));light.addColorStop(.7,grey(tone+side*13));
      light.addColorStop(1,grey(tone+15+side*11));g.fillStyle=light;g.fill();g.restore();
    }
    g.fillStyle=grey(tone+36);
    g.beginPath();g.moveTo(0,.02);g.lineTo(.036,.426);g.lineTo(0,.88);g.lineTo(-.033,.3);g.fill();
    for(const sign of [-1,1])for(const [t,r] of [[.2,.485],[.351,.685],[.56,.513]]){
      g.beginPath();g.moveTo(0,t);g.lineTo(sign*r,t+.113);g.lineTo(0,t+.031);g.fill();
    }
    g.restore();
  }
  tile(2,()=>{
    lobe(262,64, .934,252,81,134);lobe(214,64,-1.01,241,77,146);
    lobe(265,119,-.614,298,92,133);lobe(233,122,.677,316,96,164);
    lobe(246,114,-.084,354,101,178);lobe(261,65,.431,282,73,206);
    lobe(242,64,-.719,244,78,191);
  });
  // The pear mass stays in bloom at every distance. The few dimensional
  // flowers that grow from the tips are reserved for the nearest tree.
  function raceme(x,y,r){
    for(let j=0;j<13;j++){
      const a=2.39996*j,d=.228*r*Math.sqrt(j),radius=r*(.194+roll()*.161);
      g.save();g.translate(x+Math.cos(a)*d,y+Math.sin(a)*d*.73);
      g.scale(radius,radius);g.rotate(a);
      const tone=135+36*(1-j/13)+roll()*46;
      for(let k=0;k<5;k++){
        g.rotate(Math.PI*.4);g.beginPath();
        g.moveTo(0,0);g.bezierCurveTo(-.754,.35,-.42,1.23,.018,.937);
        g.bezierCurveTo(.417,1.228,.728,.402,0,0);
        g.fillStyle=grey(tone+k*4.13);g.fill();
      }
      g.beginPath();g.arc(0,0,.224,0,Math.PI*2);g.fillStyle=grey(106);g.fill();g.restore();
    }
  }
  tile(5,()=>{
    for(const p of [[104,272,61],[177,362,59],[345,348,72],[306,227,96],
      [147,181,63],[209,105,66],[376,143,41],[229,281,73]])raceme(...p);
  });
  tile(7,()=>{raceme(273,286,141);raceme(138,186,81);raceme(319,144,63);});
  const value=g.getImageData(0,0,atlas.width,atlas.height);
  for(let i=0;i<value.data.length;i+=4){
    const p=value.data;
    if(!p[i+3]||p[i]===p[i+1]&&p[i]===p[i+2])continue;
    const v=25+.582*p[i+1]+.407*p[i];
    p[i]=p[i+1]=p[i+2]=v;
  }
  g.putImageData(value,0,0);
  tile(3,()=>{
    for(let i=0;i<29;i++)leaf(254,89,(i-14)*.062,400-Math.abs(i-14)*16-roll()*63,37,131+roll()*78);
    for(let i=0;i<17;i++)leaf(248,47,(i-8)*.13,241-Math.abs(i-8)*8,31,164+roll()*55);
  });
  // Soft tapered brushstrokes, painted in cylindrical coordinates along
  // the growth direction so that the grain bends with each fork.
  ink.fillStyle=grey(158);ink.fillRect(0,0,512,512);
  for(let i=0;i<165;i++){
    const start=roll()*512,top=roll()*512,h=69+roll()*327;
    const w=i<44?7+roll()*28:1+roll()*9;
    const shade=grey(i%5===0?222+roll()*32:i%4===0?51+roll()*53:82+roll()*120);
    for(const dx of [-512,0,512])for(const dy of [0,-512]){
      ink.beginPath();
      for(const side of [-1,1])for(let j=0;j<=14;j++){
        const u=side>0?1-j/14:j/14,y=top+h*u;
        const x=start+10*Math.sin(y*.012272+start*.04909)+3*Math.sin(y*.02454-start*.02454);
        ink.lineTo(x+dx+side*w*.5*Math.sin(u*Math.PI)**1.2,y+dy);
      }
      ink.closePath();ink.fillStyle=shade;ink.globalAlpha=i<44?.78:.59;ink.fill();
    }
  }
  // Tapered splits and the pale lip of a healed knot. Leave stretches
  // of quiet bark between them. The tile wraps around each limb.
  ink.globalAlpha=.41;
  for(const [x,y,w,h] of [[83,282,8.75,63],[337,134,6,37],[426,386,4.23,23]]){
    ink.save();ink.translate(x,y);ink.rotate(-.13);
    for(const [size,tone] of [[1.37,201],[1.04,98],[.81,197],[.5,61]]){
      ink.beginPath();ink.moveTo(w*size*.57,-h*size);
      ink.bezierCurveTo(w*size*1.69,-h*size*.18,w*.67,h*size,0,h*size);
      ink.bezierCurveTo(-w*size*1.46,h*size*.09,-w*size*.76,-h*size*.51,w*size*.57,-h*size);
      ink.fillStyle=grey(tone);ink.fill();
    }
    ink.restore();
  }
  return {atlas,bark};
}
// Both the synchronous path and the worker produce these exact typed
// arrays. Transfer the buffers once and let Three use them directly.
function greenhollowBuffers(tree,level){
  const data=greenhollowMesh(tree,Math.min(2,level));
  if(level===3){
    data.next.fill(0);
    for(let i=1;i<data.next.length;i+=3)data.next[i]=3.5;
  }
  const brush=new Float32Array(data.surface.length*3);
  for(let i=0;i<data.surface.length;i++){
    brush[3*i]=data.surface[i];brush[3*i+1]=level;brush[3*i+2]=data.nextV[i];
  }
  const Index=data.surface.length>=65535?Uint32Array:Uint16Array;
  return {
    position:new Float32Array(data.pos),normal:new Float32Array(data.normal),
    color:new Float32Array(data.color),uv:new Float32Array(data.uv),
    coarseNormal:new Float32Array(data.nextNorm),coarseColor:new Float32Array(data.nextColor),
    brush,coarse:new Float32Array(data.next),index:new Index(data.index)
  };
}
function greenhollowGrove(T,land,art,foliage){
  const {atlas,bark}=greenhollowPaint(art.sprigs);
  const leaves=new T.CanvasTexture(atlas),grain=new T.CanvasTexture(bark);
  // Average colour and coverage together in the mip chain. Recover
  // the colour after sampling, so sky-facing leaves have no black rim.
  leaves.premultiplyAlpha=true;
  leaves.anisotropy=4;grain.anisotropy=4;
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  const view=new T.Vector4(),models=new Map(),sources=new Map();
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  material.alphaToCoverage=true;
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  // Share the entire deformation, including wind, with the shadow pass.
  // Keep the camera cutout out of the light's view of the tree.
  function approach(shader){
    shader.uniforms.groveView={value:view};
    shader.uniforms.leafBrush={value:leaves};
    shader.uniforms.trunkBrush={value:grain};
    shader.uniforms.groveTime=art.time;
    shader.vertexShader=`
      uniform vec4 groveView;
      uniform float groveTime;
      attribute vec3 coarse;
      attribute vec3 brush;
      attribute vec3 coarseNormal;
      attribute vec3 coarseColor;
      varying vec4 bough;
    `+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      float wood=brush.x, tier=brush.y;
      vec2 delta=instanceMatrix[3].xz-groveView.xy;
      float scale=clamp(.5+.5*length(instanceMatrix[0].xyz),.86,1.55);
      float range=length(vec3(delta,groveView.z))*groveView.w/scale;
      float fold=tier<.5?smoothstep(11.,23.,range):smoothstep(42.,78.,range);
      if(tier>2.5)fold=smoothstep(78.,103.,length(vec3(delta,groveView.z)));
    `).replace('#include <color_vertex>',`
      #include <color_vertex>
      vColor.rgb=mix(vColor.rgb,coarseColor,fold);
    `).replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      objectNormal=mix(normal,coarseNormal,fold);
    `).replace('#include <begin_vertex>',`
      vec3 transformed=mix(position,coarse,fold);
      float rustle=sin(dot(instanceMatrix[3].xz,vec2(.027,.09))+groveTime*1.19);
      if(wood>2.5){
        float breeze=sin(position.y*1.87+position.z*.46+groveTime*1.61);
        transformed.xz+=vec2(.024,.019)*rustle*breeze*(1.-smoothstep(11.,22.,range));
      }
      float tone=sin(dot(instanceMatrix[3].xz,vec2(.287,.064)));
      bough=vec4(uv.x,mix(uv.y,brush.z,fold),wood,tone);
    `);
  }
  depth.onBeforeCompile=shader=>{
    approach(shader);
    shader.fragmentShader=`
      uniform sampler2D leafBrush;
      varying vec4 bough;
    `+shader.fragmentShader.replace('#include <alphatest_fragment>',`
      if(bough.z>1.5&&texture2D(leafBrush,bough.xy).a<.45)discard;
    `);
  };
  material.onBeforeCompile=(shader,renderer)=>{
    const multisample=renderer.getContext().getContextAttributes()?.antialias;
    approach(shader);
    shader.fragmentShader=`
      uniform sampler2D leafBrush;
      uniform sampler2D trunkBrush;
      varying vec4 bough;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(bough.z>1.5){
        vec4 paint=texture2D(leafBrush,bough.xy);
        ${multisample?`
          float edge=min(.315,fwidth(paint.a)*.51);
          diffuseColor.a=smoothstep(.45-edge-.001,.45+edge+.001,paint.a);
          if(diffuseColor.a<=.0)discard;
        `:'if(paint.a<.45)discard;'}
        float value=paint.g/max(paint.a,.01);
        diffuseColor.rgb*=max(.19,1.59*value-.058);
        // Gold on the lit face of each leaf, deep olive in the folds.
        float rim=smoothstep(.57,.98,value)*smoothstep(.119,.27,diffuseColor.g);
        diffuseColor.rgb*=vec3(1.+.247*rim,1.+.064*rim,1.-.117*rim);
        diffuseColor.rgb*=vec3(1.+.147*bough.w,1.+.048*bough.w,1.-.097*bough.w);
      }else if(bough.z>-.5){
        float stroke=texture2D(trunkBrush,bough.xy).g;
        diffuseColor.rgb*=max(.32,1.67*stroke-.071);
        if(bough.z>.5){
          float v=bough.y*4.2+stroke*.74;
          float u=bough.x*3.+sin(floor(v)*76.)*4.;
          float mark=abs(fract(v)-.5)+.42*abs(fract(u)-.5);
          diffuseColor.rgb*=1.-(1.-smoothstep(.07,.18,mark))*.79*(1.-smoothstep(.2,.8,fwidth(v)));
        }
      }
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*(bough.z>1.5?.167:bough.z<-.5?.4:.071);
      #if NUM_DIR_LIGHTS > 0
        if(abs(bough.z)<.5){
          // Broad reflected warmth on the sunward shoulders and roots.
          // Let the natural shadow of the forks carry through the sheen.
          float face=smoothstep(.04,.93,dot(normal,directionalLights[0].direction));
          outgoingLight+=outgoingLight*vec3(.546,.369,.134)*face;
        }
      #endif
      #include <opaque_fragment>
    `).replace('#include <fog_fragment>',`
      // Keep a little local colour at the treeline. A solid patch of
      // clear sky blue in front of a distant ridge reads as a hole.
      #if defined(USE_FOG) && !defined(FOG_EXP2)
        float mist=smoothstep(fogNear,fogFar,vFogDepth);
        vec3 haze=mix(fogColor,fogColor*vec3(.783,.88,.855),smoothstep(.47,1.,mist));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,.955*mist);
      #else
        #include <fog_fragment>
      #endif
    `);
    foliage.sightline(shader,'bough.z>1.5');
  };
  function source(key){
    if(!sources.has(key))sources.set(key,greenhollowTree(key));
    return sources.get(key);
  }
  function arch(){
    // The arch is also a quest landmark. Retain the actual packed
    // triangles for the whole tree except the green crown above it.
    if(models.has('arch'))return models.get('arch');
    const mesh=art.load('Wolf oak').clone(),{position,color}=mesh.attributes;
    const faces=[];
    for(let i=0;i<position.count;i+=3){
      if(position.getY(i)>9&&color.getY(i)>.9*color.getX(i)&&color.getY(i)>color.getZ(i))continue;
      faces.push(i,i+1,i+2);
    }
    mesh.setIndex(faces);
    models.set('arch',mesh);
    return mesh;
  }
  function geometry(name,data){
    if(models.has(name))return models.get(name);
    if(!data)data=greenhollowBuffers(source(name.slice(2)),Number(name[1]));
    const geo=new T.BufferGeometry();
    for(const key of Object.keys(data)){
      if(key!=='index')geo.setAttribute(key,new T.BufferAttribute(data[key],key==='uv'?2:3));
    }
    geo.setIndex(new T.BufferAttribute(data.index,1));
    geo.userData.canopy=true;
    models.set(name,geo);
    return geo;
  }
  // The first willow on a walk shouldn't spend a frame building its
  // close mesh. Prepare neighbouring levels while it is still far away.
  // A teleport or a browser without workers uses the same builder inline.
  const pending=new Set();
  let worker,url,enabled=typeof Worker!=='undefined';
  function release(){
    worker?.terminate();
    if(url)URL.revokeObjectURL(url);
    worker=url=null;
    pending.clear();
  }
  function disable(){release();enabled=false;}
  function begin(){
    const code=greenhollowMesh.toString()+'\n'+greenhollowBuffers.toString()+`
      self.onmessage=({data:{name,tree}})=>{
        const data=greenhollowBuffers(tree,Number(name[1]));
        self.postMessage({name,data},Object.values(data).map(a=>a.buffer));
      };
    `;
    url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    worker=new Worker(url,{name:'Greenhollow trees'});
    worker.onmessage=({data:{name,data}})=>{
      geometry(name,data);
      pending.delete(name);
      if(!pending.size)release();
    };
    worker.onerror=worker.onmessageerror=disable;
  }
  function prepare(groups){
    if(!enabled)return;
    try{
      for(const mesh of groups.keys()){
        if(mesh[0]!=='@'||mesh[1]==='3')continue;
        const key=mesh.slice(2),level=Number(mesh[1]);
        for(const next of [level-1,level+1]){
          if(next<0||next>2)continue;
          const name='@'+next+key;
          if(models.has(name)||pending.has(name))continue;
          if(!worker)begin();
          pending.add(name);
          worker.postMessage({name,tree:source(key)});
        }
      }
    }catch(error){disable();}
  }
  function update(x,z,distance,glass){
    view.set(x,z,distance*.36,glass?.5:1);
  }
  function choose(p){
    if(!source(p.mesh)||land.zone(p.x,p.z)?.id!=='greenhollow')return;
    const scale=Math.min(1.55,Math.max(.86,.5+.5*p.size[0]));
    const d=Math.hypot(p.x-view.x,p.z-view.y,view.z)*view.w/scale;
    // A visibility batch can live for six metres of walking and 18 of
    // camera travel. Even at minimum scale it changes only AFTER the
    // last vertex has settled on its parent triangle.
    return '@'+(d<34?0:d<89?1:2)+p.mesh;
  }
  return {choose,prepare,geometry,material,depth,arch,update};
}
