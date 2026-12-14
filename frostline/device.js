// Local-only input detection and rendering budget. No device identifiers are collected.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const presets=['절전','가벼움','균형','선명','높음']
export const graphicsModes=['자동','절전','균형','높음']

export function readDevice(nav,media){
 const coarse=media('(pointer: coarse)').matches
 const precise=media('(pointer: fine)').matches||media('(hover: hover)').matches
 const touch=coarse||(!precise&&Number(nav.maxTouchPoints)>0)
 const cpu=Number(nav.hardwareConcurrency)||0,mem=Number(nav.deviceMemory)||0
 const limited=cpu>0&&cpu<=4||mem>0&&mem<=4
 const small=cpu>0&&cpu<=2||mem>0&&mem<=2
 // Pointer type chooses the initial controls. A touchscreen alone doesn't make a laptop a phone.
 const start=small?0:limited?1:touch?2:cpu>=8?4:3
 return {touch,start,ceiling:small?1:limited?2:touch?3:4}
}

const budgets=[
 // pixel budget, max pixel ratio, shadow resolution, snow particles, software pixels
 [400000,1,0,300,155000],
 [700000,1.22,0,640,220000],
 [1100000,1.48,0,1080,295000],
 [1710000,1.76,1024,1620,365000],
 [2650000,2,1536,2400,450000]
]
export function drawingBudget(tier,software,w,h,dpr){
 const [limit,maxRatio,shadow,particles,canvasLimit]=budgets[tier]
 const pixels=software?canvasLimit:limit
 const ratio=Math.min(dpr||1,maxRatio,Math.sqrt(pixels/Math.max(1,w*h)),4096/Math.max(w,h,1))
 return {ratio,pixels,shadow:software?0:shadow,particles:software?Math.floor(particles*.52):particles}
}

export class PerformanceTuner{
 constructor(device,mode=0){
  this.device=device
  this.software=false
  this.configure(mode)
 }
 configure(mode,software=this.software){
  this.software=!!software
  this.mode=graphicsModes[mode]?Number(mode):0
  this.max=this.software?Math.min(3,this.device.ceiling):this.device.ceiling
  this.tier=this.mode?[0,0,2,4][this.mode]:Math.min(this.max,this.software?1:this.device.start)
  this.reset()
 }
 reset(){
  this.stable=0;this.slow=0;this.clock=0;this.samples=0;this.warmup=1450
 }
 // Measure real frames (including rendering), not the smaller physics steps.
 // Require sustained headroom for a promotion. Ignore hidden-tab gaps and loading.
 sample(ms){
  if(this.mode||!(ms>0)||ms>450)return false
  if(this.warmup>0){this.warmup-=ms;return false}
  this.clock+=Math.min(125,ms);this.samples++
  if(this.clock<1450||this.samples<12)return false
  const mean=this.clock/this.samples
  this.clock=0;this.samples=0
  const target=this.software?33.4:this.device.touch?23.84:20
  this.slow=mean>target*1.18?this.slow+1:0
  this.stable=mean<target*.91?this.stable+1:0
  let level=this.tier
  if(this.slow>=2||mean>target*1.6)level-=mean>target*2.25?2:1
  else if(this.stable>=5)level++
  level=clamp(level,0,this.max)
  if(level===this.tier)return false
  this.tier=level;this.reset()
  return true
 }
}

// Requests pointer lock from the user's Start / Resume gesture. On browsers which
// decline it, plain mouse motion over the canvas still rotates the camera.
export function mouseCamera({doc,canvas,playing,canLock,isTouch,look,onEscape}){
 let pending=false,captured=false,previous=null
 const owns=()=>doc.pointerLockElement===canvas
 function unlock(){
  if(owns())doc.exitPointerLock?.()
  previous=null
 }
 function ready(){
  const was=captured
  pending=false;previous=null;captured=owns()
  if(captured&&!canLock()){unlock();return}
  if(was&&!captured&&playing()&&!isTouch())onEscape()
 }
 function denied(){pending=false;previous=null}
 function request(){
  previous=null
  if(pending||!canLock()||doc.pointerLockElement||!canvas.requestPointerLock)return
  try{
   pending=true
   const result=canvas.requestPointerLock()
   result?.catch(denied)
  }catch{denied()}
 }
 function move(e){
  if(!playing()||isTouch()||e.sourceCapabilities?.firesTouchEvents){previous=null;return}
  if(owns()){
   previous=null
   if(e.movementX||e.movementY)look(e.movementX||0,e.movementY||0,false)
   return
  }
  if(e.target!==canvas||doc.pointerLockElement){previous=null;return}
  const dx=previous?e.clientX-previous.x:e.movementX
  const dy=previous?e.clientY-previous.y:e.movementY
  previous={x:e.clientX,y:e.clientY}
  if(Number.isFinite(dx)&&Number.isFinite(dy)&&(dx||dy))look(dx,dy,false)
 }
 function leave(){previous=null}
 doc.addEventListener('mousemove',move)
 doc.addEventListener('pointerlockchange',ready)
 doc.addEventListener('pointerlockerror',denied)
 canvas.addEventListener('mouseleave',leave)
 return {request,unlock,leave}
}
