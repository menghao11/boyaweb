'use strict';
const $=q=>document.querySelector(q),canvas=$('#view'),ctx=canvas.getContext('2d',{alpha:false});
const scenes=[
 ['蓬岛瑶台','圆明园 · 福海','一湖三岛，曲桥连起水上的亭台楼阁。',[10,2.6,4,.39,.218,98],33],
 ['正大光明','圆明园 · 宫廷区','沿着中轴越过宫门，正殿与两侧配殿围合成院。',[-189,3.1,66,.38,.4,83],36],
 ['西洋楼','长春园 · 水法景观','看石柱、拱窗与喷泉在中轴线上相互呼应。',[202,5.5,-132,-.32,.26,82],31],
 ['鉴碧亭','绮春园 · 水榭','四面敞开的重檐方亭，隔着荷塘与岸边相望。',[67,3.7,209,.65,.235,45],18],
 ['全景','圆明三园 · 鸟瞰','俯看三园的水陆布局，选择下方景点即可近观。',[4,0,43,.06,1.21,623],240]
];
let M,cam,index=0,dusk=0,auto=false,hiddenUI=false,queued=false,settle,last=0,travel=0;
function render(fast=false){
 let ratio=innerWidth/innerHeight,limit=fast?145000:Math.min(2180000,innerWidth*innerHeight*Math.min(2,devicePixelRatio)**2);
 let w=min(3000,round(Math.sqrt(limit*ratio))),h=min(3000,round(w/ratio));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let F=max(w*.815,h*1.06);
 M.draw(N,w,h,...cam,F,dusk,performance.now()*.00074);
 ctx.putImageData(new ImageData(new Uint8ClampedArray(M.memory.buffer,65536,w*h*4),w,h),0,0);
 document.querySelectorAll('.pin').forEach((pin,i)=>{
  pin.hidden=index!==4;
  if(index!==4)return;
  let [x,y,z,a,b,d]=cam,[X,Y,Z]=scenes[i][3],q=(X-x)*sin(a)+(Z-z)*cos(a),k=F/(d-q*cos(b)-(Y-y)*sin(b));
  pin.style.left=(50+100*((X-x)*cos(a)-(Z-z)*sin(a))*k/w)+'%';
  pin.style.top=(50+100*(q*sin(b)-(Y-y)*cos(b))*k/h)+'%';
 });
}
function repaint(){
 if(queued)return;queued=true;
 requestAnimationFrame(()=>{
  queued=false;
  if(auto){let t=performance.now();cam[3]+=min(.045,(t-last)*.000119);last=t}
  render(true);clearTimeout(settle);if(auto)repaint();else settle=setTimeout(()=>render(false),175)
 })
}
function choose(i){
 rotate(false);index=i;let [label,region,description,pose]=scenes[i];cam=pose.slice();
 let aspect=innerWidth/innerHeight;
 if(aspect<1.18){
  let extra=max(1,1.06/(aspect*.815));
  cam[5]*=extra**[.26,.52,.61,.16,.89][i];
  if(!i){cam[0]=6;cam[4]=.28}
 }
 M.bake(N,cam[0],cam[2],i==4?650:144);
 $('#district').textContent=region;$('h1').textContent=i==4?'三园全景':label;$('#desc').textContent=description;
 document.querySelectorAll('nav button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)});
 render()
}
function zoom(f){cam[5]=max(scenes[index][4],min(index===4?2200:280,cam[5]*f));repaint()}
function move(dx,dy){cam[3]-=dx*.006;cam[4]=max(.055,min(1.54,cam[4]+dy*.005));repaint()}
const svg=s=>'<svg viewBox="0 0 24 24">'+s+'</svg>';
function light(){
 $('#light').innerHTML=svg(dusk?'<path d="M21 12A9 9 0 1 1 12 3A7 7 0 0 0 21 12Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>')+'<span>'+(dusk?'暮色':'日景')+'</span>'
}
function rotate(v){
 auto=v;last=performance.now();let b=$('#tour');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.innerHTML=svg(v?'<path d="M8 5V19M16 5V19" stroke-width="3"/>':'<path d="M6 8c-6 2-5 8 6 8s13-7 3-9M7 4v6H1"/><circle cx="12" cy="11" r="2"/>')+'<span>'+(v?'暂停环绕':'自动环绕')+'</span>';
 if(v)repaint()
}
function clean(v){hiddenUI=v;for(let e of document.querySelectorAll('header,footer,article,aside,.veil,#pins'))e.style.display=v?'none':''}
function run(){
 scenes.forEach(([label],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>choose(i);$('nav').append(b);
 if(i<4){let p=b.cloneNode(true);p.onclick=b.onclick;p.className='pin';p.hidden=true;$('#pins').append(p)}});
 light();choose(0);$('#wait').hidden=true;
 $('#reset').onclick=()=>choose(index);$('#plus').onclick=()=>zoom(.81);$('#minus').onclick=()=>zoom(1.235);
 $('#tour').onclick=()=>{rotate(!auto);if(!auto)repaint()};$('#light').onclick=()=>{dusk=1-dusk;light();repaint()};
 $('#info').onclick=()=>{$('dialog').showModal();if(auto){rotate(false);repaint()}};
 $('#close').onclick=()=>$('dialog').close();$('#clean').onclick=()=>clean(true);
 const points=new Map(),gap=()=>{let [a,b]=points.values();return hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);travel=points.size>1?20:0;if(auto){rotate(false);repaint()}};
 canvas.onpointermove=e=>{
  let p=points.get(e.pointerId);if(!p)return;
  let d=points.size>1?gap():0;points.set(e.pointerId,e);
  let dx=e.x-p.x,dy=e.y-p.y;travel+=abs(dx)+abs(dy);
  if(d)zoom(d/max(1,gap()));else move(dx,dy)
 };
 canvas.onpointerup=e=>{points.delete(e.pointerId);if(hiddenUI&&travel<6)clean(false)};
 canvas.onpointercancel=e=>points.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoom(exp(max(-.24,min(.24,e.deltaY*.0013))))};
 window.onkeydown=e=>{if($('dialog').open)return;
  switch(e.key){case 'Escape':clean(false);break;case 'ArrowRight':move(-17,0);break;case 'ArrowLeft':move(17,0);break;case 'ArrowUp':move(0,17);break;case 'ArrowDown':move(0,-17);break;case '+':case '=':zoom(.88);break;case '-':zoom(1.14)}
 };
 window.onresize=repaint
}
(async()=>{try{
 M=(await WebAssembly.instantiate(Uint8Array.from(atob(engine),c=>c.charCodeAt(0)),{})).instance.exports;
 data=new Float32Array(M.memory.buffer,38000000);colors=new Int32Array(M.memory.buffer,38000000);build();M.prepare(N);run()
}catch(e){$('#wait').textContent='模型加载失败，请在支持 WebAssembly 的浏览器中刷新重试。';console.error(e)}})();
