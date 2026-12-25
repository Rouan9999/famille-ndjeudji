// Peekaboo: catch faces popping out of the snow for thirty seconds
import {$,$$,sfx,buzz,burst,earn,t,store,rand} from './core.js?v=1798187274';
const H=$('#holes'),F=['b-d','b-m','b-s','b-e','b-c','b-y','b-l'],pos=[];
for(let r=0;r<3;r++)for(let c=0;c<3;c++)pos.push([c*33.33+(r%2?0:0),16+r*27.5]);
H.innerHTML=[0,1,2].map(r=>pos.slice(r*3,r*3+3).map((p,i)=>`<button class="hole" tabindex="-1" style="left:${p[0]}%;top:${p[1]}%" data-i="${r*3+i}"><img alt="" src=""></button>`).join('')+`<svg class="bank" style="top:${16+r*27.5+24.5}%" viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 26Q40 4 90 20T200 16T310 18T400 22V60H0z"/></svg>`).join('');
const holes=$$('.hole',H);let on=false,score=0,best=store.get('nj-best',0),end=0,st=[];$('#gb').textContent=best;
for(const f of [...F,'coal','gstar']){const i=new Image;i.src=`img/${f}.webp`}
const RANK=[[0,'Little elf','Petit lutin'],[12,'Head elf','Lutin en chef'],[22,'Turbo reindeer','Renne turbo'],[34,'Santa himself','Le Père Noël']];
function pop(){if(!on)return;const left=end-performance.now();if(left<=0)return stop();const free=holes.filter((_,i)=>!st[i]);if(free.length>3){const h=free[Math.random()*free.length|0],i=+h.dataset.i,q=Math.random(),k=q<.14?'coal':q<.22?'gstar':F[Math.random()*F.length|0];h.firstChild.src=`img/${k}.webp`;h.classList.remove('hit');h.classList.add('up');const life=lerp2(left);st[i]={k,to:setTimeout(()=>{h.classList.remove('up');st[i]=null},life)}}setTimeout(pop,Math.max(230,lerp2(left)*.42))}
const lerp2=l=>560+l/30000*640;
H.addEventListener('pointerdown',e=>{const h=e.target.closest('.hole');if(!h||!on)return;const i=+h.dataset.i,s=st[i];if(!s||s.hit)return;s.hit=true;clearTimeout(s.to);h.classList.remove('up');h.classList.add('hit');setTimeout(()=>st[i]=null,240);const r=h.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height*.6;if(s.k==='coal'){score=Math.max(0,score-3);sfx('bad');buzz(120);burst(X,Y,{n:10,v:5,snow:true})}else{score+=s.k==='gstar'?5:1;sfx(s.k==='gstar'?'star':'tap');buzz(14);burst(X,Y,{n:s.k==='gstar'?34:10,v:8});burst(X,Y,{n:14,v:7,snow:true})}$('#gs').textContent=score});
function bar(){if(!on)return;$('#gt').style.transform=`scaleX(${Math.max(0,(end-performance.now())/30000)})`;requestAnimationFrame(bar)}
function stop(){on=false;st.forEach(s=>s&&clearTimeout(s.to));st=[];holes.forEach(h=>h.classList.remove('up'));const rec=score>best;if(rec){best=score;store.set('nj-best',best);$('#gb').textContent=best}const k=RANK.filter(r=>score>=r[0]).pop();$('#rank').textContent=`${score} ${t('points','points')}. ${t(k[1],k[2])}!`;$('#over').hidden=false;$('#play').textContent=t('Play again','Rejouer');sfx('star');if(rec)burst(innerWidth/2,innerHeight/2,{n:80,v:13});if(score>=5)earn('game')}
$('#play').onclick=()=>{score=0;$('#gs').textContent=0;$('#over').hidden=true;on=true;end=performance.now()+30000;bar();setTimeout(pop,350)};
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&on)stop()}).observe($('#field'));
