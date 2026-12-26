// Decode the Blender kit once. Each model retains its local coordinates,
// per-face pigment, UV seams and material class, including the thin silk.
async function westernPaint(T,renderer,packed,groundSource,cloudSource){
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
  const images=Promise.all([jpeg(grain),jpeg(groundSource),jpeg(cloudSource)]).finally(()=>URL.revokeObjectURL(grain));
  const linear=Float32Array.from({length:256},(_,i)=>new T.Color(i*0x010101).r);
  const meshes=new Map();
  function load(name){
    if(meshes.has(name))return meshes.get(name);
    const m=meta.meshes[name];
    const point=new Uint16Array(packed,start+m.p,m.n*3),faces=new Uint16Array(packed,start+m.f,m.t*3);
    const paint=new Uint8Array(packed,start+m.c,m.t*(m.uniform?3:9));
    const variety=m.mat==null?null:new Uint8Array(packed,start+m.mat,m.t);
    const pos=new Float32Array(9*m.t),rgb=new Float32Array(9*m.t),surface=new Uint8Array(3*m.t);
    for(let i=0;i<faces.length;i++){
      const v=faces[i]*3,base=3*i,f=(i/3)|0,c=m.uniform?f*3:base;
      for(let j=0;j<3;j++){
        pos[base+j]=point[v+j]*m.width[j]/65535+m.lo[j];
        rgb[base+j]=linear[paint[c+j]];
      }
      if(variety)surface[i]=variety[f];
    }
    const geometry=new T.BufferGeometry();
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
  const disk=document.createElement('canvas'),ink=disk.getContext('2d');
  disk.width=disk.height=96;
  const paintShadow=ink.createRadialGradient(48,48,0,48,48,48);
  for(const [offset,value] of [[0,1],[.3,.8],[.66,.25],[1,0]])paintShadow.addColorStop(offset,'rgba(0,0,0,'+value+')');
  ink.fillStyle=paintShadow;ink.fillRect(0,0,96,96);
  function shade(x,z,items,force){
    if(!force&&Math.abs(centre.x-x)<23&&Math.abs(centre.y-z)<23)return;
    centre.set(x,z);
    pens.setTransform(1,0,0,1,0,0);
    pens.globalAlpha=1;pens.fillStyle='#fff';pens.fillRect(0,0,768,768);
    for(const p of items){
      if(Math.abs(x-p.x)>65||Math.abs(z-p.z)>65||p.mesh.includes(' · ')||p.mesh==='Bridge span')continue;
      const {width:w,lo}=meta.meshes[p.mesh];
      const tree=w[1]>5&&/oak|birch|Cedar|Elder|Apple tree/i.test(p.mesh);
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
    shader.vertexShader='attribute float finish; varying float coating;\n'+shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n coating=finish;');
    shader.fragmentShader='varying float coating; uniform float seconds;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        float glint=max(0.,dot(normal,normalize(vec3(-.25,.84,.42)+normalize(vViewPosition))));
        if(coating>.5 && coating<2.5) {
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
  function groundPaint(kind){
    const onRoad=kind==='road',lane=kind==='lane';
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:onRoad?T.DoubleSide:T.FrontSide,
      polygonOffset:onRoad||lane,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    mat.customProgramCacheKey=()=>kind;
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{turf:{value:ground},woods,west,contact:{value:shadow},centre:{value:centre}});
      const profile=onRoad?'varying vec4 ribbon;':'';
      shader.vertexShader=profile+'varying vec3 field;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        ${onRoad?'ribbon=roadProfile;':''}
        vec4 fieldVertex=vec4(position,1.);
        #ifdef USE_INSTANCING
          fieldVertex=instanceMatrix*fieldVertex;
        #endif
        field=(modelMatrix*fieldVertex).xyz;`);
      if(onRoad)shader.vertexShader='attribute vec4 roadProfile;\n'+shader.vertexShader;
      shader.fragmentShader=profile+`
        uniform sampler2D turf,contact;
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
            vec3 soil=paintPatch(uv*.441,vec2(0.));
            diffuseColor.rgb*=mix(vec3(1.),.563+soil*1.73+vec3(.063,.036,.014)*dapple,${lane?'1.':'west'});
          `:`
            vec3 grass=paintPatch(uv*.357,vec2(.5,0.));
            vec3 soil=tile(uv*.346,vec2(0.));
            vec3 tint=mix(grass*vec3(1.33,1.34,2.1),soil*vec3(.72,1.18,.74),woods*.72);
            diffuseColor.rgb*=mix(vec3(1.),.531+tint*1.55+.047*dapple,west);
            diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.48,.72,.68),vec3(1.18,1.,.86),
              smoothstep(.16,.91,dry*.56+splotch(uv*.047)*.53)),west);
          `}
          ${onRoad?`
            // Wheel ruts are measured in metres so they stay narrow on a
            // broad road. A footpath has a single worn strip instead.
            float scuff=splotch(uv*1.54);
            float across=abs(ribbon.x+.091*sin(.53*ribbon.z)+.094*(scuff-.5));
            float wheels=1.-smoothstep(.041,.187,abs(across-.886));
            float wear=(1.-smoothstep(.09,.64,across))*ribbon.y;
            float marks=mix(wheels,wear,ribbon.y)*(.24+.76*scuff)*(.33+.67*dry);
            float edge=smoothstep(.57,.98,abs(ribbon.w)+.21*(scuff-.5)+.185*(dry-.5));
            float gravel=smoothstep(.62,.85,splotch(uv*5.72))*smoothstep(.42,.81,scuff);
            diffuseColor.rgb*=mix(vec3(1.),vec3(.83,.91,.93)*(.87+dry*.246-.41*marks-.38*edge)+gravel*.34,west);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.188,.239,.062),west*edge*smoothstep(.55,.88,scuff)*.41);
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
  return {meta,material,load,floor,road,river,woods,west,time,clouds,shade,shale};
}
