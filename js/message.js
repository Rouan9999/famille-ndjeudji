// Surprise message from Rouan: first visit only, once someone is properly into the site
import {$,store,sfx,buzz,burst,t,music,musicPlaying,pauseAll,RM} from './core.js?v=1798186014';
const CAP=[[.8,2.3,'Bonjour la famille !'],[2.3,5.1,'Si vous voyez cette vidéo, vous avez trouvé'],[5.1,9.3,'le créateur de ce website.'],[9.6,11.5,'Mon nom est Rouan Nandjou,'],[11.5,14.1,'Rouan Nandjou Lontsi.'],[14.2,17.6,'Et euh… Joyeux Noël !'],[17.8,20.4,'Merry Christmas à toute la famille !'],[20.5,21.7,'Je vous aime.'],[21.7,23.4,'Cadeaux, bisous.'],[23.4,26.3,'Happy New Year to my family from Cameroon,'],[26.4,29.9,'from anywhere in the world, France,'],[30,32.3,'anywhere in Africa. I love you guys.'],[32.4,34.1,'You guys are the best.'],[34.2,37.2,'If you guys want something like this to be done for your family,'],[37.4,41.6,'you know, text 256 337 0955'],[41.7,43.8,'and text me on WhatsApp.'],[43.8,47.7,'We can make something happen, something lovely for the family.'],[48.2,50.6,'Et oui, bisous !']];
const box=$('#msgBox'),v=$('#msgV'),cap=$('#msgC'),snd=$('#msgS');let shown=false,resume=false;
export function showMessage(){if(shown)return;shown=true;store.set('nj-msg',1);resume=musicPlaying();if(resume)music(false);pauseAll(true);
  v.poster='v/rouan.jpg';if(!v.src)v.src='v/rouan.mp4';v.currentTime=0;box.showModal();box.className='drop';sfx('whoosh');buzz([30,60,30]);
  const start=()=>{box.className='open';sfx('pop');sfx('star');buzz([40,40,80]);const r=box.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.4,{n:110,v:16,up:6});burst(r.left+r.width/2,r.top+r.height*.4,{n:30,v:10,snow:true});v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})}).finally(sound)};
  setTimeout(start,RM?50:1250)}
const sound=()=>{snd.hidden=!v.muted};
snd.onclick=()=>{v.muted=false;v.currentTime=0;v.play().catch(()=>{});sound()};
v.addEventListener('click',()=>{if(v.muted)snd.onclick();else v.paused?v.play():v.pause()});
let raf;const tick=()=>{const c=v.currentTime,k=CAP.find(x=>c>=x[0]&&c<x[1]);const s=k?k[2]:'';if(cap.textContent!==s){cap.textContent=s;cap.hidden=!s}$('#msgP').style.transform=`scaleX(${v.duration?c/v.duration:0})`;raf=requestAnimationFrame(tick)};
v.addEventListener('play',()=>{cancelAnimationFrame(raf);tick();box.classList.remove('end')});v.addEventListener('pause',()=>cancelAnimationFrame(raf));
v.addEventListener('ended',()=>{cap.hidden=true;box.classList.add('end')});
$('#msgR').onclick=()=>{v.currentTime=0;v.muted=false;v.play()};
const close=()=>{box.close()};$('#msgX').onclick=close;$('#msgG').onclick=close;
box.addEventListener('close',()=>{v.pause();shown=false;pauseAll(false);if(resume)music(true)});
$('#msgAgain').onclick=()=>showMessage();

// 50 to 90 seconds of real browsing, never in the middle of a game, a video, a drag or a page turn
let secs=0,last=0,seen=new Set,busyUntil=0,ready=document.readyState==='complete';addEventListener('load',()=>ready=true);
export const note=k=>seen.add(k);addEventListener('explored',e=>seen.add(e.detail));
for(const e of ['pointerdown','pointermove','scroll','keydown'])addEventListener(e,()=>{last=performance.now()},{passive:true,capture:true});
new MutationObserver(()=>{if($('#view').open)seen.add('v'+performance.now())}).observe($('#view'),{attributes:true,attributeFilter:['open']});
const calm=()=>performance.now()-last>900&&!document.querySelector('dialog[open]')&&$('#over').hidden!==true&&!(document.body.dataset.busy==='1')&&(!('busy' in document.body.dataset)||secs>130)&&![...document.querySelectorAll('video')].some(x=>!x.paused&&!x.muted);
if(!store.get('nj-msg',0)){const id=setInterval(()=>{if(!ready||document.hidden||!$('#frost').classList.contains('gone'))return;secs++;if(((secs>=50&&seen.size>=3)||secs>=90)&&calm()){clearInterval(id);showMessage()}},1000)}
if(location.hash==='#surprise')setTimeout(showMessage,900);
