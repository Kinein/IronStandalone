// Follow on foot using the same obstruction and step checks as manual
// movement. Steering hands control straight back, without changing position.
function walkGuide(path,player,valid){
  let active=false,at=0,target=null,join=[],delay=0,settle=0,free=0,blocked=false;
  // A straight return from a kitchen or a yard can cross a wall. Search
  // only the strip between the visitor and the road, once on pressing R.
  // Retain just the corners, testing each shortcut at walking resolution.
  function approach(goal,distance){
    function clear(a,b){
      const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.12);
      let x=a.x,z=a.z;
      for(let i=1;i<=n;i++){
        const u=a.x+dx*i/n,v=a.z+dz*i/n;
        if(!valid(u,v,x,z))return false;
        x=u;z=v;
      }
      return true;
    }
    if(clear(player,goal))return [goal];
    const stride=.36,ux=(goal.x-player.x)/distance,uz=(goal.z-player.z)/distance;
    const queue=[{i:0,j:0,x:player.x,z:player.z}],seen=new Set([0]);
    const steps=[[1,0],[0,-1],[0,1],[-1,0]];
    for(let k=0;k<queue.length;k++){
      const p=queue[k];
      if(Math.hypot(p.x-goal.x,p.z-goal.z)<.54&&clear(p,goal)){
        const points=[goal];
        for(let a=p;a.from;a=a.from)if(!clear(a.from,points[0]))points.unshift(a);
        return points;
      }
      for(const [a,b] of steps){
        const i=p.i+a,j=p.j+b,key=i+j*512;
        if(Math.abs(j)>24||i< -20||i*stride>distance+7||seen.has(key))continue;
        const q={i,j,from:p,x:player.x+stride*(i*ux-j*uz),z:player.z+stride*(i*uz+j*ux)};
        if(!clear(p,q))continue;
        seen.add(key);queue.push(q);
      }
    }
    return [];
  }
  function steer(heading,pitch,dt){
    const t=1-Math.exp(-4.4*dt),turn=heading-player.yaw;
    player.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*t;
    player.pitch+=(pitch-player.pitch)*t;
  }
  function stop(){
    active=false;join=[];settle=0;free=0;blocked=false;
  }
  function start(){
    stop();
    const p=path.project(player.x,player.z);
    at=p.at;target=path.next(at);
    if(!target||p.distance>55)return;
    if(p.distance>.06){
      join=approach(path.point(at),p.distance);
      if(!join.length){blocked=true;return;}
    }
    delay=.55;active=true;
  }
  function update(dt,fast){
    if(settle>0){
      settle=Math.max(0,settle-dt);
      steer(...target.look,dt);
      return true;
    }
    if(!active)return false;
    delay=Math.max(0,delay-dt);
    free=Math.max(0,free-dt);
    const remain=target.at-at;
    const speed=join.length?4.7:Math.min(fast?17:8.6,3.8+Math.min(at,remain)*.73);
    let distance=delay?0:speed*dt;
    while(distance>1e-6){
      const step=Math.min(.135,distance,target.at-at);
      let nx,nz;
      if(join.length){
        const p=join[0],dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);
        const ratio=Math.min(1,step/Math.max(.0001,d));
        nx=player.x+dx*ratio;nz=player.z+dz*ratio;
        if(d<=step+.00001)join.shift();
      }else{
        at=Math.min(target.at,at+step);
        const p=path.point(at);nx=p.x;nz=p.z;
      }
      if(!valid(nx,nz)){
        stop();blocked=true;return true;
      }
      player.x=nx;player.z=nz;
      distance-=step;
      if(!join.length&&at>=target.at-.0001){
        if(!target.pause){target=path.next(at);return true;}
        active=false;settle=free?0:1.55;
        break;
      }
    }
    if(free<=0&&active){
      const q=join[0]||path.point(Math.min(target.at,at+8));
      const dx=q.x-player.x,dz=q.z-player.z;
      const yaw=Math.atan2(-dx,-dz);
      if(target.look&&remain<6&&!join.length){
        const amount=1-remain/6,d=target.look[0]-yaw;
        steer(yaw+amount*Math.atan2(Math.sin(d),Math.cos(d)),.07+(target.look[1]-.07)*amount,dt);
      }else if(dx*dx+dz*dz>.02)steer(yaw,.073,dt);
    }
    return true;
  }
  function read(){
    const p=active&&!join.length?{at,distance:0}:path.project(player.x,player.z);
    const stop=active?target:path.next(p.at);
    const away=p.distance>6;
    const q=join[0]||path.point(away?p.at:Math.min(stop?.at??path.length,p.at+(stop?.id==='roots'?2.65:14)));
    return {stop,away,blocked,distance:away?p.distance:(stop?.at??path.length)-p.at,
      heading:Math.atan2(-(q.x-player.x),-(q.z-player.z)),canFollow:!!stop&&p.distance<=55};
  }
  return {start,stop,update,read,look:()=>{free=2.3;settle=0;},get active(){return active;}};
}
if(typeof module!=='undefined')module.exports=walkGuide;
