'use strict';
const $=q=>document.querySelector(q),canvas=$('#view'),ctx=canvas.getContext('2d',{alpha:false});
const scenes = [
  // Label, location, introduction, [center, azimuth, elevation, distance], minimum range, mesh, portrait distance, shadow span.
  ['祈年殿','天坛 · 祈谷坛','三重蓝瓦层层收起，金色宝顶直指长空。',[0,16,0,.29,.169,83],30,temple,119,125],
  ['天坛','天坛 · 南北坛域','沿丹陛桥向北望，圜丘、皇穹宇与祈年殿依次展开。',[0,0,162,.49,1.01,669],146,temple,785,660],
  ['天安门','皇城 · 外金水桥','七座石桥横跨金水河，桥北是五座券门与重檐城楼。',[0,13,14,.14,.17,130],55,tiananmen,223,191],
  ['太和殿','故宫 · 外朝','十一开间的金色大殿，坐落在三层汉白玉台基上。',[0,15,5,.32,.21,122],48,palace,212,185],
  ['故宫','紫禁城 · 鸟瞰','从午门向北，沿中轴线俯瞰外朝三大殿与内廷。',[0,0,-38,.34,1.06,1030],215,palace,1580,930]
];
let activeMesh;
let M,cam,index=0,dusk=0,auto=false,hiddenUI=false,queued=false,settle,last=0,travel=0;
function render(fast=false){
 let ratio=innerWidth/innerHeight,limit=fast?145000:Math.min(2180000,innerWidth*innerHeight*Math.min(2,devicePixelRatio)**2);
 let w=max(1,min(3000,round(Math.sqrt(limit*ratio)))),h=max(1,min(3000,round(w/ratio)));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let F=max(w*.815,h*1.06);
 M.draw(N,w,h,...cam,F,dusk,performance.now()*.00074);
 ctx.putImageData(new ImageData(new Uint8ClampedArray(M.memory.buffer,65536,w*h*4),w,h),0,0);
}
function repaint(){
 if(queued)return;queued=true;
 requestAnimationFrame(()=>{
  queued=false;
  if(auto){let t=performance.now();cam[3]+=min(.045,(t-last)*.000119);last=t}
  render(true);clearTimeout(settle);if(auto)repaint();else settle=setTimeout(()=>render(false),175)
 })
}
function choose(i) {
  rotate(false);
  index=i;
  const [label,region,description,pose,,makeScene,portraitDistance,span]=scenes[i];
  if(activeMesh!==makeScene){
    N=0;
    seed=118;
    makeScene();
    M.prepare(N);
    activeMesh=makeScene;
  }
  cam=pose.slice();
  const aspect=innerWidth/innerHeight;
  const portrait=Math.min(1,Math.max(0,(1.26-aspect)/.80));
  cam[5]+=(portraitDistance-cam[5])*portrait;
  if(aspect<.46)cam[5]*=.46/aspect;
  if(aspect>1.85)cam[5]*=aspect/1.85;
  if(portrait>.5 && i===1)cam[3]=.14;
  if(portrait>.5 && i===4)cam[3]=.12;
  M.bake(N,cam[0],cam[2],span);
  $('#district').textContent=region;
  $('h1').textContent=label;
  $('#desc').textContent=description;
  document.querySelectorAll('nav button').forEach((b,j)=>{
    b.classList.toggle('active',j===i);
    b.setAttribute('aria-pressed',j===i);
  });
  render();
}
function zoom(f){cam[5]=max(scenes[index][4],min(index===4?2600:index===1?1600:390,cam[5]*f));repaint()}
function move(dx,dy){cam[3]-=dx*.006;cam[4]=max(.055,min(1.54,cam[4]+dy*.005));repaint()}
const svg=s=>'<svg viewBox="0 0 24 24">'+s+'</svg>';
function light(){
 $('#light').innerHTML=svg(dusk?'<path d="M21 12A9 9 0 1 1 12 3A7 7 0 0 0 21 12Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>')+'<span>'+(dusk?'暮色':'日景')+'</span>'
}
function rotate(v){
 auto=v;last=performance.now();let b=$('#tour');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.innerHTML=svg(v?'<path d="M8 5V19M16 5V19" stroke-width="3"/>':'<path d="M6 8c-6 2-5 8 6 8s13-7 3-9M7 4v6H1"/><circle cx="12" cy="11" r="2"/>')+'<span>'+(v?'暂停环绕':'自动环绕')+'</span>';
 if(v)repaint()
}
function clean(v){hiddenUI=v;for(let e of document.querySelectorAll('header,footer,article,aside,.veil'))e.style.display=v?'none':''}
function run(){
 scenes.forEach(([label],i)=>{
   const button=document.createElement('button');
   button.textContent=label;
   button.onclick=()=>choose(i);
   $('nav').append(button);
 });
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
 window.onresize=()=>choose(index)
}
(async()=>{try{
 M=(await WebAssembly.instantiate(Uint8Array.from(atob(engine),c=>c.charCodeAt(0)),{})).instance.exports;
 data=new Float32Array(M.memory.buffer,38000000);colors=new Int32Array(M.memory.buffer,38000000);run()
}catch(e){$('#wait').textContent='模型加载失败，请在支持 WebAssembly 的浏览器中刷新重试。';console.error(e)}})();
