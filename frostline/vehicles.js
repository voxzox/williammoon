import * as T from './assets/three.module.min.js'
import {garage} from './routes.js'

// Each shell is lofted through a series of octagonal cross sections, nose to tail.
export function makeWorkshop(K){
 const {B,Y,G,E,ring,M,V,rod,mesh,glow,batch,renderer}=K
 const pi=Math.PI,both=[-1,1],ink=0x152331,tire=0x111721,steel=0x536b7c,silver=0xb4c8d3,ivory=0xd6e6eb,orange=0xfe6518,glass=0x19394d
 const lamp=c=>M(c,'lit'),cold=lamp(0x98f8ff),red=lamp(0xff3830),warm=lamp(0xffb549),low=renderer.software
 function shell(g,col,frames){
  const geo=new T.BufferGeometry(),p=[],uv=[],idx=[]
  for(let [z,y,w,h] of frames){
   let r=p.length/3
   for(let [a,b] of [[1,-.53],[1,.38],[.62,1],[-.62,1],[-1,.38],[-1,-.53],[-.61,-1],[.61,-1]]){
    p.push(a*w,y+b*h,z);uv.push(a*w/3,z/3)
   }
   if(r)for(let k=0;k<8;k++){let i=r+k,j=r+(k+1)%8;idx.push(i-8,j-8,j,i-8,j,i)}
  }
  let e=p.length/3-8
  for(let j=1;j<7;j++)idx.push(0,j+1,j,e,e+j,e+j+1)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  let flat=geo.toNonIndexed();flat.computeVertexNormals()
  return mesh(g,flat,M(col,'iron'),0,0,0)
 }
 // Explicit end caps also work with builds that omit the shape triangulator.
 function fin(g,pts,h,col,x=0,y=0,z=0){
  let cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  let area=pts.reduce((sum,p,j)=>sum+cross([0,0],p,pts[(j+1)%pts.length]),0)
  if(area<0)pts=pts.slice().reverse()
  let pos=[],uv=[]
  function vert([x,z],y){pos.push(x,y,z);uv.push(x/4,z/4)}
  for(let j=0;j<pts.length;j++){
   let a=pts[j],b=pts[(j+1)%pts.length]
   vert(a,0);vert(a,h);vert(b,h)
   vert(a,0);vert(b,h);vert(b,0)
  }
  let loop=pts.slice()
  while(loop.length>2){
   let len=loop.length
   for(let j=0;j<len;j++){
    let a=loop[(j+len-1)%len],b=loop[j],c=loop[(j+1)%len]
    if(cross(a,b,c)<1e-8||loop.some(v=>v!==a&&v!==b&&v!==c&&cross(a,b,v)>=0&&cross(b,c,v)>=0&&cross(c,a,v)>=0))continue
    vert(a,h);vert(c,h);vert(b,h)
    vert(a,0);vert(b,0);vert(c,0)
    loop.splice(j,1);break
   }
   if(len===loop.length)throw Error('Invalid panel')
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return mesh(g,geo,M(col,'iron'),x,y,z)
 }
 function model(kind,simple=false){
  let g=G(null),d=garage[kind],col=d.paint,hi=lamp(d.accent),parts={fans:[],jets:[]}
  let box=(x,y,z,w,h,l,c,r=0)=>B(g,x,y,z,w,h,l,c,r?'iron':'',r)
  function plume(x,y,z,r){
   Y(g,x,y,z,r,.56,ink,'z',12,r*1.18)
   Y(g,x,y,z+.26,r*.8,.08,hi,'z',12)
   Y(g,x,y,z+.31,r*.55,.05,lamp(0xe6ffff),'z',12)
   ring(g,x,y,z+.29,r*.96,.042,steel,false,14)
   if(simple)return
   glow(g,x,y,z+.44,r*6,d.accent,.76,true)
   let jet=E(g,x,y,z+.4,r*.57,r*.57,r,hi,8);jet.skip=true;parts.jets.push(jet)
  }
  function emitter(x,y,z,size=1){
   let a=G(g,x,y,z);a.scale.setScalar(size)
   Y(a,0,0,0,.35,.28,ink);B(a,0,.26,0,.63,.36,.72,steel)
   Y(a,0,.27,-.39,.23,.89,ink,'z',10)
   for(let t of [-.83,-.71,-.59])Y(a,0,.27,t,.24,.045,hi,'z',10)
   B(a,0,.29,.37,.4,.09,.02,hi);batch(a)
  }
  if([0,2,6].includes(kind)){
   const car=kind===0,track=kind===6,w=car?1.08:1.53,l=car?2.27:3.61,h=car?.98:1.5,r=car?.54:.69
   shell(g,ink,[[-l,.71,w*.8,.22],[-l+.6,.78,w,.3],[l,.76,w,.34]])
   shell(g,col,[[-l-.02,h,w*.82,.22],[-l+.46,h+.02,w,.41],[l-.2,h+.02,w,.43],[l,h,w*.9,.35]])
   shell(g,glass,[[-l*.64,h+.39,w*.9,.07],[-l*.27,h+.74,w*.84,.38],[l*.6,h+.74,w*.88,.39],[l*.81,h+.56,w*.96,.22]])
   box(0,h+1.11,.15*l,1.62*w,.12,.96*l,car?steel:col,.06)
   box(0,h+.72,l*.78,1.65*w,.09,.08,steel)
   box(0,h+.06,l,1.6*w,.38,.12,ink)
   box(0,h+.12,l+.07,.52,.14,.03,ivory)
   box(0,h-.32,l+.06,1.9*w,.2,.19,steel)
   box(0,h+.03,-l,1.34*w,.29,.14,ink)
   box(0,h+1.27,-.3*l,w*1.48,.17,.16,ink)
   if(!car){box(0,h+.71,1.92,w*1.82,1,2.75,track?steel:col,.1);box(0,h+.69,3.33,w*1.4,.72,.09,ink);box(0,h+.7,3.38,1.21,.05,.03,hi)}
   for(let s of both){
    box(s*w*.72,h+.11,l+.09,.29,.18,.08,red)
    box(s*w*.74,h+.08,-l,.26,.13,.12,cold)
    box(s*w*.87,h+.74,.03,.1,.75,.16,ink)
    box(s*w*.88,h+.74,l*.5,.12,.76,.22,col)
    box(s*w*.97,h+.04,0,.13,.22,l*1.6,car?ivory:orange)
    box(s*w*1.05,h+.78,-l*.3,.26,.18,.16,steel)
    box(s*w*.78,h+1.25,.28*l,.07,.13,.75*l,ink)
    box(s*w*.96,h-.35,0,.28,.13,l*1.9,ink)
    if(track){
     box(s*w,.7,0,.73,1.24,l*1.97,tire,.27)
     for(let j=-7;j<=7;j++)box(s*w,1.35,j*.45,.77,.1,.19,steel)
     for(let j=0;j<6;j++)box(s*w,.23+j*.19,l-.08,.79,.09,.12,steel)
    }
    for(let z of (car?[-1.46,1.49]:track?[-2.82,-1.68,-.56,.56,1.68,2.82]:[-2.63,-.93,.93,2.63])){
     let x=(track?1.29:1.029)*s*w,R=track?.51:r
     Y(g,x,r,z,R,track?.15:.49,tire,'x',16)
     Y(g,x+s*(track?.075:.246),r,z,.62*R,.06,steel,'x',12)
     Y(g,x+s*(track?.115:.28),r,z,.29*R,.05,ink,'x',8)
     if(!track&&!simple){
      box(x,r*2+.05,z,.62,.13,1.46*r+.5,ink)
      for(let j=0;j<(low?8:15);j++){let u=2*j*pi/(low?8:15);box(x,r+Math.cos(u)*R,z+Math.sin(u)*R,.5,.065,.125,0x293038).rotation.x=u}
     }
    }
    if(!simple)glow(g,s*w*.72,h+.1,l+.2,1.35,0xff2816,.74)
    if(track)box(s*w*.68,h+1.48,1.83,.66,.55,1.66,orange,.06)
   }
   for(let j=-3;j<=3;j++)box(j*w*.2,h+1.29,-.3*l-.092,w*.16,.1,.05,warm)
   emitter(0,h+1.23,.34,car?.84:track?1.63:1.32)
   rod(g,V(-w*.67,h+1.16,.56*l),V(-w*.71,h+2.04,.68*l),.024,ink)
   if(car){
    Y(g,0,h+.24,l+.22,.475,.32,tire,'z',18)
    Y(g,0,h+.24,l+.395,.288,.06,steel,'z',12)
    Y(g,0,h+.24,l+.44,.149,.04,orange,'z',10)
    box(.34,h+1.31,1.04,.61,.28,.54,orange,.05)
    box(.34,h+1.32,1.04,.11,.3,.56,ink)
   }
  }else if(kind===1){
   shell(g,col,[[-7,1.16,.04,.04],[-4,1.24,.68,.58],[-1,1.22,1.29,.86],[1,1.18,1.7,.73],[4.2,1.13,1.45,.52],[5.5,1.15,.35,.18]])
   shell(g,orange,[[-7.07,1.16,.02,.02],[-5.74,1.2,.37,.31]])
   shell(g,glass,[[-4.5,1.58,.18,.12],[-3,1.95,.55,.64],[-1.51,2.01,.58,.7],[-.25,1.86,.47,.21]])
   box(0,2.015,.85,.42,.16,2,steel)
   for(let s of both){
    let p=pts=>pts.map(([x,z])=>[s*x,z])
    fin(g,p([[.65,-3.33],[2.11,-1.61],[7.76,2.22],[7.58,3.45],[3.12,2.81],[1.18,3.44]]),.22,col,0,1.08)
    fin(g,p([[1.7,-1.56],[7.71,2.23],[7.68,2.5],[1.7,-1.23]]),.038,steel,0,1.307)
    fin(g,p([[4.82,.39],[5.39,.76],[5.8,3.22],[5.28,3.15]]),.042,orange,0,1.31)
    fin(g,p([[3.35,2.28],[7.73,2.79],[7.66,3.43],[3.53,2.85]]),.02,steel,0,1.31)
    fin(g,p([[1,2.55],[2.35,3.05],[4.19,5.24],[4.08,5.83],[1.15,5.15]]),.15,col,0,1.36)
    fin(g,p([[2.81,3.89],[3.55,4.66],[3.5,5.69],[3,5.53]]),.03,orange,0,1.515)
    shell(g,steel,[[-2,1.07,.46,.32],[-.93,1.2,.72,.58],[2.9,1.26,.72,.68],[4.58,1.31,.57,.56]]).position.x=s*1.06
    let tail=fin(g,[[0,.12],[2.67,2.56],[2.57,4.02],[0,3.63]],.205,col,s*1.26,1.65,1.3)
    tail.rotation.z=pi/2-s*.58;tail.rotation.order='YXZ';tail.rotation.y=s*.13
    let stripe=fin(g,[[1.58,1.65],[2.22,2.21],[2.22,4.03],[1.58,3.92]],.243,orange,s*1.26,1.65,1.3)
    stripe.rotation.copy(tail.rotation)
    fin(g,p([[1.64,-1.45],[3.7,.29],[3.97,2.78],[2.07,2.76]]),.067,ivory,0,1.334)
    fin(g,p([[2.54,.41],[3.12,.86],[3.28,2.82],[2.82,2.8]]),.038,orange,0,1.407)
    box(s*1.06,1.96,2.28,.48,.091,1.32,ink)
    for(let j=0;j<5;j++)box(s*1.06,2.023,1.77+j*.24,.46,.041,.1,silver)
    plume(s*1.06,1.28,4.7,.575)
    Y(g,s*3.53,.95,1.98,.168,2.96,ink,'z',9)
    Y(g,s*3.53,.95,3.46,.135,.09,hi,'z',8)
    box(s*7.58,1.33,2.87,.16,.18,.94,s===1?red:hi)
    if(!simple)glow(g,s*7.58,1.33,3.17,1.4,s===1?0xff4112:d.accent)
   }
  }else if(kind===4){
   E(g,0,1.87,-.59,1.59,1.52,3.27,M(col,'iron'),20)
   E(g,0,2.15,-1.78,1.54,1.26,2.16,M(glass,'iron'),16)
   Y(g,0,2.58,4.1,.24,7.23,steel,'z',10,1.03).rotation.x=-.144
   box(0,3.97,7.54,.21,2.81,1.04,col).rotation.x=.35
   box(0,3.41,6.74,3.86,.14,.79,col)
   box(0,3.34,.4,1.97,.7,3,steel,.23)
   Y(g,0,3.92,0,.166,1.12,ink)
   let blades=G(g,0,4.37,0),rear=G(g,.24,3.75,7.62)
   for(let j=0;j<4;j++){
    let a=j*pi*.5
    B(blades,Math.sin(a)*3.32,0,Math.cos(a)*3.32,.36,.056,6.53,ink).rotation.y=a
    B(blades,Math.sin(a)*6.25,.015,Math.cos(a)*6.25,.37,.06,.43,warm).rotation.y=a
    B(rear,0,Math.sin(a)*.61,Math.cos(a)*.61,.083,.19,1.13,ink).rotation.x=-a
   }
   batch(blades);batch(rear);parts.rotor=blades;parts.tail=rear
   for(let s of both){
    rod(g,V(s*1.53,.13,-2.36),V(s*1.53,.13,2.12),.11,ink)
    rod(g,V(s*1.53,.13,-2.36),V(s*1.53,.36,-2.82),.11,steel)
    for(let z of [-1.7,1])rod(g,V(s*1.53,.15,z),V(s*.88,1.1,z),.09,steel)
    box(s*1.5,2,-.51,.12,1.24,1.63,ink)
    box(s*1.57,2.1,-.49,.08,.79,1.26,glass)
    box(s*1.73,1.44,.68,1.44,.18,1.32,steel)
    emitter(s*2.16,1.45,.36,1.04)
    Y(g,s*.89,3.16,1.37,.39,2.41,ink,'z')
    Y(g,s*.89,3.16,2.59,.3,.07,hi,'z')
   }
   box(0,5.2,8,.2,.21,.24,red)
  }else{
   let boat=kind===3,r=boat?1:.795
   shell(g,ink,[[-4.54*r,.66,.24,.22],[-1.73*r,.52,1.51,.58],[2.07*r,.54,1.59,.52],[3.88*r,.58,1.37,.48]])
   shell(g,col,[[-4.61*r,1.12,.38,.13],[-1.92*r,1.03,1.59,.37],[3.6*r,1.02,1.55,.26]])
   shell(g,glass,[[-2.48*r,1.33,.75,.13],[-.65,1.65,1.08,.68],[1.15,1.68,1.12,.67],[1.66,1.57,1.16,.3]])
   box(0,2.31,.25,1.93,.16,1.73,col,.073)
   if(boat){Y(g,0,2.97,.52,.086,1.4,steel);box(0,3.51,.5,1.09,.22,.33,ivory);box(0,3.7,.51,.13,.14,.16,red)}
   for(let s of both){
    box(s*1.51,.83,.43,.25,.13,5.85*r,boat?ivory:hi)
    if(boat){
     for(let z of [-2,0,2,3.3])box(s*1.46,1.56,z,.05,.75,.05,steel)
     box(s*1.46,1.94,.67,.055,.062,5.38,silver)
     box(s*.68,.85,3.85,.82,1.28,1,ink,.11)
     box(s*.68,1.01,4.36,.7,.13,.04,red)
    }else{
     ring(g,s*1.46,1.92,2.64,.97,.19,steel,false,20)
     ring(g,s*1.46,1.92,2.81,.92,.035,hi,false,20)
     let fan=G(g,s*1.46,1.92,2.65)
     for(let j=0;j<4;j++)B(fan,0,0,0,.23,1.78,.12,ink).rotation.z=pi*j/4
     parts.fans.push(batch(fan))
     plume(s*1.46,1.92,2.82,.29)
     box(s*1.24,1.25,-.47,.39,.33,3.6,0xce2f24,.09)
    }
   }
   emitter(0,1.42,-2.62*r,.8)
  }
  batch(g)
  return {g,animate(dt,speed,boost){
   if(parts.rotor){parts.rotor.rotation.y+=dt*26;parts.tail.rotation.x+=dt*35}
   for(let a of parts.fans)a.rotation.z+=dt*(10+speed*23)
   for(let a of parts.jets)a.scale.z=.6+speed*2.5+(boost?5:0)
  }}
 }
 function enemy(big,walker=false){
  let g=G(null),pink=lamp(0xff426e),purple=lamp(0xbc7bff)
  if(big&&!walker){
   for(let k=0;k<4;k++)Y(g,0,2-k*2.2,27-k*3,2.52,k%2?ink:steel,'y',12,25-k*3)
   ring(g,0,-.5,0,26,.53,purple,true)
   ring(g,0,-4,0,21,.44,pink,true)
   for(let i=0;i<14;i++){
    let a=i*pi/7,x=Math.sin(a),z=Math.cos(a)
    B(g,24*x,1.4,24*z,5,5,18,ink).rotation.y=a
    B(g,29*x,3.97,29*z,2.5,.3,6,purple).rotation.y=a
    Y(g,20*x,7+Math.sin(a*3)*2,20*z,.08,12+6*Math.sin(a*3),i%2?0x794094:purple,'y',5,2.77)
   }
   Y(g,0,-6,0,14,27,0x672768,'y',8,.1)
   ring(g,0,-9,0,9,.78,purple,true)
   glow(g,0,-14,0,35,0xff37eb,1,true)
  }else if(big){
   B(g,0,0,0,14,10,12,steel,'iron',1.4)
   for(let s of both)for(let t of both){
    rod(g,V(3*s,1,3*t),V(11*s,4,10*t),2,ink)
    rod(g,V(11*s,4,10*t),V(13*s,-13,13*t),1.6,steel)
    B(g,13*s,-13,13*t,6,2,7,ink)
    E(g,11*s,4,10*t,2.34,2.34,2.34,pink)
   }
   ring(g,0,0,6,3,.54,pink);E(g,0,0,6,2,2,1.5,purple)
  }else{
   E(g,0,0,0,1.19,.85,1,steel,8)
   Y(g,0,0,.78,.54,.55,pink,'z',8)
   for(let s of both){
    B(g,s*1.21,0,0,1.77,.4,.65,ink)
    ring(g,s*1.84,.26,0,.92,.18,ink,true,10)
    Y(g,s*1.84,.29,0,.74,.11,pink,'y',8)
   }
   B(g,0,-.58,-.1,1.37,.22,1.52,pink)
   glow(g,0,0,1.25,5,0xff2449,.89,true)
  }
  return batch(g)
 }
 return {model,enemy}
}

