// Frosted window: wipe it with a finger, then the family jumps when tapped
import {$,RM,sfx,buzz,burst,earn,clamp,t,musicPlaying,musicWanted} from './core.js?v=1798187524';
const home=$('#home'),cv=$('#frost'),x=cv.getContext('2d'),fam=$('#fam');
// [file, left %, bottom %, width %, z, name, tilt]
const PEOPLE=[['fam-l',-4,61,30,0,-4],['fam-group',13,17,76,1,3],['k-A003',-1,0,46,3,-5],['fam-s2',47,-1,54,2,5]];
fam.innerHTML=PEOPLE.map(p=>`<button style="left:${p[1]}%;bottom:${p[2]}%;width:${p[3]}%;z-index:${p[4]};--r:${p[5]}deg" aria-label="Jump"><img src="img/${p[0]}.webp" alt=""></button>`).join('');
fam.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');sfx('jump');buzz(15);const r=b.getBoundingClientRect();setTimeout(()=>burst(r.left+r.width/2,r.bottom-r.height*.12,{snow:true,n:26,v:7}),430);$('#tapHint').classList.remove('on')});

let W,H,d,live=true,img,grid,GW=16,GH=26,last=null,cleared=0,brush;
function layout(){d=Math.min(1.5,devicePixelRatio||1);W=home.clientWidth;H=home.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);grid=new Uint8Array(GW*GH);cleared=0;x.globalCompositeOperation='source-over';x.fillStyle='#e6f0f8';x.fillRect(0,0,W,H);if(img){const s=Math.max(W/img.width,H/img.height);x.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s)}
  const R=clamp(Math.min(W,H)*.15,46,96);brush=document.createElement('canvas');brush.width=brush.height=R*2;const b=brush.getContext('2d'),g=b.createRadialGradient(R,R,R*.35,R,R,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.7,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,R*2,R*2);brush.R=R}
function dab(px,py,k=1){const R=brush.R*k;x.globalCompositeOperation='destination-out';x.drawImage(brush,px-R,py-R,R*2,R*2);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const cx=(i+.5)*W/GW,cy=(j+.5)*H/GH;if(!grid[j*GW+i]&&(cx-px)**2+(cy-py)**2<R*R*.6){grid[j*GW+i]=1;cleared++}}}
function line(a,b,k){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/14);for(let i=1;i<=n;i++)dab(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,k)}
// little drips run down from where you wiped
let drips=[];function drip(px,py){if(!RM&&Math.random()<.22&&drips.length<14)drips.push({x:px,y:py,l:40+Math.random()*130,v:.6+Math.random()*1.6})}
function dripTick(){if(!live)return;x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.55)';drips=drips.filter(p=>{p.y+=p.v;p.l-=p.v;p.x+=(Math.random()-.5)*.5;x.beginPath();x.arc(p.x,p.y,3.2,0,7);x.fill();return p.l>0&&p.y<H});requestAnimationFrame(dripTick)}
export function melt(quiet){if(!live)return;live=false;cv.classList.add('gone');$('#hint').classList.add('off');document.body.classList.remove('lock');setTimeout(()=>{cv.style.display='none';cv.width=cv.height=1},1300);if(!quiet){sfx('star');burst(innerWidth/2,innerHeight*.45,{n:70,v:14});earn('home');setTimeout(()=>$('#tapHint').classList.add('on'),900);setTimeout(()=>$('#tapHint').classList.remove('on'),7000)}}
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
let user=false,sn=0;
cv.addEventListener('pointerdown',e=>{user=true;cv.setPointerCapture(e.pointerId);last=pt(e);dab(...last);sfx('snow')});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons&&!last)last=null;if(!last){if(e.pointerType==='mouse'){last=pt(e);user=true}return}const p=pt(e);line(last,p);last=p;drip(...p);if(++sn%14===0){sfx('snow');buzz(4)}if(cleared/(GW*GH)>.4){if(e.pointerType==='touch'&&musicWanted()&&!musicPlaying())$('#hint').classList.add('go');else melt()}});
// a clean tap anywhere clears the window. Phones only allow sound after a tap, never after a wipe
let dn=[0,0];cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]});cv.addEventListener('click',e=>{if(Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<14)melt()});
cv.addEventListener('pointerup',()=>last=null);cv.addEventListener('pointerleave',()=>last=null);
$('#melt').onclick=()=>melt();addEventListener('meltnow',()=>melt(true));addEventListener('wheel',()=>scrollY>20&&melt(true),{passive:true});
// the first strokes wipe themselves so faces show straight away
function auto(){const P=[[.1,.47],[.86,.43],[.14,.56],[.9,.54],[.2,.65],[.74,.64]].map(([a,b],i)=>W>H?[W*(i%2?.95:.52),H*(.15+i*.085)]:[W*a,H*b]);if(RM){for(let i=1;i<P.length;i++)line(P[i-1],P[i],.8);return}let i=1,k=0,a=P[0];const st=()=>{if(!live||user||i>=P.length)return;k+=.085;const e=Math.min(1,k),q=[P[i-1][0]+(P[i][0]-P[i-1][0])*e,P[i-1][1]+(P[i][1]-P[i-1][1])*e+Math.sin(e*6)*8];line(a,q,.8);a=q;if(e===1){drip(...q);i++;k=0}requestAnimationFrame(st)};setTimeout(st,450)}
layout();img=new Image;img.onload=()=>{if(!live)return;layout();auto();dripTick()};img.src='img/frost.webp';
// Safari can run this before the styles are in, so the pane is measured again whenever its real size arrives
new ResizeObserver(()=>{if(live&&(Math.abs(home.clientWidth-W)>2||Math.abs(home.clientHeight-H)>2)){layout();if(!user)auto()}}).observe(home);
// paper layers shift with the pointer and scroll
if(!RM){addEventListener('pointermove',e=>{if(scrollY>innerHeight)return;home.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));home.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3))},{passive:true});addEventListener('scroll',()=>{if(scrollY<innerHeight*1.1)home.style.setProperty('--sy',(-scrollY*.18).toFixed(1))},{passive:true})}
for(const e of home.querySelectorAll('[data-z]'))e.style.setProperty('--z',e.dataset.z);
