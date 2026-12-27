// The outside atlas stays at the door. Underground, trace the same
// walkable contours used by collision, including the two sluice states.
function cavernMap(g,room,ctx,half){
  const {area,id,origin}=room;
  const scale=id==='webs'?.292:id==='roots'?.091:.17;
  const extent=id==='webs'?34:id==='roots'?9:30;
  const drained=g.westlands.underground.drained;
  if(!room.chart||room.chart.drained!==drained){
    const R=Math.ceil(extent/scale),canvas=chartCanvas(R*2),ink=canvas.getContext('2d');
    const fill=id==='roots'?'#6c9392':id==='webs'?'#838097':'#998265';
    ink.fillStyle=fill;
    for(let j=0;j<2*R;j++){
      const v=(j-R+.5)*scale;
      let start=-1;
      for(let i=0;i<=2*R;i++){
        if(i<2*R&&area.valid((i-R+.5)*scale,v)){
          if(start===-1)start=i;
        }else if(start>=0){
          ink.fillRect(start,j,i-start,1);start=-1;
        }
      }
    }
    room.chart={canvas,drained,R};
  }
  const p=g.player.pos,{R,canvas}=room.chart;
  const x=p.x-origin.x,z=p.z-origin.z;
  const place=(point,clamp)=>{
    let a=(point.x-p.x)/scale,b=(point.z-p.z)/scale;
    const d=Math.hypot(a,b);
    if(d>half-9){
      if(!clamp)return;
      a*=(half-9)/d;b*=(half-9)/d;
    }
    return [half+a,half+b];
  };
  ctx.save();
  ctx.clearRect(0,0,2*half,2*half);
  ctx.beginPath();ctx.arc(half,half,half,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='#192127';ctx.fillRect(0,0,2*half,2*half);
  ctx.shadowColor='#080c11';ctx.shadowBlur=5;
  ctx.drawImage(canvas,half-R-x/scale,half-R-z/scale);
  ctx.shadowBlur=0;
  const lead=g.expedition.next();
  for(const t of g.expedition.tasks){
    if(t.room!==id||t.mob?.dead||t===lead)continue;
    const point=place(t.mob?.pos??t.position,false);
    if(!point)continue;
    if(t.exit){drawChartMark(ctx,'cave',...point,17);continue;}
    ctx.beginPath();ctx.arc(...point,t.species?3.2:3.7,0,Math.PI*2);
    ctx.fillStyle=t.species?'#fd533f':'#a2edca';ctx.fill();
    ctx.strokeStyle='#2c2327';ctx.lineWidth=1.2;ctx.stroke();
  }
  if(lead?.room===id){
    const point=place(lead.mob?.pos??lead.position,true);
    if(Math.hypot(point[0]-half,point[1]-half)>8)drawChartMark(ctx,'readyQuest',...point,18);
  }
  ctx.translate(half,half);ctx.rotate(Math.PI-g.player.yaw);
  ctx.fillStyle='#ffe08a';ctx.strokeStyle='#161519';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(0,3);ctx.lineTo(-6,7);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();
}
