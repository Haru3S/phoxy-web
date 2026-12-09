import type { Textmodifier } from 'textmode.js';

// Textmode 0.18's material-shader vertex stage and four-attachment glyph protocol.
const fragment = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image, u_charPaletteTexture;
uniform int u_charCount;
uniform ivec2 u_charPaletteDimensions;
uniform vec3 uVertical, uHorizontal, uSlash, uBackslash;
layout(location=0) out vec4 character;
layout(location=1) out vec4 foreground;
layout(location=2) out vec4 background;
layout(location=3) out vec4 statePayload;
float light(vec2 p){return dot(texture(u_image,p).rgb,vec3(0.299,0.587,0.114));}
void main(){
  vec2 p=vec2(v_uv.x,1.0-v_uv.y), d=1.0/vec2(textureSize(u_image,0));
  float c=light(p), l=light(p-vec2(d.x,0)), r=light(p+vec2(d.x,0));
  float b=light(p-vec2(0,d.y)), t=light(p+vec2(0,d.y));
  vec2 gradient=vec2(r-l,t-b);
  float contrast=max(max(l,r),max(b,t))-min(min(l,r),min(b,t));
  float value=clamp(max(c,max(max(l,r),max(b,t))*0.75)*1.65,0.0,1.0);
  int index=int(round(value*float(max(1,u_charCount)-1)));
  int columns=max(u_charPaletteDimensions.x,1);
  vec3 glyph=texelFetch(u_charPaletteTexture,ivec2(index%columns,index/columns),0).rgb;
  if(contrast>0.13 && length(gradient)>0.1){
    if(abs(gradient.x)>abs(gradient.y)*1.8)glyph=uVertical;
    else if(abs(gradient.y)>abs(gradient.x)*1.8)glyph=uHorizontal;
    else glyph=gradient.x*gradient.y>0.0?uBackslash:uSlash;
  }
  character=vec4(glyph.xy,0,0);
  foreground=vec4(vec3(min(0.7,max(c,value*0.6))),1);
  background=vec4(0,0,0,1);
  statePayload=vec4(0);
}`;
export async function installLandscapeConversion(renderer: Textmodifier) {
  const shader = await renderer.createMaterialShader(fragment);
  const id = 'phoxy-landscape-edges';
  let cached = false;
  renderer.conversions.register({
    id,
    createShader: () => { cached = true; return shader; },
    createUniforms: context => {
      // Atlas identities are already normalized RGB, unlike drawing color inputs.
      const color = (glyph: string) => context.glyphAtlas.characterMap.get(glyph)?.color ?? [0,0,0];
      return { ...context.createBaseUniforms(), uVertical:color('|'), uHorizontal:color('-'), uSlash:color('/'), uBackslash:color('\\') };
    },
  });
  return () => { renderer.conversions.unregister(id); if(!cached)shader.dispose(); };
}
