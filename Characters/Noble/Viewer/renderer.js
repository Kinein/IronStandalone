'use strict';

// Load only the two selected models. Classic scripts and data URLs work over file://.
const Noble = (() => {
  const waiting = new Map(), cache = new Map();
  function source(key) {
    const embedded=document.getElementById('data-'+key);
    if(embedded) return Promise.resolve(JSON.parse(embedded.textContent));
    if (!cache.has(key)) {
      const job = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const finish = value => {
          waiting.delete(key);
          script.remove();
          if (value) resolve(value);
          else reject(Error('Cannot open assets/' + key + '.js'));
        };
        waiting.set(key, finish);
        script.onerror = () => finish();
        script.src = 'assets/' + key + '.js';
        document.head.append(script);
      });
      cache.set(key, job);
      job.catch(() => cache.delete(key));
      for (const id of cache.keys()) {
        if (cache.size <= 12) break;
        if (!waiting.has(id)) cache.delete(id);
      }
    }
    return cache.get(key);
  }

  async function picture(key) {
    const img = new Image();
    img.src = await source(key);
    await img.decode();
    return img;
  }

  async function model(key) {
    const {count, triangles, texture, skin, data, planes, facePaint, details=[]} = await source(key);
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const [buffer,...images] = await Promise.all([
      new Response(stream).arrayBuffer(), picture(texture), skin ? picture(skin) : null, ...details.map(key => key ? picture(key) : null)
    ]);
    const hasPlanes = planes !== undefined;
    if (buffer.byteLength !== count*(hasPlanes ? 38 : 29) + triangles*12) throw Error('Incomplete model ' + key);
    let offset = 0;
    function lanes(Type, n, width) {
      const out = new Type(n*width);
      const raw = new Type(buffer.slice(offset, offset + out.byteLength));
      offset += out.byteLength;
      for (let k=0; k<width; k++)
        for (let i=0; i<n; i++) out[i*width+k] = raw[k*n+i];
      return out;
    }
    const position = [lanes(Int16Array,count,3), lanes(Int16Array,count,3)];
    const uv = lanes(Uint16Array,count,2);
    const normal = [lanes(Int8Array,count,3), lanes(Int8Array,count,3)];
    const color = lanes(Uint8Array,count,5);
    const ao = [lanes(Uint8Array,count,1),lanes(Uint8Array,count,1)];
    // Keep the optional unsigned shorts aligned even for an odd vertex count.
    const planeOffset = hasPlanes ? 19*count + count%2 : 0;
    const coords = hasPlanes && lanes(Uint16Array,count,3);
    const weights = hasPlanes && lanes(Uint8Array,count,3);
    const poses = position.map((xyz,p) => {
      const indices = lanes(Uint16Array,triangles*3,1);
      let index = 0;
      for (let i=0; i<indices.length; i++) {
        index = (index + indices[i]) & 65535;
        if (index >= count) throw Error('Invalid triangle in ' + key);
        indices[i] = index;
      }
      const vertex = new Uint8Array(hasPlanes ? planeOffset + count*9 : count*19);
      new Int16Array(vertex.buffer,0,3*count).set(xyz);
      new Uint16Array(vertex.buffer,6*count,2*count).set(uv);
      new Int8Array(vertex.buffer,10*count).set(normal[p]);
      vertex.set(color,13*count);
      vertex.set(ao[p],18*count);
      if (hasPlanes) {
        new Uint16Array(vertex.buffer,planeOffset,3*count).set(coords);
        vertex.set(weights,planeOffset + count*6);
      }
      return {indices, vertex};
    });
    return {poses, images, count, triangles, planeOffset, planes, facePaint};
  }

  const vs = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec2 coords;
    layout(location=2) in vec3 normal;
    layout(location=3) in vec3 color;
    layout(location=4) in float kind;
    layout(location=5) in float coverage;
    layout(location=6) in float occlusion;
    layout(location=7) in vec3 planeCoords;
    layout(location=8) in vec3 planeWeights;
    uniform mat3 orbit;
    uniform vec2 projection, pan;
    // Optional eye-space pivot and inverse viewing distance. Zero keeps orthographic projection.
    uniform vec4 perspective;
    out vec3 vNormal, vPosition, vColor;
    out vec3 planeUV, planeMix;
    out vec2 tex;
    out float weight, ao;
    flat out int mat;
    void main() {
      vPosition = orbit * (position / 29000.);
      float depth = vPosition.z - perspective.z;
      float w = 1. - depth * perspective.w;
      vec2 xy = vPosition.xy - perspective.xy + (perspective.xy + pan) * w;
      gl_Position = vec4(xy * projection, -depth*.45, w);
      vNormal = orbit * normal;
      vColor = color;
      mat = int(kind + .5);
      weight = coverage;
      tex = vec2(coords.x, 1.-coords.y);
      planeUV = vec3(planeCoords.x, 1.-planeCoords.y, planeCoords.z);
      planeMix = planeWeights;
      ao = occlusion;
    }`;

  const fs = `#version 300 es
    precision highp float;
    in vec3 vNormal, vPosition, vColor;
    in vec3 planeUV, planeMix;
    in vec2 tex;
    in float weight, ao;
    flat in int mat;
    uniform sampler2D silk, skin, wheat, iris, freckles;
    uniform vec4 facePaint; // pigment map origin in drawing pixels, pigment gain, iris gamma
    uniform float planeStrength;
    uniform bool clay;
    out vec4 pixel;
    vec3 linearColor(vec3 c) { return pow(max(c,vec3(0)), vec3(2.2)); }
    void main() {
      vec4 pattern = texture(silk,tex);
      vec3 base = linearColor(vColor);
      float cloth = 0.;
      bool paintedSkin = mat==9 || mat==14 || mat==15 || mat==16;
      if (paintedSkin) {
        vec2 face = (tex * vec2(2061.,763.) - facePaint.xy) / vec2(128.,160.);
        base = mix(base,linearColor(texture(skin,tex).rgb),weight);
        base *= linearColor(texture(freckles,face).rgb) * facePaint.z;
        if (mat==16) {
          // Human skin details use the texture slot otherwise used for embroidery.
          vec4 accent = texture(wheat,planeUV.xy);
          base = mix(base,linearColor(accent.rgb),accent.a);
        } else if (mat==14) {
          vec4 layer = texture(silk,planeUV.xy);
          cloth = layer.a;
          base = mix(base,linearColor(layer.rgb),cloth);
        }
      } else if (mat==10 || mat==11) {
        vec2 weave = (tex-.5)*16.;
        base = linearColor(mat==10 ? texture(silk,weave).rgb : texture(wheat,weave).rgb);
        cloth = 1.;
      } else if (mat==12) {
        base = pow(linearColor(texture(iris,tex).rgb),vec3(facePaint.w));
      } else if (mat==13) {
        cloth = 1.;
      } else if (mat==8 && tex.x>0.) {
        base = linearColor(texture(skin,tex).rgb);
      } else if (mat==1) {
        cloth = pattern.a;
        base = mix(base,linearColor(pattern.rgb),cloth);
        if (planeStrength > 0.) {
          // Blender stores front, back and profile in R, G and B, with neutral gray at .5.
          vec3 tone = vec3(texture(skin,planeUV.xy).rg,texture(skin,planeUV.zy).b);
          base *= 1. + planeStrength * dot(planeMix, 2.*tone - 1.);
        }
      } else if (mat==2) {
        cloth = 1.;
        base = mix(base,linearColor(pattern.rgb),weight);
      } else if (mat>=3 && mat<=5) {
        cloth = 1.;
        vec3 rose = mat==3 ? vec3(.231,.068,.13) : mat==4 ? vec3(.22,.087,.133) : vec3(.279,.122,.178);
        vec3 gold = mat==3 ? vec3(.815,.402,.093) : mat==4 ? vec3(.871,.539,.231) : vec3(.761,.456,.184);
        base = mix(base,rose,pattern.g);
        if(mat!=3) base=mix(base,mat==4 ? vec3(.462,.136,.27) : vec3(.392,.144,.275),pattern.b);
        base = mix(base,gold,pattern.r);
      }
      if (clay) base = mix(vec3(.58,.548,.502), vec3(.27,.247,.25), cloth);
      vec3 facet = normalize(cross(dFdx(vPosition),dFdy(vPosition)));
      vec3 n = normalize(vNormal);
      if(!gl_FrontFacing) n=-n;
      n = normalize(mix(n,facet,mat==7 ? 1. : mat==2 ? .42 : mat==9 ? .48 : .025));
      vec3 key = normalize(vec3(-.57,.82,.83));
      float keyLight = max(0.,(dot(n,key)+.24)/1.24);
      float bounce = max(0.,dot(n,normalize(vec3(.87,.1,.76))));
      float edge = pow(1.-clamp(n.z,0.,1.),3.);
      float rim = max(dot(n,normalize(vec3(.85,.55,-.48))),0.);
      float shade = (.36 + .05*n.y + .655*keyLight + .20*bounce);
      if(clay) shade = .21 + .69*keyLight + .19*bounce + .105*n.y;
      // The baked skin carries the shadow planes from the painted material.
      if((mat==8 || paintedSkin) && !clay) shade=mix(shade,1.,.28);
      vec3 light = vec3(shade) + vec3(.08,.11,.15)*rim;
      vec3 shaded = base*light*(1.-edge*.35);
      float spec = pow(max(0.,dot(n,normalize(key+vec3(0,0,1)))),32.);
      shaded += vec3(.055,.078,.115)*rim*rim + (.028+cloth*.024)*spec;
      if(mat==6 && !clay) {
        float glint = pow(max(0.,dot(n,normalize(vec3(-.19,.25,1)))),340.);
        shaded = base*(.88+.23*keyLight) + vec3(glint);
      }
      if(mat==12 && !clay) shaded = base*(.93+.18*keyLight);
      float contact = (mat==8 && !clay) ? .73 : (paintedSkin || mat==12) && !clay ? .48 : 1.;
      shaded *= 1.-min(ao,.98)*contact*vec3(.67,.74,.83);
      pixel = vec4(pow(max(shaded,vec3(0)),vec3(1./2.2)),1.);
    }`;

  class Stage {
    constructor(canvas, fragment = fs) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl2', {alpha:true,antialias:true});
      if (!gl) throw Error('Enable WebGL 2 to inspect these models.');
      const program = this.program = gl.createProgram();
      for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fragment]]) {
        const s=gl.createShader(type);
        gl.shaderSource(s,src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);
        gl.deleteShader(s);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
      const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
      this.samplers=['silk','skin','wheat','iris','freckles'];
      for (const [unit, sampler] of this.samplers.entries()) {
        gl.activeTexture(gl.TEXTURE0+unit);
        gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
        gl.uniform1i(gl.getUniformLocation(program,sampler),unit);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        if(aniso) gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      this.u = Object.fromEntries(['orbit','projection','perspective','pan','clay','planeStrength','facePaint'].map(k=>[k,gl.getUniformLocation(program,k)]));
    }
    set(asset) {
      const {gl}=this;
      this.mesh=asset;
      this.pose=-1;
      gl.uniform1f(this.u.planeStrength,asset.planes ?? 0);
      gl.uniform4fv(this.u.facePaint,asset.facePaint ?? [338.25,10,1,1]);
      for (const [unit, sampler] of this.samplers.entries()) {
        gl.activeTexture(gl.TEXTURE0+unit);
        const img=asset.images[unit];
        const repeat=sampler==='wheat' || (unit===0 && asset.images.length>2 && !asset.planeOffset);
        const wrap=repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
        if (img) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        else {
          // A missing pigment map must leave the underlying skin unchanged.
          const fallback=sampler==='freckles' ? new Uint8Array([255,255,255,255]) : null;
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,fallback);
        }
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    }
    draw(cam,pose,scale,clay) {
      if(!this.mesh) return;
      const {gl,u,canvas,mesh}=this;
      const w=canvas.clientWidth, h=canvas.clientHeight;
      if(!w || !h) return;
      const ratio=Math.max(1.6,Math.min(2,window.devicePixelRatio || 1));
      const width=Math.round(w*ratio), height=Math.round(h*ratio);
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=width;
        canvas.height=height;
        gl.viewport(0,0,width,height);
      }
      if(this.pose!==pose) {
        const data = mesh.poses[pose];
        gl.bufferData(gl.ARRAY_BUFFER,data.vertex,gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW);
        const attr=(i,size,type,norm,stride,start)=>{
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i,size,type,norm,stride,start);
        };
        const N=mesh.count;
        attr(0,3,gl.SHORT,false,0,0);
        attr(1,2,gl.UNSIGNED_SHORT,true,0,6*N);
        attr(2,3,gl.BYTE,true,0,10*N);
        attr(3,3,gl.UNSIGNED_BYTE,true,5,13*N);
        attr(4,1,gl.UNSIGNED_BYTE,false,5,13*N+3);
        attr(5,1,gl.UNSIGNED_BYTE,true,5,13*N+4);
        attr(6,1,gl.UNSIGNED_BYTE,true,0,18*N);
        if(mesh.planeOffset) {
          attr(7,3,gl.UNSIGNED_SHORT,true,0,mesh.planeOffset);
          attr(8,3,gl.UNSIGNED_BYTE,true,0,mesh.planeOffset+6*N);
        } else {
          gl.disableVertexAttribArray(7);
          gl.disableVertexAttribArray(8);
        }
        this.pose=pose;
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const c=Math.cos(cam.yaw), s=Math.sin(cam.yaw);
      const a=Math.cos(cam.pitch), b=Math.sin(cam.pitch);
      gl.uniformMatrix3fv(u.orbit,false,[c,b*s,-a*s,0,a,b,s,-b*c,a*c]);
      if(cam.perspective) gl.uniform4fv(u.perspective,cam.perspective);
      else gl.uniform4f(u.perspective,0,0,0,0);
      gl.uniform2f(u.pan,cam.x,cam.y);
      gl.uniform2f(u.projection,2*scale/w,2*scale/h);
      gl.uniform1i(u.clay,clay);
      gl.drawElements(gl.TRIANGLES,mesh.triangles*3,gl.UNSIGNED_SHORT,0);
    }
  }
  return {load:(key,value)=>waiting.get(key)?.(value), picture, model, Stage};
})();
