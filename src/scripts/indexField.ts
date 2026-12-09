import { textmode, type TextmodeTexture } from 'textmode.js';
import type { Environment } from './indexEnvironment';
import { fieldSize } from './indexLandscape';
import { createGrassScene } from './grassScene';
import { installLandscapeConversion } from './landscapeConversion';

export function mountField(container: HTMLElement, state: Environment, signal: AbortSignal) {
  if (signal.aborted) return;
  const size = (cw = 11, ch = 11) => fieldSize(container.clientWidth, container.clientHeight, cw, ch);
  const canvas = document.createElement('canvas'), initial=size();
  canvas.width=initial.width;canvas.height=initial.height;canvas.setAttribute('aria-hidden','true');
  container.appendChild(canvas);
  let renderer: ReturnType<typeof textmode.create>;
  try {renderer=textmode.create({canvas,fontSize:11,pixelDensity:1,loadingScreen:{transition:'none'}});}
  catch {canvas.remove();return;}
  // No fontSource override: the installed package bundles UrsaFont as its default.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), listeners=new AbortController();
  let disposed=false, ready=false, drew=false, observer:ResizeObserver|undefined;
  let scene:ReturnType<typeof createGrassScene>|undefined, texture:TextmodeTexture|undefined;
  let conversionCleanup:(()=>void)|undefined;
  const deadline=setTimeout(()=>{if(!ready)stop();},12000);
  const stop=()=>{
    if(disposed)return;disposed=true;clearTimeout(deadline);
    container.removeAttribute('data-ready');signal.removeEventListener('abort',stop);
    listeners.abort();observer?.disconnect();
    conversionCleanup?.();texture?.dispose();scene?.dispose();
    try{renderer.destroy();}catch{/* A lost context may already have released resources. */}
    canvas.remove();
  };
  const resize=()=>{
    if(disposed||!scene||container.clientWidth<=0||container.clientHeight<=0)return;
    const grid=renderer.grid;if(!grid)return;
    const next=size(grid.cellWidth,grid.cellHeight);
    if(canvas.width!==next.width||canvas.height!==next.height)renderer.resizeCanvas(next.width,next.height);
    canvas.style.width=next.displayWidth+'px';canvas.style.height=next.displayHeight+'px';
    const resized=renderer.grid;if(resized)scene.resize(resized.cols,resized.rows);
  };
  const motion=()=>{
    if(disposed||!ready)return;
    if(document.hidden||reduced.matches){renderer.noLoop();if(!document.hidden)renderer.redraw();}
    else renderer.loop();
  };
  try{
    renderer.frameRate(24);
    renderer.draw(()=>{
      if(disposed||!ready||document.hidden||!scene||!texture)return;
      try{
        const frozen=reduced.matches;
        if(frozen)renderer.noLoop();
        const grid=renderer.grid;if(!grid)return;
        scene.draw(frozen?0:state.time,frozen?0:state.cursor,state.gustStrength,container.clientWidth/Math.max(1,container.clientHeight));
        renderer.background(0);renderer.image(texture,grid.cols,grid.rows);
        const count=container.clientWidth<600?18:state.particles.length;
        for(let i=0;i<count;i++){
          const p=state.particles[i],fade=Math.pow(Math.sin(Math.PI*Math.min(1,p.age/p.life)),2);
          const edge=Math.min(1,p.x*20,(1-p.x)*20,p.y*20,(1-p.y)*20);
          renderer.push();renderer.translate((p.x-0.5)*grid.cols,(p.y-0.5)*grid.rows);
          renderer.char(p.depth>0.75?"'":'.');renderer.charColor((14+p.depth*22)*fade*edge);renderer.cellColor(0);renderer.point();renderer.pop();
        }
        drew=true;
      }catch{stop();}
    });
    renderer.postDraw(()=>{if(!disposed&&drew){container.dataset.ready='true';clearTimeout(deadline);drew=false;}});
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();},{signal:listeners.signal});
    document.addEventListener('visibilitychange',motion,{signal:listeners.signal});
    reduced.addEventListener('change',motion,{signal:listeners.signal});
    signal.addEventListener('abort',stop,{once:true});
    void renderer.setup(async()=>{
      try{
        if(disposed)return;
        scene=createGrassScene();resize();
        scene.canvas.addEventListener('webglcontextlost',stop,{signal:listeners.signal});
        texture=renderer.createTexture(scene.canvas).characters(' .,:;itfrxLCG08@').cellColorMode('fixed').cellColor(0);
        try{
          conversionCleanup=await installLandscapeConversion(renderer);
          if(disposed){conversionCleanup();return;}
          texture.conversionMode('phoxy-landscape-edges');container.dataset.conversion='edges';
        }catch{container.dataset.conversion='brightness';}
        if(disposed)return;
        container.dataset.blades=String(scene.count);container.dataset.font='UrsaFont';
        ready=true;observer=new ResizeObserver(()=>{try{resize();motion();}catch{stop();}});observer.observe(container);motion();
      }catch{stop();}
    }).catch(stop);
  }catch{stop();}
  return stop;
}
