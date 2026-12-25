// Shared helpers: language, sound, haptics, confetti, stars, photo viewer
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const pad=n=>String(n).padStart(2,'0');
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a);
export const PHOTOS=46, COLLAGES=14;
export const photo=i=>`p/${pad(i)}.webp`, collage=i=>`c/${pad(i)}.webp`;
export const VIDEOS=[['m1',9],['m2',13],['m3',11],['m4',14],['v1',14],['v2',4],['v3',7],['v4',5],['v5',7],['v6',28],['v7',6],['v8',14],['v9',25]].map(([n,s])=>({id:n,src:`v/${n}.mp4`,poster:`v/${n}.jpg`,sec:s}));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
export {store};

// language
let lang=store.get('nj-lang',(navigator.language||'en').startsWith('fr')?'fr':'en');
export const t=(en,fr)=>lang==='fr'?fr:en;
export function setLang(l){lang=l;store.set('nj-lang',l);document.documentElement.lang=l;for(const e of $$('[data-fr]')){e.dataset.en??=e.textContent;e.textContent=l==='fr'?e.dataset.fr:e.dataset.en}
  $('#lang').textContent=l==='fr'?'EN':'FR';$('#lang').setAttribute('aria-label',l==='fr'?'Switch to English':'Passer en français');dispatchEvent(new Event('langchange2'))}

// sound: a tiny music box and effects, all synthesised
let ac,master,musicOn=false;
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A;master=ac.createGain();master.gain.value=.5;master.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{});return ac}
function bell(f,at,len=1.6,g=.22){for(const [m,v] of [[1,1],[2.76,.28],[5.4,.1]]){const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*m;o.type='sine';e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g*v,at+.006);e.gain.exponentialRampToValueAtTime(.0004,at+len/m**.5);o.connect(e).connect(master);o.start(at);o.stop(at+len)}}
function noise(at,len,f,g,q=.8,to){const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const l=ac.createBiquadFilter(),e=ac.createGain();l.type='bandpass';l.frequency.setValueAtTime(f,at);if(to)l.frequency.exponentialRampToValueAtTime(to,at+len);l.Q.value=q;e.gain.setValueAtTime(g,at);e.gain.exponentialRampToValueAtTime(.0005,at+len);n.connect(l).connect(e).connect(master);n.start(at)}
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11}, hz=n=>261.63*2**(((N[n[0]]??0)+(n.includes('#')?1:0)+(n.includes('b')?-1:0))/12+(+n.at(-1)-4));
export function sfx(k){if(!audio())return;const n=ac.currentTime;
  if(k==='tap')bell(hz(['C6','E6','G6','A5'][Math.random()*4|0]),n,.9,.12);
  else if(k==='star')['C5','E5','G5','C6','E6'].forEach((x,i)=>bell(hz(x),n+i*.075,1.5,.16));
  else if(k==='pop'){noise(n,.22,900,.7,1,180);bell(hz('G5'),n+.04,.8,.15)}
  else if(k==='whoosh')noise(n,.8,300,.55,.7,2600);
  else if(k==='page'){noise(n,.26,2600,.28,.6,700);noise(n+.12,.12,1500,.16,.9)}
  else if(k==='snow')noise(n,.3,700,.3,.5,250);
  else if(k==='jump'){const o=ac.createOscillator(),e=ac.createGain();o.frequency.setValueAtTime(280,n);o.frequency.exponentialRampToValueAtTime(760,n+.16);e.gain.setValueAtTime(.16,n);e.gain.exponentialRampToValueAtTime(.001,n+.24);o.connect(e).connect(master);o.start(n);o.stop(n+.25)}
  else if(k==='bad'){const o=ac.createOscillator(),e=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(180,n);o.frequency.linearRampToValueAtTime(90,n+.25);e.gain.setValueAtTime(.3,n);e.gain.exponentialRampToValueAtTime(.001,n+.3);o.connect(e).connect(master);o.start(n);o.stop(n+.3)}
  else if(k==='grand')[['C4','G4','E5','C6'],['F4','A4','C5','F5'],['G4','B4','D5','G5'],['C4','E5','G5','C6','E6']].forEach((ch,i)=>ch.forEach((x,j)=>bell(hz(x),n+i*.42+j*.045,2.4,.14)))}
// Carols: on by default, from the first touch (phones allow no sound before that). They drop to half while a video has sound.
// An audio file rather than synthesised sound, because iPhones mute the latter when the ring switch is off.
const FULL=.6,AU='a/carols.mp3';let mu,fixed=false,live=false,duck=false,low=null,buf,fade=0;musicOn=true;
const snd=$('#snd');const paint=()=>snd.setAttribute('aria-pressed',musicOn&&live);paint();
// fetched straight away, so the very first tap has the whole song ready
const song=fetch(AU,{priority:'high'}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});song.catch(()=>{});
function make(){if(mu)return;mu=new Audio(AU);mu.loop=true;mu.preload='auto';mu.volume=FULL;fixed=Math.abs(mu.volume-FULL)>.01;let blob='';mu.addEventListener('error',()=>{if(blob&&mu.src===blob){mu.src=AU;if(musicOn&&!document.hidden)sync()}});song.then(b=>{if(mu.paused&&!live){blob=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));mu.src=blob}}).catch(()=>{})}
function ramp(to){clearInterval(fade);fade=setInterval(()=>{const d=to-mu.volume;if(Math.abs(d)<.03){mu.volume=to;clearInterval(fade)}else mu.volume=clamp(mu.volume+d*.25,0,1)},40)}
// iPhones ignore volume on audio elements, so there the quiet version is mixed by hand
async function quiet(at){if(!audio())return;const me=low={at,t:0,src:null};try{buf??=await song.then(b=>new Promise((y,n)=>ac.decodeAudioData(b.slice(0),y,n)))}catch{return}if(low!==me)return;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf;n.loop=true;g.gain.value=.5;n.connect(g).connect(ac.destination);n.start(0,at%buf.duration);me.src=n;me.t=ac.currentTime}
function unquiet(){if(!low)return;const l=low;low=null;if(l.src){try{l.src.stop()}catch{}mu.currentTime=(l.at+ac.currentTime-l.t)%buf.duration}}
function sync(){make();if(!musicOn||document.hidden){unquiet();mu.pause();return}
  if(duck&&fixed){if(!low){const at=mu.currentTime;mu.pause();if(live)quiet(at)}return}
  unquiet();if(!fixed)ramp(duck?FULL/2:FULL);if(mu.paused)return mu.play().then(()=>{live=true;arm(false);paint()}).catch(e=>{if(e.name==='NotAllowedError'){live=false;arm(true);paint()}})}
export function music(on){musicOn=on;paint();try{const a=navigator.audioSession,k=on?'playback':'auto';if(a&&a.type!==k)a.type=k}catch{}return sync()}
export const musicWanted=()=>musicOn;
export const musicPlaying=()=>musicOn&&live;
const WAKE=['touchend','pointerup','click','keydown'];function wake(e){if(live||!musicOn||e.target.closest?.('#snd'))return;music(true)}
function arm(on){for(const e of WAKE)(on?addEventListener:removeEventListener)(e,wake,true)}arm(true);
make();music(true);
document.addEventListener('visibilitychange',()=>{if(live)sync()});
// is any video on the page playing out loud?
function listen(){const d=[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.muted&&!v.ended);if(d!==duck){duck=d;if(live)sync()}else if(live&&musicOn&&!duck&&mu.paused&&!document.hidden)sync()}
for(const e of ['playing','pause','ended','volumechange'])document.addEventListener(e,()=>setTimeout(listen,30),true);setInterval(listen,900);
export const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};

// confetti and snow puffs share one overlay canvas that only runs when needed
const fx=$('#fx'),fc=fx.getContext('2d');let bits=[],run=false;
const CC=['#d5161f','#f0b93a','#1c7a40','#ffffff','#ff8b7d','#8f0d15'];
export function burst(x,y,o={}){if(RM)return;const n=o.n||46;for(let i=0;i<n;i++){const a=o.dir!=null?o.dir+rand(-.7,.7):rand(0,6.28),v=rand(2,o.v||11);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up??3),r:o.snow?rand(3,11):rand(4,9),c:o.snow?'#fff':CC[Math.random()*CC.length|0],a:rand(0,6),w:rand(-.3,.3),l:1,d:o.snow?rand(.016,.03):rand(.007,.014),s:o.snow})}if(!run){run=true;const d=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*d;fx.height=innerHeight*d;fc.setTransform(d,0,0,d,0,0);requestAnimationFrame(tick)}}
function tick(){fc.clearRect(0,0,innerWidth,innerHeight);bits=bits.filter(b=>(b.l-=b.d)>0&&b.y<innerHeight+30);for(const b of bits){b.vy+=b.s?.12:.24;b.vx*=.975;b.x+=b.vx;b.y+=b.vy;b.a+=b.w;fc.globalAlpha=Math.min(1,b.l*2);if(b.s){fc.fillStyle='rgba(150,180,205,.5)';fc.beginPath();fc.arc(b.x,b.y+1.5,b.r+.8,0,7);fc.fill();fc.fillStyle='#fff';fc.beginPath();fc.arc(b.x,b.y,b.r,0,7);fc.fill()}else{fc.save();fc.translate(b.x,b.y);fc.rotate(b.a);fc.fillStyle=b.c;fc.fillRect(-b.r/2,-b.r/2*Math.cos(b.a*2),b.r,b.r*.62*Math.cos(b.a*2)+1);fc.restore()}}fc.globalAlpha=1;if(bits.length)requestAnimationFrame(tick);else{run=false;fc.clearRect(0,0,innerWidth,innerHeight)}}

let tt;export function toast(m,ms=2600){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)}

// eight stars, one per activity
export const STARS=['home','tree','gifts','globe','films','game','card','album'];
let got=new Set(store.get('nj-stars',[]).filter(s=>STARS.includes(s)));
export const stars=()=>got;
export function earn(id){if(got.has(id))return;got.add(id);store.set('nj-stars',[...got]);sfx('star');buzz([20,40,20]);drawStars();if(!document.body.classList.contains('inalbum'))toast(got.size===STARS.length?t('All 8 stars. Merry Christmas!','Les 8 étoiles. Joyeux Noël !'):t(`Star ${got.size} of 8`,`Étoile ${got.size} sur 8`));if(got.size===STARS.length)dispatchEvent(new Event('allstars'))}
export function drawStars(){$('#stars').innerHTML=STARS.map(s=>`<svg class="${got.has(s)?'on':''}" aria-hidden="true"><use href="#star"/></svg>`).join('');$('#stars').setAttribute('aria-label',`${got.size}/8`);for(const a of $$('#dock a'))a.classList.toggle('got',got.has(a.hash.slice(1)))}

// run a loop only while its section is on screen and nothing covers it
const loops=[];let paused=false;
export function whileVisible(el,frame,o={}){const L={on:false,frame};let last=0;const f=n=>{L.raf=0;if(!L.on||paused||document.hidden)return;const dt=Math.min(.05,(n-last)/1000||.016);last=n;frame(dt,n);L.raf=requestAnimationFrame(f)};L.kick=()=>{if(L.on&&!paused&&!document.hidden&&!L.raf)L.raf=requestAnimationFrame(f)};new IntersectionObserver(([e])=>{L.on=e.isIntersecting;o.change?.(L.on);L.kick()},{rootMargin:o.margin||'0px',threshold:o.threshold||0}).observe(el);loops.push(L);return L}
export function pauseAll(p){if(!p&&document.body.classList.contains('inalbum'))return;paused=p;if(!p)loops.forEach(l=>l.kick())}
document.addEventListener('visibilitychange',()=>loops.forEach(l=>l.kick()));
export const near=(el,cb,m='900px')=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();cb()}},{rootMargin:m});io.observe(el)};
export async function bitmap(url){const r=await fetch(url);if(!r.ok)throw Error(url);const b=await r.blob();try{return await createImageBitmap(b)}catch{const i=new Image;i.src=URL.createObjectURL(b);await i.decode();return i}}
export function fit(cv,max=2){const r=cv.getBoundingClientRect(),d=Math.min(max,devicePixelRatio||1),w=Math.round((cv.clientWidth||r.width)*d),h=Math.round((cv.clientHeight||r.height)*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return d}

// viewer: items are {src, video?, poster?}
const V=$('#view'),R=$('#vr');let items=[],cur=0,nameOf,onClose;
export function openView(list,i,name,done){items=list;nameOf=name;onClose=done;R.innerHTML=list.map(()=>'<div></div>').join('');cur=i;V.showModal();pauseAll(true);R.style.scrollBehavior='auto';R.scrollLeft=i*R.clientWidth;fill();R.focus({preventScroll:true})}
function fill(){[...R.children].forEach((d,j)=>{const n=Math.abs(j-cur)<=1,m=items[j];if(n&&!d.firstChild){d.innerHTML=m.video?`<video playsinline controls loop preload="metadata"></video>`:'<img alt="">';const e=d.firstChild;if(m.poster)e.poster=m.poster;e.src=m.src;if(!m.video)e.alt=nameOf(j)}if(!n&&d.firstChild)d.innerHTML='';const v=d.querySelector('video');if(v)j===cur?v.play().catch(()=>{}):v.pause()});$('#vn').textContent=nameOf(cur);$('#vd').hidden=!items[cur].k;if(items[cur].k)dispatchEvent(new CustomEvent('prepitem',{detail:[items[cur].k]}));$('#vp').disabled=cur===0;$('#vx').disabled=cur===items.length-1}
R.addEventListener('scroll',()=>{const i=clamp(Math.round(R.scrollLeft/R.clientWidth),0,items.length-1);if(i!==cur){cur=i;fill()}},{passive:true});
const step=d=>{const i=clamp(cur+d,0,items.length-1);R.scrollTo({left:i*R.clientWidth,behavior:RM?'auto':'smooth'})};
$('#vp').onclick=()=>step(-1);$('#vx').onclick=()=>step(1);$('#vq').onclick=()=>V.close();$('#vd').onclick=()=>dispatchEvent(new CustomEvent('saveitem',{detail:[items[cur].k]}));
V.addEventListener('close',()=>{R.innerHTML='';pauseAll(false);onClose?.()});
V.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
let lt=0;R.addEventListener('click',e=>{if(e.target.tagName!=='IMG')return;const n=Date.now();if(n-lt<330){const r=e.target.getBoundingClientRect();e.target.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;e.target.classList.toggle('z')}lt=n});
export const openPhoto=i=>openView(Array.from({length:PHOTOS},(_,j)=>({src:photo(j+1),k:['p',j+1]})),i-1,j=>`Photo ${j+1}`);
export const openCollage=i=>openView(Array.from({length:COLLAGES},(_,j)=>({src:collage(j+1),k:['c',j+1]})),i-1,j=>`Collage ${j+1}`);
export function snowSprite(s=48){const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(226,239,249,1)');g.addColorStop(.42,'rgba(218,234,246,.92)');g.addColorStop(.75,'rgba(208,227,242,.4)');g.addColorStop(1,'rgba(205,225,241,0)');x.fillStyle=g;x.fillRect(0,0,s,s);return c}
