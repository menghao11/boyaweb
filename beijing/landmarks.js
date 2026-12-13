'use strict';
// X east, Z south. Each precinct has its own local origin and mesh budget.
const blue = 0x23539b, vermilion = 0xb73523, ochre = 0xe69517;
const lacquer = 0x7c211c, painted = 0x10645e, lapis = 0x193e66;
const paving = 0xaaa79d, marble = 0xeee9dc, bronze = 0x425a49;
const sides = [-1, 1];
const evergreens = [0x244d39,0x335c3f,0x426333,0x254e42,0x486539];

function platform(x, y, z, width, depth, height, color = marble) {
  box(x,y,z,width,height,depth,shade(color,.88));
  box(x,y+height-.21,z,width+.48,.21,depth+.48,color);
  box(x,y,z,width+.36,.22,depth+.36,color);
}
function square(x,z,width,depth,material=paving) {
  box(x,-.35,z,width,1.55,depth,material);
  const step = max(2, width/85);
  for (let i=0;i<floor(width/step);i++) {
    const px=x-width/2+(i+.5)*step;
    for(let j=0;j<floor(depth/step);j++) {
      const pz=z-depth/2+(j+.5)*step;
      quad(...rect(px,1.225,pz,step-.036,step-.036),shade(material,.92+R()*.13));
    }
  }
}
// Keep terrain facets small enough to avoid near-plane clipping when orbiting.
function lawn(x,z,w,d){
  const nx=Math.ceil(w/35),nz=Math.ceil(d/35);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    quad(...rect(x-w/2+(i+.5)*w/nx,1,z-d/2+(j+.5)*d/nz,w/nx,d/nz),0x657948);
  }
}
function forest(width, depth, clear, count) {
  if (clear===gateClearing) {
    lawn(0,-417,1750,916);
    lawn(0,467,1750,816);
  } else if(width===1600){
    for(const sign of sides){
      lawn(sign*885,-91,1230,3000);
      lawn(0,-91+sign*928,540,1144);
      box(0,-1,-91+sign*337,23,2.3,52,marble);
    }
  } else {
    lawn(0,0,1750,1750);
  }
  for(let i=0;i<count;i++) {
    const x=(R()-.5)*width, z=(R()-.5)*depth;
    if(clear(abs(x),z))continue;
    tree(x,1,z,5+R()*10,false,pick(evergreens));
  }
}
function steps(x,z,y,rise,width,run,angle=0) {
  const count=Math.ceil(rise/.21);
  const point=(l,h,d)=>[x+l*cos(angle)+d*sin(angle),y+h,z+d*cos(angle)-l*sin(angle)];
  for(let i=0;i<count;i++){
    const d=i*run/count, h=rise*(1-i/count);
    const left=point(-width/2,h,d), right=point(width/2,h,d);
    const a=point(-width/2,h,d+run/count), b=point(width/2,h,d+run/count);
    quad(left,right,b,a,i%2?marble:0xdedbcd);
    quad(a,b,point(width/2,h-rise/count,d+run/count),point(-width/2,h-rise/count,d+run/count),0xb3afa4);
  }
  for(const s of sides) {
    const edge=s*width/2;
    bar(point(edge,rise,0),point(edge,.12,run),.21,marble);
    bar(point(edge,rise+1.05,0),point(edge,1.15,run),.10,marble);
    for(let i=0;i<=5;i++){
      const [px,py,pz]=point(edge,(1-i/5)*rise,run*i/5);
      pole(px,py,pz,.15,1.36,marble,6);
      pole(px,py+1.36,pz,.19,.24,marble,6,.07);
    }
  }
}
function radial(radius,y,theta,z=0) {
  return [radius*sin(theta),y,z+radius*cos(theta)];
}
function terrace(z,radius,levels,height,retreat,stairs) {
  for(let level=0;level<levels;level++) {
    const r=radius-level*retreat, y=1.24+level*height, top=y+height;
    pole(0,y,z,r,height,0xd5d0c4,144);
    pole(0,top-.22,z,r+.28,.22,marble,144);
    pole(0,y+.08,z,r+.16,.16,marble,144);
    const span=round(T*r/1.85/stairs)*stairs;
    for(let i=0;i<span;i++){
      const a=T*i/span, b=T*(i+1)/span;
      if(abs(sin((a+b)*stairs/4)) < sin(2.7*stairs/(2*r)))continue;
      const [x,,pz]=radial(r-.23,top,a,z);
      pole(x,top,pz,.144,1.24,marble,6);
      pole(x,top+1.24,pz,.20,.3,marble,6,.06);
      for(const h of [.25,1])bar(radial(r-.23,top+h,a,z),radial(r-.23,top+h,b,z),.105,marble);
      quad(radial(r-.23,top+.31,a,z),radial(r-.23,top+.31,b,z),
           radial(r-.23,top+.83,b,z),radial(r-.23,top+.83,a,z),0xddd9cd);
    }
    for(let i=0;i<stairs;i++) {
      const a=T*i/stairs;
      steps((r-.58)*sin(a),z+(r-.58)*cos(a),y,height,5.6,retreat+.49,a);
    }
  }
  return 1.24+levels*height;
}
function band(radius,y,height,color,z=0) {
  pole(0,y,z,radius,height,color,96);
}
function pagodaRoof(z,y,rise,inner,outer,fine) {
  const rows=fine?10:6, tiles=fine?round(outer*22):80;
  function vertex(i,j,lift=0) {
    const t=j/rows;
    return radial(inner+(outer-inner)*t,y+rise*(1-t)**1.73+lift,T*i/tiles,z);
  }
  band(outer-.09,y-.38,.32,lapis,z);
  band(outer+.01,y-.12,.13,gold,z);
  band(outer*.92,y-.64,.25,painted,z);
  for(let i=0;i<tiles;i++){
    const tile=shade(blue,.91+.17*R());
    for(let j=0;j<rows;j++){
      const a=vertex(i,j),b=vertex(i,j+1);
      quad(a,b,vertex(i+1,j+1),vertex(i+1,j),tile);
      if(fine){
        const p=vertex(i+.27,j,.105),q=vertex(i+.27,j+1,.105);
        quad(a,b,q,p,0x163b75);
        quad(p,q,vertex(i+.57,j+1),vertex(i+.57,j),0x3876bb);
      }
    }
    if(fine)bar(vertex(i,rows),vertex(i+.92,rows),.091,0x3170a8);
  }
}
function finial(z,y,size){
  const rings=[[.72,.18,1],[1,.34,.64],[.64,.26,.47],[.48,.4,.91],
    [.91,.55,.86],[.86,.52,.42],[.42,.28,.12],[.12,.4,.01]];
  for(const [r,h,r2] of rings){
    pole(0,y,z,r*size,h*size,0xffc343,32,r2*size);
    y+=size*h;
  }
}
function drum(z,y,r,h,bays,fine){
  band(r,y,h,vermilion,z);
  band(r+.24,y,.41,marble,z);
  band(r+.33,y+h-1.7,1.6,painted,z);
  for(const [height,extension,color] of [[.05,.65,gold],[.27,.92,lapis],[.8,1.2,painted],[1.18,1.38,gold],[1.29,1.52,lapis]]) {
    band(r+extension,y+h-1.65+height,.19,color,z);
  }
  for(let i=0;i<bays;i++){
    const angle=(i+.5)*T/bays;
    const [x,,pz]=radial(r+.31,y,angle,z);
    pole(x,y,pz,.32,h-.6,vermilion,12);
    pole(x,y,pz,.43,.48,marble);
    pole(x,y+h-1.78,pz,.44,.17,gold);
    for(let j=0;j<4;j++) {
      const a=angle+T*j/(4*bays);
      for(let k=0;k<3;k++){
        const [bx,,bz]=radial(r+.68+k*.48,y,a,z);
        pole(bx,y+h-1.49+k*.29,bz,.21,.34,k===1?0x2a9083:lapis,5,.36);
      }
      bar(radial(r+1.34,y+h-.68,a,z),radial(r+2.65,y+h-.43,a,z),.093,gold);
    }
    if(!fine)continue;
    const point=(u,v,offset=0)=>radial(r+.08+offset,y+v,angle+u*T/bays,z);
    for(let j=0;j<6;j++){
      const a=.07+j*.145,b=a+.117;
      quad(point(a,2),point(b,2),point(b,h-2),point(a,h-2),0x412d27);
      for(let k=0;k<9;k++){
        const level=2+(h-4)*k/9;
        bar(point(a,level,.052),point(b,level,.052),.03,0xc85b2d);
      }
      bar(point(a,1.8,.06),point(b,1.8,.06),.041,gold);
    }
  }
}
function prayerHall() {
  const y=terrace(0,40,3,2,5,8);
  drum(0,y,14.5,9.2,24,true);
  pagodaRoof(0,y+9.2,4.1,12.25,18.4,true);
  drum(0,y+12.56,12.3,2.41,24,false);
  pagodaRoof(0,y+14.97,4.1,9.35,15.4,true);
  drum(0,y+18.55,9.4,2.3,24,false);
  pagodaRoof(0,y+20.85,8.1,.41,12.85,true);
  finial(0,y+28.8,1.05);
  plaque(0,y+14.6,15.65,2.2,4.8,'祈年殿');
}
function wall(x,z,w,d,height,color=blue) {
  box(x,1,z,w,height,d,0xad3926);
  box(x,1,z,w+.24,.63,d+.24,0x8a857d);
  box(x,1+height,z,w+.6,.34,d+.6,color);
  box(x,1.32+height,z,w,.24,d,shade(color,1.25));
}
function sideways(x,z,draw){
  const start=N;
  draw();
  for(let i=start;i<N;i++){
    for(const offset of [0,3,6]){
      const k=i*10+offset, originalX=data[k];
      data[k]=x+data[k+2];
      data[k+2]=z-originalX;
    }
  }
}
function temple(){
  forest(900,950,(x,z)=>x<102 && z>-121 && z<415,8300);
  square(0,0,187,177,0xa6a9a1);
  square(0,315,180,180,0xa6a9a1);
  box(0,1,164,21,.35,320,0xc8c3b6);
  box(0,1.35,164,3,.09,320,marble);
  for(const s of sides){
    wall(s*93,0,1.4,176,4);
    for(const z of [-88,88])wall(s*53,z,81,1.6,4);
    sideways(s*75,0,()=>hall(0,2,0,60,12,5,blue,1,11,false,false));
    for(let z=103;z<253;z+=6) {
      for(let j=0;j<5;j++)tree(s*(22+j*16+R()*7),1,z,7+R()*7,false,pick(evergreens));
    }
    for(let i=0;i<11;i++){
      for(const z of [-64,64])tree(s*(23+i*6),1.2,z+R()*3,7+R()*3,false,pick(evergreens));
    }
    wall(s*90,317,1.6,176,3);
    wall(s*51,402,78,1.6,3);
  }
  hall(0,2,-70,30,14,6.2,blue,1,5,false,false);
  hall(0,2,88,25,10,5.8,blue,1,5,true,false);
  prayerHall();
  const base=terrace(256,19,1,1.7,4,4);
  drum(256,base,8,6.5,16,true);
  pagodaRoof(256,base+6.5,7,.18,11.4,false);
  finial(256,base+13.4,.7);
  for(let i=0;i<96;i++){
    if(abs(i-24)<3)continue;
    const a=T*i/96,b=T*(i+1)/96;
    const p=(v,h)=>[39*cos(v),h,256+39*sin(v)];
    quad(p(a,1),p(b,1),p(b,4.5),p(a,4.5),0xad3527);
    bar(p(a,4.5),p(b,4.5),.36,blue);
  }
  terrace(350,35,3,1.62,6,4);
  for(const z of [304,394])for(const x of [-8,0,8]){
    for(const s of sides)box(x+s*3,1.25,z,.62,5.3,.7,marble);
    for(const y of [5,6.1])box(x,y,z,7.5,.4,.67,marble);
  }
}

function plaque(x,y,z,w,h,label){
  box(x,y,z,w,.01+h,.26,gold);
  box(x,y+.11,z+.15,w-.22,h-.22,.1,0x102948);
  if(typeof document==='undefined')return;
  const tile=document.createElement('canvas');
  tile.width=tile.height=32;
  const brush=tile.getContext('2d',{willReadFrequently:true});
  brush.font='bold 29px STKaiti, KaiTi, serif';
  brush.textAlign='center';
  brush.textBaseline='middle';
  const line=(h-.42)/label.length, pixel=min(line,w-.34)/32;
  Array.from(label).forEach((character,index)=>{
    brush.clearRect(0,0,32,32);
    brush.fillText(character,16,16);
    const mask=brush.getImageData(0,0,32,32).data;
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){
      if(mask[(j*32+i)*4+3]<95)continue;
      const a=x+(i-16)*pixel,b=y+h-.21-line*(index+.5)+(15-j)*pixel;
      quad([a,b,z+.22],[a+pixel,b,z+.22],[a+pixel,b+pixel,z+.22],[a,b+pixel,z+.22],0x2ffcf68);
    }
  });
}
function palaceRoof(y,width,depth,rise,hipped){
  // A raised gable at each end gives the gate tower its xieshan silhouette.
  if(!hipped){
    roof(0,y,0,width,depth,rise,ochre);
    return;
  }
  const half=width/2, reach=depth/2, shoulder=half-5;
  for(const side of sides){
    const pos=(x,t)=>[x*(shoulder+5*t),y+rise*(1-t)**1.58+2.1*(abs(x)**6)*t*t,side*reach*t];
    const tiles=196;
    for(let i=0;i<tiles;i++){
      const a=2*i/tiles-1,b=a+2/tiles;
      const c=shade(ochre,.91+.18*R());
      for(let j=0;j<10;j++){
        const f=j/10,g=(j+1)/10;
        quad(pos(a,f),pos(b,f),pos(b,g),pos(a,g),c);
        bar(pos(a,f),pos(a,g),.072,0xffbc40);
      }
      bar(pos(a,1),pos(b,1),.19,0xffad30);
    }
    const ridge=[side*shoulder,y+rise,0];
    const edge=t=>[side*(shoulder+5*t),y+rise*(1-t)**1.58+2.1*t*t,t*reach];
    for(const sign of sides){
      for(let i=0;i<10;i++){
        const a=edge(i/10),b=edge((i+1)/10);
        a[2]*=sign;b[2]*=sign;
        tri([side*shoulder,y,0],a,b,0x993a22);
        bar(a,b,.25,gold);
      }
    }
    const base=[side*shoulder,y+rise*.39,0];
    for(let j=0;j<88;j++){
      const p=i=>[side*half,y+2.1*(abs(i/44-1)**4),(i/44-1)*reach];
      tri(base,p(j),p(j+1),shade(ochre,.95+R()*.19));
      bar(base,p(j),.07,gold);
    }
    bar(base,ridge,.3,vermilion);
  }
  box(0,y+rise,0,2*shoulder,.53,.57,gold);
}
function imperialHall(y,w,d,bays,isGate=false){
  const lower=y+(isGate?6.7:9), high=lower+(isGate?4.7:6.1);
  const topWidth=w-5,topDepth=d-5;
  for(const upper of [false,true]){
    const W=upper?topWidth:w,D=upper?topDepth:d;
    const a=upper?lower+1.05:y,b=upper?high:lower;
    box(0,a,0,W-3,b-a,D-3,red);
    for(const side of sides){
      for(const flank of [false,true]){
        const length=flank?D:W, span=flank?W:D, n=flank?5:bays;
        const put=(u,height,r,width,H,depth,color)=>
          box(flank?side*r:u,height,flank?u:side*r,flank?depth:width,H,flank?width:depth,color);
        for(let i=0;i<=n;i++){
          const unit=length/n,u=unit*i-length/2;
          const x=flank?side*span/2:u,z=flank?u:side*span/2;
          pole(x,a,z,.43,b-a,vermilion,12,.38);
          pole(x,a,z,.59,.5,marble,10);
          if(i===n)continue;
          const middle=u+unit/2;
          put(middle,a+.19,span/2-1.35,unit-.25,b-a-1.2,.25,lacquer);
          const start=a+(upper?.4:1.65), height=b-start-1.8;
          put(middle,start,span/2-1.16,unit-.47,height,.22,0x402b20);
          for(let j=0;j<19;j++) {
            put(middle+(unit-.47)*(j/18-.5),start,span/2-1,.073,height,.1,j%3?0xd16c30:vermilion);
          }
          for(let j=0;j<9;j++)put(middle,start+height*j/8,span/2-1,unit-.39,.06,.103,0xc87535);
          for(let j=0;j<5;j++){
            const v=u+unit*j/5;
            for(let k=0;k<4;k++)put(v,b-1.85+k*.32,span/2+k*.44,.6+k*.21,.27,1.01,k%2?painted:lapis);
            put(v,b-1.33,span/2+1,.36,.25,.66,gold);
          }
          if(!flank&&isGate&&!upper){
            const Z=side*(span/2+.65);
            pole(middle,b-3.4,Z,.64,1.33,0x2ec2712,16);
            pole(middle,b-3.53,Z,.37,.14,gold);
            pole(middle,b-4.04,Z,.06,.56,red);
          }
        }
        for(const [v,r,t,c] of [[-1.98,0,.24,lapis],[-1.81,.14,.09,gold],[-.72,1.55,.27,painted],[-.47,1.7,.09,gold],[-.35,1.89,.26,lapis]]){
          put(0,b+v,span/2+r,length+3,t,.52,c);
        }
      }
    }
    box(0,b-.18,0,W+4,.31,D+4,painted);
    if(upper)palaceRoof(b,W+7,D+7,isGate?6.9:9.4,isGate);
    else roof(0,b,0,W+6,D+6,4.4,ochre);
  }
  const ridge=isGate?(topWidth+7)/2-5:(w-d)/2;
  const peak=high+(isGate?6.9:9.4);
  for(const s of sides){
    pole(s*ridge,peak,0,.83,2.1,ochre,8,.44);
    bar([s*ridge,peak+1.85,0],[s*(ridge+.95),peak+2.58,0],.34,gold);
    for(const end of sides)for(let i=0;i<10;i++){
      const t=.97-i*.029;
      const x=s*(ridge+((topWidth+7)/2-ridge)*t),z=end*(topDepth+7)*t/2;
      const h=high+(peak-high)*((1-t)**1.6+.28*t*t+.052);
      if(!isGate)pole(x,h+.1,z,.21,.6,gold,6,.13);
    }
  }
  plaque(0,high-4.2,(topDepth+7)/2+.28,2.05,4.07,isGate?'天安门':'太和殿');
}
function gateBase(z,width,depth,height,openings,radius) {
  // The arch soffits, piers and spandrels leave actual sight lines through the gate.
  let last=-width/2;
  for(const x of openings){
    const r=x===0?radius*1.22:radius;
    const spring=height*.37;
    box((last+x-r)/2,1,z,x-r-last,height,depth,vermilion);
    last=x+r;
    const at=(i,s,offset=0)=>[x+(r+offset)*cos(i*PI/32),1+spring+(r+offset)*sin(i*PI/32),z+s*depth/2];
    for(let i=0;i<32;i++){
      quad(at(i,1),at(i+1,1),at(i+1,-1),at(i,-1),0x513228);
      for(const s of sides){
        const a=at(i,s),b=at(i+1,s);
        quad(a,b,[b[0],1+height,b[2]],[a[0],1+height,a[2]],vermilion);
        bar(at(i,s,.15),at(i+1,s,.15),.15,0x8c2a1c);
      }
    }
    for(const s of sides)box(x+s*(r-.18),1,z,.32,spring,depth*.68,lacquer);
  }
  box((last+width/2)/2,1,z,width/2-last,height,depth,vermilion);
  platform(0,1+height,z,width+.4,depth+.3,.58);
  for(const s of sides){
    rail(-width/2,z+s*depth/2,width/2,z+s*depth/2,1.58+height,marble,round(width/1.5));
    rail(s*width/2,z-depth/2,s*width/2,z+depth/2,1.58+height,marble,14);
  }
}
function huabiao(x,z){
  platform(x,1.25,z,3.6,3.6,.66);
  pole(x,1.88,z,.95,1,marble,8,.62);
  pole(x,2.8,z,.54,8.7,marble,16,.4);
  for(let i=0;i<120;i++){
    const curve=j=>[x+.51*cos(j*.21),2.86+j*.063,z+.51*sin(j*.21)];
    bar(curve(i),curve(i+1),.074,marble);
  }
  for(const s of sides)for(let i=0;i<9;i++){
    pole(x+s*i*.23,9.1+i*.07,z,.23,.92-i*.051,marble,6);
  }
  pole(x,11.5,z,.55,.48,marble,8,1.05);
  pole(x,11.98,z,1.08,.21,marble);
  rock(x,12.62,z,.58,.59,.69,marble);
  rock(x,13.03,z+.36,.36,.46,.45,marble);
}
function gateClearing(x,z){
  return (x<141 && z>-105 && z<148) || (z>39 && z<61);
}
function tiananmen(){
  forest(1040,840,gateClearing,7300);
  square(0,-54,370,190,0xbab4a7);
  square(0,139,370,160,0xb8b1a2);
  for(const z of [41,59])box(0,-1,z,370,2.32,.72,marble);
  for(const s of sides){
    wall(s*112,0,158,13,8.3,ochre);
    box(s*109,1.2,26,127,.5,14,0x5c803f);
    for(let i=0;i<37;i++)tree(s*(49+i*3.3),1.7,26+R()*5,5+R()*4,false,pick(evergreens));
    for(const z of [34,69])huabiao(s*(z===34?30:37),z);
    for(const x of [9,23]){
      platform(s*x,1.25,36,2.55,3.4,1.55);
      rock(s*x,3.84,36,1.04,1.37,1.32,marble,10);
      rock(s*x,4.72,36.87,.84,.91,.84,marble,10);
    }
    for(let i=0;i<4;i++) {
      const a=[0,15,29,53,176][i], b=[0,15,29,53,176][i+1];
      for(const z of [40.6,59.5])rail(s*(a+(i?3.2:5.3)),z,s*(b-3.2),z,1.28,marble,round((b-a)/2.3));
    }
  }
  for(const x of [-53,-29,-15,0,15,29,53])bridge(x,39.6,x,60.4,1.5,x?6.2:10.5);
  gateBase(0,83,34,13.2,[-29,-15,0,15,29],3.12);
  imperialHall(14.78,60,21,9,true);
  hall(0,2,-97,39,14,6,ochre,1,7,false,false);
}
function palace(){
  forest(1600,1600,(x,z)=>x<284&&z>-468&&z<288,6500);
  square(0,-91,482,654,0xa29d95);
  box(0,1.24,55,13,.12,346,0xd1caba);
  for(const s of sides){
    wall(s*238,-91,6,651,10,ochre);
    for(const z of [-415,232]){
      wall(s*140,z,199,6,10,ochre);
      hall(s*236,11.5,z,19,17,4.6,ochre,2,5,false,false);
      box(0,-.81,z+(z>0?42:-42),550,2.06,23,0x988772);
    }
    box(s*281,-.75,-91,23,2.04,720,0x8d897a);
    for(let row=0;row<9;row++){
      const z=187-row*69;
      for(const col of [146,195]){
        const x=s*col;
        hall(x,2,z,38,13,4.1,ochre,1,5,false,false);
        wall(x,z-30,47,1.4,3.6,ochre);
        wall(x+s*22,z-5,1.5,55,3.6,ochre);
        for(let k=0;k<5;k++)tree(x+R()*30-15,1.2,z-22+R()*7,5+R()*4,false,pick(evergreens));
      }
    }
    for(const z of [-310,-210,-105,13,98,181]){
      sideways(103*s,z,()=>hall(0,2,0,73,13,5.9,ochre,1,11,false,false));
    }
    for(const z of [-156,132]){
      for(const x of [57,87])hall(s*x,2,z,27,11,4.2,ochre,1,5,false,false);
    }
    for(let i=0;i<50;i++)tree(s*(20+R()*66),1.2,-349-R()*42,7+R()*6,false,pick(evergreens));
  }
  gateBase(232,87,22,11,[-29,-14,0,14,29],3.3);
  hall(0,13.4,232,63,18,6.5,ochre,2,9,false,false);
  for(const s of sides){
    wall(s*53,247,19,55,11,ochre);
    sideways(s*53,247,()=>hall(0,12.75,0,51,12,4,ochre,1,9,false,false));
    hall(s*53,12.8,274,17,15,5,ochre,2,5,false,false);
  }
  for(const z of [-415,-317,-258,-197,-105,132]){
    const small=z===-258;
    const width=small?20:55;
    platform(0,1.24,z,width+14,33,3.7);
    hall(0,5.6,z,width,small?18:24,6.4,ochre,small?1:2,small?3:9,false,false);
  }
  platform(0,1.24,-49,66,97,6.5);
  hall(0,8.43,-54,18,18,6,ochre,1,3,false,false);
  for(let level=0;level<3;level++){
    const y=1.24+2.5*level, w=105-level*12,d=81-level*12;
    platform(0,y,0,w,d,2.5);
    for(const s of sides){
      rail(s*w/2,-d/2,s*w/2,d/2,y+2.5,marble,35);
      rail(s*5,d/2,s*18,d/2,y+2.5,marble,7);
      rail(s*26,d/2,s*w/2,d/2,y+2.5,marble,12);
      rail(s*32,-d/2,s*w/2,-d/2,y+2.5,marble,7);
    }
    for(const x of [-22,0,22])steps(x,d/2-.46,y,2.5,x?8:10,6.7);
  }
  imperialHall(8.74,63,33,11);
  for(const s of sides)for(const x of [13,30]){
    const a=x*s;
    pole(a,8.74,23,.9,1.1,bronze,10,.62);
    pole(a,9.81,23,1.18,.86,bronze,12,.86);
    pole(a,10.67,23,1.13,.78,bronze,12,.15);
    pole(a,11.45,23,.17,.36,gold);
  }
}
