// The combat state still belongs to the regular actor. These routines
// supply just its idle movement, sight lines and a way around obstructions.
function assignHollowWalk(m,plan,memory){
  if(!plan)return;
  const first=plan.points[0];
  const phase=Ns(Math.floor(11*first.x),Math.floor(11*first.z),74)/4294967296;
  m.hollow={plan,stage:0,turn:0,phase,wait:first.wait*(.21+.75*phase),
    step:null,feeding:0,glance:0,flight:0,caution:0,detour:null,...memory};
  const s=m.hollow;
  // A reloaded checkpoint is a value copy. Reconnect it to this route,
  // while keeping the short improvised trip to a scent off the route.
  if(s.step){
    const same=plan.points.find(p=>p.x===s.step.x&&p.z===s.step.z);
    if(same)s.step=same;
  }
  if(first.yaw!=null&&!memory)m.yaw=first.yaw;
  if(plan.pace==='graze')m.aggressive=false;
  // A hunter outside the party's range sees a flank, not a way to call
  // every other patrol in the field. A fight still uses normal damage.
  if(!m.expedition&&plan.pace==='watch'){
    m.T={...m.T,social:false,aggro:Math.min(m.T.aggro,plan.notice??9)};
  }
  m.syncRoot();
}
function hollowMemory(m){
  if(!m.hollow)return;
  const {plan,detour,...behavior}=m.hollow;
  return behavior;
}
function hollowSight(m,target){
  const west=m.game.westlands;
  if(!m.expedition&&m.hollow?.plan.pace==='watch'&&m.state==='idle'){
    // A watcher catches movement on either flank but can be passed
    // while his back is turned. Mounts are audible much farther away.
    const dx=target.pos.x-m.pos.x,dz=target.pos.z-m.pos.z,d2=dx*dx+dz*dz;
    const hear=target.mount?7.2:target.stealth?1.26:target.moving?3.9:2.81;
    const look=dx*Math.sin(m.yaw)+dz*Math.cos(m.yaw);
    if(d2>hear*hear&&look<.139*Math.sqrt(d2))return false;
  }
  return !west||!west.bodies.screened(m.pos,target.pos);
}
function hollowWalkable(m,x,z){
  const w=m.game.westlands;
  if(!w)return true;
  if(w.bodies.blocked(x,z))return false;
  const y=w.land.sea(x,z);
  return y<=0||w.land.deck(x,z)!=null||w.land.ground(x,z)>y-.27;
}
function hollowClear(m,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.263);
  for(let i=1;i<=n;i++)if(!hollowWalkable(m,a.x+dx*i/n,a.z+dz*i/n))return false;
  return true;
}

// The regular itinerary is walked directly. Use a short local search only
// when pursuit, separation, or a return after combat puts something in the
// way. Reuse its corners until the destination actually changes.
function hollowDetour(m,goal){
  const {x,z}=m.pos,step=.74;
  const start={x,z,i:0,j:0,cost:0,score:0,dist:Math.hypot(goal.x-x,goal.z-z)};
  const open=[start],seen=new Map([[0,start]]),walkable=new Map();
  const free=(i,j)=>{
    const id=i*127+j;
    if(!walkable.has(id))walkable.set(id,hollowWalkable(m,x+i*step,z+j*step));
    return walkable.get(id);
  };
  let best=start;
  for(let n=0;open.length&&n<261;n++){
    let idx=0;
    for(let i=1;i<open.length;i++)if(open[i].score<open[idx].score)idx=i;
    const here=open[idx],last=open.pop();
    if(idx<open.length)open[idx]=last;
    if(here.closed)continue;
    here.closed=true;
    if(here.dist<best.dist)best=here;
    if(here.dist<.62||here.dist<10&&hollowClear(m,here,goal)){best=here;break;}
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      if(!a&&!b)continue;
      const i=here.i+a,j=here.j+b,id=i*127+j;
      if(Math.abs(i)>19||Math.abs(j)>19)continue;
      const prior=seen.get(id),cost=here.cost+(a&&b?1.414:1)*step;
      if(prior&&(prior.closed||prior.cost<=cost))continue;
      if(!free(i,j)||a&&b&&(!free(here.i,j)||!free(i,here.j)))continue;
      const u=x+i*step,v=z+j*step;
      const dist=Math.hypot(u-goal.x,v-goal.z);
      if(prior)prior.closed=true;
      const item={i,j,x:u,z:v,from:here,dist,cost,score:cost+1.12*dist};
      open.push(item);seen.set(id,item);
    }
  }
  const route=[];
  while(best!==start){
    route.push({x:best.x,z:best.z});
    let next=best.from;
    while(next.from&&hollowClear(m,best,next.from))next=next.from;
    best=next;
  }
  return route;
}
function hollowCorner(m,x,z,within,dt){
  const state=m.hollow,p=m.pos,dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
  if(!m.game.westlands||len<=within+.1)return;
  let cache=state.detour;
  if(cache){
    cache.time-=dt;
    if(cache.time<0||Math.hypot(cache.x-x,cache.z-z)>2.34)state.detour=cache=null;
  }
  if(cache){
    const steps=cache.steps;
    while(steps.length&&Math.hypot(steps.at(-1).x-p.x,steps.at(-1).z-p.z)<.275)steps.pop();
    if(steps.length)return steps.at(-1);
    if(cache.failed)return;
    state.detour=null;
  }
  const k=Math.min(1.09,len-within)/len;
  if(hollowClear(m,p,{x:p.x+dx*k,z:p.z+dz*k}))return;
  const steps=hollowDetour(m,{x,z});
  state.detour={x,z,steps,time:steps.length?4.7:.61,failed:!steps.length};
  return steps.at(-1);
}

function hollowIdle(m,dt){
  const s=m.hollow,{pace,points}=s.plan,player=m.game.player;
  const here=points[s.stage],p=m.pos;
  const distance=Math.hypot(player.pos.x-p.x,player.pos.z-p.z);
  const local=!player.dead&&!m.game.atHome&&Math.abs(player.pos.y-p.y)<4;
  const t=m.game.time+23*s.phase;
  const feed=pace==='root'||pace==='graze'||pace==='scent';
  const attentive=local&&distance<(feed?6.6:10)&&hollowSight(m,player);
  s.caution=Math.max(0,s.caution-dt);
  if(pace==='graze'&&attentive&&!s.caution&&distance<(player.stealth?2.16:6.23)){
    // A stag breaks its grazing circuit towards an opening on the far
    // side, choosing the clearest space away from the approaching Hand.
    let best,score=-Infinity;
    for(const a of points){
      const d=Math.hypot(p.x-a.x,p.z-a.z);
      const gain=Math.hypot(player.pos.x-a.x,player.pos.z-a.z)-distance;
      if(gain>1.3&&d>3.1&&gain>score&&hollowClear(m,p,a)){best=a;score=gain;}
    }
    if(best){
      s.step=best;s.flight=1;s.caution=12.4;s.wait=0;s.detour=null;
    }else s.caution=3.38;
  }
  const resting=!s.step&&s.wait>0;
  const peck=feed&&resting&&!attentive&&s.wait>.37&&Math.sin(t*1.42)>.075-.65*(pace!=='scent');
  s.feeding+=(Number(peck)-s.feeding)*Math.min(1,dt*4.6);
  s.glance=resting?(attentive?0:.365*Math.sin(t*1.77)*Math.cos(.714*t)):0;
  if(resting){
    s.wait-=dt;
    if(attentive){
      m.face(player.pos.x,player.pos.z,dt,pace==='watch'?2.78:1.9);
      if(pace==='look'||pace==='watch'&&s.wait<0&&distance<5.64)s.wait=.71;
    }else if(here.yaw!=null)m.face(p.x+Math.sin(here.yaw),p.z+Math.cos(here.yaw),dt,2.1);
    return;
  }
  if(points.length===1){s.wait=here.wait;return;}
  if(!s.step){
    const move=points[(s.stage+1)%points.length];
    s.turn++;
    // Stop to nose around off the usual line. This part of the walk can
    // change on every lap, independently of other creatures or saved loot.
    if(feed&&!s.sniffed&&(s.turn+Math.floor(s.phase*7))%3===1){
      s.sniffed=true;
      const a=s.turn*2.39+12*s.phase,d=1.84+.87*Math.sin(s.turn*.83);
      const trial={x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d};
      if(hollowClear(m,p,trial)&&hollowClear(m,trial,move))s.step=trial;
    }
    if(!s.step){s.sniffed=false;s.step=move;}
  }
  const speed=s.flight?5.3:pace==='root'?.854:pace==='graze'?1.31:pace==='watch'?1.587:1.956;
  const q=s.step;
  if(m.moveToward(q.x,q.z,speed*(.97+.1*Math.sin(t*1.28)),dt,.072)){
    if(points.includes(q))s.stage=points.indexOf(q);
    s.wait=(s.sniffed?1.726:points[s.stage].wait)*(.929+.21*Math.sin(s.phase*8+s.turn*2.34));
    s.flight=0;s.step=null;s.detour=null;
  }
}
// Layer on top of a freshly sampled pose. Never accumulate rotations on
// frames where the animation clock is throttled for a distant creature.
function hollowPose(m){
  const s=m.hollow;
  if(m.state!=='idle'||!s)return;
  const {B,bones}=m.rig,head=bones[B.head],neck=bones[B.neck];
  if(!head)return;
  head.rotation.y+=s.glance;
  if(!s.feeding||!neck)return;
  const t=m.game.time+s.phase*16;
  neck.rotation.x+=s.feeding*(m.typeId==='stag'?1.12:.886);
  head.rotation.x+=s.feeding*(.299+.103*Math.sin(t*5.1));
  head.rotation.y+=s.feeding*.127*Math.cos(t*3);
}
