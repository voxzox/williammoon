// FROSTLINE: campaign order, art and in-world tasks. Distances are in scene units.
import * as T from './assets/three.module.min.js'
const V=(...v)=>new T.Vector3(...v),pi=Math.PI,tau=2*pi,clamp=(x,a,b)=>Math.min(b,Math.max(x,a))
export const chapters=[
 {title:'연구소 잠입',code:'BLACKRIDGE',image:'cover',place:'블랙리지 핵연구소',temp:'−24°C',clock:'03:47',brief:'핵연구소에 침투해 연구 기록을 회수하고 탈출하라.',tip:'기록을 회수하고 헬기장에서 12초를 버티세요.',win:'탈출 성공',outro:'연구 기록을 확보했습니다. 노스헤이븐 항구에서 연구원의 구조 신호가 들어왔습니다.'},
 {title:'항구 구출',code:'NORTH HAVEN',image:'port',place:'노스헤이븐 항구',temp:'−18°C',clock:'05:26',brief:'고립된 연구원을 찾아 쇄빙선까지 무사히 호위하라.',tip:'신호를 수신하고 연구원과 합류한 뒤 함께 쇄빙선에 오르세요.',win:'구출 성공',outro:'연구원이 무사히 승선했습니다. 내륙 대피소에 의약품을 보낼 열차가 기다립니다.'},
 {title:'빙하 열차',code:'RED VALLEY',image:'rail',place:'레드밸리 화물역',temp:'−15°C',clock:'08:12',brief:'의약품 두 상자를 찾아 구호 열차에 탑승하라.',tip:'파란 의약품 상자 두 개를 찾고, 승강장으로 구호 열차를 부르세요.',win:'수송 성공',outro:'구호 열차가 출발했습니다. 폭설로 통신이 끊긴 산 정상의 관측소로 이동하세요.',
  tint:0xffd5a3,fog:0xc3b4a8,density:.0092,width:17,back:-88,
  goals:[
   [-5,15,'MEDICAL / A','첫 번째 의약품 확보','의약품 수집','case'],
   [5,-15,'MEDICAL / B','두 번째 의약품 확보','의약품 수집','case'],
   [-3.5,-45,'STATION','승강장 통신기로 이동','열차 호출','console'],
   [3.8,-65,'ARRIVAL','승강장에서 열차 대기','구호 열차 탑승','train',7]
  ],
  squads:[[[1,23,0],[-5,5,1],[5,1,0]],[[-5,-17,0],[1,-25,1],[6,-34,0],[-7,-27,2]],[[1,-36,0],[-6,-48,2],[3,-48,1],[13,-48,0]],[[-7,-62,0],[-2,-76,1],[3,-81,2],[-14,-72,1]]]},
 {title:'별빛 관측소',code:'NIGHT SIGNAL',image:'summit',place:'폴라리스 천문대',temp:'−27°C',clock:'19:44',brief:'전파망원경 두 대를 정렬하고 구조 신호를 전송하라.',tip:'흰 바늘이 초록색 구간에 들어올 때 상호작용하세요. 두 망원경을 맞춘 뒤 전송 구역을 지키세요.',win:'전송 완료',outro:'구조 신호가 전달됐습니다. 남쪽 해안 도시의 호텔과 식당에서 생존자 두 명이 응답했습니다.',
  tint:0xc2bcff,fog:0x6c658f,density:.0103,width:19,back:-83,
  goals:[
   [10.5,13,'DISH / A','동쪽 망원경 정렬','주파수 맞추기','sync'],
   [-11,-12,'DISH / B','서쪽 망원경 정렬','주파수 맞추기','sync'],
   [0,-40,'UPLINK','원 안에서 신호 전송','','hold',10],
   [7,-70,'CABLE CAR','하행 케이블카로 이동','케이블카 탑승','cable']
  ],
  squads:[[[1,21,1],[7,5,0],[-10,4,0]],[[1,-9,0],[-9,-20,2],[-1,-19,0],[11,-17,1]],[[5,-32,1],[-4,-46,0],[8,-51,0],[-14,-43,2]],[[8,-64,1],[-2,-67,0],[1,-80,2]]]},
 {title:'침수 도시',code:'HIGH WATER',image:'storm',place:'실버베이 시가지',temp:'3°C',clock:'23:18',brief:'폭우 속에 고립된 두 사람을 구조정까지 호위하라.',tip:'호텔과 식당에서 두 사람을 만나세요. 구조 신호를 켠 뒤 일행이 모이면 구조정에 탈 수 있습니다.',win:'전원 구조',outro:'생존자 두 명을 구조했습니다. 선발대가 공항에서 마지막 수송기를 기다리고 있습니다.',
  tint:0x9ec4ea,fog:0x20394c,density:.016,width:13,back:-79,
  goals:[
   [-9,16,'HOTEL','호텔 앞 생존자 찾기','첫 번째 생존자 합류','join'],
   [9,-13,'DINER','식당 앞 생존자 찾기','두 번째 생존자 합류','join'],
   [-4,-46,'MAYDAY','부두에서 구조정 호출','구조 신호 켜기','console'],
   [0,-73,'RESCUE','두 사람과 함께 부두로 이동','구조정 탑승','boat',6]
  ],
  squads:[[[2,22,0],[-7,5,1],[6,2,1]],[[-5,-9,0],[2,-19,2],[10,-23,1],[-9,-25,0]],[[6,-35,1],[-5,-38,0],[-2,-54,2],[10,-50,0]],[[4,-63,1],[-7,-63,1],[2,-71,0],[-2,-68,2]]]},
 {title:'마지막 비행',code:'LAST LIGHT',image:'final',place:'웨스트윈드 공항',temp:'−7°C',clock:'08:29',brief:'활주로에 착륙등을 켜고 마지막 수송기에 탑승하라.',tip:'두 착륙등을 켜세요. 집결 지점에서 세 차례의 교전을 마치고, 착륙한 수송기에 탑승하세요.',win:'마지막 비행 성공',outro:'마지막 수송기가 웨스트윈드를 떠났습니다. 구조된 사람들과 연구 기록이 모두 무사합니다.',
  tint:0xffb379,fog:0xe2a583,density:.0088,width:22,back:-100,
  goals:[
   [-10,12,'LIGHTS / A','서쪽 착륙등 켜기','서쪽 점등','lights'],
   [10,-16,'LIGHTS / B','동쪽 착륙등 켜기','동쪽 점등','lights'],
   [0,-43,'RENDEZVOUS','활주로에 집결','','combat'],
   [0,-75,'DEPARTURE','수송기 탑승 지점으로 이동','마지막 수송기 탑승','plane',8]
  ],
  squads:[[[1,22,1],[-8,3,0],[8,7,0],[-17,12,1]],[[-6,-14,0],[5,-21,0],[13,-29,2],[-14,-21,1]],[],[]],
  waves:[[[0,-63,0],[-11,-58,1],[13,-60,0]],[[15,-40,0],[-12,-52,0],[3,-69,1],[-16,-26,2]],[[0,-70,2],[12,-67,1],[-10,-64,1],[17,-55,0],[-17,-36,0]]]}
]

// Region scenery is built once. Animated parts use independent local pivots.
export function region(k,kit){
 const {world,sun,start,end,solid,crate,container,pool,mark,beacon,glow,mesh,G,M,B,Y,E,ring,rod,plane,batch,paint,ao}=kit
 const config=chapters[k],{goals,width:w,back}=config
 const rail=k===2,observ=k===3,city=k===4,air=k===5
 const art={items:[],lamps:[[],[]],dishes:[],spinners:[],locals:[]}
 const steel=0x586674,ice=0xe2ecf6,mid=0x3d4b57,red=0xbf442d,black=0x161e27,teal=0x65fff4,ink=0x232b36,yellow=0xf5a539,blue=0x49baf5
 let seed=4931+k*9809
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const lit=c=>M(c,'lit')
 let p
 const open=(near=110,far=-180,bake=false)=>{p=start(near,far);p.bake=bake}
 const box=(x,y,z,a,b,d,m,t='')=>B(p,x,y,z,a,b,d,m,t)
 const lamp=(x,y,z,c=0xffc780,r=2.4)=>{box(x,y,z,.47,.14,.155,lit(c));glow(p,x,y,z,r,c,.84)}
 const line=(a,b,r,m,n=7)=>rod(p,V(...a),V(...b),r,m,n)
 const label=(x,y,z,width,height,txt,bg='#263747',fg='#fff2d6',ry=0)=>mark(x,y,z,width,height,txt,bg,fg,ry)
 const duo=[-1,1]
 world.fog=new T.FogExp2(config.fog,config.density)
 sun.color.set(config.tint);sun.intensity=city?1.1:observ?1.6:2.1
 const ambient=world.children.find(o=>o.isHemisphereLight)
 ambient.color.set(city?0x92c8ef:observ?0xc1beff:0xd6e9ff);ambient.intensity=city?1.3:observ?1.52:1.79
 const fill=new T.DirectionalLight(city?0xff8877:observ?0x99e9ff:0xffe0b4,city?.79:.72)
 fill.position.set(15,8,18);world.add(fill)
 const rear=back-5
 // Lights share the baked lighting pass with the road.
 open(130,-172,true)
 const ground=city?0x293641:air?0x797c80:rail?0xc5d4e5:0xb8bddd
 box(0,-.42,(rear+49)/2,2*w+8,.84,49-rear,ground,city||air?'asphalt':'ice')
 solid(0,1.25,43,2*w+1,2.5,.4)
 solid(0,1.25,back,2*w+1,2.5,.4)
 for(const s of duo){
  solid(s*(w+.2),1.6,(back+43)/2,.4,3.2,43-back)
  if(!city)for(let z=38;z>back;z-=17)pool(s*(w-1.2),3,z,11,observ?0x72cbff:0xffc683,9)
  else for(let z=37;z>back;z-=9)pool(s*9.8,2,z,13,(z+200)%2?0xff3041:0x00deff,23)
 }
 for(let g of goals)pool(g[0],1.1,g[1],5,0x48dcff,9)
 end()
 open()
 const cove=(x,z,col,name)=>{
  ao(x,z,8,6.9)
  solid(x,2.1,z,7.3,4.2,6,0x54616d,'iron')
  box(x,4.27,z,7.86,.26,6.31,ice,'ice')
  box(x,3.7,z,7.65,.33,6.2,col)
  for(let s of duo){
   box(x+s*3.54,2.04,z+3.07,.25,4.2,.2,col)
   for(let i=0;i<4;i++)box(x+s*3.66,2.21,z-2.4+i*1.47,.08,1.27,1.23,lit(i===1?0x6388aa:0xefbc85))
  }
  box(x,.98,z+3.08,2,2.56,.1,ink)
  label(x,3,z+3.13,4.4,.76,name)
  lamp(x,3.73,z+3.18)
 }
 // Distinct barriers and light posts, kept outside the playable lanes.
 for(let s of duo)if(!city){
  let x=s*w
  for(let y of [.32,1.11])box(x,y,(43+back)/2,.118,.1,43-back,steel)
  for(let z=42;z>back;z-=4){
   box(x,.72,z,.146,1.47,.16,mid);box(x,1.39,z,.18,.16,.18,lit(observ?teal:yellow))
  }
  if(!air)for(let z=33;z>back;z-=19){
   Y(p,x,3.9,z,.095,7.8,ink);box(x-s*1.1,7.79,z,2.38,.14,.17,mid)
   box(x-s*2.1,7.7,z,1.41,.31,.69,ink);box(x-s*2.1,7.48,z,1.18,.09,.61,lit(0xffe3ad));glow(p,x-s*2.1,7.44,z,5.3,0xffba63)
  }
 }
 if(!city)for(let z of [42.77,back+.23]){
  const gap=air&&z<0?10:0
  for(const s of duo){
   const x=s*(w+gap)/2
   box(x,.43,z,w-gap,.86,.3,mid)
   box(x,.76,z,w-gap,.15,.35,yellow,'stripe')
  }
 }
 // A low red marker is visible on either side of the playing area.
 function signal(x,z,h){
  Y(p,x,h/2,z,.133,h,mid)
  box(x,h,z,.62,1.36,.62,black)
  for(let a of [0,1]){Y(p,x,h+.28-a*.56,z+.32,.191,.068,lit(a?0x176252:0xff432e),'z',10)}
  beacon(x,h+.29,z+.4,1.98)
 }
 function tree(x,z,h){
  Y(p,x,h*.245,z,h*.023,h*.49,0x413835,'y',5)
  for(let i=0;i<4;i++){
   const R=h*(.217-.04*i),y=h*(.309+i*.18)
   const angle=random()*tau
   Y(p,x,y,z,.019,h*.34,0x1f383c,'y',7,R).rotation.y=angle
   Y(p,x,y+.045*h,z,.008,h*.29,ice,'y',7,R*.91).rotation.y=angle
   if(Math.abs(x)<28)for(let j=0;j<7;j++){
    const a=angle+j*tau/7,rx=Math.cos(a),rz=Math.sin(a)
    const tip=V(x+rx*R*1.16,y-h*(.14+.032*Math.cos(a*14+i)),z+rz*R*1.16)
    const band=Y(p,tip.x,tip.y,tip.z,.02,R*.91,0xa2b9cb,'y',4,R*.26)
    const dir=V(rx,-.53,rz).normalize()
    band.position.addScaledVector(dir,-.38*R);band.quaternion.setFromUnitVectors(V(0,1,0),dir)
   }
  }
 }
 function track(x,z,length){
  box(x,.007,z,3.51,.018,length,0x858d92,'stone')
  for(const s of duo){box(x+s*.83,.093,z,.147,.112,length,steel);box(x+s*.83,.158,z,.141,.02,length,0xadb3bc)}
  for(let i=-length/2;i<length/2;i+=1.1)box(x,.046,z+i,2.88,.09,.26,0x514c4b)
 }

 if(rail){
  function engine(x,z,moving){
   const a=G(world,x,0,z)
   const part=(x,y,z,w,h,d,c,r=0)=>B(a,x,y,z,w,h,d,c,'iron',r)
   part(0,.85,-5,3.57,.48,10.5,ink)
   part(0,2.07,-5.3,3.33,2.18,10.4,0xb52d1c,.16)
   part(0,2.23,-1,3.61,2.68,2.74,0xbe3427,.125)
   part(0,3.41,-1.4,3.45,1.39,2.52,red,.24)
   part(0,4.14,-1.41,3.71,.19,2.88,ice,.07)
   part(0,3.19,-6.55,3.36,.23,7.85,ice)
   for(const s of duo){
    part(s*.83,3.37,-.047,1.51,1.03,.15,0x192c3b,.057)
    part(s*.82,3.58,.034,1.38,.32,.019,0x46617b)
    part(s*.832,3.51,.049,1.34,.052,.017,0x768895)
    part(s*.85,3.245,.069,1.05,.056,.032,black).rotation.z=s*.169
    part(s*1.54,2.43,.457,.056,1.08,.066,yellow)
    part(s*.98,1.011,.711,.87,.053,.09,steel)
    part(s*1.61,1.11,.66,.08,.96,.082,black)
    part(s*1.638,1.205,.67,.088,.19,.09,yellow)
    for(let j=0;j<6;j++)part(s*1.429,1.971+.13*j,.429,.17,.044,.042,mid)
    part(s*.83,3.93,.021,1.57,.14,.24,black)
    part(1.73*s,3.48,-1.49,.07,.92,1.81,0x263943)
    part(1.82*s,1.89,-5,.091,.26,10.52,0xf6c589)
    part(1.74*s,2.59,-6,.14,1.02,5.5,black)
    for(let j=0;j<8;j++)part(1.81*s,2.17+j*.119,-6,.072,.05,5.38,steel)
    for(let j=0;j<7;j++)part(1.874*s,1.56,-3.1-j*1.12,.057,1.11,.057,yellow)
    part(1.87*s,2.1,-6.46,.079,.083,7.66,yellow)
    for(const dz of [-.42,-1.44,-2.46,-7.25,-8.27,-9.29]){
     Y(a,s*1.33,.623,dz,.461,.52,black,'x',12)
     Y(a,s*1.62,.623,dz,.263,.09,mid,'x',9)
    }
    part(.91*s,1.32,.437,1.45,.29,.28,black)
    part(.86*s,2.19,.4,1.88,.29,.083,0xf3c98b).rotation.z=.29*s
    for(let i=0;i<2;i++){
     const nx=s*(1.18-i*.41)
     Y(a,nx,1.78,.411,.209,.28,black,'z')
     Y(a,nx,1.78,.563,.158,.047,lit(0xffedb6),'z')
     glow(a,nx,1.78,.61,i?2.16:5.9,0xffa041,.81)
    }
   }
   part(0,.637,.52,3.79,.81,.37,ink,.065)
   B(a,0,.61,.714,3.65,.342,.027,0xffa43b,'stripe')
   part(0,1.219,.66,.648,.47,.82,mid,.05)
   part(0,2.661,.42,.59,.55,.14,0xe9debe).rotation.z=.785
   part(0,2.661,.519,.39,.37,.079,red).rotation.z=.785
   batch(a)
   if(!moving)solid(x,2,z-5,3.8,4.3,11.68)
   return a
  }
  for(let x of [-10.7,9.2])track(x,-30,206)
  ao(-10.7,15.7,4.4,11)
  engine(-10.7,21,false);art.train=engine(9.2,-134,true)
  for(let i=0;i<4;i++){
   let z=4.4-i*10.54
   container(-10.7,z,[0x793636,0x3a6275,0xc25c27,0x425660][i],9.8)
   box(-10.7,3.11,z,3.27,.33,9.98,ice)
  }
  for(let x of [6.73,11.68]){
   solid(x,.68,-87,.18,1.41,80,mid)
   box(x,1.4,-87,.22,.112,80,yellow)
  }
  solid(9.2,.49,-47.12,5,1,.23,ink)
  box(9.2,.78,-46.93,5,.276,.08,yellow,'stripe')
  for(let z of [29,7,-15,-37,-59,-81]){
   for(let s of duo){
    let x=15.77*s
    box(x,4,z,.43,8.2,.44,mid)
    line([x,5.1,z],[x-2.8*s,7.64,z],.15,mid)
    box(x,1.7,z,.48,.88,.51,yellow,'stripe')
    line([x,8.8,z],[x,8.8,z-22],.061,black)
    line([x,7.49,z],[x,7.49,z-22],.03,black)
    box(s*10.2,7.18,z,.21,.92,.25,ink)
    line([s*10.2,6.79,z],[s*10.2,6.79,z-22],.038,ink)
   }
   for(let y of [7.52,8.61])box(0,y,z,32,.175,.36,mid)
   for(let i=0;i<21;i++)box(-15+1.5*i,8.046,z,.158,1.91,.15,steel).rotation.z=(i%2?1:-1)*.974
  }
  for(const s of duo)for(let i=0;i<24;i++)tree(s*(19+random()*20),44-6*i,5+random()*11)
  for(let [x,z] of [[-7.5,21],[11.99,19],[-6.6,-20],[12,-55],[-4.8,-71]])signal(x,z,4.76)
  for(let [x,z] of [[5,26],[-5,-2],[8,-29],[-3,-31],[2,-52],[-9,-56]])crate(x,z,2.87,1.59,2.08)
  cove(12,8,red,'RAIL  /  04');cove(-11,-43,red,'POST')
  box(.8,5.1,-64,11.7,.42,21,0x81232b);box(.8,5.43,-64,12,.3,21,ice)
  for(let z of [-54,-64,-74]){
   box(-4.3,2.5,z,.28,5,.28,mid)
   box(0,4.83,z,12,.22,.22,black)
   lamp(1,4.64,z,0xffc482,4)
  }
  label(.6,4,-53.38,6.68,1.31,'VALLEY    /    03','#761d18')
  box(5.95,.02,-64,.31,.04,22,yellow,'stripe')
 }else if(observ){
  function dish(x,z,angle,scale=1){
   const stand=G(world,x,0,z);stand.scale.setScalar(scale)
   Y(stand,0,1.43,0,2.89,2.86,mid,'y',18,3.62)
   Y(stand,0,2.62,0,3.04,.37,red,'y',18)
   Y(stand,0,3.11,0,2.7,.7,ice,'y',18)
   Y(stand,0,4.69,0,1.23,2.87,steel,'y',12,1.98)
   Y(stand,0,5.73,0,1.53,.4,lit(0x69ebff),'y',20)
   for(let s of duo){
    B(stand,s*1.23,6.71,0,.56,2.5,1.12,steel)
    Y(stand,1.3*s,7.7,0,.732,.65,red,'x',12)
   }
   batch(stand)
   const pivot=G(stand,0,7.73,0),cup=G(pivot)
   pivot.rotation.y=angle;cup.rotation.x=.78
   const points=[]
   for(let i=0;i<=10;i++)points.push(new T.Vector2(i*.674,i*i*.0207))
   mesh(cup,new T.LatheGeometry(points,44),new T.MeshPhongMaterial({color:0xd4dceb,side:T.DoubleSide,specular:0x738899,shininess:12}),0,0,0)
   for(let i=0;i<24;i++){
    let a=i*pi/12
    let apex=V(6.74*Math.cos(a),2.07,6.74*Math.sin(a))
    rod(cup,V(0,-.57,0),apex,.067,steel,6)
    if(i%6===0)rod(cup,apex,V(0,6.84,0),.082,mid,6)
    if(!(i%3))for(let j=0;j<4;j++){
     const spot=t=>V(t*6.74*Math.cos(a),t*t*2.07+.037,t*6.74*Math.sin(a))
     rod(cup,spot(j/4),spot((j+1)/4),.022,0x748699,5)
    }
   }
   ring(cup,0,2.07,0,6.74,.121,ice,true,44)
   ring(cup,0,1.938,0,6.67,.074,lit(0x82d6ff),true,44)
   Y(cup,0,6.9,0,.58,1.352,red)
   Y(cup,0,7.62,0,.257,.24,lit(0xff4d20))
   glow(cup,0,7.86,0,3.74,0xff3838)
   batch(cup);art.dishes.push({pivot,cup,angle})
   if(scale===1){ao(x,z,7.66,7.66);solid(x,2,z,6.8,4,6.8)}
  }
  dish(13.77,7,-.61);dish(-14.4,-18,.72);dish(28,-52,-.98,1.55);dish(-31,-88,.33,1.22)
  for(let s of duo)for(let i=0;i<13;i++){
   const h=2+random()*7
   E(p,s*(23+random()*6),-1,35-i*9,6,h,6,0xb3bad8,6)
  }
  for(let [x,z] of [[-8,19],[8,26],[-8,-1],[4,-12],[-8,-31],[5,-54],[-6,-50],[12,-62]])crate(x,z,2.3,1.68,2.68)
  cove(-13,29,red,'POLARIS');cove(13,-25,red,'LAB  /  04');cove(-11,-59,red,'UPLINK')
  for(let s of duo){
   line([7+1.34*s,6.43,-70],[7+1.34*s,39,-174],.08,black)
   box(7+3.37*s,3.3,-77,.42,6.6,.52,red)
   for(let z of [-36,-44]){
    const x=s*4.44
    box(x,1.67,z,.25,3.34,.25,mid)
    box(x,2.64,z,.29,1.02,.29,lit(teal))
    glow(p,x,2.73,z,4.33,teal)
   }
  }
  box(7,6.62,-77,7.33,.5,1,mid)
  box(7,1.71,-74.72,5,3,3,0xe75416)
  box(7,2.18,-74.72,5.09,1.27,3.12,0x132439)
  for(let i=-2;i<=2;i++)box(7+i*1.16,2.18,-73.14,.114,1.35,.164,red)
  box(7,3.23,-74.72,5.23,.27,3.18,ice)
  box(7,4.59,-74.72,.51,3.11,.76,mid)
  label(7,.875,-73.18,2.8,.65,'SKY   /   04','#762412')
  solid(7,1.5,-74.72,5,3,3.1)
  for(let i=0;i<5;i++){
   let x=-15+i*4
   line([x,0,-80],[x,18+i*2,-80],.13,mid)
   beacon(x,18+i*2,-80)
   for(let s of duo)line([x,17+i*2,-80],[x+4*s,0,-84],.047,mid)
  }
 }
 else if(city){
  // Wet storefronts, neon lettering and ripples in pools of light.
  const pink=0xff5968,cyan=0x46dcff
  // Irregular strips break the reflected light into small wave crests.
  const sheen=paint(256,512,c=>{
   for(let i=0;i<512;i++){
    let v=i/512,dy=Math.pow(Math.sin(v*pi),.8)
    for(let n=0;n<4;n++){
     let x=128+(random()-.5)*(55+150*v)+Math.cos(i*.05)*15
     c.globalAlpha=(.17+random()*.61)*dy/(1+n*.58)
     c.fillStyle='#fff'
     c.fillRect(x, i, 2+random()*(73-40*v),1+random()*1.85)
    }
   }
   c.globalAlpha=1
  })
  const gleam=col=>new T.MeshBasicMaterial({map:sheen,color:col,transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending})
  const rose=gleam(0xff3267),ocean=gleam(0x27c2f0)
  const signs=['HARBOUR','HOTEL','NORTH','CAFE','DINER','BAY  05','MARKET','SILVER','TRANSIT','PIER']
  for(let s of duo){
   box(s*12,-.01,-19,2.48,.133,126,ink,'tile')
   box(s*10.83,.055,-19,.14,.118,126,0x84949f)
   for(let i=0;i<9;i++){
    const z=30-12*i,ht=13+random()*16
    const neon=(s<0)===(i%2===1)?pink:cyan
    const wall=[0x724852,0x284252,0x414556,0x362f46][(i+2+s)%4]
    box(s*17,ht/2,z,8,ht,11.86,wall,'stone')
    box(s*15,3.71,z,6,.39,11.9,ink)
    box(s*12.04,3.46,z,.139,.116,11.7,lit(neon))
    for(let j=0;j<3;j++){
     let dz=z-3.77+j*3.77
     box(s*12.88,1.77,dz,.21,3.33,3.56,lit(j===1?0x0d2131:neon===pink?0xb06952:0x4192b3))
     box(s*12.74,1.77,dz,.091,3.33,.083,ink)
     box(s*12.73,2.78,dz,.09,.13,3.62,ink)
     for(let h=6.18;h<ht-1;h+=3.12){
      box(s*12.88,h,dz,.289,2.06,2.84,ink)
      box(s*12.706,h,dz,.094,1.73,2.58,lit(random()>.62?(random()>.5?0xd89b61:0x6592ac):0x122733))
      box(s*12.612,h,dz,.092,1.79,.136,black)
     }
    }
    box(s*10.97,5.09,z,4.21,1.71,.38,lit(neon))
    const word=(i===1&&s<0)||(i===4&&s>0)?signs[i]:['COFFEE','GALLERY','THEATRE','MARINA','PIAZZA','CINEMA','SEASIDE','BAKERY','GARAGE'][(9+i+(s>0?3:0))%9]
    label(s*10.97,5.09,z+.203,4.1,1.53,word,neon===pink?'#7b0e2e':'#033d58','#fffff8')
    glow(p,s*10.97,4.7,z+.246,7.53,neon,.6)
    box(s*10.64,3.16,z+4.1,.125,6.32,.125,ink)
    box(s*9.74,6.31,z+4.1,2.01,.131,.276,ink)
    lamp(s*8.93,6.23,z+4.1,neon,4.71)
    plane(p,s*6.11,.051,z+6.12,6.1,18.43,neon===pink?rose:ocean,-pi/2).rotation.z=-s*.27
    for(let j=0;j<36;j++){
     let dz=random()*11-4,dx=10-random()*(1.2+Math.max(0,dz)*.76)
     box(s*dx,.017+random()*.018,z+dz,.07+random()*1.38,.006,.036+random()*.208,lit(random()>.94?neon:neon===pink?0x843542:0x255475))
    }
   }
   for(let z=40;z>-77;z-=5)box(s*.166,.034,z,.106,.011,2.4,0xefbd68)
   for(let z of [24,-12,-48]){
    line([-13,8,z],[0,6.96,z],.058,ink);line([0,6.96,z],[13,8,z],.058,ink)
    box(s*4.6,6.46,z,.55,1.69,.44,black)
    for(let i=0;i<3;i++)Y(p,s*4.6,6.96-i*.49,z+.245,.167,.112,lit(i?0x302323:0xff2b14),'z')
    glow(p,s*4.6,6.97,z+.291,2.75,0xff3114)
    for(let i=0;i<7;i++)box(s*(.88+i*1.5),.023,z-.81,.69,.023,2.83,0x77848a)
   }
  }
  function car(x,z,col){
   ao(x,z,2.85,5.49)
   solid(x,.82,z,2.39,1.64,4.8)
   B(p,x,.78,z,2.34,.98,4.69,col,'iron',.236)
   B(p,x,1.38,z-.21,2,.88,2.79,0x152331,'iron',.255)
   B(p,x,1.857,z-.28,1.98,.14,2.52,col,'iron',.07)
   box(x,.771,z+2.335,1.31,.46,.063,black)
   box(x,.48,z+2.38,2.24,.128,.12,mid)
   box(x,.606,z+2.45,.68,.144,.074,ice)
   for(let i=0;i<4;i++)box(x,.74+i*.067,z+2.38,1.17,.025,.065,steel)
   box(x,1.65,z+1.197,1.74,.069,.03,0x7492a1)
   for(let j=0;j<2;j++)box(x,1.38+j*.08,z+1.193,1.71,.044,.023,0x283f4d)
   for(let s of duo){
    box(x+s*1.012,1.48,z-.3,.073,.76,.22,ink)
    box(x+s*1.171,1.192,z-.2,.02,.069,3.27,steel)
    box(x+s*1.173,.813,z-.27,.021,.61,.04,mid)
    box(x+s*1.19,1.369,z+.881,.316,.173,.235,col)
    box(x+s*1.173,.521,z-.12,.024,.124,2.45,ink)
    for(let j of [1,-1]){
     box(x+s*1.175,1.004,z+j*.622,.038,.055,.318,ink)
     box(x+s*.918,1.496,z-.178+j*1.28,.124,.81,.127,col).rotation.x=-j*.217
    }
    for(let d of duo){
     Y(p,x+1.078*s,.498,z+d*1.51,.479,.31,black,'x',12)
     Y(p,x+1.257*s,.498,z+d*1.51,.281,.036,mid,'x',12)
     Y(p,x+1.291*s,.498,z+d*1.51,.116,.054,black,'x',9)
     for(let i=0;i<3;i++)box(x+1.281*s,.498,z+d*1.51,.05,.49,.045,0x92a5b1).rotation.x=i*pi/3
    }
    lamp(x+.813*s,1.014,z+2.281,0xffdc98,3.47)
    box(x+.81*s,.953,z-2.337,.5,.26,.13,lit(pink))
   }
  }
  car(-7.9,30,0x8c4835);car(6.84,13,0x899299);car(-6.47,-5,0x295576)
  car(5.99,-30,0x84283c);car(-8.42,-36,0x516783);car(7.83,-55,0xbe6321)
  for(let s of duo){
   box(s*8,1.5,-70,10,3,11,0x153c4f,'iron')
   box(s*8,2.76,-70,10.2,.28,11.26,lit(cyan))
   solid(s*8,1.55,-70,10,3.1,11)
   box(s*3,.62,-76,.35,1.28,8,ink)
   beacon(s*3,1.92,-73,4)
   for(let j=0;j<28;j++){
    let x=s*(random()*34),z=-77-random()*49
    box(x,.05,z,3+random()*6,.025,.17,lit(j%4?0x354e6b:0x6586ad))
   }
  }
  box(0,.003,-75.51,5.92,.12,7.11,0x5e5250,'iron')
  box(0,-.072,-115,220,.085,74,0x143851,'iron')
  let q=art.boat=G(world,0,-.28,-120)
  B(q,0,.45,0,5.79,.88,2.69,ink,'iron',.43)
  for(let s of duo){
   Y(q,0,.86,s*1.24,.41,5.3,0xff6822,'x')
   Y(q,2.65*s,.86,0,.41,2.45,0xff6822,'z')
   for(let d of duo){
    E(q,2.64*s,.862,d*1.231,.403,.403,.403,0xff732a)
    Y(q,1.71*s,.86,d*1.24,.42,.201,black,'x')
    B(q,.742*s,1.65,.664*d,.1,1.71,.107,ice)
   }
   glow(q,s*.74,2.76,.486,3.69,s<0?pink:cyan)
   B(q,s*.74,2.7,.43,.386,.26,.242,lit(s<0?pink:cyan))
  }
  B(q,0,2.471,0,2.2,.157,2.03,0xf28231)
  B(q,0,1.541,0,1.52,.98,1.318,mid)
  batch(q)
 }else if(air){
  for(let s of duo){
   box(s*19,.021,-28,.21,.024,148,ice)
   box(s*1.65,.036,-29,.174,.035,143,yellow)
   for(let z=41;z>-103;z-=6){
    box(s*18.1,.17,z,.55,.34,.4,black)
    box(s*18.1,.4,z,.46,.16,.336,ice)
    const l=G(world,s*18.1,.484,z)
    B(l,0,0,0,.45,.155,.321,lit(0x94ebff));glow(l,0,0,0,3,0x39d9ff)
    art.lamps[s===-1?0:1].push(l)
   }
   for(let i=0;i<5;i++)box(s*(4+i*2.28),.038,17,1.07,.03,10.57,ice)
   for(let z of [32,-25,-66]){
    box(s*36,5.5,z,24,11,33,0x525863,'iron')
    for(let i=0;i<3;i++)box(s*23.94,4.68,z+10*i-10,.27,9.11,9.72,0x354051,'tile')
    box(s*36,11.05,z,25,.52,34,ice)
    box(s*24,9.53,z,.55,.78,33,red)
    for(let i=-2;i<3;i++)lamp(s*23.48,9,z+6*i,0xffb359,4)
    beacon(s*24,11.6,z+16)
   }
   for(let j=0;j<4;j++){
    let x=20.06*s,z=24-j*33
    Y(p,x,6.2,z,.18,12.4,steel)
    box(x,12.43,z,2.8,1.63,.4,mid)
    for(let i=-1;i<2;i++)for(let dy of [-.362,.362])box(x+i*.834,12.43+dy,z+.246,.68,.591,.127,lit(0xfff1ca))
    glow(p,x,12.66,z+.5,6.8,0xffd08c,.77)
   }
  }
  for(let sign of duo)for(let i=0;i<8;i++){
   let x=sign*(3.05+i*.216),z=14+random()*22
   box(x,.014,z-36,.142,.01,24+random()*41,0x394148,'iron')
  }
  for(let z=39;z>-110;z-=9)box(0,.054,z,.44,.033,4.12,ice)
  for(let z of [-8,-57]){
   for(let i=0;i<3;i++)for(let s of duo)box(s*(6.86+i*1.01),.05,z,.68,.071,6.74,ice)
  }
  for(let [x,z] of [[-8,27],[11,17],[6,-4],[-10,-3],[-12,-29],[13,-36],[-19,-61],[19,-70]])crate(x,z,3.11,1.64,2.26)
  container(16,-5,0x804035,8);container(-16,-11,0x3d565f,9)
  Y(p,-26,10,3,3.73,20,0xb6bace,'y',8,4.42)
  for(let i=0;i<6;i++){
   Y(p,-26,1+i*2.29,3,4.41-.076*i,.11,steel,'y',8)
   for(let j=0;j<6;j++){
    let r=j*pi/4
    box(-26+Math.cos(r)*(4.46-.072*i),2.2+i*2.29,3+Math.sin(r)*(4.46-.072*i),.4,1.18,.46,lit(i%3?0x3b4c58:0xffbe73))
   }
  }
  ring(p,-26,20.66,3,6.28,.12,lit(0xffbb74),true,8)
  ring(p,-26,23.15,3,6.62,.129,red,true,8)
  for(let j=0;j<4;j++)Y(p,-26,14.56+j*1.17,3,4.1,.42,red,'y',8)
  Y(p,-26,19.66,3,6.31,2.51,0xb8b7ac,'y',8,4)
  Y(p,-26,22,3,6.42,2.162,0x214361,'y',8,5.99)
  Y(p,-26,23.4,3,6.85,.73,ice,'y',8)
  for(let i=0;i<8;i++){
   let a=i*pi/4
   box(-26+6.14*Math.cos(a),22,3+6.14*Math.sin(a),.246,2.37,.246,mid)
  }
  Y(p,-26,26.3,3,.13,6,red);beacon(-26,29.5,3,7)
  function transport(x,z,scale,rot=0,mobile=false){
   const a=G(world,x,0,z);a.rotation.y=rot;a.scale.setScalar(scale)
   const silver=0xadb6bc,paint=0xd04a24
   Y(a,0,4.1,0,3,17,silver,'z',24)
   E(a,0,4.12,-8.5,3,3,5,silver,20)
   E(a,0,4.74,-9.3,2.94,1.66,3.94,0x172c3f,18)
   const tail=Y(a,0,6.25,12.09,.924,8.08,silver,'z',24,2.98)
   tail.rotation.x=1.286;tail.scale.z=.61
   B(a,0,9.61,15.43,.59,7.26,4.05,paint,'iron',.27).rotation.x=.365
   B(a,0,11.2,16.04,.63,.831,4.09,ice).rotation.x=.365
   B(a,0,11,16.74,12.2,.41,2.39,silver,'iron',.16)
   glow(a,0,13.4,16.63,5.9,0xff4918)
   B(a,0,3.25,8.61,4.44,3.21,.38,black)
   B(a,0,4.55,8.88,4.51,.17,.44,mid)
   for(let i=0;i<3;i++)B(a,-1.46+1.46*i,4.4,8.82,1,.12,.23,lit(0xffbd62))
   B(a,0,1,12.08,4.69,.27,7.73,ink,'iron').rotation.x=.246
   for(let i=0;i<9;i++)B(a,0,1.94-i*.198,9.15+i*.79,4.68,.108,.125,steel)
   for(let s of duo){
    B(a,2.34*s,1.15,12.16,.167,.346,7.73,lit(yellow)).rotation.x=.246
    B(a,s*2.34,3.11,8.72,.136,3.53,.18,lit(0xffd994))
    B(a,s*2.48,3.69,8.02,.456,1.72,1.99,paint,'iron')
    for(let i=0;i<9;i++)Y(a,s*2.901,4.75,-6.92+i*1.55,.258,.174,0x253947,'x',10)
    let wing=B(a,10.56*s,6.11,0,18.92,.632,5.55,silver,'iron',.218)
    wing.rotation.y=-.084*s;wing.rotation.z=-.044*s
    B(a,20*s,5.681,.76,.68,.62,4,paint)
    for(let dz of [-6,4]){
     B(a,s*2.31,1.89,dz,.33,2.5,.31,steel)
     for(let d of duo)Y(a,s*2.39,.68,dz+d*.689,.68,.81,black,'x')
    }
    for(let j of [7,14]){
     Y(a,s*j,4.92,-.509,1.248,5.4,mid,'z',16,1.01)
     Y(a,s*j,4.92,2.22,.88,.334,black,'z',16)
     Y(a,s*j,4.92,-3.23,1.1,.53,ink,'z',16)
     const fan=G(a,s*j,4.92,-3.73)
     Y(fan,0,0,0,.55,1,steel,'z',12,.2)
     for(let l=0;l<3;l++)B(fan,0,0,0,.304,5.48,.12,black).rotation.z=l*pi/3
     batch(fan)
     if(mobile)art.spinners.push(fan)
    }
    glow(a,s*20,5.7,1.04,5,s===1?0xff392e:0x36ffc7)
    glow(a,s*2.41,3.18,8.89,5.4,0xffb14c)
   }
   batch(a);return a
  }
  transport(32,-4,.65,-1.23)
  transport(-31,-105,.83,1.02)
  art.aircraft=transport(0,-168,1,0,true)
  solid(0,2.2,-90,6,4.4,10)
 }
 end()
 // Interactive props have their own cacheable geometry, ring and status light.
 goals.forEach(([x,z,,,action,type],index)=>{
  const mark=G(world,x,0,z),body=G(mark),halo=G(mark),badge=G(mark)
  const radius=type==='hold'?4:type==='combat'?4.6:1.44
  ring(halo,0,.099,0,radius,.042,lit(type==='hold'?teal:yellow),true,48)
  for(let i=0;i<8;i++){
   let a=i*pi/4
   B(halo,Math.cos(a)*(radius+.22),.094,Math.sin(a)*(radius+.22),.256,.054,.093,lit(0xffdd99)).rotation.y=-a
  }
  if(type==='case'){
   B(body,0,.372,0,1.44,.75,.875,0x2086c1,'iron',.069)
   for(let s of duo){
    B(body,0,.405,s*.45,.361,.09,.021,ice);B(body,0,.405,s*.45,.09,.361,.02,ice)
    B(body,.49*s,.374,0,.091,.792,.922,black)
    B(body,0,.397+.311*s,0,1.46,.119,.904,0x163c54)
   }
   B(body,0,.806,0,.39,.081,.13,ink)
   B(body,0,.725,.48,.615,.072,.049,lit(teal))
   glow(body,0,.86,0,2.36,teal)
  }else if(['console','lights','sync'].includes(type)){
   B(body,0,.6,0,.41,1.2,.43,mid,'iron',.08)
   B(body,0,.138,0,.693,.284,.67,ink,'iron',.047)
   B(body,0,1.386,0,1.024,.746,.52,black,'iron',.074)
   B(body,0,1.39,.28,.94,.58,.044,0x163c52)
   for(let i=0;i<16;i++){
    const h=.05+.356*Math.abs(Math.sin(i*3.77))
    B(body,-.395+i*.052,1.39,.314,.028,h,.025,lit(teal))
   }
   B(body,0,1.028,.31,.904,.112,.254,steel)
   B(badge,0,1.811,0,.76,.068,.27,lit(0x52ffb7));glow(badge,0,1.81,0,1.79,0x64ffd1)
   glow(halo,0,1.773,0,2.71,0xff891c)
  }
  batch(halo);batch(body);batch(badge)
  art.items.push({halo,body,badge,type})
 })
 art.animate=(stage,t,arrival,dt)=>{
  const done=stage===3?clamp(1-arrival/(goals[3][6]||1),0,1):0
  const glide=1-(1-done)**2
  for(let [i,o] of art.items.entries()){
   o.halo.visible=i===stage;o.badge.visible=stage>i
   o.body.visible=o.type!=='case'||i>=stage
   o.halo.rotation.y=t*.38
   if(o.type==='case')o.body.position.y=.09+.075*Math.sin(t*2+i)
  }
  if(rail)art.train.position.z=-134+73*glide
  if(observ)for(let [i,{pivot,cup,angle}] of art.dishes.entries()){
   let align=i<2&&stage>i
   pivot.rotation.y+=((align?angle*.17:angle)-pivot.rotation.y)*(1-Math.exp(-2*dt))
   cup.rotation.x+=((align?.398:.78)-cup.rotation.x)*(1-Math.exp(-2*dt))
  }
  if(city){
   art.boat.position.set(.18*Math.sin(.42*t),-.158+Math.sin(1.4*t)*.113,-120+39*glide)
   art.boat.rotation.z=.039*Math.sin(1.71*t)
  }
  if(air){
   for(let [side,row] of art.lamps.entries())for(let l of row)l.visible=stage>side
   let a=art.aircraft;a.visible=stage===3
   a.position.set(0,Math.max(0,1-done*1.65)**2*23.5,-176+83*glide);a.rotation.x=-(1-glide)*.126
   for(let blade of art.spinners)blade.rotation.z+=dt*(done<1?21:3.6)
  }
 }
 art.animate(0,0,0,0)
 return art
}
