// Perspective depth buffer. All positions in model space, Y up, Z south.
// 2.4M samples per image, shadow atlas at 20 MB, triangle soup at 38 MB.
const frame:i32=65536, depth:i32=10000000, atlas:i32=20000000, mesh:i32=38000000;
let w:i32,h:i32,pass:i32,evening:f32,scale:f32,ox:f32,oz:f32;
let cx:f32,cy:f32,cz:f32,ca:f32,sa:f32,cb:f32,sb:f32,focus:f32,dist:f32;
let sunX:f32=-.75,sunZ:f32=.56;
@inline function sat(x:f32):f32{return Mathf.min(1,Mathf.max(x,0))}
@inline function pack(r:f32,g:f32,b:f32):i32 {
 return 0xff000000 | i32(Mathf.min(255,Mathf.max(0,r))) | (i32(Mathf.min(255,Mathf.max(0,g)))<<8) | (i32(Mathf.min(255,Mathf.max(0,b)))<<16);
}
@inline function blend(c:i32,d:i32,v:f32):i32{
 let t:f32=1.0-v;
 return pack(f32(c&255)*t+f32(d&255)*v,f32(c>>8&255)*t+f32(d>>8&255)*v,f32(c>>16&255)*t+f32(d>>16&255)*v)
}
@inline function noise(x:i32):f32{
 let a:u32=u32(x)*0xa511e9b3; a=(a^(a>>16))*0x63d83595;
 return f32(a>>16)*0.000015259;
}
@inline function shadow(x:f32,z:f32,y:f32):f32{
 let i=i32(x),j=i32(z);
 if(u32(i)>2046 || u32(j)>2046)return 1;
 let p=atlas+((j*2048+i)<<2),a=x-f32(i),b=z-f32(j);
 y+=.075;
 let l:f32=load<f32>(p)>y?0:1,r:f32=load<f32>(p+4)>y?0:1;
 let u:f32=load<f32>(p+8192)>y?0:1,v:f32=load<f32>(p+8196)>y?0:1;
 return .58+.42*((l+(r-l)*a)*(1.0-b)+(u+(v-u)*a)*b)
}
let fog:i32,farD:f32;
function crown(a:f32,b:f32,rr:f32,depthZ:f32,col:i32,haze:f32):void{
 if(rr<.45||rr>f32(h)*.64)return;
 let rt=rr*1.13,inv:f32=1.0/rr;
 let x0=max(0,i32(a-rt)),x1=min(w-1,i32(a+rt)),y0=max(0,i32(b-rt)),y1=min(h-1,i32(b+rt));
 let red=f32(col>>16&255),green=f32(col>>8&255),blue=f32(col&255);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
  let p=(j*w+i)*4;
  if(depthZ<load<f32>(depth+p))continue;
  let dx=(f32(i)-a)*inv,dy=(f32(j)-b)*inv;
  let nz=noise(p),cl=noise((j>>2)*901+(i>>2));
  let d:f32=1.0-dx*dx-dy*dy+.35*(nz+cl-1);
  if(d<0)continue;
  let f:f32=.54+.19*d-.22*dy-.14*dx+.37*nz+.18*cl;
  let lit=pack(red*f*(1.0+.15*evening),green*f*(1.0-.12*evening),blue*f*(1.0-.12*evening));
  store<f32>(depth+p,depthZ);store<i32>(frame+p,blend(lit,fog,haze));
 }
}
function tri(p:i32):void{
 let x=load<f32>(p),y=load<f32>(p+4),z=load<f32>(p+8);
 let X=load<f32>(p+12),Y=load<f32>(p+16),Z=load<f32>(p+20);
 let l=load<f32>(p+24),m=load<f32>(p+28),n=load<f32>(p+32);
 let u=(x-ox-y*sunX)*scale+1024,v=(z-oz-y*sunZ)*scale+1024;
 let U=(X-ox-Y*sunX)*scale+1024,V=(Z-oz-Y*sunZ)*scale+1024;
 let s=(l-ox-m*sunX)*scale+1024,t=(n-oz-m*sunZ)*scale+1024;
 let a:f32=u,b:f32=v,c:f32=U,d:f32=V,e:f32=s,f:f32=t;
 let A:f32=y,B:f32=Y,C:f32=m;
 let col=load<i32>(p+36),r:f32=0,g:f32=0,bl:f32=0,haze:f32=0;
 if(pass!=0){
  let flip:f32=pass==1?-1:1;
  let q=(x-cx)*sa+(z-cz)*ca,Q=(X-cx)*sa+(Z-cz)*ca,k=(l-cx)*sa+(n-cz)*ca;
  let j=flip*y-cy,J=flip*Y-cy,K=flip*m-cy;
  A=dist-q*cb-j*sb; B=dist-Q*cb-J*sb; C=dist-k*cb-K*sb;
  if(Mathf.min(A,Mathf.min(B,C))<.4 || Mathf.min(A,Mathf.min(B,C))>farD*2.9)return;
  let span=(A+B+C)*.333333;
  A=1.0/A;B=1.0/B;C=1.0/C;
  a=f32(w)*.5+((x-cx)*ca-(z-cz)*sa)*focus*A;
  b=f32(h)*.5+(q*sb-j*cb)*focus*A;
  c=f32(w)*.5+((X-cx)*ca-(Z-cz)*sa)*focus*B;
  d=f32(h)*.5+(Q*sb-J*cb)*focus*B;
  e=f32(w)*.5+((l-cx)*ca-(n-cz)*sa)*focus*C;
  f=f32(h)*.5+(k*sb-K*cb)*focus*C;
  if(Mathf.min(a,Mathf.min(c,e))>f32(w)||Mathf.max(a,Mathf.max(c,e))<0||Mathf.min(b,Mathf.min(d,f))>f32(h)||Mathf.max(b,Mathf.max(d,f))<0)return;
  let fade=Mathf.max(0,span-dist*.63)/farD;
  haze=Mathf.min(.69,sat(fade*.34+fade*fade*.14));
  if(col&0x4000000){crown(a,b,(X-x)*focus*A,A,col,haze);return}
  let dx=(Y-y)*(n-z)-(Z-z)*(m-y),dy=(Z-z)*(l-x)-(X-x)*(n-z),dz=(X-x)*(m-y)-(Y-y)*(l-x);
  let norm:f32=1.0/Mathf.sqrt(dx*dx+dy*dy+dz*dz+.0000000001);
  if(dy*flip*sb+cb*(dx*sa+dz*ca)<0)norm=-norm;
  let light=Mathf.max(0,(dx*sunX+dy+dz*sunZ)*norm*.71);
  let factor:f32=.69+.09*dy*norm+.47*light;
  if(col&0x1000000)factor=.98+light*.18;
  if(col&0x2000000)factor=1.12+evening*.19;
  r=f32(col>>16&255)*factor*(1.03+.12*evening);
  g=f32(col>>8&255)*factor*(1.0-.13*evening);
  bl=f32(col&255)*factor*(.95-.18*evening);
  if(col&0x2000000)r+=50*evening;
 }
 let den=(c-a)*(f-b)-(d-b)*(e-a);
 if(Mathf.abs(den)<.075)return;
 let xmin=max(0,i32(Mathf.min(a,Mathf.min(c,e)))),xmax=min(w-1,i32(Mathf.max(a,Mathf.max(c,e))));
 let ymin=max(0,i32(Mathf.min(b,Mathf.min(d,f)))),ymax=min(h-1,i32(Mathf.max(b,Mathf.max(d,f))));
 let ix=(f-b)/den,iy=(a-e)/den,jx=(b-d)/den,jy=(c-a)/den;
 for(let row=ymin;row<=ymax;row++){
  let i=(f32(xmin)-a)*ix+(f32(row)-b)*iy,j=(f32(xmin)-a)*jx+(f32(row)-b)*jy;
  let left:i32=xmin,right:i32=xmax;
  if(ix>0)left=max(left,xmin+i32(-i/ix));else if(ix<0)right=min(right,xmin+i32(-i/ix)+1);
  if(jx>0)left=max(left,xmin+i32(-j/jx));else if(jx<0)right=min(right,xmin+i32(-j/jx)+1);
  let kx=ix+jx;
  if(kx<0)left=max(left,xmin+i32((1.0-i-j)/kx));else if(kx>0)right=min(right,xmin+i32((1.0-i-j)/kx)+1);
  i+=ix*f32(left-xmin);j+=jx*f32(left-xmin);
  let addr=(row*w+left)*4;
  for(let colx=left;colx<=right;colx++,addr+=4,i+=ix,j+=jx){
   let k:f32=1.0-i-j;
   if(i<-.00001||j<-.00001||k<-.00001)continue;
   let za=A*k,zb=B*i,zc=C*j,zz=za+zb+zc;
   if(pass==0){
    if(zz>load<f32>(atlas+addr))store<f32>(atlas+addr,zz);
   }else if(zz>load<f32>(depth+addr)){
    store<f32>(depth+addr,zz);
    let sh:f32=1;
    if((col&0x2000000)==0)sh=shadow((u*za+U*zb+s*zc)/zz,(v*za+V*zb+t*zc)/zz,(y*za+Y*zb+m*zc)/zz);
    let grain=(noise(addr)-.5)*(g>r && g>bl?.18:.054);
    let lit=pack(r*(sh+grain),g*(sh+grain),bl*(sh+grain)+18*(1.0-sh));
    store<i32>(frame+addr,blend(lit,fog,haze));
   }
  }
 }
}
// Cull contiguous clusters before transforming their individual triangles.
const groups=71900000;
export function prepare(count:i32):void{
 for(let j=0;j<count;j+=96){
  let start=mesh+40*j,loX:f32=9999,loZ:f32=9999,hiX:f32=-9999,hiZ:f32=-9999;
  for(let k=j;k<min(count,j+96);k++){
   let p=mesh+40*k;
   for(let n=0;n<3;n++){
    let x=load<f32>(p+12*n),z=load<f32>(p+12*n+8);
    loX=Mathf.min(x,loX);hiX=Mathf.max(x,hiX);loZ=Mathf.min(z,loZ);hiZ=Mathf.max(z,hiZ)
   }
  }
  let p=groups+16*(j/96);
  store<f32>(p,(loX+hiX)*.5);store<f32>(p+4,(loZ+hiZ)*.5);
  store<f32>(p+8,(hiX-loX+hiZ-loZ)*.5+11);
 }
}
function scene(count:i32):void{
 let fast=w*h<180000;
 for(let j=0;j<count;j+=96){
  let p=groups+16*(j/96),x=load<f32>(p)-cx,z=load<f32>(p+4)-cz,R=load<f32>(p+8);
  let q=x*sa+z*ca,far=dist-(q-R)*cb+(cy+26)*sb;
  if(far<=.4||Mathf.abs(x*ca-z*sa)>R+far*f32(w)*.5/focus||Mathf.abs(q*sb+cy*cb)>R+26+far*f32(h)*.5/focus)continue;
  if(fast && dist<265 && dist-q*cb-R>dist+230)continue;
  for(let k=j;k<min(count,j+96);k++){
   let ptr=mesh+40*k;
   if(fast&&(load<i32>(ptr+36)&0x1000000)!=0)continue;
   tri(ptr);
  }
 }
}
export function bake(count:i32,x:f32,z:f32,breadth:f32):void{
 w=h=2048;pass=0;scale=2048.0/breadth;ox=x;oz=z;
 memory.fill(atlas,0,16777216);
 for(let i=0;i<count;i++)tri(mesh+40*i);
}
@inline function wave(x:f32):f32{
 x=x-Mathf.floor(x); return x*x*(3.0-2.0*x);
}
@inline function skyColor(y:f32):i32{
 let high=blend(0xffdcac73,0xff967460,evening);
 return blend(fog,high,sat(y*2.35));
}
export function draw(count:i32,width:i32,height:i32,x:f32,y:f32,z:f32,angle:f32,tilt:f32,D:f32,F:f32,dusk:f32,time:f32):void{
 w=width;h=height;cx=x;cy=y;cz=z;dist=D;ca=Mathf.cos(angle);sa=Mathf.sin(angle);cb=Mathf.cos(tilt);sb=Mathf.sin(tilt);focus=F;evening=dusk;
 fog=blend(0xffe5eee9,0xff90c1ff,dusk);
 farD=145+D*.61;
 memory.fill(frame,0,w*h*4);memory.fill(depth,0,w*h*4);
 pass=1;
 if(tilt<1.15 && dist<280)scene(count);
 // Save the reflected image before displacing it with waves.
 const reflection=38000000+40*600000;
 memory.copy(reflection,frame,w*h*4);
 for(let i=0;i<w;i++){
  let phase=Mathf.atan((f32(i)-f32(w)*.5)/F)-angle;
  let a:f32=.053+.021*Mathf.sin(phase*11)+.011*Mathf.sin(phase*29)+.005*Mathf.sin(phase*68)+.003*Mathf.sin(phase*141)+.0015*noise(i);
  let b:f32=.096+.022*Mathf.sin(phase*17)+.012*Mathf.sin(phase*31)+.007*Mathf.sin(phase*57)+.003*Mathf.sin(phase*134)+.002*noise(i);
  store<f32>(32000+i*4,a);store<f32>(49000+i*4,b);
 }
 let water=blend(0xff615418,0xff534933,dusk);
 let sun:f32=(.76*ca+.65*sa)*F+f32(w)*.5;
 for(let row=0;row<h;row++){
  let dy=(f32(h)*.5-f32(row))/focus,up=dy*cb-sb;
  let base=skyColor(Mathf.abs(up));
  let offset=row*w;
  let reach=(cy+dist*sb)/Mathf.max(.0001,-up);
  let fade=sat((reach-dist*.75)/farD*.47);
  let a=Mathf.sin(reach*2.3+time),b=Mathf.sin(reach*6.3-time*.87);
  for(let i=0;i<w;i++){
   let addr=(offset+i)*4;
   let dx:f32=(f32(i)-sun)/F;
   let glow=sat(1.0-Mathf.sqrt(dx*dx+(Mathf.abs(up)-.13)*(Mathf.abs(up)-.13))*2.8);
   let sky=blend(base,0xffd5f5ff,glow*glow*(.4+.6*dusk));
   let alt=Mathf.abs(up);
   if(alt<load<f32>(49000+i*4))sky=blend(fog,0xff9a8472,.44);
   if(alt<load<f32>(32000+i*4))sky=blend(fog,0xff79644a,.54);
   if(up>=0){store<i32>(frame+addr,sky);continue}
   let ripple=a*.45+b*.23+Mathf.sin(f32(i)*.064+reach*.82+time)*.32+(noise(addr)-.5)*.26;
   let j=min(h-1,max(0,row+i32(ripple*f32(h)*.014)));
   let ii=min(w-1,max(0,i+i32(b*1.7)));
   let ref=load<i32>(reflection+4*(j*w+ii));
   if(!ref)ref=sky;
   let out=blend(water,ref,.26+.49*sat(1.0+up*1.62)+.055*ripple);
   out=blend(out,blend(fog,0xff79644a,.5),fade);
   let spec=sat(ripple*.83-.48)*glow*glow;
   store<i32>(frame+addr,blend(out,0xffdcf7ff,spec+.024*(ripple+1)));
  }
 }
 memory.fill(depth,0,w*h*4);pass=2;
 scene(count);
}
