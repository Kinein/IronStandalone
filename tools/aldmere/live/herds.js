// The same painted skins serve the farm, the wildlife and the campaign.
// Preserve the game's combat rig and its replay poses. Fit the visible
// skin to a single live pose, regardless of which detail mesh is in use.
const hollowAnimal=(()=>{
  const cache=new Map(),turn=new ft(),tau=2*Math.PI;
  const scale={wolf:1,boar:.404,stag:.581,ram:.415,ox:.693,hare:.187,goose:.314,moth:.041};
  const stride={wolf:1.415,boar:1.381,stag:2.08,ox:2.181,ram:1.37,hare:1.526,goose:1,moth:1};
  const cap=v=>Math.min(1,Math.max(0,v));
  function description(kind){
    if(cache.has(kind))return cache.get(kind);
    const model=pastureModels[kind],ids={};
    const joints=model.bones.map(([name,parent,x,y,z],i)=>{
      ids[name]=i;return {parent,x,y,z};
    });
    const limbs=[];
    const dist=(a,b)=>Math.hypot(a.y-b.y,a.z-b.z);
    const heading=(a,b)=>Math.atan2(b.z-a.z,b.y-a.y);
    for(const side of ['.L','.R'])for(const front of [true,false]){
      const thigh=ids[(front?'Upper Arm':'Thigh')+side];
      if(thigh==null||kind==='goose')continue;
      const knee=ids[(front?'Forearm':'Shin')+side],foot=ids[(front?'Forefoot':'Hindfoot')+side];
      const a=joints[thigh],b=joints[knee],c=joints[foot];
      const na=heading(a,b),nb=heading(b,c);
      const bend=Math.sign(Math.sin(nb-na))||(front?-1:1);
      const offset=(side==='.L'?0:Math.PI)+(front?0:Math.PI*.792);
      limbs.push({thigh,knee,foot,front,offset,L:dist(a,b),H:dist(b,c),na,nb,bend,
        dy:c.y-a.y,dz:c.z-a.z});
    }
    function unpack({bytes,count,corners}){
      const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(bytes):Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
      const data=new DataView(raw.buffer,raw.byteOffset),bind=new Float32Array(count*3);
      for(let i=0;i<count;i++)for(let k=0;k<3;k++)bind[i*3+k]=data.getInt16(i*14+k*2,true)/8000;
      const faces=new Uint16Array(raw.buffer,raw.byteOffset+count*14,corners);
      const pigment=Float32Array.from(raw.subarray(count*14+corners*2),n=>(n/255)**2);
      return {raw,bind,faces,pigment,count,posed:new Float32Array(count*3)};
    }
    const result={ids,joints,names:model.bones.map(b=>b[0]),limbs,near:unpack(model.near),far:unpack(model.far)};
    cache.set(kind,result);
    return result;
  }

  // Weighted bind-space positions before expanding to the flat-shaded
  // corners. The depth pass, picking and lighting see the same movement.
  function deform({bind,count,posed,raw,faces},palette,position){
    for(let i=0;i<count;i++){
      const k=i*3,x=bind[k],y=bind[k+1],z=bind[k+2];
      let a=0,b=0,c=0;
      for(let j=i*14+6,end=j+8;j<end&&raw[j+1];j+=2){
        const m=palette[raw[j]].elements,w=raw[j+1]/255;
        a+=(m[0]*x+m[4]*y+m[8]*z+m[12])*w;
        b+=(m[1]*x+m[5]*y+m[9]*z+m[13])*w;
        c+=(m[2]*x+m[6]*y+m[10]*z+m[14])*w;
      }
      posed[k]=a;posed[k+1]=b;posed[k+2]=c;
    }
    const array=position.array;
    for(let i=0,j=0;i<faces.length;i++){
      const k=3*faces[i];array[j++]=posed[k];array[j++]=posed[k+1];array[j++]=posed[k+2];
    }
    position.needsUpdate=true;
  }
  function fit(kind,material,k=1,coat=''){
    const wolf=kind==='wolf';
    const skin=description(kind),{ids,joints,limbs}=skin;
    const palette=joints.map(()=>new Re()),angles=joints.map(()=>new A());
    const sizes=new Map();
    function shape(data){
      if(!sizes.has(data)){
        const geo=new Oe();
        const pos=new He(new Float32Array(data.faces.length*3),3);
        pos.setUsage(Ii);
        geo.setAttribute('position',pos);
        // Keep the leader's bright bib and dark shoulders legible in
        // the shade. Pups keep the same markings in a lighter tawny coat.
        let paint=data.pigment;
        if(wolf&&coat){
          paint=paint.slice();
          for(let i=0;i<paint.length;i+=3){
            const r=paint[i],g=paint[i+1],b=paint[i+2];
            if(b<.014||r<.028||r>g*2.83)continue;
            if(coat==='leader'){
              const light=.25*r+.68*g+.07*b;
              const k=light<.136?.681:light>.389?1.31:1.014;
              paint[i]=(.71*r+.29*light)*k;paint[i+1]=(.811*g+.216*light)*k;paint[i+2]=(.831*b+.29*light)*k;
            }else{
              paint[i]*=r<.35?1.64:1.12;paint[i+1]*=r<.35?1.296:1.071;paint[i+2]*=1.073;
            }
          }
        }
        if((kind==='captain'||kind==='collector'||kind==='redmask')&&coat){
          // Keep the masks red. Borrowed cloth has different dyes for
          // the three captains and the two ranks along the road.
          paint=paint.slice();
          for(let i=0;i<paint.length;i+=3){
            const r=paint[i],g=paint[i+1],b=paint[i+2];
            if(kind==='captain'&&g>.069&&r<g*1.36&&g>b*1.71&&r<.37){
              if(coat==='bow'){paint[i]=r*.36;paint[i+1]=g*1.52;paint[i+2]=g*1.76;}
              if(coat==='maul'){paint[i]=r*2.85;paint[i+1]=g*1.24;paint[i+2]=b*.69;}
            }else if(kind==='redmask'&&g>.025&&r<g*1.54&&g>b*1.63){
              if(coat==='dusk'){paint[i]=r*.77;paint[i+1]=g*.96;paint[i+2]=g*1.36;}
              if(coat==='rush'){paint[i]=r*.72;paint[i+1]=g*1.27;paint[i+2]=b*1.64;}
            }else if(coat==='chief'&&r<g*1.62&&r>.081&&b>.043){
              paint[i]=r*2.31;paint[i+1]=g*1.58;paint[i+2]=b*.62;
            }
          }
        }
        geo.setAttribute('color',new He(paint,3));
        geo.boundingSphere=new Qt(new A(0,1.43,0),4.21);
        sizes.set(data,geo);
      }
      return sizes.get(data);
    }
    const mesh=new we(shape(skin.far),material);
    material.flatShading=true;
    mesh.name='Greenhollow '+kind;
    mesh.scale.setScalar((scale[kind]??1)*k);
    mesh.castShadow=mesh.receiveShadow=true;
    let last,speed=0,frame=-1,phase=0;
    let tilting,tiltAt=0;
    // The survey has a finer cut at the banks. Estimate the support
    // plane under the hooves, never the height of a distant tile.
    function plant(land,p,yaw,dt,dist,mult=1){
      if(dist>39)return;
      if(!tilting||(tiltAt-=dt)<0){
        const u=Math.sin(yaw),v=Math.cos(yaw);
        const h=mesh.scale.x*mult;
        const y=(a,b)=>land.ground(p.x+h*(u*a+v*b),p.z+h*(v*a-u*b));
        const clamp=x=>Math.min(.31,Math.max(-.31,x));
        const pitch=wolf?clamp(Math.atan2(y(-.447,0)-y(.39,0),.837*h)):
          clamp(Math.atan2(y(-1.39,0)-y(.65,0),2.04*h));
        const roll=dist<21?clamp(Math.atan2(y(-.43,.57)-y(-.43,-.57),1.14*h)):0;
        if(!tilting){mesh.rotation.x=pitch;mesh.rotation.z=roll;}
        tilting={pitch,roll};tiltAt=dist<12?.125:.242;
      }
      mesh.rotation.x+=(tilting.pitch-mesh.rotation.x)*Math.min(1,dt*11);
      mesh.rotation.z+=(tilting.roll-mesh.rotation.z)*Math.min(1,dt*11);
    }
    function bend(name,x,y=0,z=0){
      const joint=angles[ids[name]];
      if(joint)joint.set(x,y,z);
    }
    function update(dt,dist,t,move,feed,look=0,strike=0,fall=0){
      const close=dist<(last===skin.near?32:27),data=close?skin.near:skin.far;
      const run=cap((move-2.37)*.236);
      if(fall===0)phase+=dt*move*tau/(stride[kind]*k*(1+run*.62));
      const next=Math.floor(t*(close?60:dist<59?21:dist<115?7:1.71));
      if(data===last&&next===frame&&fall===0&&!strike)return;
      frame=next;last=data;
      mesh.geometry=shape(data);
      mesh.castShadow=dist<66;
      speed+=(cap(move*1.94)-speed)*Math.min(1,dt*(close?11:21));
      const wave=Math.cos(phase),breath=Math.sin(t*2.7),sniff=Math.sin(t*6.28);
      const gait=speed*(1-fall);
      const drift=feed*(1-strike)*(1-fall);
      const roll=fall*1.596;
      let bob=.009*breath+gait*(-.087+.041*Math.cos(phase*2));
      if(kind==='moth'){
        const wings=.698+.689*Math.sin(t*31)+.117*Math.sin(t*18.3);
        bend('Wing.L',0,0,wings);bend('Wing.R',0,0,-wings);
        bend('Abdomen',.12*breath);
        bend('Head',-.14,.052*sniff);
      }else if(kind==='goose'){
        bend('Neck',.127*breath+.61*drift,.143*sniff);
        bend('Nape',.413*drift,.102*breath);
        bend('Head',-.1*breath+.19*drift,.12*breath);
        bend('Jaw',-.214+.093*Math.pow(Math.max(0,sniff),6));
        for(const sign of [-1,1]){
          const side=sign<0?'.L':'.R';
          bend('Thigh'+side,-.93+.47*sign*wave*gait);
          bend('Shank'+side,-.35+.37*sign*Math.sin(phase)*gait);
          bend('Foot'+side,.31*wave);
          bend('Wing'+side,0,sign*.057*breath);
        }
      }else{
        const rabbit=kind==='hare',stag=kind==='stag',ox=kind==='ox';
        const pace=rabbit?1:0;
        const lean=drift*(wolf?.174:stag?.635:ox?.297:kind==='ram'?.327:0);
        bend('Chest',lean);
        if(wolf)bob=.007*breath+gait*(-.026+.023*Math.cos(2*phase))-.031*drift;
        if(rabbit)bob+=gait*(.146+.431*Math.max(0,Math.sin(phase)));
        bend('Neck',drift*(stag?1.102:ox?.658:rabbit?.046:kind==='ram'?.879:.369)+.042*breath+.044*gait*wave-strike*.448,look*.49);
        bend('Head',drift*(stag?.111:rabbit?0:.136)+(rabbit?.019:.046)*sniff+.121*strike,.088*breath+look*.82,.053*sniff);
        for(const s of [-1,1]){
          const a=Math.max(0,Math.sin(t*1.64+s*2.34))**14;
          bend('Ear.'+(s<0?'R':'L'),-.163*a-.14*gait*pace,.214*s*a,.142*s*breath*pace);
        }
        bend('Tail',.063*sniff,.3*breath);bend('Tail.02',0,.245*breath);
        if(wolf){
          // Follow the ground scent with the whole forequarter. Rear
          // paws stay under the hips while the jaw opens for the bite.
          const alert=-.063+.034*sniff+.041*wave*gait;
          bend('Neck',alert+1.052*drift-.334*strike-.069*run,look*.49);
          bend('Head',.027*breath+.126*strike+.18*drift,.091*drift*sniff+look*.79,.058*sniff);
          bend('Jaw',.018+.046*breath+.121*gait+.574*strike+.122*fall);
          bend('Tail',-.034-.098*breath+.412*run+.157*strike,.147*sniff);
          bend('Tail.02',.161*run+.075*breath,.218*breath);
          bend('Tail.03',.107*sniff,.296*Math.sin(t*2.71-.81));
        }
        // Two-link inverse kinematics in the stride plane. The support
        // foot travels backwards as the animal advances, while the other
        // folds and clears the ground. Keep each hoof flat until toe-off.
        for(const leg of limbs){
          const {thigh,knee,foot,front,offset,L,H,na,nb,bend,dy,dz}=leg;
          const a=phase+(rabbit?(front?1.787:.118):offset);
          const swing=Math.sin(a),flex=Math.max(0,swing);
          const lift=gait*(wolf?.109:rabbit?.32:stag?.29:.215)*flex;
          const reach=gait*(wolf?.236:stag?.563:rabbit?.235:.389)*(1+.31*run)*-Math.cos(a);
          let y=dy+lift-bob*(rabbit?.27:1),z=dz+reach;
          // Grazers lower the shoulder as well as turning their necks.
          // Undo that shoulder arc at the planted front hoof.
          if(front&&lean){
            const pivot=joints[ids.Chest],joint=joints[thigh];
            const h=joint.y-pivot.y,d=joint.z-pivot.z;
            y+=h*(1-Math.cos(lean))+d*Math.sin(lean);
            z+=d*(1-Math.cos(lean))-h*Math.sin(lean);
          }
          const angle=bend*Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-L*L-H*H)/(2*L*H))));
          const upper=Math.atan2(z,y)-Math.atan2(H*Math.sin(angle),L+H*Math.cos(angle));
          const u=upper-na,l=angle-(nb-na);
          angles[thigh].x=u-(front?lean:0);angles[knee].x=l;angles[foot].x=-u-l+gait*.313*flex;
        }
      }
      bend('Body',-.042*strike,0,roll);
      for(let i=0;i<joints.length;i++){
        const {parent,x,y,z}=joints[i],a=angles[i],m=palette[i];
        turn.rotation.set(a.x,a.y,a.z,'YXZ');
        m.makeRotationFromEuler(turn.rotation);
        const e=m.elements;
        e[12]=x-(x*e[0]+y*e[4]+z*e[8]);
        e[13]=y-(x*e[1]+y*e[5]+z*e[9]);
        e[14]=z-(x*e[2]+y*e[6]+z*e[10]);
        if(i===ids.Body){
          e[13]+=bob-fall*(y-(wolf?.247:kind==='stag'?.65:1.05));
          if(wolf&&fall>0)e[13]+=.172*Math.sin(Math.PI*fall);
          e[14]+=(wolf?.137:.287)*strike;
        }
        if(parent>=0)m.premultiply(palette[parent]);
      }
      deform(data,palette,mesh.geometry.attributes.position);
    }
    // The human rigs own aiming, hand sockets, hit reactions, posture
    // and all ground contact. Skin the painted clothing directly to that
    // pose. Never bake the gallery pose or the parent's world transform.
    function dress(rig,dist,time){
      const close=dist<(last===skin.near?30:24),data=close?skin.near:skin.far;
      const next=Math.floor(time*(close?75:dist<56?25:dist<105?11:3));
      if(data===last&&next===frame)return;
      frame=next;last=data;
      mesh.geometry=shape(data);
      mesh.castShadow=dist<66;
      for(let j=0;j<joints.length;j++){
        const bone=rig.bones[rig.B[skin.names[j]]],m=palette[j];
        const parent=joints[j].parent;
        bone.updateMatrix();
        m.copy(bone.matrix);
        if(parent>=0)m.premultiply(palette[parent]);
      }
      for(let j=0;j<joints.length;j++){
        const {x,y,z}=joints[j],e=palette[j].elements;
        e[12]-=x*e[0]+y*e[4]+z*e[8];
        e[13]-=x*e[1]+y*e[5]+z*e[9];
        e[14]-=x*e[2]+y*e[6]+z*e[10];
      }
      deform(data,palette,mesh.geometry.attributes.position);
    }
    function dispose(){
      mesh.removeFromParent();
      for(const geo of sizes.values())geo.dispose();
    }
    return {mesh,kind,faceKey:kind+'/'+coat,bind:skin.near,
      get colors(){return shape(skin.near).attributes.color.array;},update,plant,dress,dispose};
  }
  return {fit};
})();

function hollowAppearance(m,dt){
  if(m.spawn?.grp?.zone!=='greenhollow'||!m.game.westlands)return;
  // Story disguises use combat stats from the regular table. Tom is a
  // villager, and the bandit's borrowed stance mustn't put a mask on him.
  const town=m.typeId==='bandit'||m.typeId==='bandit_thug';
  if(town&&m.expedition?.spare)return;
  const suit=town?(m.typeId==='bandit_thug'?'collector':m.expedition?.strong?'captain':'redmask'):
    m.typeId==='goblin'?'mossfang':m.typeId==='goblin_hexer'?'hexer':m.typeId==='kobold'?'deepdelve':null;
  const young=m.typeId==='wolf_young';
  const kind=suit??(young?'wolf':m.typeId==='den_keeper'?'boar':m.typeId);
  if(!suit&&kind!=='boar'&&kind!=='stag'&&kind!=='wolf')return;
  const d=Ti(m.pos,m.game.player.pos);
  let skin=m.pastureSkin;
  if(!skin){
    for(const child of m.rig.meshes)child.visible=false;
    const roll=m.spawn.gearRoll??.5;
    const coat=suit?m.expedition?.id??(roll>.72?'rush':roll<.37?'dusk':''):
      m.expedition?.id==='leader'?'leader':young?'pup':'';
    const scale=suit?1:coat==='leader'?1.137:.95+.11*roll;
    skin=m.pastureSkin=hollowAnimal.fit(kind,m.material,scale,coat);
    m.root.add(skin.mesh);
    skin.t=(m.spawn.gearRoll??.5)*71;
  }
  if((m.frozenT>0||m.hexT>0)&&skin.ready)return;
  skin.ready=true;
  const time=skin.t+=dt;
  if(suit){skin.dress(m.rig,d,time);return;}
  const dip=m.state==='idle'&&m.curSpeed<.3?m.hollow?.feeding??Math.max(0,Math.sin(time*1.76)-.22):0;
  const action=m.anim.action;
  const strike=m.state==='combat'&&action?Math.sin(Math.PI*Math.min(1,action.t/Math.max(.01,action.dur))):0;
  const fall=m.dead?Math.min(1,m.deadT*1.83):0;
  skin.plant(m.game.westlands.land,m.pos,m.yaw,dt,d,m.root.scale.x);
  skin.update(dt,d,time,m.curSpeed,dip,m.hollow?.glance??0,strike,fall*fall*(3-2*fall));
}

// Life at the mill and in the pens. These animals never occupy a combat
// slot, target a player, drop loot or show up as enemies on the compass.
// Their paths are short working spaces. A startled hare has actual cover.
function hollowStock(){
  // Use the same trail frame for grazing ranges and their landmarks.
  function local(key,kind,k,...stops){
    const {x,z,turn}=liveLandscape.bend(key),a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    return [kind,k,...stops.map(([u,v,wait,facing])=>
      [x+c*u+s*v,z+c*v-s*u,wait,facing===undefined?undefined:turn+facing])];
  }
  return [
    ['ox',1.013,[-5494,-3690,9,-126],[-5491,-3688,7],[-5492.734,-3683.53,13,91]],
    ['ox',.83,[-5489,-3682.1,5,21],[-5488.83,-3686.3,12],[-5490.2,-3685.11,4]],
    ['ox',.974,[-5475.67,-3601.4,8,-112],[-5478.241,-3603.2,17],[-5481.62,-3604.251,6]],
    ['hare',.94,[-5511.64,-3595,7,82],[-5512,-3592.9,6],[-5515.6,-3595.873,8]],
    ['hare',1.12,[-5524,-3520.81,10,57],[-5523.91,-3516.6,4],[-5521,-3513,8]],
    ['ram',1.02,[-5508,-3472,5,-12],[-5509,-3475,2],[-5506,-3475.422,7,107]],
    ['ram',.86,[-5504.2,-3476,6,104],[-5508,-3477,5],[-5507,-3472,3]],
    ['ram',.75,[-5506,-3471,8,75],[-5508,-3470,4],[-5509,-3472,12]],
    ['boar',.731,[-5501.353,-3433.412,6,-21],[-5499.231,-3436.161,7,168],[-5498.015,-3433.817,11],[-5502.24,-3429.241,5]],
    ['boar',.848,[-5494.812,-3436.527,5,131],[-5493.394,-3431.49,9],[-5492.618,-3434.741,4]],
    ['ram',1.083,[-5486,-3437,6,123],[-5484,-3435.72,7],[-5485.21,-3432.36,5],[-5487,-3433.4,8]],
    ['ram',.814,[-5479,-3430,9,92],[-5482,-3434,6],[-5483,-3436.2,9]],
    ['ram',.65,[-5478,-3434,5,53],[-5477.3,-3438,13],[-5475.66,-3437.64,5]],
    ['hare',1.046,[-5473.851,-3336.36,7,-39],[-5474.984,-3338.31,8],[-5477.722,-3337.71,6]],
    ['hare',.94,[-5503,-3261,9,33],[-5508.4,-3263,8],[-5507,-3258.15,10]],
    local('pear','hare',.917,[-5.21,5.12,7,-24],[-6.47,7.36,8],[-8.37,8.29,5]),
    local('cliff','hare',1.116,[6.27,10.664,5,21],[4.327,12.243,2],[8.637,15.886,4]),
    local('saddle','ram',.831,[7.34,-4.27,8,-12],[7.129,.604,9,71],[10.113,-3.517,10]),
    local('saddle','ram',.936,[12.644,5.37,9,-62],[14.437,2.218,4],[12.723,-2.14,8],[9.687,2.41,6]),
    local('saddle','ram',1.065,[6.325,3.874,9,-64],[8.617,7.429,6],[10.713,11.284,7],[9.441,3.114,4]),
    local('saddle','ram',.704,[10.762,-7.051,8,47],[10.236,-4.226,4],[7.674,-6.564,12]),
    local('walking','hare',.91,[5.47,3.611,5,102],[6.684,5.427,9],[7.734,8.473,8]),
    local('shade','hare',1.081,[3.962,7.833,7,5],[6.861,6.818,6],[9.186,7.047,9]),
    local('gap','hare',.91,[-13.65,-20.622,8,90],[-9.067,-18.611,12],[-8.75,-22.546,7]),
    local('table','hare',.863,[-6.018,-11.857,7,-126],[-8.717,-8.163,12],[-7.327,-11.662,3]),
    local('bracken','ram',1.01,[-6.303,-15.097,8,98.75],[-8.76,-17.634,5],[-6.552,-20.441,12],[-5.821,-17.332,6]),
    local('bracken','ram',0.648,[-8.166,-15.319,11,89.75],[-7.6,-19.282,7],[-5.371,-17.022,3]),
    local('bracken','ram',0.914,[-12.14,-21.314,7,-103.25],[-13.763,-17.588,8],[-10.068,-16.499,6]),
    local('bracken','ox',1.087,[8.496,-27.297,17,-164.25],[7.84,-23.544,11],[8.92,-25.99,7]),
    local('bracken','hare',1.01,[2.656,9.84,9,-9.25],[6.55,11.889,6],[3.263,13.447,8]),
    local('split','hare',.92,[-8.373,-13.352,6,176],[-7.647,-12.357,3],[-9.731,-9.819,8]),
    local('dam','hare',1.112,[6.917,-9.128,3,111],[5.562,-11.638,7],[9.828,-10.312,6]),
    local('wick','ox',1.031,[8.667,.745,12,-114],[12.932,.026,7],[10.448,2.691,11],[8.149,1.48,4]),
    local('wick','ox',.789,[11.017,-5.063,4,-72],[8.718,-2.968,8],[7.311,-4.511,5],[9.776,-6.572,7]),
    local('wick','ram',.886,[-6.763,11.917,8,132],[-8.23,9.277,4],[-6.667,8.117,6]),
    local('wick','ram',.716,[-3.348,11.681,7,128],[-1.868,8.14,11],[-3.97,9.773,6]),
    local('verge','hare',1.112,[2.93,9.227,8,42],[3.812,6.851,3],[3.664,5.876,7],[2.881,7.26,1]),
    local('copseView','hare',.927,[-4.961,-2.166,2,114],[-6.037,-6.412,7],[-2.947,-3.751,5]),
    local('wicket','ram',.983,[-6.461,8.587,8,-148],[-4.359,9.817,4],[-3.224,7.886,11],[-4.289,6.213,7]),
    local('wicket','ram',.654,[-5.027,10.368,5,131],[-3.154,9.471,11],[-4.552,12.838,6],[-5.792,13.816,7]),
    local('wicket','ram',.82,[-7.285,9.76,6,56],[-7.932,13.195,12],[-5.762,10.34,8]),
    local('wheel','hare',.927,[-3.337,-5.924,7,-46],[-3.937,-8.072,2],[-4.994,-11.62,11],[-3.188,-9.641,3]),
    local('harrow','hare',.879,[-3.391,5.939,8,-61],[-2.412,3.456,9],[-2.539,.726,4]),
    local('coop','boar',.762,[-5.622,8.437,8,-81],[-3.969,6.452,4],[-4.236,9.276,6],[-8.374,11.948,11]),
    local('coop','hare',1.012,[3.123,-4.749,12,-92],[5.25,-3.611,4],[8.119,-6.719,9]),
    // A wide, irregular figure through the break in both fences.
    // Youngsters stay mostly by the shelter and take shorter turns.
    local('garth','ram',.982,[-5.918,.538,6,109],[-1.42,.236,.13],[4.418,-1.75,.41],
      [9.376,-1.821,14,59],[6.726,-3.417,3],[-1.733,-.359,.12],[-7.627,1.279,12]),
    local('garth','ram',.733,[-8.747,2.011,11,149],[-4.46,1.859,3],[-3.772,-.064,8],[-7.599,-.964,7]),
    local('garth','ram',.854,[8.979,-.763,4,-117],[6.589,-1.653,8],[6.257,-3.733,6],[9.823,-3.227,12]),
    local('garth','ram',1.052,[-11.871,4.419,12,-107],[-12.881,1.549,4],[-10.337,.931,6],[-11.139,4.584,8]),
    local('garth','ox',.912,[-11.131,-2.131,13,158],[-9.161,-.798,6],[-10.114,-1.623,9]),
    local('garth','hare',.986,[5.811,-9.119,12,-48],[4.126,-12.982,5],[6.261,-15.753,6],[5.881,-10.526,7]),
    local('timber','hare',1.113,[-4.622,5.259,8,53],[-8.094,7.773,6],[-7.54,5.351,9]),
  ];
}
function greenhollowPasture(g,w){
  const stock=[];
  const {wakes}=w.scenery;
  function animal(kind,k,x,z,view){
    const time=13.45+stock.length*17.53;
    const a={kind,k,x,z,view,time,root:new ft(),hold:0,feed:0,speed:0};
    stock.push(a);
    return a;
  }
  for(const [kind,k,...path] of hollowStock()){
    const [x,z,hold,turn]=path[0];
    const a=animal(kind,k,x,z,kind==='hare'?47:117);
    Object.assign(a,{path,idx:0,hold:hold*(.31+.46*Math.abs(Math.sin(a.time))),yaw:turn*Math.PI/180});
  }
  for(const [i,k] of [1.01,.875,.733].entries()){
    const a=animal('goose',k,-5501.54,-3381.863,79);
    a.index=i;
  }
  for(const [x,z,count] of [[-5508.15,-3616.6,2],[-5447,-3327,3],[-5504,-3375,2],[-5512,-3364,1],[-5423.3,-3327,1]]){
    for(let i=0;i<count;i++)animal('moth',1-.12*i,x,z,21);
  }
  for(const r of w.country.pasture.resources){
    if(['glen/hour','glen/nectar','glen/moondrop','glen/lee','glen/whitebark'].includes(r.key)){
      animal('moth',1.09,r.x,r.z,21);
      animal('moth',.916,r.x-.834,r.z+.397,21);
    }
  }
  function stockPose(a,t,d,dt){
    const {path,kind,root}=a,p=root.position;
    const rabbit=kind==='hare',alert=d<(rabbit?4:3.37);
    if(!a.ready){p.set(a.x,w.land.ground(a.x,a.z),a.z);a.ready=true;}
    a.cool=Math.max(0,(a.cool||0)-dt);
    if(alert&&rabbit&&!a.cool){
      const o=g.player.pos;
      let far=d+.64;
      for(const [j,[x,z]] of path.entries()){
        const delta=Math.hypot(x-o.x,z-o.z);
        if(delta>far&&hollowClear({game:g},p,{x,z})){
          a.idx=j;a.goal=path[j];a.hold=0;far=delta;
        }
      }
      a.flight=1;a.cool=4.3;
    }
    const turn=(target,pace)=>{
      const v=Si(target-a.yaw);
      a.yaw=Si(a.yaw+Math.max(-pace*dt,Math.min(pace*dt,v)));
      return Math.cos(v);
    };
    let speed=0;
    if(a.hold>0){
      a.hold-=dt;
      if(alert)turn(Math.atan2(g.player.pos.x-p.x,g.player.pos.z-p.z),1.85);
      else if(path[a.idx][3]!=null)turn(path[a.idx][3]*Math.PI/180,1.22);
    }else{
      if(!a.goal){a.idx=(a.idx+1)%path.length;a.goal=path[a.idx];}
      const [x,z,hold]=a.goal,dx=x-p.x,dz=z-p.z;
      const len=Math.hypot(dx,dz),aligned=turn(Math.atan2(dx,dz),rabbit?11:2.07);
      if(len<.054){
        a.hold=hold*(.84+.3*Math.cos(.768*t));a.goal=null;a.flight=0;
      }else if(aligned>.82){
        speed=Math.min(len/dt,(rabbit?(a.flight?5.2:1.75):kind==='ox'?.625:.819)*(.93+.19*Math.sin(t*1.471)));
        p.x+=dx*speed*dt/len;p.z+=dz*speed*dt/len;
        p.y=w.land.ground(p.x,p.z);
      }
    }
    a.feed+=(Number(!alert&&a.hold>.31&&Math.sin(t*1.68)<.76)-a.feed)*Math.min(1,dt*3.1);
    a.speed=speed;
    root.rotation.y=a.yaw;
    a.skin.plant(w.land,p,a.yaw,dt,d);
  }
  function pondPose(a,t){
    const {index:i,root}=a,p=root.position;
    const angle=(g.time*.221+.38*Math.sin(.28*g.time)+.562*i);
    const r=3.12-.49*i,dx=-r*Math.sin(angle),dz=.937*r*Math.cos(angle);
    const x=a.x+r*Math.cos(angle),z=a.z+.937*r*Math.sin(angle);
    p.set(x,w.land.brook.stage(x,z)-.272*a.k+.016*Math.sin(3*t),z);
    root.rotation.set(.039*Math.sin(2.61*t),Math.atan2(dx,dz),.06*Math.sin(2.13*t),'YXZ');
    wakes[i].set(x,z,Math.sin(root.rotation.y),Math.cos(root.rotation.y));
    a.speed=r*(.221+.106*Math.cos(.28*g.time));
    a.feed=Math.max(0,Math.sin(.944*t))**7;
  }
  function flit(a,t){
    const p=a.root.position,angle=t*1.49+.76*Math.sin(t);
    const x=a.x+.82*Math.sin(angle),z=a.z+.546*Math.cos(1.43*angle);
    const yaw=Math.atan2(.82*Math.cos(angle),-.78*Math.sin(1.43*angle));
    p.set(x,w.land.ground(a.x,a.z)+.815+.16*Math.cos(3.21*t)+.221*Math.sin(1.29*t),z);
    a.root.rotation.set(.14*Math.sin(t),yaw,.33*Math.cos(t*2.7),'YXZ');
  }
  return function visit(dt,live,touch){
    const p=g.player.pos;
    const nearby=live&&p.x< -4200&&p.z< -1800;
    for(const a of stock){
      const d=nearby?Math.hypot(p.x-a.x,p.z-a.z):Infinity;
      if(d>a.view){
        if(a.root.parent){
          a.root.removeFromParent();
          if(a.kind==='goose')wakes[a.index].set(0,0,0,1);
        }
        continue;
      }
      if(!a.skin){
        a.skin=hollowAnimal.fit(a.kind,y0(),a.k);
        a.root.add(a.skin.mesh);
      }
      if(!a.root.parent)g.scene.add(a.root);
      const t=a.time+=dt;
      if(a.kind==='goose')pondPose(a,t);
      else if(a.kind==='moth')flit(a,t);
      else {stockPose(a,t,d,dt);touch(a.root.position,a.kind==='hare'?.49:.84);}
      a.skin.update(dt,d,t,a.speed,a.feed);
    }
  };
}
