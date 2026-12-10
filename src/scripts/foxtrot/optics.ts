import { gpu } from './gpu';

const blur = `#version 300 es
precision highp float;in vec2 uv;out vec4 color;
uniform sampler2D image;uniform vec2 direction;uniform bool decode;
vec3 sampleLight(vec2 p){vec3 c=texture(image,p).rgb;return decode?pow(c,vec3(2.2)):c;}
void main(){
  vec3 c=vec3(0);float weight=0.0;
  for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/8.0);c+=sampleLight(uv+direction*float(i))*w;weight+=w;}
  color=vec4(c/weight,1);
}`;
const excitation = `#version 300 es
precision highp float;in vec2 uv;out vec4 color;
uniform sampler2D image,diffusion,history;
uniform vec2 cssSize;uniform vec4 content;uniform float dt;uniform bool reset;
void main(){
  vec3 core=pow(texture(image,uv).rgb,vec3(2.2));
  vec2 pixel=vec2(uv.x,1.0-uv.y)*cssSize;
  vec2 q=abs(pixel-content.xy)-content.zw;
  float distanceToContent=length(max(q,0.0))+min(max(q.x,q.y),0.0);
  float mask=1.0-smoothstep(-8.0,100.0,distanceToContent);
  core=mix(core,texture(diffusion,uv).rgb*0.65,mask);
  float intensity=core.r;
  // Gaussian beam with brightness-dependent spot size, neighboring beam
  // overlap, and pixel-footprint variance to suppress undersampling shimmer.
  float phase=pixel.y/3.0,delta=fract(phase)-0.5;
  float sigma=mix(0.19,0.32,sqrt(intensity));
  sigma=sqrt(sigma*sigma+pow(fwidth(phase),2.0)/12.0);
  float beam=0.0;
  for(int i=-1;i<=1;i++){float d=delta+float(i);beam+=exp(-0.5*d*d/(sigma*sigma));}
  beam/=max(0.48,2.506628*sigma);
  float emission=intensity*mix(1.0,beam,0.44);
  vec3 excited=emission*vec3(1.0,0.435,0.013);
  // Time-based decay in linear light. Pauses clear history on the next draw.
  vec3 previous=reset?vec3(0):texture(history,uv).rgb*exp(-dt/0.045);
  color=vec4(max(excited,previous),1);
}`;
const composite = `#version 300 es
precision highp float;in vec2 uv;out vec4 color;
uniform sampler2D image,tight,broad;
void main(){
  vec3 core=texture(image,uv).rgb;
  vec3 halo=texture(tight,uv).rgb*1.45+texture(broad,uv).rgb*1.1;
  vec3 light=core*1.65+halo;
  // Saturation toward warm white represents optical overexposure; no RGB mask.
  float saturation=smoothstep(0.52,1.65,light.r);
  light=mix(light,vec3(light.r,light.r*0.83,light.r*0.55),saturation*0.65);
  color=vec4(pow(vec3(1)-exp(-light*1.35),vec3(1.0/2.2)),1);
}`;

export function createOptics(canvas: HTMLCanvasElement) {
  const g = gpu(canvas), { gl } = g;
  try {
    const blurProgram = g.program(blur), exciteProgram = g.program(excitation), finalProgram = g.program(composite);
    const input = g.texture(), diffuse = [g.target(false, true), g.target(false, true)], persistence = [g.target(false, true), g.target(false, true)];
    const tight = [g.target(false, true), g.target(false, true)], broad = [g.target(false, true), g.target(false, true)];
    let width = 1, height = 1, cssWidth = 1, cssHeight = 1, index = 0, reset = true;
    const content = new Float32Array(4);
    function blurPass(source: WebGLTexture, destinations: typeof diffuse, radius: number, decode = false) {
      const p = blurProgram;
      g.use(p, destinations[0]); g.bind(p, source, 'image');
      gl.uniform1i(gl.getUniformLocation(p, 'decode'), Number(decode));
      gl.uniform2f(gl.getUniformLocation(p, 'direction'), radius / (2 * width), 0); g.draw();
      g.use(p, destinations[1]); g.bind(p, destinations[0].tex, 'image');
      gl.uniform1i(gl.getUniformLocation(p, 'decode'), 0);
      gl.uniform2f(gl.getUniformLocation(p, 'direction'), 0, radius / (2 * height)); g.draw();
    }
    return {
      resize(w: number, h: number, density: number, rect: DOMRect) {
        cssWidth = w; cssHeight = h;
        width = Math.max(1, Math.round(w * density)); height = Math.max(1, Math.round(h * density));
        canvas.width = width; canvas.height = height;
        persistence.forEach(p => p.resize(width, height));
        diffuse.forEach(p => p.resize(width / 4, height / 4));
        tight.forEach(p => p.resize(width / 4, height / 4));
        broad.forEach(p => p.resize(width / 16, height / 16));
        content.set([rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width / 2, rect.height / 2]); reset = true;
      },
      reset: () => { reset = true; },
      draw(source: HTMLCanvasElement, dt: number) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, input);
        // GPU canvas upload, no per-frame JavaScript pixel processing.
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        blurPass(input, diffuse, 13 * width / cssWidth, true);
        const previous = persistence[index], next = persistence[1-index], p = exciteProgram;
        g.use(p, next); g.bind(p, input, 'image'); g.bind(p, diffuse[1].tex, 'diffusion', 1); g.bind(p, previous.tex, 'history', 2);
        gl.uniform2f(gl.getUniformLocation(p, 'cssSize'), cssWidth, cssHeight);
        gl.uniform4fv(gl.getUniformLocation(p, 'content'), content);
        gl.uniform1f(gl.getUniformLocation(p, 'dt'), Math.max(0.001, dt)); gl.uniform1i(gl.getUniformLocation(p, 'reset'), Number(reset));
        g.draw(); index = 1-index; reset = false;
        blurPass(next.tex, tight, 2.7 * width / cssWidth);
        blurPass(tight[1].tex, broad, 20 * width / cssWidth);
        g.use(finalProgram); g.bind(finalProgram, next.tex, 'image'); g.bind(finalProgram, tight[1].tex, 'tight', 1); g.bind(finalProgram, broad[1].tex, 'broad', 2); g.draw();
      },
      dispose: () => g.dispose(),
    };
  } catch (error) { g.dispose(); throw error; }
}
