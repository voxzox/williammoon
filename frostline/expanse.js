import * as T from './assets/three.module.min.js'
// A different valley, harbor, bridge or island chain per sortie.
export function expanse(i,mission,K){
 const {world,sky,sun,M,V,B,Y,G,E,ring,rod,mesh,glow,plane,batch,renderer,gradient}=K
 let seed=7811+i*3137
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pi=Math.PI,tau=2*pi,both=[-1,1],night=mission.sky==='night',dawn=mission.sky==='dawn'
 const free=i===8,sea=i===3||i===7||i===2,city=i===5,air=i===1||i===4||i===7,lo=renderer.software
 const iron=0x354656,slate=0x57718a,amber=0xe57126,snow=night?0x9bb9d6:0xe0ebf2,blue=0x328bae
 const lamp=M(0xffac48,'lit'),ice=M(0x76eaff,'lit'),red=M(0xff4536,'lit'),lilac=M(0xec79ff,'lit')
 world.fog=new T.FogExp2(night?0x4f537b:dawn?0x94a1b4:0x6989a4,air?.00126:.00196)
 world.userData.grade=night?[.74,.82,1.04]:dawn?[1.08,.97,.92]:[.97,1,1.01]
 sky.userData.center=night?.604:dawn?.379:.68
 sky.rotation.y=night?.9:dawn?-.8:-1.48
 sky.userData.wide=true
 sky.scale.y=.82
 sun.color.set(night?0x91b7ff:dawn?0xffd4aa:0xfff3e2)
 sun.intensity=night?1.16:1.79
 world.children.find(x=>x.isHemisphereLight).intensity=night?.94:1.59
 const chunks=new Map(),walls=[],anim=[]
 function group(x,z){
  let key=Math.floor(x/168)+'/'+Math.floor(z/168)
  if(!chunks.has(key)){
   let p=G(world);p.userData.terrain=true;chunks.set(key,p)
  }
  return chunks.get(key)
 }
 let begin={x:0,z:510},path=[begin,...mission.steps]
 function gap(x,z){
  let d=Infinity
  for(let j=1;j<path.length;j++){
   let a=path[j-1],b=path[j],u=b.x-a.x,v=b.z-a.z
   let t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
   d=Math.min(d,Math.hypot(x-a.x-t*u,z-a.z-t*v))
  }
  return d
 }
 function wall(x,z,w,d,h){walls.push({x,z,w:w/2,d:d/2,h})}
 // Shallow rippled water and ice use separate materials at the marina.
 const water=night?0x1b3655:dawn?0x216183:0x20506b
 function base(x,w,color,k){
  let geo=new T.PlaneGeometry(w,2240,lo?16:44,lo?30:62).rotateX(-pi/2)
  let uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*w/21,uv.getY(j)*109)
  let p=group(x,0),o=mesh(p,geo,M(color,k),x,-.19,0)
  o.receiveShadow=o.skip=true
 }
 if(free){base(-515,1230,snow,'ice');base(615,1030,water,'iron')}
 else base(0,2260,sea?water:snow,sea?'iron':'ice')
 // Irregular terrain tiers. Facets pick up the sky and retain their own snow lines.
 const faces=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:3})
 const rockChunks=new Map()
 function ridge(x,z,w,h,berg=false,distant=false){
  let parent=group(x,z)
  if(!rockChunks.has(parent))rockChunks.set(parent,{pos:[],colors:[]})
  let {pos,colors}=rockChunks.get(parent)
  let rings=[],n=distant?11:lo?7:11,shift=rnd()*tau,rx=rnd()*.54-.27,rz=rnd()*.48-.24
  let radii=Array.from({length:n},()=>.8+rnd()*.49)
  let tiers=berg?[[1,-.04],[.91,.45],[.61,.82],[.41,.96],[0,1]]:[[1,-.07],[.67,.3],[.38,.62],[.14,.86],[0,1]]
  for(let [r,y] of tiers){
   let row=[]
   for(let j=0;j<n;j++){
    let a=shift+tau*j/n+.19*y,l=r*radii[j]*w*(.87+.24*rnd())
    row.push(V(x+Math.cos(a)*l+rx*w*y,h*(y+(r&&y>0?(rnd()-.5)*.19:0))-.71,z+Math.sin(a)*l+rz*w*y))
   }
   rings.push(row)
  }
  let paint=new T.Color(),norm=V(),side=V()
  function triangle(a,b,c){
   norm.subVectors(b,a).cross(side.subVectors(c,a)).normalize()
   let y=(a.y+b.y+c.y)/(3*h),up=norm.y
   let white=berg?up>.42||y>.78:y>.34&&up+y*.45>.84+rnd()*.19||y>.79||up>.89
   paint.set(white?(night?0x99b7d2:0xeaf2fa):berg?0x7eb7d5:y>.36?0x506984:0x364c63)
   paint.multiplyScalar((.72+rnd()*.33)*(distant?.88:1))
   for(let v of [a,b,c]){pos.push(v.x,v.y,v.z);colors.push(paint.r,paint.g,paint.b)}
  }
  for(let k=1;k<rings.length;k++){
   let prev=rings[k-1],curr=rings[k]
   for(let j=0;j<n;j++){
    let l=(j+1)%n
    triangle(prev[j],curr[j],prev[l])
    if(k<rings.length-1)triangle(curr[j],curr[l],prev[l])
   }
  }
 }
 let oldSeed=seed
 for(let j=0;j<51;j++){
  let a=j*tau/51,r=838+rnd()*160
  ridge(Math.sin(a)*r,Math.cos(a)*r*1.18,139+rnd()*172,(sea?22:34)+rnd()*(sea?70:110),false,true)
 }
 seed=oldSeed
 for(let j=0;j<67*4;j++)rnd()
 for(let j=0;j<120;j++){
  let x=(rnd()-.5)*1160,z=(rnd()-.5)*1360,w=8+rnd()*(air?68:44)
  if(Math.abs(z-510)<120&&Math.abs(x)<184||gap(x,z)<w+83||free&&Math.abs(x)<176||city||i===2&&Math.abs(x)<160)continue
  if(i===7&&rnd()>.5)continue
  let saved=seed
  ridge(x,z,w,sea||free&&x>100?5+w*.48:9+w*.9,sea||free&&x>100)
  if(Math.abs(x)<550&&Math.abs(z)<685)wall(x,z,w*1.47,w*1.47,w*.83)
  seed=saved;rnd()
 }
 for(let [parent,{pos,colors}] of rockChunks){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  geo.computeVertexNormals()
  let obj=mesh(parent,geo,faces,0,0,0);obj.skip=true
 }
 function pine(x,z,h){
  let p=group(x,z)
  Y(p,x,h*.42,z,.16,h*.8,0x1e3a4b,'y',5,h*.234)
  Y(p,x,h*.53,z,.06,h*.62,0x4a645f,'y',5,h*.246)
  Y(p,x,h*.72,z,0,h*.66,snow,'y',5,h*.181)
 }
 if(!city&&!sea)for(let j=0;j<(lo?240:570);j++){
  let x=rnd()*1000-500,z=rnd()*1300-650
  if(Math.abs(z-510)<126&&Math.abs(x)<150||gap(x,z)<39||free&&x> -54)continue
  pine(x,z,4+rnd()*12)
 }
 if(i===0||i===6)for(let a of both)for(let j=0;j<99;j++){
  let z=484-j*3.62,x=(23+10*Math.sin(j/8)+rnd()*17)*a
  if(gap(x,z)>20)pine(x,z,4+rnd()*13)
 }
 if(sea||free)for(let n=0;n<(lo?460:1030);n++){
  let x=free?101+rnd()*500:rnd()*1100-550,z=rnd()*1340-670
  let p=group(x,z),w=rnd()*8+1
  B(p,x,-.124,z,w,.06,.17+rnd()*.55,rnd()>.36?0x65a5b4:0xadcddd).rotation.y=rnd()*.3
 }
 // Route ribbons and raised shoulder markers.
 function road(x,z,u,v,w,runway=false,bridge=false){
  let angle=Math.atan2(u-x,z-v),d=Math.hypot(x-u,z-v),c=Math.cos(angle),s=Math.sin(angle)
  let dist=bridge?24:runway?21:17,n=Math.ceil(d/dist)
  for(let j=0;j<n;j++){
   let a=(j+.5)*d/n,X=x+s*a,Z=z-c*a,p=group(X,Z)
   let strip=(dx,y,width,h,len,col,k='')=>{let o=B(p,X+dx*c,y,Z+dx*s,width,h,len,col,k);o.rotation.y=-angle;return o}
   strip(0,-.085-(j%2)*.006,w,.16,d/n+.02,city?0x243449:bridge?0x4b5a66:runway?0x4c6172:0x7e939f,'iron')
   strip(0,.018,.35,.03,d/n*.47,runway||city?snow:lamp)
   for(let side of both){
    if(!city&&!bridge&&!runway){
     strip(side*3.75,.008,.51,.011,d/n,0x6d7f90,'ice')
     strip(side*4.54,.008,.32,.011,d/n,0x738793,'ice')
     let bank=strip(side*(w*.5+.83),.11,3.8,.36,d/n,snow)
     bank.rotation.order='YXZ';bank.rotation.z=side*.062
    }
    strip(side*(w*.5-1.19),.012,.26,.025,d/n,city?ice:0xe7edf3)
    strip(side*(w*.5-.48),.42,.22,.95,.29,iron)
    strip(side*(w*.5-.48),.94,.34,.29,.32,side<0?lamp:ice)
    if(runway&&j>n-4)for(let r=0;r<4;r++)strip(side*(3+3*r),.035,1.73,.014,11,snow)
   }
  }
 }
 if(!air&&!sea&&!free){
  for(let j=1;j<path.length;j++){
   let {x,z}=path[j-1],b=path[j]
   road(x,z,b.x,b.z,city?33:23)
   Y(group(x,z),x,-.12,z,city?16.5:11.5,.16,city?0x243449:0x7e939f,'y',18)
  }
  road(0,566,0,510,city?33:23)
 }
 if(air||free){
  road(0,613,0,i===7?292:178,39,true)
  B(group(0,510),0,-.56,491,free?192:154,.84,234,slate,'tile')
  for(let x of [-32,32]){
   for(let z of [470,536]){
    let p=group(x,z)
    Y(p,x,.01,z,11,.13,iron,'y',24)
    ring(p,x,.13,z,9,.19,lamp,true)
    for(let s of both)B(p,x+s*2,.15,z,.85,.12,7,snow)
    B(p,x,.15,z,4,.12,1,snow)
   }
  }
 }
 function hangar(x,z,size=1){
  let p=group(x,z),s=size
  B(p,x,6*s,z,30*s,12*s,26*s,slate,'iron')
  B(p,x,12*s,z,31*s,1.09*s,27*s,snow)
  B(p,x,9.6*s,z,30.2*s,1*s,26.3*s,amber)
  B(p,x,4*s,z+13*s,19*s,8*s,.34,iron,'tile')
  B(p,x,8.3*s,z+13.3*s,19*s,.34,.25,lamp)
  for(let a of both)for(let n=-2;n<=2;n++)B(p,x+a*15.14*s,7*s,z+4.5*n*s,.46,1.38*s,3.4*s,ice)
  wall(x,z,30*s,26*s,12*s)
 }
 function tower(x,z,h){
  let p=group(x,z)
  Y(p,x,h/2,z,3,h,slate,'y',8,5)
  Y(p,x,h,z,7,4,iron,'y',8,4)
  Y(p,x,h+3,z,7.31,2.31,ice,'y',8,6.81)
  Y(p,x,h+4.7,z,7.8,1,snow,'y',8)
  Y(p,x,h+10,z,.24,11,steelTone,'y',6)
  Y(p,x,h+15,z,.62,1,red)
  wall(x,z,9,9,h+4)
 }
 const steelTone=0x253c51
 if(!sea||i===7){
  for(let a of both){
   if(free&&a>0)continue
   for(let z of [440,503,572])hangar(a*(free?88:59),z,.83)
  }
  tower(-38,395,24)
 }
 if(i===2){
  road(0,635,0,-680,48,false,true)
  for(let z of [-494,488]){
   B(group(0,z),0,-.45,z,262,.7,390,slate,'stone')
   for(let x of both)for(let n=0;n<3;n++)hangar(103*x,z+n*45-45)
  }
  for(let a of both){
   for(let z of [-297,-99,99,297]){
    let p=group(a*28,z)
    B(p,27*a,33,z,5,68,6,slate)
    B(p,27*a,67,z,5.5,3,6.5,red)
    if(a===1)B(p,0,53,z,54,5,6,iron)
    for(let n=1;n<=8;n++){
     let b=11*n
     for(let side of both)rod(p,V(27*a,64,z),V(23*a,1,z+b*side),.19,0xc4d7e0,5)
    }
   }
  }
 }
 if(i===3||free){
  let x=free?129:0
  for(let z of [534,352,-483]){
   let a=free?-1:z===352?1:-1,X=x+53*a,p=group(X,z)
   B(p,X,.37,z,66,1,84,iron,'stone')
   hangar(X+13*a,z,.73)
   for(let t of [-25,25]){
    B(p,X-21*a,15,z+t,3.8,31,4,amber)
    B(p,X-32*a,30,z+t,44,2.2,3,amber)
    rod(p,V(X-21*a,39,z+t),V(X-53*a,30,z+t),.38,steelTone)
    Y(p,X-21*a,35,z+t,.75,9,iron)
    B(p,X-53*a,30,z+t,1,.91,3.1,lamp)
   }
   if(!free)wall(X,z,66,84,2)
  }
  if(i===3){let p=group(47,-510);B(p,47,4,-510,26,9,97,iron,'iron');B(p,47,10,-510,26,3,93,amber)
   B(p,47,15,-496,20,13,27,snow);B(p,47,20,-496,21,2.4,28,ice);tower(47,-509,22);wall(47,-510,26,97,20)}
 }
 if(city){
  for(let x=-456;x<=456;x+=57)for(let z=-627;z<=600;z+=57){
   if(gap(x,z)<56||Math.abs(z-500)<98&&Math.abs(x)<103||rnd()<.13)continue
   let p=group(x,z),h=19+rnd()*84,w=16+rnd()*19,c=rnd()>.59?lilac:rnd()>.5?lamp:ice
   B(p,x,h/2,z,w,h,w,iron,'tile')
   for(let n=4;n<h;n+=lo?12:6)B(p,x,n,z,w+.2,1.1,w+.21,n%3===1?c:0x577695)
   B(p,x,h,z,w+1,.47,w+1,c)
   B(p,x+w*.5,h*.56,z+w*.35,.43,h*.8,.59,c)
   wall(x,z,w,w,h)
  }
  for(let j=0;j<12;j++){
   let z=160-j*12,x=161+j*1.08,p=group(x,z)
   for(let a of both)B(p,x+a*19,8,z,1,16,2,steelTone)
   B(p,x,16,z,39,.88,3,iron);B(p,x,15.45,z+.15,37,.35,1,j%3?lilac:ice)
  }
 }
 if(i===0||i===6||i===4||free){
  for(let j=0;j<12;j++){
   let x=i===6?-188:free?-184:308+(j%2)*55,z=135-j*59,p=group(x,z)
   Y(p,x,23,z,1.1,46,snow,'y',8,2.43)
   let blades=G(world,x,45,z+1.5)
   for(let j=0;j<3;j++){
    let a=j*tau/3
    B(blades,Math.sin(a)*12,Math.cos(a)*12,0,1.46,23,.66,snow).rotation.z=-a
    B(blades,Math.sin(a)*22,Math.cos(a)*22,.1,1.49,2.7,.69,amber).rotation.z=-a
   }
   E(blades,0,0,.4,2,2,2,iron,8);anim.push(batch(blades));wall(x,z,5,5,46)
  }
 }
 if(i===0||i===6||i===4){
  let end=path.at(-1)
  for(let a of both)hangar(end.x+48*a,end.z-19,1.2)
  tower(end.x+54,end.z+33,23)
 }
 for(let p of chunks.values()){batch(p);for(let a of p.children)a.castShadow=false}
 let pos=new Float32Array(7200)
 for(let j=0;j<pos.length;j++)pos[j]=(rnd()-.5)*104
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const flakes=new T.Points(geo,new T.PointsMaterial({color:0xe3f6ff,size:.091,transparent:true,opacity:.56,depthWrite:false,map:gradient(true)}))
 world.add(flakes)
 return {walls,snow:flakes,dispose(){faces.dispose()},update(dt,P){
  sky.position.copy(P)
  for(let a of anim)a.rotation.z+=dt*.56
  let N=3*Math.min(2400,geo.drawRange.count)
  for(let j=0;j<N;j+=3){pos[j]+=dt*1.6;pos[j+1]-=dt*3.29;if(pos[j+1]<-52)pos[j+1]+=104;if(pos[j]>52)pos[j]-=104}
  geo.attributes.position.needsUpdate=true
  flakes.position.set(Math.round(P.x/24)*24,Math.round(P.y/24)*24,Math.round(P.z/24)*24)
 }}
}

