// The little burn is below the continental survey's resolution. Both
// renderers use the same bed, waterline and bridge as the walking solver.
function westernStream(T,land,art,wakes){
  const r=land.brook;
  const geometry=new T.BufferGeometry(),pos=[],depth=[],faces=[];
  const vertices=new Map(),step=.4;
  function vertex(i,j){
    const key=i+512*j;
    if(vertices.has(key))return vertices.get(key);
    const x=r.x+i*step,z=r.z+j*step,y=r.stage(x,z);
    const id=pos.length/3;
    vertices.set(key,id);
    pos.push(x,y,z);
    depth.push(Math.min(.96,y-land.ground(x,z)));
    return id;
  }
  for(let i=-157;i<68;i++)for(let j=-150;j<29;j++){
    if(r.bank(r.x+(i+.5)*step,r.z+(j+.5)*step)>1.24)continue;
    const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i,j+1),d=vertex(i+1,j+1);
    if(Math.max(depth[a],depth[b],depth[c],depth[d])>-.13)faces.push(a,c,b,b,c,d);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('depthOfStream',new T.Float32BufferAttribute(depth,1));
  geometry.setIndex(faces);
  const surface=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true});
  surface.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{seconds:art.time,wakes:{value:wakes},bridge:{value:new T.Vector2(r.x,r.z)}});
    const varyings='varying vec3 streamPoint; varying float wet;\n';
    shader.vertexShader=varyings+'attribute float depthOfStream;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n streamPoint=position; wet=depthOfStream;');
    shader.fragmentShader=varyings+'uniform float seconds; uniform vec4 wakes[3]; uniform vec2 bridge;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
      vec2 p=streamPoint.xz-bridge;
      float farBank=length(streamPoint-cameraPosition);
      vec3 viewDir=normalize(cameraPosition-streamPoint);
      float rim=1.-abs(viewDir.y);
      // The direction of the ripples turns at the elbow of the stream.
      // Only a few broken crests survive in the quiet pool below the pens.
      float run=-p.x-.63*p.y;
      float pool=smoothstep(52.,70.,run);
      float t=seconds*(1.-.76*pool);
      float along=p.x+.63*p.y*smoothstep(-1.,15.,-p.x);
      float w=sin(p.x*1.68-.71*p.y+.71*t)*.48+sin(p.y*1.59+.51*t)*.36;
      float wave=sin(p.y*7.7+1.36*w+p.x*.72+.58*t)*cos(3.21*along+1.84*t+w);
      float fleck=sin(14.62*p.y+sin(2.81*p.x)+.79*t)*cos(p.x*3.2+p.y*1.27+t);
      float glitter=smoothstep(.818,.99,.78*wave+.39*fleck);
      float drop=p.x+.125*sin(5.3*p.y+.278*t)+.079*w;
      float fall=smoothstep(6.87,7.62,drop)*(1.-smoothstep(8.79,9.64,drop));
      float ripple=max(1.-smoothstep(.0,1.3,abs(run-9.11)),1.-smoothstep(.0,1.56,abs(run-38.77)));
      // Uneven curtains of glacial blue over the ledge. Short flashes
      // run over the lip and break up into eddies before the stones.
      float race=p.x+.99*t;
      float seam=p.y+.132*sin(3.43*p.y+1.41*p.x)+.051*sin(7.7*race+p.y);
      float streak=.5+.24*sin(5.63*seam)+.16*sin(13.23*seam+.72*w)+.10*sin(26.75*seam);
      float broken=sin(14.03*race+seam*4.3+1.41*sin(6.34*seam));
      float pour=smoothstep(.22,.91,streak+.131*broken);
      float lip=1.-smoothstep(.0,.28,abs(drop-8.99));
      float froth=fall*(.11+.35*pour+.095*broken)+lip*(.14+.27*pour);
      froth+=ripple*max(.02,wave*.36+.18);
      float toe=p.x-7.18+.16*w+.062*wave+.077*fleck;
      float basin=1.-smoothstep(.02,.91+.371*streak,abs(toe));
      froth+=basin*(.59+.21*streak+.27*wave+.15*fleck);
      froth+=smoothstep(.11,.88,basin+.25*w+.22*fleck)*.17;
      float d=max(.0,wet+.015*w);
      float rimLine=(1.-smoothstep(.0,.055,d))*max(.0,.43+wave*.49);
      vec3 jade=mix(vec3(.103,.302,.174),vec3(.009,.131,.119),smoothstep(.0,.36,d));
      jade=mix(jade,vec3(.007,.048,.077),smoothstep(.39,.8,d));
      jade+=vec3(.009,.046,.026)*w+vec3(.016,.043,.039)*wave;
      jade+=rim*rim*vec3(.047,.094,.116);
      jade=mix(jade,vec3(.11,.466,.532)+vec3(.21,.152,.19)*streak,fall*.91);
      // The shadow of the low timber deck breaks the band of sky.
      jade*=1.-.62*(1.-smoothstep(1.47,2.52,abs(p.x+.078*p.y-.19)))*
        (1.-smoothstep(3.61,4.98,abs(p.y-.078*p.x)));
      float reflection=1.-smoothstep(16.,62.,farBank);
      if(pool>.41 && reflection>.0){
        for(int i=0;i<3;i++){
          vec2 d=streamPoint.xz-wakes[i].xy;
          vec2 axis=wakes[i].zw;
          float stern=-dot(axis,d);
          float wakeWidth=abs(dot(vec2(axis.y,-axis.x),d));
          float edge=abs(wakeWidth-.22-.37*stern+.041*sin(13.*stern-4.1*seconds));
          float back=smoothstep(-.27,.1,stern)*(1.-smoothstep(.0,1.71,stern));
          froth+=back*(1.-smoothstep(.012,.093,edge))*(.36+.19*wave);
          jade*=1.-.56*(1.-smoothstep(.12,.49,length(vec2(.51*stern,wakeWidth))));
        }
      }
      float light=clamp(rimLine+.86*froth+glitter*reflection*.61,0.,1.);
      diffuseColor.rgb=mix(jade,vec3(.87,.982,.959),light);
      diffuseColor.a=min(.988,.36+.51*smoothstep(.01,.38,d)+.205*rim+light*.64);
    `);
  };
  const brook=new T.Mesh(geometry,surface);
  brook.name='Hollowbrook';
  brook.renderOrder=1;
  return brook;
}

// Spring Mouth. Keep the falling stream attached to the timber outlet.
// Horizontal velocity carries it into the pool and gravity accelerates
// the streaks. The foam rings share the computed point of impact.
function westernSpill(T,land,art,spout,race=null){
  const pool=new T.Group();
  const r=land.brook;
  const [x,z]=race?race.loc(9.4,5.2):[r.spring.x,r.spring.z];
  const a=spout.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const sx=spout.size[0],sy=spout.size[1],sz=spout.size[2];
  const level=race?race.waterY:r.poolY;
  const lip=race?race.y+6.506:spout.y+2.883*sy,head=lip-level,speed=race?1.563:1.382;
  const time=Math.sqrt(2*head/9.81);
  function point(t,u){
    const l=(race?0:4.36*sx)+t*speed,h=lip-.017*t-4.905*t*t;
    return [spout.x+c*l+s*u,h,spout.z-s*l+c*u];
  }
  const impact=point(time,0);
  const water=new T.ShaderMaterial({
    uniforms:{seconds:art.time,landing:{value:new T.Vector2(impact[0],impact[2])}},
    side:T.DoubleSide,transparent:true,forceSinglePass:true,
    vertexShader:`
      attribute float depthOfStream;
      varying vec3 p;
      varying float wet;
      void main(){
        wet=depthOfStream;p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float seconds;
      uniform vec2 landing;
      varying vec3 p;
      varying float wet;
      void main(){
        vec2 d=p.xz-landing;
        float R=length(d),t=seconds;
        float a=.65*sin(1.74*d.x-.96*d.y+.756*t)+.35*sin(2.37*d.y+.44*t);
        float b=sin(7.43*d.y+1.6*a+.4*d.x+.845*t)*cos(3.*d.x+1.72*t+a);
        float rings=sin(22.*R-12.*t+.76*a+.4*b);
        float white=(.65+.37*b)*(1.-smoothstep(.21,.83,R))+
          (.2+.13*rings)*(1.-smoothstep(.39,1.56,R));
        float shimmer=smoothstep(.71,.994,.716*b+.374*a);
        float rim=1.-abs(normalize(p-cameraPosition).y);
        vec3 jade=mix(vec3(.087,.281,.178),vec3(.008,.142,.159),smoothstep(.0,.28,wet));
        jade=mix(jade,vec3(.006,.057,.091),smoothstep(.21,.716,wet));
        jade+=vec3(.026,.092,.146)*rim*rim+.032*(a+b);
        float edge=(1.-smoothstep(.0,.061,wet))*max(.0,.34+.43*b);
        float k=clamp(white+edge+shimmer*.61,.0,1.);
        gl_FragColor=vec4(mix(jade,vec3(.891,.983,.998),k),
          clamp(.45+wet*.91+rim*.147+k*.473,.31,.974));
        #include <colorspace_fragment>
      }`
  });
  const pos=[],depth=[],face=[],step=.3125;
  for(let j=0;j<=53;j++)for(let i=0;i<=68;i++){
    const u=x-(race?10.61:22)+i*step,v=z-(race?8.21:.73)+j*step;
    const y=land.ground(u,v),n=depth.length;
    pos.push(u,level,v);
    depth.push(race&&r.basin(race.u(u,v),race.v(u,v))>1.612?-3:level-y);
    if(i&&j&&Math.max(depth[n],depth[n-1],depth[n-69],depth[n-70])>-.056)
      face.push(n-70,n-1,n-69,n-1,n,n-69);
  }
  const bed=new T.BufferGeometry();
  bed.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  bed.setAttribute('depthOfStream',new T.Float32BufferAttribute(depth,1));
  bed.setIndex(face);
  const plane=new T.Mesh(bed,water);
  plane.renderOrder=1;pool.add(plane);
  const v=[],uv=[],tri=[];
  for(let j=0;j<=29;j++)for(let i=0;i<=16;i++){
    const t=j/29,u=(i-8)/8,n=v.length/3;
    const flow=t*time*1.011;
    const p=point(flow,u*sz*(.413-.082*Math.sin(t*3.017)+.054*t));
    const wave=t*(.087*Math.sin(u*11)+.039*Math.cos(u*23.4));
    v.push(p[0]+c*wave,p[1],p[2]-s*wave);uv.push(u,t);
    if(i&&j)tri.push(n-18,n-17,n-1,n-1,n-17,n);
  }
  const jet=new T.BufferGeometry();
  jet.setAttribute('position',new T.Float32BufferAttribute(v,3));
  jet.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  jet.setIndex(tri);
  const film=new T.ShaderMaterial({
    uniforms:{seconds:art.time},side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform float seconds;
      void main(){
        float x=coord.x,y=coord.y,t=seconds;
        float v=y-1.26*t;
        float curve=.51*sin(19.*v+13.*x)+.32*sin(48.*v+4.*x);
        float line=.53*sin(12.4*x+1.78*curve)+.38*cos(27.*x-1.6*curve);
        float edge=abs(x)+curve*.074;
        float frost=smoothstep(.537,.987,.67*line+.54*edge+.213*y+.24*curve);
        float fill=.27+.49*frost+.14*line+.29*smoothstep(.89,.99,y);
        vec3 col=mix(vec3(.024,.219,.254),vec3(.792,.97,1.),clamp(fill,.0,1.));
        gl_FragColor=vec4(col,(.41+.38*fill+.17*curve)*(1.-smoothstep(.88,1.04,edge)));
        #include <colorspace_fragment>
      }`
  });
  const fall=new T.Mesh(jet,film);fall.renderOrder=2;
  pool.add(fall);
  if(race){
    // A long shallow trough, a notch in the mend, then the free stream.
    // The thin film flows towards the wound in the two lowest boards.
    const film=new T.ShaderMaterial({
      uniforms:{seconds:art.time},side:T.DoubleSide,transparent:true,forceSinglePass:true,
      vertexShader:`
        varying vec3 p;
        void main(){
          p=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 p;
        uniform float seconds;
        void main(){
          float t=seconds,u=p.x-8.428,v=p.z-.827;
          float d=length(vec2(u,v-1.18)),c=.062*sin(17.2*v+4.*u+.45*t);
          float drift=u+1.547*t+.086*sin(v*12.7-1.77*t)+.18*v;
          float light=.48*sin(6.6*drift+.4*cos(2.78*t+28.*v))+.31*sin(19.*v-t+1.14*u);
          float ring=smoothstep(.367,.782,.46*sin(d*22.+8.9*t+c)+.26*light);
          float spill=1.-smoothstep(.41,2.,d);
          vec3 jade=mix(vec3(.016,.192,.192),vec3(.008,.066,.094),.41-light*.42);
          vec3 sky=vec3(.482,.79,.83);
          gl_FragColor=vec4(mix(jade,sky,.123+.18*light+spill*(.27+.54*ring)),.92);
          #include <colorspace_fragment>
        }`
    });
    const rim=new T.BufferGeometry();
    const arr=[];
    for(const [a,b,d,e] of [[-9.425,15.417,.329,1.171],[3.971,12.493,1.171,1.408],[7.989,8.85,1.408,2.067]]){
      for(const [u,v] of [[a,d],[b,d],[a,e],[b,d],[b,e],[a,e]])arr.push(u,6.506,v);
    }
    rim.setAttribute('position',new T.Float32BufferAttribute(arr,3));
    const plane=new T.Mesh(rim,film);
    plane.position.set(race.x,race.y,race.z);
    plane.rotation.y=race.turn*Math.PI/180;
    plane.renderOrder=2;
    pool.add(plane);
  }
  return pool;
}
