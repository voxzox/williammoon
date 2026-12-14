// Articulated falls. Positions are measured from the actor's last standing
// location, in unscaled character units with axes parallel to the world.
import * as T from './assets/three.module.min.js'
const V=(...args)=>new T.Vector3(...args), Q=()=>new T.Quaternion()
const pi=Math.PI, Y=V(0,1,0), X=V(1,0,0), Z=V(0,0,1)
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), mix=(a,b,f)=>a+(b-a)*f
function smooth(a,b,v){const u=clamp((v-a)/(b-a),0,1);return u*u*(3-2*u)}
const between=(a,b)=>mix(a,b,Math.random())
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function rotate(y,x,z=0){return Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))}
const rotated=(q,x,y,z)=>V(x,y,z).applyQuaternion(q)
const step=1/100
const matrix=new T.Matrix4()
function inParent(o,q,parent){o.quaternion.copy(parent).invert().multiply(q)}
function nearby(actor,boxes){
 const p=actor.position,k=actor.scale.x
 return boxes.filter(b=>b.y1<2&&b.y2>.01&&b.x1<p.x+3.4&&b.x2>p.x-3.4&&b.z1<p.z+3.4&&b.z2>p.z-3.4)
 .map(b=>({x0:(b.x1-p.x)/k,x1:(b.x2-p.x)/k,z0:(b.z1-p.z)/k,z1:(b.z2-p.z)/k,top:b.y2/k,k,box:b}))
}
// A circle against nearby raised edges, crates and walls. Sliding along
// the separating normal keeps a shoulder from pulling the body through a box.
function separate(p,r,boxes){
 for(const b of boxes){
  if(p.y-r>b.top||p.y+r<b.box.y1/b.k||p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r)continue
  const dx=p.x-clamp(p.x,b.x0,b.x1),dz=p.z-clamp(p.z,b.z0,b.z1)
  const len=Math.hypot(dx,dz)
  if(len>=r)continue
  if(len>.00001){p.x+=dx*(r/len-1);p.z+=dz*(r/len-1)}
  else{
   const d=Math.min(p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z)
   if(d===p.x-b.x0)p.x=b.x0-r
   else if(d===b.x1-p.x)p.x=b.x1+r
   else if(d===p.z-b.z0)p.z=b.z0-r
   else p.z=b.z1+r
  }
 }
 return p
}
// Choose the side that leaves space for the head and knees. The available
// space only biases the initial motion. Contacts are solved again each step.
function heading(yaw,v,impulse,boxes,others){
 const f=V(Math.sin(yaw),0,Math.cos(yaw)),r=V(f.z,0,-f.x)
 const side=between(-.9,.9)
 const force=v.clone().multiplyScalar(.84).addScaledVector(impulse,between(.6,1.44)).addScaledVector(r,side)
 if(force.lengthSq()<.09)force.addScaledVector(f,.58)
 const preferred=Math.atan2(force.x,force.z)
 let best=1e6,angle=preferred
 const slide=v.clone().multiplyScalar(.235).clampLength(0,.51)
 for(const offset of [0,.35,-.35,.73,-.73,1.12,-1.12,1.56,-1.56,2.15,-2.15,pi]){
  const a=preferred+offset,d=V(Math.sin(a),0,Math.cos(a))
  const h=slide.clone().addScaledVector(d,.24);h.y=.19
  let cost=Math.abs(offset)*.12
  for(const z of [.82,.49,0,-.44,-.78]){
   const pt=h.clone().addScaledVector(d,z),q=pt.clone()
   cost+=separate(q,z===.49?.355:z===.82?.17:.25,boxes).distanceTo(pt)*3
   for(const o of others)cost+=Math.max(0,.42-pt.distanceTo(o))*.33
  }
  if(cost<best){best=cost;angle=a}
 }
 return angle
}

export function beginFall(e,impulse,boxes=[],others=[]){
 if(e.fallState||e.settled)return
 const {node,hip,body,head,prop}=e
 e.hurt=0;e.flash.visible=false;e.flashT=0
 // Preserve the exact running pose. Transfer facing from the root to the
 // pelvis so its children can subsequently be solved in world-aligned axes.
 const yaw=node.rotation.y,scale=node.scale.x
 hip.position.applyQuaternion(node.quaternion)
 hip.quaternion.premultiply(node.quaternion)
 node.quaternion.identity()
 node.updateMatrixWorld(true)
 const local=o=>o.getWorldPosition(V()).sub(node.position).divideScalar(scale)
 const orientation=o=>o.getWorldQuaternion(Q())
 const nearbyBoxes=nearby(node,boxes)
 const v=V(e.vx||0,0,e.vz||0).clampLength(0,3.3)
 const dir=V(impulse.x,0,impulse.z).normalize()
 const angle=heading(yaw,v,dir,nearbyBoxes,others)
 const d=V(Math.sin(angle),0,Math.cos(angle))
 const prone=Math.cos(angle-yaw)>0,sign=prone?1:-1
 const face=angle+(prone?0:pi),right=V(Math.cos(face),0,-Math.sin(face))
 const lead=Math.abs(hip.position.x)+Math.abs(hip.position.z)>.002?(hip.position.x*right.x+hip.position.z*right.z>0?1:-1):e.fall
 const mass=e.kind===2?1.12:1
 const st=e.fallState={
  tick:0,carry:0,age:0,sign,d,right,face,yaw,prone,nearbyBoxes,mass,
  pelvisStart:orientation(hip),bodyStart:orientation(body),neckStart:head.quaternion.clone(),
  velocity:v.clone().multiplyScalar(.63).addScaledVector(d,between(.34,.87)/mass).clampLength(0,2.25),
  curl:between(.16,.31),delay:between(.045,.127),turn:turn(yaw,face),
  roll:lead*between(.1,.48),twist:between(-.38,.38),look:lead*between(.32,.87),
  angle:0,spin:between(.56,1.42)/mass,landed:false,chestLanded:false,
  limbs:[],shadows:[]
 }
 for(let i=0;i<2;i++){
  const s=i?1:-1,short=lead===s
  for(const leg of [true,false]){
   const parts=(leg?e.limbs:e.arms)[i]
   const [a,b,c]=parts
   const root=local(a),joint=local(b),tip=local(c)
   const axis=V().subVectors(tip,root).normalize()
   const pole=joint.sub(root);pole.addScaledVector(axis,-pole.dot(axis))
   if(pole.lengthSq()<.0003)pole.copy(rotated(orientation(a),0,0,leg?1:-1))
   const reach=leg?(short?between(.647,.785):between(.789,.811)):(short?between(.292,.573):between(.36,.579))
   const spread=leg?between(.029,.245):(short?between(.19,1.14):between(.81,2.65))
   const offset=d.clone().multiplyScalar(-Math.cos(spread)*reach).addScaledVector(right,s*Math.sin(spread)*reach)
   const startVel=v.clone().multiplyScalar(leg?.14:.63).addScaledVector(right,s*between(.1,.43))
   startVel.y=leg?0:between(-.27,.32)
   st.limbs.push({parts,leg,s,short,offset,tip,rot:parts.map(orientation),
    vel:startVel,pole:pole.normalize(),ab:leg?.435:.311,bc:leg?.377:.279,
    lag:between(.04,.152),flex:between(.2,.89),splay:between(.05,.32),bend:between(.12,.48)})
  }
 }
 // Release the carried prop as an independent, inert piece of scenery.
 if(prop){
  node.attach(prop)
  const lateral=prop.position.dot(right)
  const outward=Math.abs(lateral)>.042?Math.sign(lateral):lead
  const side=outward*between(1.07,1.49)
  st.item={vel:v.clone().multiplyScalar(.43).addScaledVector(right,side).addScaledVector(d,-.36),
   start:prop.quaternion.clone(),end:rotate(face+between(-1.07,1.07),0,outward*pi*.5),ground:false}
 }
 // Soft contact underneath the torso and feet remains even in battery mode.
 for(let i=0;i<5;i++){
  const s=e.shadow.clone()
  s.visible=false;node.add(s);st.shadows.push(s)
 }
 node.traverse(o=>{if(o.isMesh)o.castShadow=false})
}


// Stable critically damped horizontal tracking, with independent vertical
// free fall. The pelvis, elbows and boots all reach the ground at different times.
function drift(p,v,goal,omega){
 const f=step*omega
 v.x+=((goal.x-p.x)*omega-1.8*v.x)*f
 v.z+=((goal.z-p.z)*omega-1.8*v.z)*f
 p.x+=v.x*step;p.z+=v.z*step
}
function gravity(p,v,floor,g,rebound){
 v.y-=g*step;p.y+=v.y*step
 if(p.y>floor)return false
 p.y=floor
 const struck=v.y<-.67
 v.y=struck?-v.y*rebound:0
 return struck
}
function axes(q,axis,hinge){
 const z=V().crossVectors(hinge,axis).normalize()
 const x=V().crossVectors(axis,z).normalize()
 return q.setFromRotationMatrix(matrix.makeBasis(x,axis,z))
}
// The elbow or knee is confined to a circle by the two bone lengths.
// Rotate its normal within that circle when the preferred bend crosses the floor.
function lowerBound(pole,axis,y){
 const maxY=Math.sqrt(Math.max(0,1-axis.y*axis.y))
 if(!maxY||pole.y>=y)return
 const k=clamp(y/maxY,-1,1),up=Y.clone().addScaledVector(axis,-axis.y).normalize()
 const side=V().crossVectors(axis,up).normalize()
 const a=side.dot(pole)<0?-1:1
 pole.copy(up).multiplyScalar(k).addScaledVector(side,a*Math.sqrt(1-k*k))
}
function support(group,q){
 const up=Y.clone().applyQuaternion(q.clone().invert())
 let min=0
 for(const o of group.children){
  if(!o.isMesh)continue
  const v=o.geometry.attributes.position.array
  for(let j=0;j<v.length;j+=3)min=Math.min(min,v[j]*up.x+v[j+1]*up.y+v[j+2]*up.z)
 }
 return -min+.007
}
function solveLimb(st,l,root,parent,age){
 const {parts,leg,s,tip,vel,ab,bc}=l,[upper,lower,end]=parts
 const {prone,d,right}=st
 const release=smooth(l.lag,.49+l.lag,age)
 const groundMix=smooth(.3,.75,age)
 const goal=root.clone().add(l.offset)
 // Knees lead a forward collapse. In a backward fall heels slide out
 // later, so a moving foot can remain planted during the initial buckle.
 if(leg){
  const kneeFirst=prone?smooth(.1,.41,age)*(1-smooth(.38,.76,age)):0
  goal.addScaledVector(d,.22*kneeFirst)
  drift(tip,vel,goal,1.6+release*(l.short?9:12))
 }else{
  const reach=prone?.48:.23
  goal.addScaledVector(d,reach*(1-groundMix))
  drift(tip,vel,goal,2+smooth(.025,.36+l.lag,age)*10)
 }
 const floor=l.floor??(leg?.113:.07)
 gravity(tip,vel,floor,leg?10.1:9.81,.121)
 separate(tip,leg?.13:.084,st.nearbyBoxes)
 // Ensure loose hands pass around the jacket as the chest makes contact.
 if(!leg&&age>.18){
  const across=V().subVectors(tip,st.center).dot(right)*s
  const clearance=(.241+.079*(1-smooth(.32,.46,age)))*smooth(.18,.45,age)
  if(across<clearance)tip.addScaledVector(right,(clearance-across)*s)
  separate(tip,.076,st.nearbyBoxes)
 }
 const axis=V().subVectors(tip,root)
 let len=axis.length()
 if(len<1e-5){axis.copy(d).negate();len=1}
 axis.divideScalar(len)
 const distance=clamp(len,leg?.279:.197,ab+bc-.001)
 if(distance!==len){
  tip.copy(root).addScaledVector(axis,distance)
  const outward=vel.dot(axis)
  if(outward*(len-distance)>0)vel.addScaledVector(axis,-outward)
 }
 const along=(ab*ab+distance*distance-bc*bc)/(2*distance)
 const radius=Math.sqrt(Math.max(0,ab*ab-along*along))
 const mid=root.clone().addScaledVector(axis,along)
 let desired
 if(leg){
  const tuck=prone?smooth(.155,.53,age):smooth(.22,.68,age)
  desired=rotated(parent,s*.22,0,1)
  const normal=right.clone().multiplyScalar(s*(l.short?.69:.375))
  normal.y=prone?-.055:(l.short?.23+.78*l.flex:.63+.71*l.flex)
  desired.lerp(normal.normalize(),tuck)
 }else{
  desired=right.clone().multiplyScalar(s*.76).addScaledVector(d,-.76)
  desired.y=-.36-.7*(1-groundMix)
  if(desired.dot(axis)>.87)desired.addScaledVector(d,-.41)
 }
 const pole=l.pole.clone().lerp(desired,(leg?.17:.115)*smooth(.017,leg?.24:.22,age))
 pole.addScaledVector(axis,-pole.dot(axis))
 if(pole.lengthSq()<1e-6)pole.crossVectors(axis,Math.abs(axis.y)>.9?X:Y).multiplyScalar(s)
 pole.normalize()
 const minY=leg?.101:.089
 lowerBound(pole,axis,(minY-mid.y)/(radius+.00001))
 l.pole.copy(pole)
 let elbow=mid.clone().addScaledVector(pole,radius)
 const bounded=separate(elbow.clone(),leg?.106:.085,st.nearbyBoxes)
 if(elbow.distanceToSquared(bounded)>.000001){
  pole.copy(bounded).sub(mid);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  lowerBound(pole,axis,(minY-mid.y)/(radius+.00001))
  elbow.copy(mid).addScaledVector(pole,radius)
 }
 // Align both segments about the same hinge, preserving their lengths.
 const hinge=V().crossVectors(pole,axis).multiplyScalar(leg?1:-1).normalize()
 const upperQ=axes(Q(),V().subVectors(root,elbow).normalize(),hinge)
 const lowerQ=axes(Q(),V().subVectors(elbow,tip).normalize(),hinge)
 // Limit angular motion continuously, including near straight limbs where
 // the mathematically preferred hinge can switch sides in one step.
 const u=l.rot[0].rotateTowards(upperQ,leg?.136:.149)
 const v=l.rot[1].rotateTowards(lowerQ,leg?.155:.174)
 inParent(upper,u,parent);inParent(lower,v,u)
 const endQ=lowerQ.clone()
 if(leg){
  endQ.multiply(rotate(s*(l.splay+.11),(prone?.82:.27+l.splay)*groundMix,s*.11*groundMix))
  // Relax the boot around its ankle and keep the toe outside the floor.
  const front=Z.clone().applyQuaternion(endQ)
  const minToe=clamp((.082-tip.y)/.20,-1,0)
  if(front.y<minToe){
   const horizontal=V(front.x,0,front.z)
   if(horizontal.lengthSq()<.0001)horizontal.copy(d).negate()
   const aim=horizontal.setLength(Math.sqrt(1-minToe*minToe));aim.y=minToe
   endQ.premultiply(Q().setFromUnitVectors(front,aim))
  }
 }else endQ.multiply(rotate(s*.16,-l.bend,s*.18))
 const contact=l.rot[2].rotateTowards(endQ,(leg?.154:.176)*smooth(0,.143,age))
 inParent(end,contact,v)
 l.floor=mix(floor,support(end,contact),.69)
 if(st.nearbyBoxes.length){
  const joint=root.clone().add(rotated(u,0,-ab,0))
  const extremity=joint.clone().add(rotated(v,0,-bc,0))
  const push=(p,r)=>{
   const diff=separate(p.clone(),r,st.nearbyBoxes).sub(p)
   if(diff.lengthSq()>st.correction.lengthSq())st.correction.copy(diff)
  }
  push(joint,leg?.12:.099)
  push(extremity,leg?.115:.084)
  if(leg)push(extremity.add(rotated(contact,0,-.073,.158)),.088)
 }
}

function fallStep(e,st,land){
 const {hip,head,body,prop}=e,{velocity,sign,mass,nearbyBoxes}=st
 const age=st.age=++st.tick*step
 const active=Math.max(0,age-st.delay)
 const p=hip.position
 const friction=Math.exp(-step*(st.landed?9.8:1.27))
 velocity.x*=friction;velocity.z*=friction
 p.x+=velocity.x*step;p.z+=velocity.z*step
 if(active>0&&gravity(p,velocity,.157+Math.abs(st.roll)*.059,9.81/mass,.095)&&!st.landed){
  st.landed=true;land?.(e,.69)
 }
 // Angular acceleration increases as the centre of mass leaves the feet.
 // The shoulder contact can rebound once, independently of the pelvis.
 const floorPitch=Math.acos(clamp(((st.prone?.204:.19)+.121*Math.abs(st.roll)-p.y)/.485,0,1))
 if(active>0){
  st.spin+=step*(4.7+13.6*Math.sin(st.angle))/mass
  st.angle+=step*st.spin
  if(st.angle>=floorPitch){
   st.angle=floorPitch
   st.spin=st.spin>1?-st.spin*.117:0
   if(!st.chestLanded){st.chestLanded=true;land?.(e,1)}
  }
 }
 const drop=smooth(.075,.59,age),torque=smooth(.03,.63,age)
 const sway=Math.sin(drop*pi),shock=Math.sin(pi*smooth(0,.205,age))
 const yaw=st.yaw+st.turn*torque
 const belly=st.twist*drop
 const pelvis=rotate(yaw+belly,sign*(st.angle-st.curl*sway),-st.roll*.24*sway)
 pelvis.multiply(Q().setFromAxisAngle(Y,st.roll*.42*drop))
 pelvis.slerp(st.pelvisStart,1-smooth(0,.248,age))
 const chest=rotate(yaw,sign*st.angle,-st.roll*sway*.7)
 chest.multiply(Q().setFromAxisAngle(Y,st.roll*drop))
 chest.slerp(st.bodyStart,1-smooth(0,.224,age))
 chest.multiply(Q().setFromAxisAngle(X,-.126*shock))
 hip.quaternion.copy(pelvis);inParent(body,chest,pelvis)
 const neck=rotate(st.look*smooth(.17,.77,age),.13*shock-.095*sway+sign*(st.prone?.27:.377)*drop,-.1*st.look*sway)
 neck.slerp(st.neckStart,1-smooth(0,.212,age))
 head.quaternion.copy(neck)
 // Support the helmet on the floor as the neck relaxes against the collar.
 const skull=support(head,chest.clone().multiply(neck))
 const base=rotated(chest,0,.671,.029)
 const loosen=smooth(.3,.61,active)
 const sink=clamp(p.y+base.y-skull,-.024,.134)*loosen
 head.position.set(0,.671,.029).addScaledVector(Y.clone().applyQuaternion(chest.clone().invert()),-sink)
 const right=rotated(chest,1,0,0),up=rotated(chest,0,1,0)
 const nudge=(height,side,radius)=>{
  const at=p.clone().addScaledVector(up,height).addScaledVector(right,side)
  const push=separate(at.clone(),radius,nearbyBoxes).sub(at)
  if(push.lengthSq()>0){
   p.add(push)
   const vn=velocity.dot(push)
   if(vn<0)velocity.addScaledVector(push,-vn/push.lengthSq())
  }
 }
 nudge(.045,0,.213);nudge(.28,0,.226)
 nudge(.492,.215,.111);nudge(.492,-.215,.111);nudge(.781,0,.168)
 st.center=p.clone().addScaledVector(up,.492)
 st.correction=V()
 for(const l of st.limbs){
  const q=l.leg?pelvis:chest
  const root=l.parts[0].position.clone().applyQuaternion(q).add(p)
  solveLimb(st,l,root,q,age)
 }
 // Transfer residual limb contacts to the trunk over several steps. Move
 // the end points along with it instead of overextending an elbow or knee.
 if(st.correction.lengthSq()>.000001){
  const delta=st.correction.multiplyScalar(.48).clampLength(0,.0175)
  p.add(delta);st.center.add(delta)
  for(const l of st.limbs)l.tip.add(delta)
 }
 if(st.item){
  const a=st.item,v=a.vel,j=prop.position
  j.x+=v.x*step;j.z+=v.z*step
  separate(j,.164,nearbyBoxes)
  if(gravity(j,v,.042,9.81,.19)&&!a.ground){a.ground=true;land?.(e,.25)}
  const drag=Math.exp(-(a.ground?9:.38)*step)
  v.x*=drag;v.z*=drag
  prop.quaternion.copy(a.start).slerp(a.end,smooth(.02,.46,age))
  for(const z of [-.262,.25,.46]){
   const point=j.clone().add(rotated(prop.quaternion,0,0,z))
   const delta=separate(point.clone(),.061,nearbyBoxes).sub(point)
   j.add(delta.clampLength(0,.026))
  }
 }
 const yawShadow=Math.atan2(up.x,up.z)
 const shade=(o,x,z,w,h,rot=yawShadow)=>{
  o.visible=true;o.position.set(x,.019,z)
  o.rotation.set(-pi*.5,rot,0,'YXZ');o.scale.set(w,h,1)
 }
 shade(e.shadow,p.x+.32*up.x,p.z+.32*up.z,1-.24*drop,1+.47*drop)
 for(let i=0;i<2;i++){
  const toe=st.limbs[i*2].tip
  const f=1-.405*smooth(.32,.571,age)
  shade(st.shadows[i],mix(p.x,toe.x,f),mix(p.z,toe.z,f),.335,.486+.542*drop,
   Math.atan2(toe.x-p.x,toe.z-p.z))
  const arm=st.limbs[i*2+1].tip,a=st.shadows[i+2]
  if(arm.y<.36){
   const k=1-smooth(.09,.36,arm.y)
   shade(a,mix(arm.x,st.center.x,.26),mix(arm.z,st.center.z,.26),
    .34*k,.61*k,Math.atan2(arm.x-st.center.x,arm.z-st.center.z))
  }else a.visible=false
 }
 if(prop&&prop.position.y<.23){
  const along=rotated(prop.quaternion,0,0,1),r=prop.position
  shade(st.shadows[4],r.x+.045*along.x,r.z+.045*along.z,.19,.817,Math.atan2(along.x,along.z))
 }
}


// When motion settles, bake the skinned pose into a few draw calls. Each
// material is reused and no source geometry shared by living actors is changed.
function freeze(e){
 const node=e.node
 node.updateMatrixWorld(true)
 const inv=node.matrixWorld.clone().invert(),groups=new Map()
 node.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  const mat=o.material
  if(!groups.has(mat))groups.set(mat,{count:0,size:0,parts:[]})
  const g=groups.get(mat)
  g.count+=o.geometry.attributes.position.count
  g.size+=o.geometry.index?.count??o.geometry.attributes.position.count
  g.parts.push(o)
 })
 const frozen=[]
 for(const [mat,g] of groups){
  const geo=new T.BufferGeometry(),idx=new (g.count>65535?Uint32Array:Uint16Array)(g.size)
  const fields=['position','normal','uv']
  if(mat.vertexColors)fields.push('color')
  for(const k of fields){
   const width=k==='uv'?2:3
   geo.setAttribute(k,new T.BufferAttribute(new Float32Array(g.count*width),width))
  }
  let i=0,j=0
  for(const part of g.parts){
   const src=part.geometry,n=src.attributes.position.count
   matrix.multiplyMatrices(inv,part.matrixWorld)
   for(const k of fields){
    const a=geo.attributes[k],b=src.attributes[k]
    if(b)a.array.set(b.array,i*a.itemSize)
    else a.array.fill(1,i*a.itemSize,(i+n)*a.itemSize)
   }
   const m=matrix.elements,p=geo.attributes.position.array,norm=geo.attributes.normal.array
   for(let v=3*i;v<3*(i+n);v+=3){
    const x=p[v],y=p[v+1],z=p[v+2],u=norm[v],a=norm[v+1],b=norm[v+2]
    for(let r=0;r<3;r++){
     p[v+r]=m[r]*x+m[r+4]*y+m[r+8]*z+m[r+12]
     norm[v+r]=m[r]*u+m[r+4]*a+m[r+8]*b
    }
   }
   for(let k=0;k<(src.index?.count??n);k++)idx[j++]=i+(src.index?src.index.array[k]:k)
   i+=n
  }
  geo.setIndex(new T.BufferAttribute(idx,1))
  const mesh=new T.Mesh(geo,mat)
  mesh.receiveShadow=!mat.transparent;mesh.castShadow=false;mesh.matrixAutoUpdate=false
  frozen.push(mesh)
 }
 const {center}=e.fallState
 e.restCenter=center.clone().lerp(e.hip.position,.53).multiplyScalar(node.scale.x).add(node.position)
 node.clear();node.add(...frozen)
 node.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
 e.baked=frozen;e.fallState=null;e.settled=true
}
export function advanceFall(e,dt,land){
 const st=e.fallState
 if(!st)return
 st.carry+=dt
 while(st.carry+1e-8>=step){
  st.carry-=step;fallStep(e,st,land)
  if(st.tick>=152){freeze(e);break}
 }
}
export function releaseActor(e){
 e.node.removeFromParent()
 if(e.baked)for(const mesh of e.baked)mesh.geometry.dispose()
 e.shadow.geometry.dispose()
 e.flash.material.dispose()
}

