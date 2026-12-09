import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';

const bundle=await build({entryPoints:['src/scripts/landscapeConversion.ts'],bundle:true,write:false,format:'iife',globalName:'conversion',platform:'browser'});
function harness(){
  let strategy,cached=false,disposed=0,unregistered=0;
  const shader={dispose(){disposed++;}};
  const renderer={createMaterialShader:async()=>shader,conversions:{
    register(value){strategy=value;},unregister(){unregistered++;if(cached)shader.dispose();},
  }};
  const context={};runInNewContext(bundle.outputFiles[0].text,context);
  return {renderer,api:context.conversion,strategy:()=>strategy,cache(){cached=true;strategy.createShader();},counts:()=>({disposed,unregistered})};
}
test('edge glyphs preserve Textmode 0.18 normalized atlas identities',async()=>{
  const h=harness(),dispose=await h.api.installLandscapeConversion(h.renderer);
  const identities=new Map([['|',{color:[124/255,0,0]}],['-',{color:[45/255,0,0]}],['/',{color:[47/255,0,0]}],['\\',{color:[92/255,0,0]}]]);
  const uniforms=h.strategy().createUniforms({glyphAtlas:{characterMap:identities},createBaseUniforms:()=>({u_image:'native-source',u_charCount:16})});
  for(const [name,glyph] of [['uVertical','|'],['uHorizontal','-'],['uSlash','/'],['uBackslash','\\']])assert.deepEqual(uniforms[name],identities.get(glyph).color);
  assert.equal(uniforms.u_image,'native-source');assert.equal(uniforms.u_charCount,16);
  dispose();assert.deepEqual(h.counts(),{disposed:1,unregistered:1});
});
test('registered conversion shader releases once whether first draw occurred or not',async()=>{
  const h=harness(),dispose=await h.api.installLandscapeConversion(h.renderer);
  h.cache();dispose();assert.deepEqual(h.counts(),{disposed:1,unregistered:1});
});
