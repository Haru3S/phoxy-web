import type { Textmodifier } from 'textmode.js';

// Reuses the installed Textmode 0.18 material protocol and bundled UrsaFont.
// The scalar potential/lighting field supplies density and structural gradients.
const fragment = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image,u_charPaletteTexture;
uniform int u_charCount;uniform ivec2 u_charPaletteDimensions;
uniform vec3 vertical,horizontal,slash,backslash;
layout(location=0)out vec4 character;
layout(location=1)out vec4 foreground;
layout(location=2)out vec4 background;
layout(location=3)out vec4 statePayload;
float field(vec2 p){return texture(u_image,p).r;}
void main(){
  vec2 p=vec2(v_uv.x,1.0-v_uv.y),d=1.0/vec2(textureSize(u_image,0));
  float c=field(p),l=field(p-vec2(d.x,0)),r=field(p+vec2(d.x,0));
  float b=field(p-vec2(0,d.y)),t=field(p+vec2(0,d.y));
  vec2 gradient=vec2(r-l,t-b);
  float light=clamp(max(c,max(max(l,r),max(t,b))*0.7)*1.55,0.0,1.0);
  int n=int(round(pow(light,0.8)*float(max(1,u_charCount)-1))),cols=max(1,u_charPaletteDimensions.x);
  vec3 glyph=texelFetch(u_charPaletteTexture,ivec2(n%cols,n/cols),0).rgb;
  if(length(gradient)>0.22){
    if(abs(gradient.x)>abs(gradient.y)*1.8)glyph=vertical;
    else if(abs(gradient.y)>abs(gradient.x)*1.8)glyph=horizontal;
    else glyph=gradient.x*gradient.y>0.0?backslash:slash;
  }
  character=vec4(glyph.xy,0,0);
  foreground=vec4(vec3(light),1);background=vec4(0,0,0,1);statePayload=vec4(0);
}`;
export async function installConversion(renderer: Textmodifier) {
  const shader = await renderer.createMaterialShader(fragment); let used = false;
  const id = 'phoxy-foxtrot';
  renderer.conversions.register({ id, createShader: () => { used = true; return shader; }, createUniforms: context => {
    const color = (char: string) => context.glyphAtlas.characterMap.get(char)?.color ?? [0, 0, 0];
    return { ...context.createBaseUniforms(), vertical: color('|'), horizontal: color('-'), slash: color('/'), backslash: color('\\') };
  } });
  return () => { renderer.conversions.unregister(id); if (!used) shader.dispose(); };
}
