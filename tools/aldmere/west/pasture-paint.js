// The two renderers use different terrain meshes. Project the same survey
// on both, so a lane can run across a tile seam and follow the real slope.
// One metre always occupies the same six pixels of this moving print.
function westernPasturePaint(T,ground,gravel,shadow,centre){
  const sheet=document.createElement('canvas'),ink=sheet.getContext('2d');
  sheet.width=sheet.height=1152;
  const region=document.createElement('canvas'),pen=region.getContext('2d');
  region.width=region.height=48;
  const paint=new T.CanvasTexture(sheet),origin=new T.Vector2(1e6,1e6);
  paint.flipY=false;paint.anisotropy=4;
  const eye=new T.Vector2();
  const feet=Array.from({length:6},()=>new T.Vector3(1e5,1e5,0));
  const uniforms={
    farmEye:{value:eye},farmSheet:{value:paint},farmCentre:{value:origin},farmGrain:{value:gravel},
    farmTurf:{value:ground},farmShade:{value:shadow},farmShadeAt:{value:centre},
    farmFeet:{value:feet}
  };
  // Sample the position of each wheel, taking the normal of the bisector
  // at a bend. Ease the straight segments into one another with short arcs.
  function path(points,offset){
    const trail=new Path2D();
    let x,z;
    for(let i=0;i<points.length;i++){
      const here=points[i],a=points[i-1]||here,b=points[i+1]||here;
      const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
      const u=here[0]+dz/d*offset,v=here[1]-dx/d*offset;
      if(!i)trail.moveTo(u,v);
      else trail.quadraticCurveTo(x,z,.5*(u+x),.5*(v+z));
      x=u;z=v;
    }
    trail.lineTo(x,z);return trail;
  }
  function mark(road){
    const {points,width}=road;
    const steps=width<2.6,bed=path(points,0);
    ink.strokeStyle='#ff0000';
    // Four nested washes leave a soft shoulder to grow through. Retain
    // enough verdure at the centre for the wheel tracks to read.
    for(const [w,a] of [[1.45,.113],[1.21,.154],[.97,.235],[.73,.27],[.53,steps?.29:.09]]){
      ink.lineWidth=width*w;ink.globalAlpha=a;ink.stroke(bed);
    }
    if(!steps)for(const side of [-.815,.815]){
      const track=path(points,side);
      for(const [w,a,c] of [[1.21,.14,'#ff0000'],[.82,.18,'#ff0000'],[.5,.18,'#00ff00'],[.24,.61,'#00ff00']]){
        ink.lineWidth=w;ink.globalAlpha=a;ink.strokeStyle=c;ink.stroke(track);
      }
    }
  }
  function show(x,z,land,west,country,worn,force){
    // Offset only in whole 16 m steps. Swapping the sheet has no effect
    // on the sub-pixel coverage of any point that remains in view.
    const u=Math.round(x/16)*16,v=Math.round(z/16)*16;
    if(!force&&origin.x===u&&origin.y===v)return;
    const farms=country.pasture;
    if(!farms||u> -3900||v> -1390||v< -4520){origin.set(1e6,1e6);return;}
    origin.set(u,v);
    pen.clearRect(0,0,48,48);
    pen.fillStyle='#fff';
    let filled=false;
    for(let i=0;i<48;i++)for(let j=0;j<48;j++){
      const a=u+i*4-94,b=v+j*4-94;
      if(land.zone(a,b)?.id!=='greenhollow'||!west.inWest(a,b))continue;
      if(land.bank[land.index(a,b)]<3)continue;
      pen.fillRect(i,j,1,1);filled=true;
    }
    ink.resetTransform();ink.globalAlpha=1;
    ink.globalCompositeOperation='source-over';ink.clearRect(0,0,1152,1152);
    if(filled){
      ink.fillStyle='#000';ink.fillRect(0,0,1152,1152);
      ink.setTransform(6,0,0,6,576-u*6,576-v*6);
      ink.globalCompositeOperation='lighter';
      ink.lineJoin='round';ink.lineCap='round';
      for(const road of farms.lanes){
        if(!road.points.some(([a,b])=>Math.abs(a-u)<125&&Math.abs(b-v)<125))continue;
        mark(road);
      }
      for(const p of farms.plots){
        if(Math.abs(p.x-u)>130||Math.abs(p.z-v)>130)continue;
        ink.save();ink.translate(p.x,p.z);ink.rotate(-p.yaw*Math.PI/180);
        ink.fillStyle='#0000ff';
        for(const m of [1.12,1,.97,.88]){
          ink.globalAlpha=.18;ink.fillRect(-p.w*m,-p.d*m,2*p.w*m,2*p.d*m);
        }
        ink.globalAlpha=.23;
        ink.fillRect(-p.w,-p.d,2*p.w,2*p.d*(1-p.cut));
        ink.restore();
      }
      for(const p of worn){
        if(Math.abs(p.x-u)>116||Math.abs(p.z-v)>116)continue;
        ink.save();ink.translate(p.x,p.z);ink.rotate(-p.yaw*Math.PI/180);ink.scale(p.w,p.d);
        const brush=ink.createRadialGradient(0,0,0,0,0,1.22);
        for(const [r,a] of [[0,1],[.48,.91],[.78,.53],[1,0]])brush.addColorStop(r,'rgba(255,0,0,'+a+')');
        ink.globalAlpha=p.strength;ink.fillStyle=brush;ink.fillRect(-1.25,-1.25,2.5,2.5);ink.restore();
      }
      ink.resetTransform();ink.globalAlpha=1;
      ink.globalCompositeOperation='destination-in';ink.drawImage(region,0,0,1152,1152);
    }
    paint.needsUpdate=true;
  }
  // Everything outside the card, including a bridge or the mill's original
  // paving, keeps its old material. Use the same fade for the distant road.
  const extent=`
    uniform sampler2D farmSheet;
    uniform vec2 farmCentre,farmEye;
    varying vec2 farmPlace;
    float farmEnvelope(vec2 xy){
      vec2 q=abs(xy-farmCentre);
      float edge=1.-smoothstep(81.,95.,max(q.x,q.y));
      // Before a six-metre scenery refresh the eye may be fourteen
      // metres off centre. Fade the road before the edge can move.
      return edge*(1.-smoothstep(59.,80.,distance(farmEye,xy)));
    }`;
  function bind(material,ribbon=false){
    if(material.userData.pasture)return;
    material.userData.pasture=true;
    const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-pasture';
    material.onBeforeCompile=function(shader,renderer){
      prepare.call(this,shader,renderer);
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader='varying vec2 farmPlace;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        farmPlace=${ribbon?'field.xz':'(modelMatrix*vec4(transformed,1.)).xz'};`);
      shader.fragmentShader=extent+(ribbon?'':pigment)+'\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        float farmWeight=farmEnvelope(farmPlace);
        if(farmWeight>.001){
          vec2 farmUV=(farmPlace-farmCentre)/192.+.5;
          ${ribbon?`
            float coverage=texture2D(farmSheet,farmUV).a;
            if(coverage*farmWeight>.52)discard;
          `:`
            diffuseColor.rgb=pastureBed(diffuseColor.rgb,farmPlace,farmUV,farmWeight);
          `}
        }`);
    };
    material.needsUpdate=true;
  }
  const pigment=`
    uniform sampler2D farmGrain,farmTurf,farmShade;
    uniform vec2 farmShadeAt;
    uniform vec3 farmFeet[6];
    vec3 farmTile(vec2 q,float offset){
      vec2 uv=1.-abs(fract(q*.5)*2.-1.);
      return textureGrad(farmTurf,vec2(offset,0.)+.0055+uv*.489,dFdx(q)*.489,dFdy(q)*.489).rgb;
    }
    vec3 pastureBed(vec3 base,vec2 p,vec2 st,float weight){
      vec3 a=texture2D(farmGrain,p*.107).rgb;
      vec3 b=texture2D(farmGrain,p*mat2(.383,.174,-.174,.383)).rgb;
      float light=.085*p.x+.158*p.y+1.4*sin(.076*p.y-.029*p.x);
      float straw=.50+.27*sin(light)+.16*sin(.071*p.x-.092*p.y)+.07*cos(.37*p.x+.43*p.y);
      vec2 wave=vec2(sin(p.x*.84+p.y*1.32),cos(p.y*.77-p.x*.48));
      vec2 bend=.109*wave+.39*(a.rg-.50)+.071*(b.gb-.5);
      vec4 mask=texture2D(farmSheet,st+bend/192.);
      float tuft=clamp(straw+.16*wave.x*wave.y+.81*(a.g-.5),0.,1.);
      // Rough, cool grass at the foot of the slope, sunlit straw above.
      vec3 grass=farmTile(p*mat2(.279,.151,-.151,.279),.5);
      vec3 green=mix(vec3(.076,.144,.052),vec3(.238,.281,.069),smoothstep(.02,.91,tuft));
      green=mix(green,vec3(.358,.223,.060),mask.b*.82);
      green*=vec3(.70,.71,.76)+grass*vec3(1.38,1.42,1.79)+.42*(b.g-.5);
      vec3 clay=farmTile(p*mat2(.263,-.152,.152,.263),0.);
      float warmth=.5+.24*wave.x*wave.y+.26*sin(p.x*1.7-p.y*.94);
      vec3 dirt=mix(vec3(.279,.168,.087),vec3(.369,.247,.131),warmth);
      dirt*=(.62+clay*1.44)*(1.+1.19*(a-.5)+.57*(b-.5));
      float gravel=.89*(a.r-.5)+.51*(b.r-.5)+.08*(warmth-.5);
      float worn=smoothstep(.15,.838,mask.r+gravel);
      dirt*=1.-mask.g*(.17+.29*tuft);
      vec3 fieldColor=mix(green,dirt,worn);
      vec2 local=(p-farmShadeAt)/128.;
      float shade=(1.-texture2D(farmShade,local+.5).r)*(1.-smoothstep(.28,.48,max(abs(local.x),abs(local.y))));
      shade*=1.-smoothstep(26.,44.,distance(p,farmEye));
      fieldColor*=1.-vec3(.937,.861,.67)*shade;
      // Anchor feet on the same triangles that receive the paint. The
      // contact softens and vanishes on a jump. No floating shadow quads.
      if(distance(p,cameraPosition.xz)<33.){
        for(int i=0;i<6;i++){
          vec2 d=p-farmFeet[i].xy;
          float d2=dot(d,d);
          if(d2<1.53)fieldColor*=1.-farmFeet[i].z*vec3(.82,.78,.62)*
            (.51*(1.-smoothstep(.01,.333,d2))+.37*(1.-smoothstep(.0,1.47,d2)));
        }
      }
      return mix(base,fieldColor,weight*mask.a);
    }`;
  return {bind,show,feet,eye};
}
