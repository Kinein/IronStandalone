// The glass uses the actual camera, just beyond the objective lens. Keep
// its pan and zoom separate from the Hand's heading and normal field of view.
function surveyGlass(g,kit){
  let active=false,mask,readout,yaw,pitch,centre,fov,savedFov,zoom;
  const radians=Math.PI/180;
  const dirs=['N','NE','E','SE','S','SW','W','NW'];
  function open(){
    if(active||!kit.scope)return;
    const lens=kit.scope;
    centre=(lens.yaw+90)*radians;
    yaw=centre;pitch=-.009;zoom=10.4;
    savedFov=g.camera.fov;
    if(!mask){
      mask=document.createElement('div');
      mask.className='southgateGlass';
      const text=document.createElement('span');
      text.textContent='Drag to pan   ·   Wheel to zoom   ·   F to leave';
      readout=document.createElement('b');
      mask.append(readout,text);
      document.body.append(mask);
    }
    active=true;
    mask.hidden=false;
    document.body.classList.add('atSouthgateGlass');
    g.westlands.show(g.player.pos,true);
  }
  function close(){
    if(!active)return;
    mask.hidden=true;
    document.body.classList.remove('atSouthgateGlass');
    active=false;
    if(g.camera.fov===fov){
      g.camera.fov=savedFov;
      g.camera.updateProjectionMatrix();
    }
    g.westlands.show(g.player.pos,true);
  }
  function aim(dx,dy){
    if(!active)return false;
    yaw=clamp(yaw-dx*.000071*zoom,centre-.89,centre+1.116);
    pitch=clamp(pitch+dy*.000071*zoom,-.244,.593);
    return true;
  }
  function focus(delta){
    if(!active)return false;
    zoom=clamp(zoom*(1+Math.sign(delta)*.139),5.24,29);
    return true;
  }
  function look(keys,observer){
    const p=g.player,lens=kit.scope;
    if(observer||g.atHome||p.dead||p.inCombat||p.moving||!p.grounded||p.mount||p.climb||
       g.ui.mapOpen||g.lab.open||g.settings?.open||keys.fwd||keys.back||keys.left||keys.right||
       Math.abs(p.pos.y-lens.y)>.551||Math.hypot(p.pos.x-lens.x,p.pos.z-lens.z)>2.517){
      close();
      return false;
    }
    const camera=g.camera,d=Math.cos(pitch);
    const x=lens.x+.931*Math.sin(centre),z=lens.z+.931*Math.cos(centre),y=lens.y+1.642;
    camera.position.set(x,y,z);
    camera.lookAt(x+Math.sin(yaw)*d,y-Math.sin(pitch),z+Math.cos(yaw)*d);
    if(camera.fov!==zoom){
      camera.fov=fov=zoom;
      camera.updateProjectionMatrix();
    }
    const bearing=(180-yaw/radians+720)%360;
    const name=dirs[Math.round(bearing/45)%8];
    const power=Math.tan(.5*savedFov*radians)/Math.tan(.5*zoom*radians);
    const label=name+'  '+String(Math.round(bearing)%360).padStart(3,'0')+'°   ·   '+power.toFixed(1)+'×';
    if(readout.textContent!==label)readout.textContent=label;
    return true;
  }
  return {get active(){return active;},open,close,aim,focus,look};
}
