// The green book: sits on the page under the title, or fills the screen after a Christmas transition. One tap unwraps it
import * as T from './three.module.min.js?v=1798186014';
import {$,$$,clamp,lerp,rand,t,sfx,buzz,burst,earn,RM,music,musicPlaying,pauseAll,openPhoto,openCollage,VIDEOS,bitmap} from './core.js?v=1798186014';
import {PAGES,CH,PW,PH,VR,drawPage,drawCover,plaid} from './pages.js?v=1798186014';
const A=$('#album'),cv=$('#bookC'),AR=PH/PW;let R,S,C,ready=null,state='wrapped',open=false,full=false,vis=false,back=0,slid=0,worse=0,slow=0,W,H,wide=false,raf=0,last=0;
let leaves=[],k=0,cover={p:0,v:0,t:0},bow={x:0,y:0,o:1,fly:0},tilt=[0,0],tt=[0,0],anim=0,play=0,flips=0,quiet=0;

// ---------- transition: pine branches rush in from every side, ornaments bounce on, then it all parts
let pine,snowy;const orn={};
async function wipe(mid,white){const c=$('#wipe'),x=c.getContext('2d');document.body.dataset.busy=1;[pine,snowy]=await Promise.all([pine??bitmap('img/pine.webp'),snowy??bitmap('img/branch.webp')]);for(const n of ['ball','ballg','gstar','flake','holly'])orn[n]??=await bitmap(`img/${n}.webp`);
  if(RM){await mid();delete document.body.dataset.busy;return}
  const w=c.width=innerWidth,h=c.height=innerHeight;c.style.display='block';const sz=clamp(Math.max(w,h)*.34,230,440),im=white?snowy:pine,B=[],cx=w/2,cy=h/2,st=sz*.4;
  for(let Y=-st*.3;Y<h+st;Y+=st)for(let X=-st*.3;X<w+st;X+=st){const px=X+rand(-20,20),py=Y+rand(-20,20),a=Math.atan2(py-cy,px-cx),d=Math.hypot(px-cx,py-cy);B.push({px,py,a,rot:a+Math.PI+rand(-.6,.6),s:sz*rand(.85,1.25),d:(1-d/Math.hypot(cx,cy))*.34+rand(0,.08),far:Math.max(w,h)*.95+sz})}
  B.sort(()=>Math.random()-.5);const O=Array.from({length:w<700?20:34},()=>({x:rand(0,w),y:rand(0,h),n:Object.keys(orn)[Math.random()*5|0],s:rand(54,120),d:rand(.42,.8),r:rand(-.5,.5)}));
  const back=q=>{const c1=1.4;return 1+(c1+1)*(q-1)**3+c1*(q-1)**2};let t0=performance.now(),half=false,go=0;sfx('whoosh');setTimeout(()=>sfx('grand'),420);buzz([20,40,20,40,60]);
  await new Promise(done=>{const f=async n=>{const s=(n-t0)/1000;x.clearRect(0,0,w,h);const out=go?clamp((n-go)/950,0,1):0,e=out*out*(3-2*out);x.fillStyle=white?'#eef5fa':'#0c2c1c';x.globalAlpha=go?Math.max(0,1-out*3):clamp((s-.45)*4,0,1);x.fillRect(0,0,w,h);x.globalAlpha=1;
    for(const b of B){const q=back(clamp((s-b.d)/.62,0,1)),dd=b.far*(1-q)+b.far*e;if(s<b.d)continue;x.save();x.translate(b.px+Math.cos(b.a)*dd,b.py+Math.sin(b.a)*dd);x.rotate(b.rot+e*1.2);x.drawImage(im,-b.s*.55,-b.s/2,b.s,b.s);x.restore()}
    for(const o of O){const q=clamp((s-o.d)/.4,0,1);if(!q)continue;const z=back(q)*o.s*(1+Math.sin(n/160+o.x)*.03),i=orn[o.n];x.save();x.translate(o.x+(o.x-cx)*e*2.6,o.y+(o.y-cy)*e*2.6+e*e*200);x.rotate(o.r+e*3);x.drawImage(i,-z/2,-z/2,z,z);x.restore()}
    if(s>1.35&&!half){half=true;mid().catch(e=>console.error(e)).then(()=>{go=performance.now()+160;setTimeout(()=>{burst(cx,cy,{n:70,v:15});burst(cx,cy,{n:40,v:14,snow:true})},160)})}
    if(out<1)requestAnimationFrame(f);else{c.style.display='none';x.clearRect(0,0,w,h);done()}};requestAnimationFrame(f)});delete document.body.dataset.busy}

// ---------- scene
const VS=`uniform float p,bend,lag,zr,zl,ar;varying vec2 vU;varying float vS,vT;varying vec3 vN;
void main(){float s=position.x,v=position.y/ar+.5;float q=clamp(p+lag*(v-.5)*sin(3.14159*p),0.,1.);float b=bend*sin(3.14159*q),a=3.14159*q-b*.5;float th=a+b*s;vec3 o;if(abs(b)<.002)o=vec3(s*cos(a),position.y,s*sin(a));else o=vec3((sin(th)-sin(a))/b,position.y,(cos(a)-cos(th))/b);o.z+=mix(zr,zl,q);vU=vec2(s,v);vS=s;vT=th;vN=vec3(-sin(th),0.,cos(th));gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`;
const FS=`uniform sampler2D tF,tB,vF,vB;uniform float hF,hB,oF,oB,sh,shx;uniform vec4 vr;varying vec2 vU;varying float vS,vT;varying vec3 vN;
vec3 pg(sampler2D t,sampler2D v,float has,float on,vec2 u){vec3 c=has>.5?texture2D(t,vec2(u.x,1.-u.y),-.6).rgb:vec3(.995,.985,.965);vec2 w=(vec2(u.x,1.-u.y)-vr.xy)/vr.zw;if(on>.5&&w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)c=texture2D(v,w).rgb;return c;}
void main(){bool f=gl_FrontFacing;vec3 c=f?pg(tF,vF,hF,oF,vU):pg(tB,vB,hB,oB,vec2(1.-vU.x,vU.y));float l=f?vN.z:-vN.z;float d=dot(f?vN:-vN,normalize(vec3(-.25,.1,1.)));c*=.62+.38*clamp(d,0.,1.);c*=mix(.70,1.,smoothstep(0.,.085,vS));c*=1.-sh*(1.-smoothstep(shx,shx+.22,vS))*.5;c+=pow(clamp(d,0.,1.),26.)*.035;gl_FragColor=vec4(c,1.);}`;
const CVS=`varying vec2 vU;varying vec3 vN;void main(){vU=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const CFS=`uniform sampler2D b,m;uniform float tm;uniform vec2 ti;varying vec2 vU;varying vec3 vN;void main(){vec3 c=texture2D(b,vU).rgb;float g=texture2D(m,vU).r;float w=sin(vU.x*5.+vU.y*3.5+ti.x*9.+ti.y*6.+tm*.7)*.5+.5;vec3 k=mix(vec3(.56,.36,.08),vec3(1.,.93,.64),pow(w,1.4));k+=pow(max(0.,sin(vU.x*3.-vU.y*2.+tm*.9+ti.x*8.)),40.)*.5;c=mix(c,k,g);c*=.55+.5*abs(vN.z);gl_FragColor=vec4(c,1.);}`;
const geo=()=>{const g=new T.PlaneGeometry(1,AR,wide?44:36,10);g.translate(.5,0,0);return g};
let G,PG,cm,coverG,spineM,bowM,rib=[],shadow,blockR,blockL,decor=[],blank,base;const TH=.075;
const tex=c=>{const x=new T.Texture(c);x.flipY=false;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=R.capabilities.getMaxAnisotropy();x.needsUpdate=true;return x};
async function init(){R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;S=new T.Scene;C=new T.PerspectiveCamera(28,1,.1,40);G=new T.Group;S.add(G);await Promise.all(['900 60px "Sansita Swashed"','800 60px "Sansita Swashed"','700 20px Figtree'].map(f=>document.fonts.load(f))).catch(()=>{});
  const b=document.createElement('canvas'),m=document.createElement('canvas');await drawCover(b,m);const tb=tex(b),tm=tex(m);cm=new T.ShaderMaterial({uniforms:{b:{value:tb},m:{value:tm},tm:{value:0},ti:{value:new T.Vector2}},vertexShader:CVS,fragmentShader:CFS});
  const e=document.createElement('canvas');e.width=e.height=512;const ex=e.getContext('2d');plaid(ex,0,0,512,512,64);const flat=h=>{const m=new T.MeshBasicMaterial;m.color.setHex(h,T.LinearSRGBColorSpace);return m};const end=new T.MeshBasicMaterial({map:tex(e)}),grn=flat(0x124a2f),dk=flat(0x0d3a25);
  const cw=1.035,ch=AR*1.045,ct=.022,box=new T.BoxGeometry(cw,ch,ct);box.translate(cw/2-.005,0,ct/2);{const u=box.attributes.uv;for(let i=16;i<20;i++)u.setY(i,1-u.getY(i))}
  coverG=new T.Group;coverG.add(new T.Mesh(box,[grn,grn,dk,dk,cm,end]));G.add(coverG);
  const bk=new T.Mesh(box,[grn,grn,dk,dk,end,grn]);bk.position.z=-ct;G.add(bk);base=bk;
  spineM=new T.Mesh(new T.BoxGeometry(.034,ch*.998,TH+ct*1.9),dk);spineM.position.set(-.02,0,TH/2);G.add(spineM);
  const pc=document.createElement('canvas');pc.width=8;pc.height=128;const px=pc.getContext('2d');for(let i=0;i<128;i++){px.fillStyle=i%2?'#efe7d6':'#fffaf0';px.fillRect(0,i,8,1)}const pe=new T.MeshBasicMaterial({map:tex(pc)}),pw=flat(0xfffaf0);
  const bl=new T.BoxGeometry(1,AR,1);bl.translate(.5,0,.5);blockR=new T.Mesh(bl,[pe,pe,pe,pe,pw,pw]);blockL=new T.Mesh(bl.clone(),[pe,pe,pe,pe,pw,pw]);blockL.rotation.y=0;blockL.scale.x=-1;G.add(blockR,blockL);
  // soft shadow on the snow
  const sc=document.createElement('canvas');sc.width=sc.height=256;const sx=sc.getContext('2d');sx.shadowColor='rgba(45,75,100,.62)';sx.shadowBlur=34;sx.shadowOffsetX=300;sx.fillStyle='#000';sx.fillRect(48-300,48,160,160);const sm=()=>new T.MeshBasicMaterial({map:tex(sc),transparent:true,depthWrite:false});shadow=new T.Mesh(new T.PlaneGeometry(1.6,AR*1.6),sm());shadow.position.set(.54,-.05,-.05);G.add(shadow);shadow.L=new T.Mesh(shadow.geometry,sm());shadow.L.position.set(-.5,-.05,-.052);G.add(shadow.L);
  // red ribbon and bow around the closed book
  const rc=document.createElement('canvas');rc.width=64;rc.height=8;const rx=rc.getContext('2d'),rg=rx.createLinearGradient(0,0,64,0);for(const [q,c] of [[0,'#f0cc72'],[.06,'#8f0d15'],[.35,'#e02a33'],[.5,'#f4636b'],[.68,'#c4161e'],[.94,'#8f0d15'],[1,'#f0cc72']])rg.addColorStop(q,c);rx.fillStyle=rg;rx.fillRect(0,0,64,8);const rm=new T.MeshBasicMaterial({map:tex(rc),transparent:true});const v=new T.Mesh(new T.PlaneGeometry(.1,ch*1.002),rm),hz=new T.Mesh(new T.PlaneGeometry(.1,cw*1.004),rm);hz.rotation.z=Math.PI/2;v.position.set(.53,0,TH+ct+.004);hz.position.set(cw/2-.005,-.02,TH+ct+.003);G.add(hz,v);rib=[v,hz];
  const bc=document.createElement('canvas');bc.width=bc.height=512;const bx=bc.getContext('2d'),sv=new XMLSerializer().serializeToString($('#bow')).replace(/^<symbol/,'<svg width="512" height="512"').replace(/symbol>$/,'svg>').replace('<svg','<svg style="--b1:#e02a33;--b2:#b3121b;--b3:#7c0810"');const bi=new Image;bi.src='data:image/svg+xml,'+encodeURIComponent(sv.includes('xmlns')?sv:sv.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));await bi.decode().catch(()=>{});bx.shadowColor='rgba(30,5,10,.55)';bx.shadowBlur=22;bx.shadowOffsetY=14;bx.drawImage(bi,26,16,460,460);bowM=new T.Mesh(new T.PlaneGeometry(.66,.66),new T.MeshBasicMaterial({map:tex(bc),transparent:true,depthWrite:false}));bowM.geometry.scale(1,-1,1);bowM.material.side=T.DoubleSide;bowM.renderOrder=5;G.add(bowM);
  // pine sprigs and ornaments lying on the table
  const sp=async(f,w,x,y,r,z=-.03,h)=>{const i=await bitmap(`img/${f}.webp`),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);const g=new T.PlaneGeometry(w,h??w*i.height/i.width);g.scale(1,-1,1);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex(c),transparent:true,side:T.DoubleSide,depthWrite:false}));m.position.set(x,y,z);m.rotation.z=r;m.renderOrder=-1;S.add(m);decor.push(m);m.u=[x,y];return m};
  await Promise.all([[ -1,1,'pine',1.0,-.5],[1,1,'pine',1.05,-2.6],[-1,-1,'pine',1.0,.6],[1,-1,'pine',1.1,2.5],[-1,.55,'pine',.8,-.1],[1,-.5,'pine',.8,3.2],[-.93,.86,'ball',.3,.2],[.9,.93,'holly',.36,.3],[.95,-.88,'ballg',.32,-.2],[-.9,-.9,'gstar',.28,.4],[.98,.3,'flake',.24,0]].map(async([ux,uy,f,w,r])=>{const m=await sp(f,w,0,0,r,f==='pine'?-.04:-.02);m.u=[ux,uy]}));
  size();new ResizeObserver(size).observe(A)}
function size(){W=A.clientWidth;H=A.clientHeight;if(!W)return;const nw=W>H*1.05;R.setPixelRatio(Math.max(1,Math.min(devicePixelRatio||1,W<700?3:2)-worse));R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();if(nw!==wide||!leaves.length){const pg=leaves.length?page():0;wide=nw;build(pg)}place()}
function place(){for(const m of decor){const v=viewSize(),q=m.geometry.parameters.width*.3;m.position.x=m.u[0]*(v[0]/2)+v[2]-Math.sign(m.u[0])*0;m.position.y=m.u[1]*v[1]/2+v[3]}}
const pad=()=>full?(open?(wide?[66,152]:[62,96]):[84,110]):[86,132];
let cam={d:4,x:.5,y:0};
function camGoal(){const [pt,pb]=pad(),ah=H-pt-pb,tan=Math.tan(Math.PI*14/180),bw=open?(wide?2.12:1.045):1.07,bh=AR*1.06;const d1=bh*H/ah/2/tan,d2=bw*(open?1.0:1.3)/C.aspect/2/tan;const d=Math.max(d1,d2)+(open&&!wide?.02:.12);const px=2*d*tan/H;return{d,x:open&&wide?0:open?.5:.52,y:-(pb-pt)/2*px}}
const viewSize=()=>{const g=camGoal(),h=2*(g.d+.03)*Math.tan(Math.PI*14/180);return[h*W/H,h,g.x,g.y]};

// ---------- pages
const per=()=>wide?2:1,N=()=>Math.ceil(PAGES.length/per()),page=()=>clamp(wide?k*2:k,0,PAGES.length-1);
const tc=new Map;function getTex(i){if(i<0||i>=PAGES.length)return null;let e=tc.get(i);if(e){tc.delete(i);tc.set(i,e);return e}const c=document.createElement('canvas');e={ok:false,hits:[]};tc.set(i,e);drawPage(i,c).then(h=>{if(e.dead)return;e.hits=h;e.tex=tex(c);e.tex.onUpdate=()=>{e.tex.onUpdate=null;setTimeout(()=>{c.width=c.height=1},0)};e.ok=true}).catch(()=>{tc.delete(i)});const mx=wide?12:6;if(tc.size>mx)for(const [q,o] of tc){if(tc.size<=mx)break;if(leaves.some(l=>l.vis&&(l.f===q||l.b===q)))continue;tc.delete(q);o.dead=true;o.tex?.dispose()}return e}
function build(pg){for(const l of leaves){PG.remove(l.m);l.m.material.dispose()}if(PG)G.remove(PG);PG=new T.Group;G.add(PG);const g=geo();blank??=tex(Object.assign(document.createElement('canvas'),{width:2,height:2}));k=wide?Math.ceil(pg/2):pg;leaves=Array.from({length:N()},(_,i)=>{const u={p:{value:i<k?1:0},bend:{value:1.75},lag:{value:0},zr:{value:0},zl:{value:0},ar:{value:AR},tF:{value:blank},tB:{value:blank},vF:{value:blank},vB:{value:blank},hF:{value:0},hB:{value:0},oF:{value:0},oB:{value:0},sh:{value:0},shx:{value:0},vr:{value:new T.Vector4(...VR)}};const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide}));m.frustumCulled=false;m.visible=false;PG.add(m);return{i,m,u,p:i<k?1:0,v:0,to:i<k?1:0,f:wide?i*2:i,b:wide?i*2+1:-1}});ui()}
function flip(d,fast){const i=d>0?k:k-1;if(i<0||i>=leaves.length||(d>0&&k>=leaves.length-(wide?0:1)))return false;leaves[i].to=d>0?1:0;leaves[i].fast=fast;k+=d;sfx('page');buzz(7);flips++;if(flips===5)earn('album');dispatchEvent(new CustomEvent('explored',{detail:'pg'+Math.floor(flips/3)}));ui();return true}
let jt;function goto(pg){pg=clamp(pg,0,PAGES.length-1);const tk=wide?Math.ceil(pg/2):pg;clearInterval(jt);const n=Math.abs(tk-k);if(!n)return;const d=Math.sign(tk-k);if(n>7){const skip=n-7;for(let j=0;j<skip;j++){const l=leaves[d>0?k+3+j:k-4-j];if(l){l.p=l.to=d>0?1:0;l.v=0}}let q=0;const step=()=>{if(q===3)k+=d*skip;flip(d,true);if(++q>=7)clearInterval(jt)};step();jt=setInterval(step,60)}else{let q=0;const step=()=>{flip(d,n>1);if(++q>=n)clearInterval(jt)};step();if(n>1)jt=setInterval(step,65)}}
let pt;const onPages=()=>wide?[2*k-1,2*k]:[k];
const shown=()=>onPages().map(i=>PAGES[i]).filter(Boolean).flatMap(p=>p.k==='ph'?[['p',p.p[0]]]:p.k==='co'?[['c',p.c]]:p.k==='vi'?[['v',p.v+1]]:[]);
function name(){const p=PAGES[page()],v=onPages().some(i=>PAGES[i]?.k==='vi');$('#aName').textContent=v?(soundOn>=0?t('Sound on','Son activé'):t('Tap for sound','Touche pour le son')):t(...CH[p.ch])}
$('#aSave').onclick=()=>{const it=shown();if(it.length){sfx('tap');dispatchEvent(new CustomEvent('saveitem',{detail:it}))}};
function ui(){const p=page(),sc=$('#scrub');sc.max=PAGES.length-1;sc.value=p;const ch=PAGES[p].ch;$('#aNum').textContent=`${p+1} / ${PAGES.length}`;name();A.classList.toggle('end',atEnd());const it=shown();A.classList.toggle('nodl',!it.length);clearTimeout(pt);if(open&&it.length)pt=setTimeout(()=>dispatchEvent(new CustomEvent('prepitem',{detail:it})),450);[...$('#chap').children].forEach(b=>{const on=+b.dataset.c===ch;if(on&&b.getAttribute('aria-current')!=='true')$('#chap').scrollTo({left:b.offsetLeft-$('#chap').clientWidth/2+b.offsetWidth/2,behavior:'smooth'});b.setAttribute('aria-current',on)})}
const chips=()=>{$('#chap').innerHTML=CH.map((c,i)=>i?`<button data-c="${i}">${t(...c)}</button>`:'').join('')};
$('#chap').onclick=e=>{const b=e.target.closest('button');if(b){sfx('tap');goto(PAGES.findIndex(p=>p.ch===+b.dataset.c))}};
$('#scrub').oninput=e=>{const v=+e.target.value;$('#aNum').textContent=`${v+1} / ${PAGES.length}`;clearTimeout(anim);anim=setTimeout(()=>goto(v),90)};
// next and back: tap for one page, hold to riffle. After the last page, next carries on to the tree
const atEnd=()=>k>=leaves.length-(wide?0:1);
async function onward(){if(full)await closeAlbum();$('#tree').scrollIntoView({behavior:RM?'auto':'smooth'})}
for(const [id,d] of [['#aPrev',-1],['#aNext',1],['#sPrev',-1],['#sNext',1]]){const b=$(id);let h=0,i=0;const stop=()=>{clearTimeout(h);clearInterval(i);h=i=0};b.addEventListener('pointerdown',()=>{stopPlay();stop();h=setTimeout(()=>{b.held=true;i=setInterval(()=>flip(d,true)||stop(),110)},320)});for(const e of ['pointerup','pointerleave','pointercancel'])b.addEventListener(e,stop);b.addEventListener('contextmenu',e=>e.preventDefault());b.onclick=()=>{if(b.held){b.held=false;return}stopPlay();if(!flip(d)&&d>0)onward()}}

// ---------- videos living on the pages
const e0=e=>'requestVideoFrameCallback' in e;const vids=new Map;let soundOn=-1;
function vidFor(i){const v=PAGES[i]?.v;if(v==null)return null;let o=vids.get(i);if(!o){const e=document.createElement('video');e.muted=true;e.loop=true;e.playsInline=true;e.setAttribute('playsinline','');e.preload='auto';e.style.cssText='position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none';A.prepend(e);e.src=VIDEOS[v].src;const x=new T.VideoTexture(e);x.flipY=false;o={e,x,i};vids.set(i,o)}return o}
function videos(){const show=wide?[2*k-1,2*k]:[k];const keep=new Set;for(const i of show)if(open&&PAGES[i]?.k==='vi'){keep.add(i);const o=vidFor(i);if(o.e.paused&&!document.hidden&&!$('dialog[open]'))o.e.play().catch(()=>{})}
  for(const [i,o] of vids){if(!keep.has(i)){o.e.muted=true;if(soundOn===i)soundOn=-1;const l=leaves[wide?i>>1:i];if(!l||!l.vis||Math.abs(i-page())>3){o.e.pause();o.e.removeAttribute('src');o.e.load();o.x.dispose();o.e.remove();vids.delete(i)}else if(l.p===l.to)o.e.pause()}if($('dialog[open]')&&!o.e.paused)o.e.pause();if(o.e.readyState>=2&&!o.e.paused){if(!e0(o.e))o.x.needsUpdate=true;o.live=true}}}

// ---------- touch
const ray=new T.Raycaster,pl=new T.Plane(new T.Vector3(0,0,1),-TH*.6),pv=new T.Vector3;const world=(X,Y)=>{ray.setFromCamera(new T.Vector2(X/W*2-1,1-Y/H*2),C);return ray.ray.intersectPlane(pl,pv)?pv.clone():null};
let dr=null;
cv.addEventListener('pointerdown',e=>{if(document.body.dataset.busy)return;cv.setPointerCapture(e.pointerId);const w=world(e.offsetX,e.offsetY);dr={x:e.offsetX,y:e.offsetY,t:e.timeStamp,lx:e.offsetX,vx:0,w};stopPlay();if(state==='wrapped'&&w&&Math.hypot(w.x-.53,w.y+.02)<.5)dr.bow=true});
cv.addEventListener('pointermove',e=>{tt=[e.offsetX/W-.5,e.offsetY/H-.5];if(!dr)return;const dx=e.offsetX-dr.x,dy=e.offsetY-dr.y,pw=W/(wide?2.4:1.05);dr.vx=dr.vx*.6+(e.offsetX-dr.lx)*.4;dr.lx=e.offsetX;
  if(state==='wrapped'){if(dr.bow){const w=world(e.offsetX,e.offsetY);if(w){bow.x=(w.x-dr.w.x)*.75;bow.y=(w.y-dr.w.y)*.75;if(Math.hypot(bow.x,bow.y)>.27){dr=null;untie()}}}return}
  if(state==='ready'){cover.drag=clamp(-dx/pw,0,1);return}
  if(!dr.l&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*.7){const d=dx<0?1:-1,i=d>0?k:k-1;if(i>=0&&i<leaves.length&&!(d>0&&k>=leaves.length-(wide?0:1))){dr.l=leaves[i];dr.d=d;dr.l.drag=true;dr.l.v=0;dr.x=e.offsetX}}
  if(dr.l){const q=(e.offsetX-dr.x)/(pw*1.25);dr.l.p=dr.d>0?clamp(-q,0,1):clamp(1-q,0,1);dr.l.u.lag.value=lerp(dr.l.u.lag.value,dr.y>H*.52?-.34:.34,.2)}});
const up=e=>{if(!dr)return;const d=dr;dr=null;const dx=e.offsetX-d.x,mv=Math.hypot(e.offsetX-d.x,e.offsetY-d.y),tap=e.type==='pointerup'&&!d.l&&mv<10&&e.timeStamp-d.t<600;
  if(state==='wrapped'){if(tap||(e.type==='pointerup'&&Math.abs(dx)>50))untie();else bow.back=1;return}
  if(state==='ready'){const q=cover.drag??0;cover.p=q;cover.drag=null;if(tap||q>.22||d.vx<-5)openCover();else cover.t=0;return}
  if(d.l){d.l.drag=false;const go=d.d>0?(d.l.p>.3||d.vx<-4):(d.l.p<.7||d.vx>4);if(go){d.l.v=clamp(-d.vx*.004,-.09,.09);flip(d.d)}else d.l.to=d.d>0?0:1;return}
  if(tap&&state==='open')tapAt(e.offsetX,e.offsetY)};
cv.addEventListener('click',()=>{if(state==='wrapped')untie()});cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tapAt(X,Y){const w=world(X,Y);if(!w)return;const right=w.x>=0,i=wide?(right?2*k:2*k-1):k,u=(right?w.x:1+w.x)*PW,v=(.5-w.y/AR)*PH;const e=tc.get(i),h=[...(e?.hits||[])].reverse().find(h=>u>h.x0&&u<h.x1&&v>h.y0&&v<h.y1);
  if(h&&u>PW*.06&&u<PW*.94){sfx('tap');buzz(9);if(h.t==='p')openPhoto(h.n);else if(h.t==='c')openCollage(h.n);else{const o=vidFor(i);const on=o.e.muted;for(const q of vids.values())q.e.muted=true;o.e.muted=!on;soundOn=on?i:-1;if(on&&musicPlaying())music(false);o.e.play().catch(()=>{});name()}return}
  flip(right&&(wide||u>PW*.5)?1:-1)}
cv.addEventListener('wheel',e=>{if(!full||state!=='open'||Math.abs(e.deltaX)+Math.abs(e.deltaY)<18||performance.now()-quiet<420)return;quiet=performance.now();flip((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)>0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(!full||$('dialog[open]')||e.target.tagName==='INPUT')return;if(e.key==='ArrowRight'||(full&&e.key===' ')){e.preventDefault();state==='wrapped'?untie():state==='ready'?openCover():flip(1)}if(e.key==='ArrowLeft'){e.preventDefault();flip(-1)}if(e.key==='Escape'&&full)closeAlbum()});
function untie(){if(state!=='wrapped')return;if(!full){enter();return}state='ready';bow.fly=.001;bow.vx=(bow.x||.12)*.12;bow.vy=.06;sfx('pop');setTimeout(()=>sfx('star'),160);buzz([20,40,40]);{const r=cv.getBoundingClientRect();burst(r.left+W/2,r.top+H*.5,{n:90,v:15,up:6})}A.classList.add('go');setTimeout(openCover,RM?0:460)}
function openCover(){if(state!=='ready')return;state='open';open=true;place();cover.t=1;A.classList.add('open');sfx('page');sfx('star');buzz(20);ui();const b=back;back=0;if(b>1)setTimeout(()=>{if(open)goto(b)},650)}

// ---------- autoplay
function stopPlay(){if(!play)return;clearTimeout(play);play=0;$('#aPlay').innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>'}
function runPlay(){const vi=PAGES[page()].k==='vi'||(wide&&PAGES[2*k-1]?.k==='vi');play=setTimeout(()=>{if($('dialog[open]')){runPlay();return}if(!flip(1)){stopPlay();return}runPlay()},vi?6500:2300)}
$('#aPlay').onclick=()=>{if(play){stopPlay();return}$('#aPlay').innerHTML='<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>';if(!musicPlaying())music(true);if(!flip(1))goto(0);runPlay()};

// ---------- frame
const start=()=>{last=performance.now();raf||=requestAnimationFrame(frame)};
function frame(n){raf=0;if(!full&&!vis||document.hidden)return;const dt=Math.min(.05,(n-last)/1000||.016);last=n;step3(dt,n);raf=requestAnimationFrame(frame)}
function step3(dt,n){const q=dt*60;if(dt>.03){if(++slow>45&&worse<1.5){slow=0;worse+=.5;size()}}else slow=Math.max(0,slow-.5);tilt[0]=lerp(tilt[0],tt[0],.06*q);tilt[1]=lerp(tilt[1],tt[1],.06*q);
  // cover
  if(cover.drag!=null)cover.p=lerp(cover.p,cover.drag,.35*q);else{cover.v+=((cover.t-cover.p)*.022-cover.v*.2)*q;cover.p=clamp(cover.p+cover.v*q,0,1)}
  const L=leaves.length,fl=k/L,zr=TH*(1-fl)+.001,zl=TH*fl+.001,cp=cover.p;coverG.rotation.y=-Math.PI*cp;coverG.position.z=lerp(TH,0,cp)-.03*Math.min(1,slid*5);slid=!wide&&cp>.97?Math.min(1,slid+.05*q):wide?0:slid;coverG.position.x=1.03*slid*slid*(3-2*slid);{const o=full?1-cp:1;for(const m of decor){m.material.opacity=o;m.visible=o>.01}}spineM.scale.z=lerp(1,.2,cp);spineM.position.z=lerp(TH/2,-.025,cp);
  blockR.scale.z=Math.max(.001,zr-.002);blockL.scale.z=Math.max(.001,zl-.002);blockL.visible=cp>.98&&k>0&&wide;shadow.L.material.opacity=wide?cp:0;
  let fp=0,fs=0;const anim=[];for(const l of leaves){if(!l.drag&&l.p!==l.to){const kf=l.fast?.075:.036,df=l.fast?.42:.285;l.v+=((l.to-l.p)*kf-l.v*df)*q;l.p+=l.v*q;if(Math.abs(l.to-l.p)<.0015&&Math.abs(l.v)<.002){l.p=l.to;l.v=0;l.fast=false}l.p=clamp(l.p,0,1);if(l.p===l.to)l.v=0;l.u.lag.value*=.94}const mov=l.drag||l.p!==l.to;l.mov=mov;if(mov){anim.push(l);const s=Math.sin(Math.PI*l.p);if(s>fs){fs=s;fp=l.p}}}
  const done=leaves.filter(l=>!l.mov);let tl=-1,tr=L;for(const l of done){if(l.p===1&&l.i>tl)tl=l.i;if(l.p===0&&l.i<tr)tr=l.i}
  for(const l of leaves){const vis=l.mov||l.i===tl||l.i===tr||(l.i===tl-1&&!wide)||l.i===tr+1;l.vis=vis;l.m.visible=vis&&cp>.02&&(l.p<1||wide||l.mov);if(!vis)continue;const u=l.u,e=.0011;u.p.value=l.p;u.zr.value=zr+(L-l.i)*e*.25+(l.mov?.002:0);u.zl.value=zl+l.i*e*.25+(l.mov?.002:0);const f=getTex(l.f),b=l.b>=0?getTex(l.b):null;u.hF.value=f?.ok?1:0;if(f?.ok)u.tF.value=f.tex;u.hB.value=b?.ok?1:0;if(b?.ok)u.tB.value=b.tex;const vf=vids.get(l.f),vb=vids.get(l.b);u.oF.value=vf?.live?1:0;if(vf?.live)u.vF.value=vf.x;u.oB.value=vb?.live?1:0;if(vb?.live)u.vB.value=vb.x;const st=!l.mov;u.sh.value=st?(l.p===0?(fp<.5?fs:fs*.3):(fp>.5?fs:fs*.3)):0;u.shx.value=Math.abs(Math.cos(Math.PI*fp))*.8}
  getTex(wide?2*k+1:k+1);if(!wide&&k>0)getTex(k-1);if(wide)getTex(2*k-2);videos();
  // bow
  if(bow.back){bow.x*=.8;bow.y*=.8;if(Math.abs(bow.x)+Math.abs(bow.y)<.002)bow.back=0}if(bow.fly){bow.fly+=.02*q;bow.x+=bow.vx*q;bow.y+=bow.vy*q;bow.vy-=.0011*q;bow.o=Math.max(0,1-bow.fly*1.1)}bowM.position.set(.53+bow.x,-.02+bow.y,TH+.05+Math.min(.5,bow.fly));bowM.rotation.z=-bow.x*.8-bow.fly*3;bowM.scale.setScalar(1+Math.hypot(bow.x,bow.y)*.3+(bow.fly?0:Math.sin(n/420)*.02));bowM.material.opacity=bow.o;bowM.visible=bow.o>0;rib.forEach((r,i)=>{const s=bow.fly?Math.max(0,1-bow.fly*2.4):1;r.scale.y=s;r.visible=s>0;if(i===0)r.position.x=.53+bow.x*.12*(bow.fly?0:1)});
  // camera
  const g=camGoal(),e=1-Math.pow(.92,q);cam.d=lerp(cam.d,g.d,e);cam.x=lerp(cam.x,g.x,e);cam.y=lerp(cam.y,g.y,e);const cl=open?(wide?.35:.05):1;const ax=cam.x+tilt[0]*.7*cl+(open?0:Math.sin(n/1900)*.1),ay=cam.y-(open?(wide?.24:.03):.55)-tilt[1]*.5*cl;C.position.set(ax,ay,cam.d);C.lookAt(cam.x,cam.y,0);cm.uniforms.tm.value=n/1000;cm.uniforms.ti.value.set(tilt[0],tilt[1]);G.position.z=drop.z;G.rotation.z=drop.r;if(drop.on){drop.v+=.0052*q;drop.z-=drop.v*q;if(drop.z<0){drop.z=0;if(drop.v>.035){drop.v*=-.28;if(!drop.hit){drop.hit=1;sfx('snow');sfx('bad');buzz(60);burst(W/2,H*.62,{snow:true,n:60,v:13})}}else{drop.on=false;drop.z=0}}drop.r=drop.z*.09}
  R.render(S,C)}
let drop={z:0,r:0,v:0,on:false};
const hush=()=>{for(const o of vids.values()){o.e.muted=true;o.e.pause()}soundOn=-1};
export function warm(){return ready??=(async()=>{await init();chips();getTex(0);getTex(1);ui();Object.assign(cam,camGoal());A.classList.add('up');new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)start();else if(!full){hush();stopPlay()}},{threshold:.12}).observe(A)})().catch(e=>{ready=null;throw e})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready&&(full||vis))start()});
let opening=false;
function goFull(){full=true;pauseAll(true);dispatchEvent(new Event('albumopen'));document.body.classList.add('lock','inalbum');A.classList.add('full');size();place();ui();start()}
// tapping the book on the page: it grows to fill the screen and opens
function enter(){if(opening||full)return;const y=A.getBoundingClientRect().top;dispatchEvent(new Event('meltnow'));goFull();if(!RM&&Math.abs(y)>2)A.animate([{transform:`translateY(${y}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});untie()}
// the button at the top: the full Christmas transition
export async function openAlbum(){if(opening||full)return;opening=true;const go=warm();let bad=null;go.catch(()=>{});dispatchEvent(new Event('meltnow'));
  await wipe(async()=>{try{await go}catch(e){bad=e;return}goFull();Object.assign(cam,camGoal());drop={z:RM?0:2.6,r:0,v:0,on:!RM,hit:0}});
  opening=false;if(bad){$('#toast').textContent=t('This device cannot open the 3D album.','Cet appareil ne peut pas ouvrir l’album 3D.');$('#toast').classList.add('on');setTimeout(()=>$('#toast').classList.remove('on'),3000)}}
// X: back to the page with the book closed, remembering the page you were on
export async function closeAlbum(){if(!full||document.body.dataset.busy==='1')return;stopPlay();clearInterval(jt);sfx('page');if(!RM)await A.animate([{opacity:1},{opacity:0}],{duration:170}).finished.catch(()=>{});
  back=open?page():back;full=open=false;state='wrapped';hush();cover={p:0,v:0,t:0};slid=0;bow={x:0,y:0,o:1,fly:0};k=0;for(const l of leaves){l.p=l.to=0;l.v=0;l.drag=false}dr=null;A.classList.remove('full','open','go','end');document.body.classList.remove('lock','inalbum');size();place();Object.assign(cam,camGoal());$('#book').scrollIntoView({behavior:'instant'});pauseAll(false);vis=true;start();if(!RM)A.animate([{opacity:0},{opacity:1}],{duration:260})}
$('#aBack').onclick=closeAlbum;
addEventListener('langchange2',()=>{for(const [i,e] of tc){e.dead=true;e.tex?.dispose()}tc.clear();if(leaves.length){chips();ui()}});
window.__album={untie,openCover,flip,goto,step3,get s(){return{state,k,wide,full,vis,cp:cover.p,n:leaves.length}}};
