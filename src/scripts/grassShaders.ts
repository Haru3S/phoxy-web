const noise = `
vec2 gradient(vec2 p) {
  vec3 h=fract(vec3(p.x,p.y,p.x)*vec3(0.1031,0.1030,0.0973)+0.8129);
  h+=dot(h,h.yzx+33.33);
  return normalize(fract((h.xx+h.yz)*h.zy)*2.0-1.0+vec2(0.0001));
}
float perlin(vec2 p) {
  vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(dot(gradient(i),f),dot(gradient(i+vec2(1,0)),f-vec2(1,0)),u.x),
    mix(dot(gradient(i+vec2(0,1)),f-vec2(0,1)),dot(gradient(i+1.0),f-1.0),u.x),u.y);
}
float windField(vec2 p, float time) {
  float broad=perlin(p*0.095-vec2(time*0.25,time*0.065));
  float turbulence=perlin(p*0.65-vec2(time*0.7,-time*0.22));
  return 0.45 + broad*1.1 + turbulence*0.25;
}`;
export const grassVertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 blade;
layout(location=1) in vec4 rootHeight;
layout(location=2) in vec4 shape;
uniform mat4 uViewProjection;
uniform float uTime, uCursor, uGust;
out vec3 vPosition;
out float vLight;
${noise}
void main() {
  float h=blade.y, bendWeight=pow(h,2.0);
  float phase=shape.w, stiffness=shape.z;
  float wind=windField(rootHeight.xz+vec2(cos(phase),sin(phase))*0.2,uTime)*uGust;
  vec2 direction=vec2(cos(shape.y),sin(shape.y));
  vec2 resting=direction*(0.08+0.13*sin(phase));
  vec2 bend=(vec2(wind*0.6+uCursor*0.45,wind*0.18)+resting)/stiffness;
  float width=shape.x*pow(1.0-h,0.8);
  vec3 p=rootHeight.xyz+vec3(direction.x*blade.x*width,h*rootHeight.w,direction.y*blade.x*width);
  p.xz+=bend*bendWeight*rootHeight.w;
  p.y-=min(0.25,length(bend)*0.12)*bendWeight*rootHeight.w;
  vPosition=p;
  vLight=0.2+0.8*h + 0.12*sin(phase);
  gl_Position=uViewProjection*vec4(p,1);
}`;
export const grassFragment = `#version 300 es
precision highp float;
in vec3 vPosition;
in float vLight;
out vec4 color;
void main(){
  float fog=exp(-max(vPosition.z,0.0)*0.044);
  float light=(0.18+vLight*0.43)*fog;
  color=vec4(vec3(light),1);
}`;
export const terrainVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
uniform mat4 uViewProjection;
out vec3 vPosition, vNormal;
void main(){vPosition=position;vNormal=normal;gl_Position=uViewProjection*vec4(position,1);}`;
export const terrainFragment = `#version 300 es
precision highp float;
in vec3 vPosition, vNormal;
uniform float uTime, uGust;
out vec4 color;
${noise}
void main(){
  float diffuse=max(0.0,dot(normalize(vNormal),normalize(vec3(-0.6,0.8,-0.3))));
  float ripple=windField(vPosition.xz,uTime)*uGust;
  float texture=perlin(vPosition.xz*2.8+vec2(ripple*0.3,0));
  float fog=exp(-max(vPosition.z,0.0)*0.044);
  float light=(0.035+diffuse*0.12+texture*0.035+ripple*0.025)*fog;
  color=vec4(vec3(max(0.0,light)),1);
}`;
export const skyVertex = `#version 300 es
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.0-1.0,0,1);}`;
export const skyFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform float uTime;
uniform vec2 uResolution;
out vec4 color;
${noise}
void main(){
  vec2 p=uv;p.x*=uResolution.x/uResolution.y;
  float moon=1.0-smoothstep(0.025,0.034,length(p-vec2(uResolution.x/uResolution.y*0.76,0.75)));
  float cloud=perlin(p*3.0+vec2(uTime*0.008,0))*0.018;
  float haze=0.027*exp(-pow((uv.y-0.56)*7.0,2.0));
  float vignette=1.0-smoothstep(0.25,0.85,length(uv-0.5));
  color=vec4(vec3(max(0.0,cloud+haze)+moon*0.6)*vignette,1);
}`;
