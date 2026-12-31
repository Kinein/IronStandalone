// The close camera clips beyond the local fog. Continue the *same* water
// plane on the sky below it. Work in the output colour space of Three's
// fog pass, including the last hundred metres of real shoreline geometry.
const pastureSea=`
uniform vec4 hollowAir;
float westernBight(vec2 p){
  return (1.-smoothstep(-5540.,-5360.,p.x))*smoothstep(-4180.,-3610.,p.y)*(1.-smoothstep(-1570.,-880.,p.y));
}
vec3 bayWater(vec2 p,float d){
  float t=hollowAir.y;
  vec2 sea=p-vec2(-5550.,-2370.);
  float swell=walkNoise2(sea*vec2(.034,.009)+t*vec2(.035,.007));
  float wave=walkNoise2(sea*vec2(.114,.022)+swell+t*vec2(.11,.013));
  float glimmer=walkNoise2(sea*vec2(.516,.103)+vec2(t*.28,wave*2.7));
  float fade=1.-smoothstep(180.,910.,d);
  vec3 c=mix(vec3(.157,.554,.674),vec3(.183,.416,.617),.81*wave+.19*swell);
  c=mix(c,vec3(.39,.642,.783),smoothstep(44.,483.,d));
  c+=vec3(.031,.085,.106)*(swell+wave-1.);
  c=mix(c,vec3(.624,.787,.863),smoothstep(362.,1770.,d));
  c+=vec3(.374,.321,.233)*smoothstep(.831,.968,glimmer+.102*wave)*fade;
  c+=vec3(.144,.163,.148)*smoothstep(.77,.942,wave+.069*swell)*(1.-smoothstep(254.,710.,d));
  return c;
}`;

// A receding skyline is built in world space so the valleys separate as
// the player travels. The headlands leave a long clear opening to the west.
const pastureHorizon=`
${pastureSea}
vec3 distantHills(vec3 sky,vec3 ray){
  if(hollowAir.x<.001||ray.y>.38)return sky;
  float h=ray.y;
  vec2 side=normalize(ray.xz+.00001);
  vec2 here=cameraPosition.xz-vec2(-5240.,-2640.);
  float coast=hollowAir.z*(1.-smoothstep(-.842,-.191,side.x));
  vec3 view=mix(sky,vec3(.832,.893,.921),.68*coast*(1.-smoothstep(.0,.118,abs(h))));
  if(h>-.136){
    for(int i=0;i<3;i++){
      float k=float(i);
      vec2 uv=side*(3.681+k*1.856)+here*(.00183+.00165*k)+k*11.116;
      float farHill=walkNoise2(uv)*.65+walkNoise2(uv*2.71)*.279+walkNoise2(uv*10.26)*.071;
      float ridge=.057+.177*farHill-k*.047;
      float cap=.017+.094*farHill-.047*k-.148*(1.-smoothstep(.164,.512,abs(side.y+.087)));
      ridge=mix(ridge,cap,coast)-max(0.,cameraPosition.y-51.)*(.00032+.00013*k);
      float pine=walkNoise2(uv*44.664)*.006+walkNoise2(uv*137.713)*.009;
      float edge=ridge+pine*min(1.,k);
      float face=walkNoise2(uv*4.081+h*vec2(12.,-37.))-.5;
      vec3 granite=mix(vec3(.631,.777,.851),vec3(.376,.577,.624),k*.5);
      granite+=vec3(.047,.054,.049)*face;
      // Recede into the same cool mist as the last row of real trees.
      granite=mix(granite,vec3(.624,.753,.833),.69*(1.-smoothstep(.001,.131,h)));
      granite=mix(granite,vec3(.493,.676,.687),hollowAir.w*.32);
      float border=(1.-smoothstep(edge-.00127,edge+.00139,h));
      float base=mix(-.11,-.037,coast);
      float tint=smoothstep(base,base+.14-.096*coast,h);
      view=mix(view,granite,border*(.15+.85*tint));
    }
  }
  if(h<-.004&&coast>.002&&cameraPosition.y>0.){
    float d=min(3700.,cameraPosition.y*length(ray.xz)/(-h));
    vec2 p=cameraPosition.xz+side*d;
    // Keep the open water behind the foreshortened side spurs.
    float sea=coast*(1.-smoothstep(-.021,-.004,h));
    sea*=max(westernBight(p),smoothstep(1420.,2800.,d));
    view=mix(view,bayWater(p,d),sea);
  }
  return mix(sky,view,hollowAir.x);
}`;
function greenhollowWater(shader){
  shader.uniforms.hollowAir=walkSkyUniforms.hollowAir;
  shader.fragmentShader=walkNoise+pastureSea+'\n'+shader.fragmentShader
    .replace('#include <fog_fragment>',`
      #include <fog_fragment>
      if(hollowAir.x>.001&&hollowAir.z>.001){
        float reach=distance(shoreXZ,cameraPosition.xz);
        float blend=hollowAir.x*hollowAir.z*westernBight(shoreXZ);
        vec3 bay=bayWater(shoreXZ,reach);
        float daylight=clamp(normal.x*.4+.63*normal.y+.22,0.,1.);
        bay+=daylight*vec3(.074,.112,.129)*(1.-smoothstep(16.,166.,reach));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,bay,blend*(.47+.53*smoothstep(16.,103.,reach)));
        gl_FragColor.a=mix(gl_FragColor.a,1.,blend*smoothstep(19.,88.,reach));
      }`);
}
