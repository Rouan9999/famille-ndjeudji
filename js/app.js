import {$,$$,setLang,t,music,musicPlaying,sfx,buzz,RM,drawStars,whileVisible,fit,rand,near,snowSprite,burst,toast,store} from './core.js?v=1798188273';
import './hero.js?v=1798188273'; import './gifts.js?v=1798188273'; import './globe.js?v=1798188273'; import './films.js?v=1798188273'; import './game.js?v=1798188273'; import './card.js?v=1798188273'; import './rain.js?v=1798188273'; import './keep.js?v=1798188273'; import './message.js?v=1798188273';

// dock
const SEC=[['home','Home','Accueil','home'],['tree','Tree','Sapin','tree'],['gifts','Gifts','Cadeaux','gift'],['globe','Snow globe','Boule à neige','globe'],['films','Videos','Vidéos','film'],['game','Game','Jeu','game'],['card','Card','Carte','card'],['keep','Save the pictures','Garder les images','save'],['rain','Photo storm','Pluie de photos','rain']];
const dock=$('#dock');dock.innerHTML=SEC.map(s=>`<a href="#${s[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${s[3]}"/></svg></a>`).join('');
const names=()=>SEC.forEach((s,i)=>{dock.children[i].setAttribute('aria-label',t(s[1],s[2]));dock.children[i].title=t(s[1],s[2])});
addEventListener('langchange2',names);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)for(const a of dock.children)a.classList.toggle('on',a.hash==='#'+(e.target.id==='book'?'home':e.target.id))}),{rootMargin:'-49% 0px -49% 0px'});
$$('main>section').forEach(s=>io.observe(s));
dock.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();sfx('tap');buzz(8);if(a.hash!=='#home')dispatchEvent(new Event('meltnow'));$(a.hash).scrollIntoView({behavior:RM?'auto':'smooth'})});

$('#lang').onclick=()=>setLang(document.documentElement.lang==='fr'?'en':'fr');
$('#snd').onclick=()=>music(!musicPlaying());
setLang(store.get('nj-lang',(navigator.language||'en').startsWith('fr')?'fr':'en'));names();drawStars();

// the 3D parts load only when they are about to be needed
near($('#tree'),()=>import('./tree.js?v=1798188273'),'1200px');
let albumMod;const loadAlbum=()=>albumMod??=import('./album.js?v=1798188273');
$('#toAlbum').addEventListener('pointerenter',loadAlbum,{once:true});
$('#toAlbum').onclick=async()=>{sfx('whoosh');buzz([10,30,10]);(await loadAlbum()).openAlbum()};
const idle=window.requestIdleCallback||(f=>setTimeout(f,1));addEventListener('load',()=>setTimeout(()=>idle(async()=>{try{(await loadAlbum()).warm()}catch{}}),700));
if(location.hash==='#album')loadAlbum().then(m=>m.openAlbum());

// falling snow over everything: drifts with scroll speed, scatters away from the finger
if(!RM){const c=$('#snow'),x=c.getContext('2d'),sp=snowSprite(),n=innerWidth<700?34:60;let F=[],W,H,sy=scrollY,g={x:-999,y:-999,v:0};
  const size=()=>{fit(c,1.5);W=innerWidth;H=innerHeight};size();new ResizeObserver(size).observe(c);
  F=Array.from({length:n},()=>({x:rand(0,W),y:rand(0,H),r:rand(3,9),p:rand(0,6),vx:0,vy:0}));
  addEventListener('pointermove',e=>{g={x:e.clientX,y:e.clientY,v:1}},{passive:true});
  whileVisible(document.body,(dt,now)=>{const d=c.width/W,ds=scrollY-sy;sy=scrollY;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);g.v*=.94;for(const f of F){const dx=f.x-g.x,dy=f.y-g.y,q=dx*dx+dy*dy;if(q<8100&&g.v>.1){const m=g.v*(1-q/8100)*2.2,l=Math.sqrt(q)||1;f.vx+=dx/l*m;f.vy+=dy/l*m}f.vx*=.93;f.vy*=.93;f.x+=Math.sin(now/1400+f.p)*.35*f.r/5+f.vx;f.y+=f.r*.13+f.vy-ds*.12*f.r/6;if(f.y>H+12){f.y=-12;f.x=rand(0,W)}if(f.y<-14)f.y=H+10;if(f.x<-14)f.x=W+10;if(f.x>W+14)f.x=-10;const s=f.r*2;x.drawImage(sp,f.x-s/2,f.y-s/2,s,s)}});}
addEventListener('allstars',()=>{let k=0;const id=setInterval(()=>{burst(rand(.15,.85)*innerWidth,rand(.2,.55)*innerHeight,{n:60,v:13});sfx('pop');if(++k>6)clearInterval(id)},380);sfx('grand')});
