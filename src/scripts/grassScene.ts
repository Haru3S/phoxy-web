import { createGrassGeometry } from './grassGeometry';
import { grassVertex, grassFragment, terrainVertex, terrainFragment, skyVertex, skyFragment } from './grassShaders';

// Perspective looking down +Z; the camera only drifts, never teleports between LODs.
export function viewProjection(aspect: number, cursor: number) {
  const near = 0.1, far = 110, f = 1 / Math.tan(Math.PI / 6);
  const projection = new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far+near)/(near-far),-1, 0,0,2*far*near/(near-far),0]);
  const pitch = -0.16, c = Math.cos(pitch), s = Math.sin(pitch);
  const x = cursor * 0.25, y = 2.3, z = -7;
  const view = new Float32Array([-1,0,0,0, 0,c,-s,0, 0,-s,-c,0, x,-c*y+s*z,s*y+c*z,1]);
  const result = new Float32Array(16);
  for(let col=0;col<4;col++)for(let row=0;row<4;row++)
    for(let k=0;k<4;k++)result[col*4+row]+=projection[k*4+row]*view[col*4+k];
  return result;
}
export function sceneSize(cols: number, rows: number) {
  return { width: Math.max(3, Math.min(900, Math.ceil(cols)*3)), height: Math.max(3, Math.min(600, Math.ceil(rows)*3)) };
}
export function createGrassScene() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha:false, antialias:false, preserveDrawingBuffer:true });
  if (!gl || typeof gl.drawArraysInstanced !== 'function') throw Error('WebGL2 instancing unavailable');
  const shaders: WebGLShader[] = [], programs: WebGLProgram[] = [], buffers: WebGLBuffer[] = [], arrays: WebGLVertexArrayObject[] = [];
  let dead = false;
  const dispose = () => {
    if(dead)return;dead=true;
    arrays.forEach(v=>gl.deleteVertexArray(v));buffers.forEach(b=>gl.deleteBuffer(b));
    programs.forEach(p=>gl.deleteProgram(p));shaders.forEach(s=>gl.deleteShader(s));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  const program = (vertex: string, fragment: string) => {
    const p=gl.createProgram();if(!p)throw Error('Unable to allocate landscape program');programs.push(p);
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
      const shader=gl.createShader(type);if(!shader)throw Error('Unable to allocate landscape shader');shaders.push(shader);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Landscape shader failed');
      gl.attachShader(p,shader);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Landscape link failed');
    const names=['uViewProjection','uTime','uCursor','uGust','uResolution'];
    return {p,uniforms:Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]))};
  };
  const vao = () => {const v=gl.createVertexArray();if(!v)throw Error('Unable to allocate landscape geometry');arrays.push(v);gl.bindVertexArray(v);return v;};
  const buffer = (target:number,data:Float32Array|Uint32Array) => {
    const b=gl.createBuffer();if(!b)throw Error('Unable to allocate landscape buffer');buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);
  };
  try {
    const sky=program(skyVertex,skyFragment), terrain=program(terrainVertex,terrainFragment), grass=program(grassVertex,grassFragment);
    const geometry=createGrassGeometry(), terrainArray=vao();
    buffer(gl.ARRAY_BUFFER,geometry.terrain);
    for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}
    buffer(gl.ELEMENT_ARRAY_BUFFER,geometry.indices);
    const batches=geometry.grass.map((instances,index)=>{
      const segments=[7,4,2][index], vertices:number[]=[];
      for(let i=0;i<=segments;i++)vertices.push(-1,i/segments,1,i/segments);
      const array=vao();buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      buffer(gl.ARRAY_BUFFER,instances);
      for(let i=1;i<=2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-1)*16);gl.vertexAttribDivisor(i,1);}
      return {array,vertices:(segments+1)*2,instances:instances.length/8};
    });
    gl.bindVertexArray(null);
    return {
      canvas, count:geometry.count,
      resize(cols:number,rows:number){const size=sceneSize(cols,rows);if(canvas.width!==size.width||canvas.height!==size.height){canvas.width=size.width;canvas.height=size.height;}},
      draw(time:number,cursor:number,gustStrength:number,aspect:number){
        if(dead||gl.isContextLost())throw Error('Landscape context lost');
        gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        const matrix=viewProjection(aspect,cursor);
        const use=(item:ReturnType<typeof program>)=>{
          gl.useProgram(item.p);gl.uniformMatrix4fv(item.uniforms.uViewProjection,false,matrix);
          gl.uniform1f(item.uniforms.uTime,time);gl.uniform1f(item.uniforms.uCursor,cursor);
          gl.uniform1f(item.uniforms.uGust,Math.max(0,Math.min(2,gustStrength)));
        };
        gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);use(sky);gl.uniform2f(sky.uniforms.uResolution,aspect,1);gl.drawArrays(gl.TRIANGLES,0,3);
        gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);use(terrain);gl.bindVertexArray(terrainArray);gl.drawElements(gl.TRIANGLES,geometry.indices.length,gl.UNSIGNED_INT,0);
        use(grass);for(const batch of batches){gl.bindVertexArray(batch.array);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,batch.vertices,batch.instances);}
        gl.bindVertexArray(null);
      },
      dispose,
    };
  } catch(error) {dispose();throw error;}
}
