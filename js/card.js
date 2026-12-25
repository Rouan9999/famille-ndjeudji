// Card maker: one canvas, stickers you drag, pinch and turn, saved as a picture
import {$,PHOTOS,photo,pad,bitmap,sfx,buzz,earn,clamp,near,t,burst} from './core.js?v=1798186477';
const cv=$('#cardC'),x=cv.getContext('2d'),W=1080,H=1350,cache={};let bg=null,bgi=1,items=[],sel=null,ready=false;
const BG=[1,4,6,12,19,23,25,31,38,40,45,46],ST=['hat','holly','gstar','flake','ball','ballg','b-m','b-d','b-e','b-c','b-s','b-y','b-l','k-A075','k-A035','k-A005','k-A084','k-B104'];
const load=u=>cache[u]??=bitmap(u);
$('#bgs').innerHTML=BG.map(i=>`<button data-b="${i}" aria-pressed="${i===bgi}" aria-label="Photo ${i}"><img loading="lazy" src="${photo(i)}" alt=""></button>`).join('');
$('#stk').innerHTML=ST.map(s=>`<button data-s="${s}" aria-label="Sticker"><img loading="lazy" src="img/${s}.webp" alt=""></button>`).join('');
async function setBg(i){bgi=i;for(const b of $('#bgs').children)b.setAttribute('aria-pressed',+b.dataset.b===i);bg=await load(photo(i));draw()}
async function add(s,px=W/2,py=H*.4,sc=1,r=0){const im=await load(`img/${s}.webp`);const it={im,x:px,y:py,s:sc*(s[0]==='k'?520:s[0]==='b'&&s[1]==='-'?400:290)/Math.max(im.width,im.height),r};items.push(it);return it}
function draw(clean){x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,W,H);const m=46,bh=1090;if(bg){const s=Math.max((W-2*m)/bg.width,bh/bg.height);x.save();x.beginPath();x.rect(m,m,W-2*m,bh);x.clip();x.drawImage(bg,W/2-bg.width*s/2,m+(bh-bg.height*s)*.35,bg.width*s,bg.height*s);x.restore()}
  // plaid edge
  x.save();x.beginPath();x.rect(0,0,W,H);x.rect(W-22,22,-(W-44),H-44);x.clip('evenodd');x.fillStyle='#d5161f';x.fillRect(0,0,W,H);x.fillStyle='rgba(20,4,6,.5)';for(let i=0;i<W;i+=44)x.fillRect(i,0,22,H);for(let i=0;i<H;i+=44)x.fillRect(0,i,W,22);x.restore();
  const msg=$('#msg').value||' ';let fs=108;x.font=`900 ${fs}px "Sansita Swashed",serif`;while(x.measureText(msg).width>W-150&&fs>40){fs-=4;x.font=`900 ${fs}px "Sansita Swashed",serif`}x.textAlign='center';x.textBaseline='middle';x.fillStyle='#b5121b';x.fillText(msg,W/2,1206);x.font='600 30px Figtree,sans-serif';x.fillStyle='#14492f';x.fillText('Famille Ndjeudji, 2026',W/2,1288);
  for(const i of items){x.save();x.translate(i.x,i.y);x.rotate(i.r);x.scale(i.s,i.s);x.drawImage(i.im,-i.im.width/2,-i.im.height/2);if(i===sel&&!clean){x.lineWidth=5/i.s;x.strokeStyle='#d5161f';x.setLineDash([18/i.s,12/i.s]);x.strokeRect(-i.im.width/2,-i.im.height/2,i.im.width,i.im.height)}x.restore()}$('#sel').classList.toggle('on',!!sel)}
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const hit=p=>[...items].reverse().find(i=>{const dx=p[0]-i.x,dy=p[1]-i.y,c=Math.cos(-i.r),s=Math.sin(-i.r),k=Math.max(60/i.s,0);return Math.abs(dx*c-dy*s)/i.s<Math.max(i.im.width/2,k)&&Math.abs(dx*s+dy*c)/i.s<Math.max(i.im.height/2,k)});
const P=new Map();let g=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p=pt(e);P.set(e.pointerId,p);if(P.size===1){const h=hit(p);sel=h||null;if(h){items.splice(items.indexOf(h),1);items.push(h);buzz(6)}}if(sel&&P.size===2){const [a,b]=[...P.values()];g={d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0]),s:sel.s,r:sel.r}}draw()});
cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const p=pt(e),q=P.get(e.pointerId);P.set(e.pointerId,p);if(!sel)return;if(P.size===1){sel.x+=p[0]-q[0];sel.y+=p[1]-q[1]}else if(g){const [a,b]=[...P.values()];sel.s=clamp(g.s*Math.hypot(a[0]-b[0],a[1]-b[1])/g.d,.12,4);sel.r=g.r+Math.atan2(b[1]-a[1],b[0]-a[0])-g.a;sel.x+=(p[0]-q[0])/2;sel.y+=(p[1]-q[1])/2}draw()});
const up=e=>{P.delete(e.pointerId);if(P.size<2)g=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(!sel)return;e.preventDefault();e.shiftKey?sel.r+=e.deltaY*.002:sel.s=clamp(sel.s*(1-e.deltaY*.001),.12,4);draw()},{passive:false});
$('#sel').onclick=e=>{const a=e.target.dataset.a;if(!a||!sel)return;if(a==='more')sel.s*=1.15;if(a==='less')sel.s/=1.15;if(a==='rot')sel.r+=.26;if(a==='del'){items.splice(items.indexOf(sel),1);sel=null}sfx('tap');draw()};
$('#bgs').onclick=e=>{const b=e.target.closest('button');if(b){sfx('tap');setBg(+b.dataset.b)}};
$('#stk').onclick=async e=>{const b=e.target.closest('button');if(!b)return;sfx('pop');buzz(10);sel=await add(b.dataset.s,W/2+(Math.random()-.5)*300,H*.38+(Math.random()-.5)*300,1,(Math.random()-.5)*.4);draw()};
$('#msg').oninput=()=>draw();
const quick=ms=>new Promise(r=>setTimeout(()=>r(null),ms));let dl;
$('#saveCard').onclick=async()=>{sel=null;draw(true);sfx('star');earn('card');const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.93));if(!blob)return;dl??=window.claude?.use?.('downloads')??Promise.resolve(null);const d=await Promise.race([dl,quick(1500)]);if(d)try{await d.save({filename:'Famille Ndjeudji.jpg',data:blob});return}catch{}const i=$('#savedI');if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(blob);$('#saved').showModal()};
$('#savedX').onclick=()=>$('#saved').close();
near($('#card'),async()=>{await document.fonts.load('900 60px "Sansita Swashed"').catch(()=>{});await add('holly',150,130,1.05,-.5);await add('hat',890,150,.95,.35);await setBg(1)});
