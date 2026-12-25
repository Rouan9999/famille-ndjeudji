// Video reel: the centred clip plays by itself, tap for sound
import {$,VIDEOS,sfx,buzz,earn,t,near,RM} from './core.js?v=1798186477';
const r=$('#reel');r.innerHTML=VIDEOS.map((v,i)=>`<button class="vid" aria-label="Video ${i+1}"><video muted loop playsinline preload="none" poster="${v.poster}"></video><span></span></button>`).join('');
let cur=-1,on=false,sound=false,n=0;const lab=()=>[...r.children].forEach((b,i)=>b.lastChild.textContent=i===cur&&sound?t('Sound on','Son activé'):t('Tap for sound','Touche pour le son'));
function pick(){const m=r.scrollLeft+r.clientWidth/2;let b=0,q=1e9;[...r.children].forEach((e,i)=>{const d=Math.abs(e.offsetLeft+e.offsetWidth/2-m);if(d<q){q=d;b=i}});if(b!==cur){cur=b;sound=false;if(++n>3)earn('films')}play()}
function play(){[...r.children].forEach((e,i)=>{const v=e.firstChild;e.classList.toggle('on',i===cur);if(i===cur&&on){if(!v.src)v.src=VIDEOS[i].src;v.muted=!sound;v.play().catch(()=>{})}else{v.pause();v.muted=true;if(Math.abs(i-cur)>2&&v.src){v.removeAttribute('src');v.load()}}});lab()}
let to;r.addEventListener('scroll',()=>{clearTimeout(to);to=setTimeout(pick,90)},{passive:true});
const go=i=>{const e=r.children[i];if(e)r.scrollTo({left:e.offsetLeft+e.offsetWidth/2-r.clientWidth/2,behavior:RM?'auto':'smooth'})};
r.onclick=e=>{const b=e.target.closest('.vid');if(!b)return;const i=[...r.children].indexOf(b);if(i!==cur){go(i);return}sound=!sound;buzz(8);play();if(sound)earn('films')};
$('#fPrev').onclick=()=>{sfx('tap');go(cur-1)};$('#fNext').onclick=()=>{sfx('tap');go(cur+1)};
new IntersectionObserver(([e])=>{on=e.isIntersecting;if(cur<0)pick();else play()},{threshold:.35}).observe(r);
addEventListener('langchange2',lab);addEventListener('albumopen',()=>{on=false;play()});
