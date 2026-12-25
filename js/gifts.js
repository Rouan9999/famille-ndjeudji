// Fourteen wrapped collages: tap anywhere on a gift, or drag the bow off
import {$,$$,COLLAGES,collage,openCollage,sfx,buzz,burst,earn,store,pad,rand} from './core.js?v=1798187274';
const P=n=>`repeating-linear-gradient(0deg,rgba(15,4,6,.5) 0 ${n}px,transparent ${n}px ${2*n}px),repeating-linear-gradient(90deg,rgba(15,4,6,.5) 0 ${n}px,transparent ${n}px ${2*n}px),#d5161f`;
const WR=['#ffffff','#fdfefe','radial-gradient(circle at 25% 30%,#dbe7ef 0 5px,transparent 6px) 0 0/44px 44px,radial-gradient(circle at 75% 80%,#dbe7ef 0 3px,transparent 4px) 0 0/44px 44px,#fff','repeating-linear-gradient(45deg,#fff 0 16px,#e8f1f7 16px 32px)','repeating-linear-gradient(90deg,#fff 0 22px,#eaf2f8 22px 30px)'];
const RB=[['linear-gradient(90deg,#a90f18,#e8363f 45%,#a90f18)','#d5161f',['#e02a33','#ab1019','#7c0810']],[P(7),'#a5121b',['#e02a33','#ab1019','#7c0810']],['linear-gradient(90deg,#123f28,#2b7f53 45%,#123f28)','#1c6b43',['#2b8558','#155035','#0b3220']],['linear-gradient(90deg,#9a6a16,#f2d078 45%,#9a6a16)','#d9a93e',['#f0cc72','#c18e2a','#875a10']]];
const style=i=>{const r=RB[i%4];return{w:WR[i%5],rb:r[0],rc:r[1],b:r[2]}};
let done=new Set(store.get('nj-gifts',[])),cur=1;
const st=$('#gstage'),row=$('#grow');
row.innerHTML=Array.from({length:COLLAGES},(_,i)=>{const s=style(i);return `<button data-i="${i+1}" style="--w:${s.w};--rc:${s.rc}" aria-label="${i+1}"></button>`}).join('');
function mark(){for(const b of row.children){const i=+b.dataset.i;b.setAttribute('aria-current',i===cur);if(done.has(i)&&!b.classList.contains('done')){b.classList.add('done');b.innerHTML=`<img loading="lazy" src="${collage(i)}" alt="">`}}const a=row.children[cur-1];row.scrollTo({left:a.offsetLeft-row.clientWidth/2+30,behavior:'smooth'})}
function show(i){cur=i;const s=style(i-1);st.innerHTML=`<div class="gift in" style="--w:${s.w};--rb:${s.rb};--b1:${s.b[0]};--b2:${s.b[1]};--b3:${s.b[2]};--t:${rand(-3,3).toFixed(1)}deg"><div class="body"><div class="rv"></div></div><button class="out" aria-label="Collage ${i}"><img src="${collage(i)}" alt="Collage ${i}"></button><div class="lid"><div class="rv"></div></div><button class="bow" aria-label="Open"><svg viewBox="0 0 400 400" aria-hidden="true"><use href="#bow" width="400" height="400"/></svg></button></div>`;
  const g=st.firstChild,bow=$('.bow',g),out=$('.out',g);let s0=null,opened=false;
  const open=(dx=60,dy=-120)=>{if(opened)return;opened=true;g.classList.remove('in');g.classList.add('open');bow.style.transform=`translate(${dx*4}px,${dy*4-60}px) rotate(${dx}deg)`;sfx('pop');setTimeout(()=>sfx('star'),260);buzz([15,30,40]);const r=g.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.25,{n:80,v:14,up:6});burst(r.left+r.width/2,r.top+r.height*.3,{n:16,v:7,snow:true});done.add(i);store.set('nj-gifts',[...done]);mark();earn('gifts')};
  bow.addEventListener('pointerdown',e=>{bow.setPointerCapture(e.pointerId);s0=[e.clientX,e.clientY];g.classList.remove('in');buzz(6)});
  bow.addEventListener('pointermove',e=>{if(!s0)return;const dx=e.clientX-s0[0],dy=e.clientY-s0[1],q=Math.hypot(dx,dy),k=q>0?Math.min(1,60/q+.35):1;bow.style.transform=`translate(${dx*k}px,${dy*k}px) rotate(${dx*.15}deg) scale(${1+q/900},${1+q/500})`;g.style.transform=`rotate(${dx*.03}deg)`;if(q>92){s0=null;g.style.transform='';open(dx,dy)}});
  const tap=()=>{if(opened||g.classList.contains('wob'))return;g.classList.add('wob');buzz([10,20,10]);setTimeout(()=>open(),240)};g.addEventListener('click',tap);
  const end=()=>{if(!s0)return;s0=null;g.style.transform='';if(!opened){bow.style.transition='transform .4s cubic-bezier(.2,2,.4,1)';bow.style.transform='';setTimeout(()=>bow.style.transition='',420)}};
  bow.addEventListener('pointerup',end);bow.addEventListener('pointercancel',end);
  out.onclick=()=>openCollage(i);mark()}
row.onclick=e=>{const b=e.target.closest('button');if(b){sfx('tap');show(+b.dataset.i)}};
// swipe the stage for the next gift
let sx=null;st.addEventListener('pointerdown',e=>{if(!e.target.closest('.bow'))sx=e.clientX});st.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>60){sfx('whoosh');show((cur-1+(e.clientX<sx?1:-1)+COLLAGES)%COLLAGES+1)}sx=null});
show(1);
