// Depth-buffered canvas renderer for browsers without hardware acceleration.
import * as T from './assets/three.module.min.js'
const cache=new WeakMap()
function texture(map){
 if(!map||!map.image?.width)return null
 if(cache.has(map))return cache.get(map)
 const w=map.image.width,h=map.image.height,el=document.createElement('canvas');el.width=w;el.height=h
 let c=el.getContext('2d');c.drawImage(map.image,0,0)
 let tex={w,h,rgba:c.getImageData(0,0,w,h).data,repeat:map.wrapS===T.RepeatWrapping};cache.set(map,tex);return tex
}
export class SoftwareRenderer{
 constructor({canvas,alpha=false}={}){
 this.domElement=canvas||document.createElement('canvas');this.context=this.domElement.getContext('2d');this.alpha=alpha
 this.layer=document.createElement('canvas');this.ctx=this.layer.getContext('2d')
 this.ratio=1;this.shadowMap={};this.software=true;this.matrix=new T.Matrix4();this.tmp=new T.Vector3();this.frustum=new T.Frustum()
 this.scratch=new Float32Array(20000);this.fog=new Float32Array(8192)
 for(let i=0;i<8192;i++)this.fog[i]=1-Math.exp(-((i*.000421875)**2))
 }
 setClearColor(){}
 getPixelRatio(){return this.ratio}
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){
 let s=Math.min(this.ratio,Math.sqrt((this.alpha?310000:this.pixelLimit||362000)/(w*h)));
 this.w=this.domElement.width=this.layer.width=Math.max(1,Math.floor(w*s));this.h=this.domElement.height=this.layer.height=Math.max(1,Math.floor(h*s));
 this.fixed=null;this.overlay=null
 this.z=new Float32Array(this.w*this.h);this.img=this.ctx.createImageData(this.w,this.h);this.bytes=this.img.data
 }
 clear(){this.context.clearRect(0,0,this.w,this.h);this.clearDepth()}
 clearDepth(){this.z.fill(0);this.bytes.fill(0)}
 render(scene,camera){
 if(this.alpha)this.clear()
 let w=this.w,h=this.h,ctx=this.context;
 scene.updateMatrixWorld();camera.updateMatrixWorld();let view=camera.matrixWorldInverse;
 // Reuse only pixel-identical views. Keep a separate depth buffer for the live actors.
 const model=scene.userData.model
 const viewKey=this.matrix.multiplyMatrices(camera.projectionMatrix,view)
 const overlay=model&&!model.muzzle.visible
 if(overlay&&this.overlay?.model===model&&this.overlay.matrix.equals(model.matrixWorld)&&this.overlay.vp.equals(viewKey)){
  ctx.drawImage(this.overlay.picture,0,0)
  return
 }
 this.frustum.setFromProjectionMatrix(viewKey);
 this.focus=camera.projectionMatrix.elements[5]*h*.5;this.near=camera.near;this.hasFog=!!scene.fog;
 const f=scene.fog
 this.grade=scene.userData.grade||null
 this.haze=this.grade&&f?f.color.clone().convertLinearToSRGB().multiplyScalar(255):null
 this.density=this.grade&&f?f.density/.0135:1
 const terrain=[],sprites=[],points=[],solid=[],trans=[]
 const reuse=this.hasFog&&this.fixed?.scene===scene&&this.fixed.vp.equals(viewKey)
 if(this.hasFog&&!reuse){
  this.fixed??={vp:new T.Matrix4(),color:new Uint8ClampedArray(this.bytes.length),depth:new Float32Array(this.z.length)}
  this.fixed.scene=scene;this.fixed.vp.copy(viewKey)
 }

 scene.traverseVisible(o=>{
 if(o.isSprite){sprites.push(o);return}
 if(o.isPoints){points.push(o);return}
 if(!o.isMesh)return
 if(o.renderOrder===-2){
 let im=o.material.map?.image;
 ctx.fillStyle='#445e76';ctx.fillRect(0,0,w,h);
 if(im?.width){
 let aw=Math.PI*(o.userData.wide?2.21:4)*this.focus,ah=aw/2;
 let x=w*.5-aw*((o.userData.center||.68)-camera.rotation.y/(2*Math.PI)),y=h*.5-ah*(.50-camera.rotation.x/Math.PI)
 while(x>0)x-=aw;while(x+aw<=0)x+=aw;
 for(;x<w;x+=aw)ctx.drawImage(im,x,y,aw,ah)
 }
 return}
 const fixed=this.hasFog&&o.parent.userData.terrain&&!o.material.transparent
 if(fixed&&reuse)return
 if(!this.frustum.intersectsObject(o))return
 if(fixed)terrain.push(o)
 else if(o.material.transparent)trans.push(o)
 else solid.push(o)
 })
 if(reuse){
  this.bytes.set(this.fixed.color);this.z.set(this.fixed.depth)
 }else if(this.hasFog){
  for(let o of terrain)this.draw(o,view)
  this.fixed.color.set(this.bytes);this.fixed.depth.set(this.z)
 }
 for(let o of solid)this.draw(o,view)
 for(let o of trans)this.draw(o,view)
 this.ctx.putImageData(this.img,0,0);ctx.drawImage(this.layer,0,0)
 if(overlay){
  if(!this.overlay){
   const picture=document.createElement('canvas')
   picture.width=w;picture.height=h
   this.overlay={picture,matrix:new T.Matrix4(),vp:new T.Matrix4()}
  }
  const state=this.overlay
  state.vp.multiplyMatrices(camera.projectionMatrix,view)
  state.matrix.copy(model.matrixWorld);state.model=model
  state.picture.getContext('2d').putImageData(this.img,0,0)
 }
 ctx.save();
 for(let o of sprites){
 let p=this.tmp.setFromMatrixPosition(o.matrixWorld).applyMatrix4(view),z=-p.z;if(z<.12)continue;
 let s=this.focus/z,x=w*.5+p.x*s,y=h*.5-p.y*s,a=o.scale.x*s,b=o.scale.y*s
 if(x+a<0||y+b<0||x-a>w||y-b>h||a<.8)continue;
 if(x>=0&&x<w&&y>=0&&y<h&&this.z[(y|0)*w+(x|0)]>1/(z-.29))continue
 let m=o.material,c=m.color.getStyle()
 ctx.globalCompositeOperation=m.blending===T.AdditiveBlending?'lighter':'source-over';ctx.globalAlpha=m.opacity
 let grad=ctx.createRadialGradient(x,y,0,x,y,a*.5);grad.addColorStop(0,c);grad.addColorStop(.15,c.replace('rgb','rgba').replace(')',',.37)'));grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(x-a*.5,y-b*.5,a,b)
 }
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff'
 for(let o of points){
 let q=o.geometry.attributes.position.array,m=this.matrix.multiplyMatrices(view,o.matrixWorld).elements;
 for(let i=0,end=Math.min(q.length,o.geometry.drawRange.count*3);i<end;i+=3){
 let X=q[i],Y=q[i+1],Z=q[i+2],d=-(m[2]*X+m[6]*Y+m[10]*Z+m[14]);if(d<.8)continue;
 let s=this.focus/d,x=w*.5+s*(m[0]*X+m[4]*Y+m[8]*Z+m[12]),y=h*.5-s*(m[1]*X+m[5]*Y+m[9]*Z+m[13])
 if(x<0||x>=w||y<0||y>=h||this.z[(y|0)*w+(x|0)]>1/d)continue;
 let size=Math.min(3,s*.038);ctx.globalAlpha=Math.min(.8,13/d);ctx.fillRect(x,y,size,size*.82)
 }}
 ctx.restore()
 }
 draw(o,view){
 let mat=o.material,a=o.geometry.attributes,idx=o.geometry.index?.array,N=a.position.count,v=a.position.array,n=a.normal.array,c=a.color?.array,uv=a.uv.array
 let t=texture(mat.map),w=this.w,h=this.h,focus=this.focus,nr=this.near,hw=w/2,hh=h/2
 if(this.scratch.length<N*9)this.scratch=new Float32Array(N*9)
 let u=this.scratch,m=this.matrix.multiplyMatrices(view,o.matrixWorld).elements,world=o.matrixWorld.elements,
 lx=-.48*world[0]+.76*world[1]-.46*world[2],ly=-.48*world[4]+.76*world[5]-.46*world[6],lz=-.48*world[8]+.76*world[9]-.46*world[10]
 let basic=mat.isMeshBasicMaterial,fog=this.hasFog&&mat.fog
 let fR=this.haze?.r??75,fG=this.haze?.g??103,fB=this.haze?.b??131
 let cR=basic?255:225*(this.grade?.[0]||1),cG=basic?255:244*(this.grade?.[1]||1),cB=basic?255:266*(this.grade?.[2]||1),fd=this.density*32
 for(let i=0,j=0,k=0;i<N;i++,j+=3,k+=9){
 let x=v[j],y=v[j+1],z=v[j+2],d=-(m[2]*x+m[6]*y+m[10]*z+m[14]),px=m[0]*x+m[4]*y+m[8]*z+m[12],py=m[1]*x+m[5]*y+m[9]*z+m[13]
 u[k]=px;u[k+1]=py;u[k+2]=d;u[k+3]=uv[2*i];u[k+4]=1-uv[2*i+1];
 let shade=basic?1:.51+.61*Math.max(0,n[j]*lx+n[j+1]*ly+n[j+2]*lz)+.12*n[j+1];
 if(!this.hasFog&&!basic)shade+=.25;
 let f=fog?this.fog[Math.max(0,Math.min(8191,(d*fd)|0))]:0;
 u[k+5]=Math.sqrt((c?c[j]:mat.color.r)*shade)*(1-f)*cR+fR*f;
 u[k+6]=Math.sqrt((c?c[j+1]:mat.color.g)*shade)*(1-f)*cG+fG*f;
 u[k+7]=Math.sqrt((c?c[j+2]:mat.color.b)*shade)*(1-f)*cB+fB*f;
 u[k+8]=(d<nr?16:0)|(px*focus < -hw*d?1:0)|(px*focus > hw*d?2:0)|(py*focus < -hh*d?4:0)|(py*focus>hh*d?8:0)
 }
 let max=idx?idx.length:N
 for(let j=0;j<max;j+=3){
 let a1=(idx?idx[j]:j)*9,b=(idx?idx[j+1]:j+1)*9,c1=(idx?idx[j+2]:j+2)*9
 if(u[a1+8]&u[b+8]&u[c1+8])continue
 if((u[a1+8]|u[b+8]|u[c1+8])&16){
 let tmp=this.clip??=new Float32Array(36),cur=0,prev=c1;
 for(let now of [a1,b,c1]){
 let za=u[prev+2],zb=u[now+2];
 if((za>=nr)!==(zb>=nr)){let f=(nr-za)/(zb-za);for(let k=0;k<8;k++)tmp[cur+k]=u[prev+k]+(u[now+k]-u[prev+k])*f;cur+=9}
 if(zb>=nr){for(let k=0;k<8;k++)tmp[cur+k]=u[now+k];cur+=9}
 prev=now}
 if(cur>=27)this.tri(tmp,0,9,18,t,mat)
 if(cur>=36)this.tri(tmp,0,18,27,t,mat)
 }else this.tri(u,a1,b,c1,t,mat)
 }}
 tri(q,a,b,c,tex,m){
 let W=this.w,H=this.h,F=this.focus,A=1/q[a+2],B=1/q[b+2],C=1/q[c+2],
 ax=W*.5+q[a]*F*A,ay=H*.5-q[a+1]*F*A,bx=W*.5+q[b]*F*B,by=H*.5-q[b+1]*F*B,cx=W*.5+q[c]*F*C,cy=H*.5-q[c+1]*F*C
 let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex
 if(Math.abs(det)<.14||det>0&&m.side!==T.DoubleSide)return
 let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),r=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),lo=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),hi=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5))
 if(l>r||lo>hi)return
 let dbx=ey/det,dcx=-dy/det,dby=-ex/det,dcy=dx/det,bs=dbx*(l+.5-ax)+dby*(lo+.5-ay),cs=dcx*(l+.5-ax)+dcy*(lo+.5-ay)
 let zbuf=this.z,dst=this.bytes,src=tex?.rgba,tw=tex?.w,th=tex?.h,ta=q[a+3]*A,tb=q[b+3]*B,tc=q[c+3]*C,ua=q[a+4]*A,ub=q[b+4]*B,uc=q[c+4]*C
 // Clip each long scan line against the triangle's three half-planes.
 // This skips empty pixels between the projected corners of thin objects.
 const trim=r-l>12,ds=-dbx-dcx
 const ib=1/dbx,ic=1/dcx,is=1/ds
 for(let y=lo;y<=hi;y++,bs+=dby,cs+=dcy){
 let first=l,last=r
 if(trim){
  let q0=(-.000021-bs)*ib,q1=(-.000021-cs)*ic,q2=(bs+cs-1.000021)*is
  if(dbx>0)first=Math.max(first,l+Math.ceil(q0));else if(dbx<0)last=Math.min(last,l+Math.floor(q0))
  if(dcx>0)first=Math.max(first,l+Math.ceil(q1));else if(dcx<0)last=Math.min(last,l+Math.floor(q1))
  if(ds>0)first=Math.max(first,l+Math.ceil(q2));else if(ds<0)last=Math.min(last,l+Math.floor(q2))
  if(first>last)continue
 }
 let v=bs+(first-l)*dbx,u=cs+(first-l)*dcx;
 for(let x=first,j=y*W+first;x<=last;x++,j++,v+=dbx,u+=dcx){
 let s=1-v-u;if(s<-.00002||u<-.00002||v<-.00002)continue;
 let z=s*A+v*B+u*C;if(z<=zbuf[j])continue;
 let red=q[a+5]*s+q[b+5]*v+q[c+5]*u,green=q[a+6]*s+q[b+6]*v+q[c+6]*u,blue=q[a+7]*s+q[b+7]*v+q[c+7]*u,opacity=m.opacity
 if(src){
 let tx=(s*ta+v*tb+u*tc)/z,ty=(s*ua+v*ub+u*uc)/z;
 let o=(((ty-Math.floor(ty))*th|0)*tw+((tx-Math.floor(tx))*tw|0))*4
 red*=src[o]/255;green*=src[o+1]/255;blue*=src[o+2]/255;opacity*=src[o+3]/255
 }
 let di=j*4;if(m.depthWrite)zbuf[j]=z
 if(opacity<1&&dst[di+3]===0){dst[di]=red;dst[di+1]=green;dst[di+2]=blue;dst[di+3]=255*opacity;continue}
 if(opacity<1){let w=1-opacity;red=red*opacity+dst[di]*w;green=green*opacity+dst[di+1]*w;blue=blue*opacity+dst[di+2]*w}
 dst[di]=red;dst[di+1]=green;dst[di+2]=blue;dst[di+3]=255
 }}}
}
export function getRenderer(opts){
 let canvas=opts.canvas||document.createElement('canvas')
 if(canvas.getContext('webgl2',opts))return new T.WebGLRenderer({...opts,canvas})
 return new SoftwareRenderer({...opts,canvas})
}
