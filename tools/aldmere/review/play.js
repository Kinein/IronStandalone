'use strict';
(function(){
  const api=window.Studio,{A,S,$,el,toast,mayLeave}=api;
  const dialog=$('playWindow'),mount=$('gameMount'),banner=$('gameNotice');
  let current=0,frame,capturing=false;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function prepare(){
    // The loopback studio has its own origin. Refuse to replace any save that wasn't created here.
    if(A.offline||location.hostname!=='127.0.0.1')throw Error('Use the private local review to load the game.');
    const key='aldmere.family.v1',stamp='aldmere.art-review.profile';
    const existing=localStorage.getItem(key);
    if(existing){
      const hands=JSON.parse(existing).hands;
      if(localStorage.getItem(stamp)!==A.build||!Array.isArray(hands)||hands.length!==1||hands[0].profile?.id!=='review')
        throw Error('This browser already has a different family at this address. Open the review in a private window to play.');
    }
    localStorage.setItem(stamp,A.build);
    localStorage.setItem(key,JSON.stringify(api.C.reviewFamily()));
  }
  function message(line){
    banner.hidden=!line;banner.textContent=line||'';
  }
  async function start(){
    if(!mayLeave())return;
    if(A.offline){
      const c=api.modal('local','Play here');
      c.append(el('p','Use the local review to open the actual game at this camera. Your notes in this offline copy are separate. Download the JSON before switching if you want to import them.'));
      const link=el('a','Open local review','gold btn');
      link.href='http://127.0.0.1:48642/#'+S.scene.id;link.target='_blank';link.rel='noopener';
      c.append(link,el('p','If the service is off, open Start Review.command beside this file.','small'));
      return;
    }
    const session=++current;
    if(!dialog.open)dialog.showModal();
    $('playTitle').textContent=S.scene.title;
    $('freeze').disabled=$('resetLive').disabled=true;
    message('Opening the game at '+S.scene.title+'…');
    mount.replaceChildren();
    const alive=()=>dialog.open&&session===current;
    async function until(ok,seconds=90){
      const limit=Date.now()+seconds*1000;
      while(alive()){
        if(ok())return;
        if(Date.now()>limit)throw Error('Could not reach this view. Try Reset or return to the still images.');
        await wait(85);
      }
      throw Error('Closed');
    }
    try{
      prepare();
      frame=el('iframe');
      frame.title='Playable view · '+S.scene.title;
      frame.src='/game/index.html#wagon';
      frame.allow='fullscreen';
      mount.append(frame);
      const world=frame.contentWindow;
      await until(()=>world.game?.entered&&world.document.querySelector('dialog[open] .chapterSelection button'));
      const pick=[...world.document.querySelectorAll('dialog[open] .chapterSelection button')].find(b=>b.textContent.includes('Laurel'));
      if(!pick)throw Error('The review character could not enter the game.');
      pick.click();
      await until(()=>!world.game.atHome&&!world.game.switcher.flight);
      const g=world.game;
      await wait(320);
      if(!alive())return;
      api.C.enterView(world,S.scene.frame==='start'?{spawn:true}:S.scene.request);
      const saved=api.selected('game').pose;
      if(saved){
        // Keep the travel button's costume and region setup. Resume at the saved ground
        // position and camera. Animation, combat and moving scenery are intentionally live.
        const {x,y,z,yaw,pitch,distance,fov}=saved;
        if(Math.hypot(x-g.player.pos.x,z-g.player.pos.z)>.01||
           Math.abs(yaw-g.camRig.yaw)+Math.abs(pitch-g.camRig.pitch)+Math.abs(distance-g.camRig.dist)>.01){
          g.endWalkPreview();
          api.C.enterView(world,{pose:[x,z,yaw,pitch,distance]});
          if(y>g.player.pos.y&&y-g.player.pos.y<40)g.player.pos.y=y;
          g.camera.fov=fov;g.camera.updateProjectionMatrix();
        }
      }
      world.addEventListener('keydown',e=>{
        if(e.code==='KeyP'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&
           !e.target.closest?.('input,textarea,select,[contenteditable]')){
          e.stopImmediatePropagation();e.preventDefault();capture();
        }
      },true);
      await wait(1300);
      if(!alive())return;
      message('');$('freeze').disabled=false;world.focus();g.canvas.focus();
    }catch(e){if(alive())message(e.message)}
    finally{if(alive())$('resetLive').disabled=false}
  }
  function grab(win){
    return new Promise((resolve,reject)=>{
      const canvas=el('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false});
      const timeout=setTimeout(()=>reject(Error('No frame arrived. Return to the game and try again.')),9000);
      let tries=0;
      function draw(){
        try{
          const g=win.game,c=g.renderer.domElement,r=Math.min(1,2560/Math.max(c.width,c.height));
          canvas.width=Math.round(c.width*r);canvas.height=Math.round(c.height*r);
          ctx.drawImage(c,0,0,canvas.width,canvas.height);
          // Some drivers clear the back buffer on a skipped draw. Wait for a populated frame.
          if(!ctx.getImageData(Math.floor(canvas.width/2),Math.floor(canvas.height/2),2,2).data.some((n,i)=>i%4!==3&&n>1)){
            if(++tries<15)return win.requestAnimationFrame(draw);
            throw Error('The game canvas is blank. Move the camera and retry.');
          }
          const rig=g.camRig;
          const pose=[...g.player.pos.toArray(),rig.yaw,rig.pitch,rig.dist,g.camera.fov];
          canvas.toBlob(blob=>{
            clearTimeout(timeout);
            if(blob)resolve({blob,pose});
            else reject(Error('Could not capture the game. Please retry.'));
          },'image/jpeg',.95);
        }catch(e){clearTimeout(timeout);reject(e)}
      }
      win.requestAnimationFrame(draw);
    });
  }
  async function capture(){
    if(!frame||capturing||$('freeze').disabled)return;
    const session=current,scene=S.scene;
    capturing=$('freeze').disabled=$('resetLive').disabled=true;
    try{
      const {blob,pose}=await grab(frame.contentWindow);
      if(current!==session)return;
      const res=await fetch('/api/takes',{method:'POST',headers:{'X-Aldmere-Review':'1','Content-Type':'image/jpeg',
        'X-Scene-Id':scene.id,'X-Review-Camera':JSON.stringify(pose)},body:blob});
      const data=await res.json();
      if(!res.ok)throw Error(data.error);
      scene.shots[data.id]=data.item;
      if(current!==session)return;
      dialog.close();
      api.go(scene,{game:data.id,mode:'pair'});
      api.tool('pin');
      toast('Your view is saved. Click on it to leave a note.');
    }catch(e){
      if(current===session){
        message(e.message);
        setTimeout(()=>{if(current===session)message('')},4200);
      }
    }finally{
      capturing=false;
      if(current===session)$('freeze').disabled=$('resetLive').disabled=false;
    }
  }
  dialog.onclose=()=>{current++;mount.replaceChildren();frame=null};
  $('play').onclick=start;$('resetLive').onclick=start;$('freeze').onclick=capture;
})();
