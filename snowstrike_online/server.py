import asyncio,json,math,random,time,uuid
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed
rooms={}
def packet(p):
 return {k:v for k,v in p.items() if k not in ('ws','heal','downAt','lastHit')}|{'down': min(5.01,time.monotonic()-p['downAt']) if p['downAt'] else 0}
async def send(w,m):
 try: await w.send(json.dumps(m,ensure_ascii=False))
 except ConnectionClosed: pass
async def broadcast(r,m):
 await asyncio.gather(*(send(p['ws'],m) for p in list(r['players'].values())))
def spawn():
 a=random.random()*math.tau;return [math.cos(a)*15,1.65,math.sin(a)*15]
def dist(a,b):return math.hypot(a['p'][0]-b['p'][0],a['p'][2]-b['p'][2])
def validheal(r,p,q):
 return q and p is not q and p['role']=='medic' and p['active'] and p['hp']>0 and (r['mode']=='ffa' or p['team']==q['team']) and dist(p,q)<3.8 and abs(p['p'][1]-q['p'][1])<3 and q['hp']<100 and (q['hp']>0 or q['downAt'] and time.monotonic()-q['downAt']<=5.1)
async def handler(ws):
 r=None;p=None
 try:
  m=json.loads(await asyncio.wait_for(ws.recv(),10));assert m.get('type')=='join'
  room=str(m.get('room','SNOW')).strip().upper()[:24] or 'SNOW';mode=m.get('mode','ffa');mode=mode if mode in ('ffa','team','capture') else 'ffa'
  r=rooms.setdefault(room,{'mode':mode,'players':{},'points':[0,0,0],'owners':[-1,-1,-1],'tickets':[0,0],'tick':0})
  if len(r['players'])>=40: await send(ws,{'type':'error','message':'방이 가득 찼습니다'});return
  team=int(sum(q['team']==0 for q in r['players'].values())>sum(q['team']==1 for q in r['players'].values()))
  p={'ws':ws,'id':uuid.uuid4().hex[:12],'name':str(m.get('name','Ranger'))[:24] or 'Ranger','team':team,'p':spawn(),'yaw':0,'role':'assault','hp':100,'active':False,'downAt':0,'score':0,'heal':None,'lastHit':0}
  r['players'][p['id']]=p
  await send(ws,{'type':'welcome','id':p['id'],'name':p['name'],'room':room,'mode':r['mode'],'team':team,'p':p['p']})
  async for raw in ws:
   try:
    m=json.loads(raw);typ=m.get('type');now=time.monotonic();q=r['players'].get(str(m.get('target','')))
    if typ=='state':
     xyz=m.get('p'); yaw=float(m.get('yaw',0));
     if p['hp']>0 and isinstance(xyz,list) and len(xyz)==3 and all(isinstance(x,(float,int)) and math.isfinite(x) for x in xyz):p['p']=[max(-97,min(97,xyz[0])),max(-3,min(25,xyz[1])),max(-97,min(97,xyz[2]))];p['yaw']=yaw if math.isfinite(yaw) else 0
     p['active']=bool(m.get('active')) and p['hp']>0;p['role']=str(m.get('role','assault'))[:20]
     if p['heal'] and not validheal(r,p,r['players'].get(p['heal'][0])):p['heal']=None
    elif typ=='shot' and p['active']:
     a=m.get('p');v=m.get('v');rr=float(m.get('r',.12))
     if all(isinstance(x,list) and len(x)==3 and all(isinstance(y,(int,float)) and math.isfinite(y) and abs(y)<300 for y in x) for x in (a,v)):
      await broadcast(r,{'type':'shot','id':p['id'],'p':a,'v':v,'r':max(.08,min(.5,rr))})
    elif typ=='hit' and p['active'] and q and q is not p and q['active'] and q['hp']>0 and (r['mode']=='ffa' or p['team']!=q['team']) and dist(p,q)<100 and now-p['lastHit']>.012:
     damage=max(0,min(100,float(m.get('damage',0))));p['lastHit']=now;q['hp']=max(0,q['hp']-round(damage));
     if q['hp']==0:q['downAt']=now;q['active']=False;q['heal']=None;p['score']+=1
     await broadcast(r,{'type':'damage','target':q['id'],'attacker':p['id'],'hp':q['hp'],'name':p['name'],'targetName':q['name']})
    elif typ=='healStart':
     if validheal(r,p,q) and (not q['downAt'] or now-q['downAt']<=2.1):p['heal']=(q['id'],now)
    elif typ=='healFinish':
     if p['heal'] and q and p['heal'][0]==q['id'] and now-p['heal'][1]>=2.8 and validheal(r,p,q):
      q['hp']=100;q['downAt']=0;q['active']=True
      await broadcast(r,{'type':'healed','target':q['id'],'by':p['id'],'player':packet(q)})
     p['heal']=None
    elif typ=='respawn' and p['hp']==0:
     p['hp']=100;p['downAt']=0;p['p']=spawn();p['active']=True;await send(ws,{'type':'respawn','player':packet(p)})
   except (ValueError,TypeError,KeyError,OverflowError):continue
 except (ConnectionClosed,asyncio.TimeoutError,ValueError,AssertionError):pass
 finally:
  if r and p:r['players'].pop(p['id'],None)
  if r and not r['players']:rooms.pop(room,None)
async def snapshots():
 while True:
  await asyncio.sleep(.08)
  for r in list(rooms.values()):await broadcast(r,{'type':'snapshot','players':[packet(p) for p in r['players'].values()]})
async def main():
 async with serve(handler,'0.0.0.0',8765,max_size=16384):
  print('Snow Strike server :8765',flush=True);await snapshots()
if __name__=='__main__':asyncio.run(main())
