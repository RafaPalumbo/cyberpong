// A quarter-resolution additive layer. Physics and cues remain in the 2D pass.
export function shader(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true})
  if(!gl)return null
  const prog=gl.createProgram()
  function add(type,source){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(prog,sh)
  }
  add(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=.5+.5*p;gl_Position=vec4(p,0.,1.);}')
  add(gl.FRAGMENT_SHADER,`precision mediump float;
    varying vec2 uv;
    uniform float t, pulse, warp;
    uniform vec2 pos;
    void main(){
      vec2 d=(uv-pos)*vec2(2.,1.);
      float r=length(d);
      float wave=sin(64.*r-t*15.+3.*sin(uv.y*42.+t*5.));
      float strip=abs(fract(uv.y*7.+.12*sin(t+uv.x*8.))-.5);
      float bloom=.18/(1.+r*r*460.);
      float field=warp*.11*(wave+1.)*(1.-smoothstep(.0,.5,abs(uv.x-.5)));
      float glitch=pulse*max(0.,1.-strip*21.);
      float alpha=clamp(bloom+field+glitch,0.,.48);
      vec3 light=vec3(.13+.49*warp,.8-.38*warp,1.);
      gl_FragColor=vec4(light*alpha,alpha);
    }`)
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const a=gl.getAttribLocation(prog,'p')
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
  const [t,pulse,warp,pos]=['t','pulse','warp','pos'].map(k=>gl.getUniformLocation(prog,k))
  return f=>{
    const b=f.balls[0]
    gl.uniform1f(t,f.t%120);gl.uniform1f(pulse,f.odFlash+f.red)
    gl.uniform1f(warp,f.well||f.time||f.gravity?1:0)
    gl.uniform2f(pos,b?b.x/960:.5,b?1-b.y/480:.5)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
}

// Local, low-opacity highlights on the 2D court. No second composited
// surface on WebKitGTK and no full-screen fill on graphics context loss.
export function courtLight(ctx,f,tint){
  const b=f.balls[0]
  if(!b)return
  ctx.save()
  const pulse=Math.min(1,(f.odFlash||0)+(f.red||0))
  const radius=38+32*pulse
  ctx.fillStyle=b.od?'#ffac38':tint
  for(let i=3;i>0;i--){
    ctx.globalAlpha=.027+i*.005+pulse*.02
    ctx.beginPath()
    ctx.arc(b.x,b.y,radius*i/3,0,Math.PI*2)
    ctx.fill()
  }
  if(f.well||f.time||f.gravity){
    ctx.strokeStyle=tint;ctx.lineWidth=2
    for(let i=0;i<4;i++){
      const t=(f.t*.68+i*.25)%1
      ctx.globalAlpha=.16*(1-t)
      ctx.beginPath()
      ctx.arc(b.x,b.y,27+t*106,0,Math.PI*2)
      ctx.stroke()
    }
  }
  ctx.restore()
}
