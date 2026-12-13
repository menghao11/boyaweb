'use strict';
const {sin,cos,PI,abs,max,min,hypot,round,floor,exp}=Math,T=PI*2;
let seed=118;function R(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
const pick=a=>a[floor(a.length*R())],rgb=(r,g,b)=>min(255,r|0)<<16|min(255,g|0)<<8|min(255,b|0),shade=(c,k)=>rgb((c>>16&255)*k,(c>>8&255)*k,(c&255)*k)|(c&0xff000000);
let data,colors,N=0;
function tri(a,b,c,k){
 if (N >= 600000) throw new Error('Scene exceeds the rasterizer mesh buffer');
 let i=N++*10; data[i]=a[0];data[i+1]=a[1];data[i+2]=a[2];data[i+3]=b[0];data[i+4]=b[1];data[i+5]=b[2];data[i+6]=c[0];data[i+7]=c[1];data[i+8]=c[2];colors[i+9]=k
}
function quad(a,b,c,d,k){tri(a,b,c,k);tri(c,d,a,k)}
function rect(x,y,z,w,d){return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]]}
function join(a,b,k){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],k)}}
function box(x,y,z,w,h,d,k){let a=rect(x,y,z,w,d),b=rect(x,y+h,z,w,d);join(a,b,k);quad(...b,k);quad(...a,k)}
function pole(x,y,z,r,h,k,n=8,r2=r){
 let a=[],b=[];for(let i=0;i<n;i++){let p=T*i/n;a.push([x+r*cos(p),y,z+r*sin(p)]);b.push([x+r2*cos(p),y+h,z+r2*sin(p)])}
 join(a,b,k);for(let i=1;i<n-1;i++)tri(b[0],b[i],b[i+1],k)
}
function bar(a,b,r,k){
 let dx=b[0]-a[0],dz=b[2]-a[2],d=hypot(dx,dz)||1,u=dz*r/d,v=-dx*r/d;
 function cap([x,y,z]){return [[x+u,y-r,z+v],[x-u,y-r,z-v],[x-u,y+r,z-v],[x+u,y+r,z+v]]}
 join(cap(a),cap(b),k)
}
function rock(x,y,z,w,h,d,k,n=6){
 let top=[x+w*.25,y+h,z],a=[],b=[];
 for(let i=0;i<n;i++){let t=T*i/n,s=.65+.45*R();a.push([x+w*cos(t)*s,y-h*.72,z+d*sin(t)*s]);b.push([x+w*cos(t+.2)*s*.93,y+h*(.25+.55*R()),z+d*sin(t+.2)*s*.93])}
 join(a,b,k);for(let i=0;i<n;i++)tri(b[i],b[(i+1)%n],top,shade(k,.8+R()*.35))
}
const red=0xb43621,dark=0x54281d,teal=0x20615b,gold=0xe9b358,stone=0xeee9d9,slate=0x465762,jade=0x24736b,amber=0xeea019;
function roof(x,y,z,w,d,H,k,detail=true){
 let ridge=max(0,(w-d)*.5),deep=d*.5;
 for(let side=0;side<4;side++){
  let front=side%2==0,sign=side<2?1:-1;
  function pt(t,f){
   let l=deep*f,reach=front?ridge+l:l;
   return [x+(front?t*reach:sign*(ridge+l)),y+H*((1-f)**1.6+.28*(abs(t)**5)*f**2+.052*t*t),z+(front?l*sign:t*reach)]
  }
  let nx=detail?max(12,round((front?w:d)/.38)):8,ny=detail?7:3;
  for(let i=0;i<nx;i++){
   let t=i*2/nx-1,u=t+2/nx,C=shade(k,.88+R()*.2);
   for(let j=0;j<ny;j++){
    let f=j/ny,g=(j+1)/ny,A=pt(t,f),B=pt(t,g),D=pt(u,f),E=pt(u,g);
    quad(A,B,E,D,shade(C,.93+.11*R()));
    if(detail){let P=[A[0],A[1]+.068,A[2]],Q=[B[0],B[1]+.068,B[2]];
     quad(P,Q,pt(t+.39/nx,g),pt(t+.39/nx,f),shade(C,1.31));
     quad(P,Q,pt(t-.39/nx,g),pt(t-.39/nx,f),shade(C,.78))}
    if(i==0||i==nx-1){let v=i?1:-1;bar(pt(v,f),pt(v,g),.116,shade(k,1.34))}
   }
   let P=pt(t,1),Q=pt(u,1);bar(P,Q,.144,k);bar([P[0],P[1]-.195,P[2]],[Q[0],Q[1]-.195,Q[2]],.063,gold);
   quad(P,Q,[Q[0]*.74+x*.26,y-.3,Q[2]*.74+z*.26],[P[0]*.74+x*.26,y-.3,P[2]*.74+z*.26],dark)
  }
 }
 if(ridge>.01){
  box(x,y+H-.04,z,ridge*2+.38,.29,.37,shade(k,1.2));box(x,y+H+.24,z,ridge*2+.64,.105,.43,gold);
  for(let s of [-1,1]){
   pole(x+s*ridge,y+H,z,.29,.85,shade(k,1.3),6,.16);bar([x+s*ridge,y+H+.75,z],[x+s*(ridge+.45),y+H+1.01,z],.115,gold)
  }
 }else {pole(x,y+H,z,.38,1.6,gold,8,.028);rock(x,y+H+.55,z,.44,.5,.44,gold)}
}
function rail(x,z,X,Z,y,k=stone,steps=5){
 for(let i=0;i<=steps;i++){
  let p=x+(X-x)*i/steps,q=z+(Z-z)*i/steps;
  box(p,y,q,.19,1.03,.19,k);box(p,y+1.03,q,.24,.105,.24,k)
 }
 for(let a of [.22,.79])bar([x,y+a,z],[X,y+a,Z],.082,k)
}
function hall(x,y,z,w,d,h,k,tiers=1,bays=5,open=false){
 box(x,y-.8,z,w+3,.9,d+3,stone);
 for(let lv=0;lv<tiers;lv++){
  const a=w*(1-lv*.19), b=d*(1-lv*.19), H=h*(1-lv*.29);
  if(!open)box(x,y,z,a-.8,H,b-.8,dark);
  for(const side of [-1,1]){
   for(let i=0;i<=bays;i++){
    box(x+a*(i/bays-.5),y,z+side*b/2,.44,H,.44,red);
   }
  }
  box(x,y+H-.85,z,a+1,.84,b+1,teal);
  roof(x,y+H,z,a+4,b+4,lv===tiers-1?b*.33:H*.49,k,false);
  y+=H;
 }
}
function bridge(x,z,X,Z,arch=2,w=3){
 let d=hypot(X-x,Z-z),n=max(10,round(d/1.3)),u=(Z-z)/d,v=(x-X)/d;
 function P(i,r,H=0){let t=i/n;return [x+t*(X-x)+r*u,1.23+arch*sin(PI*t)+H,z+t*(Z-z)+r*v]}
 for(let i=0;i<n;i++){
  quad(P(i,-w/2),P(i,w/2),P(i+1,w/2),P(i+1,-w/2),shade(stone,.94+.06*R()));
  for(let j of [-w/2,w/2]){
   let low=t=>-.55-arch*1.06*(1-Math.sqrt(max(0,1-(t*2/n-1)**2)));
   quad(P(i,j),P(i+1,j),P(i+1,j,low(i+1)),P(i,j,low(i)),0xbab3a0)
   for(let r of [.22,.84])bar(P(i,j,r),P(i+1,j,r),.083,stone);
   let [a,b,c]=P(i,j);box(a,b,c,.2,1.05,.2,stone);box(a,b+1.03,c,.27,.14,.27,stone)
  }
 }
}
const leaves=[0x385933,0x566c32,0x7d8d38,0x254e39,0x6e8139,0xa2a339,0xb36524,0xc44120,0xd99023];
function tree(x,y,z,h,rich=false,color=pick(leaves)){
 for(const [u,v] of [[h*.04,0],[0,h*.04]]){
  tri([x-u,y,z-v],[x+u,y,z+v],[x,y+h*.8,z],0x614832);
 }
 if(!rich){
  // Distant crowns use overlapping depth-tested foliage clusters.
  for(let j=0;j<6;j++){
   let a=j*2.4,r=h*(.23+.09*R()),b=h*.24*(1-j/7);
   let X=x+b*cos(a),Y=y+h*(.45+j*.085),Z=z+b*sin(a);
   tri([X,Y,Z],[X+r,Y,Z],[X,Y+r,Z],shade(color,.75+.07*j)|(1<<26))
  }
  return
 }
}
