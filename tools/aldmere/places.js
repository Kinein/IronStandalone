// Island coordinates are east/south in metres. Piece offsets use the same axes.
// Transform the whole site with x,z,yaw, or change any one piece independently.
function makePlaces(map) {
  const anchors=[], pieces=[];

  function site(id,name,x,z,r=34,yaw=0) {
    const group={id,name,x,z,r,yaw,parts:[]};
    anchors.push(group);
    group.add=(mesh,dx,dz,angle=0,size=1,dy=0)=>{
      const a=group.yaw*Math.PI/180;
      const p={mesh,x:group.x+dx*Math.cos(a)+dz*Math.sin(a),z:group.z+dz*Math.cos(a)-dx*Math.sin(a),
        yaw:angle+group.yaw,size,dy,group:id};
      pieces.push(p); group.parts.push(p);
      return p;
    };
    return group;
  }
  const stand=(g,x,z)=>{
    g.add('Crate',x,z,14);g.add('Barrel',x+1.6,z+.35);g.add('Crate',x-.15,z,32,.8,1.22);
  };
  function farm(g,x,z) {
    for(let i=0;i<4;i++){
      g.add('Fence',x+i*4,z);
      g.add('Fence',x+i*4,z+10);
    }
    for(let j=0;j<6;j++)for(let i=0;i<10;i++)
      g.add('Wheat',x+i*1.35,z+1.5+j*1.38,i*81+j*5,1.58);
  }
  function camp(g,n){
    const a=g.add;
    a('Wagon',-5,0,64); a('Tent',3,-6,16);a('Barrel',-2,-4);stand(g,5,0);
    for(let j=1;j<n;j++)a('Tent',-j*6+3,-8,8*j);
    for(let j=0;j<8;j++)a('Boulder',2+Math.cos(j*.785),2+Math.sin(j*.785),j*90,.21);
  }
  function mouth(g,web=false){
    const a=g.add;
    for(let i=0;i<11;i++){
      const t=i*Math.PI/10;
      a(web?'Elder':'Boulder',8*Math.cos(t),-5*Math.sin(t)-1,37*i, web?1.27:2.28+.9*Math.sin(t));
    }
    for(const s of [-1,1])a('Basalt',s*3,-1,35*s,1.45);
    a('Frame',0,.4,0,1.21);a('Boulder',0,-2,-10,2.1,4.1);
    if(web){
      for(const s of [-1,1])a('Web',s*3.4,1,25*s,.91);
      a('Web',0,-1.7,-6,.76);a('Crate',4,5,26);
    }else{
      if(g.id==='spring'){
        a('Sluice',-4,4,37,.93);a('Lantern',2,3);
        for(let i=0;i<4;i++)a('Fern',i+3,4+Math.sin(i),21*i,2);
      }else{
        a('Minecart',-1,4,0,.81);a('Barrel',3,2);stand(g,-5,2);
      }
    }
  }
  function town(g,z){
    const a=g.add,id=z.id;
    const north=['pinehollow','frostpeak','russet','hrimstead','giantsteps','rift','greymist','whisperwood','mirefen','blackwater'].includes(id);
    const home=north?'Lodge':'Cottage';
    if(id==='stonegrave'){
      for(const s of [-1,1]){
        for(const v of [-1,1]){
          a('Prison',s*16,v*14,0,1.21);
          a('Rampart',s*16,v*5,90);
        }
        a('Rampart',s*9,14);a('Rampart',s*9,-14);a('Prison',s*6,14);
        a('Lodge',s*9,-7,s*-12);a('Crate',s*10,3);
      }
      a('Rampart',0,-14);a('BrokenGate',0,14);a('Cart',-4,19,57);
      stand(g,7,5);a('FrostFir',-14,22);a('FrostFir',-18,24,17,1.31);
      return;
    }
    if(id==='vesper'){
      a('SunTower',0,0,0,2.68);a('Frame',0,12,0,1.5);
      for(const s of [-1,1]){
        a('SunTower',s*11,5,0,1.38)
        for(let i=0;i<5;i++){
          a('Basalt',s*18,i*11-21,13*i,2+i%2);
          a('Henge',s*28,i*11-24,27*i,1.2);
          a('Rubble',s*31,i*12-18,27*i,1.34);
          a('SunTower',s*43,i*17-38,12*i,.57+.14*i,-6);
        }
      }
      return;
    }
    if(id==='silk'){
      a('DyeHouse',-7,-7,14,1.22);a('Lodge',8,-9,-18);a('Cottage',16,3,-74);
      for(let j=0;j<3;j++){a('Vat',-8+j*3,1-j*.4);a('Indigo',7+j*2,1+3*j,26);}
      for(const s of [-1,1])for(let i=0;i<4;i++)a('Birch',s*(12+i),i*6-7,37*i,1.21);
      stand(g,-10,5);a('Cart',-6,9,65);a('Indigo',-7,-9,12,.87);
      a('Vat',-6,-6,32,.8);a('Lantern',1,-5);a('Lantern',-11,4);
      for(let j=0;j<6;j++)a('Hedge',j*5-15,11+Math.sin(j)*3,48*j,.76);
      return;
    }
    if(id==='greenhollow'){
      // West lane, one short street. Each yard shares a work prop and cover.
      a('Cottage',-10,-9,10);a('Manor',6,-10,-9,.93);
      a('Cottage',12,8,-135);a('Lodge',-11,9,157);
      a('Bell',-.7,-1);a('Well',-16,1,0,.81);a('Lantern',2.4,-5,18);a('Lantern',-4,7,90);
      for(const [x,z] of [[-13,-5],[-18,-9],[6,-5],[13,-7],[15,2],[8,11],[-7,12],[-17,10]])
        a('Hedge',x,z,x*36,.85);
      a('Cart',-6,4,-68);stand(g,10,-4);a('Barrel',4,6);
      a('Fence',-16,-5,17);a('Fence',-19,-4,17);a('Fence',14,-4,0);
      a('Oak',-16,-11,32,1.07);a('Oak',14,-12,70,1.21);a('Oak',-15,14);
      farm(g,12,14);stand(g,-15,4);a('Crate',-7,-5,30);
      for(let i=0;i<12;i++)a('Flowers',i<6?-14+i:3+i,(i<6?-5:11)+Math.sin(i)*.56,20*i);
      return;
    }
    if(id==='longstrand'){
      // Open arcades facing the beach. Leave the southwest lane clear to the quay.
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          a(i%2?'DyeHouse':'Cottage',s*(24+2*Math.sin(i)),i*12-24,-90*s,1.23);
          a('Palm',s*32,i*12-18,71*i,1.2);
          if(i%2)stand(g,s*18,i*12-24);
        }
        a('Market',s*10,6,-65*s,1.33);a('Market',s*10,-3,-102*s,1.33);
        a('Market',s*10,15,-52*s);a('Lantern',s*7,10);
        a('Manor',s*11,-25,-14*s,1.42);a('Palm',s*6,-15,37*s,1.63);
      }
      a('Beacon',0,-32,0,1.52);a('Cart',-6,-10,19);a('Well',0,1,0,1.6);
      return;
    }
    if(id==='millbrook'){
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          const x=i*13-26;
          a(i%2?'Manor':'Cottage',x,15*s+Math.sin(i)*2,s>0?180:0,1.32);
          if(i%2)a('Oak',x+5,23*s,i*11,1.35);
          if(i!==2)a('Market',x,6*s,s>0?180:0,1.12);
        }
        a('Mill',s*19,-32,-18*s,1.53);
        a('Wagon',s*30,1,76);a('Lantern',s*7,3);stand(g,s*16,-3);
      }
      a('Bell',0,0,0,1.68);a('Manor',2,-33,0,1.73);farm(g,-29,26);farm(g,14,24);
      return;
    }
    const capital=id==='bellhaven', big=z.town.tier==='medium';
    if(capital||big){
      const size=capital?75:35;
      for(let side=0;side<4;side++){
        const d=side%2, s=side<2?1:-1;
        for(let i=-size;i<=size;i+=10){
          if(Math.abs(i)<10)continue;
          const flank=Math.abs(i)===15;
          a(flank&&capital?'Keep':capital?'Curtain':'Rampart',d?i:s*size,d?s*size:i,d?0:90,flank&&capital?1.32:1);
        }
        a(capital?'Keep':'Prison',s*size,(d?1:-1)*size,0,1.31);
      }
      for(let i=-size+14;i<size-10;i+=14)for(let j=-size+14;j<size-10;j+=14){
        if(Math.abs(i)<6||Math.abs(j)<6||Math.hypot(i,j)<22)continue;
        const row=Math.round((j+size-14)/14),column=Math.round((i+size-14)/14);
        if(capital&&(column+row*2)%7===0){
          a('Oak',i+1,j,32,1.24);a('Market',i-1,j+4,0,1.11);
          a('Fence',i-3,j-4,0,1.27);continue;
        }
        const rot=(column<2||column>7?90:0)+(row%2?180:0);
        a((i+j)%3?'Manor':home,i,j,rot,1.04+((row+column*3)%4)*.11);
        if(capital)a('Hedge',i+4,j+4,i*20,1.13);
      }
      a('Keep',0,-14,0,capital?2.45:1.28);
      for(const s of [-1,1])a(capital?'Keep':'Prison',s*10,-10,0,capital?1.6:1.04);
      a('Bell',0,5,0,1.73);a('Wagon',-9,8,62);stand(g,8,5);
      for(const s of [-1,1]){
        a('Market',s*9,13,s*-12);a('Lantern',s*6,7);
        a('Market',s*15,5,-90*s);a('Hedge',s*13,1);a('Lantern',s*6,-3);
      }

      return;
    }
    if(id==='sulphur'){
      for(const [x,v,k] of [[19,6,1.37],[12,16,.91],[-11,18,1.04]])a('Vent',x,v,17*x,k);
    }
    const hamlets=[
      [[-10,-9,21],[0,-14,0],[11,-8,-27]],
      [[-12,-11,32],[-8,10,151],[3,-12,-12],[12,-5,-59]],
      [[-10,-13,0],[0,-13,0],[10,-13,0],[11,8,207],[-11,8,153]],
      [[-11,-9,21],[0,-14,0],[11,-9,-18],[11,8,205],[0,13,180],[-11,8,155]],
      [[-13,-8,64],[-12,6,104],[10,-11,-38],[13,3,-97]]
    ];
    const layout=hamlets[map.zones.indexOf(z)%hamlets.length];
    for(const [j,[x,v,angle]] of layout.entries()){
      a(j===1&&layout.length===4?'Manor':home,x,v,angle,1+.065*Math.sin(j));
      if(j%2===0)a('Lantern',x-Math.sign(x)*3,v-Math.sign(v)*4,angle);
    }
    a('Cart',-5,2,43);stand(g,5,-4);
    if(['goldenreach','cairnmoor','meadows'].includes(id)){
      a('Mill',19,-12,-30,1.25);
      if(id==='cairnmoor'){
        for(let i=0;i<6;i++)a('Rubble',i*6-16,-21,i*17);
        a('Cypress',-17,-12,40,1.29);a('Henge',17,5,20,1.2);
      }else if(id==='meadows'){
        for(let i=0;i<7;i++)a('Oak',i*6-18,20+Math.sin(i),i*57,.82);
        a('Well',2,1);a('Market',-16,2,70);
      }else{farm(g,-29,-6);farm(g,14,0);}
    }else if(['keys','copper','brine','brightwater'].includes(id)){
      a('DyeHouse',-18,0,67);stand(g,-14,4);a('Wagon',16,-7,42);
    }else if(['quartz','sulphur','redrock','rift','giantsteps'].includes(id)){
      a('Frame',19,-6,-24,1.6);a('Minecart',16,-1,-12);
      for(let k=0;k<4;k++)a(id==='quartz'?'Ice':'Basalt',17+k*2,-13,36*k,2.23);
    }else if(id==='loam'){
      for(let k=0;k<5;k++)a('Mushroom',k*7-17,-18,k*29,1.7);
    }else if(id==='whisperwood'){
      a('Henge',-6,1,21);a('Elder',16,-13,49,2.11);
    }else a(north?'Henge':'Bell',1,1,0,1.1);
  }
  for(const z of map.zones){
    const t=z.town;
    if(t){
      const radius={capital:115,medium:59,ruins:67,prison:42}[t.tier]||34;
      const g=site(z.id,t.name,t.x,t.y,radius);
      town(g,z);
    }
  }
  for(const [id,s] of Object.entries(map.sites)){
    if(['town','dyers','lodge'].includes(id))continue;
    const g=site(id==='silk'?'birch':id,s.name,...s.at,23),a=g.add;
    if(id==='den'){
      a('Elder',-5,-3,31,1.32);a('Henge',0,-2,0,1.47);
      for(let i=0;i<8;i++)a('Boulder',Math.sin(i*.5-1.6)*8,-Math.cos(i*.5-1.6)*8-2,37*i,2);
    }else if(['dry','spring','spiders'].includes(id))mouth(g,id==='spiders');
    else if(['raiders','wagon','scouts'].includes(id))camp(g,id==='raiders'?4:id==='wagon'?2:1);
    else if(id==='oak'){a('Elder',0,-3,25,3);a('Henge',0,5);a('Henge',9,-4,90);}
    else{
      for(let i=0;i<10;i++){
        const x=i%2?7:-7,dz=Math.floor(i/2)*6-12;
        a(id==='sleeper'?'Copper':id==='boars'?'Oak':'Birch',x+Math.sin(i),dz,25*i,1.15);
        a('Flowers',x*.6,dz,12*i,1.7);
      }
      if(id==='silk')a('Indigo',6,1,87);
      if(id==='boars')a('Cart',-3,-6,32);
    }
  }
  for(const z of map.zones.filter(z=>!z.town)){
    const id=z.id, [x,s]=id==='saltwind'?[-352,5025]:z.center;
    const g=site(id,id==='saltwind'?'The Swift':z.name,x,s,id==='saltwind'?19:23);
    if(id==='saltwind'){
      g.add('Wreck',0,0,28,1.25);stand(g,6,6);g.add('Barrel',-8,5);
      for(let k=0;k<5;k++)g.add('Palm',(k<2?-1:1)*(11+2*k),5+k%2*4,k*77,1+.2*(k%2));
    }else{
      const model={nightwood:'Elder',ashfall:'Basalt',obsidian:'Crag',rimewatch:'Ice',cinder:'Crag'}[id];
      for(let i=0;i<9;i++)g.add(model,Math.cos(i*.3927)*19,Math.sin(i*.3927)*-19,51*i,id==='nightwood'?1.5+i%2:2+i%3);
      g.add(({obsidian:'SunTower',ashfall:'Frame',cinder:'Fissure'})[id]||'Henge',0,0,0,1.64);
      if(id==='ashfall')for(let j=0;j<4;j++)g.add('Rubble',j*6-7,j%2*9,51*j,1.25);
    }
  }
  // Waterfront buildings use a shore pivot. The piers stay level out to sea.
  for(const [id,title,x,z,yaw] of [
    ['quay','Longstrand quay',-2450,2480,0],['landing','Pearl landing',-372,4154,0],
    ['copperquay','Copper wharf',4700,-1795,0]
  ]){
    const g=site(id,title,x,z,14,yaw),a=g.add;
    a('Beacon',-9,-3,0,.84);a('DyeHouse',8,-5,15,.9);a('Market',4,1,-17);
    a('Lantern',2,-3);stand(g,-6,2);a('Cart',-1,-9,38);
    for(let i=0;i<10;i++){
      const p=a('Pier',0,i*5.2);
      p.level=true;
    }
  }
  const mill=site('millwheel','Mill channel',766,3754,19);
  mill.add('Mill',-9,-2,33,1.32);mill.add('Lodge',7,-4,-27);
  mill.add('Cart',4,5,45);stand(mill,7,3);
  const caldera=site('caldera','Emberfang crater',570,-1290,15);
  caldera.add('Fissure',0,0,0,3.8);
  const track=(from,to,via)=>{
    const start=anchors.find(g=>g.id===from),end=anchors.find(g=>g.id===to);
    return {name:end.name,minor:true,points:[[start.x,start.z],...via,[end.x,end.z]]};
  };
  const trails=[track('longstrand','quay',[[-2340,2354],[-2401,2390],[-2415,2440]]),
    track('copper','copperquay',[[4330,-2070],[4490,-2050],[4590,-1950]]),
    {name:'Landing steps',minor:true,points:[[-372,3940],[-398,4030],[-372,4154]]}];
  return {anchors,pieces,trails};
}


// A small selection of existing road bends gets a landmark. Skip bridges,
// banks, occupied sites and slopes too steep to support the selected prop.
function addWaysides(map,land,anchors,pieces){
  const landmarks={
    'Wagon track':['Cart','Crate','Barrel'], 'Cedar road':['Rubble','Henge','Fern'],
    'Grain road':['Mill','Cart','Wheat'], 'Plateau road':['Rubble','Crate','Lantern'],
    'Cliff road':['Tent','Crate','Wagon'], 'Mire road':['Cart','Rubble','Barrel'],
    'Steam track':['Vent','Crag','Basalt'], 'White Stair':['Henge','Rubble','Lantern'],
    'Mine road':['Frame','Minecart','Crate'], 'Copper road':['Market','Barrel','Cart'],
    'Forest approach':['Elder','Rubble','Henge'], 'Kiln track':['Crag','Fissure','Basalt'],
    'High pass':['Frame','Tent','Lantern'], 'Reed walk':['Wagon','Barrel','Cart'],
    'Temple road':['Rubble','SunTower','Basalt'], 'Prison road':['Prison','Rubble','Crate']
  };
  for(const [j,r] of map.roads.entries()){
    const theme=landmarks[r.name]||(['Coast road','Delta road','Jungle road'].includes(r.name)
      ?['Market','Cart','Barrel']:['Lantern','Hedge','Fence']);
    const stops=[];
    for(let i=8;i<r.points.length-4;i+=5){
      const [x,z]=r.points[i],[u,v]=r.points[i+1],angle=Math.atan2(v-z,u-x);
      const side=(j+stops.length)%2?1:-1;
      const X=x+Math.sin(angle)*side*16,Z=z-Math.cos(angle)*side*16;
      const k=land.index(X,Z);
      if(land.coast[k]<40||land.bank[k]<22||land.road[k]<9||land.deck(X,Z)!=null||
        anchors.some(a=>Math.hypot(X-a.x,Z-a.z)<a.r+90)||
        stops.some(a=>Math.hypot(X-a[0],Z-a[1])<456))continue;
      if(Math.abs(land.ground(X+3,Z)-land.ground(X-3,Z))>1.3||
         Math.abs(land.ground(X,Z+3)-land.ground(X,Z-3))>1.3)continue;
      const mesh=theme[stops.length%3];
      pieces.push({mesh,x:X,z:Z,group:r.name,yaw:-angle*180/Math.PI+(side<0?180:0),size:1,dy:0});
      stops.push([X,Z]);
    }
  }
}
if(typeof module!=='undefined')module.exports=Object.assign(makePlaces,{addWaysides});
