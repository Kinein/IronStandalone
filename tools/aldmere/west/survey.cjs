// Sample only the three story zones. Use the same heightfield and site pads
// as world.html, including road grading, river cuts and bridge abutments.
const fs = require('node:fs');
const path = require('node:path');
const map = require('../build.cjs')();
const {anchors, trails} = require('../places.js')(map);
const land = require('../land.js')(map, anchors, trails);
const ids = ['greenhollow', 'silk', 'whisperwood'];
const zone = (x, z) => ids.indexOf(land.zone(x, z)?.id);
const round = value => Math.round(value * 1000) / 1000;
const sites = Object.entries(map.sites).map(([id, {name, at: [x,z]}]) => {
  const region = zone(x, z);
  if (region < 0) return null;
  return {id, name, x, z, y:round(land.ground(x,z)), region};
}).filter(Boolean);

const grid = [], step = land.step;
for (let z = -map.half; z < map.half; z += step) {
  for (let x = -map.half; x < map.half; x += step) {
    const region = zone(x + step/2, z + step/2);
    if (region < 0) continue;
    const k = land.index(x,z);
    const corners = [k,k+land.n,k+1,k+land.n+1];
    const bed = corners.map(i => round(land.height[i]));
    const surface = corners.some(i => land.height[i] < land.water[i])
      ? corners.map(i => round(land.water[i])) : null;
    grid.push([x, z, region, bed, surface, round(land.road[k]), round(land.bank[k])]);
  }
}
const bridges = map.bridges.filter(b => zone(b.x,b.y) !== -1);
const roads = [];
for (const road of map.roads) {
  let strip = [];
  function end() {
    if (strip.length > 1) roads.push({name:road.name,strip});
    strip = [];
  }
  for (let i=1;i<road.points.length;i++) {
    const [x,z] = road.points[i-1], [u,v] = road.points[i];
    const d = Math.hypot(u-x,v-z);
    if (d < .001) continue;
    const n = Math.ceil(d/2.5), w = road.minor ? 2.16 : 3.47;
    for (let j=0;j<n;j++) {
      const px = x+(u-x)*j/n, pz = z+(v-z)*j/n;
      // Extend the surfacing slightly under each abutment. The platform is
      // at +.16 m. A full sampling interval of overlap hides the last joint.
      const onBridge = bridges.some(b => {
        const c = Math.cos(b.angle), s = Math.sin(b.angle);
        const dx = px-b.x, dz = pz-b.y;
        return Math.abs(dx*c+dz*s) < b.length/2-3 && Math.abs(dx*s-dz*c) < 4.712;
      });
      if (zone(px,pz)<0 || onBridge) {
        end();
        continue;
      }
      const toSite = Math.min(...sites.map(site=>Math.hypot(site.x-px,site.z-pz)));
      // At the last 16 m the lane belongs to the site. Its local path network
      // follows the doors, gardens and fences in the more detailed layout.
      if (toSite < 16) {
        end();
        continue;
      }
      const narrow = Math.max(.49,Math.min(1,(toSite-9)/20));
      strip.push([-1,0,1].map(side => {
        const a = px+(v-z)*side*w*narrow/d, b = pz-(u-x)*side*w*narrow/d;
        return [round(a),round(land.ground(a,b)+.009+.098*Math.max(0,(narrow-.39)/.61)),round(b)];
      }));
    }
  }
  end();
}
const output = path.join(__dirname,'../../../local-specs/west-route/survey.json');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output, JSON.stringify({sites,grid,step,bridges,roads}));
console.log(sites.length,'sites,',grid.length,'cells,',bridges.length,'crossing,',roads.length,'road strips');
