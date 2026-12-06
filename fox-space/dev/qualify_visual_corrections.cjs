// Actual native UI and WebGL read-back; explicit fault injections are labelled separately.
module.exports = async ({page,context,visit,resize,shot,check,result,data}) => {
  result.corrections = {palettes:[],densities:[],artwork:[],faults:[]};
  async function measureArt() {
    return page.evaluate(() => {
      const host=document.querySelector('.fs-art__renderer'), fallback=document.querySelector('.fs-art__fallback');
      const canvas=host?.querySelector('canvas');
      const hex=getComputedStyle(document.documentElement).getPropertyValue('--fs-bg').trim().slice(1);
      const bg=[0,2,4].map(n=>parseInt(hex.slice(n,n+2),16));
      let foreground=0,background=0;
      if(canvas) {
        const gl=canvas.getContext('webgl2'), pixels=new Uint8Array(canvas.width*canvas.height*4);
        const previous=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
        try {gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);}
        finally {gl.bindFramebuffer(gl.READ_FRAMEBUFFER,previous);}
        for(let i=0;i<pixels.length;i+=4) {
          if(pixels[i+3] && bg.some((v,n)=>Math.abs(v-pixels[i+n])>3))foreground++;
          else if(pixels[i+3] && bg.every((v,n)=>Math.abs(v-pixels[i+n])<=3))background++;
        }
      }
      return {initialized:host?.dataset.ready==='true',painted:host?.dataset.painted==='true',foreground,background,
        fallback:!!fallback && getComputedStyle(fallback).visibility!=='hidden'&&fallback.getBoundingClientRect().height>0,fallbackTextLength:fallback?.textContent.trim().length||0,canvases:host?.querySelectorAll('canvas').length||0,totalDocumentCanvases:document.querySelectorAll('canvas').length,
        caption:document.querySelector('.fs-art__caption')?.textContent.trim()};
    });
  }
  async function awaitPaint(allowStatic=false) {
    await page.locator('.fs-art__canvas').scrollIntoViewIfNeeded();
    try {await page.waitForFunction(()=>document.querySelector('.fs-art__renderer')?.dataset.painted==='true',{},{timeout:12000});}
    catch(error) {
      const state=await measureArt();
      if(!allowStatic||!state.fallback||!state.fallbackTextLength)throw error;
      result.corrections.paintTimeouts=(result.corrections.paintTimeouts||0)+1;
    }
    return measureArt();
  }
  async function pref(name,value) {
    await page.locator('.fs-appearance__button').click();
    await page.locator('#fs-'+name).selectOption(value); await page.keyboard.press('Escape');
    await page.locator('.fs-appearance-modal').waitFor({state:'detached'});
  }
  async function rows() {
    return page.evaluate(()=>[...document.querySelectorAll('.category-list-item.category')].map(el=>{
      const s=getComputedStyle(el),r=el.getBoundingClientRect(),previous=el.previousElementSibling;
      return {id:el.dataset.categoryId,top:s.borderTopWidth,bottom:s.borderBottomWidth,marginTop:s.marginTop,marginBottom:s.marginBottom,
        padding:parseFloat(s.paddingTop),height:r.height,footer:getComputedStyle(el.querySelector('footer')).borderTopWidth,
        internal:[...el.querySelectorAll('table,tr,th,td')].filter(n=>getComputedStyle(n).borderTopWidth!=='0px'||getComputedStyle(n).borderBottomWidth!=='0px').length,
        gap:previous?.matches('.category-list-item')?r.top-previous.getBoundingClientRect().bottom:0};
    }));
  }
  async function header() {
    return page.locator('.fs-appearance__button').evaluate(el=>{
      const s=getComputedStyle(el),r=el.getBoundingClientRect();
      const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number);
      const lum=v=>rgb(v).map(n=>(n/=255)<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      const a=lum(s.color),b=lum(getComputedStyle(document.querySelector('.d-header')).backgroundColor);
      const controls=[...document.querySelectorAll('.d-header .btn-sidebar-toggle,.d-header .d-header-icons .icon')].filter(n=>!n.querySelector('.avatar')&&!n.closest('#current-user')).map(n=>{
        const style=getComputedStyle(n),rect=n.getBoundingClientRect(),glyph=n.querySelector('.d-icon');
        const color=getComputedStyle(glyph||n).color, light=lum(color);
        return {background:style.backgroundColor,border:style.borderTopColor,radius:style.borderRadius,width:rect.width,height:rect.height,contrast:(Math.max(light,b)+.05)/(Math.min(light,b)+.05)};
      });
      return {background:s.backgroundColor,border:s.borderTopColor,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),radius:s.borderRadius,width:r.width,height:r.height,controls};
    });
  }
  const interactionsOnly=process.argv.includes('--corrections-interactions-only');
  for(const theme of interactionsOnly ? [] : data.themes) {
    const slug=theme.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    await resize(1920,1080); await visit('/categories',theme.id); await page.mouse.move(900,300);
    const resting=await header();
    check(resting.background==='rgba(0, 0, 0, 0)' && resting.border==='rgba(0, 0, 0, 0)', 'Transparent inactive header: '+theme.name);
    check(resting.contrast>=3 && resting.radius==='0px' && resting.width>=44 && resting.height>=44,'Square accessible header target: '+theme.name);
    check(resting.controls.length>=3 && resting.controls.every(c=>c.background==='rgba(0, 0, 0, 0)'&&c.border==='rgba(0, 0, 0, 0)'&&c.contrast>=3&&c.radius==='0px'&&c.width>=44&&c.height>=44),'All native inactive header icons are transparent with contrast and targets: '+theme.name);
    const desktopPaint=await awaitPaint(true);
    check(desktopPaint.painted ? desktopPaint.foreground>=16&&desktopPaint.background>100&&!desktopPaint.fallback : desktopPaint.fallback&&desktopPaint.fallbackTextLength>0,'Verified desktop paint or explicit nonblank static fallback: '+theme.name);
    await shot(slug+'-desktop-categories'); await resize(390,844);
    const mobilePaint=await awaitPaint(true), measuredRows=await rows();
    check(measuredRows.length>=8 && measuredRows.every(r=>r.top==='0px'&&r.bottom==='1px'&&r.footer==='0px'&&r.marginTop==='0px'&&r.marginBottom==='0px'&&r.internal===0&&Math.abs(r.gap)<1),'One mobile category boundary without spacer margins: '+theme.name);
    check(mobilePaint.painted ? mobilePaint.foreground>=16&&!mobilePaint.fallback : mobilePaint.fallback&&mobilePaint.fallbackTextLength>0,'Verified mobile paint or explicit nonblank static fallback: '+theme.name);
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile reflow: '+theme.name);
    result.corrections.palettes.push({theme:theme.name,header:resting,rows:measuredRows,desktopPaint,mobilePaint});
    await shot(slug+'-mobile-categories');
    if(['OLED Tangerine','Sandstone'].includes(theme.name)) {
      for(const density of ['compact','standard','cozy']) {
        await pref('density',density); const measured=await rows();
        result.corrections.densities.push({theme:theme.name,density,padding:measured[0].padding});
        check(measured.every(r=>r.internal===0&&r.top==='0px'&&r.bottom==='1px'),'Density retains single boundary: '+theme.name+' '+density);
        await shot(slug+'-mobile-'+density);
      }
      await pref('density','standard');
    }
  }
  if(!interactionsOnly) check(new Set(result.corrections.densities.map(d=>d.padding)).size===3,'All three mobile densities have distinct padding');
  await resize(1440,1000); await visit('/categories'); await page.mouse.move(900,300);
  const rest=await header(); await page.locator('.fs-appearance__button').hover(); const hover=await header();
  check(hover.background!==rest.background,'Hover state has a restrained visible surface');
  await page.mouse.down(); const active=await header(); await page.mouse.up();
  check(active.background!==rest.background,'Pressed state has a visible surface'); await page.keyboard.press('Escape');
  await page.locator('.fs-appearance__button').focus(); await page.keyboard.press('Enter');
  await page.locator('#fs-density').waitFor(); await shot('appearance-keyboard'); await page.keyboard.press('Escape');
  await page.locator('.fs-appearance-modal').waitFor({state:'detached'});
  await page.waitForFunction(()=>document.activeElement===document.querySelector('.fs-appearance__button'));
  check(await page.locator('.fs-appearance__button').evaluate(el=>document.activeElement===el&&getComputedStyle(el).outlineStyle==='solid'&&parseFloat(getComputedStyle(el).outlineWidth)>=2),'Native keyboard focus restored with visible outline');
  await pref('art','off'); check(!(await page.locator('.fs-art').isVisible()),'Artwork off collapses its whole region');
  await page.reload(); await page.locator('.fs-wordmark').waitFor();
  check(!(await page.locator('.fs-art').isVisible()),'Artwork off survives reload');
  await pref('art','on'); await awaitPaint();
  await page.evaluate(()=>{
    const prototype=window.FoxSpaceTextmode.Textmodifier.prototype;
    window.__fsMotionCalls=[];
    for(const method of ['noLoop','loop']) {
      const original=prototype[method];
      prototype[method]=function(...args){window.__fsRenderer=this;window.__fsMotionCalls.push({method,sameCanvas:this.canvas===document.querySelector('.fs-art canvas'),os:matchMedia('(prefers-reduced-motion: reduce)').matches});return original.apply(this,args);};
    }
  });
  await pref('motion','standard'); await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(400);
  await page.evaluate(()=>{
    const gl=document.querySelector('.fs-art canvas').getContext('webgl2');window.__fsDrawCalls=0;
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
      const original=gl[name].bind(gl); gl[name]=(...args)=>{window.__fsDrawCalls++;return original(...args);};
    }
  });
  await page.waitForTimeout(500);const animated=await page.evaluate(()=>window.__fsDrawCalls);
  check(animated>0,'Standard motion runs the existing WebGL renderer');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(400);
  await page.evaluate(()=>window.__fsDrawCalls=0);await page.waitForTimeout(400);const osReduced=await page.evaluate(()=>window.__fsDrawCalls);
  result.corrections.motionDiagnostic={animated,osReduced,renderer:await page.evaluate(()=>({looping:window.__fsRenderer?.isLooping(),sameCanvas:window.__fsRenderer?.canvas===document.querySelector('.fs-art canvas'),calls:window.__fsMotionCalls,osPreference:matchMedia('(prefers-reduced-motion: reduce)').matches}))};
  check(osReduced===0,'OS reduced motion stops repeated drawing');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(400);
  await page.evaluate(()=>window.__fsDrawCalls=0);await page.waitForTimeout(400);
  const resumed=await page.evaluate(()=>window.__fsDrawCalls);
  result.corrections.motionDiagnostic.resumed=resumed;
  check(resumed>0,'Standard animation resumes when OS reduced motion is lifted');
  await pref('motion','reduced');await page.waitForTimeout(400);
  await page.evaluate(()=>window.__fsDrawCalls=0);await page.waitForTimeout(400);
  check(await page.evaluate(()=>window.__fsDrawCalls)===0,'Explicit reduced motion also stops repeated drawing');
  result.corrections.artwork.push({animatedDrawCalls:animated,osReducedDrawCalls:osReduced,paint:await measureArt()});
  await page.evaluate(()=>document.querySelector('.fs-art canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(()=>!document.querySelector('.fs-art canvas'));let fallback=await measureArt();
  check(fallback.fallback&&!fallback.painted&&fallback.canvases===0,'Real context loss restores static fallback and destroys canvas');
  await shot('context-loss-static-fallback');result.corrections.faults.push({case:'real context loss',...fallback});
  await context.route('**/uploads/**/*.js*',route=>route.abort());await visit('/categories');await page.waitForTimeout(600);
  fallback=await measureArt();check(fallback.fallback&&!fallback.painted,'Blocked renderer asset keeps the static fallback');
  await shot('asset-failure-static-fallback');result.corrections.faults.push({case:'injected asset load failure',...fallback});await context.unroute('**/uploads/**/*.js*');
  await page.addInitScript(()=>{
    WebGL2RenderingContext.prototype.readPixels=function(x,y,w,h,format,type,pixels){
      if(pixels instanceof Uint8Array) for(let i=0;i<pixels.length;i+=4){pixels[i]=0;pixels[i+1]=0;pixels[i+2]=0;pixels[i+3]=255;}
    };
  });
  await visit('/categories');await page.waitForFunction(()=>document.querySelector('.fs-art__renderer')?.dataset.ready==='true');
  fallback=await measureArt();check(fallback.initialized&&!fallback.painted&&fallback.fallback,'Initialized-but-unpainted renderer cannot hide fallback');
  await page.waitForTimeout(8500);fallback=await measureArt();check(fallback.canvases===0&&fallback.fallback,'Unpainted renderer deadline tears down GPU resources');
  await shot('unpainted-timeout-static-fallback');result.corrections.faults.push({case:'injected solid readback / no verified paint',...fallback});
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;window.__fsUnavailableAttempts=0;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){if(kind==='webgl2'){window.__fsUnavailableAttempts++;return null;}return original.call(this,kind,...args);};
  });
  await visit('/categories');await page.waitForFunction(()=>window.__fsUnavailableAttempts>0);
  fallback=await measureArt();
  check(fallback.fallback&&!fallback.initialized&&!fallback.painted&&fallback.canvases===0&&fallback.totalDocumentCanvases===0,'Unavailable WebGL2 restores fallback without claiming paint or leaving orphan canvases');
  await shot('webgl-unavailable-static-fallback');result.corrections.faults.push({case:'injected unavailable WebGL2',...fallback});
  await resize(320,800);
  const reflow=await page.evaluate(()=>{
    const title=document.querySelector('.fs-wordmark').getBoundingClientRect();
    const targets=[...document.querySelectorAll('.d-header .icon,.d-header .btn-sidebar-toggle')].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0).map(r=>({left:r.left,right:r.right,width:r.width,height:r.height}));
    return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,titleRight:title.right,targets};
  });
  result.corrections.reflow=reflow;
  check(reflow.scroll<=320&&reflow.targets.every(r=>r.left>=0&&r.right<=321)&&reflow.titleRight<=Math.min(...reflow.targets.map(r=>r.left))+1,'320px header reflow keeps native controls visible without wordmark overlap');
  await shot('reflow-320');
  check(await page.evaluate(()=>JSON.parse(localStorage.getItem('fox-space.visual.v1')).density)==='standard','Density preserved independently of artwork failure');
};
