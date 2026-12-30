// The combat frame shows the same character you selected in the world.
// A single small render per colourway uses the existing portrait context.
// Read the rest geometry, never a partially animated or dying actor.
const greenhollowFaces=(()=>{
  // Neck height, muzzle depth, camera distance and three-quarter angle.
  const views={redmask:[1.734,.039,1.29,.477],collector:[1.86,.045,1.37,.535],
    captain:[1.77,.061,1.794,.439],deepdelve:[1.135,.109,1.042,.691],
    mossfang:[1.281,.058,1.276,.562],hexer:[1.316,.033,1.312,.483],
    boar:[1.413,1.784,4.776,.75],stag:[2.89,1.697,3.349,.757],wolf:[.977,.816,1.353,.642]};
  const images=new Map();
  function draw(g,{kind,bind,colors}){
    const [y,z,d,a]=views[kind];
    const scene=new co(),camera=new Nt(28,1,.02,20);
    const geo=new Oe(),mat=new Yt({vertexColors:true,flatShading:true});
    // The paint is per corner. Expand before rendering the miniature.
    const corners=new Float32Array(bind.faces.length*3);
    for(let i=0;i<bind.faces.length;i++){
      const j=bind.faces[i]*3;
      for(let k=0;k<3;k++)corners[i*3+k]=bind.bind[j+k];
    }
    geo.setAttribute('position',new He(corners,3));
    geo.setAttribute('color',new He(colors,3));
    const subject=new we(geo,mat),light=new Oa(0xffe6be,2.59);
    light.position.set(-1.32,2.306,3.1);
    camera.position.set(d*Math.sin(a),y+.066*d,z+d*Math.cos(a));
    camera.lookAt(0,y,z);
    scene.add(subject,new Eo(0xfff5e1,0xc0aac7,1.78),light);
    const renderer=g.switcher.portrait.renderer;
    renderer.setSize(138,138,false);
    renderer.render(scene,camera);
    const url=renderer.domElement.toDataURL();
    geo.dispose();mat.dispose();
    return '<image href="'+url+'" width="64" height="64"/>';
  }
  return function(icon,target,g){
    const skin=target.pastureSkin;
    const portrait=skin&&views[skin.kind]&&g.switcher?.portrait?.renderer;
    const key=portrait?skin.faceKey:target.family;
    if(icon._f===key)return;
    if(portrait&&!images.has(key))images.set(key,draw(g,skin));
    icon.innerHTML=images.get(key)??Zp[target.family]??Zp.Beast;
    icon._f=key;
  };
})();

// Keep the current target selectable immediately above the actor.
// Shift overlapping labels in small steps and cull the least important
// distant ones. The hit box moves with the visible label.
function greenhollowPlates(list){
  list.sort((a,b)=>a.priority-b.priority||a.m.id-b.m.id);
  const placed=[];
  for(const plate of list){
    const {sx,sy}=plate;
    let y=sy;
    for(let k=0;k<4;k++){
      const other=placed.find(p=>Math.abs(p.sx-sx)<108&&Math.abs(p.sy-y)<28);
      if(!other)break;
      y=other.sy-29;
    }
    if(!plate.urgent&&(y<32||sy-y>49)){
      plate.el.style.display='none';
      continue;
    }
    plate.sy=Math.max(26,y);
    plate.el.style.transform='translate('+sx.toFixed(1)+'px,'+(plate.sy-26).toFixed(1)+'px)';
    placed.push(plate);
  }
}
