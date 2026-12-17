// Orthographic projection of a helix. Depth-sorted segments and a shaded
// cross section keep the front and back of the wire distinct as it turns.
function springMarkup(lab=false) {
  return `<div class="spring ${lab?'large':''}">
    <canvas width="1500" height="770" role="img" aria-label="A spring viewed at an angle"></canvas>
    <div class="controls">
      <button id="play" aria-label="Play rotation" title="Play rotation"><svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M7 4v16l13-8z"/></svg></button>
      <label for="angle">Tilt</label><input id="angle" type="range" min="0" max="90" value="${lab?0:51}" aria-label="Viewing angle in degrees">
      <output for="angle" id="degrees"></output>
      <button id="restore" aria-label="Reset spring" title="Reset spring"><svg viewBox="0 0 24 24"><path d="M4 5v6h6M4 11a8 8 0 1 1 1.5 6"/></svg></button>
    </div></div>`
}
function mountSpring(lab) {
  const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
  const angle=document.querySelector('#angle'), play=document.querySelector('#play')
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos
  const colors=[[52,45,229],[90,34,242],[153,41,237],[223,24,165],[254,44,107],[255,106,46],[255,185,12],[177,226,15],[10,198,155],[17,157,244]]
  function draw(deg) {
    angle.style.setProperty("--at",deg/90*100+"%")
    const a=deg*Math.PI/180, pitch=lab?0:-.20*(1-deg/90)*2
    const turns=lab?Number(document.querySelector('#coils').value):5
    const R=lab?100:102, length=lab?506:562
    const segments=[], N=turns*115
    function point(i) {
      const t=i/N, u=t*tau*turns, z=(t-.5)*length
      const x=z*sin(a)+R*cos(u)*cos(a), y=-R*sin(u)
      return [x*cos(pitch)-y*sin(pitch),x*sin(pitch)+y*cos(pitch),z*cos(a)-R*cos(u)*sin(a),u]
    }
    for(let i=0;i<N;i++)segments.push([point(i),point(i+1),i/N])
    const scale=Math.min(690/(2*Math.max(...segments.map(([p])=>Math.abs(p[0])))+44),361/(2*Math.max(...segments.map(([p])=>Math.abs(p[1])))+35))
    c.clearRect(0,0,1500,770)
    c.save()
    c.translate(750,385)
    c.scale(2*scale,2*scale)
    segments.sort((a,b)=>a[0][2]-b[0][2])
    c.lineCap='round'
    for(const [p,q,t] of segments){
      const j=t*(colors.length-1), k=Math.floor(j)
      const rgb=colors[k].map((v,i)=>v+(colors[k+1][i]-v)*(j-k))
      const lighting=.78-.19*cos(p[3])+.08*sin(p[3])
      const shade=(factor,gloss=0)=>'rgb('+rgb.map(v=>Math.min(255,Math.round(v*factor*lighting*(1-gloss)+255*gloss))).join(',')+')'
      const dx=q[0]-p[0],dy=q[1]-p[1],norm=Math.hypot(dx,dy)||1
      const radius=lab?7:13.5
      const nx=-dy/norm*radius, ny=dx/norm*radius
      const gradient=c.createLinearGradient(p[0]-nx,p[1]-ny,p[0]+nx,p[1]+ny)
      ;[[0,.5,0],[.12,.75,0],[.4,1.14,.04],[.61,1.27,.13],[.73,1.36,.48],[.82,1.25,.12],[.96,.86,0],[1,.65,0]].forEach(([o,b,w])=>gradient.addColorStop(o,shade(b,w)))
      c.strokeStyle=gradient
      c.lineWidth=radius*2
      c.beginPath()
      c.moveTo(p[0],p[1])
      c.lineTo(q[0],q[1])
      c.stroke()
    }
    c.restore()
    document.querySelector('#degrees').value=deg+'°'
    const label=deg===0?'Circle':deg===90?'Sine wave':'Tilted helix'
    canvas.setAttribute('aria-label',label+' at '+deg+' degrees, '+turns+' turns')
    if(lab){
      document.querySelector('#turns').value=turns
      document.querySelector('#shape').textContent=label
      document.querySelector('#explain').textContent=deg===0?'The axis points at you. Each turn traces the same circle. A vertical line through its center meets two heights.':deg===90?'The horizontal position now increases steadily along the spring. Each turn produces one full sine cycle, so you see '+turns+' cycles.': 'Part of the circular motion is still visible horizontally. Watch for two heights at the same horizontal position as you turn the spring.'
    }
  }
  let frame, last, direction=1
  function setPlaying(on) {
    play.title=on?'Pause rotation':'Play rotation'
    play.setAttribute('aria-label',play.title)
    play.querySelector('path').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8z')
    cancelAnimationFrame(frame)
    frame=0
    if(on){last=0;frame=requestAnimationFrame(animate)}
  }
  function animate(t){
    if(!canvas.isConnected)return
    if(t-last>42){
      if(+angle.value>=90)direction=-1
      if(+angle.value<=0)direction=1
      angle.value=+angle.value+direction
      draw(+angle.value)
      last=t
    }
    frame=requestAnimationFrame(animate)
  }
  play.onclick=()=>setPlaying(!frame)
  angle.oninput=()=>{setPlaying(false);draw(+angle.value)}
  document.querySelector('#restore').onclick=()=>{
    angle.value=angle.defaultValue
    if(lab)document.querySelector('#coils').value=5
    angle.oninput()
  }
  if(lab){
    document.querySelector('#coils').oninput=angle.oninput
    document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{angle.value=b.dataset.angle;angle.oninput()})
  }
  draw(+angle.value)
}
