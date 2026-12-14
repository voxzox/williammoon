import {readDevice,drawingBudget,PerformanceTuner,graphicsModes,presets,mouseCamera} from './device.js'
import {chapters,region} from './campaign.js'
import {garage,operations} from './routes.js'
import {createFleet} from './fleet.js'
const totalMissions=chapters.length+operations.length-1
chapters.push(...operations)
let fleet=null,freeRide=0
import {beginFall,advanceFall,releaseActor} from './fall.js'
import {getRenderer} from './software.js?v=6'
import * as T from './assets/three.module.min.js'
import {RoundedBoxGeometry} from './assets/RoundedBoxGeometry.js'
const V=(...v)=>new T.Vector3(...v), PI=Math.PI,TAU=2*PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,rand=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),$=id=>document.getElementById(id);
function G(p,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);p?.add(o);return o}
const mats={},textures={};
function paint(w,h,fn,repeat=false){let el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function tex(k){return textures[k]??=paint(512,512,c=>{
 c.fillStyle=k==='ice'?'#f3f6f8':'#dbdee3';c.fillRect(0,0,512,512);
 for(let n=4;n<=512;n*=2){
 let b=document.createElement('canvas');b.width=b.height=n+1;let q=b.getContext('2d'),im=q.createImageData(n+1,n+1);
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){let i=((n+1)*y+x)*4,v=x===n?im.data[i-4*n]:y===n?im.data[x*4]:rand()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
 q.putImageData(im,0,0);c.globalAlpha=(n===512?.32:.13)*(k==='iron'?.5:1);c.globalCompositeOperation='overlay';c.drawImage(b,.5,.5,n,n,0,0,512,512)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(k==='stripe'){c.fillStyle='#141b25';for(let x=0;x<820;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x+64,0);c.lineTo(x-192,512);c.lineTo(x-256,512);c.fill()}}
 if(k==='tile'||k==='stone'){
 let s=k==='tile'?128:256;for(let x=0;x<512;x+=s)for(let y=0;y<512;y+=s){
 c.fillStyle='rgba(0,0,0,'+rand()*.12+')';c.fillRect(x,y,s,s);c.strokeStyle='#0c1e2c99';c.lineWidth=k==='tile'?3:1.4;c.strokeRect(x,y,s,s);c.strokeStyle='#ffffff8f';c.lineWidth=1;c.strokeRect(x+2,y+2,s-4,s-4);
 for(let dx of [9,s-9])for(let dy of [9,s-9]){c.fillStyle='#30353ba1';c.beginPath();c.arc(x+dx,y+dy,2,0,TAU);c.fill()}}}
 if(k==='ice')for(let x of [144,368]){c.fillStyle='#1c29311b';c.fillRect(x-16,0,32,512);for(let i=0;i<512;i+=9){c.fillStyle='#353f4c19';c.fillRect(x-14,i,28,5)}}
 if(k==='cloth'){for(let x=-512;x<512;x+=5){c.strokeStyle='#0004';c.beginPath();c.moveTo(x,0);c.lineTo(x+512,512);c.stroke();c.fillStyle='#fff3';c.fillRect(0,x,512,1)}}
 for(let i=0;i<4800;i++){c.fillStyle=rand()>.6?'#ffffff52':'#06142027';c.fillRect(rand()*512,rand()*512,1+rand()*2,k==='iron'?rand()*6:rand()*3)}
 },true)}
function M(color,k=''){if(color?.isMaterial)return color;let id=color+'-'+k;if(mats[id])return mats[id];
 let m=k==='lit'?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,map:k?tex(k):null,specular:k==='iron'?0x434b59:k==='tile'?0x475664:0x101215,shininess:22});m.userData.k=k;return mats[id]=m}
function mesh(p,geo,m,x,y,z){let o=new T.Mesh(geo,M(m));o.position.set(x,y,z);p.add(o);return o}
function B(p,x,y,z,w,h,d,m,k='',r=0){let div=n=>p.bake?Math.min(65,Math.ceil(n/1.4)):1;
 let geo=r&&!(renderer?.software&&Math.min(w,h,d)<.045)?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d,div(w),div(h),div(d));
 if(k&&k!=='lit'){let {position:v,uv:u,normal:n}=geo.attributes,s=k==='ice'?6:k==='stripe'?2:k==='tile'||k==='stone'?6:r?.5:3;
 for(let i=0;i<u.count;i++)u.setXY(i,(Math.abs(n.getX(i))>.65?v.getZ(i):v.getX(i))/s,(Math.abs(n.getY(i))>.65?v.getZ(i):v.getY(i))/s)}
 return mesh(p,geo,M(m,k),x,y,z)}
function Y(p,x,y,z,r,h,m,axis='y',n=14,r2=r){let o=mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z);if(axis==='x')o.rotation.z=PI/2;if(axis==='z')o.rotation.x=PI/2;return o}
function E(p,x,y,z,w,h,d,m,n=12){return mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.67)).scale(w,h,d),m,x,y,z)}
function rod(p,a,b,r,m,n=9){let d=b.clone().sub(a),v=b.clone().lerp(a,.5),o=Y(p,v.x,v.y,v.z,r,d.length(),m,'y',n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function ring(p,x,y,z,r,a,m,floor=false,n=28){let o=mesh(p,new T.TorusGeometry(r,a,6,n),m,x,y,z);if(floor)o.rotation.x=PI/2;return o}
function plane(p,x,y,z,w,h,m,rx=0,ry=0){let o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.set(rx,ry,0);return o}
function gradient(core=false){return textures['g'+core]??=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [v,a] of (core?[[0,1],[.18,.9],[.46,.42],[.8,.08],[1,0]]:[[0,1],[.05,.73],[.19,.31],[.48,.08],[1,0]]))g.addColorStop(v,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)})}
function glow(p,x,y,z,s,color,opacity=.8,core=false){let o=new T.Sprite(new T.SpriteMaterial({map:gradient(core),color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,fog:false}));o.position.set(x,y,z);o.scale.setScalar(s);p.add(o);return o}
const clones={};
function batch(g,bake){
 let pool={},gone=[];
 for(let o of g.children){if(!o.isMesh||o.skip)continue;
 let m=o.material,k=m.userData.k??m.uuid;
 if(!clones[k]){let a=m.clone();a.color.set(0xffffff);a.vertexColors=true;clones[k]=a}
 // Keep software-rendered scenery in spatial chunks so offscreen props can be skipped.
 let bucket=k
 if(bake&&renderer?.software)bucket=k+'@'+Math.floor(o.position.x/13)+','+Math.floor(o.position.z/16)
 let q=pool[bucket]??={m:clones[k],v:0,i:0,list:[]};
 o.updateMatrix();let geo=o.geometry;geo.applyMatrix4(o.matrix);
 q.list.push(o);q.v+=geo.attributes.position.count;q.i+=geo.index?.count??geo.attributes.position.count;gone.push(o)}
 if(gone.length)g.remove(...gone);
 let shade=new T.Color();
 for(let {m,v:count,i:idx,list} of Object.values(pool)){
 let geo=new T.BufferGeometry(),v=new Float32Array(count*3),n=new Float32Array(count*3),uv=new Float32Array(count*2),c=new Float32Array(count*3),i=count>65535?new Uint32Array(idx):new Uint16Array(idx);
 let cur=0,p=0;
 for(let o of list){
 let {attributes:a,index:ind}=o.geometry,l=a.position.count;
 v.set(a.position.array,cur*3);n.set(a.normal.array,cur*3);uv.set(a.uv.array,cur*2);
 for(let j=0;j<(ind?ind.count:l);j++)i[p++]=cur+(ind?ind.array[j]:j);
 for(let j=cur*3;j<(cur+l)*3;j+=3){shade.copy(o.material.color);
 if(bake&&!m.isMeshBasicMaterial)bake(shade,v[j],v[j+1],v[j+2],n[j],n[j+1],n[j+2]);c[j]=shade.r;c[j+1]=shade.g;c[j+2]=shade.b}
 cur+=l;o.geometry.dispose()}
 for(let [key,a] of Object.entries({position:v,normal:n,uv,color:c}))geo.setAttribute(key,new T.BufferAttribute(a,key==='uv'?2:3));
 geo.setIndex(new T.BufferAttribute(i,1));let o=mesh(g,geo,m,0,0,0);o.skip=true;o.receiveShadow=true;o.castShadow=!m.transparent&&!m.isMeshBasicMaterial}
 return g}
function lights(s,gun=false){let h=new T.HemisphereLight(0xd2e8ff,0x788697,gun?1.6:1.5),key=new T.DirectionalLight(0xe1f1ff,gun?2.1:1.62);key.position.set(-22,33,-23);s.add(key,key.target,h);if(gun){let l=new T.DirectionalLight(0xffc689,1.9);l.position.set(4,3,-2);s.add(l)}return key}
const arms=[
 ['VXR-7','돌격소총','안정적인 연속 사격',30,180,36,.103,1.46,1.6,.009,.031,0x4e5865,0xffa63f,.65],
 ['MICA-9','기관단총','빠른 연사와 짧은 교체 시간',42,210,24,.067,1.19,1.35,.021,.018,0x4e635b,0x6ee5d7,.49],
 ['SABLE-12','산탄총','한 번에 퍼지는 9발의 탄환',8,56,21,.68,1.92,1.22,.066,.097,0x874630,0xfb8051,.79],
 ['POLARIS','정밀소총','망원 조준경과 강력한 단발 사격',6,42,168,.88,1.9,3.5,.005,.081,0x89959e,0xc2eaff,.91],
 ['EMBER','보조 권총','언제든 꺼낼 수 있는 예비 무기',15,Infinity,46,.2,1.04,1.39,.012,.059,0x48515b,0xffb32c,.255]
].map(([name,type,desc,n,stock,damage,rate,load,zoom,spread,kick,col,trim,len])=>({name,type,desc,n,stock,damage,rate,load,zoom,spread,kick,col,trim,len}));
const steel=0x48545f,ink=0x171f29,black=0x10141a,dark=0x2b3540,grey=0x808b94,safety=0xffb436;
function weapon(id,hands){
 let p=G(),{col:C,trim:A,len:L}=arms[id],H=id===4,S=id===3,short=id===1,lit=M(A,'lit');
 const b=(x,y,z,w,h,d,c,r=.004)=>B(p,x,y,z,w,h,d,c,'iron',r),zyl=(x,y,z,r,l,c,n=14)=>Y(p,x,y,z,r,l,M(c,'iron'),'z',n);
 if(!H){
 b(0,-.01,.115,.084,.109,.24,ink,.012);b(0,.025,.115,.095,.06,.22,dark,.014);b(0,-.043,.22,.099,.177,.04,black,.012);
 for(let i=0;i<7;i++)b(0,.043,.058+i*.02,.098,.021,.009,steel);
 b(0,-.009,-.106,.105,.125,.29,C,.015);b(0,.025,-.092,.109,.062,.28,dark,.009);
 b(0,-.022,.033,.091,.102,.032,black,.012);b(0,.022,.039,.076,.042,.037,steel,.009);
 b(0,-.063,-.098,.094,.062,.22,ink,.01);b(0,-.142,-.015,.058,.153,.08,black,.009).rotation.x=.24;
 b(0,-.17,-.164,.061,short?.24:.185,.097,steel,.008).rotation.x=-.15;
 for(let i=0;i<4;i++)b(0,-.17,-.129-i*.02,.064,.162,.009,ink,.003).rotation.x=-.15;
 b(0,-.244,-.181,.07,.025,.103,black);
 let fore=short?.12:id===2?.27:S?.35:.24;
 zyl(0,.006,-(L+.21)/2,.027,L-.20,ink);b(0,.001,-.22-fore/2,.092,.10,fore,C,.009);
 if(id===2){zyl(0,-.045,-.447,.032,.49,steel);zyl(0,-.042,-.39,.046,.198,black);zyl(0,-.045,-.7,.03,.036,C)}
 for(let k=0;k<Math.floor(fore/.03);k++){b(0,.017,-.24-k*.029,.094,.023,.018,black,.003);b(0,-.029,-.24-k*.029,.096,.016,.02,steel,.003)}
 for(let t of [-1,1]){
 b(t*.055,.009,-.107,.009,.02,.18,black);b(t*.058,.008,-.129,.012,.012,.094,grey);b(t*.054,-.03,-.046,.005,.013,.048,A,.001);
 for(let i=0;i<4;i++)Y(p,t*.055,-.04,-.02-i*.06,.006,.009,grey,'x',6)}
 for(let j=0;j<4;j++)zyl(0,.006,-L+.03+j*.02,.036,.014,steel);
 zyl(0,.006,-L+.01,.041,S?.225:.092,black);zyl(0,.006,-L-.026,.042,.008,C);
 b(0,.061,-.205,.073,.015,.453,ink);for(let n=0;n<(short?21:28);n++)b(0,.073,.012-n*.016,.079,.012,.009,steel,.0015);
 b(0,.088,-.094,.084,.023,.141,black);b(0,.10,-.093,.093,.013,.122,grey);
 b(0,.071,.026,.121,.021,.042,black);b(0,.071,.048,.054,.01,.003,A,.001);
 if(S){
 zyl(0,.156,-.12,.058,.272,ink,24);
 for(let z of [.021,-.269]){zyl(0,.156,z,.079,.107,dark,32);for(let i=0;i<6;i++)zyl(0,.156,z-.047+i*.016,.081,.005,steel,32)}
 zyl(0,.156,.075,.069,.004,0x0b222c,32);ring(p,0,.156,.078,.067,.005,ink);Y(p,0,.223,-.122,.032,.058,black);Y(p,.068,.156,-.126,.029,.06,black,'x')
 }else{
 for(let t of [-1,1]){
 b(t*.048,.138,-.09,.015,.084,.067,ink);b(t*.048,.139,-.054,.011,.068,.009,steel);
 b(t*.044,.184,-.09,.016,.039,.067,ink).rotation.z=t*.65;b(t*.038,.115,-.051,.011,.006,.005,lit,.001);
 for(let y of [.13,.17])zyl(t*.048,y,-.05,.0035,.007,grey,6)}
 b(0,.2,-.09,.077,.015,.067,ink);b(0,.2,-.054,.066,.01,.009,steel);b(0,.108,-.081,.084,.015,.076,black);b(0,.109,-.041,.023,.003,.006,lit,.001);
 Y(p,.066,.135,-.087,.021,.024,steel,'x');plane(p,0,.151,-.09,.082,.077,new T.MeshBasicMaterial({color:0x68d5f6,transparent:true,opacity:.09,depthWrite:false}));
 E(p,0,.151,-.085,.002,.002,.002,M(0xff4524,'lit'),8)}
 for(let s of [-1,1]){zyl(s*.038,.012,.053,.008,.008,grey,8);zyl(s*.038,.012,.058,.004,.002,black,6)}
 }else{
 b(0,0,-.089,.082,.073,.29,C,.009);b(0,-.055,-.05,.079,.05,.204,black,.009);b(0,-.115,.002,.069,.17,.094,ink,.01).rotation.x=.2;b(0,.012,-.088,.084,.023,.268,steel,.006);
 for(let i=0;i<7;i++)b(0,.008,.038-i*.012,.085,.037,.005,black,.001);
 zyl(0,0,-.234,.025,.049,black);b(0,.005,.061,.071,.058,.015,ink);
 for(let s of [-1,1]){b(.024*s,.044,.032,.022,.031,.035,black);zyl(.024*s,.048,.051,.004,.005,lit)}
 b(0,.045,-.21,.011,.022,.018,black);b(0,.048,-.197,.006,.008,.009,lit,.001)}
 // Enamel inlay and stitched cuffs share the equipment accent color.
 for(let sign of [-1,1]){
  const edge=sign*(H?.042:.057)
  b(edge,H?-.017:-.031,H?-.148:-.159,.005,.006,H?.119:.093,A,.001)
  for(let i=0;i<3;i++)b(edge,H?-.018:-.032,-.065+.011*i,.006,.019,.004,A,.001).rotation.x=.42
  if(!H&&!S)b(.048*sign,.147,-.047,.006,.018,.003,A,.001)
 }
 if(hands)for(let s of [-1,1]){
 let x=s>0?.028:H?-.045:-.064,y=s>0||H?-.122:-.062,z=s>0?.024:H?-.03:short?-.268:-.338;
 let end=V(x,y,z),wrist=V(x+s*.078,y-.092,z+.126),back=V(s*.23-.064,-.34,.28),glove=M(0x282e36,'cloth');
 for(let n of [.036,.072])rod(p,wrist.clone().lerp(back,n),wrist.clone().lerp(back,n+.019),.084,M(n===.036?A:0x889299,'cloth'),12)
 rod(p,back,wrist,.082,M(0x525b63,'cloth'),14);rod(p,wrist,wrist.clone().lerp(end,.32),.074,glove);rod(p,wrist,wrist.clone().lerp(end,.10),.077,black);E(p,x,y,z,.068,.064,.105,glove);
 for(let f=0;f<4;f++){let t=z-.065+f*.037;E(p,x-s*.032,y+.014,t,.057,.026,.024,glove,9);b(x+s*.044,y+.019,t,.027,.045,.032,ink,.009).rotation.z=s*.35;rod(p,wrist.clone().lerp(back,.15+f*.11),wrist.clone().lerp(back,.17+f*.11),.084,glove)}
 E(p,x+s*.024,y+.046,z+.01,.032,.032,.084,glove).rotation.x=.23}
 batch(p);
 let muzzle=G(p,0,H?0:.006,-L-(S?.125:.059));glow(muzzle,0,0,0,.54,0xff7418,1);glow(muzzle,0,0,0,.163,0xffe9ac,1,true);
 for(let i=0;i<5;i++)rod(muzzle,V(),V(.085*Math.cos(i*1.257),.085*Math.sin(i*1.257),-.15),.009,M(0xffc469,'lit'),5)
 muzzle.visible=false;p.muzzle=muzzle;p.sy=H?.049:S?.156:.151;return p}

// Body sections are lofted in model space. Front and rear UV islands share the same 3D profile.
const troopers=[];
let uniform;
function fabric(){
 if(!uniform){
  let map=new T.TextureLoader().load('assets/arctic.webp')
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  uniform=new T.MeshPhongMaterial({map,color:0xffffff,vertexColors:true,shininess:9,specular:0x101417})
 }
 return uniform
}
function sculpt(parent,rows,side=0,tint=0xffffff,n=11,face=false){
 const pos=[],uv=[],idx=[],colors=[],tintColor=new T.Color(tint)
 for(let back=0;back<2;back++){
  for(let j=0;j<rows.length;j++){
   let [height,width,front,rear,py,cx,span,shift=0,depth=0]=rows[j]
   for(let i=0;i<=n;i++){
    let a=(i/n-.5+back)*PI,s=Math.sin(a),k=Math.cos(a),x=s*width,z=k*(back?rear:front)
    if(face&&!back){
     z+=.026*Math.exp(-((x/.018)**2+((py-119)/16)**2))
     z+=.006*Math.exp(-(((Math.abs(x)-.039)/.016)**2+((py-111)/14)**2))
    }
    pos.push(x+shift,height,z+depth)
    let center=(back?937:315.5)+(side||1)*cx
    uv.push((center+s*span)/1254,1-py/1254)
    let shade=(.86+.14*Math.abs(k))*(back?.9:1)
    colors.push(tintColor.r*shade,tintColor.g*shade,tintColor.b*shade)
    if(j&&i){let m=pos.length/3-1;idx.push(m-n-2,m-1,m-n-1,m-n-1,m-1,m)}
   }
  }
 }
 let geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(idx);geometry.computeVertexNormals()
 let o=mesh(parent,geometry,fabric(),0,0,0);o.skip=true;o.castShadow=true;o.receiveShadow=true;return o
}
function infantry(kind){
 const heavy=kind===2,helper=kind===3,shirt=[0xd9e5ea,0x93b3aa,0x677787,0xff9146][kind],cloth=[0xe9f3ff,0x9bb2a5,0x65778a,0x6f8ca4][kind],node=G(),hip=G(node,0,.927,0),body=G(hip),head=G(body,0,.671,.029)
 hip.name='pelvis';body.name='chest';head.name='head';
 const addBox=(p,x,y,z,w,h,d,m,r=.008)=>B(p,x,y,z,w,h,d,m,'',r)
 // Hip, layered jacket, hood and vest
 sculpt(hip,[[.157,.13,.09,.1,501,0,95],[.117,.199,.122,.133,524,0,119],[.075,.207,.134,.141,555,0,123],[.011,.191,.148,.151,591,0,119],[-.041,.178,.135,.137,618,0,110],[-.09,.077,.062,.065,639,0,60],[-.096,.001,.001,.001,636,0,1]],0,cloth)
 sculpt(body,[[.69,.089,.088,.08,147,0,44],[.661,.126,.094,.119,164,0,66],[.619,.159,.119,.169,191,0,77],[.564,.222,.146,.165,224,0,98],[.513,.235,.171,.182,263,0,106],[.449,.216,.174,.194,310,0,103],[.37,.196,.17,.198,355,0,105],[.31,.192,.185,.206,392,0,108],[.219,.188,.182,.202,454,0,106],[.162,.184,.167,.16,492,0,101],[.134,.17,.137,.142,510,0,94],[.105,.161,.098,.093,524,0,95]],0,helper?0xffc088:heavy?0xb7c7d2:0xffffff,15)
 if(!helper){
  for(let i=-1;i<=1;i++){
   let pouch=G(body,i*.1,.246,.122-Math.abs(i)*.024)
   pouch.rotation.y=i*.38
   sculpt(pouch,[[.095,.034,.029,.014,375,i*62,21],[.078,.048,.074,.026,392,i*62,24],[.03,.048,.077,.028,425,i*62,25],[-.031,.045,.074,.028,462,i*62,25],[-.068,.042,.055,.024,479,i*62,23],[-.077,.018,.007,.007,485,i*62,11]],0,0xffffff,6)
  }
 }
 sculpt(head,[[.207,.001,.001,.001,18,0,2],[.201,.058,.069,.079,24,0,27],[.183,.09,.105,.107,39,0,45],[.152,.109,.139,.125,61,0,58],[.126,.118,.144,.138,74,0,62],[.115,.115,.128,.133,80,0,63],[.109,.091,.099,.119,85,0,50],[.089,.09,.097,.121,98,0,49],[.064,.088,.107,.118,111,0,46],[.044,.083,.103,.105,124,0,43],[.014,.078,.106,.095,145,0,38],[-.008,.059,.097,.081,160,0,29],[-.024,.033,.074,.063,168,0,19],[-.032,.002,.003,.004,169,0,1]],0,0xfff5e9,22,true)
 for(let s of [-1,1]){
  E(head,.101*s,.061,-.007,.022,.047,.043,dark,8)
  Y(head,s*.118,.061,-.006,.031,.014,ink,'x',9)
  let bag=G(hip,s*.191,.074,.001);
  sculpt(bag,[[.06,.021,.044,.039,514,118,9],[.032,.034,.076,.064,533,119,18],[-.043,.036,.075,.062,578,119,18],[-.062,.02,.033,.03,588,119,11]],s,0xe7eaf0,6)
 }
 if(kind===1||heavy){
  addBox(head,0,.09,.097,.18,.054,.037,ink,.014)
  for(let s of [-1,1]){
   addBox(head,.045*s,.09,.116,.08,.041,.019,heavy?0x374958:0x76401d,.008).rotation.y=.24*s
   addBox(head,.045*s,.105,.128,.068,.004,.003,heavy?0xafdbed:0xf7ae5d,.001).rotation.y=.24*s
  }
 }
 if(heavy){
  E(head,0,.017,.066,.091,.074,.072,M(0x20272f,'cloth'))
  for(let i=-2;i<3;i++)addBox(head,i*.016,.023,.135,.006,.039,.005,black)
  addBox(body,0,.416,.168,.268,.163,.04,0x28323e,.019);
  for(let k=0;k<4;k++)addBox(body,0,.364+k*.031,.194,.226,.012,.009,steel)
 }
 if(helper){
  for(let s of [-1,1]){
   addBox(body,.124*s,.358,.138,.076,.378,.066,0xf38828,.027).rotation.z=-.063*s
   addBox(body,.124*s,.44,.176,.075,.048,.006,0xe8eff2)
   addBox(body,.126*s,.335,-.148,.068,.381,.115,0xe58232,.019)
  }
  addBox(body,0,.354,-.195,.273,.31,.067,0xed8528,.021);
  addBox(body,0,.363,-.231,.121,.035,.01,iceWhite);addBox(body,0,.363,-.232,.035,.121,.012,iceWhite)
 }
 // Helmet webbing, visor rim, unit tabs and a raised crown seam.
 const unit=helper?0xf99b42:heavy?0xc35536:kind===1?0xe29433:0x9db2bc
 const band=Y(head,0,.141,-.003,.119,.021,M(helper?0xff831e:0x364453,'cloth'),'y',18)
 band.scale.z=1.231
 addBox(head,0,.148,.144,.071,.032,.014,ink,.004)
 addBox(head,0,.148,.152,.038,.01,.004,unit)
 for(let s of [-1,1]){
  addBox(head,s*.114,.132,-.004,.018,.047,.092,dark,.006)
  addBox(head,s*.124,.132,.021,.007,.022,.031,unit)
  rod(head,V(s*.049,.183,.074),V(s*.046,.207,-.01),.0057,steel,5)
  rod(head,V(s*.046,.207,-.01),V(s*.058,.175,-.094),.0057,steel,5)
 }
 batch(head)
 // Limbs use independent pivots at the shoulder, elbow, hip, knee and ankle.
 for(let s of [-1,1]){
  let upper=G(body,.229*s,.492,0),lower=G(upper,0,-.311,0),hand=G(lower,0,-.279,0)
  upper.name='arm'+s;lower.name='elbow'+s;hand.name='hand'+s
  sculpt(upper,[[.071,.003,.003,.003,230,111,2],[.047,.055,.06,.067,246,117,19],[.014,.085,.094,.092,270,123,27],[-.048,.092,.1,.104,302,135,32],[-.105,.088,.098,.092,329,142,31],[-.153,.083,.09,.089,354,149,32],[-.207,.072,.083,.077,385,158,29],[-.258,.077,.08,.08,416,167,30],[-.307,.071,.071,.069,444,178,29],[-.339,.045,.039,.047,452,179,17],[-.346,.001,.001,.001,453,180,2]],s,shirt,8)
  sculpt(lower,[[.055,.002,.002,.002,409,166,2],[.028,.055,.053,.053,426,173,26],[-.007,.074,.072,.071,445,183,31],[-.061,.077,.08,.081,477,193,29],[-.126,.072,.076,.076,501,202,31],[-.166,.076,.075,.071,529,217,29],[-.207,.06,.068,.064,552,224,26],[-.243,.062,.061,.063,572,236,24],[-.272,.047,.047,.051,589,239,19],[-.285,.025,.025,.026,594,240,15]],s,shirt,8)
  sculpt(hand,[[.028,.038,.039,.038,581,239,14],[-.009,.05,.045,.049,604,241,22],[-.044,.052,.047,.045,633,246,24],[-.084,.042,.041,.036,662,252,16],[-.101,.024,.031,.025,679,252,12],[-.111,.003,.001,.001,684,251,3]],s,0xf2f4ff,7)
  E(hand,-s*.04,-.032,.039,.021,.044,.02,ink,8)
  if(heavy)addBox(upper,0,-.04,0,.207,.19,.208,dark,.05)
  if(kind===1||heavy)Y(upper,0,-.147,0,.096,.05,0xba4f2b,'y',12)
  addBox(upper,s*(heavy?.104:.088),-.055,.008,.014,.102,.116,ink,.006)
  for(let j=0;j<2;j++){
   addBox(upper,s*(heavy?.114:.098),-.049-j*.026,.008,.007,.012,.08,unit).rotation.x=s*.32
  }
  Y(lower,0,-.241,0,.065,.027,dark,'y',10)
  for(let j=0;j<3;j++)addBox(hand,s*.038,-.026-j*.019,.022,.015,.011,.056,0x334151)
  batch(lower);batch(upper);batch(hand);
  const leg=G(hip,s*.104,.003,0),shin=G(leg,0,-.435,0),boot=G(shin,0,-.377,0)
  leg.name='leg'+s;shin.name='knee'+s;boot.name='boot'+s;
  sculpt(leg,[[.08,.04,.06,.05,552,69,26],[.016,.099,.126,.136,597,72,43],[-.065,.111,.134,.128,635,73,52],[-.125,.116,.132,.125,669,78,52],[-.191,.105,.127,.112,715,87,52],[-.244,.113,.115,.108,743,89,54],[-.285,.101,.103,.107,772,90,49],[-.331,.087,.104,.092,799,90,42],[-.373,.089,.098,.096,831,92,39],[-.42,.079,.091,.076,855,96,34],[-.46,.056,.049,.056,879,97,29],[-.487,.01,.006,.011,890,98,4]],s,cloth,9)
  sculpt(shin,[[.074,.026,.039,.026,800,92,21],[.044,.078,.095,.067,825,95,36],[0,.081,.11,.082,860,97,35],[-.058,.073,.094,.078,902,101,35],[-.091,.08,.082,.096,929,104,39],[-.145,.09,.099,.102,961,105,41],[-.196,.078,.081,.094,996,110,37],[-.23,.085,.081,.087,1018,111,38],[-.269,.075,.079,.08,1045,114,36],[-.302,.066,.068,.072,1078,115,29],[-.345,.057,.061,.067,1108,117,22],[-.39,.054,.059,.06,1136,117,24]],s,cloth,9)
  sculpt(boot,[[.085,.049,.052,.061,1097,117,22],[.022,.055,.074,.068,1135,117,25],[-.021,.059,.101,.075,1160,118,25],[-.05,.066,.174,.085,1181,120,30],[-.08,.072,.206,.085,1207,123,33],[-.101,.071,.205,.082,1221,125,32],[-.112,.066,.193,.074,1226,125,30],[-.112,.002,.003,.003,1227,125,1]],s,0xf2f2f2,10)
 }
 if(!helper){
  let prop=G(body);prop.name='prop'
  addBox(prop,0,0,0,.074,.087,.56,ink);addBox(prop,0,.046,.081,.077,.034,.363,steel)
  addBox(prop,0,-.087,.03,.051,.14,.075,dark);Y(prop,0,.091,.006,.034,.139,black,'z');Y(prop,0,.012,.35,.022,.256,dark,'z')
  batch(prop)
 }
 batch(body);return node
}
const iceWhite=0xdceeff;
let sharedShade;
function soldier(kind){
 const node=(troopers[kind]??=infantry(kind)).clone(),hip=node.getObjectByName('pelvis'),body=node.getObjectByName('chest'),head=node.getObjectByName('head'),prop=node.getObjectByName('prop');
 const parts=(...names)=>[-1,1].map(s=>names.map(k=>node.getObjectByName(k+s)))
 let limbs=parts('leg','knee','boot'),arms=parts('arm','elbow','hand');
 if(kind===2)node.scale.setScalar(1.075)
 if(kind===1)node.scale.setScalar(.98)
 let flash=glow(prop||body,0,.012,.493,1.19,0xff9e36);flash.visible=false;
 sharedShade??=new T.MeshBasicMaterial({map:gradient(true),transparent:true,color:0x00050c,depthWrite:false,opacity:.88});
 let shadow=plane(node,0,.018,0,1.46,1.21,sharedShade,-PI/2)
 const e={node,hip,body,head,prop,limbs,arms,flash,shadow,kind,anim:0,phase:rand()*TAU,hurt:0,forward:1,strafe:0,weight:0,ready:0,fall:rand()<.5?-1:1}
 pose(e,0,0,0,0,false)
 return e
}
const down=V(0,-1,0)
function bend(parts,target,pole,a,b){
 const [upper,lower]=parts
 let line=target.clone().sub(upper.position),l=clamp(line.length(),Math.abs(a-b)+.002,a+b-.001);
 line.normalize();pole.addScaledVector(line,-pole.dot(line)).normalize()
 let m=(l*l+a*a-b*b)/(2*l),joint=line.clone().multiplyScalar(m).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-m*m)))
 upper.quaternion.setFromUnitVectors(down,joint.clone().normalize())
 let next=line.multiplyScalar(l).sub(joint).normalize().applyQuaternion(upper.quaternion.clone().invert())
 lower.quaternion.setFromUnitVectors(down,next)
}
function pose(e,dt,vx,vz,time,active){
 let {body,head,prop,limbs,arms,hip,kind}=e,helper=kind===3;
 let speed=Math.hypot(vx,vz),a=e.node.rotation.y
 const weight=1-Math.exp(-dt*12)
 if(speed>.04){e.forward=mix(e.forward,(vx*Math.sin(a)+vz*Math.cos(a))/speed,weight);e.strafe=mix(e.strafe,(vx*Math.cos(a)-vz*Math.sin(a))/speed,weight)}
 e.weight=mix(e.weight,Math.min(1,speed/.94),weight)
 e.ready=mix(e.ready,active?1:0,1-Math.exp(-dt*8))
 let walk=e.weight,ready=e.ready,breath=Math.sin(time*2.34+e.phase),hurt=e.hurt||0
 e.anim+=dt*clamp(speed*4.64,4.05,14.5)*Math.min(1,speed*6)
 let cycle=e.anim,step=Math.cos(cycle),lift=Math.abs(Math.cos(cycle)),side=e.fall
 let bob=walk*(.026*lift-.036)
 hip.position.set(.016*step*walk,.913-.045*ready+.005*breath+bob,0)
 hip.rotation.set(0,.094*walk*Math.sin(cycle),.028*walk*step,'YXZ')
 body.rotation.set(.025+.12*ready+walk*.046+.018*breath-hurt*.86-(e.flash.visible?.051:0),-.12*walk*Math.sin(cycle)-.087*ready,-.042*step*walk+hurt*side*.64)
 head.rotation.set(-body.rotation.x*.66-.043*ready,.19*Math.sin(.92*time+e.phase)*(1-ready)+.065*walk*Math.sin(cycle),-body.rotation.z*.41)
 if(prop){
  prop.position.set(-.078,.298+.181*ready+.01*breath-.046*walk,.353)
  prop.rotation.set(.43*(1-ready)+.028*step*walk-(e.flash.visible?.086:0),.99-.79*ready,-.063-.055*walk*step,'YXZ')
 }
 for(let i=0;i<2;i++){
  let s=i?1:-1,ph=cycle+PI*i,stride=Math.sin(ph)*walk*Math.min(.304,.15+speed*.045),up=Math.max(0,Math.cos(ph))*walk
  let heel=V(s*(.125+.024*ready)+stride*e.strafe,.105-hip.position.y+up*(.082+.016*speed),s*.084+stride*e.forward)
  bend(limbs[i],heel,V(.116*s,0,1),.435,.377)
  let [thigh,shin,foot]=limbs[i]
  foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.155*up,.085*s,0)))
  let wrist=prop?V(s*.032,-.035,i?.186:-.124).applyEuler(prop.rotation).add(prop.position):V(s*.306,-.054+.085*walk,-stride*.91+.051)
  bend(arms[i],wrist,V(s*.49,-1,-.46),.311,.279)
  arms[i][2].rotation.x=helper?.035:-.28
 }
}

function aurora(){
 return paint(3072,1536,(c,w,h)=>{
  let sky=c.createLinearGradient(0,0,0,h);
  for(let [f,v] of [[0,'#01070e'],[.32,'#031225'],[.40,'#08324a'],[.465,'#45618a'],[.50,'#b77572'],[.6,'#213b52'],[1,'#1d3449']])sky.addColorStop(f,v)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<8500;i++){c.fillStyle='rgba(210,255,255,'+rand()**3+')';c.fillRect(rand()*w,rand()*h*.47,.6+rand()*1.75,.6+rand()*1.75)}
  c.globalCompositeOperation='lighter'
  for(let k=0;k<3;k++)for(let x=0;x<w;x++){
   let a=TAU*x/w,z=.428+.024*Math.sin(4*a+.41)+.012*Math.cos(7*a+k*.55)+.011*Math.sin(17*a)+.005*Math.sin(39*a),y=h*z-k*15;
   let v=140+38*Math.sin(19*a)+95*rand(),m=c.createLinearGradient(0,22,0,-v)
   m.addColorStop(0,'rgba(26,210,154,0)');m.addColorStop(.1,'rgba(8,248,150,.43)');m.addColorStop(.21,'rgba(31,219,175,.27)');m.addColorStop(.65,'rgba(66,98,174,.10)');m.addColorStop(1,'rgba(73,35,138,0)')
   c.globalAlpha=.22+.54*(.5+Math.sin(a*8+k*.61)*.5)+rand()*.19;c.fillStyle=m;
   c.save();c.translate(x,y);c.transform(1,0,-.18,1,0,0);c.fillRect(0,-v,1.14,v+22);c.restore()
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(let k=0;k<3;k++){
   let z0=0
   for(let x=0;x<w;x++){
    let a=x/w*TAU,y=h*(.469+.013*k+.014*Math.sin(9*a+k)+.009*Math.sin(31*a)+.0035*Math.cos(63*a)+.0014*Math.sin(167*a)+.0007*Math.sin(415*a))
    c.fillStyle=['#405072','#243c56','#193045'][k];c.fillRect(x,y,1,h-y)
    c.fillStyle='rgba(189,211,221,'+(y<z0?.48:.13)+')';c.fillRect(x,y,1,rand()*(16-4*k));z0=y
   }
  }
 })
}
const scenes=[]
let extra=null,level=0,loaded=-1,eternal=false,passed=0,port,beaconBox,survivor,trail=[],contact=0
function selectWorld(){
 if(loaded===level&&!(level===totalMissions&&fleet?.startRide!==freeRide))return
 if(loaded>=0){
  for(let e of foes)releaseActor(e)
  for(let e of fx)world.remove(e.obj)
  foes.length=fx.length=0
  if(fleet){fleet.dispose();fleet=null;scenes[loaded]=null}
  else scenes[loaded]={world,walls,doors,zones,beacons,smoke,pools,sky,sun,snow,heli,rotor,caseBox,port,beaconBox,survivor,extra}
 }
 loaded=level
 if(scenes[loaded]){
  ;({world,walls,doors,zones,beacons,smoke,pools,sky,sun,snow,heli,rotor,caseBox,port,beaconBox,survivor,extra}=scenes[loaded])
 }else{
  walls=[];doors=[];zones=[];beacons=[];smoke=[];pools=[];port=caseBox=heli=rotor=beaconBox=survivor=extra=null;build()
 }
 shadowPos=10000;sun.castShadow=quality;sun.shadow.needsUpdate=true
}

let walls=[],doors=[],zones=[],beacons=[],smoke=[],pools=[];
let world,cam,renderer,gunScene,gunCam,guns=[],snow,sky,sun,shadowPos=1e3,caseBox,rotor,heli;
function build(){
 world=new T.Scene();world.fog=new T.FogExp2(0x4a6880,.0135);sun=lights(world);
 Object.assign(sun.shadow.camera,{left:-30,right:30,top:32,bottom:-32,near:1,far:130});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00038;sun.shadow.normalBias=.034;sun.shadow.autoUpdate=false;
 let sk=level===1?aurora():new T.TextureLoader().load('assets/'+(level>=6?chapters[level].sky:['sky','','dawn','night','sky','dawn'][level])+'.webp');sk.colorSpace=T.SRGBColorSpace;sky=mesh(world,new T.SphereGeometry(level>=6?1750:360,48,32),new T.MeshBasicMaterial({map:sk,side:T.BackSide,fog:false,depthWrite:false}),0,0,0);sky.rotation.y=level===2?-.79:level===3?.93:level===5?.44:-1.5;sky.renderOrder=-2;
 sky.userData.center=level===2?.376:level===3?.602:.68
 world.userData.grade=level>=2?[[1.087,.982,.881],[.81,.84,1.045],[.84,.925,.957],[1.1,.987,.879]][level-2]:null
 if(level>=6){
  fleet=createFleet(level-6,freeRide,{world,cam,P,sun,sky,renderer,$,V,G,B,Y,E,M,rod,glow,mesh,batch,ring,plane,gradient,news,ding,audio})
  snow=fleet.snow
  return
 }
 let p,ice=0xe8f4ff,amber=0xf5812a;
 function start(near,far){p=G(world);p.userData.terrain=true;p.bake=true;zones.push({p,near,far})}
 function pool(x,y,z,r,col,v=6){pools.push([x,y,z,r,new T.Color(col),v])}
 function end(){batch(p,(c,x,y,z,nx,ny,nz)=>{
 let inside=!level&&z< -7.94&&z> -60,a=(inside?.32:.91)*(.72+.28*clamp(y/1.36,0,1)),r=a,g=a,b=a;
 for(let l of pools){let dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,R=l[3],d2=dx*dx+dy*dy+dz*dz;if(d2>=R*R)continue;
 let D=Math.sqrt(d2)+.001,f=Math.max(0,(nx*dx+ny*dy+nz*dz)/D),q=(1-D/R)**2*(.16+f*.84)*l[5];r+=q*l[4].r;g+=q*l[4].g;b+=q*l[4].b}
 c.r*=r;c.g*=g;c.b*=b})}
 let b=(x,y,z,w,h,d,m,k='iron')=>B(p,x,y,z,w,h,d,m,k);
 function solid(x,y,z,w,h,d,m,k='stone'){let q={x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2};walls.push(q);if(m!=null)b(x,y,z,w,h,d,m,k);return q}
 function mark(x,y,z,w,h,label,bg='#162432',fg='#edf5ff',ry=0){
 let map=paint(512,128,c=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';c.font='98px Cond, sans-serif';c.fillText(label,256,66,459);c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(6,6,500,116)});
 plane(p,x,y,z,w,h,new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,ry)}
 function lamp(x,y,z,w=1.6,hot=true){let col=hot?0xff9637:0x7bddff;
 b(x,y+.06,z-.18,w+.27,.25,.49,ink);b(x,y,z+.082,w,.142,.078,hot?0xffdaa0:0xc8f5ff,'lit');
 pool(x,y-.58,z+.94,8,col,11);glow(p,x,y,z+.21,w*2.4,col,.66).scale.y*=.66}
 const aoM=new T.MeshBasicMaterial({map:paint(128,128,c=>{for(let x=0;x<28;x++){c.fillStyle='#fff1';c.fillRect(x,x,128-x*2,128-x*2)}}),color:0x03101c,transparent:true,opacity:.7,depthWrite:false});
 function ao(x,z,w,d){plane(p,x,.017,z,w*1.35+.58,d*1.35+.58,aoM,-PI/2)}
 function crate(x,z,w=2.1,h=1.6,d=2,m=0x515e60,y=0){
 if(!y)ao(x,z,w,d);solid(x,y+h/2,z,w,h,d,m,'iron');
 for(let s of [-1,1]){
 b(x,y+h/2+s*(h/2-.08),z,w+.07,.155,d+.07,dark);b(x+s*w*.392,y+h/2,z,.117,h+.04,d+.083,ink);
 b(x,y+h/2,z+s*(d/2+.015),w+.04,.072,.04,steel);b(x+s*(w/2+.036),y+h*.72,z,.08,.19,d*.96,dark);
 b(x,y+h*.7,z+s*(d*.5+.032),w*.34,.146,.05,safety,'stripe')}
 if(z>-8||z<-60)b(x,y+h+.043,z,w-.05,.062,d-.07,ice,'ice')}
 function container(x,z,m,L=7){
 solid(x,1.56,z,3.28,3.12,L,m,'iron');ao(x,z,3.28,L);
 for(let s of [-1,1]){
 for(let i=0;i<L/.34;i++)b(x+1.65*s,1.56,z-L*.5+.17+i*.34,.118,2.94,.161,m);
 for(let t of [-1,1]){b(x+1.64*s,1.56,z+t*L/2,.164,3.14,.163,dark);
 b(x+s*.8,1.56,z+t*(L*.5+.044),1.51,3,.066,steel);b(x+s*.78,1.56,z+t*(L*.5+.104),1.32,2.76,.085,m);
 for(let a of [-1,1])b(x+s*.77+a*.44,1.56,z+t*(L/2+.164),.07,2.9,.07,0x869193)}
 b(x,1.56+s*1.51,z,3.41,.13,L+.17,dark)}
 b(x,3.21,z,3.41,.15,L+.2,ice,'ice');mark(x+.76,1.76,z+L/2+.21,.74,.24,'BLK–07')}
 function gate(x,z,height,code,door=false){
 for(let s of [-1,1]){
 let side=17-s*x-2.67;solid(x+s*(side/2+2.67),height/2,z,side,height,1.1,0x65747e);
 b(x+s*2.86,2.38,z,.46,4.76,1.55,dark);b(x+s*2.88,1.55,z,.38,.75,1.62,safety,'stripe');
 b(x+s*3.18,2.48,z,.11,4.96,1.34,steel);b(x+s*2.81,3.52,z,.091,1.1,1.58,0xffb146,'lit')}
 solid(x,(height+4.44)/2,z,5.36,height-4.44,1.11,steel,'iron');b(x,4.6,z,6.98,.39,1.97,ink);b(x,4.36,z,5.7,.075,1.87,0xff9a24,'lit');
 mark(x,5.43,z+.586,5.45,1.12,code,'#853d1e');lamp(x,4.66,z+1.17,3.35);
 if(!door)return;
 let slab=solid(x,2.2,z,5.33,4.4,.36),o=G(world,x,0,z);
 for(let s of [-1,1]){
 B(o,s*1.331,2.2,0,2.654,4.4,.34,0x40525e,'iron');
 for(let n=0;n<10;n++)B(o,s*1.33,n*.44+.22,0,2.52,.392,.42,0x5a6b76,'iron');
 B(o,s*.147,2.2,0,.25,4.4,.475,dark,'iron');B(o,s*.147,2.2,0,.116,1.3,.477,0xffb648,'lit');B(o,s*1.33,.49,0,2.58,.28,.48,safety,'stripe')}
 doors.push({slab,o:batch(o),x,z,open:0,target:0})}
 function fence(x,z,L){
 solid(x,1.1,z,.32,2.2,L,steel);
 for(let i=0;i<L;i+=3){b(x,2.26,z-L/2+i,.19,4.55,.15,dark);b(x,3.71,z-L/2+i,.215,.31,.19,safety)}
 for(let i=0;i<=10;i++)b(x,2.33+i*.196,z,.038,.038,L,steel)}
 function beacon(x,y,z,s=3){let o=glow(p,x,y,z,s,0xff2510,1);beacons.push(o)}
 function pole(x,z){
 Y(p,x,4.7,z,.105,9.4,steel);Y(p,x,1.1,z,.23,2.2,dark);Y(p,x,2,z,.237,.38,amber);b(x,9.4,z,2.1,.18,.25,dark);
 for(let s of [-1,1]){b(x+s*.57,9.28,z,.84,.51,.35,ink);b(x+s*.57,9.24,z,.73,.35,.38,0xffdc9d,'lit');glow(p,x+s*.57,9.2,z+.25,5,0xff9c4f)}
 pool(x,6,z,14,0xffae5a,10)}
 if(level>=2){
  extra=region(level,{world,sun,start:(...args)=>{start(...args);return p},end,solid,crate,container,pool,mark,beacon,glow,mesh,G,M,B,Y,E,ring,rod,plane,batch,ao,paint})
  if(level===4)for(let i=0;i<2;i++){
   const person=soldier(3)
   if(i===1)person.node.scale.setScalar(.934)
   extra.locals.push(person);world.add(person.node)
  }
 }else if(level===1){
 world.fog=new T.FogExp2(0x395a72,.0112)
 sun.color.set(0xb9ebe5);sun.intensity=1.86
 start(120,-160);p.bake=false;
 // Frozen bay
 b(0,-1.75,-16,327,1.11,247,0x18374d,'iron')
 for(let j=0;j<164;j++){
  let x=(19.4+rand()*67)*(j%2?1:-1),z=60-rand()*178
  let a=Y(p,x,-1.19,z,1+rand()*5,.19+rand()*.4,0xaecad6,'y',6);a.scale.z=.21+rand()*.5;a.rotation.y=rand()*PI
 }
 for(let s of [-1,1])for(let j=0;j<8;j++){
  let x=s*(51+rand()*29),z=47-j*16,h=4+rand()*7
  b(x,h*.5-1,z,14,h,13,0x30404b);b(x,h-1,z,14.5,.33,13.6,ice,'ice')
  for(let a=-2;a<3;a++)b(x-7*s,h*.64,z+a*2,.06,.78,1.3,rand()>.5?0xfcc174:0x739fb6,'lit')
  Y(p,x,h+2,z,.093,7,dark);beacon(x,h+5.5,z)
 }
 function crane(x,z,s){
  let color=0xc1562d;
  for(let r of [-1,1])for(let t of [-1,1]){
   rod(p,V(x+2.42*r,-2,z+2.82*t),V(x+.81*r,9,z+.92*t),.34,color)
   rod(p,V(x+1.86*r,2,z+2.13*t),V(x-.9*r,8,z+.94*t),.128,steel)
  }
  b(x,9.14,z,5.08,.74,4.64,steel);Y(p,x,10.3,z,1.27,1.91,color)
  b(x,11.9,z,5.1,1.39,3.85,color);b(x-1.33*s,13.46,z,1.85,1.92,2.04,ink);
  b(x-1.33*s,13.63,z,1.89,.91,2.1,0xffcf89,'lit');
  for(let side of [-1,1]){
   let y=z+.72*side;
   rod(p,V(x,12.5,y),V(x,20.1,y),.14,steel)
   rod(p,V(x,20.1,y),V(x+s*7,12.5,y),.068,dark)
   rod(p,V(x,20.1,y),V(x-s*16.8,18.2,y),.065,dark)
   rod(p,V(x+s*7,12.5,y),V(x-s*16.8,18.2,y),.18,color)
   rod(p,V(x+s*7,13.8,y),V(x-s*16.8,19.5,y),.14,color)
   for(let i=-6;i<16;i++){
    let h=12.5+(i+7)*.24
    rod(p,V(x-i*s,h,y),V(x-(i+1)*s,h+1.55,y),.069,color,5)
   }
   Y(p,x-s*14.8,13.41,y,.028,9.14,black)
  }
  b(x-s*14.8,8.92,z,.67,.56,1.96,safety,'stripe');beacon(x,20.4,z);beacon(x-s*16.8,19.61,z)
  lamp(x,9.31,z+2.44,2.3)
 }
 crane(-24,7,-1);crane(23,-20,1);crane(-25,-57,-1);
 end()
 start(80,-90)
 b(0,-.75,-13,34,1.5,112,0x99acbd,'ice')
 for(let s of [-1,1]){
  solid(16.75*s,.89,-13,.3,1.78,112)
  b(s*16.74,.11,-13,.34,.22,111.9,dark);
  for(let h of [.46,1,1.36])b(s*16.75,h,-13,.068,.064,112,h===1.36?safety:steel)
  for(let j=0;j<37;j++){
   b(16.75*s,.71,42-j*3,.1,1.45,.1,steel)
   if(j%3===0){b(16.72*s,1.44,42-j*3,.15,.11,.15,0xabf7ff,'lit');glow(p,s*16.7,1.55,42-j*3,1.6,0x6beff7)}
  }
  b(s*4.7,.008,-12,.1,.01,110,safety)
  for(let j=0;j<36;j++)b(s*4.47,.009,42-j*3,.097,.011,1.38,0xe9edf1)
  for(let j of [31,4,-22,-51])pole(s*14.75,j)
 }
 solid(0,1.25,42.9,34,2.5,.21,0x4c6575)
 solid(0,.91,-68.83,34,1.82,.21)
 for(let s of [-1,1]){b(s*9.6,.57,-68.67,14,.13,.19,safety,'stripe');b(s*9.6,1.09,-68.67,14,.12,.19,steel)}
 container(-10,31,0x395569,9);container(10,24,0xa54829,9);container(-12.3,8,0x97533a,10);container(8.66,5,0x38566c,7);
 container(-4,-7,0x984e32,10);container(-11.11,-15,0x2e5661,7);container(6,-25,0x953d20,6)
 crate(-4.96,28,2.3,1.46,2.3);crate(3.12,18,2.4,1.62,2.6);crate(4.4,1.3,2.86,1.19,1.79);crate(-9.1,-1)
 crate(1,-17.6,2.33,1.48,2.33);crate(-6.5,-23.4,1.93,1.21,1.34)
 // Emergency communication console, station A
 solid(-6,.69,13.5,2.43,1.38,1.44,0x516675,'iron');b(-6,1.36,13.5,2.52,.094,1.56,amber)
 b(-6,1.89,13.29,1.81,1.12,.21,ink);mark(-6,1.902,13.411,1.64,.72,'SOS  /  A1','#093234','#8dfff5')
 for(let k=0;k<4;k++)b(-6.81+.32*k,1.42,13.96,.208,.06,.14,0x37e7dc,'lit')
 Y(p,-7.43,2.56,13.5,.068,5.12,dark);Y(p,-7.43,4.32,13.5,.14,.5,steel)
 beaconBox=G(world,-7.43,5.19,13.5);Y(beaconBox,0,0,0,.156,.33,M(0xff7f28,'lit'));glow(beaconBox,0,0,0,3,0xff8536,.98)
 pool(-6,1.88,14.8,5.6,0x42eff5,9)
 // Heated shelter and pier opening
 solid(10.5,2.1,-16.23,9,4.2,.42,0x604333,'iron')
 for(let s of [-1,1])solid(10.5+4.32*s,2.1,-13.77,.34,4.2,4.91,0x954521,'iron')
 b(10.5,4.22,-13.56,9.51,.26,5.92,ice,'ice');lamp(10.5,3.84,-11.25,4)
 mark(10.5,2.84,-15.98,4.7,1.1,'RESCUE  02','#005554','#eaffff')
 pool(10,2.5,-13.5,6,0xffb974,7);crate(13.4,-14.4,1.96,1.03,2.52);
 gate(-4,-31,6.39,'PIER  /  03',true)
 container(-10.2,-40,0xbb5524,9);container(6,-42,0x38546a,9)
 crate(-1.13,-38,2.41,1.41,1.65);crate(-6,-49,2.81,1.4,2.06);crate(3.2,-51,2.43,1.39,2.57)
 for(let s of [-1,1]){
  b(2.62*s,.018,-61,.19,.02,13.5,safety,'stripe')
  for(let j=0;j<6;j++){let x=2.92*s,z=-55-j*2.4;
   Y(p,x,.14,z,.148,.27,dark);Y(p,x,.31,z,.105,.092,M(0x59fee0,'lit'));glow(p,x,.39,z,1.43,0x57fce1);pool(x,.76,z,4,0x46ffd8,6)}
 }
 ring(p,0,.04,-63.4,2.3,.046,M(0x8bffdc,'lit'),true,36)
 end()
 // Icebreaker with window rows, flying bridge and radar mast
 port=G(world,0,-.13,-78)
 let ship=(x,y,z,w,h,d,m,k='iron')=>B(port,x,y,z,w,h,d,m,k)
 ship(-3,.53,0,34,4.31,11.7,0xc15123)
 ship(-3,2.52,0,34.35,.28,11.98,ice)
 ship(-3,1.92,0,34.1,.26,11.89,0xedab48)
 for(let j=0;j<16;j++){
  let x=14.46+j*.64,dx=1-j/16
  ship(x,.66,0,.68,4.09,11.5*dx,0xba4929);ship(x,2.55,0,.69,.32,11.8*dx,ice)
 }
 for(let j=0;j<3;j++){
  let x=-2+.82*j,y=3.95+2.58*j,w=20-j*3.7
  ship(x,y,0,w,2.56,8.62,0xcbd4d3);ship(x,y+1.31,0,w+.85,.13,9.47,steel)
  for(let k=0;k<Math.floor(w/1.52);k++){
   let u=x-w/2+.84+k*1.5;
   ship(u,y+.21,4.33,1.25,1.29,.18,ink);ship(u,y+.22,4.44,1.06,1.064,.077,rand()>.28?0xffc381:0x327080,'lit')
  }
 }
 ship(-.53,10.34,0,15,.53,10.5,0xd56429)
 ship(-.53,11.45,0,13.6,1.8,9.11,0x244251)
 for(let k=0;k<12;k++)ship(-6.61+k*1.08,11.52,4.6,.88,1.34,.09,0xffd395,'lit')
 ship(-.53,12.43,0,14.73,.28,10.4,ice)
 for(let s of [-1,1]){
  Y(port,4*s,13.4,0,.48,1.85,iceWhite)
  E(port,4*s,14.33,0,.91,.88,.91,iceWhite)
  Y(port,1.36*s,16.14,0,.102,7.94,grey)
  ship(9.74*s,5.51,1.1,1.43,6.3,1.94,amber)
  glow(port,5*s,11.86,5.16,6.2,0xffaa5b,.44)
 }
 ship(0,17.47,0,5.4,.28,.62,dark);ship(0,19.84,0,3.41,.21,.3,steel)
 glow(port,0,20.15,0,3.27,0xff1906,.99)
 for(let j=0;j<26;j++)Y(port,-19+j*1.46,3.18,5.51,.047,1.21,steel)
 ship(-1,3.77,5.51,37,.063,.062,steel)
 ship(0,.19,7.55,4.84,.26,6.42,dark)
 for(let s of [-1,1])ship(s*2.32,.39,7.55,.22,.38,6.43,safety,'stripe')
 batch(port);survivor=soldier(3);world.add(survivor.node)
}else{

 start(110,-165);p.bake=false;
 for(let [x,z,h,r] of [[-12,-41,42,13],[20,-55,49,15],[-30,-124,48,16]]){
 let a=[];for(let j=0;j<=24;j++){let t=j/24;a.push(new T.Vector2(r*(.62+.73*(t-.73)**2),h*t))}
 let geo=new T.LatheGeometry(a,46),u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*13,u.getY(i)*6);
 mesh(p,geo,M(0x89929c,'stone'),x,0,z);let rad=r*.68;
 for(let j=0;j<4;j++)Y(p,x,h-j*.39,z,rad+.19,.18,dark,'y',46);
 for(let j=0;j<8;j++){let dx=x+rad*Math.sin(j*PI/4),dz=z+rad*Math.cos(j*PI/4);Y(p,dx,h+.38,dz,.101,.85,dark);Y(p,dx,h+.82,dz,.128,.32,M(0xff250d,'lit'));beacon(dx,h+.95,dz)}
 for(let j=0;j<10;j++){let s=glow(p,x,h,z,r*2,0x9aacb9,.42,true);s.material.blending=T.NormalBlending;s.material.fog=true;smoke.push({s,x,h,z,r,j})}}
 for(let s of [-1,1])for(let j=0;j<9;j++){
 let x=j>6?(j===7?-10:10):s*(24+rand()*5),z=j>6?(s===1?57:-113):32-j*20,w=j>6?20:13,h=9+rand()*11;
 b(x,h/2,z,w,h,18,0x536573,'stone');
 for(let i=0;i<4;i++){b(x,h*.95-i*2.36,z,w+.24,.23,18.24,dark);
 for(let a of [-1,1])for(let u=1;u<w-1;u+=2.2)b(x+u-w/2+.3,h*.95-i*2.36-.95,z+a*9.025,1.81,.86,.068,rand()>.6?0xf5c88b:0x293845,'lit')}
 for(let k=0;k<3;k++)Y(p,x+(rand()-.5)*w,h+.66,z+1.56*k,1.09,2,steel);
 beacon(x,h+2,z,2.1)}
 for(let [x,z,h] of [[-19,4,32],[24,-21,42],[14,-132,32],[-18,-108,29]]){
 for(let j=0;j<7;j++)Y(p,x,(j+.5)*h/7,z,1.2,h/7,j%2?0x8c4135:0xb6c6ca);
 for(let j=0;j<4;j++)Y(p,x,h-j*6,z,1.5,.19,dark);beacon(x,h+.3,z,4)}
 end()
 start(44,-29);
 b(0,-.091,14,38,.18,49,0xb5c3ce,'ice');b(0,.002,14,9.54,.013,47,0x95a6b3,'ice');
 for(let s of [-1,1]){
 fence(s*14.9,14,46);pole(12*s,22);pole(12*s,-2);
 b(s*4.82,.013,14,.096,.014,45,safety);for(let j=0;j<16;j++)b(s*4.58,.013,36-j*3,.086,.014,1.26,0xd4a973);
 for(let j=0;j<22;j++)E(p,s*(14.54-rand()*.94),-.08,35-j*2.03,1.12+rand(),.35+rand()*.53,1.6+rand(),0xcfe0ea,8);
 b(s*11,4.72,14,.498,9.44,1.04,steel);b(s*11,2,14,.65,4,1.22,dark);b(s*11,1.85,14,.67,1.28,1.23,safety,'stripe');
 let z=14+s*.62;b(0,8.3,z,22,.2,.18,dark);b(0,6.24,z,22,.22,.19,steel);
 for(let i=0;i<11;i++){let x=-11+2*i;rod(p,V(x,6.29,z),V(x+1,8.28,z),.071,steel);rod(p,V(x+1,8.28,z),V(x+2,6.29,z),.071,steel)}
 lamp(6*s,6.21,14.55)}
 b(0,8.45,14,22.6,.17,1.61,ice,'ice');Y(p,0,7.2,14,.41,24,0xb66526,'x');for(let j=-10;j<=10;j+=2)Y(p,j,7.2,14,.49,.114,ink,'x');
 solid(0,2.5,37,30,5,1,steel);
 container(-8.85,21,0x9b4e2e);container(10,9,0x406176,8);container(-10,-.3,0x405868,6);container(10,32,0x845137,5);
 crate(-4.68,25,2.56,1.37,2.5);crate(-4.68,25,2.1,1.5,2,0x43555c,1.4);
 crate(4.95,21.5,2.26,1.54,2.8,0x84613d);crate(7.55,21.5,2.53,1.54,2.95);crate(7.55,21.5,2.44,1.34,2.8,0x544b35,1.59);
 crate(2.78,10.63,2.44,1.15,1.49,0x6c583e);crate(-4.7,6,3.43,1.53,2.46);crate(6.6,-1.5,2.54,1.78,2.2);
 for(let s of [-1,1]){b(s*9,4.31,-7.39,11,.39,.15,amber);
 for(let k=0;k<4;k++)b(s*(5.36+k*2.86),5.6,-7.39,2.36,.97,.16,0x76a1bc,'lit');
 lamp(s*10,4.21,-7.15,1.9);b(s*14,5.01,-7.27,.39,10,.62,steel);
 for(let i=0;i<8;i++)b(s*(4.8+i*1.33),8.83,-7.41,1.05,1.18,.14,dark)}
 gate(0,-8,10.1,'A  /  ARRIVALS',true);mark(-9.32,2.92,-7.39,5.57,1.34,'BLACKRIDGE');mark(10.3,2.26,-7.355,4.5,1.19,'NUCLEAR  LAB','#d99426','#17191a');
 b(0,10.22,-8.15,32,.28,2.3,ice,'ice');
 for(let i=-14;i<=14;i+=2)b(i,10.88,-8,.073,1.17,.073,dark);
 for(let j of [10.81,11.45])b(0,j,-8,29,.064,.073,dark);
 for(let j of [-12,12])beacon(j,11.68,-8);
 end();
 start(7,-72);
 b(0,-.1,-34,34,.2,52,0x627788,'tile');
 for(let [x,z] of [[0,-12],[-6,-56]]){
 b(x,4.87,z,7.8,.38,8.1,steel,'tile');
 for(let s of [-1,1]){
 solid(x+s*3.45,2.4,z,.76,4.8,8.2,0x647682);
 b(x+s*3.05,1.3,z,.062,.44,8,amber);b(x+s*2.66,.014,z,.15,.018,8,safety,'stripe');
 for(let j=0;j<4;j++){b(x+2.99*s,2.31,z+3-2*j,.18,4.62,.24,dark);b(x+2.885*s,2.51,z+3-2*j,.045,1.54,.122,0xa4e7fa,'lit')}
 Y(p,x+1.93*s,4.12,z,.146,8,steel,'z')}
 for(let t of [-2,2]){lamp(x,4.49,z+t,2.3,false);pool(x,2.9,z+t,4.8,0x88ceff,5)}
 }
 gate(0,-16,8,'B  /  RESEARCH');gate(-6,-52,8,'C  /  EXIT',true);gate(-6,-60,8,'LANDING  ZONE');
 b(0,8.15,-34,33,.32,36,0x424f58,'tile');
 for(let s of [-1,1]){
 solid(s*14.7,4,-34,1,8,36,0x6e808d);b(s*14.16,1.64,-34,.12,.61,36,amber);
 b(s*5.5,.011,-34,.089,.016,35.8,safety);
 for(let j=0;j<6;j++){
 let z=-19-6*j;b(s*13.9,4,z,.71,8,.65,dark);b(0,7.65,z,28.1,.52,.72,steel);
 lamp(s*6,7.29,z,4.2,false);pool(s*7,4.1,z,9,0x99deff,6);
 if(j%2===0){mark(s*14.05,3.7,z-2.73,3.46,.99,'B  /  0'+(j+1),'#193448','#a2dcff',-s*PI/2);continue}
 for(let m=0;m<3;m++){
 let zz=z+.96*(m-1),x=s*11.31;
 solid(x,1.85,zz,2.34,3.7,.93,dark,'iron');b(x-s*1.18,1.8,zz,.07,3.26,.8,black);
 for(let i=0;i<9;i++){b(x-s*1.23,.43+i*.35,zz,.056,.24,.71,steel);b(x-s*1.27,.43+i*.35,zz-.2,.032,.06,.16,rand()>.25?0x86f8fb:amber,'lit')}}
 pool(s*9.6,1.54,z,5,0x07b8fa,6)}
 for(let j=0;j<3;j++)Y(p,s*(10.2+j*.67),6.7,-34,.23,36,j===0?0xb76833:steel,'z')
 }
 for(let j=0;j<3;j++){
 let z=-25-j*8.7;solid(0,3.7,z,4.11,7.4,4.11);
 Y(p,0,3.93,z,2.26,7.91,M(0x598499,'iron'),'y',28);
 for(let h of [.34,1.03,3.71,5.82,7.33]){Y(p,0,h,z,2.53,.44,dark,'y',30);Y(p,0,h+.24,z,2.5,.078,M(0x54deff,'lit'),'y',30)}
 for(let k=0;k<12;k++){let a=k*PI/6,x=2.38*Math.cos(a),u=z+2.38*Math.sin(a);Y(p,x,3.89,u,.096,7.82,steel);if(k%3===0){pool(x*1.37,2,z+(u-z)*1.37,6,0x23bfff,8);glow(p,x*1.12,1.26,z+(u-z)*1.12,3,0x19cdff,.6)}}
 ring(p,0,.021,z,3.03,.046,M(safety,'lit'),true,48);mark(0,2.46,z+2.29,1.84,.64,'CORE  0'+(j+1))}
 crate(7,-25,2.2,1.22,1.54);crate(-5.7,-29,1.97,1.69,2.31);crate(6,-38,2.43,1.37,2.13);crate(-7.26,-43,3,1.2,1.94);
 solid(6,.52,-48,3.6,1.04,1.54,steel,'iron');b(6,1.05,-48,3.83,.08,1.74,0x8fb4c3);b(6,.8,-47.21,3.5,.065,.056,0x44ffde,'lit');
 caseBox=G(world,6,1.28,-48);B(caseBox,0,0,0,1.04,.38,.62,0x313b45,'iron',.06);
 for(let s of [-1,1])B(caseBox,s*.317,.005,0,.091,.395,.64,safety,'iron',.015);
 B(caseBox,0,0,.318,.306,.059,.018,0xffbf38,'lit');batch(caseBox);
 mark(6,3.58,-51.37,5.16,1.24,'DATA  ARCHIVE','#165364');lamp(6,4.56,-51,3,false);pool(6,2.5,-47,7,0xffb545,8);end();
 start(-35,-100);
 b(0,-.1,-76,34,.2,32,0xa3b5c0,'ice');
 for(let s of [-1,1]){fence(s*14.8,-76,32);pole(s*12,-82);container(s*10,-73,s>0?0xa45434:0x416679,8);
 crate(s*3,-69,2.1,1.24,2.13);crate(s*9,-85,2.46,1.78,2.4);pole(s*12,-64)}
 solid(0,1.62,-92,32,3.24,.8,steel);
 Y(p,0,.029,-82,6.57,.05,M(0x586770,'iron'),'y',48);
 ring(p,0,.058,-82,5.96,.087,M(safety,'lit'),true,56);
 for(let s of [-1,1])b(s*1.44,.065,-82,.63,.02,5.24,ice);
 b(0,.065,-82,2.89,.02,.656,ice);
 for(let j=0;j<12;j++){let x=6.42*Math.sin(j*PI/6),z=-82+6.42*Math.cos(j*PI/6);Y(p,x,.12,z,.14,.22,M(0x3befff,'lit'));glow(p,x,.24,z,1.8,0x38eeff);pool(x,.6,z,3.8,0x4bfaff,6)}
 end();
 heli=G(world,0,5,-85);E(heli,0,0,0,1.49,1.37,3.52,dark,24);E(heli,0,.18,1.69,1.43,1.078,1.99,0x1b3543,18);
 Y(heli,0,.45,-5.77,.69,6.85,steel,'z',14,.18);B(heli,0,1.44,-8.38,.17,2.32,1.03,dark).rotation.x=-.37;
 for(let s of [-1,1]){Y(heli,1.36*s,-1.57,0,.09,5.62,steel,'z');rod(heli,V(.8*s,-.3,.84),V(1.36*s,-1.57,.84),.075,black);B(heli,1.283*s,.14,.16,.24,1.56,2.29,ink);B(heli,1.425*s,.37,.16,.02,.72,2,0x37505a);glow(heli,s*1.59,.8,-.2,1.6,s>0?0xff4713:0x35ffcc)}
 Y(heli,0,1.36,0,.23,1.56,steel);batch(heli);rotor=G(heli,0,2.11,0);for(let i=0;i<2;i++)B(rotor,0,0,0,14,.071,.34,ink).rotation.y=i*PI/2;batch(rotor);
 }
 let s=new Float32Array(2400*3);for(let i=0;i<s.length;i+=3){s[i]=rand()*49-24.5;s[i+1]=rand()*16;s[i+2]=rand()*49-24.5}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s,3));snow=new T.Points(g,new T.PointsMaterial({map:gradient(true),size:.097,color:0xe5f6ff,opacity:.84,transparent:true,depthWrite:false}));snow.frustumCulled=false;world.add(snow)
}
function weather(dt){
 let z=P.z,out=level?level<4:z>-8||z<-60;
 sky.position.copy(P);
 for(let a of zones)a.p.visible=z<a.near&&z>a.far;
 if(Math.abs(z-shadowPos)>13){shadowPos=z;sun.position.set(-28,46,z-30);sun.target.position.set(0,0,z-6);sun.shadow.needsUpdate=true}
 for(let b of beacons)b.material.opacity=.48+.47*Math.sin(t*3+b.position.z);
 for(let {s,x,h,z,r,j} of smoke){let f=(t*.046+j*.1)%1;s.position.set(x+f*18,h+f*26+1,z);s.scale.setScalar(r*(1.8+f));s.material.opacity=.62*(1-f)}
 let a=snow.geometry.attributes.position.array;snow.visible=out;snow.position.set(P.x,0,P.z);
 if(out){let end=Math.min(a.length,snow.geometry.drawRange.count*3);for(let i=0;i<end;i+=3){a[i]+=dt*(1.7+Math.sin(i));if(a[i]>24.5)a[i]-=49;a[i+1]-=dt*(2+.6*Math.sin(i*24));if(a[i+1]<0)a[i+1]+=16}
 snow.geometry.attributes.position.needsUpdate=true}
 if(extra)extra.animate(stage,t,extra.remaining,dt)
 else if(level){port.position.y=-.125+.092*Math.sin(t*.88);port.rotation.z=.003*Math.sin(t*.72)}else{heli.visible=z< -45;heli.position.y=5.26+.21*Math.sin(2*t);heli.rotation.y=.94;heli.rotation.z=.03*Math.sin(1.6*t);rotor.rotation.y=t*27;}
 for(let d of doors){d.open=Math.min(d.target,d.open+dt*.85);d.o.position.y=d.slab.y1=d.open*4.49;d.slab.y2=d.slab.y1+4.4}
}

// Single player simulation
const device=readDevice(navigator,q=>matchMedia(q))
let tap=false,mode='home',touch=device.touch,ac,master,noise,muted=false,sens=1,assisted=touch,shake=true,quality=device.start>=3,easy=false;
const P=V(),keys=new Set(),joy={x:0,y:0},pointer={},ammo=[],reserves=[],foes=[],fx=[],casing=[];
let yaw=0,pitch=0,moving=0,bob=0,vy=0,ground=0,sprinting=false,fire=false,zoom=false,use=false,ads=0,next=0,reload=0,kick=0,swap=0,flash=0,hit=0,wound=0,hp=100,rest=0,lastStep=0,id=0,primary=0,favorite=0,stage=0,t=0,kills=0,checkpoint=0,cpKills=0,total=0,defend=0,newsUntil=0,wave=0,menu='',fromPause=false,grace=0;
function soundInit(){
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;let wind=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();wind.buffer=noise;wind.loop=true;f.frequency.value=425;v.gain.value=.063;wind.connect(f);f.connect(v);v.connect(master);wind.start()}ac.resume().catch(()=>{});master.gain.value=muted?0:.53}catch{}}
function audio(freq,vol,len,type='sine',delay=0,end=0){
 if(!ac||muted)return;let n=ac.currentTime+delay,o,g=ac.createGain();
 if(type==='n'){o=ac.createBufferSource();o.buffer=noise;let f=ac.createBiquadFilter();f.frequency.setValueAtTime(freq,n);f.frequency.exponentialRampToValueAtTime(end||Math.max(70,freq*.22),n+len);o.connect(f);f.connect(g)}
 else{o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,n);o.frequency.exponentialRampToValueAtTime(end||freq*.59,n+len);o.connect(g)}
 g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(vol,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+len);g.connect(master);o.start(n);o.stop(n+len+.01)}
function bang(k,v=1){
 audio(5600+rand()*1500,1.1*v,.16,'n');audio([154,187,113,94,209][k],.78*v,k===2||k===3?.37:.2,'triangle',0,38);audio(920,.64*v,k===3?.9:.47,'n',.008);audio(7100,.15*v,.075,'n',.085);audio(1900,.14*v,.24,'n',.145)}
function ding(){audio(680,.18,.13);audio(1240,.14,.25,'sine',.11)}
function news(text,time=2.5){$('news').textContent=text;newsUntil=t+time}
const mission=['연구동 입구에 진입','연구 기록 회수','헬기장 출구로 이동','헬기장에 집결','구조 헬기 대기'];
const labels=['01   /   SNOWFIELD','02   /   RESEARCH','02   /   RESEARCH','03   /   EVACUATION','03   /   EVACUATION'];
const points=[V(0,1.6,-7.5),V(6,1.53,-47.75),V(-6,1.6,-51.5),V(0,.96,-82),V(0,.96,-82)];
const portMission=['구조 신호 수신','대피소에서 연구원 찾기','연구원과 3번 부두로 이동','쇄빙선 승선 지점으로 이동','연구원과 함께 승선']
const portLabels=['01   /   SIGNAL','02   /   SHELTER','03   /   PIER','04   /   ICEBREAKER','04   /   BOARDING']
const portPoints=[V(-6,1.9,13.65),V(10,1.5,-13.4),V(-4,1.7,-30.4),V(0,1,-63.4),V(0,1,-63.4)]
function harborSquad(k){
 let roster=[
  [[1.08,25,0],[-8.22,20,1],[5.6,8,1],[-3,4,0]],
  [[.3,-2,1],[6,-7,0],[11.3,-4,0],[-.5,-11,2],[-9,-19,1]],
  [[-5,-26,0],[10,-20,2],[1,-28,1]],
  [[-2.4,-44,0],[9.43,-37,1],[-8.61,-51,0],[4,-57,2],[-2.91,-58,1]]
 ][k]
 for(let s of roster)spawn(...s)
}
function harborReset(k){
 let starts=[[0,38],[-5.72,11.07],[9.86,-10.36],[-4,-34.43]],spot=starts[k]
 P.set(spot[0],0,spot[1]);yaw=[.221,-.46,.65,-.14][k];pitch=0
 for(let d of doors){d.open=d.target=Number(k>=3);d.o.position.y=d.slab.y1=d.open*4.49;d.slab.y2=d.slab.y1+4.4}
 let buddy=survivor.node;buddy.position.set(k===3?-4:10,0,k===3?-33.07:-13.4);buddy.rotation.y=0;buddy.visible=true
 trail=[];contact=0;beaconBox.visible=k===0;
 harborSquad(k);phase(k)
}
function harborProgress(dt){
 let buddy=survivor.node.position,s=dist(buddy,P),d=dist(P,portPoints[stage]),message='',atUse=false;
 let delta=P.clone().sub(buddy),dx=0,dz=0;
 if(stage>=2){
  if(!trail.length||dist(trail.at(-1),P)>.37)trail.push(V(P.x,0,P.z))
  let budget=Math.min(8.2,2.72+Math.max(0,s-1.65)*1.83+Math.min(3,trail.length*.062))*dt
  let prev=buddy.clone()
  while(budget>0&&trail.length){
   const target=trail[0],v=dist(target,buddy)
   if(v<.003){trail.shift();continue}
   if(trail.length<=4&&s<1.43)break;
   let step=Math.min(v,budget)
   buddy.lerp(target,step/v);budget-=step
  }
  dx=(buddy.x-prev.x)/dt;dz=(buddy.z-prev.z)/dt
 }
 let heading=Math.hypot(dx,dz)>.1?Math.atan2(dx,dz):Math.atan2(delta.x,delta.z)
 let diff=heading-survivor.node.rotation.y;
 survivor.node.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-8*dt))
 pose(survivor,dt,dx,dz,t,false);
 let label=$('friend'),q=buddy.clone().add(V(0,2.02,0)).project(cam)
 label.hidden=stage<1||q.z>1||q.z<0||Math.abs(q.x)>.97||Math.abs(q.y)>.98||s>21
 if(!label.hidden){label.style.left=(50+50*q.x)+'%';label.style.top=(50-50*q.y)+'%';label.textContent='연구원  ·  '+Math.ceil(s)+' m'}
 let advance=(k,text)=>{
   phase(k);news(text);hp=100;saveCheckpoint(k);harborSquad(k)
 }
 if(stage===0){
  if(d<3.21){
   if(contact<=0){atUse=true;message=touch?'노란 버튼으로 신호 수신':'E  ·  구조 신호 수신';if(use){contact=.01;audio(1000,.25,.3)}}
   if(contact>0){contact+=dt;atUse=false;message='구조 신호 수신 중  '+Math.min(100,Math.round(contact*50))+'%'}
   if(contact>=2){beaconBox.visible=false;advance(1,'생존자 발견  ·  주황색 대피소로 이동하세요');message=''}
  }else if(contact>0){message='통신기로 돌아가세요'}
 }else if(stage===1){
  if(s<2.84&&P.z< -10.3&&P.x>6.35&&P.x<14.6){
   atUse=true;message=touch?'노란 버튼으로 연구원 합류':'E  ·  연구원 합류'
   if(use){advance(2,'연구원 합류  ·  부두로 안내하세요');atUse=false;message='';trail=[];for(let j=0;j<4;j++)reserves[j]=arms[j].stock}
  }
 }else if(stage===2&&d<3.17){
  if(s<5.5){doors[0].target=1;audio(170,.7,1.16,'n');advance(3,'승선로 개방  ·  체크포인트 저장')}
  else message='연구원이 따라오는 중입니다'
 }else if(stage===3&&d<3.82){
  phase(4);news('승선 지점 도착')
 }else if(stage===4){
  if(d<3.95&&dist(buddy,portPoints[3])<5.34){
   atUse=true;message=touch?'노란 버튼으로 함께 승선':'E  ·  함께 승선'
   if(use){use=false;finish(true);return}
  }else if(d>=3.95)phase(3)
  else message='연구원의 도착을 기다리세요'
 }
 use=false;$('use').style.display=atUse?'flex':'none'
 $('prompt').textContent=message||(reload?'재장전 중':!ammo[id]&&!reserves[id]?'탄약 소진  ·  무기 전환':'')
}
function nextMarker(){
 if(stage===1){
  if(P.z>6)return V(1.9,1.57,4.81)
  if(P.z> -1.35&&P.x<6.6)return V(2.0,1.45,-2.22)
  if(P.z> -7.95&&P.x<7.75)return V(7.96,1.55,-8.9)
  if(P.z< -15.92||P.x<6.95&&P.z< -8.2)return V(9.18,1.5,-9)
 }
 if(stage===2&&P.z< -10.9&&P.x>6&&P.z> -16.5)return V(8.1,1.3,-9.59)
 if(stage===2&&P.x>5.5)return V(4.7,1.18,-8.79)
 if(stage===2&&P.x>.2&&P.z> -17.1)return V(-.67,1.4,-14.18)
 if(stage===3&&P.z> -40.4)return V(-4,1.4,-41.4)
 return portPoints[stage]
}


// The four new missions share checkpoints and interaction prompts.
function newSquad(orders){
 for(const [x,z,k] of orders)spawn(x,z,k)
}
function resetRegion(k){
 const c=chapters[level],origin=k?c.goals[k-1]:[0,38]
 P.set(origin[0],0,origin[1]+(k?1.39:0));pitch=0
 const goal=c.goals[k];yaw=Math.atan2(P.x-goal[0],P.z-goal[1])*.53
 extra.remaining=goal[6]||0;extra.group=[];extra.waveGap=0;extra.retryAt=0;extra.path=null
 for(let [i,a] of extra.locals.entries()){
  a.node.position.set(k>i?P.x+(i?-.64:.64):c.goals[i][0],0,k>i?P.z+1+i*1.16:c.goals[i][1])
  a.node.visible=true;a.node.rotation.y=k>i?PI:0;a.trail=[]
 }
 for(const {pivot,angle,cup} of extra.dishes){pivot.rotation.y=angle;cup.rotation.x=.78}
 newSquad(c.squads[k]);phase(k)
 extra.animate(k,t,extra.remaining,0)
}
function chapterLabel(){
 const c=chapters[level]
 return c.goals?c.goals[stage][3]:(level?portMission:mission)[stage]
}
function nextStep(message){
 if(stage===3){finish(true);return}
 const c=chapters[level]
 phase(stage+1);hp=100;grace=1.79
 extra.path=null;extra.remaining=c.goals[stage][6]||0
 saveCheckpoint(stage)
 newSquad(c.squads[stage])
 for(let i=0;i<4;i++)reserves[i]=arms[i].stock
 news(message+'  ·  체크포인트 저장',2.32)
 if(stage===3){
  if(level===2){audio(264,.24,1.67,'triangle',0,229);audio(328,.16,1.52,'sine',.05,294)}
  if(level===4)audio(476,.14,.9,'sine',.1,774)
  if(level===5)audio(320,.35,6.28,'n',.21,74)
 }
}
// Route the HUD around solid scenery if a straight path is obstructed.
function routeTo(q){
 const hit=(p,b)=>{
  let lo=0,hi=1
  for(const a of walls){
   if(a.y1>1.73||a.y2<.1)continue
   lo=0;hi=1
   for(let key of ['x','z']){
    const f=b[key]-p[key]||1e-10
    const n=(a[key+'1']-.412-p[key])/f,m=(a[key+'2']+.412-p[key])/f
    lo=Math.max(lo,Math.min(n,m));hi=Math.min(hi,Math.max(n,m))
    if(hi<lo)break
   }
   if(hi>=lo&&hi>.002&&lo>.0001)return true
  }
  return false
 }
 if(!hit(P,q)){extra.path=null;return q}
 if(extra.path&&dist(extra.path,q)<.94&&extra.path.until>t&&dist(extra.path.next,P)>.32)return extra.path.next
 if(!extra.edges){
  let nodes=[]
  for(let b of walls)for(let x of [b.x1-.77,b.x2+.77])for(let z of [b.z1-.77,b.z2+.77]){
   if(Math.abs(x)>chapters[level].width||z<chapters[level].back||z>42||blocked(x,z,0,.46))continue
   nodes.push({p:V(x,1.36,z),links:[]})
  }
  for(let n of nodes)for(let m of nodes)if(n!==m&&!hit(n.p,m.p))n.links.push([m,dist(n.p,m.p)])
  extra.edges=nodes
 }
 let best=Infinity,next=q
 for(let node of extra.edges){
  node.visited=false;node.length=hit(P,node.p)?Infinity:dist(P,node.p);node.first=node.p
 }
 for(;;){
  let n=null
  for(let test of extra.edges)if(!test.visited&&test.length<best&&(!n||test.length<n.length))n=test
  if(!n)break
  n.visited=true
  let d=n.length+dist(n.p,q)
  if(d<best&&!hit(n.p,q)){best=d;next=n.first}
  for(let [m,length] of n.links)if(m.length>n.length+length){
   m.first=n.first;m.length=n.length+length
  }
 }
 extra.path={x:q.x,z:q.z,until:t+.36,next}
 return next
}
function regionMarker(){
 if(level===5&&stage===2&&wave>0){
  let closest,d=Infinity
  for(const e of extra.group){
   if(e.hp<=0)continue
   const r=dist(P,e.node.position)
   if(r<d){d=r;closest=e.node.position}
  }
  if(closest)return routeTo(V(closest.x,1.64,closest.z))
 }
 let [x,z]=chapters[level].goals[stage]
 return routeTo(V(x,1.38,z))
}
function convoy(dt){
 let ready=true
 for(const [i,a] of extra.locals.entries()){
  const p=a.node.position,prev=p.clone(),gap=dist(P,p),v=a.trail
  if(stage>i){
   if(!v.length||dist(P,v.at(-1))>.32)v.push(V(P.x,0,P.z))
   let budget=dt*Math.min(8.96,3.1+1.62*Math.max(0,gap-1.19-i))
   while(v.length&&budget>0){
    if(v.length<=5+i*4&&dist(P,p)<1.45+1.2*i)break
    let r=dist(p,v[0])
    if(r<.005){v.shift();continue}
    p.lerp(v[0],Math.min(1,budget/r));budget-=r
   }
  }
  let dx=(p.x-prev.x)/dt,dz=(p.z-prev.z)/dt
  let a0=(Math.abs(dx)+Math.abs(dz)<.01?Math.atan2(P.x-p.x,P.z-p.z):Math.atan2(dx,dz))-a.node.rotation.y
  a.node.rotation.y+=Math.atan2(Math.sin(a0),Math.cos(a0))*(1-Math.exp(-8*dt))
  pose(a,dt,dx,dz,t,false)
  let label=$(i?'friend2':'friend'),screen=p.clone().add(V(0,2.13,0)).project(cam)
  label.hidden=stage<i||screen.z>1||screen.z<0||Math.abs(screen.x)>.94||Math.abs(screen.y)>.92||gap>24
  if(!label.hidden){
   label.style.left=(50+screen.x*50)+'%';label.style.top=(50-50*screen.y)+'%'
   label.textContent=(stage>i?'동행 ':'생존자 ')+(i+1)+'  ·  '+Math.ceil(gap)+' m'
  }
  if(dist(p,V(0,0,-73))>6.9)ready=false
 }
 return ready
}
function airfield(dt,d){
 const orders=chapters[5].waves
 if(d>=4.6&&!wave)return ''
 const left=extra.group.filter(e=>e.hp>0).length
 if(left>0){
  $('task').textContent='교전 '+wave+' / 3   ·   남은 적 '+left+'명'
  return ''
 }
 if(wave===3){nextStep('집결 완료  ·  수송기 접근 중');return ''}
 if(wave){
  extra.waveGap+=dt
  if(extra.waveGap<2.4)return '다음 교전까지 '+Math.ceil(2.4-extra.waveGap)+'초'
 }
 extra.waveGap=0
 newSquad(orders[wave]);extra.group=foes.slice(-orders[wave].length);wave++
 hp=100;grace=1.85
 for(let i=0;i<4;i++)reserves[i]=arms[i].stock
 news('활주로 교전 '+wave+' / 3  ·  체력과 탄약 보충',1.8)
 return ''
}
function playRegion(dt){
 const c=chapters[level],goal=c.goals[stage]
 let [x,z,,task,action,type,duration]=goal
 const d=Math.hypot(P.x-x,P.z-z),ready=level!==4||convoy(dt)
 const canReach=d<(stage===3?3.83:3.03),pressed=use
 let allow=false,msg='',tuning=false,success=false
 use=false
 if(type==='hold'){
  const inside=d<=4
  if(inside)extra.remaining=Math.max(0,extra.remaining-dt)
  $('task').textContent='구조 신호 전송  ·  '+Math.floor(100*(1-extra.remaining/duration))+'%'
  msg=inside?'전송 중   '+Math.ceil(extra.remaining)+'초':extra.remaining<duration?'전송 일시 정지  ·  원 안으로 돌아가세요':''
  if(!extra.remaining){nextStep('전송 완료  ·  케이블카로 이동');msg=''}
 }else if(type==='combat'){
  msg=airfield(dt,d)
 }else{
  if(stage===3&&extra.remaining>0){
   extra.remaining=Math.max(0,extra.remaining-dt)
   const arrival=type==='train'?'구호 열차':type==='boat'?'구조정':'수송기'
   $('task').textContent=extra.remaining?arrival+' 도착까지 '+Math.ceil(extra.remaining)+'초':action
   if(!extra.remaining){ding();news(arrival+' 도착',1.41)}
  }
  if(canReach&&extra.remaining<=0){
   if(!ready&&stage===3)msg='두 사람이 도착할 때까지 기다리세요'
   else{
    allow=true
    msg=(touch?'노란 버튼':'E')+'  ·  '+action
    if(type==='sync'){
     tuning=true
     const offset=Math.sin(t*(easy?1.67:2.2)+stage)*.468
     $('needle').style.left=(50+offset*100)+'%'
     $('tuner').classList.toggle('ready',Math.abs(offset)<=.18)
     msg=(touch?'초록 구간에서 노란 버튼':'초록 구간에서 E')+'  ·  정렬'
     if(pressed){
      if(Math.abs(offset)<=.18)success=true
      else if(t>extra.retryAt){extra.retryAt=t+.29;audio(190,.19,.129);news('초록 구간에서 다시 시도하세요',.82)}
     }
    }else if(pressed)success=true
   }
  }else if(canReach&&extra.remaining>0)msg='도착 지점에서 대기하세요'
  if(success){
   allow=tuning=false;msg=''
   const notice={case:'의약품 '+(stage+1)+' / 2',sync:'망원경 정렬 '+(stage+1)+' / 2',join:'생존자 합류 '+(stage+1)+' / 2',lights:'착륙등 점등 '+(stage+1)+' / 2'}
   nextStep(notice[type]||action+' 완료')
  }
 }
 $('tuner').hidden=!tuning
 $('use').style.display=allow?'flex':'none'
 $('prompt').textContent=msg||(reload?'재장전 중':!ammo[id]&&!reserves[id]?'탄약 소진  ·  무기 전환':'')
}


function objective(){return level>=2?regionMarker():level?nextMarker():stage===1&&P.z> -16?V(0,1.44,-17.7):stage===3&&P.z> -60?V(-6,1.44,-61.7):points[stage]}
function phase(k){
 stage=k
 const c=chapters[level]
 $('task').textContent=chapterLabel()
 $('sector').textContent=level>=2?'0'+(level+1)+'   /   '+c.goals[k][2]:(level?portLabels:labels)[k]
 $('meterFill').style.width=(100*(k+1)/(c.goals?4:5))+'%'
 $('target').style.display=''
 if(k>0)ding()
}
function obstacle(pos,dir,far=120){
 let near=far;
 for(let b of walls){
 let l=0,h=near;
 for(let k of ['x','y','z']){
 let a=(b[k+'1']-pos[k])/(dir[k]||1e-9),c=(b[k+'2']-pos[k])/(dir[k]||1e-9);
 l=Math.max(l,Math.min(a,c));h=Math.min(h,Math.max(a,c));if(l>h)break}
 if(l<=h&&l<near)near=l}
 if(dir.y<0)near=Math.min(near,-pos.y/dir.y);if(!level&&dir.y>0&&pos.z< -16&&pos.z> -52)near=Math.min(near,(8-pos.y)/dir.y);return near
}
function blocked(x,z,y=0,r=.36){for(let b of walls)if(y<b.y2-.02&&y+1.83>b.y1&&x>b.x1-r&&x<b.x2+r&&z>b.z1-r&&z<b.z2+r)return true;return false}
function slide(p,dx,dz,r=.36){
 if(!blocked(p.x+dx,p.z,p.y,r))p.x+=dx;if(!blocked(p.x,p.z+dz,p.y,r))p.z+=dz}
function spawn(x,z,kind=0){
 let guy={...soldier(kind),kind,hp:[95,83,195][kind],cool:1.45+rand(),phase:rand()*TAU,anim:0,flashT:0,hurt:0,alert:0,vx:0,vz:0};
 guy.node.position.set(x,0,z);world.add(guy.node);foes.push(guy)}
function squad(i){
 for(let a of [
 [[-1.45,14,0],[5.52,5,1],[-6.25,-2,0],[1.4,-3,0]],
 [[4,-20,1],[-6.4,-24,0],[6.22,-32,0],[-4,-36,1],[7.83,-43,2],[-4.61,-48,0]],
 [[-4.8,-67,0],[3.26,-65,1],[-6.55,-77,1],[5.84,-81,2],[.35,-86,0]]
 ][i])spawn(...a)}
function equip(k,instant=false){
 if(k<0||k>4)return;if(k!==4)primary=k;id=k;reload=0;kick=0;flash=0;swap=instant?0:.29;ads=0;zoom=false;next=swap*.63;
 for(let j=0;j<guns.length;j++)guns[j].visible=j===id;
 $('name').textContent=arms[id].name;$('quick').textContent=id===4?'복귀':'권총';$('switchText').textContent=id===4?'주무기':'권총';if(!instant)audio(3300,.23,.14,'n')}
function changeSide(){equip(id===4?primary:4)}
function load(){let a=arms[id];if(reload||swap>0||ammo[id]===a.n||!reserves[id])return;reload=a.load;zoom=false;audio(3100,.29,.24,'n');audio(1800,.35,.18,'n',reload*.64);audio(5300,.22,.12,'n',reload*.83)}
function saveCheckpoint(k){
 checkpoint=k;cpKills=kills
 for(const e of foes)if(e.hp<=0)e.atCheckpoint=true
}
function reset(cp){
 let count=0
 for(const e of foes){
  if(cp&&e.atCheckpoint)foes[count++]=e
  else releaseActor(e)
 }
 foes.length=count
 sun.shadow.needsUpdate=true
 for(let o of fx)world.remove(o.obj);fx.length=0;
 if(!cp){cpKills=kills=checkpoint=t=0;primary=favorite}else kills=cpKills;
 hp=100;rest=0;grace=2.35;next=reload=ads=hit=vy=ground=moving=bob=defend=wave=wound=0;total=0;
 for(let i=0;i<5;i++){ammo[i]=arms[i].n;reserves[i]=arms[i].stock}
 let k=cp?checkpoint:0;
 $('friend').hidden=$('friend2').hidden=$('tuner').hidden=true
 $('use').style.display='none';$('prompt').textContent='';use=false
 $('target').style.display='';$('prompt').style.opacity=1
 if(fleet){equip(4,true);stage=k;fleet.reset(k,touch);return}
 cam.near=.055;cam.far=470;cam.updateProjectionMatrix()
 if(level>=2){resetRegion(k);equip(primary,true);news(cp?'체크포인트에서 재개':chapters[level].brief,3.4);return}
 if(level){harborReset(k);equip(primary,true);news(cp?'체크포인트에서 재개':'기록에 남은 구조 신호를 따라 통신기로 이동하세요',3.4);return}
 P.set(k===3?-6:0,0,k===0?32:k===1?-12:-56);yaw=pitch=0;
 for(let [i,d] of doors.entries()){d.target=d.open=Number(k>=(i===0?1:3));d.o.position.y=d.slab.y1=d.open*4.49;d.slab.y2=d.slab.y1+4.4}
 caseBox.visible=k<3;squad(k===3?2:k);phase(k);equip(primary,true);
 news(cp?'체크포인트에서 재개':touch?'왼쪽으로 이동  ·  오른쪽을 밀어 시점 조절':'WASD로 이동  ·  마우스 이동으로 시점 조절',4)
}
function progress(dt){
 if(level>=2){playRegion(dt);return}
 if(level){harborProgress(dt);return}
 const d=dist(P,points[stage]);let hint='';
 if(d<3.3&&stage===0){
 doors[0].target=1;audio(170,.7,1.12,'n');phase(1);squad(1);news('연구동 진입  ·  체크포인트 저장');saveCheckpoint(1);hp=100
 }else if(stage===1&&d<2.95){
 hint=touch?'노란 버튼으로 기록 회수':'E  ·  연구 기록 회수';
 if(use){caseBox.visible=false;phase(2);news('연구 기록 확보  ·  탄약 보충');hint='';for(let j=0;j<4;j++)reserves[j]=arms[j].stock;spawn(-3.3,-41,0);spawn(-9.1,-46,1)}
 }else if(stage===2&&d<3.32){doors[1].target=1;phase(3);squad(2);audio(170,.75,1.1,'n');news('헬기장 개방  ·  체크포인트 저장');saveCheckpoint(3);hp=100}
 else if(stage===3&&d<5.8){phase(4);defend=12;news('헬기가 도착할 때까지 착륙장을 지키세요')}
 else if(stage===4){
 if(d<7.4)defend=Math.max(0,defend-dt);
 if(!wave&&defend<10){wave=1;spawn(-5,-64,0);spawn(6,-65,1);spawn(12.3,-82,0)}
 $('task').textContent=d>7.4?'착륙장에 복귀':mission[4]+'  ·  '+Math.ceil(defend)+'초';
 if(defend<=0){finish(true);return}}
 use=false;$('use').style.display=hint?'flex':'none';
 if(reload)hint='재장전 중';else if(!ammo[id]&&!reserves[id])hint='탄약 소진  ·  무기 전환';
 $('prompt').textContent=hint
}
let dotGeo=new T.SphereGeometry(1,6,4),beamGeo=new T.BoxGeometry(1,1,1);
function effect(a,b,col,life,w=.02){
 let obj=new T.Mesh(b?beamGeo:dotGeo,M(col,'lit'));obj.position.copy(a);let speed=V();
 if(b){obj.position.lerp(b,.5);obj.scale.set(w,w,a.distanceTo(b));obj.lookAt(b)}else{speed.set((rand()-.5)*4,rand()*3.2,(rand()-.5)*4);obj.scale.setScalar(.019+rand()*.024)}
 world.add(obj);fx.push({obj,life,speed})}
function sparks(p,n=6){for(let i=0;i<n;i++)effect(p,null,i%2?0xffb448:0xffe6bd,.12+rand()*.24)}
function fallSound(e,weight){
 const gain=weight*clamp(5.5/(dist(P,e.node.position)+1),.08,1)
 const snow=level?level<4:e.node.position.z>-8||e.node.position.z< -60
 if(weight>.4)audio(e.kind===2?93:118,.27*gain,.158,'sine',0,41)
 audio(weight<.4?2580:snow?625:1060,.32*gain,.21,'n',.01,91)
}
function downed(e,dir){
 const near=[]
 for(const f of foes)if(f!==e&&f.hp<=0){
  const p=f.restCenter||f.node.position
  if(dist(e.node.position,p)<3)near.push(p.clone().sub(e.node.position).divideScalar(e.node.scale.x))
 }
 beginFall(e,dir,walls,near)
 sun.shadow.needsUpdate=true
}
function shoot(){
 let a=arms[id];if(reload||swap>.11||next>0)return;
 if(!ammo[id]){load();return}
 ammo[id]--;next=a.rate+(fire&&next>-.05?next:0);flash=.062;kick=Math.min(.21,kick+a.kick);bang(id);let origin=cam.position.clone(),front=cam.getWorldDirection(V());
 if(assisted){let best=.98,closest;
 for(let e of foes)if(e.hp>0){let v=e.node.position.clone().add(V(0,1.29,0)).sub(origin),d=v.length();v.normalize();let factor=front.dot(v);if(factor>best&&obstacle(origin,v)>d){best=factor;closest=v}}
 if(closest)front.lerp(closest,.84).normalize()}
 for(let j=0;j<(id===2?9:1);j++){
 let spread=a.spread*(id===2?1:1-.89*ads)*(1+.32*moving),dir=front.clone().add(V((rand()-.5)*spread*2,(rand()-.5)*spread*2,(rand()-.5)*spread*2)).normalize();
 let best=obstacle(origin,dir),target=null;
 for(let e of foes)if(e.hp>0){
 let base=e.node.position;
 for(let [y,r] of [[.42,.37],[.94,.418],[1.34,.415],[1.685,.247]]){
 let rel=base.clone().add(V(0,y*(e.kind===2?1.08:1),0)).sub(origin),f=rel.dot(dir),off=rel.lengthSq()-f*f;
 if(f>0&&off<r*r&&f-Math.sqrt(r*r-off)<best){best=f-Math.sqrt(r*r-off);target=e}}}
 let end=origin.clone().addScaledVector(dir,best);
 if(j===0&&best>1.3){let v=guns[id].muzzle.getWorldPosition(V());v.applyQuaternion(cam.quaternion).add(origin);effect(v,end,0xffd37e,.035,.009)}
 if(target){
 target.hp-=a.damage;target.hurt=.21;hit=.155;$('hit').style.color=target.hp<=0?'#ff792f':'#fff';audio(950,.086,.078,'triangle');if(target.hp<=0){kills++;downed(target,dir);audio(450,.26,.13,'triangle')}}
 else if(best<97&&j<3)sparks(end,3)
 }
 if(shake)pitch=clamp(pitch+a.kick*.145,-1.35,1.35)
}
function soldiers(dt){
 const eye=cam.position;
 for(let e of foes){
 const p=e.node.position;
 if(e.hp<=0){
  if(!e.settled)advanceFall(e,dt,fallSound)
  continue
 }
 let ox=p.x,oz=p.z;
 let r=dist(p,P),angle=Math.atan2(P.x-p.x,P.z-p.z),a=p.clone().add(V(0,1.51,0)),aim=eye.clone().sub(a),dd=aim.length();aim.normalize();
 const see=r<31&&obstacle(a,aim)>dd-.02;
 if(see)e.alert=4;else e.alert=Math.max(0,e.alert-dt);
 let speed=0;e.cool-=dt;e.flashT-=dt;e.hurt=Math.max(0,e.hurt-dt);
 if(e.alert){
 let turn=angle-e.node.rotation.y;e.node.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-12*dt));
 let step=(e.kind===1?2.44:e.kind===2?1.08:1.72)*dt,advance=r>13||!see?1:r<4?-.61:0,drift=.66*Math.sin(1.65*t+e.phase);
 let dx=Math.sin(angle)*advance+Math.cos(angle)*drift,dz=Math.cos(angle)*advance-Math.sin(angle)*drift;
 let x=p.x,z=p.z;
 for(let f of foes)if(e!==f&&f.hp>0&&dist(p,f.node.position)<1.04){dx+=(x-f.node.position.x)*1.93;dz+=(z-f.node.position.z)*1.93}
 slide(p,dx*step,dz*step,.39);speed=Math.hypot(p.x-x,p.z-z)/dt;
 if(see&&e.cool<=0&&grace<=0&&e.hurt<.11){
 e.cool=(.99+rand()*.92)*(easy?1.33:1);e.flashT=.09;
 let src=p.clone().add(V(.78*Math.sin(angle),1.44,.78*Math.cos(angle)));
 let accuracy=clamp(.89-r*.018-moving*.18,.22,.85);
 let connects=rand()<accuracy;
 let tip=eye.clone().add(V((rand()-.5)*.16,-.23+rand()*.24,(rand()-.5)*.15));
 if(!connects)tip.add(V(Math.cos(angle)*(rand()<.5?-1.2:1.2),rand()-.62,-Math.sin(angle)));
 effect(src,tip.lerp(src,clamp(2.1/dd,.11,.51)),0xffad52,.075,.014);bang(1,clamp(3/Math.max(2,r),.09,.42));
 if(connects){hp=eternal?100:Math.max(0,hp-(easy?5:e.kind===2?13:9));wound=eternal?0:.95;rest=4;audio(130,.55,.29,'n');if(hp<=0){finish(false);return}}
 }
 }else{let dy=.38*Math.sin(t*.92+e.phase)-e.node.rotation.y;e.node.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*(1-Math.exp(-2*dt));e.cool=Math.max(e.cool,.89)}
 e.flash.visible=e.flashT>0;
 e.vx=(p.x-ox)/dt;e.vz=(p.z-oz)/dt
 pose(e,dt,e.vx,e.vz,t,e.alert>0)
 }
}
function tick(dt){
 if(fleet){
  dt=Math.min(.05,dt);t+=dt
  let outcome=fleet.step(dt,{keys,joy,fire:fire||tap||keys.has('KeyF'),rocket:zoom||keys.has('KeyQ'),use,eternal,easy,touch})
  use=tap=false;hp=fleet.hp;kills=cpKills+fleet.kills
  if(stage!==fleet.stage){stage=fleet.stage;checkpoint=stage;cpKills=kills;fleet.kills=0}
  $('news').style.opacity=clamp((newsUntil-t)*3,0,1)
  if(outcome!==undefined)finish(outcome)
  return
 }
 dt=Math.min(.05,dt);t+=dt;grace-=dt;next-=dt;flash-=dt;rest-=dt;hit-=dt;swap=Math.max(0,swap-dt);wound=Math.max(0,wound-dt*1.9);kick*=Math.exp(-dt*13);
 if(eternal)hp=100;else if(rest<0)hp=Math.min(100,hp+dt*8);
 if(reload){reload=Math.max(0,reload-dt);if(!reload){let n=Math.min(arms[id].n-ammo[id],reserves[id]);ammo[id]+=n;reserves[id]-=n}}
 let f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-joy.y;
 let s=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+joy.x;
 if(keys.has('ArrowRight'))yaw-=dt*2;if(keys.has('ArrowLeft'))yaw+=dt*2;
 let v=Math.hypot(s,f);moving=mix(moving,Math.min(v,1),1-Math.exp(-18*dt));
 if(v>1){s/=v;f/=v}
 sprinting=(keys.has('ShiftLeft')||keys.has('ShiftRight')||-joy.y>.82)&&!zoom&&!fire&&f>0;
 let speed=dt*(sprinting?7.05:zoom?2.73:4.55);
 slide(P,(s*Math.cos(yaw)-f*Math.sin(yaw))*speed,(-s*Math.sin(yaw)-f*Math.cos(yaw))*speed);
 vy-=dt*17.5;P.y+=dt*vy;ground=0;
 for(let b of walls)if(b.y2<=P.y-dt*vy+.035&&P.x>b.x1-.36&&P.x<b.x2+.36&&P.z>b.z1-.36&&P.z<b.z2+.36)ground=Math.max(ground,b.y2);
 if(P.y<=ground){P.y=ground;vy=0}
 bob+=dt*(sprinting?14:10)*moving;let pace=Math.floor(bob/PI);
 if(pace!==lastStep){lastStep=pace;if(moving>.3&&P.y===ground){audio(190,.21,.14,'triangle');audio(1300,.12,.138,'n')}}
 ads=mix(ads,zoom&&!reload&&!swap?1:0,1-Math.exp(-18*dt));let a=arms[id],aim=ads>.995?1:ads;
 let mult=shake?1:0;
 cam.position.set(P.x,P.y+1.596+.031*Math.sin(bob*2)*moving*mult,P.z);
 cam.rotation.set(pitch+kick*.19*mult,yaw,-s*.012*mult,'YXZ');
 cam.fov=2*Math.atan(Math.tan((cam.aspect<1?86:70)*PI/360)/mix(1,a.zoom,aim))*180/PI;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 let g=guns[id],ld=Math.sin(PI*reload/a.load),switching=Math.sin(swap/.29*PI),walk=(1-aim)*moving*mult;
 let width=clamp(cam.aspect/.97,.49,1);
 g.position.set((id===4?.138:.185)*width*(1-aim)+.011*walk*Math.cos(bob)+ld*.036,mix(id===4?-.175:-.221,-g.sy,aim)+.011*walk*Math.sin(2*bob)-.156*ld-.24*switching-.061*Number(sprinting)+kick*.24,mix(-.363,-.435,aim)+kick*.37-.04*ld);
 g.rotation.set(kick-.28*switching-.212*Number(sprinting)+.24*ld,.147*(1-aim)*width+.26*ld,-.052*(1-aim)+.77*ld-.028*walk*Math.sin(bob),'YXZ');
 g.updateMatrixWorld();if(fire||tap)shoot();tap=false;g.muzzle.visible=flash>0;g.muzzle.rotation.z=t*72;
 weather(dt);progress(dt);if(mode!=='play')return;soldiers(dt);if(mode!=='play')return;
 for(let j=fx.length-1;j>=0;j--){let o=fx[j];o.life-=dt;if(o.life<=0){world.remove(o.obj);fx.splice(j,1)}else if(o.obj.geometry===dotGeo){o.obj.position.addScaledVector(o.speed,dt);o.speed.y-=dt*9.4}}
 drawHUD()
}
function render(){
 if(fleet){renderer.clear();renderer.render(world,cam);return}
 if(renderer.software)gunScene.userData.model=guns[id]
 renderer.clear();renderer.render(world,cam);
 if(id!==3||ads<.72){renderer.clearDepth();renderer.render(gunScene,gunCam)}
}
let compassYaw=Infinity
function drawHUD(){
 let el=$('target'),q=objective().clone(),v=q.clone().sub(cam.position),d=Math.ceil(dist(P,q));
 let rel=v.clone().applyQuaternion(cam.quaternion.clone().invert()),p=q.project(cam);
 el.style.left=clamp(rel.z>=0?(rel.x>0?96:4):50+50*p.x,5,95)+'%';el.style.top=clamp(rel.z>=0?47:38-50*p.y,18,77)+'%';
 el.style.opacity=(d<2||stage===4&&d<6)?.01:ads>.65?.18:.94;$('meters').textContent=d+' m';
 $('hp').textContent=eternal?'∞':Math.ceil(hp);$('bar').style.width=hp+'%';$('bar').style.background=eternal?'#ffaf4e':hp<35?'#ff5544':'#fff';
 $('count').textContent=ammo[id];$('count').style.color=ammo[id]<=arms[id].n*.2?'#ff9849':'#fff';$('spare').textContent=id===4?'∞':reserves[id];
 $('wound').style.opacity=Math.max(wound,hp<30?.24:0);$('news').style.opacity=clamp((newsUntil-t)*3,0,1);
 $('scope').style.display=id===3&&ads>.72?'block':'none';$('aim').classList.toggle('active',zoom);$('hit').style.opacity=clamp(hit*14,0,1);
 $('cross').style.opacity=1-ads;$('cross').style.setProperty('--gap',(id===2?21:11)+moving*3+kick*105+'px');
 if(Math.abs(compassYaw-yaw)<.0008)return
 compassYaw=yaw
 let c=$('compass').getContext('2d');c.clearRect(0,0,720,80);c.fillStyle='white';c.textAlign='center';c.shadowColor='black';c.shadowBlur=4;
 let angle=-yaw*180/PI;
 for(let j=Math.floor(angle/5)-15;j<=Math.floor(angle/5)+15;j++){let x=360+(j*5-angle)*5;
 c.globalAlpha=clamp((360-Math.abs(360-x))/108,0,1);c.fillRect(x,0,2,j%3?11:19);
 if(j%3===0){c.font=j%9?'24px Cond':'31px Cond';let deg=((j*5)%360+360)%360;c.fillText(j%9?deg:['N','NE','E','SE','S','SW','W','NW'][deg/45],x,54)}}
 c.globalAlpha=1;c.fillStyle='#ffa335';c.fillRect(357,60,6,12)
}

// Screens, inputs and render loop
document.body.classList.toggle('touch',touch)
let toastTimer,armRenderer,armScene,armCam,rig,armModels=[],choice=0,angle=0,dragArm=false,armTime=0,last=0;
let showFPS=!!pref('fps'),fpsTime=0,fpsFrames=0,lastEscape=-Infinity,assistChosen=false
const tuner=new PerformanceTuner(device,pref('graphics'))
const field=$('field');
function storePref(key,value){try{localStorage.setItem('frostline.v2.'+key,''+value)}catch{}}
function pref(key){try{return Number(localStorage.getItem('frostline.v2.'+key))||0}catch{return 0}}
function setEternal(on){
 eternal=!!on;if(on){hp=100;wound=0;rest=0}
 storePref('infinite',Number(eternal));document.body.classList.toggle('eternal',eternal)
 $('inf').setAttribute('aria-checked',eternal)
 let b=$('infToggle')
 if(b){b.setAttribute('aria-checked',eternal);b.innerHTML=(eternal?'켜짐':'꺼짐')+'<i></i>'}
}
function infControl(){
 return '<div class="info"><span>무한 체력</span><button class="toggle" id="infToggle" aria-label="무한 체력" role="switch" aria-checked="'+eternal+'">'+(eternal?'켜짐':'꺼짐')+'<i></i></button></div>'
}
const num=k=>String(k+1).padStart(2,'0')
function setMission(k){
 level=clamp(Math.floor(k)||0,0,totalMissions);storePref('mission',level)
 const c=chapters[level],free=!!c.free,group=free?2:level>=6?1:0
 const ride=free?freeRide:c.ride,vehicle=garage[ride]
 document.body.dataset.region=level
 document.body.classList.toggle('sortie',level>=6)
 document.body.classList.toggle('garage',free)
 $('art').style.backgroundImage='url(assets/'+(free?'ride'+ride:c.image)+'.webp)'
 $('story').textContent=free?vehicle.title+'  ·  '+vehicle.weapon+'와 미사일로 훈련 드론에 도전하세요.':c.brief
 $('place').textContent=c.place;$('temp').textContent=c.temp;$('clock').textContent=c.clock+' AKST'
 $('opName').textContent=free?'FREE ROAM   /   '+vehicle.name:'OPERATION   /   '+num(level)+'   '+c.code
 for(let j=0;j<3;j++)$('mode'+j).setAttribute('aria-pressed',group===j)
 let count=0
 for(let j=0;j<totalMissions;j++){
  let btn=$('m'+(j+1)),cleared=!!(passed&(1<<j))
  if(cleared)count++
  btn.hidden=free||(j>=6)!==(level>=6)
  btn.setAttribute('aria-pressed',level===j);btn.classList.toggle('done',cleared)
  btn.setAttribute('aria-label',num(j)+' '+chapters[j].title+(cleared?' 완료':''))
 }
 garage.forEach((v,j)=>{
  let btn=$('g'+j)
  btn.hidden=!free;btn.setAttribute('aria-pressed',ride===j)
 })
 $('progressText').textContent=count+' / '+totalMissions
 $('startLabel').textContent=free?'자유 주행 시작':'작전 시작'
 $('start').title=$('startLabel').textContent;$('start').setAttribute('aria-label',$('start').title)
 $('armory').hidden=level>=6;$('carInfo').hidden=level<6
}
passed=pref('done');setEternal(pref('infinite'))
freeRide=clamp(Math.floor(pref('ride')),0,6)
setMission(pref('seenConvoy')?pref('mission'):6)
storePref('seenConvoy',1)
$('inf').onclick=()=>setEternal(!eternal)
for(let i=0;i<totalMissions;i++)$('m'+(i+1)).onclick=()=>setMission(i)
for(let i=0;i<3;i++)$('mode'+i).onclick=()=>setMission([0,6,totalMissions][i])
garage.forEach((v,j)=>{$('g'+j).onclick=()=>{freeRide=j;storePref('ride',j);setMission(totalMissions)}})
$('carInfo').onclick=()=>{
 let v=garage[chapters[level].free?freeRide:chapters[level].ride]
 show('carInfo',v.name+'    /    GARAGE',v.title,'<div id="carPhoto" style="background-image:url(assets/ride'+garage.indexOf(v)+'.webp)"></div>'+rows([['기본 속도',Math.round(v.speed*3.6)+' km/h'],['내구도',v.armor],['기본 공격',v.weapon],['보조 공격','미사일 6발 · 자동 충전']])+'<p>자유 주행에서는 출발 기지에 있는 7종의 탈것을 갈아탈 수 있습니다.</p>'+button('okay','확인',true))
 $('okay').onclick=back
}

function toast(s){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.opacity=0,3400)}
function button(id,name,hot=false){return '<button class="row '+(hot?'hot':'')+'" id="'+id+'">'+name+'</button>'}
function rows(list){return list.map(([a,b])=>'<div class="info"><span>'+a+'</span><span>'+b+'</span></div>').join('')}
function show(k,tag,title,content){
 $('panel').classList.remove('people');menu=k;$('modal').hidden=false;$('kicker').textContent=tag;$('heading').textContent=title;$('content').innerHTML=content;$('panel').scrollTop=0;$('panel').classList.toggle('wide',k==='arms');$('close').hidden=k==='end';
}
function close(){menu='';$('modal').hidden=true;$('content').innerHTML='';dragArm=false}
function setMode(k){mode=k;document.body.dataset.mode=k}
function home(){setMode('home');stopInput();close();if(master)master.gain.value=0}
function settings(){
 const qualityPicker='<div id="quality" role="group" aria-label="그래픽 품질">'+graphicsModes.map((name,i)=>'<button id="graphics'+i+'" aria-pressed="'+(tuner.mode===i)+'">'+name+'</button>').join('')+'</div>'
 show('settings','OPTIONS','환경 설정',infControl()+rows([
  ['시점 감도','<input aria-label="시점 감도" id="sense" type="range" min="35" max="185" value="'+Math.round(sens*100)+'">'],
  ['난이도','<button id="easy"></button>'],['조준 보정','<button id="assist"></button>'],
  ['화면 흔들림','<button id="shake"></button>'],['FPS 표시','<button id="showFPS"></button>']
 ])+'<div class="visualSettings"><div>그래픽 품질</div>'+qualityPicker+'<small id="performanceInfo"></small><small id="adaptiveHint">자동 모드는 기기 성능과 게임 속도에 맞춰 해상도와 효과를 조절합니다.</small></div>'+button('confirm','완료',true))
 $('infToggle').onclick=()=>setEternal(!eternal);$('sense').oninput=e=>sens=Number(e.target.value)/100
 function toggle(k,get,set,on='켜짐',off='꺼짐'){
  let update=()=>$(k).textContent=get()?on:off
  update();$(k).onclick=()=>{set(!get());update()}
 }
 toggle('easy',()=>easy,v=>easy=v,'쉬움','보통')
 toggle('assist',()=>assisted,v=>{assisted=v;assistChosen=true})
 toggle('shake',()=>shake,v=>shake=v)
 toggle('showFPS',()=>showFPS,v=>{showFPS=v;storePref('fps',Number(v));$('fps').hidden=!v})
 displayProfile()
 graphicsModes.forEach((_,i)=>{
  $('graphics'+i).onclick=()=>{
   tuner.configure(i)
   storePref('graphics',i)
   graphicsModes.forEach((_,j)=>$('graphics'+j).setAttribute('aria-pressed',j===i))
   refreshQuality()
  }
 })
 $('confirm').onclick=back
}


function help(){
 if(level>=6){
  let phone=[['주행 / 방향','왼쪽 패드'],['시점 / 전환','오른쪽 화면 밀기 / 시점'],['공격','사격 / 미사일 길게 누르기'],['비행','상승 / 하강'],['탑승 / 하차','가까이서 탑승 버튼']]
  let desk=[['가속 / 감속·후진','W / S'],['방향 / 부스트','A D / Shift'],['시점 회전 / 전환','마우스 이동 / C'],['연사 / 미사일','좌클릭 / 우클릭 또는 Q'],['상승 / 하강','Space / X'],['탑승 / 하차','E'],['방향 정렬 / 자유 주행 복귀','R'],['일시 정지','Esc / P']]
  show('help','FIELD MANUAL','기동 작전 조작법',rows(touch?phone:desk)+'<p>주황색 표식을 따라가세요. 고리는 통과하고 푸른 원 안에서는 잠시 대기하세요. 비행은 고도를 자동으로 맞춥니다. 착륙한 뒤에 내릴 수 있습니다.</p><p>빨간 표식이 붙은 드론으로 미사일이 날아갑니다. 무한 체력은 탈것에도 적용됩니다.</p>'+button('okay','확인',true))
  $('okay').onclick=back
  return
 }
 let mobile=[['이동 / 달리기','왼쪽 패드 / 끝까지 밀기'],['시점','오른쪽 화면 밀기'],['사격','주황색 버튼 누르기'],['조준 / 해제','조준점 버튼 터치'],['무기 전환','주무기 / 권총 버튼'],['상호작용','가까이서 노란 버튼']];
 let pc=[['이동 / 달리기 / 점프','WASD  /  Shift  /  Space'],['시점','마우스 이동'],['사격 / 조준','좌클릭 / 우클릭 유지'],['주무기 / 권총','1 – 4  /  Q'],['재장전 / 상호작용','R  /  E'],['일시 정지','Esc  /  P']];
 show('help','FIELD MANUAL','조작법',rows(touch?mobile:pc)+'<p>주황색 마름모를 따라가세요. '+chapters[level].tip+' 일시 정지 메뉴에서 무한 체력을 켜거나 끌 수 있습니다.</p>'+button('okay','확인',true));$('okay').onclick=back
}
const types=['일반병','기동병','중장갑병','연구원']
let previewPerson=null,closeUp=true
function viewArms(people=false){
 people=people===true;previewPerson=null
 show('arms',people?'PERSONNEL':'LOADOUT',people?'인물 보기':'무기고','<button class="personButton" id="viewToggle">'+(people?'무기고':'인물 보기')+'</button><div id="stand"></div><div id="tabs">'+arms.map((a,j)=>'<button id="a'+j+'"><b>'+a.name+'</b>'+a.type+'</button>').join('')+'</div><div id="detail"></div>'+button('equip','장착',true));
 $('viewToggle').onclick=()=>viewArms(!people)
 if(people){
  $('panel').classList.add('people');
  $('tabs').innerHTML=types.slice(0,3).map((type,j)=>'<button id="a'+j+'">'+type+'</button>').join('');
 }
 try{if(!armRenderer){armRenderer=getRenderer({alpha:true,antialias:true});armRenderer.domElement.id='model';armScene=new T.Scene();armCam=new T.PerspectiveCamera(30,1,.01,10);rig=G(armScene);lights(armScene,true);armRenderer.setPixelRatio(Math.min(tuner.tier<=1?1.1:1.65,devicePixelRatio))}
 $('stand').appendChild(armRenderer.domElement)}catch(e){$('stand').textContent='이 브라우저에서는 3D 미리보기를 표시할 수 없습니다.'}
 function select(k){
 choice=k;let a=arms[k];
 if(people){
  for(let j=0;j<3;j++)$('a'+j).classList.toggle('selected',j===k)
  $('detail').textContent='화면을 좌우로 밀어 회전하세요.'
  $('equip').textContent=closeUp?'전신 보기':'가까이 보기'
  angle=.22;armTime=0
  if(rig){rig.clear();previewPerson=soldier(k);rig.add(previewPerson.node)}
  return
 }
 for(let j=0;j<5;j++)$('a'+j).classList.toggle('selected',j===k);
 $('detail').innerHTML='<span>'+a.desc+'</span><span>'+a.n+'발  ·  '+a.zoom.toFixed(1)+'×</span>';
 $('equip').textContent=k===4?'보조 권총 기본 장착':a.name+'  장착';
 angle=1.17;armTime=0;
 if(rig){rig.clear();let model=armModels[k]??=weapon(k,false);rig.add(model);model.position.set(0,.042,(a.len-(k===4?.085:.2))/2)}
 }
 if(rig){let m=$('model');m.onpointerdown=e=>{dragArm=e.clientX+.0001;m.setPointerCapture(e.pointerId)};
 m.onpointermove=e=>{if(dragArm){angle+=(e.clientX-dragArm)*.012;dragArm=e.clientX+.0001}};m.onpointerup=m.onpointercancel=()=>dragArm=false}
 for(let i=0;i<(people?3:5);i++)$('a'+i).onclick=()=>select(i);select(people?0:favorite)
 if(people){$('equip').onclick=()=>{closeUp=!closeUp;$('equip').textContent=closeUp?'전신 보기':'가까이 보기'};return}
 $('equip').onclick=()=>{if(choice!==4)favorite=choice;close();toast(choice===4?'EMBER는 Q 또는 권총 버튼으로 전환합니다.':arms[favorite].name+' 장착 완료')}
}
function exhibit(dt){if(!armRenderer||!$('model'))return;
 let w=$('model').clientWidth,h=$('model').clientHeight;if(!w||!h)return;
 if(armRenderer.lastW!==w||armRenderer.lastH!==h){armRenderer.setSize(w,h,false);armRenderer.lastW=w;armRenderer.lastH=h}
 armCam.aspect=w/h;armCam.position.z=Math.max(choice===4?.94:1.16,(arms[choice].len+.42)*2.15/armCam.aspect);armCam.updateProjectionMatrix();
 if(!dragArm)armTime+=dt;
 if(previewPerson){
  let tall=previewPerson.kind===2?1.075:previewPerson.kind===1?.98:1
  pose(previewPerson,dt,0,0,armTime,false)
  previewPerson.node.position.set(0,-(closeUp?1.474:.917)*tall,0)
  rig.rotation.set(.012,angle+.154*Math.sin(armTime*.63),0)
  armCam.position.z=(closeUp?Math.max(1.52,1.54/armCam.aspect):3.84)*tall;
  armCam.updateProjectionMatrix();armRenderer.render(armScene,armCam);return
 }
 rig.rotation.set(.155,angle+Math.sin(.88*armTime)*.2,.043);armRenderer.render(armScene,armCam)}
function pause(){
 if(mode!=='play'&&mode!=='pause')return;setMode('pause');stopInput();
 show('pause',num(level)+'   /   '+chapters[level].code,'일시 정지','<p>'+$('task').textContent+'  ·  '+(fleet?(level===totalMissions?'자유 주행':'격파 '+kills+'기'):kills+'명 제압')+'</p>'+infControl()+button('go','계속하기',true)+button('phelp','조작법')+button('options','설정')+button('backHome','작전 종료'));
 $('infToggle').onclick=()=>setEternal(!eternal)
 $('go').onclick=resume;$('phelp').onclick=help;$('options').onclick=settings;$('backHome').onclick=home
}
function finish(won){
 setMode('end');stopInput()
 if(won){ding();passed|=1<<level;storePref('done',passed);setMission(level)}
 const secs=Math.floor(t),advance=won&&level<totalMissions-1,c=chapters[level]
 const summary=won?c.outro:(checkpoint?'마지막 체크포인트에서 다시 시작할 수 있습니다.':c.place+'에서 다시 시작합니다.')
 const allDone=passed===(1<<totalMissions)-1
 show('end',won?(allDone?'CAMPAIGN COMPLETE':'MISSION COMPLETE'):'MISSION FAILED',won?c.win:'작전 실패',
  '<p>'+summary+'</p>'+rows([['교전 결과',fleet?'격파 '+kills+'기':kills+'명 제압'],['작전 시간',Math.floor(secs/60)+'분 '+secs%60+'초'],['완료한 임무',$('progressText').textContent]])+
  (advance?button('nextStage','다음 임무  ·  '+chapters[level+1].title,true):'')+
  button('retry',won?'다시 플레이':checkpoint?'체크포인트에서 재개':'다시 도전',!advance)+button('backHome','메인 화면'))
 if(advance)$('nextStage').onclick=()=>{close();setMission(level+1);start()}
 $('retry').onclick=()=>{reset(!won);resume()};$('backHome').onclick=home
}

function back(){if(menu==='pause')resume();else if(menu==='end')home();else if(mode==='pause')pause();else close()}
function displayProfile(){
 const panel=$('performanceInfo')
 if(!panel)return
 const detail=renderer?field.width+' × '+field.height:'화면에 맞춰 해상도 조절'
 const input=touch?'터치':'마우스'
 const kind=renderer?.software?' · 호환 모드':''
 panel.textContent=(tuner.mode===0?'자동 · ':'')+presets[tuner.tier]+'  /  '+input+kind+'  /  '+detail
}
function changeInput(finger){
 if(touch===finger)return
 touch=finger;document.body.classList.toggle('touch',touch)
 if(!assistChosen)assisted=touch
 if(touch)cameraMouse.unlock()
 else cameraMouse.leave()
 if(mode==='play')clearMotion()
 displayProfile()
}
function inputFromEvent(e){
 if(e.pointerType==='mouse')changeInput(false)
 else if(e.pointerType==='touch'||e.pointerType==='pen')changeInput(true)
}
// Use the actual device being operated, even on convertible laptops.
document.addEventListener('pointerdown',inputFromEvent,true)
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&touch&&e.target===field&&mode==='play'&&!Object.keys(pointer).length)changeInput(false)
},true)
const cameraMouse=mouseCamera({
 doc:document,canvas:field,playing:()=>mode==='play',isTouch:()=>touch,
 canLock:()=>!touch&&(mode==='play'||mode==='loading'),look,
 onEscape:()=>{lastEscape=performance.now();pause()}
})
function refreshQuality(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const budget=drawingBudget(tuner.tier,!!renderer?.software,w,h,devicePixelRatio)
 quality=budget.shadow>0
 document.body.classList.toggle('economy',tuner.tier<2)
 if(renderer){
  if(renderer.software){
   renderer.pixelLimit=budget.pixels
   renderer.setPixelRatio(budget.ratio)
   renderer.setSize(w,h,false)
  }else{
   renderer.setDrawingBufferSize(w,h,budget.ratio)
  }
  renderer.shadowMap.enabled=quality
  sun.castShadow=quality
  if(quality&&sun.shadow.mapSize.x!==budget.shadow){
   sun.shadow.map?.dispose();sun.shadow.map=null
   sun.shadow.mapSize.set(budget.shadow,budget.shadow)
  }
  shadowPos=10000;sun.shadow.needsUpdate=true
  snow.geometry.setDrawRange(0,budget.particles)
  cam.aspect=gunCam.aspect=w/h;gunCam.fov=w/h<1?74:58
  gunCam.updateProjectionMatrix();cam.updateProjectionMatrix()
 }
 $('fps').hidden=!showFPS
 displayProfile()
}
function resize(){
 const f=$('flakes')
 f.width=innerWidth;f.height=innerHeight
 tuner.reset();refreshQuality()
}
function init(){
 renderer=getRenderer({canvas:field,antialias:!touch&&device.start>=2,powerPreference:'high-performance'})
 renderer.autoClear=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0x415e79)
 tuner.configure(tuner.mode,renderer.software)
 cam=new T.PerspectiveCamera(70,1,.055,470);gunCam=new T.PerspectiveCamera(58,1,.013,5)
 gunScene=new T.Scene();lights(gunScene,true)
 selectWorld();guns=arms.map((_,i)=>weapon(i,true));gunScene.add(...guns);resize()
}
function resume(capture=true){
 soundInit();close();setMode('play');field.focus({preventScroll:true})
 if(capture)cameraMouse.request()
 tuner.reset();fpsTime=fpsFrames=0;last=performance.now()
}
function start(){
 $('toast').style.opacity=0;soundInit();audio(180,.3,.29,'triangle');$('loading').hidden=false;setMode('loading')
 field.focus({preventScroll:true})
 cameraMouse.request()
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
   if(!renderer)init()
   else{selectWorld();resize()}
   reset(false);resume(false)
   if(document.hidden)pause()
  }catch(e){
   console.error(e);home();show('error','FROSTLINE','3D 실행 오류','<p>페이지를 새로고침하고 다시 시작해 주세요.</p><p id="errorLine"></p>')
   $('errorLine').textContent=e.message.slice(0,140)
  }finally{$('loading').hidden=true}
 }))
}
function clearMotion(){keys.clear();fleet?.clear();fire=tap=zoom=use=false;joy.x=joy.y=0;$('stick').firstElementChild.style.transform='';for(let k in pointer)delete pointer[k]}
function stopInput(){clearMotion();cameraMouse.unlock();if(master)master.gain.value=muted?0:.13}


function jump(){if(Math.abs(P.y-ground)<.02&&!vy)vy=6.65}
function look(dx,dy,finger=false){if(fleet){fleet.look(dx,dy,finger,sens);return}let a=sens*(finger?4.25/Math.max(500,innerWidth):.00236)/mix(1,arms[id].zoom,ads);yaw-=dx*a;pitch=clamp(pitch-dy*a,-1.35,1.35)}
const vehiclePads={rocket:'KeyQ',board:'KeyE',raise:'Space',lower:'ControlLeft',dash:'ShiftLeft',align:'KeyR',viewCam:'KeyC'}
function onDown(e){
 if(mode!=='play')return;
 let el=e.currentTarget,k=el.id,tid=e.pointerId;if(!document.pointerLockElement){try{el.setPointerCapture?.(tid)}catch{}}
 let finger=e.pointerType==='touch'||e.pointerType==='pen';
 if(finger&&!touch)changeInput(true)
 if(k==='field'&&!finger){
 if(!document.pointerLockElement)cameraMouse.request();
 if(e.button===0)fire=tap=true;if(e.button===2){zoom=true;fleet?.action('KeyQ')}}
 pointer[tid]={k,x:e.clientX,y:e.clientY,finger};
 if(fleet&&vehiclePads[k]){
  let code=vehiclePads[k];keys.add(code)
  if(code==='KeyE')use=true
  else fleet.action(code)
  return
 }
 if(k==='stick')stick(e);if(k==='fire')fire=tap=true;if(k==='aim')zoom=!zoom;if(k==='jump')jump();if(k==='reload')load();if(k==='use')use=true;if(k==='pistol')changeSide();if(k==='change')equip((primary+1)%4)
}
function stick(e){
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,s=Math.max(Math.hypot(x,y),r.width*.36);
 joy.x=x/s;joy.y=y/s;$('stick').firstElementChild.style.transform='translate('+joy.x*34+'px,'+joy.y*34+'px)'
}
function release(e){
 const a=pointer[e.pointerId];
 if(e.pointerType==='mouse'){if(e.button===0||!(e.buttons&1))fire=false;if(e.button===2||!(e.buttons&2))zoom=false}
 if(!a)return;if(vehiclePads[a.k])keys.delete(vehiclePads[a.k]);if(a.k==='fire')fire=false;if(a.k==='stick'){joy.x=joy.y=0;$('stick').firstElementChild.style.transform=''}
 delete pointer[e.pointerId]
}
for(let k of [...Object.keys(vehiclePads),'field','stick','fire','aim','jump','use','pistol','change','reload'])$(k).addEventListener('pointerdown',onDown);
addEventListener('pointermove',e=>{
 if(mode!=='play')return;let q=pointer[e.pointerId];
 if(q?.k==='stick'){stick(e);return}
 if(!q?.finger||!['field','fire'].includes(q.k))return;
 look(e.clientX-q.x,e.clientY-q.y,q.finger);q.x=e.clientX;q.y=e.clientY
});
addEventListener('pointerup',release);addEventListener('pointercancel',release);
addEventListener('contextmenu',e=>e.preventDefault());field.addEventListener('wheel',e=>{if(mode==='play'&&!fleet&&swap<=.05)equip((primary+(e.deltaY>0?1:3))%4)},{passive:true});
addEventListener('keydown',e=>{
 let k=e.code;
 if(k==='Escape'&&!e.repeat){if(performance.now()-lastEscape<200)return;if(mode==='play')pause();else if(menu)back();return}
 if(mode!=='play')return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(fleet){
  if(k==='KeyE')use=true
  if(k==='KeyP')pause()
  if(k==='KeyF')tap=true
  fleet.action(k)
  return
 }
 if(k==='Space')jump();if(k==='KeyE')use=true;if(k==='KeyR')load();if(k==='KeyP')pause();if(k==='KeyQ'||k==='Digit5')changeSide();
 if(k==='KeyF')fire=tap=true;if(k==='KeyZ')zoom=!zoom;
 if(/^Digit[1-4]$/.test(k))equip(Number(k.at(-1))-1)
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')fire=false});
addEventListener('blur',()=>{if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
let resizeToken=0
addEventListener('resize',()=>{
 if(!resizeToken)resizeToken=requestAnimationFrame(()=>{resizeToken=0;resize()})
})
resize()
$('start').onclick=start;$('armory').onclick=viewArms;$('help').onclick=help;$('close').onclick=back;$('pause').onclick=pause;$('settings').onclick=settings;
$('modal').onclick=e=>{if(e.target===$('modal')&&menu!=='end')back()};
$('sound').onclick=()=>{muted=!muted;soundInit();$('sound').querySelector('use').setAttribute('href',muted?'#i-mute':'#i-sound');$('sound').title=muted?'소리 켜기':'소리 끄기';$('sound').setAttribute('aria-label',$('sound').title);if(!muted)ding()};
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{let el=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}catch{toast('현재 브라우저에서 전체 화면을 사용할 수 없습니다.')}};
document.onfullscreenchange=()=>{$('full').querySelector('use').setAttribute('href',document.fullscreenElement?'#i-less':'#i-full');resize()};
let flakes=Array.from({length:122},()=>[rand(),rand(),rand()]);
function snowCover(dt){
 let c=$('flakes').getContext('2d'),w=c.canvas.width,h=c.canvas.height;c.clearRect(0,0,w,h);c.strokeStyle='#e3f4ff';
 if(level===4){
  for(let f of flakes){
   const z=f[2];f[0]=(f[0]+1-dt*.24)%1;f[1]=(f[1]+dt*(1.1+z*.62))%1
   c.globalAlpha=.04+.27*z;c.lineWidth=.44+z*.7
   c.beginPath();c.moveTo(f[0]*w,f[1]*h);c.lineTo(f[0]*w-6*z,f[1]*h+33*z);c.stroke()
  }
  return
 }
 for(let f of flakes){let z=f[2];f[0]=(f[0]+dt*(.017+.027*z))%1;f[1]=(f[1]+dt*(.023+.054*z))%1;
 c.globalAlpha=.08+.34*z;c.lineWidth=.3+1.45*z;c.beginPath();c.moveTo(f[0]*w,f[1]*h);c.lineTo(f[0]*w+z*3.4,f[1]*h+z*2.4);c.stroke()}
}
document.fonts.load('420px Frost').then(()=>{
 let c=$('title').getContext('2d');c.font='510px Frost';let m=c.measureText('FROSTLINE');
 c.save();c.scale(1796/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),416/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));c.fillStyle='#f4f6f5';c.fillText('FROSTLINE',m.actualBoundingBoxLeft+1,m.actualBoundingBoxAscent+1);c.restore();
 c.globalCompositeOperation='destination-out';
 for(let i=0;i<33000;i++){c.fillStyle='rgba(0,0,0,'+(rand()**3*.76)+')';c.fillRect(rand()*1800,rand()*420,rand()*4+.5,rand()*2.5+.4)}
 for(let i=0;i<300;i++){c.fillStyle='rgba(0,0,0,'+rand()*.46+')';c.fillRect(rand()*1800,rand()*420,2+rand()*31,.8+rand()*1.3)}
 $('title').parentNode.classList.add('ready')})
function frame(ms){
 const elapsed=ms-last
 if(mode==='home'&&elapsed<(tuner.tier<2?46:30)){requestAnimationFrame(frame);return}
 const dt=Math.max(.0001,Math.min(.17,elapsed/1000));last=ms
 if(mode==='play'){
  if(tuner.sample(elapsed))refreshQuality()
  if(showFPS&&elapsed>0&&elapsed<450){
   fpsTime+=elapsed;fpsFrames++
   if(fpsTime>=600){
    $('fps').textContent=Math.round(1000*fpsFrames/fpsTime)+' FPS  ·  '+presets[tuner.tier]
    fpsFrames=fpsTime=0
   }
  }
  const steps=Math.ceil(dt/.05)
  for(let i=0;i<steps&&mode==='play';i++)tick(dt/steps)
  render()
 }else if(mode==='home'){snowCover(dt);if(menu==='arms')exhibit(dt)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

