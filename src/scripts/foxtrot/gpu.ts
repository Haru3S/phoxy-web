// Shared ownership for native GPU passes. Every allocation has one disposal path.
export const fullscreen = `#version 300 es
precision highp float;
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.0-1.0,0,1);}`;
export function gpu(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!context) throw Error('WebGL2 unavailable');
  const gl: WebGL2RenderingContext = context;
  const floatTargets = Boolean(gl.getExtension('EXT_color_buffer_float'));
  const programs: WebGLProgram[] = [], textures: WebGLTexture[] = [], buffers: WebGLBuffer[] = [], frames: WebGLFramebuffer[] = [], arrays: WebGLVertexArrayObject[] = [], depths: WebGLRenderbuffer[] = [];
  const vao = gl.createVertexArray(); if (!vao) throw Error('Vertex array unavailable');
  arrays.push(vao); gl.bindVertexArray(vao);
  function program(fragment: string, vertex = fullscreen) {
    const compiled: WebGLShader[] = [];
    const p = gl.createProgram(); if (!p) throw Error('Program unavailable');
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const s = gl.createShader(type); if (!s) throw Error('Shader unavailable');
        compiled.push(s); gl.shaderSource(s, source); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) ?? 'Shader compilation failed');
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) ?? 'Program linking failed');
      programs.push(p); return p;
    } catch (error) { gl.deleteProgram(p); throw error; }
    finally { compiled.forEach(s => gl.deleteShader(s)); }
  }
  function texture() {
    const t = gl.createTexture(); if (!t) throw Error('Texture unavailable'); textures.push(t);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(withDepth = false, linearLight = false) {
    const tex = texture(), frame = gl.createFramebuffer(); if (!frame) throw Error('Framebuffer unavailable'); frames.push(frame);
    const depth = withDepth ? gl.createRenderbuffer() : null;
    if (withDepth && !depth) throw Error('Depth buffer unavailable');
    if (depth) depths.push(depth);
    let width = 0, height = 0;
    return { tex, frame, get width() { return width; }, get height() { return height; }, resize(w: number, h: number) {
      w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
      if (w === width && h === height) return;
      width = w; height = h; gl.bindTexture(gl.TEXTURE_2D, tex);
      const floating = linearLight && floatTargets;
      gl.texImage2D(gl.TEXTURE_2D, 0, floating ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, floating ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (depth) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Incomplete framebuffer');
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    } };
  }
  function bind(p: WebGLProgram, t: WebGLTexture, name: string, unit = 0) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(gl.getUniformLocation(p, name), unit);
  }
  function use(p: WebGLProgram, destination?: ReturnType<typeof target> | null) {
    gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, destination?.frame ?? null);
    gl.viewport(0, 0, destination?.width ?? canvas.width, destination?.height ?? canvas.height);
  }
  function buffer(data: Float32Array) {
    const b = gl.createBuffer(); if (!b) throw Error('Buffer unavailable'); buffers.push(b);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b;
  }
  return { gl, program, texture, target, bind, use, buffer, draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3), dispose() {
    programs.forEach(p => gl.deleteProgram(p)); textures.forEach(t => gl.deleteTexture(t));
    buffers.forEach(b => gl.deleteBuffer(b)); frames.forEach(f => gl.deleteFramebuffer(f)); arrays.forEach(a => gl.deleteVertexArray(a));
    depths.forEach(d => gl.deleteRenderbuffer(d));
  } };
}
