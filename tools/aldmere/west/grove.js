// Paint in groups, not confetti. The same four masks are used across
// every broadleaf. Values are light and shade, not a second green tint.
function greenhollowPaint(){
  const atlas=document.createElement('canvas'),bark=document.createElement('canvas');
  atlas.width=atlas.height=1024;bark.width=bark.height=512;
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
  function spray(x,y,a,r,tone,n){
    g.save();g.translate(x,y);g.rotate(a);
    for(let i=n;i>=0;i--){
      for(const sign of i?[1,-1]:[1]){
        const t=sign*i/n;
        const h=r*(.93-.27*Math.abs(t)+roll()*.16);
        leaf(-t*r*.25,0,t*(.83+roll()*.27),h,h*(.21+roll()*.12),tone+roll()*55-26);
      }
    }
    g.restore();
  }
  function tile(i,fn){
    // Three's canvas texture starts at the lower left.
    g.save();g.translate(i%2*512,i<2?512:0);g.beginPath();g.rect(0,0,512,512);g.clip();
    fn();g.restore();
  }
  tile(0,()=>{
    g.fillStyle=grey(137);g.beginPath();g.arc(256,256,174,0,Math.PI*2);g.fill();
    for(let i=0;i<26;i++){
      const a=i*2.4,r=151*Math.sqrt(1-i/26);
      spray(256+Math.sin(a)*r,256+Math.cos(a)*r,-a,84+roll()*29,139+roll()*49,3);
    }
  });
  // Fruiting shoots turn out of the crown at different angles. Use
  // broad outer leaves and a few shorter pairs to break the outline.
  function shoot(x,y,a,h,tone){
    g.save();g.translate(x,y);g.rotate(a);
    for(const sign of [1,-1]){
      leaf(-sign*h*.081,h*.385,sign*(.45+roll()*.34),h*(.57+roll()*.15),h*.19,tone-31+roll()*25);
    }
    leaf(.05*h,.35*h,.13,h*.71,h*.218,tone+roll()*22);
    for(const sign of [1,-1]){
      leaf(-sign*h*.14,h*.19,sign*(.77+roll()*.23),h*(.51+roll()*.18),h*.18,tone-17+roll()*39);
    }
    leaf(h*.061,-h*.08,-.19,h*.72,h*.211,tone+28);
    g.restore();
  }
  tile(1,()=>{
    g.fillStyle=grey(111);g.beginPath();g.ellipse(255,217,159,149,0,0,Math.PI*2);g.fill();
    shoot(135,225,.24,184,127);shoot(258,214,-.04,237,136);shoot(382,202,-.071,198,140);
    shoot(175,268,.014,150,156);shoot(330,286,-.23,140,146);
    shoot(345,136,-.504,148,164);shoot(208,167,.48,193,175);shoot(311,162,.018,176,184);
    shoot(148,72,.207,143,174);shoot(302,110,-.68,137,199);
    shoot(197,38,-.11,148,204);shoot(284,33,-.077,129,220);
  });
  tile(2,()=>{
    shoot(179,188,.039,197,147);shoot(281,146,-.312,221,159);
    shoot(251,248,.042,186,169);shoot(212,121,.384,147,194);
    shoot(262,51,-.45,164,201);shoot(205,47,.217,146,215);
  });
  tile(3,()=>{
    for(let i=0;i<29;i++)leaf(254,89,(i-14)*.062,400-Math.abs(i-14)*16-roll()*63,37,131+roll()*78);
    for(let i=0;i<17;i++)leaf(248,47,(i-8)*.13,241-Math.abs(i-8)*8,31,164+roll()*55);
  });
  // Soft tapered brushstrokes, painted in cylindrical coordinates along
  // the growth direction so that the grain bends with each fork.
  ink.fillStyle=grey(161);ink.fillRect(0,0,512,512);
  for(let i=0;i<165;i++){
    const start=roll()*512,top=roll()*512,h=69+roll()*327;
    const w=i<44?9+roll()*36:1+roll()*13;
    const shade=grey((i%4===0?31:87)+roll()*132);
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
  ink.globalAlpha=.57;
  for(const [x,y,w,h] of [[83,282,17,66],[333,135,13,37],[426,386,9,26]]){
    ink.save();ink.translate(x,y);ink.rotate(-.13);
    for(const [size,tone] of [[1.51,98],[1.08,217],[.89,76],[.75,181],[.47,54]]){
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
  const {atlas,bark}=greenhollowPaint();
  const leaves=new T.CanvasTexture(atlas),grain=new T.CanvasTexture(bark);
  // Average colour and coverage together in the mip chain. Recover
  // the colour after sampling, so sky-facing leaves have no black rim.
  leaves.premultiplyAlpha=true;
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
        diffuseColor.rgb*=max(.19,1.59*paint.g/max(paint.a,.01)-.058);
        diffuseColor.rgb*=vec3(1.+.29*bough.w,1.+.085*bough.w,1.-.158*bough.w);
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
