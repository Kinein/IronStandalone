// This function runs verbatim in the main game, map worker and trials.
// The old survey supplies only the terrain underneath authored dioramas.
// Each one has a rigid translation. Never stretch a stair, cascade or bridge.
function chartTerrain(Original,legacy,Qe,tools){
  // Local watershed
  const brook=hollowbrook();
  const {Va,Xn,qe,at,wt}=tools;
  const {chart,vistas}=Qe,{n,step,half}=chart,m=2*n+1;
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function decode(text,size,Type,factor){
    const digits=new Uint8Array(128),out=new Type(size);
    for(let i=0;i<64;i++)digits[alphabet.charCodeAt(i)]=i;
    let pointer=0,k=0,value=0,delta=0;
    function next(){
      let v=0,shift=0,b;
      do{
        b=digits[text.charCodeAt(pointer++)];
        v|=(b&31)<<shift;shift+=5;
      }while(b&32);
      return v;
    }
    while(pointer<text.length){
      const code=next()-1;
      if(code<0){
        let run=next();
        while(run--)out[k++]=(value+=delta)/factor;
      }else{
        delta=(code>>>1)^-(code&1);
        out[k++]=(value+=delta)/factor;
      }
    }
    if(k!==size)throw Error('Incomplete Aldmere terrain channel');
    return out;
  }
  let grid;
  function getGrid(){
    if(!grid){
      const cells=decode(chart.cells,n*n,Uint8Array,1);
      const height=decode(chart.height,m*m,Float32Array,100);
      const water=decode(chart.water,m*m,Float32Array,100);
      const coast=decode(chart.coast,m*m,Uint16Array,1);
      const bank=decode(chart.bank,m*m,Uint8Array,1);
      const area=i=>Qe.zones[i-1];
      function tile(x,z){
        return x< -half||x>=half||z< -half||z>=half?0:
          cells[Math.floor((x+half)/step)+Math.floor((z+half)/step)*n];
      }
      function index(x,z){
        return Math.max(0,Math.min(m-1,Math.round((x+half)*2/step)))+
          Math.max(0,Math.min(m-1,Math.round((z+half)*2/step)))*m;
      }
      function read(a,x,z){
        if(x< -half||x>=half||z< -half||z>=half)return a===height?-8:0;
        const u=(x+half)*2/step,v=(z+half)*2/step,i=u|0,j=v|0;
        const k=i+j*m,p=u-i,q=v-j;
        return p+q<=1?a[k]*(1-p-q)+a[k+1]*p+a[k+m]*q:
          a[k+m+1]*(p+q-1)+a[k+m]*(1-p)+a[k+1]*(1-q);
      }
      grid={brook,cells,height,water,coast,bank,index,read,tile,n:m,step:step/2,zone:(x,z)=>area(tile(x,z))};
    }
    return grid;
  }

  let source;
  const patches=[...vistas.filter(v=>v.box),chart.wings];
  const forest=new Set(['greenhollow','silk','whisperwood']);
  const oldGround=()=>source??=new legacy.Oo();
  function coverage(v,x,z){
    const [l,t,r,b]=v.box,dx=x-v.x,dz=z-v.z;
    const dist=Math.hypot(Math.max(l-dx,dx-r,0),Math.max(t-dz,dz-b,0));
    // Keep the four-house square level all the way to its outer yards.
    if(v.id==='mill'&&dx< -54)return qe(-66,-54,dx)*(1-qe(0,v.fade,dist));
    return 1-qe(0,v.fade,dist);
  }
  return class CampaignTerrain extends Original{
    constructor(world=Qe){
      // Leave the original engine's resource, mesh and collision interfaces
      // intact. The survey already grades paths and identifies every crossing.
      super({...world,features:[],rivers:[],landmarks:[],zones:world.zones,roads:[]});
      this.W=world;
      // Remove the base generator’s temporary waystone pads before grading.
      for(const cell of this.grid)if(cell)cell.fl.length=0;
      this.survey=getGrid();
      this.poi=world.landmarks.map(s=>({...s}));
      this.groves=world.features.filter(f=>f.type==='grove');
      this.features=world.features.filter(f=>f.type!=='grove').map(f=>({...f,r2:f.r*f.r}));
      this.lakes=this.features.filter(f=>f.type==='lake');
      for(const f of this.features)this.surround('f',f,f.r*1.35);
      for(const p of patches){
        const [l,t,r,b]=p.box,d=p.fade;
        this.index('patch',p,p.x+l-d,p.z+t-d,p.x+r+d,p.z+b+d);
      }
      for(const road of [...world.roads,...chart.paths]){
        const points=road.points;
        for(let i=1;i<points.length;i++){
          const [x,z]=points[i-1],[u,v]=points[i];
          if((x-u)**2+(z-v)**2<1e-8)continue;
          const seg=Va(x,z,u,v,{w:road.width,road});
          if(road.grade?.[i-1]!=null&&road.grade[i]!=null)seg.grade=[road.grade[i-1],road.grade[i]];
          this.roadSegs.push(seg);
          this.corridor('rs',seg,38);
        }
      }
      this.rivers=world.rivers.map(r=>{
        const xs=[],zs=[],lv=[],hw=[],inLake=[];
        const n=r.points.length;
        for(let i=0;i<n;i++){
          const [x,z]=r.points[i];
          xs.push(x);zs.push(z);lv.push(r.levels[i]);
          hw.push((r.width+(r.endWidth?r.endWidth-r.width:0)*i/(n-1))/2);inLake.push(0);
          if(i){
            const seg=Va(xs[i-1],zs[i-1],x,z,{l0:lv[i-1],l1:lv[i],w0:hw[i-1],w1:hw[i]});
            this.corridor('rv',seg,Math.max(hw[i-1],hw[i])+26);
          }
        }
        return {name:r.name,n,xs,zs,lv,hw,inLake};
      });
      for(const b of chart.bridges){
        const ux=Math.cos(b.angle),uz=Math.sin(b.angle),r=b.length*.5+.4;
        const deck=b.deck+.16;
        const span=Va(b.x-ux*r,b.y-uz*r,b.x+ux*r,b.y+uz*r,
          {cx:b.x,cz:b.y,ux,uz,h0:deck,h1:deck,half:4.71,arch:0,len:2*r,
            road:b.road,river:b.river,level:this.waterAt(b.x,b.y),surveyed:true,deck:b.road==='West road'});
        this.bridges.push(span);
        this.corridor('br',span,12);
      }
      const pads=this.poi.filter(p=>p.flatten).concat(world.zones.map(z=>({x:z.graveyard[0],z:z.graveyard[1],flatten:7})));
      this.flats.length=0;
      for(const p of pads){
        const {x,z,flatten:r}=p;
        // The source walk already contains the pads for its buildings.
        // A second pass here would cut steps into the existing streets.
        if(!r||p.authored||this.cellAt(x,z)?.patch.some(q=>coverage(q,x,z)>.98))continue;
        const h=Math.max(this.rawHeight(x,z),this.waterAt(x,z)+1.2);
        this.flats.push({x,z,r,h,town:p.type==='village'||p.type==='town'});
      }
      for(const p of this.flats)this.surround('fl',p,p.r);
      for(const a of this.poi)if(a.type==='dock'||a.type==='wreck'&&!a.inland||a.type==='cave'||a.type==='mine'){
        let best=Infinity;
        for(let i=0;i<24;i++){
          const theta=i*Math.PI/12,dx=Math.sin(theta),dz=Math.cos(theta);
          let cost=0;
          for(const d of [14,23,42]){
            const u=a.x+d*dx,v=a.z+d*dz;
            cost+=this.rawHeight(u,v)-this.waterAt(u,v);
          }
          if(cost<best){best=cost;a.yaw=theta;}
        }
        a.water=this.waterAt(a.x+20*Math.sin(a.yaw),a.z+20*Math.cos(a.yaw));
      }
      this.cache.clear();
    }
    surround(kind,p,r){this.index(kind,p,p.x-r,p.z-r,p.x+r,p.z+r);}
    corridor(kind,p,r){
      this.index(kind,p,Math.min(p.ax,p.bx)-r,Math.min(p.az,p.bz)-r,Math.max(p.ax,p.bx)+r,Math.max(p.az,p.bz)+r);
    }
    coastDistance(x,z){
      const g=getGrid(),v=g.coast[g.index(x,z)];
      if(g.tile(x,z))return v||1;
      return -Math.max(1,v);
    }
    blend(x,z){
      const g=getGrid(),tile=g.tile;
      const center=tile(x,z);
      let index=center-1;
      if(index<0){
        for(let d=20;d<=160&&index<0;d*=2)
          index=(tile(x+d,z)||tile(x-d,z)||tile(x,z+d)||tile(x,z-d))-1;
        if(index<0)index=this.zoneIndex.saltwind;
      }
      this.primary=this.bi[0]=index;this.bw[0]=1;this.bn=1;
      if(!center)return index;
      // Border cells blend palettes without moving the map boundary.
      const near=[tile(x+34,z),tile(x-34,z),tile(x,z+34),tile(x,z-34)];
      let total=0;
      for(const next of near){
        if(!next||next===center)continue;
        let j=1;while(j<this.bn&&this.bi[j]!==next-1)j++;
        if(j===this.bn){this.bi[j]=next-1;this.bw[j]=0;this.bn++;}
        this.bw[j]+=.158;total+=.158;
      }
      this.bw[0]=1-total;
      return index;
    }
    waterAt(x,z,ice=false){
      const g=getGrid(),c=this.cellAt(x,z);
      let level=brook.water(x,z)||g.read(g.water,x,z);
      if(!c)return level;
      for(const p of c.patch){
        if(!coverage(p,x,z))continue;
        const water=oldGround().waterAt(x-p.dx,z-p.dz,ice);
        if(water>0||p.id==='gate'||p.id==='tide'||p.id==='fen')level=water+(water>0?p.dy:0);
      }
      for(const lake of c.f)if(lake.type==='lake'&&(ice||!lake.ice)&&
        (x-lake.x)**2+(z-lake.z)**2<lake.r2*1.32)level=Math.max(level,lake.level);
      return level;
    }
    rawHeight(x,z){
      this.blend(x,z);
      const g=getGrid(),c=this.cellAt(x,z);
      let h=g.read(g.height,x,z),water=g.read(g.water,x,z),ice=-1e9;
      this.glowF=0;
      this.roadF=0;
      if(c){
        for(const a of c.f){
          const d=Math.hypot(x-a.x,z-a.z)/a.r;
          if(a.type==='peak'&&d<1){
            // Preserve each of the three climbable shelves, with the ramp
            // facing a different direction on each level.
            const angle=Math.atan2(z-a.z,x-a.x);
            for(let tier=0;tier<3;tier++){
              const ramp=qe(.68,.95,Math.cos(angle-tier*2.35));
              const step=.15+tier*.3,half=.023+.122*ramp;
              h+=a.h/3*qe(step-half,step+half,1-d);
            }
          }
          if(a.type==='volcano'&&d<1){
            const f=1-d;
            // The survey already contains Emberfang’s cone and caldera.
            const channel=Math.sin(4*Math.atan2(z-a.z,x-a.x)+2*f+.44*this.nB.noise(x/135,z/135));
            const flow=qe(.19,.035,Math.abs(channel))*qe(.15,.55,f);
            h-=2*flow;
            this.glowF=Math.max(this.glowF,qe(.86,.95,f),flow);
          }
          if(a.type!=='lake')continue;
          if(d>=1.35)continue;
          if(d<1.15){if(a.ice)ice=a.level;else water=Math.max(water,a.level);}
          const y=a.level+(d<1?(d-1)*Math.min(13,a.r*.24):(d-1)*a.r*.25);
          h+=(y-h)*(1-qe(1.02,1.35,d));
        }
        if(c.rs.length)this.roadF=this.roadFactor(x,z);
        for(const p of c.patch){
          const weight=coverage(p,x,z);
          if(weight<=0)continue;
          const old=oldGround(),u=x-p.dx,v=z-p.dz;
          const local=old.rawHeight(u,v);
          h+=(local+p.dy-h)*weight;
          if(old.wl>0)water=old.wl+p.dy;
          else if(weight===1)water=0;
          this.roadF+=(old.roadF-this.roadF)*weight;
        }
        // The last descent to the forge crosses a fault outside the arena.
        // Cut the trail into the slope and feather the bank on either side.
        let distance=17,grade=h;
        for(const s of c.rs){
          if(!s.grade)continue;
          const d=Xn(x,z,s);
          if(d>=distance)continue;
          distance=d;grade=s.grade[0]+(s.grade[1]-s.grade[0])*s._t;
        }
        if(distance<17)h+=(grade-h)*qe(17,4.2,distance);
        // Pad heights already include the translated terrain. Applying them
        // earlier would grade the same slope twice near the city walls.
        for(const p of c.fl){
          const d=(x-p.x)**2+(z-p.z)**2;
          if(d<p.r*p.r)h+=(p.h-h)*qe(p.r,p.r*.45,Math.sqrt(d));
        }
      }
      this.wl=Math.max(water,ice);this.iceL=ice;
      return brook.cut(x,z,h);
    }
    ground(x,z,from){
      if(this.interior?.contains(x,z))return this.interior.floor(x,z);
      const y=brook.deck(x,z,from)??super.ground(x,z,from);
      return this.western?.floor(x,z,y,from)??y;
    }
    protectedPlot(x,z){
      const c=this.cellAt(x,z);
      return c?.patch.some(p=>coverage(p,x,z)>.64)||
        c?.fl.some(q=>(q.x-x)**2+(q.z-z)**2<(q.r+3)**2);
    }
    isWestern(x,z){
      if(!forest.has(this.survey.zone(x,z)?.id))return false;
      return !this.protectedPlot(x,z);
    }
  };
}
