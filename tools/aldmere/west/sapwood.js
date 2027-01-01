// Build the three resolutions from the SAME curves. At the end of a
// transition every extra sample lies on a triangle in the next mesh.
// This also runs without Three when building the Blender gallery.
function greenhollowMesh(tree,level){
  const {cos,sin,PI,floor,min,max}=Math,tau=2*PI;
  const {kind,seed,foot,branches,crowns}=tree;
  const pos=[],normal=[],color=[],uv=[],surface=[],next=[],nextNorm=[],nextColor=[],nextV=[],index=[];
  const pale=kind==='birch',pine=kind==='pine'||kind==='spire';
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
  const mix=(p,q,k)=>add(mul(p,1-k),mul(q,k));
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const length=v=>Math.sqrt(dot(v,v));
  const unit=v=>mul(v,1/max(.00001,length(v)));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sat=t=>min(1,max(t,0));
  const noise=i=>{const x=sin(i*78.233+seed*5.937)*43758.5453;return x-floor(x);};
  function tint(rgb){
    return [16,8,0].map(shift=>(((rgb>>shift)&255)/255)**2.2);
  }
  function put(p,n,c,u,v,type,parent=p,pn=n,pc=c,pv=v){
    const i=surface.length;
    pos.push(...p);normal.push(...n);color.push(...c);
    uv.push(type>=2?u*.5:u,v);surface.push(type);next.push(...parent);nextNorm.push(...pn);nextColor.push(...pc);nextV.push(pv);
    return i;
  }
  function quad(a,b,c,d){index.push(a,b,c,c,d,a);}
  const bark=tint(pale?0xded1ac:pine?0x795343:kind==='willow'?0x796347:0xa67652);
  const barkShade=tint(pale?0x947963:0x453031),moss=tint(pale?0x979559:0x808130);
  // A transported frame keeps the grain flowing around elbows and past
  // knots. The roots bury their small ends on sloped ground.
  function tube(points,order,id){
    const last=points.length-1,detail=order===3||order===4;
    if(level===2&&detail)return;
    const leading=order===0,rooted=leading&&id===0&&foot>0;
    // Sink the first ring inside its parent. A flat, cut end on the
    // outside of a swollen branch reads like two pipes crossing.
    const neck=points[0][3];
    // A side limb borrows the supporting branch's normal near the fork.
    // Find the supporting segment once rather than testing each ring.
    let support,closest=neck;
    if(order===1||order===2)for(let i=0;i<id;i++){
      const stem=branches[i].points;
      for(let j=1;j<stem.length;j++){
        const a=stem[j-1],b=stem[j],edge=sub(b,a);
        const inv=1/dot(edge,edge),u=sat(dot(sub(points[0],a),edge)*inv);
        const d=length(sub(points[0],mix(a,b,u)));
        if(d<closest&&a[3]>=.8*neck){
          closest=d;support={a,b,edge,inv};
        }
      }
    }
    const directions=[],frames=[],arc=[0];
    for(let j=0;j<=last;j++){
      if(j>0)arc.push(arc[j-1]+length(sub(points[j],points[j-1])));
      const a=unit(sub(points[max(1,j)],points[max(0,j-1)]));
      const b=unit(sub(points[min(last,j+1)],points[min(j,last-1)]));
      const t=unit(add(a,b));
      directions.push(t);
      const ref=j?frames[j-1]:Math.abs(t[2])<.87?[0,0,1]:[1,0,0];
      frames.push(unit(sub(ref,mul(t,dot(ref,t)))));
    }
    function sample(j,f){
      const a=points[max(j-1,0)],b=points[j],c=points[j+1],d=points[min(j+2,last)];
      const p=b.map((v,i)=>v+.5*f*(c[i]-a[i]+f*(2*a[i]-5*v+4*c[i]-d[i]+f*(3*v-a[i]-3*c[i]+d[i]))));
      const tangent=unit(mix(directions[j],directions[j+1],f));
      const turn=unit(cross(tangent,mix(frames[j],frames[j+1],f)));
      const h=arc[j]+f*(arc[j+1]-arc[j]);
      const slope=(b[3]-c[3])/(arc[j+1]-arc[j]);
      return {p:p.slice(0,3),r:p[3],tangent,h,slope,turn,start:cross(turn,tangent)};
    }
    function rings(l){
      // Every coarse quad divides into four with the SAME diagonal.
      // Short final segments keep the same number of subdivisions.
      const stride=leading||detail?1:2,bands=Math.ceil(last/stride);
      const step=2**((detail?1:2)-l),n=(rooted?6:leading?5:3)*step;
      const rows=[];
      for(let i=0;i<=step*bands;i++){
        const lower=min(floor(i/step),bands-1);
        const t=lower*stride+(i/step-lower)*min(stride,last-lower*stride);
        const j=min(last-1,floor(t)),f=t-j;
        const {p,r,tangent,h,slope,turn,start}=sample(j,f);
        const row=[];
        for(let k=0;k<=n;k++){
          const a=k*tau/n+id*.615+.227*sin(h*1.7)+.08*h;
          const radial=add(mul(start,cos(a)),mul(turn,sin(a)));
          const ridge=sin(a*5+.3*h)+.61*sin(a*3-.53*h)+.33*sin(a*8+1.2*h);
          const grain=.047*ridge*(pale?.37:1);
          const cuff=leading?1+.22*sat(1-p[1]/max(1.32*foot,.1)):
            (1+.17*sat(1-h/(3*neck)))*(.48+.52*sat(h/(neck*.84)));
          const v=add(p,mul(radial,r*cuff*(1+grain)*(n===3?1.135:1)));
          let relief=1;
          if(rooted){
            // Carve the buttresses into the lower trunk. The wood and its
            // brushstrokes run uninterrupted from the fork into the sod.
            const az=k*tau/n,phase=seed*3.19;
            const height=p[1]/foot,base=sat(1-height*.66);
            const flute=.5+.5*cos(az*5+phase+.6*height+.431*sin(az*3+height));
            const tip=1.41+.483*cos(az*3-.6*phase)+.28*sin(az+.45*phase);
            const rise=sat(1-height/tip);
            const reach=foot*rise**1.59*(.073+1.48*flute**2.07)*(.94+.251*sin(2*az+phase));
            relief=1+rise*.76*(flute-.48);
            v[0]+=radial[0]*reach;v[2]+=radial[2]*reach;
            v[1]+=base*(p[1]-v[1]);
          }
          let norm=unit(add(radial,mul(tangent,slope*.84+.11*(cuff-1))));
          if(support&&h<neck*3.7){
            const {a,b,edge,inv}=support;
            const t=dot(sub(v,a),edge)*inv;
            const delta=sub(v,mix(a,b,t)),r=a[3]+(b[3]-a[3])*sat(t);
            const weight=sat(1-(length(delta)-.8*r)/neck)*sat(1-h/(3.7*neck));
            norm=unit(mix(norm,unit(delta),.71*weight));
          }
          const shadow=.5+.5*sin(a*3-.64*h+.47*id);
          const shade=.146+.34*sat(-norm[1])+.27*sat(h/arc[last])+.065*shadow;
          let c=mul(mix(bark,barkShade,shade),1+grain*2.88+.23*sin(a*2+.41*h));
          if(leading&&foot){
            const green=sat(1-v[1]/(foot*1.37)+sin(a*4+h*2)*.35);
            c=mul(mix(c,moss,green*.754*(.73+.27*sin(a-1))),relief);
          }
          row.push({v,norm,c,u:k/n,y:h/(.48+1.354*points[0][3]),axis:p});
        }
        rows.push(row);
      }
      if(rooted){
        for(let i=0;i<rows.length;i++){
          const row=rows[i],below=rows[max(0,i-1)],above=rows[min(rows.length-1,i+1)];
          const f=sat(1.49-row[0].axis[1]/foot);
          if(!f)continue;
          for(let k=0;k<=n;k++){
            const across=sub(row[(k+1)%n].v,row[(k+n-1)%n].v);
            const slope=sub(above[k].v,below[k].v);
            row[k].norm=unit(mix(row[k].norm,unit(cross(across,slope)),f));
          }
        }
      }
      return {rows,n};
    }
    const {rows,n}=rings(level);
    const parent=level===2||level===1&&detail?null:rings(level+1);
    function coarse(i,k){
      if(!parent)return level===2?[]:[rows[i][k].axis];
      const a=k*.5,b=i*.5;
      const j=min(parent.n-1,floor(a)),l=min(parent.rows.length-2,floor(b));
      const row=parent.rows[l],other=parent.rows[l+1],x=a-j,y=b-l;
      const base=row[j],tip=other[j+1],corner=x>y?row[j+1]:other[j];
      const sample=attr=>add(mix(base[attr],tip[attr],min(x,y)),mul(sub(corner[attr],base[attr]),Math.abs(x-y)));
      return [sample('v'),sample('norm'),sample('c'),base.y+(tip.y-base.y)*y];
    }
    for(let i=0;i<rows.length;i++){
      for(let k=0;k<=n;k++){
        const {v,norm,c,u,y}=rows[i][k];
        const a=put(v,norm,c,u,y,pale?1:0,...coarse(i,k));
        if(i&&k)quad(a-n-2,a-n-1,a,a-1);
      }
    }
  }
  branches.forEach(({points,order},i)=>tube(points,order,i));
  if(level<2&&!pine){
    // A fork under each larger spray takes the weight off the single
    // stem. These stay beneath the canopy and dissolve into its shadow.
    branches.forEach(({points,order},i)=>{
      if(order>1||points.length<4)return;
      const t=points[points.length-1],p=points[points.length-3];
      const side=unit(cross(sub(t,p),[0,1,0]));
      const radius=min(.48*p[3],.119);
      for(const sign of [-1,1]){
        if(sign===1&&i%3!==0)continue;
        const offset=sign*(.45+.37*noise(i+99*sign))*min(2.1,length(sub(t,p)));
        const curve=(s,k,b,r)=>[...add(add(mix(p,t,s),mul(side,k*offset)),[0,b*radius,0]),r*radius];
        tube([[...p.slice(0,3),radius],curve(.29,.41,.57,.81),curve(.61,.56,-.61,.59),
          curve(.74,.89,-.18,.39),curve(1,.99,.51,.17)],3,130+i+sign*47);
      }
    });
  }
  // Work marks are part of the alder, not the stool. Keep both bands
  // wrapped around the trunk, including the back, until the tree is cut.
  if(kind==='alder'){
    for(const height of [.918,1.196]){
      const n=12;
      const first=surface.length;
      for(const [dy,rgb] of [[-.024,0xa76136],[.01,0xe5ac65],[.109,0xfadda1],[.15,0xbb763e]]){
        for(let i=0;i<n;i++){
          const a=i*tau/n,r=.211+.005*sin(a*4);
          const p=[(height<1?-.041:-.054)+r*cos(a),height+dy+.024*cos(a)-.022*sin(a)+.009*sin(a*5+height),.023+r*sin(a)];
          const k=put(p,[cos(a),0,sin(a)],tint(rgb),0,0,-1);
          if(k>=first+n){
            const b=k+(i===n-1?1-n:1);
            quad(k-n,k,b,b-n);
          }
        }
      }
    }
  }
  function fruit(p,r,tag){
    const n=7,shade=tint(tag>.5?0xed6926:0xc73114),first=surface.length;
    const q=add(p,[0,r*1.34,0]);
    for(const [y,w] of [[-.89,.24],[-.429,.871],[.196,1],[.773,.834],[.949,.421],[.736,.035]]){
      for(let i=0;i<n;i++){
        const a=i*tau/n,normal=unit([cos(a)*w,y,sin(a)*w]);
        const v=add(p,mul([cos(a)*w,y,sin(a)*w],r));
        const k=put(v,normal,mix(shade,tint(0xffbc35),sat(.72*sin(a+tag*3)*y)),0,0,-1,q);
        if(k>=first+n){
          const b=k+(i===n-1?1-n:1);
          quad(k-n,k,b,b-n);
        }
      }
    }
  }
  function blossom(p,a,r){
    const c=cos(a),s=sin(a);
    const off=(x,y,h)=>[p[0]+r*(h*c-x*s),p[1]+r*y,p[2]+r*(x*c+h*s)];
    const n=unit([c,.53,s]),pink=kind==='briar';
    const center=put(p,n,tint(0xf09734),0,0,-1,p);
    const cream=tint(pink?0xffb5b5:0xfff6d9);
    for(let i=0;i<5;i++){
      const left=tau*i/5;
      const k=surface.length;
      for(const [knot,l] of [[-.66,.34],[-.46,.864],[0,1.048],[.47,.874],[.66,.33]]){
        const t=left+knot;
        put(off(sin(t)*l,cos(t)*l,.32*l),n,mix(cream,tint(0xfffff5),l*.5),0,0,-1,p);
      }
      for(let j=0;j<4;j++)index.push(center,k+j,k+j+1);
    }
  }
  // Crown shoulders stay in all three meshes. The curled edge sprays
  // fold back into the shoulders, never snap to a different tree.
  const shades=(tree.palette||(pine?[0x214143,0x477452,0x9eae59]:
    pale?[0x344e43,0x84ac52,0xdef079]:[0x304937,0x7d9138,0xffcf50])).map(tint);
  const oak=kind==='oak'&&!tree.palette;
  const top=max(...crowns.map(q=>q[1]+q[4]));
  function green(v){
    return v<.52?mix(shades[0],shades[1],sat(v/.52)):mix(shades[1],shades[2],sat((v-.52)/.48));
  }
  const bloom=kind==='pear'||kind==='briar';
  const petal=tint(kind==='pear'?0xffcdc6:0xffb5c1);
  function cluster(q,j){
    const [x,y,z,w,h,d]=q;
    const rng=i=>noise(j*167+51+i);
    // Broad forms sit in each other's shade. This little occlusion
    // calculation runs once on the authoring knots, never per instance.
    let cover=0;
    for(const [u,v,b,r] of crowns){
      if(v<=y+.23*h)continue;
      cover=max(cover,sat(1-Math.hypot(u-x,b-z)/(w*.57+r))*sat(1-(v-y)/(5*r)));
    }
    const light=sat(y/top*1.68-.619-cover*.436+.126*(rng(101)-.5)+(oak?.038:0));
    const angle=rng(51)*tau;
    // Not every crown is a radial umbrella. The upper fans drift
    // sideways, overlap their neighbours and turn toward one lit edge.
    const lean=(rng(158)-.5)*.357,drift=(rng(149)-.5)*.31;
    const sun=angle+.51+rng(129)*2.33,cap=(oak?.824:.74)+.321*rng(131);
    const axis=.39*(rng(149)-.5),tilt=.48*(rng(98)-.5);
    const spot=(a,r,v)=>[
      x+(r*cos(a)+lean*v)*w,
      y+(v*cap+r*(axis*cos(a)+tilt*sin(a)))*h,
      z+(r*sin(a)+drift*v)*d
    ];
    const n=5;
    const base=put(spot(angle+.8,.13,-.227),[0,-1,0],green(.19),.25,.25,2);
    const peak=put(spot(angle+.7,.11,.949),[0,1,0],green(.42+.55*light),.25,.25,2);
    for(let k=0;k<n;k++){
      const a=angle+k*tau/n;
      const r=.736+.141*rng(k),v=.292*(rng(k+16)-.5);
      const color=.184+.184*light+.106*(rng(k+35)-.5);
      const u=.239*cos(a),b=.239*sin(a);
      put(spot(a,r,v+.038),unit([cos(a),.13,sin(a)]),green(color),.25+u,.25+b,2);
      const i=base+2+k,adjacent=base+2+((k+1)%n);
      index.push(peak,adjacent,i,base,i,adjacent);
    }
    // Convex fans cup the light. Large scallops carry the middle read.
    // Finer sprays hang in front of them only when walking under a tree.
    function fan(a,depth,width,high,drop,start,end,glow,tier,column){
      if(level>tier)return;
      const pivot=spot(a,depth,high);
      const c=cos(a),s=sin(a);
      const reach=depth+drop;
      const type=column===1?3:4;
      const flower=bloom&&column===3;
      const tile=pine?3:flower?(tier===2?5:7):column===1?(sin(2*a+.7*j)>.39?6:1):pale?4:2;
      const norm=unit([.67*c,.84,.67*s]);
      const id=surface.length;
      const m=tier===2?1:2;
      for(let i=0;i<=m;i++){
        const t=i/m*2-1,arch=m===1?.79:1-t*t;
        for(let k=0;k<2;k++){
          const r=k?reach+.11*arch:depth+.035*arch;
          const u=t*width*(k?1:pine?.57:.826);
          const v=(k?end:high)+arch*(k?.15:.064)+t*start;
          const p=spot(a,r,v);
          p[0]-=u*s*w;p[2]+=u*c*d;
          const face=unit(add(norm,[-.49*t*s,(k?-.41:.32)+arch*.19,.49*t*c]));
          const shade=glow+.083*arch+(k?-.088:.073)+.073*cos(a-sun);
          const baseU=(tile>3?1:0)+tile%2*.5,baseV=tile%4>1?.5:0;
          const u0=baseU+.006+.488*(cos(a)>.02?i/m:1-i/m),v0=baseV+.006+.488*((tile===1&&tier===1)?k:1-k);
          const pivotSpread=mix(pivot,spot(a,.62,-.02),.41);
          const paint=flower?mul(petal,.58+.35*sat(shade)):green(shade);
          put(p,face,paint,u0,v0,type,level===tier&&tier<2?pivotSpread:p);
          if(i&&k){
            const b=id+2*i;
            quad(b-2,b,b+1,b-1);
          }
        }
      }
    }
    for(let i=0;i<n;i++){
      const a=angle+tau*(i+.52)/n;
      // The broad skirts interlock and hold the overall outline at
      // every range. Alternate the slant and length of the tips so that
      // the outside reads as one bough turning through the light.
      const extent=pine?.764:.907;
      fan(a,.159,extent+.171*rng(62+i),.895+.207*rng(i+22),.968+.206*rng(74+i),
          .361*(rng(107+i)-.5),-.563-rng(98+i)*.397,.24+.448*light+.134*(rng(i+103)-.5),2,1);
      if(oak){
        // High shoulders curve back into the apex. A few hands of
        // strongly lit leaves follow them right out to the skyline.
        const side=.22+.141*rng(262+i);
        const tilt=.241*(rng(306+i)-.5);
        fan(a-.328,.042,.394+side,1.182+tilt,.72,tilt,.06+.38*rng(i+217),
          .374+.532*light,2,2);
        fan(a+.201,.394,.174+side,1.062+tilt,.454,tilt,.123-.287*rng(i+91),
          .341+.469*light,0,2);
      }
      if(!pine&&kind!=='willow'){
        fan(a+.341,.509,.279+.149*rng(81+i),.488+.179*rng(142+i),.546+.168*rng(84+i),
          .339*(rng(i+47)-.5),-.387-.436*rng(i+14),.186+.393*light+.129*rng(i+26),1,2);
        // Curl back beneath the shoulder, so the bottom of the tree
        // has a leafy rim even when the camera is right under a branch.
        fan(a-.092,.12,.566+.221*rng(61+i),.006,.897+.102*rng(i+117),
          .29*(rng(i+37)-.5),-.656-.201*rng(i+13),.082+.167*light,1,1);
      }
      if(bloom&&(kind==='pear'?i%2===0:i===2)){
        // Keep some of the pink blossom on the far silhouette. It rests
        // just on the surface, allowing green to show between racemes.
        fan(a,.272,.675,.996+.19*rng(i+22),1.043+.179*rng(74+i),
          .307*(rng(107+i)-.5),-.782-rng(98+i)*.471,light,2,3);
      }
      if(kind==='willow'&&y<5.84){
        fan(a+.32,.748,.34,.38,.31,.168,-1.549-1.169*rng(32+i),.158+.29*light,2,2);
      }
      if(pale&&i%2===0)fan(a+.37,.62,.246,.284,.37,.089,-.91-.38*rng(36+i),.183+.29*light,2,2);
    }
    if(level===0){
      if(kind==='apple'){
        for(let i=0;i<2;i++){
          const a=angle+tau*(2*i+.5)/n;
          const r=.082*w;
          const p=spot(a,.876,-.63);
          fruit(p,r*1.133,rng(3+i));
          if(j%3!==0)fruit(add(p,[r*1.802,-r*.38,r*.334]),r,rng(4+i));
        }
      }
      if(kind==='pear'||kind==='briar'||kind==='lime'){
        for(let i=0;i<(kind==='lime'?2:5);i++){
          const a=angle+tau*(i+.54)/n,r=(kind==='lime'?.038:.114)*w;
          const p=spot(a,.953,.218-.331*rng(37+i));
          blossom(p,a,r);
          if(j%3!==1)blossom(add(p,[-sin(a)*r*1.198,r*.661,cos(a)*r*1.198]),a-.3,r*.71);
        }
      }
      for(let i=0;i<6;i++){
        const a=angle+tau*(i+.07)/6;
        const side=cos(a-sun);
        const lift=.097*side+.061*sin(2*a);
        fan(a+.113,.042,.302+.235*rng(i+71),.988+.157*rng(i+86)+lift,.625+.321*rng(i+118),
          .308*(rng(i+36)-.5),-.031+.37*rng(111+i)+lift,.333+.421*light+.125*side+.13*(rng(i+43)-.5),0,2);
        if(i%2===0)fan(a-.17,.54,.299+.134*rng(58+i),.299+.417*rng(33+i),.48+.268*rng(131+i),
          .39*(rng(i+43)-.5),-.428-.438*rng(i+29),.152+.303*light+.227*(rng(i+66)-.5),0,2);
      }
    }
  }
  crowns.forEach(cluster);
  return {pos,normal,color,uv,surface,next,nextNorm,nextColor,nextV,index};
}
if(typeof module!=='undefined')module.exports=greenhollowMesh;
