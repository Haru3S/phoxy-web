import { gpu } from './gpu';
import { isFractal, trajectory, type Scene } from './scenes';

const fractal = `#version 300 es
precision highp float;
in vec2 uv;out vec4 color;
uniform vec2 center,constant;
uniform float span,aspect;
uniform int family,budget;
vec2 square(vec2 z){return vec2(z.x*z.x-z.y*z.y,2.0*z.x*z.y);}
void main(){
  vec2 p=(uv-0.5)*vec2(aspect,1.0)*span+center;
  vec2 z=family==2?p:vec2(0), c=family==2?constant:p;
  float trap=10.0, radius=0.0, escaped=0.0, steps=0.0;
  float degree=family==1?3.0:2.0;
  for(int i=0;i<360;i++){
    if(i>=budget)break;
    vec2 z2=square(z);
    z=family==1?vec2(z2.x*z.x-z2.y*z.y,z2.x*z.y+z2.y*z.x)+c:z2+c;
    radius=dot(z,z);trap=min(trap,abs(length(z)-0.65));steps=float(i);
    if(radius>256.0){escaped=1.0;break;}
  }
  float smoothSteps=steps+1.0-log2(max(1.0,log2(max(radius,1.0))))/log2(degree);
  // Coherent level sets of the smooth escape potential, not character noise.
  float bands=0.5+0.5*cos(smoothSteps*0.72);
  float density=1.0-exp(-smoothSteps*0.038);
  float boundary=exp(-trap*9.0);
  float light=escaped*(0.045+0.72*pow(bands,3.0)*density+0.2*boundary);
  color=vec4(vec3(clamp(light,0.0,1.0)),1);
}`;

const spatialVertex = `#version 300 es
precision highp float;
precision highp int;
layout(location=0)in vec3 parameter;
uniform float time,phase,aspect;
uniform int family;
out vec3 position;
out vec2 coordinate;
out float pole;
const float TAU=6.28318530718;
vec3 project(vec4 q){
  float a=time*0.075+phase,b=time*0.046+phase*0.61;
  q.xw=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xw;
  q.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.yz;
  pole=q.w;
  return q.xyz/max(0.08,1.0-q.w);
}
vec3 fiber(float t,float index){
  float latitude=0.65+floor(index/6.0)*0.76;
  float phi=mod(index,6.0)*TAU/6.0+floor(index/6.0)*0.24;
  float alpha=latitude/2.0;
  return project(vec4(cos(alpha)*cos(t),cos(alpha)*sin(t),sin(alpha)*cos(t+phi),sin(alpha)*sin(t+phi)));
}
void main(){
  float u=parameter.x*TAU,v=parameter.y*TAU;
  vec3 p;
  if(family==0){
    float alpha=0.78539816339;
    p=project(vec4(cos(alpha)*cos(u),cos(alpha)*sin(u),sin(alpha)*cos(v),sin(alpha)*sin(v)));
  }else{
    p=fiber(u,parameter.z);
    float saved=pole;
    vec3 tangent=normalize(fiber(u+0.003,parameter.z)-p);
    vec3 normal=normalize(cross(tangent,vec3(0,0,1)));
    vec3 binormal=cross(tangent,normal);
    p+=0.018*(cos(v)*normal+sin(v)*binormal);pole=saved;
  }
  // Fixed 3D view after the meaningful four-dimensional transformation.
  p.yz=mat2(0.94,0.342,-0.342,0.94)*p.yz;
  position=p;coordinate=parameter.xy;
  float camera=5.8-p.z;
  gl_Position=vec4(p.x*2.4/aspect,p.y*2.4,(camera-0.2)*1.018-0.404,camera);
}`;
const spatialFragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 position;in vec2 coordinate;in float pole;
out vec4 color;uniform int family;
void main(){
  if(pole>0.92)discard;
  vec3 normal=normalize(cross(dFdx(position),dFdy(position)));
  float lighting=0.22+0.78*abs(dot(normal,normalize(vec3(-0.4,0.7,1))));
  vec2 lines=coordinate*vec2(36,24);
  vec2 distanceToLine=abs(fract(lines-0.5)-0.5)/max(fwidth(lines),vec2(0.001));
  float lattice=1.0-smoothstep(0.45,1.25,min(distanceToLine.x,distanceToLine.y));
  float depth=exp(-max(0.0,1.0-position.z)*0.22);
  float light=family==0?(0.06+0.82*lattice)*lighting:lighting*0.94;
  color=vec4(vec3(light*depth*(1.0-smoothstep(0.84,0.92,pole))),1);
}`;
const blendFragment = `#version 300 es
precision highp float;in vec2 uv;out vec4 color;
uniform sampler2D outgoing,incoming;uniform float amount;
void main(){color=mix(texture(outgoing,uv),texture(incoming,uv),amount);}`;

function parameterMesh(columns: number, rows: number, fibers = 1) {
  const data = new Float32Array(columns * rows * fibers * 18); let offset = 0;
  for (let fiber = 0; fiber < fibers; fiber++) for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    for (const [dx, dy] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]) {
      data[offset++] = (x + dx) / columns; data[offset++] = (y + dy) / rows; data[offset++] = fiber;
    }
  }
  return data;
}

export function createMathematics() {
  const canvas = document.createElement('canvas'), g = gpu(canvas), { gl } = g;
  try {
    const fractalProgram = g.program(fractal), spatialProgram = g.program(spatialFragment, spatialVertex), blendProgram = g.program(blendFragment);
    const first = g.target(true), second = g.target(true), sample = g.target(); sample.resize(16, 12);
    const torus = parameterMesh(144, 96), fibers = parameterMesh(144, 6, 18);
    const meshes = [{ buffer: g.buffer(torus), count: torus.length / 3 }, { buffer: g.buffer(fibers), count: fibers.length / 3 }];
    const pixels = new Uint8Array(16 * 12 * 4);
    let width = 0, height = 0, iterations = 240;
    function scene(s: Scene, elapsed: number, destination: typeof first, aspect: number) {
      gl.disable(gl.BLEND); gl.clearDepth(1);
      if (isFractal(s)) {
        gl.disable(gl.DEPTH_TEST); g.use(fractalProgram, destination);
        const t = trajectory(s, elapsed), p = fractalProgram;
        gl.uniform2f(gl.getUniformLocation(p, 'center'), ...s.center);
        gl.uniform2f(gl.getUniformLocation(p, 'constant'), ...(s.constant ?? [0, 0]));
        gl.uniform1f(gl.getUniformLocation(p, 'span'), t.span); gl.uniform1f(gl.getUniformLocation(p, 'aspect'), aspect);
        gl.uniform1i(gl.getUniformLocation(p, 'family'), s.family === 'julia' ? 2 : s.family === 'multibrot' ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(p, 'budget'), Math.min(iterations, Math.round(110 + 26 * Math.log2(s.span / t.span + 1)))); g.draw();
      } else {
        const family = s.family === 'clifford' ? 0 : 1, mesh = meshes[family], p = spatialProgram;
        g.use(p, destination); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
        gl.uniform1f(gl.getUniformLocation(p, 'time'), elapsed); gl.uniform1f(gl.getUniformLocation(p, 'phase'), s.phase);
        gl.uniform1f(gl.getUniformLocation(p, 'aspect'), aspect); gl.uniform1i(gl.getUniformLocation(p, 'family'), family);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count); gl.disableVertexAttribArray(0); gl.disable(gl.DEPTH_TEST);
      }
    }
    return { canvas,
      resize(columns: number, rows: number, samples: number, budget: number) {
        width = Math.round(columns * samples); height = Math.round(rows * samples); iterations = budget;
        canvas.width = width; canvas.height = height; first.resize(width, height); second.resize(width, height);
      },
      draw(current: Scene, incoming: Scene, elapsed: number, amount: number, aspect: number) {
        scene(current, elapsed, first, aspect);
        // Compiled programs and geometry are resident before any transition.
        if (amount > 0) scene(incoming, Math.max(0, elapsed - current.duration + 6), second, aspect);
        g.use(blendProgram); g.bind(blendProgram, first.tex, 'outgoing'); g.bind(blendProgram, second.tex, 'incoming', 1);
        gl.uniform1f(gl.getUniformLocation(blendProgram, 'amount'), amount); g.draw();
      },
      complexity() {
        // 192 pixels every two visible seconds, never per-frame CPU processing.
        g.use(blendProgram, sample); g.bind(blendProgram, first.tex, 'outgoing'); g.bind(blendProgram, first.tex, 'incoming', 1);
        gl.uniform1f(gl.getUniformLocation(blendProgram, 'amount'), 0); g.draw();
        gl.readPixels(0, 0, 16, 12, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        let sum = 0, square = 0, covered = 0;
        for (let i = 0; i < pixels.length; i += 4) { const v = pixels[i] / 255; sum += v; square += v*v; if (v > 0.07) covered++; }
        return { contrast: Math.sqrt(Math.max(0, square / 192 - (sum / 192) ** 2)), coverage: covered / 192 };
      },
      dispose: () => g.dispose(),
    };
  } catch (error) { g.dispose(); throw error; }
}
