// Snow globe: the glass follows your hand on a spring, the snow keeps the momentum, a hard shake swaps who is inside
import {$,RM,sfx,buzz,earn,whileVisible,fit,rand,clamp,lerp,bitmap,snowSprite,near} from './core.js?v=1798187274';
const cv=$('#globeC'),x=cv.getContext('2d'),WHO=['k-A084','k-B104','k-A037','k-A027','k-A053','k-A075','k-B093','k-A003','k-A077','k-A020'];
let ims={},cur=0,next=null,fade=1,white=0,W=0,H=0,R=100,cx=0,cy=0,o={x:0,y:0,vx:0,vy:0,tx:0,ty:0,a:0},drag=null,E=0,S=[],sp=snowSprite(24),shakes=0;
const get=k=>ims[k]??=(bitmap(`img/${k}.webp`).then(b=>ims[k]=b),null);
function size(){fit(cv,2);W=cv.clientWidth;H=cv.clientHeight;R=Math.min(W*.42,H*.38);cx=W/2;cy=H*.43}
const n=innerWidth<700?230:380;for(let i=0;i<n;i++){const a=rand(0,6.28),r=Math.sqrt(Math.random())*.93;S.push({x:Math.cos(a)*r,y:.55+Math.random()*.35,vx:0,vy:0,r:rand(.008,.024),p:rand(0,6)})}
const kick=(ax,ay,m)=>{for(const f of S){const s=rand(.3,1);f.vx+=ax*s*m+rand(-.5,.5)*m*.05;f.vy+=ay*s*m-Math.abs(ax)*m*.5*s}};
function whiteout(){if(next!=null)return;next=(cur+1)%WHO.length;get(WHO[next]);white=0;sfx('whoosh');buzz([30,20,30]);if(++shakes>=1)earn('globe')}
cv.addEventListener('pointerdown',e=>{if(Math.hypot(e.offsetX-cx,e.offsetY-cy)>R*1.6)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX-o.tx,e.clientY-o.ty];buzz(8)});
cv.addEventListener('pointermove',e=>{if(!drag)return;o.tx=clamp(e.clientX-drag[0],-W*.3,W*.3);o.ty=clamp(e.clientY-drag[1],-H*.16,H*.2)});
const up=()=>{drag=null;o.tx=o.ty=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
$('#shake').onclick=()=>{let k=0;const id=setInterval(()=>{o.tx=(k%2?1:-1)*W*.16;o.ty=rand(-20,10);if(++k>7){clearInterval(id);o.tx=o.ty=0}},85);sfx('snow')};
function frame(dt,now){if(!W||W!==cv.clientWidth)size();const st=dt*60;
  const px=o.vx,py=o.vy;o.vx+=((o.tx-o.x)*.16-o.vx*.24)*st;o.vy+=((o.ty-o.y)*.16-o.vy*.24)*st;o.x+=o.vx*st;o.y+=o.vy*st;o.a=lerp(o.a,clamp(o.vx*.012,-.35,.35),.2);
  const ax=o.vx-px,ay=o.vy-py,mag=Math.hypot(ax,ay);E=E*.965+mag;if(mag>1.2)kick(-ax/R,-ay/R,.55);if(E>95&&next==null)whiteout();
  if(next!=null){white=Math.min(1.25,white+.035*st);if(white>=1.2&&ims[WHO[next]]){cur=next;next=null;kick(0,-1,.03)}}else white=Math.max(0,white-.014*st);
  const d=cv.width/W;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  x.fillStyle='rgba(90,125,155,.22)';x.beginPath();x.ellipse(cx+o.x*.6,cy+R*1.62,R*1.05,R*.13,0,0,7);x.fill();
  x.save();x.translate(cx+o.x,cy+o.y);x.rotate(o.a);
  x.save();x.beginPath();x.arc(0,0,R,0,7);x.clip();let g=x.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#bcd8ee');g.addColorStop(.7,'#eef7fc');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);
  // paper trees behind
  for(const [tx,s] of [[-.68,.62],[-.42,.42],[.66,.66],[.4,.4]]){const h=R*s,b=R*.6,q=tx*R+o.vx*-.35;x.fillStyle='#fff';x.beginPath();x.moveTo(q,b-h*1.5);x.lineTo(q-h*.42,b);x.lineTo(q,b);x.fill();x.fillStyle='#d5e2ec';x.beginPath();x.moveTo(q,b-h*1.5);x.lineTo(q+h*.42,b);x.lineTo(q,b);x.fill()}
  x.fillStyle='#fff';x.beginPath();x.ellipse(0,R*.98,R*1.2,R*.5,0,0,7);x.fill();
  const im=get(WHO[cur]);if(im){const s=Math.min(R*1.34/im.height,R*1.5/im.width),w=im.width*s,h=im.height*s,sq=1-clamp(Math.abs(o.vy)*.004,0,.06);x.save();x.translate(-o.vx*.5,R*.74);x.rotate(-o.a*.7+Math.sin(now/900)*.012);x.drawImage(im,-w/2,-h*sq,w,h*sq);x.restore()}
  x.fillStyle='#fff';x.beginPath();x.ellipse(-R*.3,R*1.12,R*.95,R*.42,0,0,7);x.ellipse(R*.5,R*1.13,R*.8,R*.4,0,0,7);x.fill();
  for(const f of S){f.vy+=.00022*st;f.vx*=.975;f.vy*=.975;const sw=Math.sin(now/700+f.p)*.0009;f.x+=(f.vx+sw)*st;f.y+=f.vy*st;const q=Math.hypot(f.x,f.y);if(q>.96){const nx=f.x/q,ny=f.y/q,v=f.vx*nx+f.vy*ny;f.x=nx*.96;f.y=ny*.96;if(v>0){f.vx-=1.5*v*nx;f.vy-=1.5*v*ny}}const fl=.68+Math.cos(f.x*2)*.1;if(f.y>fl&&Math.abs(f.vy)<.02&&f.vy>0){f.y=fl+.02;f.vy=0;f.vx*=.7}const s=f.r*R*2.4;x.drawImage(sp,f.x*R-s/2,f.y*R-s/2,s,s)}
  if(white>0){x.fillStyle=`rgba(255,255,255,${Math.min(1,white)})`;x.fillRect(-R,-R,2*R,2*R)}
  g=x.createRadialGradient(-R*.2,-R*.25,R*.5,0,0,R);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(190,215,235,.10)');g.addColorStop(1,'rgba(110,150,185,.55)');x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);
  x.restore();
  x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=R*.03;x.beginPath();x.arc(0,0,R,0,7);x.stroke();x.strokeStyle='rgba(120,155,185,.5)';x.lineWidth=1.5;x.beginPath();x.arc(0,0,R*1.018,0,7);x.stroke();
  x.fillStyle='rgba(255,255,255,.62)';x.save();x.rotate(-.75);x.beginPath();x.ellipse(0,-R*.8,R*.36,R*.085,0,0,7);x.fill();x.restore();x.beginPath();x.arc(R*.62,R*.52,R*.05,0,7);x.fill();
  // red and brass base
  const b=R*.86,bt=R*.74,bh=R*.52;g=x.createLinearGradient(-b,0,b,0);for(const [k,c] of [[0,'#7c0810'],[.25,'#d5161f'],[.42,'#f0545c'],[.6,'#c2121b'],[1,'#6d070e']])g.addColorStop(k,c);x.fillStyle=g;x.beginPath();x.moveTo(-bt,R*.86);x.lineTo(bt,R*.86);x.lineTo(b,R*.86+bh);x.lineTo(-b,R*.86+bh);x.fill();
  g=x.createLinearGradient(-b,0,b,0);for(const [k,c] of [[0,'#8a5a14'],[.3,'#fff0bd'],[.5,'#d39d2f'],[.75,'#f3da8c'],[1,'#8a5a14']])g.addColorStop(k,c);x.fillStyle=g;x.beginPath();x.roundRect(-bt*1.05,R*.82,bt*2.1,R*.075,9);x.roundRect(-b*1.05,R*.82+bh,b*2.1,R*.08,9);x.fill();
  x.fillStyle='#ffe9ae';x.font=`800 ${R*.172}px "Sansita Swashed",serif`;x.textAlign='center';x.fillText('Famille Ndjeudji',0,R*1.21);x.restore()}
near($('#globe'),()=>{size();get(WHO[0]);get(WHO[1]);whileVisible(cv,frame,{change:v=>{if(v&&!RM)kick(0,-1,.035)}})});
addEventListener('resize',size);
