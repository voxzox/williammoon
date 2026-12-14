// The field maps use fictional vehicles and a shared arcade physics model.
export const garage=[
 {label:'설원 4×4',name:'LYNX',title:'오프로드 카',paint:0xf46e24,accent:0xffcf62,speed:43,turn:1.68,armor:115,weapon:'스파크',power:17,rate:.112,cam:9,seat:2.03},
 {label:'전투기',name:'STRATUS',title:'전투기',paint:0xa6becc,accent:0x43ebff,speed:96,turn:1.08,armor:138,air:true,weapon:'듀얼 펄스',power:23,rate:.106,cam:20,seat:3.15},
 {label:'장갑차',name:'BASTION',title:'8륜 장갑차',paint:0x396998,accent:0x79e4fd,speed:34,turn:1.39,armor:195,weapon:'플라스마',power:49,rate:.29,cam:12,seat:2.96},
 {label:'고속정',name:'MARLIN',title:'고속 구조정',paint:0xe7602d,accent:0xffcd67,speed:55,turn:1.5,armor:132,weapon:'웨이브',power:28,rate:.16,cam:12,seat:2.65},
 {label:'헬기',name:'ALPINE',title:'구조 헬기',paint:0xe66524,accent:0xffdb6c,speed:48,turn:1.55,armor:158,air:true,weapon:'아크 펄스',power:30,rate:.16,cam:15,seat:3.41},
 {label:'호버크래프트',name:'DRIFT',title:'호버크래프트',paint:0xe0e8e9,accent:0x31ffff,speed:67,turn:1.7,armor:121,weapon:'프리즘',power:16,rate:.081,cam:10,seat:2.14},
 {label:'궤도차',name:'MAMMOTH',title:'중궤도 설상차',paint:0xf8ad2f,accent:0xffc763,speed:29,turn:1.17,armor:235,weapon:'노바',power:71,rate:.381,cam:13,seat:3.25}
]
const gate=(x,z,task,y=0)=>({type:'gate',x,z,task,y})
const fight=(x,z,n,task,y=0)=>({type:'fight',x,z,n,task,y})
const hold=(x,z,n,task,y=0)=>({type:'hold',x,z,n,task,y})
const collect=(x,z,n,task,y=0)=>({type:'collect',x,z,n,task,y})
const boss=(x,z,task,y=34)=>({type:'boss',x,z,n:1,task,y})
const escort=(x,z,n,task)=>({type:'escort',x,z,n,task,y:0})
const first=gate(0,376,'출발선 통과')
const freeze=['dawn','night','sky','dawn','sky','night','night','dawn','dawn']
export const operations=[
 ['설원 질주','ICE RUN','시더밸리 고개',0,'눈길을 질주해 부품을 모으고 산악 기지로 귀환하라.',[
 first,gate(-95,202,'주황색 산길 통과'),collect(-128,62,3,'흩어진 배터리 3개 회수'),fight(-30,-134,6,'빙하 정찰 드론 정리'),gate(169,-280,'풍력 단지 경유'),gate(0,-514,'산악 기지에 도착')]],
 ['극광 편대','POLAR WING','레이븐 비행장',1,'전투기로 이륙해 편대를 따라 고리 사이를 비행하라.',[
 gate(0,320,'이륙 후 첫 고리 통과',47),gate(118,41,'빙봉 사이로 비행',81),fight(65,-192,8,'오로라 드론 편대 격퇴',80),gate(-267,-461,'서쪽 능선으로 선회',108),boss(-300,-57,'하늘 요새 격파',100),gate(0,345,'활주로 상공으로 귀환',45)]],
 ['철교 호송','BLUE PASS','헤이든 대교',2,'장갑차로 수송대를 호위해 빙해 너머까지 이끌어라.',[
 gate(0,364,'수송대와 합류'),escort(0,65,5,'수송대 호위 · 북쪽 교량'),hold(0,-65,10,'다리 위에서 송신 유지'),escort(0,-317,7,'2차 호송 · 부두 진입'),fight(57,-428,6,'항구 드론 무리 격퇴'),gate(0,-570,'호송대 인계 지점 도착')]],
 ['빙해 구조','WAKE','아이리스 만',3,'빙산 사이를 가로질러 구명 캡슐을 수거하라.',[
 gate(0,352,'항구 방파제 통과'),collect(89,176,4,'첫 번째 구역 · 캡슐 구조'),fight(-59,-94,7,'해상 드론 추격전'),collect(-194,-272,4,'두 번째 구역 · 캡슐 구조'),gate(-14,-508,'쇄빙선 옆 고리로 귀환')]],
 ['백야 구조대','SKY LIFT','헤일로 산맥',4,'헬기를 띄워 산악 조난 지점 세 곳에서 구조를 완료하라.',[
 gate(0,336,'이륙 후 계곡으로 진입',33),hold(-112,110,6,'제1 지점에서 공중 구조',43),fight(106,20,5,'계곡에 나타난 드론 격퇴',54),hold(228,-154,7,'제2 지점에서 공중 구조',60),hold(-10,-366,6,'제3 지점에서 공중 구조',37),gate(-180,-511,'산악 병원 상공에 도착',32)]],
 ['네온 랠리','NIGHT RUSH','폴라리스 신도시',5,'야간 도심의 관문을 통과하고 에너지 코어를 모아라.',[
 first,gate(158,201,'동쪽 네온 거리 질주'),gate(173,4,'도심 터널 통과'),collect(36,-127,5,'프리즘 코어 수집'),gate(-158,-246,'서쪽 교차로 통과'),fight(-144,-357,7,'추격 드론 무리 격퇴'),gate(29,-574,'도심 결승선 통과')]],
 ['빙벽 수비','HEAVY METAL','아이언폴 협곡',6,'설상차로 협곡을 돌파해 발전소의 전력을 회복하라.',[
 gate(0,367,'협곡 입구 진입'),fight(-91,191,7,'첫 번째 드론 무리 격퇴'),collect(67,4,3,'발전용 셀 회수'),hold(89,-132,10,'발전기 충전 구역 지키기'),boss(-29,-348,'거대 채굴 로봇 정지',14),gate(-95,-537,'발전소로 복귀')]],
 ['최후의 하늘','ECLIPSE','크라운 군도',1,'전투기 편대와 함께 거대한 공중 모함을 저지하라.',[
 gate(0,283,'구름 위로 이륙',52),fight(-124,107,9,'선발 편대와 합류',82),gate(116,-231,'섬 위로 고도 올리기',98),fight(257,-287,8,'두 번째 드론 편대 정리',90),boss(-32,-417,'공중 모함 이클립스 격파',110),gate(-284,225,'탈출 지점까지 비행',54)]],
 ['자유 주행','FREE ROAM','프런티어 훈련장',0,'탈것을 골라 출발하고, 기지에서 자유롭게 갈아타세요.',[gate(0,375,'자유 주행')]]
].map(([title,code,place,ride,brief,steps],i)=>({
 title,code,place,ride,brief,steps,free:i===8,image:'ride'+(i===8?0:i),sky:freeze[i],
 clock:['08:10','21:18','12:40','16:25','11:30','23:50','19:44','07:10','09:30'][i],
 temp:['−17','−25','−11','−6','−18','−9','−24','−20','−13'][i]+'°C',
 win:'작전 완료',outro:['산악 기지에 부품을 전달했습니다.','편대가 안전하게 비행장으로 돌아왔습니다.','수송대가 대교를 건넜습니다.','구명 캡슐 여덟 개를 모두 회수했습니다.','세 지점의 조난자를 병원으로 이송했습니다.','네온 랠리 완주에 성공했습니다.','협곡 발전소가 다시 가동됐습니다.','모함의 동력이 꺼지고 군도의 하늘이 고요해졌습니다.'][i]
}))

