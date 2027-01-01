// The same ink layer at the scale of a bootpath, a farm and a valley.
// Bake it once from the deployed pieces. Field notes and the world's
// quests, fog, mail, resource and player markers are separate layers.
function greenhollowSketch(west,kit,land){
  const brook=land.brook;
  const left=-5816,top=-3928,width=1360,height=2184,rad=Math.PI/180;
  const roofs=new Map([
    ['Grist mill',[4.2,3.8]],['Red fold',[4.2,3.3]],['Southgate watch',[3.4,3.4]],
    ['Apple loft',[4.5,3.8]],['Breached watch',[4.9,3.6]],['Dovecote',[2.7,2.7]],
    ['Rest chapel',[4.2,3.8]],['Cottage',[3.6,3.1]],['Translator',[3.6,3.1]],
    ['Open house',[3.6,3.1]],['Broken wagon',[3.1,2.5]],['Scout tent',[3,3]],
    ['Log shelter',[3.8,2.7]],['Oven shelter',[2.9,2.1]],['Bee house',[2.1,1.6]],
    ['Charcoal kiln',[2.4,2.4]],['Watch canopy',[2.5,1.9]],['Cider stall',[1.9,1.2]],['Windpump',[2.5,2.5]],
    ['Well',[1.9,1.9]],['Ore headframe',[3.1,2.6]],['Torn shelter',[1.76,1.8]],['Hay cart',[1.39,2.12]]
  ]);
  // Low relief is prepared on opening the detailed sheet. Take contour
  // lines from the same ground the Hand stands on (12 m vertical steps).
  // This is independent of the small, frequently updated compass.
  let relief,lines;
  function contour(){
    const step=16,w=width/step,h=Math.ceil(height/step),n=w+1;
    const heights=new Float32Array(n*(h+1));
    for(let i=0;i<heights.length;i++)
      heights[i]=land.ground(left+i%n*step,top+Math.floor(i/n)*step);
    relief=document.createElement('canvas');
    relief.width=w;relief.height=h;
    const c=relief.getContext('2d'),image=c.createImageData(w,h);
    lines=new Path2D();
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const index=i+j*n,a=heights[index],b=heights[index+1],d=heights[index+n],e=heights[index+n+1];
      const light=(e-a+.255*(b-d))/step,at=(i+j*w)*4;
      const wet=(a+b+d+e)<230;
      image.data.set(light>.008?[255,235,162,Math.min(116,light*236)]:
        [wet?46:69,wet?89:69,wet?83:58,Math.min(145,16-light*244)],at);
      const x=left+i*step,z=top+j*step;
      for(let y=Math.ceil(Math.min(a,b,d,e)/12)*12;y<=Math.max(a,b,d,e);y+=12){
        const hits=[];
        if((a<y)!==(b<y))hits.push([x+(y-a)/(b-a)*step,z]);
        if((b<y)!==(e<y))hits.push([x+step,z+(y-b)/(e-b)*step]);
        if((d<y)!==(e<y))hits.push([x+(y-d)/(e-d)*step,z+step]);
        if((a<y)!==(d<y))hits.push([x,z+(y-a)/(d-a)*step]);
        for(let k=0;k+1<hits.length;k+=2){lines.moveTo(...hits[k]);lines.lineTo(...hits[k+1]);}
      }
    }
    c.putImageData(image,0,0);
  }
  // Tiny pen and wash elevations. The bole and the line of light on a
  // crown help separate adjacent trees without giving each tree a label.
  const pine=new Path2D('M0 -1.12 L.52 -.25 .28 -.29 .72 .23 .4 .19 .85 .79 Q0 1.08 -.79 .68 L-.34 .18 -.68 .24 -.25 -.32 -.5 -.25 Z');
  const oak=new Path2D('M-.29 -.86 Q.23 -1.22 .49 -.76 Q.92 -.72 .86 -.28 Q1.26 .14 .77 .46 Q.8 .88 .22 .78 Q-.13 1.12 -.53 .74 Q-1 .7 -.91 .23 Q-1.24 -.19 -.83 -.49 Q-.74 -.96 -.29 -.86Z');
  const sun=new Path2D('M-.77 .03 Q-.84 -.25 -.57 -.36 Q-.6 -.59 -.31 -.62 Q.03 -.92 .32 -.65');
  const trunk=new Path2D('M-.39 .41 Q-.18 .56 .1 .44 L.1 .89 .28 1.09 -.36 1.09 -.19 .81 -.19 .51 M.19 .45 Q.42 .46 .52 .27');
  const outcrop=new Path2D('M-1 .39 L-.82 -.48 -.14 -.85 .65 -.63 1 .29 .64 .77 -.4 .91 Z');
  const rockLine=new Path2D('M-.95 .38 L-.34 .19 .27 .27 .69 -.55 M.28 .32 L.54 .69');
  function canopy(c,t){
    const dark=/Cypress|pine|yew/.test(t.mesh),shape=dark?pine:oak;
    const size=Math.min(6.6,3.319*t.size[0])*(dark?.739:1);
    c.save();c.translate(t.x,t.z);
    c.scale(size,size);
    c.fillStyle='#35361e50';c.translate(.156,.234);c.fill(shape);
    c.translate(-.156,-.234);
    c.fillStyle=dark?'#3f6754':/pear|apple|blossom/i.test(t.mesh)?'#b19e67':
      /willow|birch/i.test(t.mesh)?'#879449':t.x%2< -1?'#758740':'#6c813d';
    c.fill(shape);
    c.lineWidth=.103;c.strokeStyle='#363e20de';c.stroke(shape);
    c.lineWidth=.11;c.strokeStyle=dark?'#254336':'#484721';c.stroke(trunk);
    c.lineWidth=.154;c.strokeStyle=dark?'#98ba86':'#d7d583';
    if(!dark)c.stroke(sun);
    else{
      c.beginPath();c.moveTo(-.55,.59);c.lineTo(-.12,-.01);
      c.moveTo(-.3,-.03);c.lineTo(-.02,-.52);c.stroke();
    }
    c.restore();
  }
  const crags=new Set(['Marl','Slate scarp','Lichen tor','Riven slate','Sun shelf','Blast face','Cut bank','Boulder','Shelter rock']);
  const fences=new Set(['Split rail','Fold bars','Drystone','Hurdle','Wool hurdles','Boundary wall','Lane stile']);
  const marks=west.placed.concat(kit.sets).filter(t=>roofs.has(t.mesh)||crags.has(t.mesh)||fences.has(t.mesh)||
    ['Wash bridge','Pine crossing','Torn shelter','Hay cart'].includes(t.mesh));
  const paths=kit.lanes.map(lane=>{
    const path=new Path2D();
    for(const [x,z] of lane.points)path.lineTo(x,z);
    return [path,Math.max(1.54,lane.width*.779),!!lane.name];
  });
  function paint(c,x,z,r,detail){
    const visible=p=>Math.abs(p.x-x)<r+35&&Math.abs(p.z-z)<r+35;
    c.lineJoin='round';c.lineCap='round';
    if(detail){
      if(!relief)contour();
      c.drawImage(relief,left,top,width,height);
      c.lineWidth=.394;c.strokeStyle='#65432555';c.stroke(lines);
    }
    function brush(x,z,r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill();
    }
    for(const tree of kit.trees){
      if(tree.covered||!visible(tree)||tree.z>top+height||tree.z<top)continue;
      if(detail){canopy(c,tree);continue;}
      const r=4.267*tree.size[0],x=tree.x,z=tree.z;
      const needle=/Cypress|pine|yew/.test(tree.mesh);
      brush(x+.42,z+.69,r*1.013,needle?'#203f3963':'#34402055');
      brush(x-.35,z-.55,r*.82,needle?'#42624d81':'#6c81366b');
      brush(x-.71*r,z-.34*r,r*.43,'#92a24c54');
    }
    for(const p of kit.plots){
      if(!visible(p))continue;
      c.save();c.translate(p.x,p.z);c.rotate(-p.yaw*rad);
      c.fillStyle=detail?'#d6a64cba':'#edbe618e';c.fillRect(-p.w,-p.d,p.w*2,p.d*2);
      c.strokeStyle='#805c356d';c.lineWidth=detail?.43:1;
      if(detail){
        c.strokeRect(-p.w,-p.d,2*p.w,2*p.d);
        c.fillStyle='#fff7bd65';c.fillRect(-p.w,p.d-2*p.cut*p.d,p.w*2,2*p.d*p.cut);
      }
      for(let x=1.1-p.w;x<p.w;x+=detail?1.943:4){
        c.beginPath();c.moveTo(x,-p.d);c.lineTo(x,p.d*(1-p.cut*2));c.stroke();
      }
      c.restore();
    }
    // A ribbon interpolated from the actual banks. Broad washes read on
    // the minimap even where a stream would be only one pixel wide.
    for(const [extra,col] of [[1.354,'#453f2d'],[.642,'#b3d3b6'],[0,'#378899']]){
      c.strokeStyle=col;
      for(let i=1;i<brook.knots.length;i++){
        const [u,v,w]=brook.knots[i-1],[a,b,d]=brook.knots[i];
        c.beginPath();c.moveTo(brook.x+u,brook.z+v);c.lineTo(brook.x+a,brook.z+b);
        c.lineWidth=w+d+extra*2;c.stroke();
      }
      for(const [x,z,r] of [[brook.spring.x-11.14,brook.spring.z+6.23,4.675],
          [...brook.arch.loc(8.621,4.529),4.835],[...brook.arch.loc(10.98,7.752),3.939]])
        brush(x,z,r+extra,col);
    }
    if(detail)for(const p of marks){
      if(p.covered||!crags.has(p.mesh)||!visible(p))continue;
      c.save();c.translate(p.x,p.z);c.rotate(-p.yaw*rad);
      c.scale(p.size[0]*2.293,p.size[2]*1.833);
      c.fillStyle='#aea082';c.strokeStyle='#514a38';c.lineWidth=.142;
      c.fill(outcrop);c.stroke(outcrop);c.stroke(rockLine);c.restore();
    }
    for(const edge of [true,false]){
      for(const [path,size,main] of paths){
        c.lineWidth=size+(edge?(detail?main?1.46:.797:main?2.54:1.76):0);
        c.strokeStyle=edge?main?'#593d23dc':'#5441268e':main?'#fce2ac':'#f6d79d';
        c.stroke(path);
      }
    }
    for(const p of marks){
      if(p.covered||!visible(p))continue;
      const size=roofs.get(p.mesh);
      const fence=fences.has(p.mesh);
      if(!size&&!fence)continue;
      c.save();c.translate(p.x,p.z);c.rotate(-p.yaw*rad);
      const w=p.size[0],d=p.size[2];
      if(fence){
        const wall=p.mesh==='Boundary wall',half=wall?3.46*d:p.mesh==='Lane stile'?1.66*w:1.986*w;
        if(wall)c.rotate(Math.PI/2);
        c.fillStyle='#57442baf';c.fillRect(-half,-.33,half*2,.66);
        if(detail){c.fillStyle='#422a15';c.fillRect(-half,-.46,.63,.914);}
      }else{
        const a=size[0]*w,b=size[1]*d;
        c.strokeStyle='#3c3022';c.lineWidth=detail?.766:1.38;
        c.fillStyle=/Translator|Rest chapel|Bee house|Southgate/.test(p.mesh)?'#4e7a81':'#b46444';
        c.fillRect(-a,-b,a*2,b*2);c.strokeRect(-a,-b,a*2,b*2);
        c.fillStyle='#ffeca955';c.fillRect(-a+.8,-b+.8,a*2-1.6,b-.55);
        if(detail){
          c.lineWidth=.31;c.beginPath();c.moveTo(-a*.73,0);c.lineTo(a*.73,0);
          for(const k of [-1,1]){
            c.moveTo(a*k,-b);c.lineTo(a*k*.73,0);c.lineTo(a*k,b);
          }
          c.stroke();
        }
        if(p===kit.mill||p===kit.pump){
          c.rotate(.28);
          c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);c.moveTo(0,-8);c.lineTo(0,8);
          c.lineWidth=4;c.stroke();c.strokeStyle='#ffedb9';c.lineWidth=2.23;c.stroke();
        }
      }
      c.restore();
    }
  }
  let paper;
  function bake(){
    paper=document.createElement('canvas');
    paper.width=width;paper.height=height;
    const c=paper.getContext('2d');
    c.translate(-left,-top);
    paint(c,0,0,Infinity,false);
    c.resetTransform();c.globalCompositeOperation='destination-in';
    for(const [w,h] of [[width,0],[0,height]]){
      const fade=c.createLinearGradient(0,0,w,h);
      for(const [a,b] of [[0,0],[.075,1],[.922,1],[1,0]])fade.addColorStop(a,'rgba(0,0,0,'+b+')');
      c.fillStyle=fade;c.fillRect(0,0,width,height);
    }
  }
  function sketch(ctx,p,metres,r,zoom=false){
    if(p.x<left-r*metres||p.x>left+width+r*metres||p.z<top-r*metres||p.z>top+height+r*metres)return;
    if(zoom&&metres<1.967){
      ctx.save();
      ctx.translate(r,r);ctx.scale(1/metres,1/metres);ctx.translate(-p.x,-p.z);
      paint(ctx,p.x,p.z,r*metres,true);
      ctx.restore();
      return;
    }
    if(!paper)bake();
    ctx.drawImage(paper,p.x-left-r*metres,p.z-top-r*metres,r*2*metres,r*2*metres,0,0,r*2,r*2);
  }
  const sites=kit.places.map(p=>({...p,minor:true,name:p.label,r:({grist:43,hives:27,oven:23,farm:19,
    waterway:20,timber:26,mine:24,log:17,lookout:17,crossing:19})[p.symbol]??25}));
  function district(x,z){
    let best,distance=Infinity;
    for(const s of sites){
      const d=(s.x-x)**2+(s.z-z)**2;
      if(d<distance&&d<s.r*s.r){best=s;distance=d;}
    }
    return best;
  }
  return {sketch,sites,district};
}
