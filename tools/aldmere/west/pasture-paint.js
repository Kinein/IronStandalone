// The two renderers use different terrain meshes. Project the same survey
// on both, so a lane can run across a tile seam and follow the real slope.
// Only the close-up tracks and wear need the moving six-pixels-per-metre sheet.
function westernPasturePaint(T,ground,gravel,shadow,centre){
  const sheet=document.createElement('canvas'),ink=sheet.getContext('2d');
  sheet.width=sheet.height=1152;
  // Keep the original four-metre coverage samples fixed across Greenhollow.
  // The empty border keeps the clamped texture clear on the rest of the island.
  const cell=4,bounds=new T.Vector4(-6500,-4520,2600,3136);
  const region=document.createElement('canvas');
  region.width=bounds.z/cell;region.height=bounds.w/cell;
  const coverage=new T.CanvasTexture(region);
  coverage.flipY=false;
  function survey(land,west){
    const pen=region.getContext('2d'),mask=pen.createImageData(region.width,region.height);
    for(let j=0;j<region.height;j++)for(let i=0;i<region.width;i++){
      const x=bounds.x+(i+.5)*cell,z=bounds.y+(j+.5)*cell;
      if(land.zone(x,z)?.id!=='greenhollow'||!west.inWest(x,z)||land.bank[land.index(x,z)]<3)continue;
      mask.data[4*(j*region.width+i)+3]=255;
    }
    pen.putImageData(mask,0,0);
    coverage.needsUpdate=true;
  }
  const paint=new T.CanvasTexture(sheet),origin=new T.Vector2(1e6,1e6);
  paint.flipY=false;paint.anisotropy=4;
  const eye=new T.Vector2();
  const feet=Array.from({length:14},()=>new T.Vector3(1e5,1e5,0));
  const uniforms={
    farmRegion:{value:coverage},farmBounds:{value:bounds},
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
  // A cart drifts between bends. Both wheels follow the axle, including
  // where a driver cuts the inside corner. Footpaths have no axle marks.
  const strokes=new WeakMap();
  function axle(points){
    const wheels=[];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      const d=Math.hypot(u-x,v-z);
      if(d<.01)continue;
      const n=Math.ceil(d/2.97);
      for(let j=0;j<n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        const w=.103*Math.sin(.53*a+.22*b)+.146*Math.cos(.18*a-.32*b);
        wheels.push([a+w*(v-z)/d,b-w*(u-x)/d]);
      }
    }
    wheels.push(points.at(-1));return wheels;
  }
  function mark(road){
    const {points,width}=road;
    const steps=width<2.85||points.length<4||width===3.21||road.name==='Camp path';
    if(!strokes.has(road)){
      const line=axle(points);
      const gauge=Math.min(1.115,width*.223);
      strokes.set(road,{bed:path(points,0),heel:steps?path(line,.017):null,pair:steps?[]:[path(line,gauge),path(line,-gauge)]});
    }
    const {bed,pair,heel}=strokes.get(road);
    ink.strokeStyle='#ff0000';
    for(const [w,a] of [[1.39,.082],[1.165,.137],[.997,.225],[.836,.312],[.626,steps?.314:.142]]){
      ink.lineWidth=width*w;ink.globalAlpha=a;ink.stroke(bed);
    }
    if(heel){
      // Warm edges of an old tread interrupted by a thinner cool line
      // where wet boots have worn through to the compact soil.
      ink.strokeStyle='#00ff00';
      for(const [w,a] of [[.961,.11],[.53,.145],[.315,.153]]){
        ink.lineWidth=Math.min(w,width*.61);ink.globalAlpha=a;ink.stroke(heel);
      }
    }
    for(const track of pair){
      for(const [w,a,c] of [[1.53,.168,'#ff0000'],[.967,.198,'#ff0000'],[.91,.132,'#00ff00'],[.443,.212,'#00ff00'],[.211,.547,'#00ff00']]){
        ink.lineWidth=w;ink.globalAlpha=a;ink.strokeStyle=c;ink.stroke(track);
      }
    }
  }
  function show(x,z,farms,worn,force){
    // Offset only in whole 16 m steps. Swapping the sheet has no effect
    // on the sub-pixel coverage of any point that remains in view.
    const u=Math.round(x/16)*16,v=Math.round(z/16)*16;
    if(!force&&origin.x===u&&origin.y===v)return;
    if(!farms||u<bounds.x||u>bounds.x+bounds.z||v<bounds.y||v>bounds.y+bounds.w){origin.set(1e6,1e6);return;}
    origin.set(u,v);
    ink.resetTransform();ink.globalAlpha=1;
    ink.globalCompositeOperation='source-over';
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
    paint.needsUpdate=true;
  }
  // Cross-fade the close-up marks with the distant road ribbons. The
  // underlying meadow depends only on the survey, even beyond the sheet.
  const extent=`
    uniform sampler2D farmRegion;
    uniform vec4 farmBounds;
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
        float coverage=textureLod(farmRegion,(farmPlace-farmBounds.xy)/farmBounds.zw,0.).a;
        if(coverage>.001){
          float detail=farmEnvelope(farmPlace);
          ${ribbon?`
            float fleck=.5+.46*sin(farmPlace.x*3.1+farmPlace.y*1.78)*cos(farmPlace.y*2.821);
            if(coverage*detail>.11+.76*fleck)discard;
          `:`
            diffuseColor.rgb=mix(diffuseColor.rgb,pastureBed(farmPlace,detail),coverage);
          `}
        }`);
    };
    material.needsUpdate=true;
  }
  // The sheltered side of the hills slowly changes from yellow
  // stubble to bracken. Share the same boundary with grass and sunlight.
  function pineShade(x,z){
    const t=Math.max(0,Math.min(1,(1-Math.hypot((x+5339)/223,(z+2114)/317))/.537));
    return t*t*(3-2*t);
  }
  const pigment=`
    uniform sampler2D farmSheet,farmGrain,farmTurf,farmShade;
    uniform vec2 farmShadeAt;
    uniform vec3 farmFeet[14];
    vec3 farmTile(vec2 q,float offset){
      vec2 uv=1.-abs(fract(q*.5)*2.-1.);
      return textureGrad(farmTurf,vec2(offset,0.)+.0055+uv*.489,dFdx(q)*.489,dFdy(q)*.489).rgb;
    }
    // Flat chips pressed into the dry shoulder. Each has a chalky top
    // and a short shadow on the downhill edge. Fade before subpixel scale.
    vec3 chips(vec2 p,vec3 bed,float span,float weight){
      vec2 q=mat2(1.51,-1.06,1.31,1.86)*p;
      vec2 cell=floor(q);
      vec3 k=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
      k+=dot(k,k.yzx+33.33);
      vec3 h=fract((k.xxy+k.yzz)*k.zyx);
      vec2 a=fract(q)-.5-.51*(h.xy-.5);
      a.x+=a.y*(h.x-.5)*1.13;
      a.y*=1.+h.y*.55;
      float r=.052+.131*h.z;
      float d=max(abs(a.y),max(abs(.95*a.x+.37*a.y),abs(a.x*.72-a.y*.87)));
      float fringe=max(.012,.98*span);
      float edge=1.-smoothstep(r-fringe,r+fringe,d);
      float inset=1.-smoothstep(r+.006,r+.038+fringe,d);
      float soft=(1.-smoothstep(.041,.135,span))*weight*smoothstep(.22,.62,h.z);
      vec3 chalk=mix(vec3(.387,.243,.142),vec3(.722,.568,.382),h.x);
      float lit=1.-smoothstep(-.064,.065,a.x+a.y+r*.41);
      return mix(bed*(1.-soft*inset*.37),chalk*(.93+.36*lit),soft*edge*.78);
    }
    vec3 pastureBed(vec2 p,float detail){
      vec3 a=texture2D(farmGrain,p*.107).rgb;
      vec3 b=texture2D(farmGrain,p*mat2(.383,.174,-.174,.383)).rgb;
      float light=.085*p.x+.158*p.y+1.4*sin(.076*p.y-.029*p.x);
      // Filter the short ripples as a pixel covers more ground at grazing angles.
      float span=length(fwidth(p));
      float straw=.50+.27*sin(light)+.16*sin(.071*p.x-.092*p.y);
      straw+=.07*cos(.37*p.x+.43*p.y)*(1.-smoothstep(.5,3.5,span));
      vec2 wave=vec2(sin(p.x*.84+p.y*1.32),cos(p.y*.77-p.x*.48));
      float ripple=.16*wave.x*wave.y*(1.-smoothstep(.12,1.25,span));
      float tuft=clamp(straw+ripple+.81*(a.g-.5),0.,1.);
      // Rough, cool grass at the foot of the slope, sunlit straw above.
      vec3 grass=farmTile(p*mat2(.279,.151,-.151,.279),.5);
      vec3 green=mix(vec3(.086,.176,.052),vec3(.269,.315,.073),smoothstep(.02,.91,tuft));
      vec3 grain=vec3(.70,.71,.76)+grass*vec3(1.38,1.42,1.79)+.42*(b.g-.5);
      float ridge=1.-smoothstep(.463,1.,length((p+vec2(5339.,2114.))/vec2(223.,317.)));
      vec3 tint=mix(vec3(1.),vec3(.503,.688,.824),ridge);
      vec3 meadow=green*grain*tint;
      if(detail<=.001)return meadow;
      vec2 st=(p-farmCentre)/192.+.5;
      // The damp tread stays connected. Its edge pulls round roots
      // and clods in much shorter, less regular arcs.
      vec2 roots=vec2(sin(.57*p.x+.74*p.y),sin(.62*p.y-.51*p.x));
      vec2 bend=.098*wave+.126*roots+.49*(a.rg-.50)+.178*(b.gb-.5);
      vec4 mask=texture2D(farmSheet,st+bend/192.);
      green=mix(green,vec3(.358,.223,.060),mask.b*.82)*grain;
      vec3 clay=farmTile(p*mat2(.263,-.152,.152,.263),0.);
      float warmth=.5+.24*wave.x*wave.y+.26*sin(p.x*1.7-p.y*.94);
      vec3 dirt=mix(vec3(.354,.188,.087),vec3(.481,.304,.16),warmth);
      dirt*=(.61+clay*1.37)*(1.+1.25*(a-.5)+.57*(b-.5));
      // The road is a warm oval in the sun, with a much cooler damp rut.
      // Compare both banks of the same imprint towards the afternoon sun.
      vec2 sun=vec2(.114,.096)/192.;
      float rut=mask.g;
      float grade=texture2D(farmSheet,st+sun+bend/192.).g-texture2D(farmSheet,st-sun+bend/192.).g;
      float dry=.43+.19*sin(p.x*.317+p.y*.53)+.22*cos(p.y*.21-p.x*.176)+.16*wave.y;
      float bedrock=smoothstep(.22,.79,.43+.25*roots.y+.17*wave.x+1.62*(a.g-.5));
      float wear=smoothstep(.034,.65,rut)*(.52+.49*dry+.13*a.r)*(1.-.61*bedrock);
      dirt*=vec3(1.)-wear*vec3(.335,.405,.42);
      dirt*=1.-(.353-.18*bedrock)*grade+.052*wear*wave.y+.061*(bedrock-.5);
      float gravel=1.09*(a.r-.5)+.57*(b.r-.5)+.086*wave.x+.073*(warmth-.5);
      float crown=1.-smoothstep(.021,.321,mask.g);
      float shoulder=smoothstep(.039,.426,mask.r)*(1.-smoothstep(.69,.975,mask.r));
      float wash=.229*(tuft-.47)+.092*roots.x+.067*wave.x*roots.y;
      float road=mask.r+gravel+.081*(dry-.5)+shoulder*wash;
      float worn=smoothstep(.168,.727,road);
      // A few strokes of living turf break through between dry ruts.
      worn*=1.-.44*shoulder*crown*smoothstep(.52,.92,tuft+.67*(grass.g-.24));
      vec3 clayLight=mix(vec3(.942,.84,.83),vec3(1.195,1.173,1.127),dry);
      dirt*=clayLight*(1.+.117*(b.r-b.b)+.15*(grass.g-.24));
      if(span<.135&&worn>.01){
        float shingle=mix(.13,1.,smoothstep(.44,.94,bedrock+.36*shoulder));
        dirt=chips(p,dirt,span,shingle*(.3+.7*shoulder)*crown);
      }
      // A scuffed verge, in short overlapping strokes, softens the transition
      // between the golden clay and the long grass under the hedgerow.
      green=mix(green,vec3(.252,.222,.079)*(.46+grass*2.35),.52*smoothstep(.08,.47,road));
      green*=tint;
      dirt=mix(dirt,dirt*vec3(.654,.812,.976)+vec3(.016,.01,.036)*tuft,ridge);
      vec3 fieldColor=mix(green,dirt,worn);
      vec2 local=(p-farmShadeAt)/128.;
      float shade=(1.-texture2D(farmShade,local+.5).r)*(1.-smoothstep(.28,.48,max(abs(local.x),abs(local.y))));
      shade*=1.-smoothstep(26.,44.,distance(p,farmEye));
      fieldColor*=1.-vec3(.937,.861,.67)*shade;
      // Anchor feet on the same triangles that receive the paint. The
      // contact softens and vanishes on a jump. No floating shadow quads.
      if(distance(p,cameraPosition.xz)<33.){
        for(int i=0;i<14;i++){
          if(farmFeet[i].z==0.)break;
          vec2 d=p-farmFeet[i].xy;
          float d2=dot(d,d);
          if(d2<1.53)fieldColor*=1.-farmFeet[i].z*vec3(.82,.78,.62)*
            (.51*(1.-smoothstep(.01,.333,d2))+.37*(1.-smoothstep(.0,1.47,d2)));
        }
      }
      return mix(meadow,fieldColor,detail);
    }`;
  return {bind,survey,show,feet,eye,pineShade};
}
