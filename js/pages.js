// Album contents and how each page is drawn
import {t,photo,collage,VIDEOS,bitmap,PHOTOS} from './core.js';
export const PW=960,PH=1440,VR=[.12,.05,.76,.9007]; // video window on a page: x,y,w,h as fractions (9:16)
const vid=id=>VIDEOS.findIndex(v=>v.id===id);
export const CH=[['',''],['Together','Ensemble'],['Two by two','À deux'],['Sleigh rides','En traîneau'],['Selfies','Selfies'],['Solo','Solo'],['Collages','Collages'],['Videos','Vidéos'],['Unboxing','Cadeaux']];
const L=[[0,'title'],[1,1],[1,2,3],[1,4],[1,5,12],[2,6],[2,7,8],[2,9,10,11],[2,13],[2,14,15],[2,16,17],[2,18],[3,23],[3,22,24],[3,21,19],[3,20],[4,25],[4,26,27],[4,28,29],[5,31],[5,32,33,34],[5,35,36,37],[5,38],[5,39,30],[5,40],[5,41,42],[5,43,44],[5,45,46]];
export const PAGES=L.map(([ch,...p])=>p[0]==='title'?{ch,k:'title'}:{ch,k:'ph',p});
for(let i=1;i<=14;i++)PAGES.push({ch:6,k:'co',c:i});
for(const id of ['m1','m3','m4','v1','v2','v3','v4'])PAGES.push({ch:7,k:'vi',v:vid(id)});
for(const id of ['v9','m2','v5','v6','v7','v8'])PAGES.push({ch:8,k:'vi',v:vid(id)});
PAGES.push({ch:8,k:'end'});
PAGES.forEach((p,i)=>{p.i=i;p.first=i>0&&PAGES[i-1].ch!==p.ch});
const cache=new Map;const im=u=>{if(!cache.has(u)){if(cache.size>26)cache.delete(cache.keys().next().value);cache.set(u,bitmap(u))}return cache.get(u)};
const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const plaid=(x,X,Y,W,H,n,c='#d5161f')=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle=c;x.fillRect(X,Y,W,H);x.fillStyle='rgba(16,4,8,.5)';for(let i=X;i<X+W;i+=2*n)x.fillRect(i,Y,n,H);for(let i=Y;i<Y+H;i+=2*n)x.fillRect(X,i,W,n);x.restore()};
export {plaid};
function paper(x,p){const r=rng(p.i*97+7),st=p.i%5;x.fillStyle='#fffdf8';x.fillRect(0,0,PW,PH);
  if(st===1){x.fillStyle='#eaf3f9';x.fillRect(0,0,PW,PH);x.fillStyle='#fff';for(let i=0;i<120;i++){x.beginPath();x.arc(r()*PW,r()*PH,3+r()*9,0,7);x.fill()}}
  if(st===2){plaid(x,0,0,PW,PH,48);x.fillStyle='#fffdf8';x.fillRect(38,38,PW-76,PH-76)}
  if(st===3){x.fillStyle='#14492f';x.fillRect(0,0,PW,PH);x.strokeStyle='rgba(255,255,255,.16)';x.lineCap='round';for(let i=0;i<26;i++){const X=r()*PW,Y=r()*PH,R=16+r()*40;x.lineWidth=R*.1;x.save();x.translate(X,Y);x.rotate(r()*2);for(let k=0;k<6;k++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-R);x.moveTo(0,-R*.5);x.lineTo(R*.25,-R*.75);x.moveTo(0,-R*.5);x.lineTo(-R*.25,-R*.75);x.stroke()}x.restore()}}
  if(st===4){x.fillStyle='#fff';x.fillRect(0,0,PW,PH);x.fillStyle='#e3eef6';for(let i=-PH;i<PW;i+=64){x.beginPath();x.moveTo(i,PH);x.lineTo(i+32,PH);x.lineTo(i+32+PH,0);x.lineTo(i+PH,0);x.fill()}}return st}
async function framed(x,n,cx,cy,w,h,rot,hits,o={}){const b=await im(o.c?collage(n):photo(n));x.save();x.translate(cx,cy);x.rotate(rot);x.shadowColor='rgba(30,45,60,.45)';x.shadowBlur=26;x.shadowOffsetY=12;x.fillStyle='#fff';const m=o.m??18,mb=o.mb??m;x.fillRect(-w/2-m,-h/2-m,w+2*m,h+m+mb);x.shadowColor='transparent';const s=Math.max(w/b.width,h/b.height),fy=o.fy??.42;x.beginPath();x.rect(-w/2,-h/2,w,h);x.clip();x.drawImage(b,-b.width*s/2,-h/2-(b.height*s-h)*fy,b.width*s,b.height*s);x.restore();hits.push({t:o.c?'c':'p',n,x0:cx-w/2-m,x1:cx+w/2+m,y0:cy-h/2-m,y1:cy+h/2+mb});
  if(o.tape){x.save();x.translate(cx,cy);x.rotate(rot);x.translate(0,-h/2-m);x.rotate(-.05);x.globalAlpha=.9;plaid(x,-75,-22,150,44,11);x.restore()}}
async function stick(x,f,cx,cy,h,rot=0){const b=await im(`img/${f}.webp`),s=h/b.height;x.save();x.translate(cx,cy);x.rotate(rot);x.drawImage(b,-b.width*s/2,-h/2,b.width*s,h);x.restore()}
async function garland(x,y=-26,n=9){const b=await im('img/pine.webp');for(let i=0;i<n;i++){const X=i/(n-1)*PW,d=Math.sin(i/(n-1)*Math.PI*2.99)*14;x.save();x.translate(X,y+d);x.rotate((i%2?.5:2.6)+Math.sin(i*7)*.25);x.drawImage(b,-10,-82,250,164);x.restore()}}
const title=(x,s,cx,cy,fs,c='#c4121b')=>{x.font=`900 ${fs}px "Sansita Swashed",serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,cx,cy)};
const S=['k-A005','k-A035','k-A027','k-B104','k-A003','k-A084','k-B093'];
export async function drawPage(i,c){const p=PAGES[i],x=c.getContext('2d');c.width=PW;c.height=PH;const hits=[],r=rng(i*31+5);let st=paper(x,p);const dark=st===3;
  if(p.k==='title'){x.fillStyle='#fffdf8';x.fillRect(0,0,PW,PH);plaid(x,0,0,PW,PH,48);x.fillStyle='#fffdf8';x.fillRect(48,48,PW-96,PH-96);await garland(x,40);title(x,'Famille',PW/2,350,186);title(x,'Ndjeudji',PW/2,520,186);title(x,t('Christmas 2026','Noël 2026'),PW/2,668,68,'#14492f');await stick(x,'fam-group',PW/2,1050,650);await stick(x,'holly',PW/2,178,120);await stick(x,'gstar',130,700,120,-.3);await stick(x,'flake',830,700,120,.2)}
  else if(p.k==='end'){x.fillStyle='#14492f';x.fillRect(0,0,PW,PH);await garland(x,-20);title(x,'Joyeux',PW/2,410,200,'#fff3d0');title(x,'Noël',PW/2,600,200,'#fff3d0');await stick(x,'k-A075',260,1040,570,-.06);await stick(x,'k-A077',705,1040,580,.06);await stick(x,'gstar',PW/2,225,130)}
  else if(p.k==='co'){await garland(x,-30);await framed(x,p.c,PW/2,PH/2+10,PW-96,(PW-96)*1.25,0,hits,{c:1,m:14});await stick(x,['ball','ballg','gstar','holly'][i%4],96,PH-92,140,-.2);await stick(x,['flake','holly','ball','gstar'][i%4],PW-190,PH-84,120,.2)}
  else if(p.k==='vi'){const [a,b,w,h]=VR;x.save();x.shadowColor='rgba(20,35,50,.5)';x.shadowBlur=30;x.shadowOffsetY=12;x.fillStyle='#fff';x.fillRect(a*PW-20,b*PH-20,w*PW+40,h*PH+40);x.restore();const q=await im(VIDEOS[p.v].poster);const s=Math.max(w*PW/q.width,h*PH/q.height);x.save();x.beginPath();x.rect(a*PW,b*PH,w*PW,h*PH);x.clip();x.drawImage(q,(a+w/2)*PW-q.width*s/2,(b+h/2)*PH-q.height*s/2,q.width*s,q.height*s);x.restore();hits.push({t:'v',n:p.v,x0:a*PW,x1:(a+w)*PW,y0:b*PH,y1:(b+h)*PH});await stick(x,i%2?'ball':'ballg',74,150,150);await stick(x,i%2?'holly':'flake',PW-66,PH-210,120,.2);await stick(x,'gstar',PW-66,190,100,.3)}
  else{const n=p.p.length,j=()=> (r()-.5)*.09;const top=p.first?104:0;
    if(n===1)await framed(x,p.p[0],PW/2,PH/2+top*.42,PW-(p.first?170:120),(PW-(p.first?170:120))*4/3,j()*.35,hits,{tape:1});
    if(n===2){const w=560,h=640;await framed(x,p.p[0],PW*.36,PH*.29+top*.62,w,h-top*.55,-.045+j()*.4,hits,{tape:1});await framed(x,p.p[1],PW*.64,PH*.725+top*.28,w,h-top*.3,.045+j()*.4,hits,{tape:1});await stick(x,S[i%S.length],i%2?PW*.13:PW*.86,PH*.52+top*.5,250,j())}
    if(n===3){await framed(x,p.p[0],PW*.5,PH*.265+top*.5,770,580-top*.6,-.025,hits,{tape:1});await framed(x,p.p[1],PW*.27,PH*.745+top*.18,400,570,-.04,hits,{tape:1});await framed(x,p.p[2],PW*.73,PH*.745+top*.18,400,570,.04,hits,{tape:1})}
    if(i%3===0&&!p.first)await garland(x,-44)}
  if(p.first&&p.k!=='co'&&p.k!=='vi'){const s=t(...CH[p.ch]);const y=82;title(x,s,PW/2,y,118,dark?'#fff3d0':'#c4121b')}
  // page edge number
  x.font='700 26px Figtree,sans-serif';x.textAlign='center';x.fillStyle=dark||p.k==='end'?'#fff3d0':'#fff';x.beginPath();x.arc(PW-48,PH-46,28,0,7);x.fillStyle='#14492f';x.fill();x.strokeStyle='#e7c56b';x.lineWidth=3;x.stroke();x.fillStyle='#fff3d0';x.textBaseline='middle';x.fillText(i+1,PW-48,PH-44);
  return hits}
export async function drawCover(b,m){for(const c of [b,m]){c.width=PW;c.height=PH}const x=b.getContext('2d'),y=m.getContext('2d'),r=rng(9);const g=x.createLinearGradient(0,0,PW,PH);g.addColorStop(0,'#1d6a44');g.addColorStop(.5,'#14512f');g.addColorStop(1,'#0c3420');x.fillStyle=g;x.fillRect(0,0,PW,PH);
  for(let i=0;i<PH;i+=3){x.fillStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},${.02+r()*.03})`;x.fillRect(0,i,PW,1.5)}for(let i=0;i<PW;i+=3){x.fillStyle=`rgba(0,0,0,${.02+r()*.05})`;x.fillRect(i,0,1.5,PH)}
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(54,0,5,PH);x.fillStyle='rgba(255,255,255,.09)';x.fillRect(60,0,4,PH);
  y.fillStyle='#000';y.fillRect(0,0,PW,PH);y.fillStyle=y.strokeStyle='#fff';y.lineWidth=9;y.strokeRect(104,54,PW-158,PH-108);y.lineWidth=3;y.strokeRect(124,74,PW-198,PH-148);
  const cx=(PW+50)/2;for(const [X,Y,a] of [[124,74,0],[PW-74,74,1.571],[PW-74,PH-74,3.1416],[124,PH-74,4.712]]){y.save();y.translate(X,Y);y.rotate(a);y.lineWidth=5;y.beginPath();y.moveTo(16,100);y.bezierCurveTo(20,46,46,20,100,16);y.stroke();y.beginPath();y.arc(40,40,11,0,7);y.fill();y.restore()}
  const fl=(X,Y,R,rot=0)=>{y.save();y.translate(X,Y);y.rotate(rot);y.lineCap='round';y.lineWidth=R*.1;for(let k=0;k<6;k++){y.rotate(Math.PI/3);y.beginPath();y.moveTo(0,0);y.lineTo(0,-R);y.moveTo(0,-R*.45);y.lineTo(R*.26,-R*.72);y.moveTo(0,-R*.45);y.lineTo(-R*.26,-R*.72);y.moveTo(0,-R*.72);y.lineTo(R*.16,-R*.9);y.moveTo(0,-R*.72);y.lineTo(-R*.16,-R*.9);y.stroke()}y.restore()};
  for(let i=0;i<22;i++){const X=170+r()*(PW-300),Y=120+r()*(PH-240);if(Math.hypot(X-cx,Y-800)<370||(Y<490&&Math.abs(X-cx)<380)||Y>1190)continue;fl(X,Y,12+r()*26,r()*2)}
  y.textAlign='center';y.textBaseline='middle';y.font='900 164px "Sansita Swashed",serif';y.fillText('Famille',cx,225);y.fillText('Ndjeudji',cx,375);y.font='800 62px "Sansita Swashed",serif';y.fillText(t('Christmas 2026','Noël 2026'),cx,1265);
  const R=310,Y=800;const b1=await bitmap(photo(1));x.save();x.beginPath();x.arc(cx,Y,R,0,7);x.clip();const s=R*2.35/b1.width;x.drawImage(b1,cx-b1.width*s*.525,Y-b1.height*s*.45,b1.width*s,b1.height*s);x.restore();y.fillStyle='#000';y.beginPath();y.arc(cx,Y,R+20,0,7);y.fill();y.lineWidth=16;y.strokeStyle='#fff';y.beginPath();y.arc(cx,Y,R+8,0,7);y.stroke();y.lineWidth=4;y.beginPath();y.arc(cx,Y,R+30,0,7);y.stroke();for(let i=0;i<40;i++){const a=i/40*6.283;y.fillStyle='#fff';y.beginPath();y.arc(cx+Math.cos(a)*(R+44),Y+Math.sin(a)*(R+44),i%2?4:7,0,7);y.fill()}}
