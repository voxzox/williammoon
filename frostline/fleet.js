import * as T from './assets/three.module.min.js'
import {garage,operations} from './routes.js'
import {expanse} from './expanse.js'
import {makeWorkshop} from './vehicles.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pi=Math.PI,tau=2*pi
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const angle=v=>Math.atan2(Math.sin(v),Math.cos(v))
const ease=(v,w,k,dt)=>w+(v-w)*Math.exp(-dt*k)
const start={x:0,z:510,y:0}

export function createFleet(index,chosen,K){
 const {P,world,cam,sky,sun,renderer,news,audio,ding,$,V,G,M,Y,B,E,ring,glow,plane,batch,gradient}=K
 const mission=operations[index],{free,steps}=mission,startRide=free?chosen:mission.ride
 const land=expanse(index,mission,K),shop=makeWorkshop(K)
 let ride=startRide,spec=garage[ride],current
 const fleet=[],pilots=[],pool=[],bursts=[],vapor=[],bots=[],items=[],rings=[]
 const jetFlight=mission.ride===1,bridge=index===2
 const state={startRide,snow:land.snow,reset,step,look,action,dispose,clear,stage:0,kills:0,hp:100,aboard:true,ride,
  get target(){return objective()},get bearing(){return heading},get speed(){return speed},get stock(){return missiles},get enemies(){return bots.filter(e=>e.alive).length}}
 let heading=0,pan=0,tilt=0,idle=0,manual=0,clock=0,view=0,speed=0,bank=0,climb=0,energy=1,boost=false,windup=0
 let missiles=6,recharge=0,shotTimer=0,burstTimer=0,tapRocket=false,hit=0,flash=0,recover=0,immunity=0,impact=0,chime=0
 let progress=0,goal,point,from,wave=0,timeout=0,nearest=null,aim=null,convoyZ=0,pods=0
 let eternal=false,easy=false,touch=false,started=false,finished=false,turning=0,engine=0,smoke=0
 const keysLabel=()=>touch?'왼쪽 패드로 이동  ·  오른쪽 화면을 밀어 시점 조절':'W 가속  ·  A D 방향  ·  S 감속  ·  마우스 시점'
 const sides=[-1,1],cyan=M(0x62eeff,'lit'),gold=M(0xffb12e,'lit'),red=M(0xff5579,'lit')
 const color=mission.ride===5?0x73f9ff:0xffa72d
 const group=G(world)
 // The garage exists physically in free roam. Each vehicle keeps its parking position.
 const places=[0,-37,17,139,-55,-18,34]
 if(free&&chosen!==3)[places[chosen],places[0]]=[places[0],places[chosen]]
 const shade=new T.MeshBasicMaterial({color:0x071a27,map:gradient(true),transparent:true,depthWrite:false,opacity:.85})
 for(let j of (free?[0,1,2,3,4,5,6]:[ride])){
  let unit=shop.model(j),sx=free?places[j]:0
  group.add(unit.g)
  const shadow=plane(group,0,.18,0,garage[j].cam*1.08,garage[j].cam*1.39,shade,-pi/2)
  Object.assign(unit,{j,angle:0,spawn:sx,shadow})
  fleet.push(unit)
 }
 if(bridge||jetFlight){
  let one=shop.model(bridge?2:1,true)
  for(let j=0;j<(bridge?3:2);j++){
   let a=j?one.g.clone():one.g
   group.add(a);pilots.push(a)
  }
 }
 const marker=G(group),aerial=!!spec.air
 function arch(parent,r,air){
  ring(parent,0,0,0,r,r*.029,M(color,'lit'),false,44)
  ring(parent,0,0,.05,r*1.055,r*.012,M(0xffefb7,'lit'),false,44)
  for(let j=0;j<12;j++){
   let a=tau*j/12
   B(parent,Math.sin(a)*r,Math.cos(a)*r,.15,r*.123,r*.058,.23,j%3?gold:cyan).rotation.z=-a
  }
  if(!air)for(let s of sides){
   B(parent,s*r,-.7,0,.49,5,.69,0x2d4356)
   B(parent,s*r,1.89,0,.51,2,.7,gold)
   glow(parent,s*r,2,0,4,color,.95)
  }
  batch(parent)
 }
 const hoop=G(marker),zone=G(marker)
 arch(hoop,aerial?22:10,aerial)
 ring(zone,0,0,0,22,.37,cyan,true,48)
 ring(zone,0,0,0,20,.14,gold,true,48)
 for(let j=0;j<12;j++)B(zone,22*Math.cos(tau*j/12),1.2,22*Math.sin(tau*j/12),.45,2.4,.45,gold)
 batch(zone)
 if(free){
  for(let k=0;k<13;k++){
   let a=k*tau/13,b=G(group)
   b.position.set(306*Math.cos(a),k%3===2?59:.7,410*Math.sin(a))
   b.rotation.y=-a
   arch(b,k%3===2?18:10,k%3===2)
   rings.push(b)
  }
 }
 for(let j=0;j<5;j++){
  let q=G(group)
  ring(q,0,0,0,2.4,.15,cyan,false,16)
  B(q,0,0,0,1.95,2.8,1.6,0xdb681b,'iron',.19)
  for(let s of sides)B(q,0,.82*s,0,2.04,.26,1.65,gold)
  B(q,0,0,.82,1,.26,.11,cyan);B(q,0,0,.82,.25,1,.11,cyan)
  glow(q,0,0,0,8,0xffab31,.89,true)
  items.push(batch(q))
 }
 let drone=shop.enemy(false),hasBoss=steps.some(g=>g.type==='boss')
 for(let j=0;j<=(free?11:9);j++){
  let big=hasBoss&&j===9,g=big?shop.enemy(true,index===6):j===0?drone:drone.clone()
  group.add(g);g.visible=false
  bots.push({g,big,alive:false,j,center:V(),size:big?index===6?12:24:aerial||free?4.7:2.7})
 }
 // Recycle geometry, even in an unlimited free-roam session.
 for(let j=0;j<60;j++){
  let side=j<22?0:j<33?1:2,o=G(group)
  if(side===1){
   Y(o,0,0,0,.27,2.65,0xe4f7ff,'z',7)
   Y(o,0,0,2.29,.31,3.24,gold,'z',7,.04)
   glow(o,0,0,1.18,5,0xffb143,.92,true)
  }else{
   E(o,0,0,0,side?.29:.14,side?.29:.14,side?1.01:1.77,side?red:cyan,6)
   glow(o,0,0,0,side?3.2:1.67,side?0xff274c:0x34f0ff,.8,true)
  }
  o.visible=false;pool.push({side,o:batch(o),v:V(),time:0})
 }
 for(let j=0;j<16;j++){
  let o=G(group)
  glow(o,0,.4,0,9,0xff8c31,1,true)
  ring(o,0,0,0,1.7,.083,gold,true,14)
  for(let n=0;n<7;n++){
   let a=n*2.4
   B(o,Math.cos(a)*1.29,Math.sin(a)*1.32,Math.cos(a*2)*1.75,.21,.7,.23,n%2?gold:red).rotation.z=-a
  }
  o.visible=false;bursts.push({o:batch(o),time:0})
 }
 for(let j=0;j<(renderer.software?16:40);j++){
  let o=glow(group,0,0,0,1,0xcbecff,.3,true);o.visible=false;vapor.push({o,time:0})
 }
 function burst(p,r=1){
  let b=bursts.find(e=>!e.o.visible)||bursts[0]
  b.time=b.max=.32+Math.min(.56,r*.06);b.r=r;b.o.position.copy(p);b.o.visible=true;b.o.scale.setScalar(.1)
  audio(r>1?570:1150,Math.min(.73,.14+r*.093),.23+r*.05,'n')
 }
 function puff(p,r){
  let b=vapor.find(e=>!e.o.visible)
  if(!b)return
  b.time=b.max=.55;b.r=r;b.o.visible=true;b.o.position.copy(p);b.o.scale.setScalar(r);b.o.material.opacity=.42
 }
 function activate(n){
  current=fleet.find(f=>f.j===n);spec=garage[n];ride=state.ride=n
  started=false;manual=0;turning=0;state.aboard=true;heading=current.angle;P.copy(current.g.position);pan=tilt=climb=bank=speed=0
  if(ride===5)P.y=0
  document.body.classList.toggle('flying',!!spec.air)
  document.body.classList.toggle('walking',false)
 }
 function reset(k=0,isTouch=false){
  touch=isTouch
  textCache={}
  clock=manual=idle=progress=wave=timeout=pods=turning=engine=smoke=windup=0
  boost=finished=started=false
  energy=1;missiles=6;shotTimer=burstTimer=recharge=hit=flash=recover=impact=chime=0;immunity=4
  state.hp=100;state.kills=0;view=0;clear()
  for(let u of fleet){u.g.visible=true;u.g.position.set(u.spawn,0,510);u.g.rotation.set(0,0,0);u.angle=0}
  for(let o of [...pool,...bursts,...vapor]){o.o.visible=false;o.time=0}
  for(let f of rings)f.visible=true
  activate(startRide)
  if(!free&&k){
   let prev=steps[k-1]
   P.set(prev.x,prev.y,prev.z)
   heading=bearing(P,steps[k])
  }
  cam.far=2100;cam.near=.12;cam.updateProjectionMatrix()
  begin(k)
  if(free)spawn(10,false,true)
  syncModel(0);camera(0)
  news(k?'체크포인트에서 재개':keysLabel(),3.2)
 }
 function spawn(n,big=false,roam=false){
  for(let j=0;j<n;j++){
   let b=bots[big?9:j],a=j*2.399
   let r=roam?132+(j%3)*54:big?0:aerial?49+j*2:22+j*2
   b.alive=b.g.visible=true
   let x=roam?Math.sin(a)*r:goal.x+Math.sin(a)*r,z=roam?87+Math.cos(a)*r:goal.z+Math.cos(a)*r
   if(bridge&&!roam)x=clamp(x,-18,18)
   let y=big?goal.y:roam?8+j%4*5:Math.max(7,goal.y+5)+(j%3)*(aerial?7:3)
   b.center.set(x,y,z)
   b.g.position.copy(b.center);b.g.scale.setScalar(big?index===7?1.39:1:aerial||roam?1.7:1)
   b.hp=b.max=big?(index===7?2560:1610):aerial?92:74
   b.next=1.6+j*.33;b.pulse=0
  }
 }
 function begin(k){
  wave=0
  state.stage=k;goal=steps[k];from=steps[k-1]||start
  progress=timeout=0;convoyZ=from.z
  marker.visible=!free
  point=V(goal.x,goal.y||2.28,goal.z)
  marker.position.copy(point)
  marker.rotation.y=-bearing(from,goal)
  hoop.visible=goal.type==='gate'
  zone.visible=goal.type==='hold'||goal.type==='escort'
  if(zone.visible&&!aerial)marker.position.y=.24
  for(let b of bots){b.alive=b.g.visible=false}
  for(let b of pool){b.o.visible=false;b.time=0}
  for(let [j,o] of items.entries()){
   o.visible=goal.type==='collect'&&j<goal.n
   if(o.visible){
    let a=bearing(from,goal),l=(j-(goal.n-1)/2)*29,r=Math.sin(j*1.87)*13
    o.position.set(goal.x+l*Math.sin(a)+r*Math.cos(a),2.42,goal.z-l*Math.cos(a)+r*Math.sin(a))
   }
  }
  if(['fight','escort','boss','hold'].includes(goal.type))spawn(goal.type==='boss'?1:goal.type==='hold'?(index===4?3:5):goal.n,goal.type==='boss')
  if(k){
   state.hp=Math.min(100,state.hp+24);energy=1;missiles=6;recharge=0;immunity=2
   ding();news(goal.type==='fight'||goal.type==='boss'?(touch?'사격 또는 미사일 버튼을 누르세요':'좌클릭으로 연사  ·  Q 또는 우클릭으로 미사일 발사'):'체크포인트 저장  ·  보급 완료',2.27)
  }
 }
 function closest(list,get){
  let best=null,d=Infinity
  for(let o of list){let p=get(o);if(p){let q=p.distanceToSquared(P);if(q<d){d=q;best=o}}}
  return best
 }
 function objective(){
  if(!state.aboard)return nearest?.g.position||current.g.position
  if(free){
   let b=closest(bots,b=>b.alive&&b.g.position)
   return b?.g.position||closest(rings,o=>o.visible&&o.position)?.position||point
  }
  if(goal.type==='collect')return closest(items,o=>o.visible&&o.position)?.position||point
  if(goal.type==='fight'||goal.type==='boss'||goal.type==='escort'&&flat(P,point)<40)
   return closest(bots,b=>b.alive&&b.g.position)?.g.position||point
  return point
 }
 function clear(){tapRocket=false}
 function look(dx,dy,finger,sens){
  let a=sens*(finger?4.3/Math.max(500,globalThis.innerWidth||720):.0026)
  if(state.aboard){pan=angle(pan+dx*a);tilt=clamp(tilt-dy*a,-.76,.74);idle=1.45}
  else{heading=angle(heading+dx*a);tilt=clamp(tilt-dy*a,-1.32,1.32)}
 }
 function action(code){
  if(code==='KeyQ')tapRocket=true
  if(code==='KeyC'&&state.aboard){view=(view+1)%3;pan=tilt=0;news(['추적 시점','근접 시점','운전석 시점'][view],1)}
  if(code==='KeyR'){
   pan=tilt=manual=0
   if(free){
    if(!state.aboard)activate(current.j)
    P.set(current.spawn,0,510);heading=bank=climb=speed=turning=0;started=false;state.hp=100;missiles=6;energy=1
    news('훈련장으로 복귀했습니다',1.7)
   }else{
    if(!state.aboard)activate(current.j)
    heading=bearing(P,objective());speed=0;news('목표 방향으로 정렬',1)
   }
  }
 }
 function change(){
  if(state.aboard){
   if(spec.air&&P.y>2.8){manual=free?1e6:2;news(touch?'하강 버튼으로 착륙한 후 내리세요':'X로 착륙한 후 E로 내리세요',2);return}
   current.angle=heading;current.g.position.copy(P);current.g.position.y=ride===5?.49:0
   current.g.visible=true;state.aboard=false;view=speed=climb=tilt=pan=0
   let r=ride===1?7.7:ride===4?6:3.7
   P.addScaledVector(V(Math.cos(heading),0,Math.sin(heading)),r)
   P.y=0;heading-=pi/2;nearest=current
   document.body.classList.toggle('flying',false);document.body.classList.toggle('walking',true)
   news(free?'다른 탈것 옆으로 이동해 탑승하세요':'가까이 다가가 다시 탑승하세요',2)
  }else{
   nearest=closest(fleet,u=>u.g.position)
   if(flat(P,nearest.g.position)>(nearest.j===1?12:9)){news('탈것에 더 가까이 가세요',1.3);return}
   activate(nearest.j);news(spec.name+'  ·  '+spec.label+' 탑승',1.4);ding()
  }
 }

 function damage(amount){
  if(eternal||immunity>0||state.hp<=0)return
  state.hp=Math.max(0,state.hp-amount*(easy?.57:1)*(state.aboard?125/spec.armor:1))
  flash=.87;recover=4.2;audio(160,.42,.3,'n')
 }
 function move(dt,keys,joy){
  const down=(...k)=>Number(k.some(v=>keys.has(v)))
  let throttle=clamp(down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-joy.y,-1,1)
  let steer=clamp(down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x,-1,1)
  let sprint=down('ShiftLeft','ShiftRight'),old=P.clone()
  if(!state.aboard){
   let v=(sprint?14:8.7)*dt/Math.max(1,Math.hypot(throttle,steer))
   P.x+=(Math.sin(heading)*throttle+Math.cos(heading)*steer)*v
   P.z+=(Math.sin(heading)*steer-Math.cos(heading)*throttle)*v
   P.y=0;boost=false;nearest=closest(fleet,u=>u.g.position)
  }else{
   if(throttle||steer)started=true
   idle-=dt
   if(idle<0&&(steer||Math.abs(speed)>2)){pan=ease(pan,0,3.9,dt);tilt=ease(tilt,0,3.9,dt)}
   let lift=down('Space','KeyI')-down('KeyX','ControlLeft','ControlRight','KeyK')
   boost=!!(sprint&&windup<=0&&energy>.005&&throttle>0)
   energy=clamp(energy+(boost?-.286:.144)*dt,0,1)
   if(energy===0)windup=2
   let desired=spec.speed*throttle*(throttle<0?.42:boost?1.54:1)
   let rate=throttle===0?3.6:throttle*speed<0?5.4:2.25
   speed=ease(speed,desired,rate,dt)
   if(Math.abs(speed)<.034)speed=0
   turning=ease(turning,steer,12,dt)
   heading=angle(heading+turning*spec.turn*dt*(Math.abs(speed)<spec.speed*.45?1.33:1))
   bank=ease(bank,-turning*(spec.air?.47:ride===5?.23:ride===3?.19:.071)*clamp(Math.abs(speed)/spec.speed,.25,1),5.7,dt)
   if(spec.air){
    if(lift){manual=free?1e6:2.1;started=true}
    let target=free?(started?49:0):goal.y
    let auto=manual<=0&&started
    let dy=lift*(ride===1?54:32)
    if(auto)dy=clamp((target-P.y)*2.14,-39,46)
    climb=ease(climb,dy,lift?7:5.6,dt)
    P.y=clamp(P.y+climb*dt,0,213)
    if(P.y===0&&climb<0||P.y===213&&climb>0)climb=0
   }
   P.x+=Math.sin(heading)*speed*dt;P.z-=Math.cos(heading)*speed*dt
   if(!free&&goal.type==='hold'&&flat(P,point)<14&&Math.abs(speed)>28)speed*=.94
  }
  let edge=540,left=-edge,right=edge
  if(bridge&&Math.abs(P.z)<310){left=-21;right=21}
  if(bridge&&Math.abs(P.z)>=310){left=-121;right=121}
  if(free&&state.aboard&&!spec.air&&ride!==5){if(ride===3)left=104;else right=98}
  let x=P.x,z=P.z
  P.x=clamp(x,left,right);P.z=clamp(z,-651,646)
  if(x!==P.x||z!==P.z){
   if(chime<=0){news(free&&x>90&&x<110?'빙해에서는 고속정이나 호버크래프트를 이용하세요':'작전 구역 경계  ·  방향을 바꾸세요',1.46);chime=2.6}
   speed*=.69
  }
  for(let w of land.walls){
   let radius=state.aboard?1.43:.33
   if(P.y>w.h+.1||Math.abs(P.x-w.x)>w.w+radius||Math.abs(P.z-w.z)>w.d+radius)continue
   if(state.aboard&&spec.air&&old.y>w.h-.9){P.y=w.h+.27;climb=Math.max(0,climb);continue}
   if(Math.abs(old.x-w.x)>=w.w+radius)P.x=old.x
   else if(Math.abs(old.z-w.z)>=w.d+radius)P.z=old.z
   else if(Math.abs(P.x-w.x)-w.w>Math.abs(P.z-w.z)-w.d)P.x=w.x+(P.x<w.x?-1:1)*(w.w+radius+.1)
   else P.z=w.z+(P.z<w.z?-1:1)*(w.d+radius+.1)
   if(Math.abs(speed)>17&&impact<=0){damage(7);impact=1.1;audio(320,.31,.18,'n');news(touch?'후진하거나 정렬을 누르세요':'후진하거나 R로 방향 정렬',1.4)}
   speed*=-.1
  }
 }
 function syncModel(dt){
  const ratio=Math.abs(speed)/spec.speed
  let bob=ride===5?.54+.14*Math.sin(clock*3.3):ride===3?.11*Math.sin(clock*3):0
  if(state.aboard){
   current.angle=heading
   current.g.position.copy(P);current.g.position.y+=bob
   current.g.rotation.set(spec.air?clamp(climb*.008,-.27,.32)-(ride===4?.165*ratio:0):.013*ratio*Math.sin(clock*16),-heading,bank,'YXZ')
   current.g.visible=view!==2
   current.animate(dt,ratio,boost)
   if((Math.abs(speed)>9||spec.air)&&engine<=0){
    engine=.126
    let f=(ride===1?109:ride===4?39:64)*(1+ratio*.77)
    audio(f,.075,.267,'triangle',0,f*.96)
    if(boost||spec.air)audio(340+ratio*330,.11,.31,'n')
   }
   if(ratio>.24&&smoke<=0&&view!==2){
    smoke=.051
    let dir=V(Math.sin(heading),0,-Math.cos(heading)),right=V(Math.cos(heading),0,Math.sin(heading))
    for(let s of sides){
     let d=ride===1?7.55:ride===4?2.2:1.14
     if(!spec.air||ride===1&&ratio>.72){
      let q=P.clone().addScaledVector(dir,-spec.cam*.238).addScaledVector(right,s*d)
      q.y+=spec.air?1.23:.4;puff(q,spec.air?.56:ride===3?2.56:1.35)
     }
    }
   }
  }
  for(let u of fleet){
   let p=u.g.position
   u.shadow.position.set(p.x,.16,p.z);u.shadow.rotation.set(-pi/2,-u.angle,0,'YXZ')
   u.shadow.visible=p.y<14
  }
  for(let [j,p] of pilots.entries()){
   if(bridge){
    let z=goal.type==='escort'?convoyZ:clamp(P.z+7,-570,501)
    p.position.set((j%2?1:-1)*8,0,z+15*j);p.rotation.y=0
   }else{
    let side=j?1:-1,d=26+Math.sin(clock*.44+j)*14,w=26+Math.sin(clock*.36+j)*6
    p.position.set(P.x+Math.sin(heading)*d+Math.cos(heading)*side*w,P.y+5+Math.sin(clock*1.2+j)*3,P.z-Math.cos(heading)*d+Math.sin(heading)*side*w)
    p.rotation.set(climb*.006,-heading,bank+Math.sin(clock*1.45+j)*.087,'YXZ')
   }
  }
 }
 function camera(dt){
  let foot=!state.aboard,nose=view===2,air=spec.air,asp=cam.aspect
  let distance=foot||nose?0:spec.cam*(view===1?.695:1)*Math.max(1,Math.min(1.79,1/asp))
  let pitch=foot?tilt:nose?tilt-.062:tilt-(air?.223:.238)
  let a=heading+pan
  let height=foot?1.72:nose?spec.seat:distance*(air?.49:.5)+spec.seat*.65
  let out=distance*Math.cos(tilt)
  cam.position.set(P.x-Math.sin(a)*out,P.y+Math.max(.93,height-Math.sin(tilt)*distance),P.z+Math.cos(a)*out)
  cam.rotation.set(pitch,-a,(foot?0:bank*(nose?.55:.096)),'YXZ')
  let fov=(foot?73:nose?78:asp<.95?81:68)+Math.min(8,Math.abs(speed)/spec.speed*4)+(boost?6.4:0)
  cam.fov=dt?ease(cam.fov,fov,5.1,dt):fov
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  sun.position.set(P.x-23,P.y+39,P.z-17);sun.target.position.copy(P)
  sun.shadow.needsUpdate=sun.castShadow
 }
 function drones(dt){
  aim=null
  let best=Infinity,dir=V(Math.sin(heading+pan)*Math.cos(tilt),Math.sin(tilt),-Math.cos(heading+pan)*Math.cos(tilt))
  for(let b of bots){
   if(!b.alive)continue
   let p=b.g.position,a=clock*(b.big?.36:.66)+b.j*2.41
   b.pulse=Math.max(0,b.pulse-dt)
   if(b.big){
    b.g.rotation.y=index===6?pi-bearing(p,P):a
    p.y=b.center.y+Math.sin(a*3)*(index===6?.67:3.12)
   }else{
    let r=aerial?16:6
    p.set(b.center.x+Math.sin(a)*r,b.center.y+Math.sin(a*2.52)*2.61,b.center.z+Math.cos(a)*r)
    b.g.rotation.set(-.13,pi-bearing(p,P),Math.cos(a)*.29,'YXZ')
   }
   b.g.scale.setScalar((b.big?index===7?1.39:1:aerial||free?1.7:1)*(b.pulse>0?.936:1))
   let u=p.clone().sub(P),d=u.length(),dot=dir.dot(u.normalize())
   if(d<(aerial||free?329:235)&&(dot>.24||d<(aerial?128:64))){
    let score=d*(1.26-.58*dot)
    if(score<best){best=score;aim=b}
   }
   if(d<(aerial?213:124)&&!free){
    b.next-=dt
    if(b.next<=0){
     b.next=b.big?1.13:2.67+(b.j%4)*.58
     fireOrb(2,p,P.clone().add(V(0,state.aboard?spec.seat*.5:1,0)),null,b.big?16:8)
    }
   }
  }
 }
 function fireOrb(side,src,dest,b,amount){
  let f=pool.find(q=>q.side===side&&!q.o.visible)
  if(!f)return
  f.o.visible=true;f.time=side===2?4.6:2.36;f.o.position.copy(src)
  f.v.copy(dest).sub(src).normalize()
  f.speed=side===2?(aerial?85:48):side===1?219:341
  f.v.multiplyScalar(f.speed);f.lock=b;f.amount=amount
  if(side===1)f.v.y+=23
  f.o.quaternion.setFromUnitVectors(V(0,0,-1),f.v.clone().normalize())
 }
 function attack(rocket){
  const a=heading+pan,dir=V(Math.sin(a)*Math.cos(tilt),Math.sin(tilt),-Math.cos(a)*Math.cos(tilt))
  let src=P.clone().addScaledVector(dir,state.aboard?spec.cam*.24:.8)
  let dx=(rocket?(ride===1?3.4:1.57):state.aboard?.76:.24)*(missiles%2&&rocket?-1:1)
  src.x+=Math.cos(a)*dx;src.z+=Math.sin(a)*dx;src.y+=state.aboard?spec.seat*.85:1.46
  let target=aim?.g.position||src.clone().addScaledVector(dir,420)
  fireOrb(rocket?1:0,src,target,aim,rocket?263:state.aboard?spec.power:16)
  if(rocket){
   missiles--;burstTimer=.39;audio(880,.41,.36,'n',0,2930);audio(171,.35,.43,'triangle',0,546)
  }else{
   shotTimer=state.aboard?spec.rate:.184
   audio(620-ride*41,.16,.12,'triangle',0,110);audio(1620,.17,.128,'n')
  }
 }
 function harm(b,n){
  if(!b.alive)return
  b.hp-=n;b.pulse=.059;hit=.129
  if(b.hp>0)return
  b.alive=b.g.visible=false
  burst(b.g.position,b.big?8:1.79)
  if(b.big)for(let k=0;k<6;k++)burst(b.g.position.clone().add(V(14*Math.sin(k),Math.random()*9,14*Math.cos(k))),4)
  state.kills++;state.hp=Math.min(100,state.hp+(easy?5:2))
 }
 function particles(dt){
  for(let f of pool){
   if(!f.o.visible)continue
   let p=f.o.position,lock=f.lock
   if(lock?.alive){
    let v=lock.g.position.clone().sub(p).normalize().multiplyScalar(f.speed)
    if(f.side===1)f.v.lerp(v,Math.min(1,dt*13))
    else f.v.copy(v)
    f.o.quaternion.setFromUnitVectors(V(0,0,-1),f.v.clone().normalize())
   }
   let end=p.clone().addScaledVector(f.v,dt),line=new T.Line3(p,end)
   let touched=(q,r)=>line.closestPointToPoint(q,true,V()).distanceToSquared(q)<r*r
   if(f.side===2){
    let q=P.clone();q.y+=state.aboard?spec.seat*.5:1
    if(touched(q,state.aboard?2.78:1.38)){damage(f.amount);burst(end,.58);f.time=0}
   }else{
    for(let b of bots){
     if(!b.alive||!touched(b.g.position,b.size+(f.side?.91:.46)))continue
     harm(b,f.amount);f.time=0
     if(f.side===1){
      burst(end,2.31)
      for(let other of bots)if(other!==b&&other.alive&&other.g.position.distanceTo(end)<23)harm(other,121)
     }else if(b.alive)burst(end,.53)
     break
    }
   }
   p.copy(end);f.time-=dt
   if(f.time<=0||p.y<-.2){if(p.y<-.2&&f.side===1)burst(p,1.7);f.o.visible=false}
   else if(f.side===1)puff(p,1.6)
  }
  for(let b of bursts)if(b.o.visible){
   b.time-=dt;let a=1-b.time/b.max
   b.o.scale.setScalar(.15+Math.sin(a*pi)*b.r);b.o.rotation.y+=dt*1.58
   if(b.time<=0)b.o.visible=false
  }
  for(let b of vapor)if(b.o.visible){
   b.time-=dt;b.o.position.y+=dt*1.51;b.o.material.opacity=clamp(b.time/b.max*.39,0,.39)
   b.o.scale.setScalar(b.r*(3.23-2*b.time/b.max));if(b.time<=0)b.o.visible=false
  }
 }

 function advance(dt){
  if(!state.aboard||finished)return
  if(free){
   for(let o of rings)if(o.visible&&P.distanceTo(o.position)<(o.position.y>10?19:11)){
    o.visible=false;energy=1;missiles=6;pods++;ding();news('보너스 고리  +1  ·  가속 충전',1.3)
   }
   if(!rings.some(o=>o.visible))for(let o of rings)o.visible=true
   if(state.enemies===0){
    timeout+=dt
    if(timeout>2.4){spawn(10,false,true);timeout=0;news('훈련 드론 재등장',1.6)}
   }
   return
  }
  let d=flat(P,point),ok=false,vertical=Math.abs(P.y-goal.y)
  const left=state.enemies
  if(goal.type==='gate')ok=d<(aerial?23:11.4)&&vertical<(aerial?22:7)
  if(goal.type==='collect'){
   for(let [j,o] of items.entries())if(o.visible){
    o.rotation.y=clock*1.84+j;o.position.y=2.75+Math.sin(clock*2.1+j)*.59
    if(flat(P,o.position)<12){
     progress++;o.visible=false;ding();energy=1;state.hp=Math.min(100,state.hp+12)
     news((index===3?'구조 완료':'회수 완료')+'  '+progress+' / '+goal.n,1.1)
    }
   }
   ok=progress>=goal.n
  }
  if(goal.type==='hold'){
   if(d<23&&vertical<22)progress+=dt
   ok=progress>=goal.n
  }
  if(goal.type==='escort'){
   if(Math.abs(P.z-convoyZ)<115||P.z<convoyZ)convoyZ=Math.max(goal.z,convoyZ-dt*(left?20:32))
   progress=clamp((from.z-convoyZ)/(from.z-goal.z),0,1)
   ok=!left&&progress>=1&&P.z<goal.z+41
  }
  if(goal.type==='fight'&&left===0){
   if(wave===0&&(jetFlight||index===6||index===2)){
    wave++
    spawn(goal.n)
    for(let b of bots)if(b.alive){
     b.center.x+=bridge?0:jetFlight?37:-28;b.center.z+=jetFlight?-33:19
     b.g.position.copy(b.center);b.next+=.56
    }
    news('두 번째 드론 편대 접근  ·  미사일 재충전',2.1)
    missiles=6;recharge=0;ding()
   }else ok=true
  }
  if(goal.type==='boss')ok=left===0
  if(ok){
   if(state.stage+1>=steps.length){finished=true;return}
   begin(state.stage+1)
  }
 }
 function radar(target){
  let c=$('radar').getContext('2d'),a=heading+pan
  c.clearRect(0,0,240,240)
  c.save();c.translate(120,120)
  c.lineWidth=1.6;c.strokeStyle='#bdeaff57'
  for(let r of [55,111]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
  c.beginPath();c.moveTo(-108,0);c.lineTo(108,0);c.moveTo(0,-108);c.lineTo(0,108);c.stroke()
  c.fillStyle='#71e8ff1a';c.beginPath();c.moveTo(0,0);c.arc(0,0,110,-2.31,-.83);c.fill()
  let scale=aerial||free?.43:.72
  function dot(q,r,color,edge=false){
   if(!q)return
   let u=(q.x-P.x)*scale,v=(q.z-P.z)*scale,l=Math.hypot(u,v)
   if(!edge&&l>107)return
   let k=Math.min(1,104/Math.max(.1,l)),x=(u*Math.cos(a)+v*Math.sin(a))*k,y=(v*Math.cos(a)-u*Math.sin(a))*k
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  for(let u of fleet)if(u!==current||!state.aboard)dot(u.g.position,5,'#66e7ff')
  for(let b of bots)if(b.alive)dot(b.g.position,b.big?10:5.3,'#ff5077')
  for(let o of [...items,...rings])if(o.visible)dot(o.position,4.6,'#ffd475')
  for(let o of pilots)dot(o.position,4,'#6affe2')
  dot(target,7,'#ffac32',true)
  c.fillStyle='#fff';c.beginPath();c.moveTo(0,-11);c.lineTo(9,9);c.lineTo(0,5);c.lineTo(-9,9);c.fill()
  c.restore()
 }
 function project(el,pt,above=0,offscreen=true){
  let q=pt.clone();q.y+=above
  let r=q.clone().sub(cam.position).applyQuaternion(cam.quaternion.clone().invert())
  q.project(cam)
  let out=r.z>=0||Math.abs(q.x)>.88||Math.abs(q.y)>.8
  let x=r.z>=0?r.x>0?94:6:clamp(50+50*q.x,6,94)
  el.style.left=x+'%';el.style.top=clamp(r.z>=0?45:50-50*q.y,14,79)+'%'
  el.style.opacity=out&&!offscreen?0:1
  return out?(x>50?'▶':'◀'):''
 }
 let textCache={}
 function print(id,s){
  if(textCache[id]!==s){$(id).textContent=s;textCache[id]=s}
 }
 function hud(){
  const aboard=state.aboard,goalPoint=objective(),d=Math.round(goalPoint.distanceTo(P)),left=state.enemies
  let detail='',ratio=0,near=flat(P,point)<23&&Math.abs(P.y-goal.y)<22
  if(goal.type==='hold'){detail='  '+Math.floor(progress)+' / '+goal.n+'초';ratio=progress/goal.n}
  if(goal.type==='collect'){detail='  '+progress+' / '+goal.n;ratio=progress/goal.n}
  if(goal.type==='fight'){
   let count=goal.n*(jetFlight||index===6||index===2?2:1),done=goal.n*(wave+1)-left
   detail='  '+done+' / '+count;ratio=done/count
  }
  if(goal.type==='escort'){detail='  '+Math.floor(progress*100)+'%  ·  드론 '+left;ratio=progress}
  if(goal.type==='boss'){let boss=bots[9];detail='  '+Math.ceil(Math.max(0,boss.hp)/boss.max*100)+'%';ratio=1-boss.hp/boss.max}
  let task=free?'고리 '+pods+'  ·  드론 '+state.kills:goal.task+detail
  print('task',task)
  print('sector',free?'FREE ROAM    /    '+spec.name:String(index+7).padStart(2,'0')+'   '+mission.code+'      '+(state.stage+1)+' / '+steps.length)
  $('meterFill').style.width=(free?energy:(state.stage+ratio)/steps.length)*100+'%'
  let el=$('target'),symbol=project(el,goalPoint,aboard?(goal.type==='gate'?aerial?27:12:goal.type==='boss'?25:8):5)
  if(aboard&&((goal.type==='hold'&&near)||d<6))el.style.opacity=0
  print('meters',symbol+' '+d+' m')
  if(aim){
   let edge=project($('sight'),aim.g.position,0,false)
   print('lockDist',(aim.big?'BOSS':'LOCK')+'  '+Math.round(aim.g.position.distanceTo(P))+' m')
   if(!edge&&goalPoint===aim.g.position)el.style.opacity=0
   if(!edge&&aim.g.position.distanceTo(P)<4)$('sight').style.opacity=0
  }else $('sight').style.opacity=0
  let msg=''
  if(!aboard)msg=(nearest?garage[nearest.j].label:'')+'  ·  '+(flat(P,goalPoint)<(nearest?.j===1?12:9)?touch?'탑승 버튼':'E 탑승':'탈것으로 이동')
  else if(goal.type==='hold'&&near)msg=index===4?'구조 중  ·  이곳에서 대기':'연결 중  ·  구역 안에서 대기'
  else if(goal.type==='escort'&&flat(P,point)<35&&!left)msg='수송대 도착 대기'
  else if(!free&&goal.type==='gate'&&flat(P,point)<30&&Math.abs(P.y-goal.y)>21)msg=goal.y>P.y?'▲  상승':'▼  하강'
  print('prompt',msg);$('prompt').style.opacity=msg?1:0
  print('hp',eternal?'∞':Math.ceil(state.hp))
  $('bar').style.width=state.hp+'%';$('bar').style.background=eternal?'#ffaf4e':state.hp<35?'#ff5544':'#fff'
  $('wound').style.opacity=Math.max(flash,state.hp<30?.25:0)
  $('hit').style.opacity=clamp(hit*11,0,1)
  document.body.classList.toggle('cockpit',aboard&&view===2)
  print('vehicle',aboard?spec.label+'  /  '+spec.name:'도보  /  PILOT')
  print('speed',Math.round(Math.abs(speed)*3.6))
  print('height',aboard&&spec.air?'ALT  '+Math.round(P.y)+' m':'')
  print('ordnance',aboard?spec.weapon+'   ·   미사일 '+missiles+' / 6':'휴대용 펄스')
  $('power').style.width=energy*100+'%'
  $('power').style.background=boost?'#ffb035':'#67ebff'
  $('reloadLine').style.width=(missiles+recharge/1.54)/6*100+'%'
  print('board',aboard?'하차':'탑승')
  print('rocket','미사일 '+missiles)
  print('align',free?'복귀':'정렬')
  print('driveKeys',aboard?'W S 주행    A D 방향    Shift 가속    좌클릭 연사    Q 미사일    '+(spec.air?'Space / X 고도    ':'')+'C 시점    E 하차    R '+(free?'복귀':'정렬'):'WASD 이동    Shift 달리기    E 탑승    R '+(free?'복귀':'재탑승'))
  radar(goalPoint)
 }
 function step(dt,input){
  let {keys,joy,fire,rocket,use}=input
  eternal=input.eternal;easy=input.easy;touch=input.touch
  clock+=dt;windup-=dt;manual-=dt;recover-=dt;impact-=dt;immunity-=dt;chime-=dt;engine-=dt;smoke-=dt
  shotTimer-=dt;burstTimer-=dt;hit-=dt;flash=Math.max(0,flash-2.73*dt)
  if(eternal)state.hp=100
  else if(state.hp>0&&recover<0)state.hp=Math.min(100,state.hp+dt*3.7)
  if(missiles<6){
   recharge+=dt
   if(recharge>=1.54){missiles++;recharge=0}
  }
  if(use)change()
  move(dt,keys,joy)
  syncModel(dt);camera(dt);land.update(dt,P)
  drones(dt)
  if(fire&&shotTimer<=0)attack(false)
  if((rocket||tapRocket)&&burstTimer<=0&&missiles>0&&state.aboard)attack(true)
  tapRocket=false
  particles(dt)
  if(state.hp<=0)return false
  advance(dt);hud()
  if(finished)return true
 }
 function dispose(){
  let seen=new Set()
  world.traverse(o=>{
   if(o.geometry&&!o.isSprite&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}
   if(o.isSprite||o.isPoints)o.material.dispose()
  })
  land.dispose();sky.material.map.dispose();sky.material.dispose();shade.dispose();sun.shadow.map?.dispose()
 }
 return state
}

