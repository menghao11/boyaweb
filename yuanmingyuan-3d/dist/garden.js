'use strict';
const {sin,cos,PI,abs,max,min,hypot,round,floor,exp}=Math,T=PI*2;
let seed=118;function R(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
const pick=a=>a[floor(a.length*R())],rgb=(r,g,b)=>min(255,r|0)<<16|min(255,g|0)<<8|min(255,b|0),shade=(c,k)=>rgb((c>>16&255)*k,(c>>8&255)*k,(c&255)*k)|(c&0xff000000);
let data,colors,N=0;
function tri(a,b,c,k){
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
const red=0xb43621,dark=0x54281d,teal=0x20615b,gold=0xe9b358,stone=0xdcd5bc,slate=0x465762,jade=0x24736b,amber=0xdd8e28;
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
function hall(x,y,z,w,d,h,k,tiers=1,bays=5,open=false,fine=true){
 box(x,y-.72,z,w+3,.68,d+3,0x9d9784);box(x,y-.09,z,w+3.4,.21,d+3.4,stone);
 for(let i=0;i<5;i++)box(x,y-.13*i,z+d/2+1.81+i*.32,w*.39,.135,.37,stone)
 let base=y+.1;
 for(let lv=0;lv<tiers;lv++){
  let a=w-lv*w*.19,b=d-lv*d*.19,H=h*(lv?.83:1),Y=base+H;
  if(!open)box(x,base,z,a-1.45,H,b-1.45,dark);
  for(let s of [-1,1]){
   for(let side of [0,1]){
    let len=side?b:a,dep=side?a:b,num=side?3:bays,unit=len/num;
    function block(u,v,offset,W,L,D,c){box(x+(side?s*offset:u),v,z+(side?u:s*offset),side?D:W,L,side?W:D,c)}
    for(let i=0;i<=num;i++){
     let u=unit*i-len/2,px=x+(side?s*dep/2:u),pz=z+(side?u:s*dep/2);
     if(!side||i&&i<num){
      pole(px,base,pz,.192,H,red,fine?8:4,.16);pole(px,base,pz,.275,.29,stone,6);
      block(u,Y-.75,dep/2,.52,.23,.54,teal);block(u,Y-.53,dep/2,.81,.13,.76,gold);
      block(u,Y-.4,dep/2,1.12,.21,1.05,teal)
     }
     if(i===num)continue;
     let mid=u+unit*.5;
     if(!open){
      let U=(len-1.46)/num,center=(i+.5-num*.5)*U;
      block(center,base+.21,dep/2-.72,U-.096,H-.72,.11,red);
      block(center,base+H*.32,dep/2-.64,U-.24,H*.5,.08,0x28a5d34);
      let n=fine?7:3;
      for(let j=1;j<n;j++)block(center+U*(j/n-.5),base+H*.30,dep/2-.57,.058,H*.55,.075,dark);
      for(let j=1;j<=(fine?4:1);j++)block(center,base+H*(.31+.105*j),dep/2-.57,U,.058,.08,dark);
      block(center,base+.28,dep/2-.64,U-.31,H*.21,.11,0x832c21)
     }
     if(fine&&i%2==0&&!side){
      let q=Y-1.24;pole(x+mid,q,z+s*dep*.5,.28,.63,0x2e94422,9,.24);
      pole(x+mid,q-.07,z+s*dep*.5,.13,.1,gold);pole(x+mid,q-.38,z+s*dep*.5,.047,.31,red)
     }
    }
    block(0,Y-.31,dep/2,len+.69,.38,.46,teal);
    block(0,Y-.1,dep/2,len+.8,.075,.53,gold);
    block(0,Y-.92,dep/2,len+.29,.18,.29,red);
    if(lv||open)for(let r of [-1,1])rail(x+(side?s*dep/2:r*len/2),z+(side?r*len/2:s*dep/2),x+(side?s*dep/2:r*unit*.51),z+(side?r*unit*.51:s*dep/2),base,red,4);
   }
  }
  box(x,Y-.14,z,a+.43,.38,b+.43,teal)
  let top=lv===tiers-1;
  roof(x,Y+.15,z,a+4.1,b+4.1,top?b*.36+1:2.16,k,fine);
  base=Y+1.92;
  if(!top)box(x,base-.29,z,a*.9,.38,b*.9,red)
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
 pole(x,y,z,h*.04,h*.8,0x614832,5,.08);
 if(!rich){
  // Distant crowns use overlapping depth-tested foliage clusters.
  for(let j=0;j<6;j++){
   let a=j*2.4,r=h*(.23+.09*R()),b=h*.24*(1-j/7);
   let X=x+b*cos(a),Y=y+h*(.45+j*.085),Z=z+b*sin(a);
   tri([X,Y,Z],[X+r,Y,Z],[X,Y+r,Z],shade(color,.75+.07*j)|(1<<26))
  }
  return
 }
 let m=rich===2?11:5;
 for(let j=0;j<m;j++){
  let t=j*2.4,f=j/m,a=x+h*.3*cos(t)*(1-f),b=y+h*(.49+f*.56),c=z+h*.3*sin(t)*(1-f),r=h*(.25-.1*f);
  bar([x,y+h*(.23+f*.45),z],[a,b,c],h*.016,0x523e2b);
  let k=shade(color,.76+f*.46+R()*.24);
  rock(a,b,c,r,r*.88,r,k,5);
  for(let i=0;i<(m>5?85:18);i++){
   let p=R()*T,q=R()*2-1,l=r*Math.sqrt(1-q*q)*(.7+R()*.57),X=a+l*cos(p),Y=b+q*r*.89,Z=c+l*sin(p),w=r*(.12+.24*R());
   tri([X-w,Y-w*.5,Z-w*.7],[X+w,Y+w*.5,Z+w*.7],[X+w*cos(t),Y+w,Z-w],shade(k,(1.09+.27*q+R()*.4))|0x1000000)
  }
 }
}
function isle(x,z,w,d,amount=14,rich=false,H=1.23){
 let n=rich?108:48,rim=[],low=[],center=[x,H,z];
 for(let i=0;i<n;i++){
  let t=T*i/n,f=1+.045*sin(5*t)+.03*cos(7*t)+R()*.04,a=x+w*f*cos(t),b=z+d*f*sin(t);
  rim.push([a,H,b]);low.push([x+(a-x)*1.07,-.25,z+(b-z)*1.07]);
  rock(a,H*.34,b,w*.037+R()*.61,.5+R()*1.08,d*.055+R()*.52,pick([0x9e967d,0x696b5e,0x8d8879,0xb3a991,0x646259]));
  if(rich)for(let j=0;j<3;j++)rock(a+R(),H*.81,b+R(),.94,.2+R()*.89,.95,pick(leaves.slice(0,5)),4)
 }
 join(rim,low,0x857252);
 for(let i=0;i<n;i++)tri(center,rim[i],rim[(i+1)%n],0x717d3b);
 for(let i=0;i<amount;i++){
  let t=R()*T,s=.78+.19*R(),u=cos(t),v=sin(t);
  if(rich&&v>.12&&abs(u)<.69)continue;
  tree(x+w*u*s,H,z+d*v*s,3+R()*(v>.15?3.9:7.7),rich?(i%3?1:2):false)
 }
}
function lotus(x,z,r,count){
 for(let i=0;i<count;i++){
  let t=R()*T,s=r*Math.sqrt(R()),a=x+cos(t)*s,b=z+sin(t)*s*.47,h=.04+.24*R(),size=.2+.34*R(),c=pick([0x6f963e,0x849c43,0x357051,0x407b52]);
  for(let j=0;j<7;j++){
   let f=p=>[a+size*cos(p*.84+t),h+.1*sin(p*2+t),b+size*sin(p*.84+t)];
   tri([a,h-.06,b],f(j),f(j+1),c)
  }
  if(R()<.105){
   pole(a,0,b,.02,.59,0x276434,4);
   for(let q=0;q<9;q++)tri([a,.48,b],[a+.27*cos(q),.69,b+.27*sin(q)],[a+.19*cos(q+.7),.9,b+.19*sin(q+.7)],pick([0xffbdd7,0xffedf1,0xe67790]))
  }
 }
}
function boat(x,z){
 for(let s of [-1,1]){
  let a=[[x-4,.89,z+s*.57],[x-2,.51,z+s*1.2],[x+2,.51,z+s*1.2],[x+4,.89,z+s*.57]];
  for(let i=0;i<3;i++){let p=a[i],q=a[i+1];quad(p,q,[q[0]*.9+x*.1,0,z+s*.7],[p[0]*.9+x*.1,0,z+s*.7],dark);bar(p,q,.061,gold)}
  for(let j of [-2,2])pole(x+j,.41,z+s,.08,1.77,red)
 }
 box(x,.39,z,6,.075,2,0x9e693f);roof(x,2.18,z,5.5,3.3,1,slate,false)
}
function west(){
 let x=202,z=-143;
 isle(x,z,49,42,27,true);
 box(x,1.24,z,74,.15,56,0xc9bb9e);
 for(let wing of [-1,1,0]){
  let X=x+wing*21,Z=z+(wing?0:2),w=wing?18:24,h=wing?10.5:13;
  box(X,1.35,Z,w,h,13,0xdac79e);
  for(let H of [1.4,6.59,h+1.06,h+1.7])box(X,H,Z,w+.92,.42,13.91,0xffedc6)
  for(let i=0;i<=w/3;i++){
   let u=X-w/2+i*3;
   pole(u,1.55,Z+6.85,.36,h-.15,0xffedc6,10,.31);
   for(let H of [1.7,6.52,h+.79,h+1.41]){
    box(u,H,Z+6.85,1,.38,1,stone);box(u,H+.34,Z+6.85,1.21,.12,1.24,0xfaf4d3)
   }
   pole(u,h+2,Z+6.64,.26,1.35,stone,8,.06);
   if(i===w/3)continue;
   for(let H of [2,7.25]){
    let k=0x354a4b;
    box(u+1.5,H,Z+6.54,1.86,3,.1,k);
    for(let j=0;j<12;j++){
     let f=(l,r)=>[u+1.5+r*cos(PI*l/12),H+3+r*sin(PI*l/12),Z+6.63];
     tri(f(0,0),f(j,.93),f(j+1,.93),k);quad(f(j,.93),f(j,1.18),f(j+1,1.18),f(j+1,.93),0xffefcf)
    }
    box(u+1.5,H,Z+6.66,.09,3.87,.1,stone);box(u+1.5,H+2,Z+6.66,1.92,.09,.09,stone)
   }
  }
  if(!wing){
   tri([X-10,h+2,Z+7],[X+10,h+2,Z+7],[X,h+6,Z+7],stone);
   for(let s of [-1,1])bar([X+10*s,h+2,Z+7],[X,h+6,Z+7],.29,0xffeacb)
  }
 }
 pole(x,1.37,z+19,10,.73,stone,48);pole(x,2.1,z+19,9.4,.05,0x478b89,48);
 for(let i=0;i<12;i++){
  let t=i*T/12,a=x+cos(t)*8,b=z+19+sin(t)*8;
  pole(a,2,b,.38,.9,0x605139);
  let pt=f=>[x+cos(t)*(8-f*5),2.82+sin(f*PI)*2.61-.63*f,z+19+sin(t)*(8-f*5)];
  for(let j=0;j<13;j++)bar(pt(j/13),pt((j+1)/13),.06,0x1c1ebeb)
 }
 pole(x,2,z+19,1.58,4,stone,12,.64);pole(x,5.54,z+19,.63,.65,stone,20,2.1)
 for(let s of [-1,1])for(let i=0;i<9;i++)box(x+s*14,1.39,z+10+i*.6,6,(9-i)*.25,.68,stone)
}
function build(){
 // Shorelines, satellite courts and distant tree belts
 for(let i=0;i<24;i++){
  let t=T*i/24,r=145+sin(7*t)*15,a=r*cos(t),b=r*sin(t);
  if(b< -75&&a>55||a< -105&&b>9&&b<110)continue;
  isle(a,b,36+R()*18,27+R()*12,22);
  if(i%2==0)hall(a,1.8,b,13,7,4,pick([slate,jade,amber]),1,3,false,false)
 }
 for(let i=0;i<1620;i++){
  let t=T*R(),r=118+R()*54,x=r*cos(t),z=r*sin(t);
  if(x>70&&z<-64||z>149||abs(x+189)<68&&abs(z-58)<49||abs(x-67)<30&&z>140)continue;
  let h=4+R()*10;
  tree(x,1.05,z,h,false,pick([0x36563b,0x668141,0x32664b,0x718037,0xa0973c,0x436143,0xb96a2d]))
 }
 isle(-189,59,67,57,31,true);
 hall(-189,2.11,52,35,14,6.3,slate,1,7);
 for(let s of [-1,1]){
  hall(-189+s*29,1.9,70,13,9,4.5,slate,1,3);
  hall(-189+s*24,1.9,33,15,8,4,slate,1,3,false,false);
  for(let i=0;i<7;i++)tree(-189+s*19,1.22,61+i*4,6+R()*3,1,0x30573d)
 }
 box(-189,1.24,72,33,.11,25,0xbcb4a1);hall(-189,1.96,91,19,7,4.3,slate,1,5,true);
 for(let i=0;i<22;i++)box(-189,1.36,62+i,11,.03,.947,0xd6cbb2)
 west();
 isle(67,207,13,13,0,true);
 hall(67,1.9,207,10,10,4.23,jade,2,3,true);
 bridge(67,218,67,252,1.24);
 for(let t=0;t<13;t++){
  let a=67+66*cos(t*T/13),b=207+61*sin(t*T/13);
  isle(a,b,22,18,20);if(t%4==1)hall(a,1.8,b,10,6,3.8,slate,1,3,false,false)
 }
 lotus(79,224,8,195);lotus(53,213,9,177);boat(45,226);
 // One lake and three islands
 isle(0,0,30,21,47,true);isle(48,24,10,9,5,true);isle(-38,-31,14,11,12,true);
 box(0,1.24,2,30,.095,28,0xcab991);
 hall(0,2.13,-5,25,10.4,5.16,amber,1,7);
 hall(-17,1.89,5,10,7,4.1,jade,1,3);
 hall(17,1.98,5,10.5,7.9,4.2,jade,2,3);
 hall(0,1.92,14.6,11.4,5.3,3.5,slate,1,3,true);
 for(let s of [-1,1]){
  hall(s*17.4,1.86,-8.9,7,5,3.3,slate,1,3,false,false);
  rail(s*3,19,s*10,19,1.28,stone,5)
 }
 for(let j=0;j<10;j++)box(0,1.28-j*.139,18.8+j*.5,5.5,.16,.56,stone)
 hall(48,1.89,24,6.6,6.6,3.8,jade,1,3,true);
 hall(-38,1.9,-31,12.1,6.9,4.3,slate,1,3);
 bridge(21,13,42,22,2.18);bridge(-20,-13,-32,-24,1.55);
 lotus(-14,24,7,162);lotus(51,33,6,92);lotus(10,21,4,50);
 boat(18,32);boat(-46,9);
 // Backdrop of wooded banks
 for(let i=0;i<62;i++){
  let t=i*T/62,a=334*cos(t),b=317*sin(t);
  isle(a,b,46,40,13,false,2.1);
  for(let j=0;j<21;j++)tree(a+R()*51-25,2.1,b+R()*46-23,6+R()*13,false,pick(leaves.slice(0,5)))
 }
 for(let j=0;j<80;j++){
  tree(202+R()*66-33,1.22,-157-R()*11,5+R()*9,false,pick(leaves.slice(0,6)));
  tree(-189+R()*73-36,1.22,23-R()*9,6+R()*8,false,pick(leaves.slice(0,6)))
 }
 for(let k of [-1,1])for(let i=0;i<10;i++){
  let a=202+k*(19+i*1.6);
  for(let j of [-2,9])box(a,1.4,-122+j,1.7,.84,1.65,0x476437);
  pole(a,1.39,-120,1.1,3.5,0x345831,8,.07)
 }
 if(N>=600000)throw Error('模型过大');
}
