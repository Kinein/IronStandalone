'use strict';

// The horse and its tack use a warm key and reflected studio light. The inputs
// are the same evaluated corner normals, UVs and pigment as the Blender model.
const horseFragment = `#version 300 es
  precision highp float;
  in vec3 vNormal, vPosition, vColor, planeUV;
  in vec2 tex;
  in float ao;
  flat in int mat;
  uniform sampler2D silk, skin;
  uniform bool clay;
  uniform mat3 orbit;
  uniform float planeStrength;
  out vec4 pixel;

  vec3 linearColor(vec3 c) { return pow(max(c,vec3(0)),vec3(2.2)); }
  float lobe(vec3 n,vec3 h,float roughness) {
    return pow(max(0.,dot(n,normalize(h))),roughness);
  }
  void main() {
    bool detail=mat>=20;
    bool coat=mat==20 || mat==0, locks=mat==21;
    bool hide=mat==22 || mat==27 || mat==28, flax=mat==23, metal=mat==24;
    bool iris=mat==6 || mat==25;
    vec4 paint=texture(silk,tex);
    vec3 base=linearColor(vColor);
    if(mat==1 || (mat>=20 && mat<=23)) base=mix(base,linearColor(paint.rgb),paint.a);
    // The top leather takes a light glaze. Keep the broad cut planes visible.
    if(mat==28) base=mix(base,linearColor(paint.rgb),.29*paint.a);
    vec3 n=normalize(vNormal);
    if(!gl_FrontFacing) n=-n;
    vec3 facet=normalize(cross(dFdx(vPosition),dFdy(vPosition)));
    n=normalize(mix(n,facet,clay?.27:coat?.045:.025));

    vec3 view=vec3(0,0,1);
    vec3 key=normalize(vec3(-.57,.79,.80));
    vec3 fill=normalize(vec3(.82,.18,.84));
    vec3 rimLight=normalize(vec3(.81,.8,-.52));
    float diff=max(0.,(dot(n,key)+.29)/1.29);
    float bounce=max(0.,dot(n,fill));
    float rim=max(0.,dot(n,rimLight));
    float edge=pow(1.-clamp(n.z,0.,1.),2.7);

    // High frequency shadows follow the tack, including the space inside
    // individual buckles. The broad term stays stable at distant zooms.
    vec2 baked=texture(skin,planeUV.xy).rg;
    float covered=1.-mix(baked.r,baked.g,planeUV.z);
    float fine=1.-smoothstep(.007,.036,max(length(dFdx(planeUV.xy)),length(dFdy(planeUV.xy))));
    float shadow=detail ? mix(ao,covered,.84*fine) : ao;
    float shade=.423+.604*diff+.194*bounce+.078*n.y;
    vec3 gloss=vec3(0);
    if(clay) {
      bool gear=mat==13 || mat==1 || hide || flax || metal;
      base=gear ? vec3(.32,.276,.24) : vec3(.569,.528,.471);
      shade=.24+.69*diff+.17*bounce+.093*n.y;
      gloss=vec3(.033*lobe(n,key+view,48.));
    } else if(metal) {
      // Polished highlights over painted bronze. Two soft boxes and a dark floor.
      vec3 r=reflect(-view,n);
      float bank=smoothstep(.15,.80,r.y)+.54*smoothstep(.61,.86,-r.y);
      float streak=.42*lobe(n,key+view,132.)+.20*lobe(n,fill+view,106.);
      float stripe=exp(-137.*(r.x+.49)*(r.x+.49))*.23;
      shade=.352+.292*diff+.345*bank;
      base*=vec3(1.,.823,.744);
      gloss=vec3(1.,.865,.674)*(streak+stripe+.144*lobe(n,key+view,14.));
    } else if(iris) {
      shade=.87+.18*diff;
      gloss=vec3(.24,.205,.157)*lobe(n,vec3(-.24,.21,1.),202.);
    } else if(mat==26) {
      shade=1.47;
      shadow*=.15;
    } else {
      if(coat) shade=mix(shade,.936,.072);
      if(locks) base*=vec3(1.,1.074,1.08);
      float power=hide ? 43. : locks ? 28. : 17.;
      float strength=hide ? .021 : locks ? .008 : flax ? .004 : .008;
      gloss=vec3(1.,.878,.747)*strength*lobe(n,key+view,power);
    }
    // Narrow warm strip lights on the cut edges of the new design. The
    // material response is view dependent, so it travels with the orbit.
    bool folded=planeStrength>.5&&!clay;
    if(folded) {
      vec3 local=transpose(orbit)*vPosition;
      float farSide=smoothstep(.013,.09,-local.z*orbit[2].z);
      float strip=pow(max(0.,dot(n,normalize(vec3(-.84,.68,.02)))),8.);
      float crown=pow(max(0.,dot(n,normalize(vec3(.25,1.,.04)))),12.);
      float outline=smoothstep(.54,.91,max(-n.x,n.y))*(1.-smoothstep(.055,.41,n.z));
      float roll=max(0.,dot(n,normalize(vec3(-.92,.68,.34))));
      if(coat||locks||hide||flax) {
        shade=.183+.767*diff+.109*bounce+.174*roll;
        if(coat) {
          base*=vec3(1.086,.963,.902);
          shade*=1.-.563*farSide*smoothstep(-.044,.21,-local.y);
        }
        if(locks) base*=vec3(1.16,.997,.995);
        if(hide) base*=vec3(.99,.88,.86);
        if(flax) shade*=1.167;
        float amount=hide?.22:locks?.50:.54;
        gloss+=vec3(1.,.51,.19)*amount*(.81*strip+.64*crown+1.13*outline);
        gloss+=vec3(1.,.55,.29)*.054*pow(roll,6.);
        if(locks||hide) gloss*=.54+.46*max(n.y,0.);
        float grazing=pow(max(0.,-n.x*.80+n.y*.59),4.)*(1.-smoothstep(.20,.64,n.z));
        if(coat||locks) gloss+=vec3(.61,.271,.111)*grazing;
        if(coat) {
          // A low side light picks out the leading edges of the lower limbs.
          // Let light coat markings retain their colour under the upper strip.
          float low=smoothstep(.16,.38,-local.y);
          float bevel=smoothstep(.754,.977,-n.x)*(1.-smoothstep(.15,.55,n.z));
          gloss*=1.-.826*smoothstep(.42,.995,base.r);
          gloss+=vec3(.365,.154,.038)*low*bevel;
          gloss*=1.-.56*low*farSide;
        }
        if(locks) gloss+=vec3(.165,.074,.028)*crown;
        if(hide) gloss+=vec3(.28,.11,.031)*crown;
      } else if(metal) {
        base*=vec3(1.33,1.08,.84);
        gloss+=vec3(1.,.70,.41)*(.55*strip+.46*crown+.26*outline);
      }
    }
    vec3 color=base*shade*(1.-edge*.21)+gloss;
    color+=(base*vec3(.188,.143,.097)+vec3(.012,.008,.004))*rim*rim;
    color*=1.-min(shadow,.98)*vec3(.82,.89,.953);
    if(folded) {
      // Preserve a deep return under the chin, saddle and barrel.
      color*=1.-.217*smoothstep(.04,.58,-n.y);
      color+=vec3(.0026,.0011,.00052);
    } else if(!clay) color+=vec3(.0036,.0019,.0013);
    pixel=vec4(pow(max(color,vec3(0)),vec3(1./2.2)),1.);
  }`;
