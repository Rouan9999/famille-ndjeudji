// 3D snow-flocked tree with the 46 photos as glass ornaments
import * as T from './three.module.min.js?v=1798186014';
import {$,PHOTOS,openPhoto,sfx,buzz,burst,earn,whileVisible,clamp,lerp,t,music,musicPlaying,RM,bitmap} from './core.js?v=1798186014';
const cv=$('#treeC'),sec=$('#tree');
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{$('#treeL').textContent=t('This phone cannot show the 3D tree. The album has every photo.','Ce téléphone ne peut pas afficher le sapin 3D. L’album contient toutes les photos.')}
if(R)start();
async function start(){
 const S=new T.Scene,C=new T.PerspectiveCamera(30,1,.1,60),G=new T.Group;S.add(G);
 S.add(new T.HemisphereLight(0xffffff,0xc8d8e6,1.5));const sun=new T.DirectionalLight(0xffffff,2.2);sun.position.set(3,6,6);S.add(sun);
 const tex=async(u,srgb=true)=>{const b=await bitmap(u),x=new T.Texture(b);x.flipY=false;if(srgb)x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;x.needsUpdate=true;return x};
 const [branch,atlas]=await Promise.all([tex('img/branch.webp'),tex('img/atlas.webp')]);
 let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const H=6,rad=y=>2.15*Math.pow(1-y/H,.86)+.06;
 // branches: instanced fronds, darker near the trunk
 const geo=new T.PlaneGeometry(1,.86,4,1);geo.translate(.5,0,0);geo.rotateX(-Math.PI/2);{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,-x*x*.16)}}
 const bm=new T.MeshBasicMaterial({map:branch,alphaTest:.42,side:T.DoubleSide});const L=[];
 for(let k=0;k<27;k++){const y=.28+(H-.5)*Math.pow(k/26,.94),q=rad(y),n=Math.round(7+q*11);for(let i=0;i<n;i++)L.push([y+(r()-.5)*.12,q,(i+r()*.6)/n*6.283+k*1.3,1]);for(let i=0;i<n*.55;i++)L.push([y+(r()-.5)*.15,q*.72,r()*6.283,.78])}
 const bi=new T.InstancedMesh(geo,bm,L.length),M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,Z=new T.Vector3,col=new T.Color;
 L.forEach(([y,q,a,k],i)=>{const len=clamp(q*.86,.34,1.5)*(.85+r()*.3);E.set((r()-.5)*.9,-a,-(.30+r()*.34),'YXZ');Q.setFromEuler(E);const b=Math.max(0,q-len*.82);V.set(Math.cos(a)*b,y+.16,Math.sin(a)*b);Z.set(len,1,len*(.8+r()*.3));M.compose(V,Q,Z);bi.setMatrixAt(i,M);const v=k*(.86+r()*.16);col.setRGB(v*.985,v,v*1.0);bi.setColorAt(i,col)});G.add(bi);
 const core=new T.Mesh(new T.ConeGeometry(1.45,H*.93,24,1,true),new T.MeshBasicMaterial({color:0x9db8aa}));core.position.y=H*.49;G.add(core);
 const trunk=new T.Mesh(new T.CylinderGeometry(.2,.26,.8,12),new T.MeshLambertMaterial({color:0x7a5a40}));trunk.position.y=-.1;G.add(trunk);
 // photo ornaments
 const sg=new T.SphereGeometry(1,28,20);const ig=new T.InstancedBufferGeometry().copy(sg);ig.instanceCount=PHOTOS;const n=PHOTOS,pos=new Float32Array(n*3),cell=new Float32Array(n*2),inf=new Float32Array(n*4),B=[];
 for(let i=0;i<n;i++){const f=(i+.5)/n,y=.42+(H-1.28)*(1-Math.sqrt(1-f*.985))*1.0+f*.0,a=i*2.399963,q=rad(y)+.13,k=lerp(.355,.255,y/H);B.push({y,a,q,k});pos.set([Math.cos(a)*q,y,Math.sin(a)*q],i*3);cell.set([i%8,i/8|0],i*2);inf.set([a,k,r(),i%3],i*4)}
 ig.setAttribute('aP',new T.InstancedBufferAttribute(pos,3));ig.setAttribute('aC',new T.InstancedBufferAttribute(cell,2));ig.setAttribute('aI',new T.InstancedBufferAttribute(inf,4));
 const U={map:{value:atlas},sw:{value:0},hot:{value:-1},night:{value:0},time:{value:0}};
 const pm=new T.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 aP;attribute vec2 aC;attribute vec4 aI;uniform float sw,time;varying vec3 vN,vL;varying vec2 vC;varying float vT;
 void main(){vec3 p=position*aI.y;float s=sw*(.6+aI.z*.7)+sin(time*1.3+aI.z*20.)*.02;p.y-=aI.y*1.12;float c=cos(s),n=sin(s);p.xy=mat2(c,n,-n,c)*p.xy;p.y+=aI.y*1.12;float a=1.5707963-aI.x;mat3 ry=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));vec4 mv=modelViewMatrix*vec4(ry*p+aP,1.);vN=normalize(normalMatrix*(ry*normal));vL=position;vC=aC;vT=aI.w;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform sampler2D map;uniform float night;varying vec3 vN,vL;varying vec2 vC;varying float vT;
 void main(){float d=length(vL.xy);vec3 n=normalize(vN);vec3 rim=vT<.5?vec3(.72,.03,.05):vT<1.5?vec3(.80,.55,.16):vec3(.88,.91,.95);vec3 c;
 if(vL.z>0.&&d<.86){vec2 u=vec2(vL.x,-vL.y)/.86*.5+.5;u=clamp(u,.012,.988);c=texture2D(map,(vC+u)/vec2(8.,6.)).rgb;c*=mix(1.,.74,smoothstep(.6,.86,d));}
 else{float l=.45+.65*max(0.,dot(n,normalize(vec3(.4,.8,.5))));c=rim*l;c+=smoothstep(.02,.0,abs(d-.885))*.5*step(0.,vL.z);}
 float f=pow(1.-max(0.,n.z),3.);c=mix(c,vec3(1.),f*.35*(1.-night*.6));vec3 h=normalize(vec3(.35,.75,.75));c+=pow(max(0.,dot(n,h)),46.)*.85;c+=smoothstep(.93,.97,dot(n,normalize(vec3(-.5,.35,.8))))*.18;
 gl_FragColor=vec4(c*mix(vec3(1.),vec3(.86,.86,.95),night),1.);
 #include <colorspace_fragment>
 }`});
 const pb=new T.Mesh(ig,pm);pb.frustumCulled=false;G.add(pb);
 const caps=new T.InstancedMesh(new T.CylinderGeometry(.24,.28,.26,14),new T.MeshPhongMaterial({color:0xd9a93e,shininess:90}),n);B.forEach((b,i)=>{M.compose(V.set(pos[i*3],b.y+b.k*1.06,pos[i*3+2]),Q.identity(),Z.setScalar(b.k));caps.setMatrixAt(i,M)});G.add(caps);
 // plain glass balls between them
 const N=86,bl=new T.InstancedMesh(new T.SphereGeometry(1,18,14),new T.MeshPhongMaterial({shininess:140,specular:0xffffff}),N),PC=[0xc4121b,0xd9a21f,0xffffff,0x9b0c14,0xdfe8f0];let k=0,tr=0;while(k<N&&tr++<4000){const y=.25+r()*(H-.9),a=r()*6.283,q=rad(y)+.03,x=Math.cos(a)*q,z=Math.sin(a)*q,w=.075+r()*.06;if(B.some((b,i)=>Math.hypot(pos[i*3]-x,b.y-y,pos[i*3+2]-z)<b.k+w+.02))continue;M.compose(V.set(x,y,z),Q.identity(),Z.setScalar(w));bl.setMatrixAt(k,M);bl.setColorAt(k,col.set(PC[k%5]));k++}bl.count=k;G.add(bl);
 // fairy lights
 const LN=230,lp=new Float32Array(LN*3),ls=new Float32Array(LN);for(let i=0;i<LN;i++){const f=i/LN,y=.2+(H-.35)*f,a=f*6.283*9,q=rad(y)+.1;lp.set([Math.cos(a)*q,y+Math.sin(a*3)*.05,Math.sin(a)*q],i*3);ls[i]=r()}
 const lg=new T.BufferGeometry;lg.setAttribute('position',new T.BufferAttribute(lp,3));lg.setAttribute('aS',new T.BufferAttribute(ls,1));const LU={on:{value:0},time:U.time,px:{value:1}};
 const lm=new T.ShaderMaterial({uniforms:LU,transparent:true,depthWrite:false,vertexShader:`attribute float aS;uniform float on,time,px;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vA=mix(.55,.6+.4*sin(time*2.5+aS*40.),on);gl_Position=projectionMatrix*m;gl_PointSize=px*mix(.075,.42,on)*(.8+aS*.5)/-m.z;}`,fragmentShader:`uniform float on;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float c=smoothstep(mix(1.,.24,on),mix(.7,.05,on),d);float h=pow(max(0.,1.-d),2.4)*on;vec3 k=mix(vec3(.95,.72,.25),vec3(1.,.95,.78),c*on);k=mix(k,vec3(1.,.72,.26),(1.-c)*on);gl_FragColor=vec4(k,(c+h*.8)*vA);}`});G.add(new T.Points(lg,lm));
 // star
 const sh=new T.Shape;for(let i=0;i<10;i++){const q=i%2?.17:.42,a=Math.PI/2+i*Math.PI/5;i?sh.lineTo(Math.cos(a)*q,Math.sin(a)*q):sh.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const star=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.09,bevelSize:.05,bevelThickness:.06,bevelSegments:2}),new T.MeshPhongMaterial({color:0xf0b93a,emissive:0x6b4300,shininess:120}));star.position.y=H+.28;G.add(star);
 // ground shadow and loose snow that shakes off when you spin fast
 const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(64,64,8,64,64,64);gg.addColorStop(0,'rgba(70,105,135,.5)');gg.addColorStop(1,'rgba(70,105,135,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);const gr=new T.Mesh(new T.PlaneGeometry(6.6,6.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),transparent:true,depthWrite:false}));gr.rotation.x=-Math.PI/2;gr.position.y=-.5;S.add(gr);
 const FN=170,fp=new Float32Array(FN*3).fill(-99),fv=[];const fg=new T.BufferGeometry;fg.setAttribute('position',new T.BufferAttribute(fp,3));const fm=new T.PointsMaterial({color:0xffffff,size:.085,transparent:true,opacity:.95});const fpt=new T.Points(fg,fm);fpt.frustumCulled=false;S.add(fpt);let fi=0;for(let i=0;i<FN;i++)fv.push([0,0,0]);
 const shed=(q,v)=>{for(let i=0;i<q;i++){const y=Math.random()*H*.9,a=Math.random()*6.283,w=rad(y)+.1;fp.set([Math.cos(a)*w,y,Math.sin(a)*w],fi*3);fv[fi]=[-Math.sin(a)*v*.03+Math.cos(a)*.012,.01,Math.cos(a)*v*.03+Math.sin(a)*.012];fi=(fi+1)%FN}};
 let W,HH,rot=0,vel=.004,on=0,want=0,drag=null,zoom=0,zt=0,hist=0,spun=0;
 const size=()=>{W=cv.clientWidth;HH=cv.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,W<700?1.75:1.6));R.setSize(W,HH,false);C.aspect=W/HH;const top=W>HH?.335:.27,fitH=8.7/(1-top),fitW=5.35/C.aspect;C.userData.d=Math.max(fitH*.92,fitW)/2/Math.tan(Math.PI/12);C.updateProjectionMatrix();LU.px.value=HH*R.getPixelRatio()/2/Math.tan(Math.PI/12)};size();new ResizeObserver(size).observe(cv);
 const front=(X,Y)=>{let best=null,bd=1e9;G.updateMatrixWorld();B.forEach((b,i)=>{V.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(G.matrixWorld);const f=(V.x*C.position.x+V.z*C.position.z)/Math.hypot(V.x,V.z)/Math.hypot(C.position.x,C.position.z);if(f<.12)return;const z=C.position.distanceTo(V);V.project(C);const px=(V.x+1)/2*W,py=(1-V.y)/2*HH,rr=Math.max(24,b.k/z*HH/2/Math.tan(Math.PI/12)*1.12),q=Math.hypot(px-X,py-Y);if(q<rr&&q/rr+z*.05<bd){bd=q/rr+z*.05;best={i,px,py}}});return best};
 const starHit=(X,Y)=>{V.set(0,H+.28,0).applyMatrix4(G.matrixWorld).project(C);return Math.hypot((V.x+1)/2*W-X,(1-V.y)/2*HH-Y)<44};
 const light=()=>{want=want?0:1;sec.classList.toggle('lit',!!want);$('#light span').dataset.en=want?'Back to snow':'Light the tree';$('#light span').dataset.fr=want?'Retour à la neige':'Allumer le sapin';$('#light span').textContent=t($('#light span').dataset.en,$('#light span').dataset.fr);if(want){sfx('grand');buzz([20,60,20,60,40]);burst(W/2,HH*.3,{n:60,v:12});earn('tree');if(!musicPlaying())setTimeout(()=>want&&music(true),1900)}else sfx('tap')};
 $('#light').onclick=light;
 cv.addEventListener('pointerdown',e=>{drag={x:e.offsetX,y:e.offsetY,x0:e.offsetX,t:performance.now()};vel=0;if(e.pointerType!=='touch')cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.offsetX-drag.x;drag.x=e.offsetX;vel=vel*.4+d/W*3.4*.6;rot+=d/W*3.4;spun+=Math.abs(d)});
 const up=e=>{if(!drag)return;const q=drag;drag=null;if(e.type==='pointerup'&&Math.hypot(e.offsetX-q.x0,e.offsetY-q.y)<9&&performance.now()-q.t<500){if(starHit(e.offsetX,e.offsetY))return light();const h=front(e.offsetX,e.offsetY);if(h){sfx('tap');buzz(12);U.hot.value=h.i;zt=1;const r=cv.getBoundingClientRect();burst(r.left+h.px,r.top+h.py,{n:14,v:6});setTimeout(()=>{zt=0;openPhoto(h.i+1)},330)}}};
 for(const k of ['pointerup','pointercancel','pointerleave'])cv.addEventListener(k,up);
 cv.tabIndex=0;cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')vel-=.05;if(e.key==='ArrowRight')vel+=.05});
 let pv=0;const frame=(dt,now)=>{const k=dt*60;if(!drag){rot+=vel*k;vel=lerp(vel,RM?0:.0035,.03*k)}const acc=vel-pv;pv=vel;U.sw.value=clamp(U.sw.value*.93-acc*3.2,-.55,.55);if(Math.abs(vel)>.05&&Math.random()<.6)shed(3,vel*10);
  for(let i=0;i<FN;i++){if(fp[i*3+1]<-1)continue;const f=fv[i];f[1]-=.0016*k;fp[i*3]+=f[0]*k;fp[i*3+1]+=f[1]*k;fp[i*3+2]+=f[2]*k;if(fp[i*3+1]<-.5)fp[i*3+1]=-99}fg.attributes.position.needsUpdate=true;
  on=lerp(on,want,.045*k);LU.on.value=on;U.night.value=on;U.time.value=now/1000;bm.color.setRGB(lerp(1,.34,on),lerp(1,.44,on),lerp(1,.66,on));core.material.color.setRGB(lerp(.33,.05,on),lerp(.48,.1,on),lerp(.4,.14,on));gr.material.opacity=1-on*.6;star.material.emissive.setRGB(lerp(.42,1,on),lerp(.26,.62,on),lerp(0,.15,on));sun.intensity=lerp(2.2,1,on);
  star.rotation.y=now/1400;zoom=lerp(zoom,zt,.12*k);G.rotation.y=rot;const d=C.userData.d*(1-zoom*.08);C.position.set(0,H*.66+d*.12,d);C.lookAt(0,H*.5+(W>HH?.85:.5),0);R.render(S,C)};
 $('#treeL').remove();window.__tree={frame,light,set:(a,b)=>{rot=a;on=want=b}};
 whileVisible(cv,frame);frame(.016,0);
}
