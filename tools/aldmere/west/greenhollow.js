// The farmsteads are laid out in the coordinate system of the existing
// quest stops. These are working plots, so keep the mill path, stock gates
// and harvest lanes open even if the underlying forest seed changes.
function greenhollow(land,west,country,hash,dress=greenhollowVale){
  const {sites,canopies}=west;
  const plots=[],drives=[],sets=[],trees=[],worn=[];
  const rad=Math.PI/180,deg=180/Math.PI;
  const ground=land.ground;
  const verges={Poppy:'Scarlet poppies',Foxglove:'Bell spire',Daisy:'Oxeyes',Thistle:'Field scabious'};
  const along=(x,z,a,u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z+Math.cos(a)*v-Math.sin(a)*u];
  const kit={plots,worn,drives,sets,trees};
  const key=(x,z)=>Math.floor(x/24)+4096*Math.floor(z/24);
  const patches=new Map();
  function reserve(x,z,w,d,yaw=0){
    const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad);
    const patch={x,z,w,d,c,s};
    const r=Math.hypot(w,d)+4;
    for(let i=Math.floor((x-r)/24);i<=(x+r)/24;i++)for(let j=Math.floor((z-r)/24);j<=(z+r)/24;j++){
      const index=i+4096*j;
      if(!patches.has(index))patches.set(index,[]);
      patches.get(index).push(patch);
    }
    return patch;
  }
  kit.claimed=function(x,z,margin=0,vale=false){
    const cells=patches.get(key(x,z));
    if(cells)for(const p of cells){
      if(vale&&!p.vale)continue;
      const dx=x-p.x,dz=z-p.z;
      if(Math.abs(p.c*dx-p.s*dz)<p.w+margin&&Math.abs(p.s*dx+p.c*dz)<p.d+margin)return true;
    }
    return false;
  };
  function piece(mesh,x,z,yaw=0,k=1,dy=0){
    const size=Array.isArray(k)?k:[k,k,k];
    const p={mesh,x,y:ground(x,z)+dy,z,yaw,size,fixed:true,west:true,station:true};
    sets.push(p);return p;
  }
  function follow(p){
    const {x,z,yaw}=p,c=Math.cos(yaw*rad),s=Math.sin(yaw*rad);
    const a=ground(x+.5,z)-ground(x-.5,z),b=ground(x,z+.5)-ground(x,z-.5);
    p.roll=Math.atan(a*c-b*s)*deg;
    p.pitch=-Math.atan(a*s+b*c)*deg;
    return p;
  }
  // The posts belong to joints, including corners shared by two runs.
  // Leave them plumb. Only the two crosspieces follow the grade.
  const posts=[];
  function join(x,z,u,v,yaw){
    for(const [a,b] of [[x,z],[u,v]]){
      if(posts.some(p=>Math.abs(p.x-a)<.28&&Math.abs(p.z-b)<.28))continue;
      posts.push(piece('Fold post',a,b,yaw,1,-.037));
    }
    const l=ground(x,z),r=ground(u,v),d=Math.hypot(u-x,v-z);
    const p=piece('Fold bars',(x+u)*.5,(z+v)*.5,yaw,[Math.hypot(d,r-l)/3.8,1,1]);
    p.y=(l+r)*.5-.036;
    p.roll=Math.atan2(r-l,d)*deg;
  }
  function grouping(id){
    const a=typeof id==='string'?sites.get(id):id;
    const turn=a.turn??0;
    const loc=a===land.brook.watch?a.loc:(u,v)=>turn?along(a.x,a.z,turn*rad,u,v):[a.x+u,a.z+v];
    return {
      loc,turn,
      piece:(m,u,v,yaw=0,...t)=>piece(m,...loc(u,v),turn+yaw,...t),
      reserve:(u,v,w,d,yaw=0)=>reserve(...loc(u,v),w,d,turn+yaw),
      path:(width,points)=>drives.push({width,points:points.map(p=>loc(...p))}),
      yard:(u,v,w,d,yaw,strength)=>{const [x,z]=loc(u,v);worn.push({x,z,w,d,yaw:yaw+turn,strength});},
      grove:list=>{for(const [mesh,u,v,angle,k,stretch=1] of list){
        const p=piece(mesh,...loc(u,v),angle+turn,[k,k*stretch,k],-.08*k);
        trees.push(p);
      }},
      // Step the courses with the hillside. Keep the coping in the clear.
      // Occasional short briars grow on the field side of a corner.
      wall:(points,hedge=0,rail=false)=>{
        for(let i=1;i<points.length;i++){
          const [x,z]=loc(...points[i-1]),[u,v]=loc(...points[i]);
          const length=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x);
          const n=Math.max(1,Math.round(length/(rail?3.8:4.03)));
          for(let j=0;j<n;j++){
            const t=(j+.5)/n;
            const X=x+t*(u-x),Z=z+t*(v-z),k=hash(Math.floor(X),Math.floor(Z));
            if(country.verge(X,Z)<1.76)continue;
            if(rail){
              const a=(u-x)/n,b=(v-z)/n;
              join(X-a*.5,Z-b*.5,X+a*.5,Z+b*.5,yaw*deg);
            }else{
              const p=piece('Drystone',X,Z,yaw*deg,[length/n/4.01,1.149+.08*k,1.04+k*.08],-.08);
              follow(p);
              p.pitch=Math.max(-3.2,Math.min(3.2,p.pitch));
            }
            if(hedge&&i>1&&j===0&&k>.77){
              const [hx,hz]=along(X,Z,yaw,.12,.87*hedge);
              follow(piece('Hedgerow',hx,hz,yaw*deg,[.68+.16*k,.56+.17*k,.64],-.117));
            }
          }
        }
      },
      grain:(u,v,w,d,yaw,cut=0)=>{
        const [x,z]=loc(u,v);
        yaw+=turn;
        const plot=reserve(x,z,w,d,yaw);
        Object.assign(plot,{yaw,cut});plots.push(plot);
      },
      edge:(mesh,u,v,yaw,k=1,dy=-.027)=>follow(piece(mesh,...loc(u,v),turn+yaw,k,dy)),
      // One flower family per patch. Avoid the even decorative ring of
      // daisies, rocks and ferns previously repeated at every clearing.
      border:(mesh,u,v,n,a,r=1)=>{
        for(let j=0;j<n;j++){
          const f=hash(j+301,u),g=hash(v,j+95),s=r*(.53+.47*hash(j+104,u+v));
          const [x,z]=along(...loc(u,v),(a+turn)*rad,((j+f)/n-.5)*n*.76*r,(g-.45)*r);
          piece(mesh,x,z,360*f,s,-.018);
        }
      }
    };
  }

  // The wheel has broken at the fork. The short northern way climbs to
  // a wind-powered grist mill. The cart road goes east to the watermill.
  const gate=grouping('wagon');
  gate.reserve(-5,-27,34,73,-4);
  gate.reserve(19,5,21,26,15);
  gate.reserve(-18,8,16,24,0);
  gate.path(4.97,[[5.9,6.93],[7.2,3.54],[7.81,-2.14],[6.36,-6.14],[2.18,-10.51],
    [-2.32,-14.45],[-5.7,-19.94],[-6.3,-26.4],[-5.08,-31.93],[.38,-41.65],
    [2.4,-49.9],[1.68,-58.72],[-1.95,-68.2],[-2.4,-72.9]]);
  gate.path(3.21,[[3,7],[2.25,4.58],[1.84,2.38],[.16,1.82],[-2.25,2.77],[-4.82,2.56]]);
  gate.yard(3.465,6.892,2.67,3.98,-19,.66);
  gate.yard(0,1.96,7.34,4.8,0,.92);gate.yard(-3,-74,9.3,8.1,-13,.94);
  kit.mill=gate.piece('Grist mill',-4,-78,-12,1,-.38);
  gate.piece('Hay cart',-10.13,-71.26,36,1.12,-.04);
  gate.piece('Flour sack',-7.7,-73.14,-26);
  gate.piece('Flour sack',-7.17,-73.12,-12);
  gate.piece('CiderCart',4.02,-64.75,97,.96);
  gate.piece('Supply barrel',3.76,-62.33,10);
  gate.piece('Bench',-9.14,-12.66,88,1.14);
  gate.piece('Pail',3.61,1.35,36,.94);
  gate.piece('Split rail',-6.03,-4.18,-36,1.03);
  gate.piece('Hurdle',-3.13,-5.51,20,1.1);
  gate.wall([[-15.6,6.48],[-10,9.16],[-5.01,10.05],[-1.65,11]],-1);
  gate.wall([[11.15,-3],[9.55,-8.7],[5.3,-13.7],[1.48,-17.32],[-.58,-21.75]],1);
  gate.wall([[-11.26,-13.74],[-12.68,-23.5],[-11.2,-28.64],[-9.4,-33.5]],-1);
  gate.wall([[1.72,-36.74],[3.68,-40.32]],1,true);
  gate.wall([[6.65,-49.27],[7.17,-58.1]],1,true);
  gate.wall([[-8.26,-44],[-6.69,-56],[-12.56,-63.7]],0,true);
  gate.wall([[15.7,-63.2],[15.6,-78.38],[12.32,-87.5]],1,true);
  // The windmill and the sails are the skyline above the wreck.
  gate.grove([
    ['WindOak',-14.1,1.4,-25,2.35,1.12],['HillOak',18.81,-6.8,-111,2.18],
    ['WindOak',27,-58,68,2.32],
    ['WindOak',-32,-88,15,2.43],['HillOak',14,-91,56,1.93]
  ]);
  gate.grain(12,-23.6,8.4,6.64,-11);
  gate.grain(-17.27,-37.32,6.07,6.52,10,.37);
  gate.grain(18.64,-45.77,9.7,8.29,5,.22);
  gate.grain(-18.69,-53,8.27,8.4,-3);
  gate.border('Daisies',-6.6,3.48,4,-47,.88);
  gate.border('Meadow',-9.3,-.08,7,63,1.53);
  gate.border('Meadow',-3.04,9.4,4,0,1.13);
  gate.border('Fern',-8.51,.64,3,155,.71);
  gate.border('Rose campion',8.62,-4.85,4,92,1.12);
  gate.border('Daisies',3.93,-13.07,5,-43,1.31);
  gate.border('Meadow',11.53,4.91,7,69,1.47);
  gate.edge('Sun shelf',-15.82,-10.51,49,1.32);
  gate.edge('Moss slab',-9.59,6.28,22,1.23);
  gate.edge('Windfalls',-11.33,1.48,43,.96);
  // A snag in the hedge marks the way the stolen goods were taken.
  gate.piece('Orchard fork',11.92,13.69,-134,1.08,-.053);
  gate.edge('Scree',11.74,13.18,-26,.879);
  gate.piece('Hurdle',-1.11,14.61,-38);
  gate.piece('Packing crate',.46,16.33,16,.91).roll=13;
  gate.edge('Rope coil',1.01,15.77,-68,1.15);
  gate.edge('Footprints',3.82,14.66,-3);
  gate.edge('Footprints',3.56,16.28,-17);

  // Descend past the grazed side of Hollowbrook Pens. The footpath crosses
  // a broken wall and then ducks under the watch before reaching the tents.
  gate.reserve(-14,62,43,43,-17);
  gate.wall([[-9.5,26.26],[-18.81,41],[-25.22,57.49],[-26.18,68.72]],-1);
  gate.wall([[1.1,34.8],[-9.83,55],[-14.72,74.9]],1,true);
  gate.grain(10,58.4,14.4,13.3,-24,.64);
  gate.grain(-40.26,52.4,9.23,14.38,-23,.05);
  gate.grove([['WindOak',-31.44,81,8,2.39]]);
  gate.edge('Log pile',-21.63,42.59,61,1.04);
  gate.border('Daisies',-17.108,46.94,8,64,1.473);
  gate.edge('Hurdle',-26.52,70.561,65,1.24);
  // The sheepfold and relief camp are the old Hollowbrook map pins. Keep
  // the red barn and the two paddocks, with a way through the middle bay
  // from the rick yard to the cart road. The post sits by the east gate.
  const pen=grouping({x:-5490,z:-3445});
  pen.reserve(7,-3,34,32);
  pen.reserve(-13,-25,19,21);
  pen.reserve(-44.1,-28.4,8.5,8,7);
  pen.reserve(-26,37,8.5,8);
  pen.piece('Red fold',9,-9,0);
  // Wheels run between the stores, leaving the view right through both doors.
  pen.piece('Flour sack',6.812,-7.118,27,1.15);
  pen.piece('Flour sack',6.812,-7.714,-23,1.08);
  pen.piece('Packing crate',6.81,-8.861,2,1.051);
  pen.piece('Rope coil',7.126,-6.077,-56,1.211);
  pen.piece('Hayrick',11.29,-10.9,51,1.162);
  pen.piece('Hayrick',11.361,-9.207,27,1.109);
  pen.piece('Lost basket',11.089,-8.161,-62,.94);
  pen.piece('Supply barrel',6.71,-11.717,61,1.19);
  pen.piece('Cottage',-9,-8,24,[1.032,1,1.04],-.012);
  pen.piece('Log pile',-14.739,-6.41,57,.86);
  pen.piece('Wool hurdles',-2.75,-5.192,-13);
  pen.piece('Stock trough',-8.676,5.786,2,.996);
  pen.piece('Hay crib',6.73,6.31,7,1.11);
  pen.piece('Hurdle',-14.343,3.376,-22,.946);
  pen.piece('Hurdle',-3.78,4,-3,.741);
  pen.piece('Pail',-10.475,4.52,57,.912);
  pen.piece('Basket',-4.841,-3.798,78,.913);
  pen.piece('Bench',-2.676,-3.297,-6,.984);
  pen.piece('Hay cart',2.638,-10.77,-169,1.214);
  pen.piece('Supply barrel',13.79,-7.812,-77,.979);
  pen.piece('Supply barrel',13.893,-6.913,-36,.857);
  pen.piece('Lantern',14.37,-2.163,-103,1.16);
  pen.piece('Worn sill',-7.706,-4.94,24,1.01);
  // Two old oaks flank the approach. A little stand of flowering
  // pears runs *behind* the paddock. Keep the centre of the fold open.
  pen.grove([
    ['WindOak',-21.87,-32.184,-151,2.079,1.103],['WaysideOak',-44.637,-19.548,171,2.273,1.041],
    ['HillOak',25.49,17.665,166,2.07],['WindOak',-49.86,2.38,54,2.12],
    ['Late pear',-28.64,27.73,118,1.026],['Late pear',-17.31,34.06,47,1.083],
    ['Late pear',-31.06,39.54,-29,.886],['Late pear',-42.73,30.27,-11,1.014],
    ['Late pear',-44.41,43.19,77,.902]
  ]);
  // Two grazing pens and a lee behind the barn. The gaps are stock gates.
  pen.wall([[-15.989,4],[-16.293,15.46],[-15.733,23.137],[.893,23.456],[16.68,22.828],
    [16.12,10.891],[15.807,4],[12.047,4.061]],0,true);
  pen.wall([[8.147,4.164],[.413,4.016],[.893,23.456]],0,true);
  pen.wall([[-7.674,4.04],[-12.786,4.112]],0,true);
  pen.wall([[-22.914,-16.981],[-25.791,-24.648],[-27.43,-33.829],[-30.84,-48.49]],1);
  pen.wall([[-23.074,-16.98],[-15.931,-18.663],[-11.984,-18.703]],0,true);
  pen.wall([[1.18,-19.806],[-4.336,-21.184],[-10.46,-30.131],[-11.273,-35.017]],1,true);
  pen.edge('Sun shelf',-26.943,34.733,61,1.622);
  pen.edge('Moss slab',-29.162,37.13,-13,1.711);
  pen.edge('Sun shelf',-50.362,-26.041,-77,1.567);
  pen.edge('Split slate',-47.754,-29.112,47,1.18);
  pen.edge('Scree',-43.819,-27.361,84,1.29);
  bank(pen,-44.31,-23.764,-72,5.92,1.843,1.173,'Thistle');
  pen.wall([[-7.6,4.04],[-5.653,4.04]],0,true);
  pen.wall([[-12.56,-39.38],[-12.731,-46.227],[-18.15,-47.632]],-1);
  pen.grain(9,-33.661,10.83,6.962,7,.35);
  for(const [x,z,r,k] of [[-16.7,-23,29,1.13],[-14,-23.419,21,1.136],
    [4.67,-15.86,-27,.92],[6.346,-16.499,13,.83],[13.213,-18.997,84,1.16],[14.611,-16.634,35,1.03]]){
    pen.edge('Hayrick',x,z,r,k);
  }
  pen.path(4.32,[[-21.08,1.01],[-17.836,.71],[-13.53,-.201],[-8.37,-.738],
    [-3.772,-1.33],[1.93,-.9],[8.95,-.61],[13.71,-.92],[18,-.9],
    [22.346,.04],[25.4,1.38],[29.21,1.42],[33.68,-.51],[38.341,-2.018]]);
  pen.path(3.93,[[8.95,-.61],[8.87,-4.34],[9.08,-10.751],[9.161,-14.365],
    [8.294,-18.57],[5.16,-21.11],[.194,-23.651],[-5.21,-25.377]]);
  pen.path(2.021,[[-7.706,-4.94],[-6.893,-3.172],[-6.21,-1.013]]);
  pen.path(1.717,[[10.214,-.541],[10.136,1.367],[10.067,3.713],[10.392,6.352],
    [9.598,8.269],[8.458,9.186]]);
  pen.yard(9,-7.66,3.86,9.13,-1,.901);
  pen.yard(7.378,-16.43,6.844,4.582,26,.76);
  pen.yard(-4.846,-2.649,4.98,3.61,5,.73);
  pen.yard(8.622,7.044,3.521,2.992,1,.721);
  pen.yard(-8.51,6.331,4.173,2.718,21,.642);
  pen.yard(-4.231,17.465,5.773,3.622,-21,.249);
  pen.yard(11.62,13.117,4.147,5.23,19,.291);
  bank(pen,-9.538,-4.276,-29,2.84,1.241,1.09,'Poppy');
  bank(pen,13.302,-4.65,66,2.612,1.647,1.125,'Daisy');
  bank(pen,-14.109,-12.493,10,5.676,2.49,1.34,'Thistle');
  bank(pen,-15.072,2.784,-2,4.452,1.953,.986,'Daisy');
  bank(pen,-23.053,-27.774,73,4.922,2.271,1.47,'Foxglove');
  bank(pen,-20.433,-40.953,19,6.575,2.184,1.29,'Daisy');
  bank(pen,-16.962,7.542,87,6.461,1.981,1.21,'Poppy');
  bank(pen,-11.421,23.795,8,7.8,1.933,1.27,'Daisy');
  bank(pen,6.06,-5.401,-75,2.873,1.143,.853,'Thistle');

  // Canvas bivouac with its own colour, seen through the farm gate. The
  // white patched covers distinguish this camp from the red scout tents.
  const relief=grouping({x:-5450,z:-3450});
  relief.reserve(3,0,23,21);
  for(const [u,v,a,k] of [[-10,-7.49,56,1.41],[6.064,-10.01,-32,1.29],
      [-3.181,9.761,152,1.18],[11.279,5.051,-111,1.31]]){
    const shelter=relief.piece('Torn shelter',u,v,a,k,-.016);
    west.attach(shelter,'Hide repair',0,0,0,k);
  }
  relief.piece('Campfire',-.44,-.294,-61,1.12);
  relief.piece('Trail colour',2.646,-5.375,-32,1.271);
  relief.piece('Pail',.848,-.421,7,1.18);
  relief.piece('Log pile',-4.674,-6.061,15,.762);
  relief.piece('Bench',-3.06,-.778,73,1.47);
  relief.piece('Bench',-.618,2.382,3,1.11);
  relief.piece('Trestle table',5.631,-4.579,-51,.998);
  relief.piece('Packing crate',6.533,-1.639,31,1.041);
  relief.piece('Supply barrel',7.716,-2.499,37,1.02);
  relief.piece('Jug',5.707,-4.542,111,.944,.909);
  relief.grove([['HillOak',-14.92,-15.31,136,1.464],['Cypress',-5.06,-14.483,4,1.16],
    ['Cypress',-7.53,-13.51,43,1.629],['WindOak',16.531,-10.669,-117,2.19],
    ['WaysideOak',7.314,11.122,-27,1.611],['River birch',-13.613,9.79,19,1.14]]);
  relief.wall([[-14.28,-2.443],[-14.933,-10.587],[-12.181,-14.321]],1,true);
  relief.wall([[3.211,-14.98],[10.712,-13.79],[15.68,-8.517],[15.18,-.81]],-1,true);
  relief.wall([[11.47,11.14],[6.195,13.751],[-1.28,13.75]],1,true);
  relief.path(1.721,[[-1.659,2.982],[-4.045,2.431],[-6.014,-.538],[-6.159,-4.184]]);
  relief.path(1.91,[[1.31,2.88],[2.5,1.215],[3.296,-1.992],[4.693,-6.809]]);
  relief.yard(0,0,7.951,6.64,11,.881);
  bank(relief,-9.846,5.42,16,5.47,1.83,.861,'Daisy');
  bank(relief,7.891,9.78,-13,4.74,2.951,1.383,'Poppy');

  // A seam of slate emerges through the high bank, crosses under the cart
  // road and breaks the surface again at the existing mineable copper vein.
  // Leave the path and the player's working side of that stone in the clear.
  const rest=grouping({x:-5280,z:-3490});
  rest.reserve(4,-2,31,34);
  rest.reserve(-49,23,12,6,9);
  rest.reserve(23,-42,21,26);
  rest.reserve(31,-72,34,14,19);
  rest.grove([['WindOak',35.588,-76.884,15,2.214,1.242],
    ['WindOak',62.349,-34.561,161,2.24,1.16]]);
  rest.piece('Sun shelf',25.11,-67.049,-16,[2.993,2.301,2.631],-.426);
  rest.piece('Split slate',21.46,-65.874,35,[1.459,1.129,1.237],.044);
  rest.edge('Moss slab',21.31,-63.837,-13,1.54);
  rest.piece('Lichen tor',30.873,-69.892,71,[1.462,1.355,1.474],-.27);
  rest.piece('Sun shelf',32.616,-62.435,24,[1.947,1.068,1.872],-.185);
  rest.edge('Moss slab',38.281,-65.563,19,1.894);
  rest.edge('Scree',33.861,-60.499,4,1.642);
  rest.edge('Moss',32.82,-62.271,137,1.502).y+=.839;
  bank(rest,26.301,-64.158,117,6.572,1.765,1.22,'Thistle');
  rest.edge('Moss slab',10.514,-44.031,46,1.585);
  rest.edge('Scree',12.042,-44.723,-32,1.437);
  rest.edge('Moss slab',8.845,-45.14,25,.967);
  rest.edge('Bramble',8.44,-44.582,-18,1.11);
  rest.edge('Split slate',32.43,-42.112,35,1.027);
  rest.edge('Scree',31.914,-44.149,-44,1.316);
  bank(rest,34.638,-39.382,18,6.113,2.45,1.111,'Daisy');

  // Hollow Rest has one entrance. On the east side the Grave-Reader
  // occupies the hollow behind the wall, clear of the main cart road.
  rest.piece('Rest chapel',0,-5.24,0);
  rest.piece('Lychgate',0,9.12,0);
  rest.wall([[-12.12,9.08],[-12.12,-4.917],[-12.12,-9.6],[-4.832,-9.6],[3.548,-9.6],
    [12.122,-9.6],[12.122,-2.015],[12.122,9.08],[2.28,9.08]]);
  rest.wall([[-12.12,9.08],[-2.28,9.08]]);
  rest.path(2.218,[[0,-.483],[.074,2.782],[-.306,6.23],[.034,9.15],[.155,12.41],[1.11,14.18]]);
  rest.yard(-.07,.593,2.489,1.79,-7,.677);
  rest.yard(1.235,13.879,3.951,2.548,13,.484);
  rest.piece('Worn sill',.231,-1.013,3,1.22);
  for(const [x,z,r,k] of [[-8.99,-5.766,-17,.827],[-7.08,-5.326,4,1.07],[-5.37,-5.27,8,.819],
      [6.731,-3.466,-2,.96],[8.52,-3.27,-12,.82],[-8.932,1.382,-7,.91],[-6.819,1.665,11,.83],
      [4.027,3.938,-3,1.13],[6.152,4.493,-13,1],[9.278,4.33,4,.83],[-5.368,5.219,-16,1.01]]){
    const old=k<.87;
    const stone=rest.piece(old?'Old tablet':'Wheat marker',x,z,r,k,old?-.118:-.05);
    stone.roll=old?r*.69:k*3-4;
    rest.yard(x,z+.681,.64,1.23,r,.38);
  }
  rest.piece('Bench',-2.327,5.213,74,1.45);
  rest.piece('Bench',9.012,-7.739,-22,1.353);
  rest.edge('Lost basket',-6.144,2.792,-43,.69);
  rest.grove([['Cypress',-10.82,-11.535,34,1.066,1.357],['Cypress',-6.828,-11.704,166,1.42,1.42],
    ['Cypress',6.847,-8.039,157,1.338,1.46],['Cypress',9.979,1.072,-8,.902,1.34],
    ['WindOak',-16.299,-7.861,103,2.341],['HillOak',-11.49,-19.317,168,1.81],
    ['WaysideOak',-16.88,16.76,-13,2.037,1.226],['River birch',-7.964,9.943,113,.93],
    ['Cypress',5.183,7.901,44,1.279,1.266],['WindOak',27.313,7.012,123,1.848],
    ['HillOak',-6.721,-29.812,-126,1.618],['WaysideOak',24.926,-24.19,74,1.476]]);
  rest.piece('Hedgerow',7.9,10.119,5,[1.623,1.671,1.24],-.127);
  rest.piece('Hedgerow',-7.354,10.191,-3,[1.743,1.273,1.18],-.131);
  rest.edge('Moss slab',11.825,9.453,68,1.549);
  rest.edge('Moss slab',-12.562,-6.018,-11,1.747);
  rest.edge('Nurse log',-14.962,-12.216,87,.894);
  for(const [x,z,a,l] of [[-5.71,10.813,-19,4.316],[5.335,10.572,11,3.389],[-3.453,-.108,19,3.01],
                           [1.587,-10.387,11,6.17],[12.631,-4.237,74,9.391]]){
    bank(rest,x,z,a,l,1.716,1.22,'Foxglove');
  }
  bank(rest,-6.82,2.371,9,3.629,1.052,.849,'Daisy');
  bank(rest,4.17,4.517,-7,2.373,1.189,.814,'Daisy');

  // One pallbearers' path, broad by the gate, worn thin through the copse.
  // The west arm returns to the relief camp in the fold below the grain.
  rest.path(1.814,[[7.32,-51.218],[13.336,-48.139],[16.779,-44.672],[17.013,-40.157],
    [14.03,-35.166],[10.822,-28.096],[11.467,-22.134],[15.171,-16.73],[16.911,-10.72],
    [17.71,-4.675],[17.635,3.658],[15.874,9.991],[11.919,13.556],[6.746,14.923],[1.11,14.18]]);
  rest.path(1.627,[[1.11,14.18],[-4.349,15.282],[-10.191,18.447],[-16.95,21.224],[-25.458,22.079],
    [-32.413,21.361],[-42.55,20.585],[-52.363,24.501],[-59.143,29.536],[-68.56,31.516],[-77.32,31.109],
    [-87.196,29.442],[-95.372,29.62],[-104.54,34.315],[-116.279,37.321],[-125.994,36.891],
    [-136.91,37.724],[-145.936,40.196],[-151.996,41.08],[-156.278,40.661],[-160.698,39.953],
    [-164.071,40.032],[-168.69,42.88]]);
  rest.wall([[-108.926,31.331],[-113.638,32.561],[-126.032,33.11],[-132.717,32.16]],1,true);
  rest.edge('Moss slab',-123.362,31.709,16,1.423);
  rest.grove([['WindOak',-115.479,43.621,-66,1.873],['River birch',-117.738,45.02,4,1.112],
    ['HillOak',-49.985,17.713,128,1.728],['WindOak',-85.545,23.204,161,2.31]]);
  bank(rest,-114.545,33.783,9,6.961,1.198,.973,'Daisy');

  const scout=grouping('scouts');
  scout.reserve(3,-9,29,39,-17);
  scout.reserve(30,-49,17,42,-25);
  scout.reserve(37,-109,24,36,19);
  scout.reserve(6,23,20,24);
  scout.grove([
    ['WindOak',-22.24,-17.72,93,2.54,1.12],['HillOak',-1.718,39.457,-95,2.32],
    ['WaysideOak',-31,24.46,86,2.25]
  ]);
  const {span,rise,depth}=land.brook.watch;
  scout.piece('Breached watch',15.9,-14.49,-44,[1.109*span,1.109*rise,1.109*depth],-.143*rise);
  scout.wall([[10.87,-19.49],[5.82,-24.8],[2.5,-31.14]],1);
  scout.wall([[21.25,-9.314],[24.48,-6.59],[28,-2.14]],1);
  scout.edge('Moss slab',12.22,-17.5,21,1.32);
  scout.edge('River stones',20.5,-11.47,66,.87);
  scout.edge('Moss slab',-6.78,4.91,125,1.26);
  scout.edge('Nurse log',-6.93,8.67,51,.93);
  scout.edge('Thorn fence',-12.61,-4.121,79,1.21);
  scout.edge('Thorn fence',-13.22,-9.41,108,1.12);
  scout.edge('Hurdle',6.694,-3.78,69,.82);
  scout.border('Fern',-4.1,-6.34,4,0,.867);
  scout.border('Fern',12.31,-19.712,5,121,1.07);
  scout.border('Meadow',7.23,5.94,4,0,1.12);
  // Pull the scouts' living space back from the road. Move the tent,
  // bench and supplies as whole objects so the pennant stays reachable.
  const party=sites.get('scouts');
  for(const p of party.items){
    if(west.owner(p)!==p)continue;
    const tent=p.mesh==='Scout tent';
    if(tent||['Supply barrel','Bench','Campfire','Split rail','Open chest'].includes(p.mesh)){
      const old={...p};
      p.x=party.x+(p.x-party.x)*(tent?2.11:1.49);
      p.z=party.z+(p.z-party.z)*(tent?1.59:1.34);
      if(tent)p.size=[1.96,1.869,1.83];
      if(p.mesh==='Campfire')p.size=[1.03,1.03,1.03];
      west.relocate(p,old);
    }
  }
  scout.yard(-4.214,-8.893,8.85,8.02,-13,.86);
  scout.yard(0,0,6.98,5.88,27,.86);
  scout.yard(14.55,-13.02,3.8,3.8,19,.78);
  scout.path(3.86,[[9.18,-7],[6.61,-6.037],[3.344,-4.894],[2.036,-3.335],[1.271,-1.553],[.76,.437],
    [.57,3.901],[1.53,6.63],[3.57,9.48]]);
  // The orchard has a wall, a press and a breached gate at the fallen fruit.
  const orchard=grouping('boars');
  orchard.reserve(0,-7,42,37);
  orchard.reserve(8,-48,32,23,-7);
  orchard.piece('Apple loft',11.16,-14.31,-23,1.16);
  orchard.piece('Cider press',8.67,-13.591,-34);
  orchard.piece('Supply barrel',15.328,-14.08,155);
  orchard.piece('CiderCart',15.58,-8.48,35);
  orchard.edge('Windfalls',6.48,-9.31,-87,1.36);
  orchard.edge('Windfalls',-3.13,3.13,-71,1.43);
  orchard.edge('Windfalls',5.04,-.43,175);
  orchard.edge('Hurdle',-7.41,7.618,18);
  orchard.wall([[-19.781,11.917],[-9.61,8.69]],-1,true);
  orchard.wall([[-10.506,-19.17],[-17,-18.3],[-21.08,-10.07]],1);
  orchard.wall([[5.36,-23.03],[18.66,-20.71],[23.43,-12.63],[23.99,-4.57]],-1);
  orchard.wall([[14.22,10.43],[24.19,7.932],[29.24,8.435]],1,true);
  for(const [x,z] of [[-13,5],[-13,-3.34],[-12.6,-11.21],[15.51,6.627],[21.4,4.84],
                      [-20,1.582],[-19.42,-6.833],[4.776,-15.71],[-4.36,-15.778]]){
    const p=orchard.piece('Russet',x,z,hash(x,z)*360,.68+.196*hash(z,x),-.12);
    trees.push(p);
  }
  orchard.grove([['WindOak',-15,-22,64,2.123],['WaysideOak',26,-12,134,2],
    ['HillOak',6.32,-38,37,1.51],['WindOak',22.76,-46.71,39,1.879]]);
  orchard.border('Daisies',-9.17,7.01,6,12,.87);
  orchard.border('Meadow',13,9.37,7,10,1.21);
  orchard.path(2.45,[[-.51,-11.73],[2.87,-10.22],[5.98,-8.94],[10.13,-11.52]]);
  orchard.path(2.5,[[.01,-7.2],[1.11,-3.93],[2.35,-1.58],[4.51,-.42],[7.2,-.01]]);
  orchard.yard(0,-2.36,5.48,4.93,24,.731);
  orchard.yard(10.49,-12.56,6.12,5.64,-22,.931);

  // Behind the cider carts two wings protect the captains' table.
  const band=grouping('raiders');
  band.reserve(-4,1,27,26);
  // Only the captain has a full tent. The robbers unload their plunder
  // under the lean-to, sorting the dyers' cloth from the cart's contents.
  // Leave the middle and the two side approaches free for the fight.
  const raid=sites.get('raiders');
  for(const p of raid.items){
    const u=p.x-raid.x,v=p.z-raid.z;
    function move(a,b,yaw){
      const initial={...p};
      p.x=a+raid.x;p.z=b+raid.z;p.yaw=yaw;
      west.relocate(p,initial);
    }
    if(p.mesh==='Scout tent'){
      if(u>4)p.covered=true;
      else if(u< -4)move(-8.66,-3.092,51);
      else move(1.295,-8.126,-14);
    }
    if(p.mesh==='Lantern'){
      if(u>0)move(5.762,-.244,-81);
      else if(v< -5)move(-1.874,-6.894,-9);
      else move(-9.882,.116,61);
    }
    if(u>0&&p.mesh==='Packing crate')move(u+5.02,v-4.418,p.yaw-27);
    if(u>0&&p.mesh==='Supply barrel')move(9.417,-2.324,16);
    if(u>0&&p.mesh==='Flour sack')move(2.518+u,v-.563,p.yaw+33);
    if(u>7&&p.mesh==='Split rail')p.covered=true;
  }
  band.piece('Log shelter',8.568,.209,-81,1.057,-.084);
  band.edge('CiderCart',12.889,3.184,146,1.014);
  band.edge('Windfalls',12.178,4.809,81,1.17);
  band.edge('Broken basket',11.832,4.211,-74,1.094);
  band.edge('Rope coil',6.247,1.67,-48,.89);
  band.edge('Shield and pack',-7.062,.422,-35,.973);
  band.piece('Trail colour',-6.341,-1.272,36,.957);
  band.edge('Supper place',-1.226,-.538,31,1.136);
  band.edge('Jug',-1.132,.083,-59,1.043);
  band.edge('Worn sill',-1.128,-5.431,13,.939);
  band.wall([[10.665,8.438],[17.398,7.521],[19.631,1.493]],1,true);
  band.wall([[-7.416,-11.737],[-3.296,-12.294],[4.353,-12.975],[8.778,-10.711]],1,true);
  band.grove([['Scarp yew',-12.543,-7.271,184,.844],['River birch',-15.612,4.673,-115,1.312],
    ['Cliff pine',-8.949,-13.751,-28,1.218],['Cliff pine',-12.621,-15.253,84,.951],
    ['HillOak',5.947,-14.16,-46,2.276],['WindOak',18.193,-3.251,-113,1.741],
    ['River birch',15.284,-.658,58,1.281],['River birch',13.613,9.341,-27,1.382]]);
  band.edge('Nurse log',-11.79,7.381,41,1.119);
  band.edge('Marl',-8.427,-9.116,37,[1.494,.988,1.662]);
  band.edge('Marl',-13.961,-5.019,64,[1.731,.759,1.218]);
  band.edge('Brake',-11.324,-.581,13,1.12);
  band.edge('Brake',-5.826,5.981,63,1.137);
  band.path(1.961,[[.146,8.317],[.349,4.297],[-.278,1.124],[-.881,.327]]);
  band.path(1.49,[[.937,2.564],[3.342,2.311],[5.41,.917],[6.518,.378]]);
  band.yard(7.843,1.491,5.821,3.116,-2,.722);
  band.yard(-6.145,-1.132,3.473,3.912,31,.683);
  band.edge('Sun shelf',-14.617,-10.421,7,2.471);
  band.edge('Lichen tor',-17.64,-3.34,51,1.418);
  band.edge('Moss slab',-13.25,-2.41,126,1.6);
  band.piece('Indigo rack',6.71,-7.632,140,.83);
  band.edge('Hurdle',3.6,6.219,134);
  band.grove([['WaysideOak',-17.48,-15,33,1.793],['HillOak',12.48,-9,12,2.16],
    ['WindOak',-9.1,13.7,-14,2.092],['HillOak',15.981,18.42,32,2.64]]);
  band.yard(0,1.02,9,7,11,.77);

  // Three very different stretches on the main cart road. The long
  // glimpses cross planted fields. Woods return at the high bank, opening
  // again at the apple carts and the last turn into Brackenford.
  gate.reserve(55,30,39,44,-18);
  gate.reserve(132,70,62,43,-17);
  gate.reserve(218,74,57,38,7);
  gate.reserve(367,56,62,35,3);
  gate.wall([[15.7,1.96],[27,6.12],[33.5,10.64],[42.412,15.804]],-1);
  gate.wall([[71.71,50.284],[79.83,54.836],[88.64,58.816],[106.47,68.774]],-1,true);
  gate.wall([[78.02,36],[99.64,46.94],[122.5,57.14]],1);
  gate.grain(39,1,16.9,11.86,-24,.06);
  gate.grain(70.9,12.76,14.4,8.48,-18,.26);
  gate.grain(70.86,64.9,18.75,11.33,-30,.04);
  gate.grain(107.51,30.23,24.494,12.117,-25,.08);
  gate.grain(120.54,87.493,22.764,10.051,-23,.42);
  gate.path(2.78,[[2.4,-49.9],[13.88,-37.32],[26.33,-25.5],[46.191,-14.22],[58.12,-6.84],
    [59.43,7.56],[55.2,21.14],[50.49,28.76]]);
  for(const [x,z,r] of [[37.26,9.811,15],[41.511,10.657,26],[84.873,33.45,-47],
    [91.353,39.22,8],[66.388,47.79,-19],[70.523,51.118,-14],
    [110.1,74.59,29],[116.27,77.06,72],[123.06,78.44,93]]){
    gate.piece('Hayrick',x,z,r,1.09+.37*hash(x,z),-.118);
  }
  gate.grove([['WindOak',39.236,42.73,108,2.22],
    ['HillOak',92.54,61.927,-23,2.033],['WaysideOak',135.477,48.084,69,2.344],
    ['WindOak',172.4,111.985,163,2.041],['HillOak',244.834,103.779,-103,2.331],
    ['WindOak',306.33,36.95,133,2.36],['WindOak',413.419,90.64,-11,2.178]]);
  gate.edge('Sun shelf',183.14,63.26,73,2.311);
  gate.edge('Split slate',186.04,63.41,-54,1.11);
  gate.edge('Moss slab',202.39,68.42,167,1.392);
  gate.edge('Moss slab',212.9,69.614,63,1.655);
  gate.edge('Nurse log',205.13,102.92,134,1.378);
  gate.wall([[300.51,41.73],[313.63,52.01],[323.95,54.524]],1);
  gate.wall([[361.7,49.12],[396.471,51.254],[413.217,54.496]],-1,true);
  for(let i=0;i<5;i++){
    for(let j=0;j<2;j++){
      if(j===1&&i<4||i===1)continue;
      gate.piece('Apple tree',324.68+i*8.46+hash(i,j)*.53,39.18+j*7.61+hash(j,i)*.8,
          200*hash(i+1,2*j),1.171+.18*hash(j,i),-.14);
    }
  }
  gate.piece('Apple loft',99.76,37.25,36,1.044,-.29);
  gate.piece('Hay cart',102.372,43.847,55,.968);
  gate.piece('Flour sack',101.372,41.01,48,1);
  gate.piece('Supply barrel',106.134,39,48,1);
  gate.piece('Cider press',329.641,52.13,-13,1.037);
  gate.piece('Supply barrel',332.82,53.339,48,1.07);
  gate.edge('Windfalls',328.962,54.44,67,1.12);
  gate.yard(103.76,42.59,6,6,0,.94);
  gate.path(2.65,[[102.92,41.61],[104.02,43.5],[111.36,48.75],[121.7,53.868],[131.42,61.83],[137.48,70.7]]);
  gate.wall([[152.88,90.13],[182.12,97.72],[195.21,101.91]],-1,true);
  gate.border('Daisies',76.53,52.844,9,-27,1.27);
  gate.border('Fern',194.913,69.21,4,-42,1.54);
  gate.border('Meadow',186.78,67.59,8,-17,1.277);
  gate.piece('Hayrick',399.23,47.89,76,1.35);
  gate.grain(395.44,34.63,18.52,10.268,-8,.312);

  // At Southgate the grain fields stop. The watch sits against the drop
  // with an unobstructed view of the road coming in from the orchard.
  const tower=land.brook.tower;
  const watch=grouping({x:tower.x,z:tower.z});
  watch.reserve(2,1,25,14);
  grouping(tower).piece('Southgate watch',0,0).y=tower.y;
  watch.piece('Lantern',2.642,-4.313,-133,1.098);
  watch.path(2.414,[[-12.28,-11.35],[-9.874,-9.285],[-8.567,-6.899],
    [-6.136,-5.22],[-4.53,-5.11],[-3.059,-4.666]]);
  watch.yard(-3.713,-4.386,5.46,3.535,25,.817);
  watch.piece('Supply barrel',-6.092,-2.39,88,.987);
  watch.piece('Supply barrel',-5.176,-2.086,54,1.06);
  watch.edge('Rope coil',-5.813,-3.39,-31,.819);
  watch.piece('Bench',-2.329,-6.638,-46,1.292);
  watch.wall([[3.47,-5.031],[7.344,-5.72],[11.637,-6.262],[15.562,-6.192]],-1);
  watch.wall([[-9.493,-2.13],[-12.97,-4.194],[-17.438,-4.458],[-25.726,-5.479]],0,true);
  watch.edge('Sun shelf',-6.744,.859,16,1.482);
  watch.edge('Split slate',-9.445,.282,38,1.068);
  watch.edge('Scree',-7.612,-1.689,-23,1.123);
  watch.piece('Moss slab',3.921,3.572,-17,[1.923,1.473,1.863],-.08);
  watch.piece('Moss',1.012,4.782,58,[1.839,2.331,2.149],.109);
  watch.piece('Mossy boulder',-2.962,5.891,-26,[1.693,1.681,1.831],.12);
  bank(watch,4.143,2.321,23,5.932,2.311,1.194,'Thistle');
  watch.grove([['Cypress',-9.663,5.442,23,1.12,1.573],
    ['Cypress',-12.217,4.64,-66,.926,1.193],['WindOak',16.798,6.651,171,1.657,1.137],
    ['WaysideOak',-31.623,6.191,121,1.614],['River birch',-35.443,9.78,15,1.049]]);
  bank(watch,-8.368,-1.654,34,4.681,2.273,1.427,'Foxglove');
  bank(watch,7.991,-6.633,-8,7.553,1.688,1.47,'Daisy');
  bank(watch,2.466,-4.447,-134,2.371,1.511,.847,'Poppy');
  bank(watch,-17.426,-5.364,-3,9.472,2.115,.982,'Poppy');
  // The press behind the wall sits in a much older row of apple trees.
  // Leave the two bays already occupied by the cart and its old orchard.
  watch.yard(-39.722,-17.663,5.832,3.761,-19,.688);
  watch.path(2.265,[[-41.216,-16.341],[-38.411,-15.149],[-35.877,-12.26],[-31.643,-9.264]]);
  watch.piece('Lost basket',-22.614,-22.981,-64,.917);
  watch.edge('Windfalls',-21.766,-22.98,53,.86);
  watch.piece('Garden gate',-13.713,-19.179,-1,1.022);
  bank(watch,-19.951,-18.561,-9,4.613,1.735,1.041,'Daisy');

  const town=grouping('greenhollow');
  town.reserve(-33,-9.6,38,33,-29);
  town.reserve(-91,-51,38,37,-17);
  town.reserve(0,0,23,22);
  town.grove([['WindOak',-24.17,-1,167,2.09,1.09],['WaysideOak',-26.75,-23.21,-47,1.896,1.144],
    ['HillOak',-46.12,-14.231,88,1.734],
    ['HillOak',-14.35,20.04,-116,1.672],
    ['HillOak',-.661,-22.87,-74,1.81]]);
  town.wall([[-49.107,-18.308],[-37.81,-12.289],[-30.21,-7.993]],-1);
  town.wall([[-26.511,-5.634],[-24.202,-3.624],[-20.09,-2.36]],0,true);
  town.wall([[-33.83,-22.166],[-24.21,-17.811],[-16.739,-16.338]],1,true);
  town.grain(-57.95,-7.771,15.78,11.71,-23,.118);
  town.grain(-94.767,-13.02,14.34,11.682,-22,.49);
  town.piece('CiderCart',-34.36,-12.016,-27,1.101);
  const wash=town.piece('Wash line',-17.61,4.282,78,.942);
  town.border('Meadow',-21.061,-5.13,6,-14,1.34);
  town.border('Rose campion',-27.59,-15.99,4,-10,1.29);
  town.piece('Pail',-15.585,5.48,24,.818);
  town.piece('Lantern',-16.116,-5.622,-147,.87);
  town.piece('Hedgerow',-13.66,.768,9,1.03);
  town.edge('Windfalls',14.62,10.81,37,.96);
  town.edge('Meadow',-8.67,1.78,-72,1.231);
  town.piece('Bench',-16.05,-.86,102,.98);
  town.path(3.83,[[-10.26,-3.69],[-7.36,-3.58],[-6.23,-3.38],[-3.45,-2.61],[-1.88,-1.41],
    [-2.612,1.489],[-2.271,3.376],[-.901,5.191],[1.123,8.07],[1.05,9.19]]);
  town.yard(-.6,.6,6.99,7.61,0,.87);
  town.yard(-8,-8,4.536,4.84,0,.84);
  // Keep the original interiors, bell and quest positions. Reserve the
  // bare thresholds and let the orchard and workshop spill into their yards.
  town.yard(8.548,-8.275,4.095,5.823,34,.844);
  town.yard(-8.12,5.16,4.358,3.29,-53,.91);
  town.yard(6.72,5.218,4.1,2.7,-23,.918);

  // Lay each doorstep from the actual door frame rather than the centre
  // of a map icon. The smaller editor layout and the expanded river town
  // share these sockets. In the editor a dragged building keeps its stones.
  const square=sites.get('greenhollow').items;
  const centreWell=square.find(p=>p.mesh==='Well');
  const bell=square.find(p=>p.mesh==='Watch bell');
  west.attach(centreWell,'Well stones',0,0,5);
  west.attach(bell,'Well stones',0,0,156,.855,-.004);
  west.attach(centreWell,'Pail',1.387,-.465,28,.887,.046);
  west.attach(centreWell,'Jug',1.233,-.964,-62,.719,.042);
  const doors=[];
  for(const p of square){
    if(p.mesh!=='Translator'&&p.mesh!=='Open house')continue;
    const blue=p.mesh==='Translator';
    const sill=west.attach(p,'Worn sill',0,3.15,blue?-4:1,blue?1.123:.944);
    doors.push(sill);
    if(blue)west.attach(p,'Jug',-1.266,2.981,-36,.893);
  }
  const seat=square.find(p=>p.mesh==='Bench');
  west.attach(seat,'Basket',-.98,-.234,64,.941);
  west.attach(seat,'Jug',-.731,.306,26,.69);
  for(const p of square){
    if(p.mesh!=='Road stone'&&p.mesh!=='Paving')continue;
    if(Math.hypot(p.x-centreWell.x,p.z-centreWell.z)<2.79||
      Math.hypot(p.x-bell.x,p.z-bell.z)<2.512||
      doors.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<2.14))p.covered=true;
  }

  // Along the wall the turf grows long. A few pale flower heads on top
  // provide scale. A single colour mass on each side keeps the exits clear.
  function bank(plot,x,z,degrees,length,depth,size,flower){
    const count=Math.ceil(length*depth*.794),seed=Math.round(x*37-z*11);
    for(let i=0;i<count;i++){
      const u=hash(i+1,seed),v=hash(seed,i+313),h=hash(seed+73,i);
      const r=length*(u-.5),s=depth*((v-.5)*Math.sin(u*Math.PI)+.14*Math.sin(r*.78));
      const a=degrees*rad,k=size*(.55+.67*h)*(.51+.49*Math.sin(u*Math.PI));
      const mesh=i%2===0&&flower?flower:i%7===3?'WoodSorrel':'Meadow';
      const scale=mesh===flower?(flower==='Foxglove'?1.119:1.524):mesh==='Meadow'?.625:.78;
      const p=plot.piece(verges[mesh]||mesh,x+r*Math.cos(a)-s*Math.sin(a),z+s*Math.cos(a)+r*Math.sin(a),
          360*hash(i+18,seed),[k*scale,k*scale*(.93+.275*u),k*scale],-.027);
      p.border=true;p.station=false;
    }
  }
  // Bent wood, a small wash of white and a low apron of trampled grass
  // where players pass from one side of the cart to the other.
  bank(gate,-7.42,3.141,-13,5.13,1.63,1.05,'Daisy');
  bank(gate,-6.14,8.48,12,7.56,1.81,1.07,'Poppy');
  bank(gate,8.852,1.47,-76,6.45,2.52,1.27,'Foxglove');
  bank(gate,5.99,2.05,15,2.45,.94,.948,'Daisy');
  bank(gate,.73,8.58,67,2.72,1.239,.786,'Daisy');
  bank(gate,6.85,10.48,20,5.27,1.26,.954,'Poppy');
  bank(gate,5.69,-11.01,-32,7.94,1.39,1.45,'Daisy');
  bank(gate,-5.51,-5.617,-17,7.3,1.86,1.39,'Thistle');
  bank(gate,-4.75,19.1,29,6.3,2.23,1.23,'Daisy');
  gate.piece('Thistle',-7.92,-.081,17,1.37);
  gate.piece('Thistle',9.32,2.98,7,1.36);
  gate.piece('Basket',-4.178,1.283,86,.88);
  gate.piece('Jug',-3.68,1.449,59,.823);
  gate.piece('Boulder',6.192,1.61,35,.714,.059);
  gate.piece('Boulder',7.111,.803,42,.53,.01);
  gate.edge('Scree',6.249,1.961,61,.64);
  gate.piece('Hedgerow',10.18,-4.823,-89,[1.34,1.84,1.15],-.045);
  gate.piece('Hedgerow',-9.948,-3.76,-75,[.87,1.65,1.24],-.045);
  gate.piece('Moss',-10.209,3.812,-13,[1.341,.823,1.341],.211);
  gate.edge('Moss slab',-9.34,-15.58,76,1.87);
  gate.edge('Boulder',-10.035,-9.438,42,1.63).y+=.27;
  bank(gate,11.92,13.69,-26,3.985,1.771,1.185,'Daisy');
  gate.piece('Thistle',12.867,13.542,-57,.772);
  gate.piece('Hedgerow',14.567,15.863,66,[.91,1.12,.781],-.142);
  // On the uphill side, a track to sacks under the mill balcony leads
  // past the end of the rail to a tucked-away supply coffer.
  gate.path(1.81,[[-1.11,-71.14],[.75,-72.85],[1.84,-75.3],[2.12,-77.84]]);
  gate.edge('Flour sack',.41,-73.925,12,.91);
  gate.piece('Jug',-6.984,-72.41,112,.822);
  bank(gate,-7.051,-75.37,-55,4.31,1.64,.974,'Daisy');
  bank(gate,2.973,-72.76,-65,5.984,1.456,.98,'Poppy');
  gate.edge('Scree',-5.139,-72.21,44,.882);
  // The cut left bank, and a stand of narrow cypresses beyond the sails.
  gate.grove([['River birch',-9.32,-23.96,161,.794],
    ['Cypress',-17.26,-76.29,67,1.332,1.172],
    ['Cypress',-15.671,-74.45,-26,1.07,1.163],['Cypress',-12.169,-81.83,33,1.14],
    ['Cypress',9.5,-77.84,28,1.11,1.17],['Cypress',11.24,-75.937,0,.756,1.22],
    ['HillOak',1.42,-96.21,-74,1.417],['WaysideOak',17.68,-105.55,-4,1.27],
    ['WaysideOak',-17.63,27.34,-41,1.697],['Cypress',-5.67,43.04,0,1.16,1.43]]);
  gate.edge('Sun shelf',-18.445,-24.94,38,2.03);
  gate.edge('Boulder',-14.28,-21.155,12,2.434).y+=.32;
  gate.edge('Moss',-14.908,-22.61,41,1.71).y+=.681;
  gate.wall([[-7.58,-36.42],[-12.47,-39.36],[-18.72,-40.87],[-23.62,-41.8]]);
  gate.grain(-33.8,-59.4,6.44,11.49,-15,.4);
  gate.grain(-33.29,-18.39,7.34,8.01,12,.125);
  gate.wall([[-25.12,-6.33],[-26.36,-14.53],[-24.62,-21.2],[-29,-28.61]],1,true);
  gate.wall([[-16.14,-66.38],[-10.476,-64.23]]);
  gate.path(2.15,[[-2.84,-71.24],[-6.3,-70.44],[-11.474,-67.041],[-16.352,-68.05],
    [-20.95,-64.64],[-27.55,-55.218]]);
  gate.wall([[-23,13.43],[-12.96,16.56],[-7.76,16.794],[-4.67,15.92]],-1,true);
  // A lofty stone pigeon house on the way to the post in Brackenford.
  gate.piece('Dovecote',199.91,45.55,20,1.282,-.189);
  gate.edge('Hayrick',205.287,45.232,17,1.27);
  gate.edge('Hayrick',206.741,44.438,-28,1.147);
  gate.grove([['Cypress',193.13,43.723,34,1.39,1.43],['Cypress',191.112,47.515,-89,.941,1.49],
    ['River birch',210.492,39.041,32,1.03],['WindOak',219.53,54.64,-161,1.83]]);
  gate.wall([[209.74,46.116],[209.4,55.25],[215.816,61.249],[227.612,64.12]],1);
  gate.path(2.28,[[201.79,49.76],[203.78,54.527],[201.24,60.87],[198.37,63.727],
    [196.14,69.815],[193.927,80.16]]);
  gate.yard(202.144,50.747,6.51,4.84,23,.9);
  bank(gate,199.63,52.56,19,7.46,2.36,1.18,'Daisy');
  bank(scout,13.03,-15.97,16,5.74,1.76,1.139,'Foxglove');
  bank(scout,18.19,-10.973,14,4.14,1.74,1.07,'Thistle');
  bank(scout,-4.5,2.093,37,4.91,2.08,1.17,'Thistle');
  bank(orchard,6.148,-9.764,-71,6.758,2.18,1.177,'Poppy');
  bank(orchard,3.826,7.898,38,4.711,1.61,1.36,'Poppy');
  bank(orchard,-1.86,-9.243,14,3.243,1.619,1.17,'Daisy');
  bank(town,-27.14,-8.838,21,11.39,1.952,1.329,'Poppy');
  bank(town,-22.89,-15.667,24,7.31,1.821,1.16,'Daisy');
  bank(town,-9.58,-1.441,19,5.92,1.42,.97,'Daisy');
  bank(town,5.947,-6.541,71,4.69,1.781,.88,'Daisy');
  bank(town,-15.93,8.44,-24,5.82,1.82,.964,'Thistle');
  bank(town,10.514,10.325,-7,7.49,1.85,1.31,'Poppy');
  bank(town,6.775,1.463,-26,3.411,1.726,.833,'Thistle');

  dress({land,west,country,kit,grouping,piece,follow,bank,along,hash});

  // Story dressing only follows completed actions in the family save.
  // Never start a timer or create a second source of quest truth. The
  // editor shows the untouched camp and the wash line in the village.
  const table=sites.get('wagon').items.find(p=>p.mesh==='Trestle table');
  const tent=sites.get('wagon').items.find(p=>p.mesh==='Torn shelter');
  const flag=sites.get('scouts').items.find(p=>p.mesh==='Stolen colours');
  const patch=west.attach(tent,'Hide repair',0,0,0,tent.size[0]);
  const meal=west.attach(table,'Supper place',-.728,.04,7,.89,.912);
  const newFlag=gate.piece('Stolen colours',-3.51,-.89,41,1.141,-.056);
  const pouch=gate.piece('Blue satchel',-2.904,1.413,-18,.991,.439);
  const bowl=gate.piece('Supper place',4.071,1.724,29,1.122,.016);
  const colours=town.piece('Trail colour',-15.58,-5.074,-73,1.164);
  const milestones=[
    ['pennant',flag,false],['orders',newFlag,true],['supper',patch,true],
    ['supper',meal,true],['supper',bowl,true],['delivered',pouch,true],
    ['family',wash,true],['family',kit.linen,true],['family',colours,true],['thorn',kit.strand,false]
  ];
  if(kit.shop){
    const {rag,spill,pages,cups,honey}=kit.shop;
    for(const p of [rag,spill,...pages])milestones.push(['family',p,false]);
    for(const p of [cups,honey])milestones.push(['family',p,true]);
  }
  kit.reflect=function(done){
    let changed=false;
    for(const [key,p,after] of milestones){
      const hide=!!done[key]!==after;
      if(!!p.covered!==hide){p.covered=hide;changed=true;}
    }
    return changed;
  };
  for(const [,p,after] of milestones)if(after&&p!==wash)p.covered=true;
  // Keep numerical placement indices valid for saved edits. Set aside
  // only original dressing at each threshold. The buildings, attached
  // furniture, quest footprints, and individual resource sets stay put.
  const feature=new Set(['wagon','greenhollow','scouts','boars','raiders']);
  for(const [id,p] of sites){
    if(land.zone(p.x,p.z)?.id!=='greenhollow')continue;
    for(const item of p.items){
      const {x,z,mesh}=item;
      if(canopies.has(mesh)&&feature.has(id)){
        if(mesh!=='Apple tree'&&!(id==='greenhollow'&&x>=p.x+12))item.covered=true;
        continue;
      }
      const r=hash(Math.floor(x*23),Math.floor(z*9));
      if(mesh==='Mossy boulder'||mesh==='Tuft'||mesh==='Fern'||mesh==='Daisies'||mesh==='Rose campion'){
        const keep=feature.has(id)?(id==='greenhollow'?.12:.027):.32;
        // Keep the cart ruts between the yard fence and the writing bench bare.
        const wagonway=id==='greenhollow'&&x<p.x-3&&x>p.x-13&&z<p.z-2.85&&z>p.z-8;
        if(wagonway||r>keep||id==='scouts'||Math.hypot(x-p.x,z-p.z)<4.88)item.covered=true;
      }
      if(mesh==='Paving'&&id==='wagon')item.covered=true;
      if(mesh==='Road stone'&&id==='greenhollow'&&r>.32)item.covered=true;
      if(id==='raiders'&&mesh==='Split rail'&&x>p.x&&x<p.x+5)item.covered=true;
    }
  }
  // Release the middle of fields from generic clutter and leave woodland
  // in broad islands along the slope and the north edge of the survey.
  const isHere=(x,z)=>x< -4570&&z< -2510&&z> -3990&&land.zone(x,z)?.id==='greenhollow';
  const keep=[];
  for(const p of country.plants){
    const {x,z,mesh}=p;
    const here=isHere(x,z);
    if(!p.station&&kit.insideVale(x,z,canopies.has(mesh)?2.63:.21))continue;
    if(!here&&!p.station&&!p.shrub&&z< -1770&&z> -2440&&x> -5562&&x< -5116&&canopies.has(mesh)){
      // The south slope rises out of the orchards. Let the drier shoulders
      // grow firs and leave sheltered pockets of the original hardwoods.
      const grade=Math.hypot((x+5339)/223,(z+2114)/317);
      const h=hash(x|0,z|0),sun=Math.sin(x*.074+z*.037)+Math.sin(z*.091);
      if(grade<1&&h<(1.04-.173*sun)*Math.min(.94,2.4-2.37*grade)&&
        country.verge(x,z)>4.4&&land.zone(x,z)?.id==='greenhollow'){
        const family=hash(Math.floor(x/28),Math.floor(z/21))+.258*(h-.52);
        p.mesh=family<.127?'Bent pine':family<.403?'Cedar':family<.664?'Terrace cedar':'Cliff pine';
        const k=(p.mesh==='Terrace cedar'?.82:p.mesh==='Cedar'?1.245:1.021)*(.976+hash(x,z)*.537+.185*(1-grade));
        p.size=[k,k*(1.021+.153*h),k];p.y=ground(x,z)-.098*k;
      }
    }
    // Keep the slopes below the high pastures legible. The work sites
    // already supply their own shade, outcrops and forage.
    if(!p.station&&(here||land.zone(x,z)?.id==='greenhollow')){
      const chance=hash(Math.floor(x*7),Math.floor(z*11));
      if(p.shrub&&chance<.959)continue;
      if(canopies.has(mesh)&&!p.shrub&&chance<(here?.817:.594))continue;
      if((mesh==='Mossy boulder'||mesh==='Moss slab'||mesh==='Sun shelf')&&chance<.793)continue;
    }
    // The shepherds mow the strip between the haul road and the watch.
    // Keep the existing hill oak as the only skyline break on this slope.
    if(!p.station&&canopies.has(mesh)&&x>land.brook.x+4&&x<land.brook.x+25&&
       z>land.brook.z+26&&z<land.brook.z+62)continue;
    if(!here||p.station){keep.push(p);continue;}
    if(z< -3706&&z> -3810&&x> -5510+.27*(z+3706)&&x< -5493-.145*(z+3706))continue;
    if(kit.claimed(x,z,canopies.has(mesh)?2.87:.32))continue;
    if(p.shrub)continue;
    if(canopies.has(mesh)&&!p.shrub){
      // Long arms on the sheltered slopes, shorter crowns on the high ridge.
      const k=hash(Math.round(5*x),Math.round(5*z));
      if(mesh==='Oak'||mesh==='Apple tree'||mesh==='Woodland oak'||mesh==='Pasture oak'){
        const field=mesh==='Apple tree',s=Math.min(1.47,p.size[0]);
        const species=k<.247?'WindOak':k<.696?'WaysideOak':'HillOak';
        if(k<.86||field){
          p.mesh=species;
          const h=field?.991+s*.2:1.04+s*.572;
          p.size=[h,h*(field?1.06:1.18),h];p.y=ground(x,z)-.069*h;
        }
      }
    }
    keep.push(p);
  }
  // The cut ends of a crop bend around natural obstructions. Establish
  // cover once per plot. The far version is just a few bent triangles.
  const fixtures=sets.slice();
  for(const q of plots){
    const {x,z,w,d,yaw,cut}=q;
    for(let i=0;i<Math.floor(w*1.03);i++)for(let j=0;j<Math.floor(d*1.32);j++){
      const n=hash(i+Math.floor(x),j+Math.floor(z));
      const u=1.9*i-w+1.451+(n-.5)*.853;
      const v=1.51*j-d+.837+hash(i+36,j)*.551+.71*Math.sin(.63*i);
      const [a,b]=along(x,z,yaw*rad,u,v);
      if(v>d*(1-2*cut)+.71*Math.sin(u*.461)||country.verge(a,b)<2.13)continue;
      if(fixtures.some(p=>Math.abs(p.x-a)<5&&Math.abs(p.z-b)<5&&(
        canopies.has(p.mesh)?Math.hypot(p.x-a,p.z-b)<2.4:
        p.mesh==='Grist mill'||p.mesh==='Apple loft'||Math.hypot(p.x-a,p.z-b)<1.695)))continue;
      const m=piece('Spelt',a,b,yaw-18+n*36,[1.19,.74+n*.38,1.34]);
      m.station=false;m.grain=true;
      follow(m);
    }
  }
  // Inside the two pads the route bends to pass between the bell and
  // the translator's porch. Meet the same centre line at the pad edge.
  const townPoint=(u,v)=>[sites.get('greenhollow').x+u,sites.get('greenhollow').z+v];
  function tread({points,name}){
    if(name==='Wagon track')return [[-5496.66,-3612.6],[-5493.26,-3612.708],[-5488.52,-3613.396],
      ...points.slice(2,-3),townPoint(-16.741,-8.512),townPoint(-13.2,-4.32),townPoint(-10.26,-3.69)];
    if(name==='Cliff road')return [townPoint(-1.88,-1.41),townPoint(-2.87,-6.18),
      townPoint(-1.33,-12.27),townPoint(-2.12,-17.84),townPoint(-6.43,-22.43),
      townPoint(-13.91,-26.29),...points.slice(5)];
    if(name==='West road')return [townPoint(1.05,9.19),townPoint(.751,14.517),...points.slice(2)];
    return points;
  }
  // Feed the near brush with the same centre lines as the distant ribbons.
  kit.lanes=country.roads.map(r=>({
    name:r.name,points:tread(r),width:r.width||2*country.width(r)
  })).concat(drives);

  // Remnants of earlier paving, on the outside of bends and where the
  // road goes soft. Distances are measured along each individual lane.
  // Leave stretches of unbroken clay between patches of hard standing.
  function shoulder(name,works,blooms){
    const road=kit.lanes.find(r=>r.name===name);
    const line=road.points;
    function reach(mark,offset){
      for(let i=1;i<line.length;i++){
        const [x,z]=line[i-1],[u,v]=line[i];
        const d=Math.hypot(u-x,v-z);
        if(d<.003)continue;
        if(mark>d){mark-=d;continue;}
        const a=Math.atan2(z-v,u-x);
        return [...along(x,z,a,mark,offset),a*deg];
      }
    }
    for(const [mark,side,count] of works){
      const spread=count>5?1.31:.864;
      const apron=road.width*.389;
      for(let i=0;i<count;i++){
        const h=hash(i+412,mark),k=hash(81-mark,i);
        const s=(.179+.316*k)*(road.width<2.6?.754:1)*(i===0?1.45:1);
        const r=i===0?0:Math.sqrt(i/count),angle=i*2.39+mark*3.11;
        const step=mark+Math.cos(angle)*r*spread;
        const near=side*(apron+Math.sin(angle)*r*.687+.13*h);
        const [x,z,a]=reach(step,near);
        const item=follow(piece(h>.818?'Paving':'Wheelstone',x,z,a-32+123*k,
          [s,.46+.33*k,s*(.727+.389*h)],-.006+.007*k));
        item.station=false;
        if(i===1||h>.888){
          const [u,v]=reach(step+.174,near-side*.293);
          const chips=follow(piece('Rock chips',u,v,a+62*h,.277+k*.236,-.007));
          chips.station=false;
        }

      }
    }
    for(const [mark,offset,colour,n,stretch] of blooms){
      // Follow the present verge, including the wider wagon bends. The
      // offset supplies the side and a little variation along the edge.
      const outer=Math.sign(offset)*(.54*road.width+.41+Math.abs(offset)*.169);
      const [x,z,a]=reach(mark+stretch*.53,outer);
      const verge=grouping({x,z});
      bank(verge,0,0,-a,stretch,.81+n*.042,.931,colour);
      if(stretch>4.21){
        bank(verge,...along(0,0,a*rad,-stretch*.46,-.109*offset),12-a,stretch*.49,1.57,.82,colour);
        bank(verge,...along(0,0,a*rad,stretch*.68,.318*offset),-a,stretch*.32,1.24,.96,null);
      }
    }
  }
  shoulder('Wagon track',[[9,1,5],[14,-1,3],[28,-1,6],[62,1,3],[95,-1,3],[100,1,6],
    [109,-1,9],[130,-1,4],[178,1,6],[224,-1,4],[239,1,6],[248,1,2],[301,-1,8],
    [373,1,7],[385,-1,5],[437,-1,3],[490,1,3],[568,-1,6],[579,1,4],[586,-1,4]],
    [[7,2.38,'Poppy',9,2.91],[34,-3.18,'Daisy',17,7.23],[59,3.126,'Poppy',26,8.52],
     [89,-2.61,'Poppy',15,4.7],[104,-2.84,'Poppy',27,7.91],[114,-3.51,'Foxglove',7,2.1],
     [124,2.66,'Daisy',23,6.45],[186,2.78,'Thistle',11,4.7],[259,-3.6,'Foxglove',11,5.08],
     [308,3.3,'Daisy',17,4.74],[389,-2.95,'Poppy',26,7.35],[483,3.52,'Daisy',21,5.62],
     [533,-3.17,'Thistle',12,3.1],[566,2.814,'Poppy',18,4.389]]);
  shoulder('Scout trail',[[12,1,4],[24,-1,4],[123,1,5],[158,-1,9],[165,1,3],
    [201,-1,6],[228,-1,2],[239,1,6],[296,-1,3],[303,1,6],[327,1,4],[393,-1,7],[416,1,3]],
    [[28,2.24,'Poppy',13,3.4],[36,2.75,'Daisy',15,4.6],[136,-2.2,'Foxglove',7,2.94],
     [161,1.95,'Poppy',11,3.28],[209,-2.129,'Daisy',14,3.12],[267,1.834,'Daisy',16,4.117],
     [344,-1.77,'WoodSorrel',19,3.461],[385,1.759,'Thistle',9,2.84]]);

  shoulder('Boar run',[[13,1,6],[32,-1,7],[37,1,3],[87,-1,6],[94,-1,3],[131,1,7],
    [199,1,4],[207,-1,3],[242,1,7],[245,1,2],[259,-1,4],[339,1,5],[401,-1,2],[414,1,5]],
    [[55,-1.47,'Daisy',14,3.8],[107,1.77,'WoodSorrel',24,5.9],[153,-1.59,'Poppy',11,4.2],
     [158,-1.927,'Poppy',9,2.52],[224,1.791,'Thistle',7,3.81],[326,1.531,'Daisy',19,6.42]]);
  shoulder('Camp path',[[21,1,4],[61,-1,6],[73,-1,2],[140,-1,7],[151,1,3],[154,1,6],
    [181,-1,4],[196,1,5],[222,1,4],[273,-1,7],[328,-1,4],[373,1,2]],
    [[32,1.674,'Daisy',19,6.836],[85,-1.692,'WoodSorrel',21,4.782],[147,1.892,'Thistle',14,2.611],
     [201,-1.899,'Foxglove',9,3.87],[225,-1.863,'Foxglove',21,4.672],[276,1.729,'Poppy',23,6.918]]);
  shoulder('Orchard path',[[37,-1,4],[76,1,8],[127,1,5],[134,1,4],[169,-1,5],[202,-1,7],
    [261,-1,7],[267,1,2],[342,-1,3],[356,1,6],[398,1,4],[439,-1,8],[449,-1,7],
    [457,1,3],[501,-1,6],[527,1,3],[541,-1,5],[619,1,5],[663,-1,6],[679,1,7]],
    [[71,-1.472,'Poppy',9,3.147],[112,1.967,'Daisy',13,4.92],[159,-2.14,'Daisy',16,5.183],
     [291,-2.137,'Thistle',9,3.813],[375,-1.651,'Foxglove',16,6.811],
     [435,1.517,'Heartsease',8,3.773],[451,-1.43,'Heartsease',14,4.283],
     [537,1.713,'Daisy',13,3.925],[633,-1.395,'Heartsease',12,3.211]]);

  // Exclude the grass from the new wheel tracks. The roadside sampler
  // already covers the unchanged roads beyond the fork.
  const links=new Map();
  function store(x,z,w,d,p){
    for(let i=Math.floor((x-w)/24);i<=Math.floor((x+w)/24);i++)
      for(let j=Math.floor((z-d)/24);j<=Math.floor((z+d)/24);j++){
        const cell=i+j*4096;
        if(!links.has(cell))links.set(cell,[]);
        links.get(cell).push(p);
      }
  }
  const wagon=kit.lanes.find(r=>r.name==='Wagon track');
  const linksToPaint=drives.concat({width:wagon.width,points:wagon.points.slice(0,4)});
  for(const {points,width} of linksToPaint)for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],dx=a-x,dz=b-z;
    if(dx*dx+dz*dz<.0001)continue;
    store((x+a)/2,(z+b)/2,Math.abs(dx)/2+9,Math.abs(dz)/2+9,{x,z,dx,dz,d2:dx*dx+dz*dz,w:width*.56});
  }
  for(const {x,z,w,d,yaw,strength} of worn){
    if(strength<.5||!kit.insideVale(x,z,0))continue;
    const r=Math.max(w,d);
    store(x,z,r,r,{x,z,w,d,c:Math.cos(yaw*rad),s:Math.sin(yaw*rad)});
  }
  // Floorboards and threshold stones keep the meadow outside buildings.
  // Use local boxes so this travels with a cottage at any orientation.
  const swept=new Map([['Open house',[3.65,3.187]],['Translator',[3.65,3.187]],
    ['Cottage',[3.65,3.187]],['Grist mill',[3.864,3.427]],['Charcoal kiln',[2.023,2.067]],
    ['Oven shelter',[1.664,1.731]],['Sheaf oven',[1.67,1.593]],['Cider stall',[1.852,.928]],
    ['Log shelter',[2.132,1.696]],['Ash awning',[1.225,1.139]],['Bee house',[1.316,.818]]]);
  for(const p of west.placed.concat(sets)){
    const size=swept.get(p.mesh);
    if(!size)continue;
    const {x,z,yaw}=p,w=size[0]*p.size[0],d=size[1]*p.size[2],r=Math.hypot(w,d);
    store(x,z,r,r,{x,z,w,d,c:Math.cos(yaw*rad),s:Math.sin(yaw*rad),box:true});
  }
  kit.track=(x,z)=>{
    let gap=99;
    const paths=links.get(key(x,z));
    if(paths)for(const p of paths){
      const u=x-p.x,v=z-p.z;
      if(p.d){
        const a=(u*p.c-v*p.s)/p.w,b=(u*p.s+v*p.c)/p.d;
        if(p.box?Math.abs(a)<1&&Math.abs(b)<1:a*a+b*b<.64)return -1;
        continue;
      }
      const t=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)/p.d2));
      gap=Math.min(gap,Math.sqrt((u-t*p.dx)**2+(v-t*p.dz)**2)-p.w);
    }
    return gap;
  };
  // Don't let the margins creep across the mouth of a second lane.
  // Gameplay plants live in resources and never use this border flag.
  for(const p of sets)if(p.border&&(country.verge(p.x,p.z)<-.11||kit.track(p.x,p.z)<-.18))p.covered=true;
  // Three storeys on the skyline. The higher, cooler trunks stand above
  // a skirt of oaks. The gaps between copses are the grazed ground and
  // the clear views of the windmill, the watch and the village roofs.
  // Position the seed beds individually. A seed only influences the short
  // branches inside one bed, so changing a hedge doesn't move a forest.
  const beds=[
    // Width, depth and angle of the beds beyond the mill.
    [-5570,-3633,34,19,53,14],[-5598,-3690,78,29,57,38],
    [-5552,-3719,32,22,12,16],[-5593,-3766,44,21,-23,12],
    [-5432,-3763,31,18,-34,14],[-5430,-3710,32,21,26,13],
    [-5405,-3678,64,16,43,24],[-5354,-3641,38,19,-38,17],
    [-5624,-3553,51,19,45,24],[-5598,-3493,45,27,22,23],
    // The skyline breaks at the open valley, the sawpit and the
    // gateway. Farther out a few stands mark folds of the hill.
    [-5300,-3442,55,18,-34,12],[-5620,-3390,61,23,71,14],
    [-5328,-3276,42,19,-12,8],[-5558,-3097,41,18,78,9],
    [-5446,-2995,33,14,-47,13],
    [-5587,-2967,56,28,-67,29],[-5551,-2887,26,13,16,9],
    [-5561,-2788,69,26,45,29],[-5439,-2695,44,26,-32,23],
    [-5393,-2839,54,23,26,23],[-5257,-2811,59,23,21,31],
    [-5142,-2827,31,17,27,11],[-5068,-2825,32,19,-28,15],
    [-5044,-2765,44,17,24,16],[-5122,-2697,41,20,-21,16],
    // The high bank and one narrow neck between the two hayfields.
    [-5270,-3620,56,21,-6,26],[-5245,-3588,27,12,2,9],
    [-5265,-3503,29,15,7,9],[-5212,-3482,25,17,-51,12],
    [-5158,-3635,57,21,37,24],[-5101,-3603,37,18,9,16],
    [-5063,-3473,35,16,15,12],[-5014,-3447,24,15,27,7]
  ];
  const old=keep.filter(p=>isHere(p.x,p.z)&&canopies.has(p.mesh));
  const spaced=trees.concat(old);
  for(const [x,z,w,d,a,n] of beds){
    const count=Math.ceil(.39*n);
    for(let i=0;i<count;i++){
      const seed=x+z*13+i*31,angle=i*2.399+hash(seed,4)*.26;
      const r=Math.sqrt((i+.5)/count);
      const [u,v]=along(x,z,a*rad,r*w*Math.cos(angle),r*d*Math.sin(angle));
      // Leave blue sky behind the turning sails from the camp.
      if(v< -3706&&u> -5510+.27*(v+3706)&&u< -5493-.145*(v+3706))continue;
      if(!isHere(u,v)||!west.inWest(u,v)||land.bank[land.index(u,v)]<8||
        country.verge(u,v)<4.4||country.clearing(u,v,32)<29)continue;
      if(kit.track(u,v)<5||kit.insideVale(u,v,2.65)||plots.some(p=>Math.abs(p.x-u)<p.w&&Math.abs(p.z-v)<p.d))continue;
      const species=hash(seed,719),h=hash(seed,83);
      const k=(1.34+.87*h+.59*(1-r))*(r>.88?.79:1);
      const variety=v< -3670&&u< -5511&&species<.26?'WindOak':
        species<.125?'River birch':species<.21?'Pasture oak':
        species<.26?'Bent pine':species<.56?'WaysideOak':species<.78?'HillOak':'WindOak';
      const size=variety==='Pasture oak'?k*.73:variety==='River birch'?k*.675:variety==='Bent pine'?k*.776:k;
      if(spaced.some(p=>Math.abs(p.x-u)<9&&Math.abs(p.z-v)<9&&Math.hypot(p.x-u,p.z-v)<1.76*(size+p.size[0])))continue;
      const scale=1+(variety==='River birch'?.126:.326)*hash(119,seed);
      const p=piece(variety,u,v,360*hash(seed,11),[size,size*scale,size],-.169*size);
      p.copse=true;p.station=false;spaced.push(p);trees.push(p);
    }
  }
  country.plants=keep.concat(sets);
  country.pasture=kit;
  return kit;
}
if(typeof module!=='undefined')module.exports=(...args)=>greenhollow(...args,require('./valley.js'));
