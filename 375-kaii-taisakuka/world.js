// 深夜のオフィス。形も模様もすべてコードで作る
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const R=(a,b)=>a+Math.random()*(b-a);
function tex(w,h,draw,rx=1,ry=1,srgb=true){ const c=document.createElement('canvas'); c.width=w;c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); if(srgb)t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t }
const noise=(g,w,h,n,a,c)=>{ for(let i=0;i<n;i++){ g.fillStyle=c[i%c.length]; g.globalAlpha=Math.random()*a; g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2) } g.globalAlpha=1 };
export const FONT='"Zen Kaku Gothic New","Hiragino Sans",sans-serif';
export function build(scene){
  const W={interact:[],lamps:[],walk:[],block:[],anim:[]}, add=(o,p=scene)=>(p.add(o),o);
  const floorT=tex(512,512,(g,w,h)=>{ g.fillStyle='#5d6165';g.fillRect(0,0,w,h); for(let i=0;i<2;i++)for(let j=0;j<2;j++){ g.fillStyle=(i+j)%2?'#61666a':'#585d61'; g.fillRect(i*256,j*256,256,256)} noise(g,w,h,9000,.22,['#fff','#000','#2b2f33']); g.strokeStyle='#33373a';g.lineWidth=2; g.strokeRect(0,0,256,256);g.strokeRect(256,256,256,256); g.globalAlpha=.1; for(let i=0;i<26;i++){g.strokeStyle='#000';g.beginPath();g.moveTo(R(0,w),R(0,h));g.lineTo(R(0,w),R(0,h));g.stroke()} });
  const roughT=tex(256,256,(g,w,h)=>{ g.fillStyle='#606060';g.fillRect(0,0,w,h); for(let i=0;i<40;i++){const x=R(0,w),y=R(0,h),r=R(10,60),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,Math.random()<.5?'#30303088':'#90909088');q.addColorStop(1,'#60606000');g.fillStyle=q;g.fillRect(0,0,w,h)} noise(g,w,h,2000,.3,['#fff','#000']) },1,1,false);
  const wallT=tex(512,512,(g,w,h)=>{ g.fillStyle='#b9b4a6';g.fillRect(0,0,w,h); noise(g,w,h,16000,.16,['#fff','#6b6455','#857c69']); const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3a2f2055');q.addColorStop(.25,'#0000');q.addColorStop(.8,'#0000');q.addColorStop(1,'#1c181066');g.fillStyle=q;g.fillRect(0,0,w,h); for(let i=0;i<5;i++){const x=R(0,w);const s=g.createLinearGradient(0,0,0,R(100,320));s.addColorStop(0,'#4a3b2550');s.addColorStop(1,'#4a3b2500');g.fillStyle=s;g.fillRect(x,0,R(4,22),330)} });
  const ceilT=tex(256,256,(g,w,h)=>{ g.fillStyle='#8f8d86';g.fillRect(0,0,w,h); noise(g,w,h,5000,.4,['#000','#fff','#55524c']); g.strokeStyle='#4a4843';g.lineWidth=3;g.strokeRect(0,0,w,h) });
  const woodT=tex(512,256,(g,w,h)=>{ g.fillStyle='#4a2f1d';g.fillRect(0,0,w,h); for(let i=0;i<220;i++){g.strokeStyle=i%2?'#2c1a0e':'#6b452a';g.globalAlpha=R(.1,.4);g.beginPath();const y=R(0,h);g.moveTo(0,y);g.bezierCurveTo(w*.3,y+R(-10,10),w*.6,y+R(-10,10),w,y+R(-4,4));g.stroke()} g.globalAlpha=1 });
  const M=(o)=>new THREE.MeshStandardMaterial(o), rep=(t,x,y)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(x,y);return c};
  const mMetal=M({color:'#8b9096',roughness:.35,metalness:.7}), mDark=M({color:'#1d2024',roughness:.5,metalness:.3}), mWhite=M({color:'#d8d5cb',roughness:.55}), mWood=M({map:woodT,roughness:.32}), mBase=M({color:'#26241f',roughness:.7}), mPaper=M({color:'#e9e4d4',roughness:.9});
  const box=(w,h,d,m,x,y,z,p=scene)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; p.add(o); return o };
  const floor=(x0,x1,z0,z1,y=0,m)=>{ const w=x1-x0,d=z1-z0,o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m||M({map:rep(floorT,w/2.4,d/2.4),roughnessMap:rep(roughT,w/5,d/5),roughness:.75,metalness:.12})); o.rotation.x=-Math.PI/2; o.position.set((x0+x1)/2,y,(z0+z1)/2); o.receiveShadow=true; scene.add(o); return o };
  const ceil=(x0,x1,z0,z1,y)=>{ const w=x1-x0,d=z1-z0,o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M({map:rep(ceilT,w/1.2,d/1.2),roughness:.95})); o.rotation.x=Math.PI/2; o.position.set((x0+x1)/2,y,(z0+z1)/2); scene.add(o) };
  // axis 'x': 壁がx方向に伸びる
  const wall=(axis,a,b,at,h,y=0,m)=>{ const L=Math.abs(b-a),mt=m||M({map:rep(wallT,L/3,h/2.7),roughness:.86}); const o=axis==='x'?box(L,h,.14,mt,(a+b)/2,y+h/2,at):box(.14,h,L,mt,at,y+h/2,(a+b)/2); if(!y)(axis==='x'?box(L,.12,.18,mBase,(a+b)/2,.06,at):box(.18,.12,L,mBase,at,.06,(a+b)/2)); return o };
  const H=2.7;
  // ---- エレベーターホール
  floor(-3.6,3.6,0,7); ceil(-3.6,3.6,0,7,H); wall('x',-3.6,3.6,7,H); wall('z',0,7,-3.6,H); wall('z',0,7,3.6,H); wall('x',-3.6,-1.7,0,H); wall('x',1.7,3.6,0,H);
  for(const x of[-1.5,1.5]){ box(1.5,2.2,.06,mMetal,x,1.1,6.9); box(.02,2.2,.08,mDark,x,1.1,6.88); box(1.7,.1,.12,mDark,x,2.25,6.9) }
  // 受付カウンター
  box(1.0,1.05,2.6,mWood,2.55,.525,3.2); box(1.16,.05,2.74,M({color:'#6d675b',roughness:.25}),2.55,1.07,3.2); box(.04,.36,.55,mDark,2.65,1.32,3.7).rotation.y=.4; 
  const sign=(txt,w,h,x,y,z,ry,o={})=>{ const c=o.w||512,k=c/w; const t=tex(c,Math.round(h*k),(g,cw,ch)=>{ g.fillStyle=o.bg||'#efe9d8';g.fillRect(0,0,cw,ch); if(!o.em)noise(g,cw,ch,900,.2,['#8a7a5a','#fff']); g.fillStyle=o.fg||'#1b1813'; g.textAlign='center';g.textBaseline='middle'; const L=txt.split('\n'),fs=(o.fs||.17)*c; L.forEach((s,i)=>{ const f=i===0&&o.head?fs*1.35:fs; g.font=`900 ${f}px ${FONT}`; const mw=g.measureText(s).width; if(mw>cw*.9)g.font=`900 ${f*cw*.9/mw}px ${FONT}`; g.fillText(s,cw/2,ch*(i+1)/(L.length+1)) }) });
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),o.em?new THREE.MeshBasicMaterial({map:t,toneMapped:false}):M({map:t,roughness:.8})); m.position.set(x,y,z); m.rotation.y=ry; scene.add(m); return m };
  sign('総合受付\nRECEPTION',1.5,.5,3.51,2.0,3.2,-Math.PI/2,{bg:'#20242a',fg:'#f3ecdc',fs:.085,head:1});
  sign('本日の来客\n0 名',.5,.36,2.02,.72,3.2,-Math.PI/2,{fs:.17});
  // ---- 廊下
  const Z1=-22; floor(-1.7,1.7,Z1,0); ceil(-1.7,1.7,Z1,0,H);
  wall('z',0,-8,1.7,H); wall('z',-11,-14,1.7,H); wall('z',-17,Z1,1.7,H);
  for(const [a,b] of[[-8,-11],[-14,-17]]){ floor(1.7,4.4,b,a); ceil(1.7,4.4,b,a,H); wall('x',1.7,4.4,a+.0,H); wall('x',1.7,4.4,b,H); wall('z',a,b,4.4,H) }
  // 窓側：雨の街
  wall('z',0,Z1,-1.7,.85); wall('z',0,Z1,-1.7,.45,2.25); for(let z=0;z>=Z1;z-=2.2)box(.16,1.4,.1,mDark,-1.7,1.55,z);
  const cityT=tex(2048,512,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#070a14');q.addColorStop(1,'#241a2b');g.fillStyle=q;g.fillRect(0,0,w,h); for(let l=0;l<3;l++)for(let x=-20;x<w;x+=R(50,130)){ const bw=R(50,120),bh=R(120,430)-l*50; g.fillStyle=['#0c0f18','#11141e','#171a24'][l];g.fillRect(x,h-bh,bw,bh); for(let yy=h-bh+8;yy<h;yy+=12)for(let xx=x+5;xx<x+bw-6;xx+=10)if(Math.random()<.24){g.fillStyle=Math.random()<.7?'#ffcf87':'#a9d4ff';g.globalAlpha=R(.25,.95);g.fillRect(xx,yy,5,6)} g.globalAlpha=1; if(Math.random()<.34){ const c=['#ff3b2e','#ff9a3c','#39d0ff','#ff4fa0'][Math.random()*4|0]; g.shadowColor=c;g.shadowBlur=26;g.fillStyle=c;g.fillRect(x+bw*.3,h-bh+20,R(10,20),R(50,120));g.shadowBlur=0 } } });
  const city=new THREE.Mesh(new THREE.PlaneGeometry(60,15),new THREE.MeshBasicMaterial({map:cityT})); city.position.set(-13,2.5,-11); city.rotation.y=Math.PI/2; scene.add(city);
  const rain=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){float a=0.;for(int i=0;i<3;i++){float k=float(i);vec2 p=u*vec2(150.+k*70.,3.+k);float c=h(vec2(floor(p.x),k));p.y+=t*(.5+c*1.1)*(1.+k*.4)+c*9.;float s=h(vec2(floor(p.x),floor(p.y)));float f=fract(p.y);a+=step(.8,s)*smoothstep(0.,.12,f)*smoothstep(.55,.12,f)*smoothstep(.5,.1,abs(fract(p.x)-.5))*.5;}gl_FragColor=vec4(.75,.82,.95,a*.17+.03);}`});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(22,1.45),rain); gl.position.set(-1.7,1.55,-11); gl.rotation.y=Math.PI/2; scene.add(gl); W.anim.push(t=>rain.uniforms.t.value=t);
  // 貼り紙（くだらないほどいい）
  sign('異議のある人は挙手\n（過去12年 0名）',.62,.44,1.62,1.6,-3.2,-Math.PI/2,{fs:.09}); sign('定時退社デー\n毎週水曜\n※会議がある日を除く',.5,.62,1.62,1.55,-5.6,-Math.PI/2,{fs:.09,bg:'#f0c95c',head:1}); sign('ハンコは\n1人1本まで',.42,.5,1.62,1.55,-12.5,-Math.PI/2,{fs:.15,bg:'#e8b7a6'}); sign('報告・連絡・相談\nそして沈黙',.7,.42,1.62,1.6,-19.2,-Math.PI/2,{fs:.1});
  // 給湯室：自販機
W.vending=o=>{ o.position.set(2.5,0,-10.655); o.traverse(n=>{ if(!n.isMesh)return; const q=n.material,k=q.name; n.receiveShadow=true; n.castShadow=!/Glass|Smoke|Water|Print|Tube/.test(k); if(q.map)q.map.anisotropy=8;
      if(/Glass|Smoke|Water/.test(k)){q.transparent=true;q.depthWrite=false;n.renderOrder=/Glass/.test(k)?4:/Smoke/.test(k)?3:2;q.envMapIntensity=3} else {q.transparent=false;q.depthWrite=true} if(/PrintLit/.test(k)){q.emissiveIntensity=.34;q.color.setScalar(.42)} if(/Inner/.test(k)){q.emissiveIntensity=.2;q.color.multiplyScalar(.4)} if(/Trim|Cap|Lid/.test(k))q.color.multiplyScalar(.55); if(/Tube/.test(k))q.emissiveIntensity=1.1; if(/Metal|Paint/.test(k))q.envMapIntensity=2.5; if(/Drinks/.test(k)){q.emissiveIntensity=.34;q.color.setScalar(.6)} }); scene.add(o) };
  { // 流し台
    const cyl=(r1,r2,h,m,x,y,z,n=24)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; scene.add(o); return o };
    const mDoor=M({color:'#8f8a7c',roughness:.6}), mSteel=M({color:'#a9aeb2',roughness:.28,metalness:.85,envMapIntensity:2.2}), mCup=M({color:'#cfc8b8',roughness:.7}), mTile=M({map:tex(256,128,(g,W2,H2)=>{ g.fillStyle='#8d9490';g.fillRect(0,0,W2,H2); for(let i=0;i<8;i++)for(let j=0;j<4;j++){ g.fillStyle=['#b7bdb8','#b1b8b3','#bcc1bb'][(i*3+j*5)%3]; g.fillRect(i*32+1.5,j*32+1.5,29,29) } }),roughness:.3});
    const x0=3.16,x1=4.3,zc=-10.68,xc=(x0+x1)/2; box(x1-x0,.76,.5,mDoor,xc,.46,zc); box(x1-x0-.06,.09,.44,mDark,xc,.045,zc); for(const k of[0,1]){ const dx=x0+.285+k*.57; box(.545,.7,.018,mDoor,dx,.47,zc+.257); box(.022,.16,.022,mSteel,dx+(k?-.21:.21),.68,zc+.275) }
    box(x1-x0+.02,.035,.55,mSteel,xc,.86,zc+.01); box(.46,.006,.34,mDark,3.98,.8795,zc+.01); for(const [w2,d2,ox,oz] of[[.5,.02,0,.18],[.5,.02,0,-.18],[.02,.36,.24,0],[.02,.36,-.24,0]])box(w2,.012,d2,mSteel,3.98+ox,.883,zc+.01+oz);
    cyl(.014,.018,.24,mSteel,3.98,1.0,zc-.2,12); const fa=new THREE.Mesh(new THREE.TorusGeometry(.075,.012,10,20,Math.PI),mSteel); fa.rotation.y=Math.PI/2; fa.position.set(3.98,1.12,zc-.125); scene.add(fa); cyl(.012,.012,.05,mSteel,3.98,1.1,zc-.05,10);
    box(x1-x0+.02,.52,.012,mTile,xc,1.14,-10.92);
    // 電気ポット、紙コップ、湯のみ
    cyl(.088,.1,.23,mCup,3.38,.995,zc-.05); cyl(.07,.088,.045,mDark,3.38,1.132,zc-.05); box(.05,.03,.07,mDark,3.38,1.09,zc+.055); box(.1,.05,.012,mDark,3.38,.98,zc+.045); const hd=new THREE.Mesh(new THREE.TorusGeometry(.085,.008,8,20,Math.PI),mSteel); hd.position.set(3.38,1.13,zc-.05); scene.add(hd);
    for(let i=0;i<7;i++)cyl(.036,.027,.075,mPaper,3.58,.917+i*.011,zc-.12,16); for(const [cx,cz,c] of[[3.56,.06,'#7a2f22'],[3.66,.12,'#3b5560'],[3.68,-.02,'#7b7350']])cyl(.036,.03,.075,M({color:c,roughness:.35}),cx,.915,zc+cz,18);
    // あき缶のかご
    const bin=cyl(.17,.14,.5,M({color:'#2f6f46',roughness:.5}),4.12,.25,-10.12); cyl(.176,.176,.035,mDark,4.12,.505,-10.12); cyl(.06,.06,.004,M({color:'#050607'}),4.12,.525,-10.12) }
  sign('給湯室',.5,.18,1.62,2.15,-8.0+.35,-Math.PI/2,{bg:'#20242a',fg:'#f3ecdc',fs:.24});
  // 複合機
  const cp=new THREE.Group(); scene.add(cp); box(1.1,.95,.7,mWhite,2.9,.475,-16.45,cp); box(1.1,.14,.72,mDark,2.9,1.03,-16.45,cp); box(.5,.05,.4,mWhite,3.65,.66,-16.4,cp); W.scan=sign(' ',.9,.05,2.9,.93,-16.07,0,{em:1,bg:'#8dffb0'});
  const pg=new THREE.PlaneGeometry(.21,.297), pileG=[]; for(let i=0;i<130;i++){ const p=new THREE.Object3D(); const a=R(0,6.3),r=Math.abs(R(0,1)+R(0,1)-1)*1.2; p.position.set(Math.max(1.9,Math.min(4.2,3.1+Math.cos(a)*r)),.006+i*.0007,-15.35+Math.sin(a)*r*.75); p.rotation.set(-Math.PI/2+R(-.06,.06),R(-.06,.06),R(0,6)); p.updateMatrix(); pileG.push(p.matrix.clone()) }
  const minT=tex(210,297,(g,w,h)=>{ g.fillStyle='#ece7d8';g.fillRect(0,0,w,h);g.fillStyle='#2a261e';g.font=`900 22px ${FONT}`;g.textAlign='center';g.fillText('議 事 録',w/2,34);g.fillStyle='#55504a';for(let y=56;y<280;y+=13)g.fillRect(18,y,R(90,174),4) });
  const mMin=M({map:minT,roughness:.9,side:THREE.DoubleSide}); const piles=new THREE.InstancedMesh(pg,mMin,pileG.length); pileG.forEach((m,i)=>piles.setMatrixAt(i,m)); piles.receiveShadow=true; scene.add(piles);
  W.glow=new THREE.Mesh(new THREE.PlaneGeometry(.23,.31),new THREE.MeshBasicMaterial({color:'#4fe0ff',transparent:true,opacity:0,toneMapped:false,depthWrite:false})); W.glow.rotation.x=-Math.PI/2; W.glow.position.set(2.7,.13,-15.1); scene.add(W.glow);
  // 会議室の扉
  wall('x',-1.7,-.75,Z1,H); wall('x',.75,1.7,Z1,H); wall('x',-.75,.75,Z1,.5,2.2);
  W.doorL=box(.75,2.2,.07,mWood,-.375,1.1,Z1); W.doorR=box(.75,2.2,.07,mWood,.375,1.1,Z1); for(const d of[W.doorL,W.doorR]){ const k=box(.03,.5,.05,mMetal,d===W.doorL?.28:-.28,0,.06,d); k.castShadow=false } 
  sign('第一会議室',.6,.18,1.12,1.75,Z1+.08,0,{bg:'#20242a',fg:'#f3ecdc',fs:.17}); W.busy=sign('会議中',.7,.22,0,2.42,Z1+.09,0,{em:1,bg:'#d8261c',fg:'#fff',fs:.27});
  // ---- 会議室
  const C=4.1; floor(-4,4,-34,Z1,0,M({color:'#3a2024',roughness:.82,map:rep(floorT,5,7)})); ceil(-4,4,-34,Z1,C); const mw=M({map:rep(wallT,3,1.5),color:'#a88c80',roughness:.85}); wall('x',-4,-1.6,Z1-.08,C,0,mw);wall('x',1.6,4,Z1-.08,C,0,mw);wall('x',-1.7,1.7,Z1-.08,1.4,2.7,mw); wall('z',Z1,-34,-4,C,0,mw);wall('z',Z1,-34,4,C,0,mw);wall('x',-4,4,-34,C,0,mw);
  const table=box(1.9,.07,7,mWood,0,.74,-27.9); box(1.2,.7,6.2,mDark,0,.36,-27.9);
  sign('本日の議題\n前回の議題について',4.2,1.5,0,2.35,-33.9,0,{w:1024,fs:.075,head:1});
  // オフィスチェア。座る人の体を測って、座面の高さ(top)と背もたれの位置(back)を合わせる
  const fabT=tex(128,128,(g,a,b)=>{ g.fillStyle='#8c8c8c';g.fillRect(0,0,a,b); for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){ g.fillStyle=(x+y)%8?'#7a7a7a':'#a2a2a2'; g.fillRect(x,y,3,3) } },4,4), mFab=M({color:'#3a4252',map:fabT,bumpMap:fabT,bumpScale:.6,roughness:.95}), mPla=M({color:'#17191d',roughness:.55}), mChr=M({color:'#9aa0a6',roughness:.3,metalness:.8,envMapIntensity:2});
  W.chair=(g,top,back)=>{ const p=(geo,m,x,y,z,rx=0,ry=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,0,'YXZ'); o.castShadow=o.receiveShadow=true; g.add(o); return o }, rb=(a,b,c,r)=>new RoundedBoxGeometry(a,b,c,3,r), cy=(r1,r2,h,n=16)=>new THREE.CylinderGeometry(r1,r2,h,n); const zs=back+.235;
    p(rb(.49,.075,.47,.034),mFab,0,top-.0375,zs); p(rb(.46,.03,.43,.014),mPla,0,top-.082,zs); p(rb(.2,.045,.24,.012),mPla,0,top-.112,zs-.02);
    const zb=back-.045; p(rb(.44,.5,.06,.028),mFab,0,top+.40,zb-.018,-.07); p(rb(.41,.46,.02,.009),mPla,0,top+.40,zb-.052,-.07); p(rb(.07,.36,.022,.008),mPla,0,top+.09,zb-.066,-.05); p(rb(.07,.022,.22,.008),mPla,0,top-.095,zb+.035);
    p(cy(.024,.024,top-.2),mChr,0,(top-.2)/2+.09,zs-.02); p(cy(.04,.046,.10),mPla,0,.13,zs-.02);
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5+.3,c=Math.cos(a),s=Math.sin(a); p(rb(.045,.03,.27,.01),mPla,s*.14,.085,zs-.02+c*.14,.09,a); const q=p(cy(.028,.028,.04,14),mPla,s*.265,.029,zs-.02+c*.265); q.rotation.set(0,a+.6,Math.PI/2,'YXZ') } };
  W.seats=[]; for(let i=0;i<3;i++)for(const s of[-1,1]){ const z=-25.6-i*2.1,x=s*1.42; const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=-s*Math.PI/2; scene.add(g); W.seats.push([x,z,-s*Math.PI/2,g]); const pp=new THREE.Mesh(pg,mMin); pp.rotation.set(-Math.PI/2,0,s*Math.PI/2+R(-.2,.2)); pp.position.set(s*.62,.78,z); scene.add(pp); box(.07,.09,.07,mWhite,s*.7,.82,z+.35) }
  for(let i=0;i<46;i++){ const side=Math.random()<.5?-1:1,h=R(.1,1.5); const b=box(.3,h,.22,mPaper,side*R(2.9,3.7),h/2,R(-33.4,-23)); b.rotation.y=R(-.3,.3) }
  const fly=new THREE.InstancedMesh(pg,mMin,90),fd=[...Array(90)].map(()=>[R(1.2,3.6),R(0,6.3),R(.6,3.8),R(.2,.7),R(0,6)]); fly.frustumCulled=false; scene.add(fly); W.storm=.35; const O=new THREE.Object3D(); let ph=0,pt=0; W.anim.push(t=>{ const fdt=Math.min(.05,t-pt); ph+=(t-pt)*W.storm;pt=t; if(!fly.visible)return; fd.forEach((d,i)=>{ const a=d[1]+ph*d[3]*2; if(W.fall){ d[6]??=d[2]; d[6]-=fdt*(.55+d[3]*.7); const X=Math.cos(a)*d[0],Zz=-31.2+Math.sin(a)*d[0]*.75,fl=(Math.abs(X)<.95&&Zz>-31.4)?.782:.012; if(d[6]<=fl){ O.position.set(X,fl+i*.0002,Zz);O.rotation.set(-Math.PI/2,0,d[4]);O.updateMatrix();fly.setMatrixAt(i,O.matrix);return } O.position.set(X+Math.sin(t*2.2+d[4])*.18,d[6],Zz);O.rotation.set(-1.2+Math.sin(t*2.6+d[4])*.6,Math.sin(t*1.7+d[1])*.5,d[4]);O.updateMatrix();fly.setMatrixAt(i,O.matrix);return } O.position.set(Math.cos(a)*d[0],d[2]+Math.sin(ph*2+d[4])*.25,-31.2+Math.sin(a)*d[0]*.75);O.rotation.set(ph*d[3]*3+d[4],a,ph);O.updateMatrix();fly.setMatrixAt(i,O.matrix) }); fly.instanceMatrix.needsUpdate=true }); W.fly=fly;
  // ---- 蛍光灯（見た目）と、近いものだけ本当に光るライト
  const lampG=new THREE.BoxGeometry(.3,.05,1.25); const L=(x,y,z,k,c='#eaf3ff')=>{ const m=new THREE.MeshBasicMaterial({color:c,toneMapped:false}); const o=new THREE.Mesh(lampG,m); o.position.set(x,y-.03,z); scene.add(o); W.lamps.push({m,o,x,y,z,k,base:new THREE.Color(c),on:1,fl:0}) };
  L(-1.6,H,3.4,1);L(1.6,H,3.4,1); for(let z=-2;z>-22;z-=4)L(0,H,z,1); L(3,H,-9.5,.8,'#ffe3b8');L(3,H,-15.5,.8,'#dfffe9'); L(-1.5,C,-25,1.1,'#ffd2b0');L(1.5,C,-28,1.1,'#ffd2b0');L(0,C,-31.6,1.3,'#ff9a7a'); W.lamps[4].fl=1; W.lamps[6].fl=1;
  // 歩ける範囲
  const w=W.walk; w.push([-3.3,3.3,.3,6.6],[-1.4,1.4,-21.6,.5],[1.2,4.1,-10.25,-8.3],[1.2,4.1,-15.95,-14.3]); W.block.push([1.75,3.35,1.6,4.8],[3.25,4.1,-16,-15.8]); W.doorWalk=[[-.55,.55,-23,-21.4],[-3.6,3.6,-33.2,-22.4]]; W.doorBlock=[[-1.95,1.95,-31.7,-24.1]];
  return W;
}
