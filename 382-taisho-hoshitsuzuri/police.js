/* 住民を斬ると逃げる。3人で官兵10人 → 牢屋。出方は、反省／外の手助け／裏口（追手20人）。和尚に駆け込めば助かる。血は出ない（みね打ち）。 */
window.makePolice=function(V,KT,H){
const T3=window.THREE,PI=Math.PI,hyp=Math.hypot,sc=V.sc;
const ST=[52,-4.4],TEMPLE=[74,-3.4],JAIL=-36;
const S={hit:new Set(),mode:'',t:0,ask:false,mom:false,hold:0};
const scared=new Map(),cops=[];let swing=false,build=null;
const mat=c=>new T3.MeshLambertMaterial({color:c}),box=(g,c,x,y,z,w,h,d)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m};
const label=(g,txt,y,z)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#ede1cb';x.fillRect(0,0,256,64);x.fillStyle='#1b1b24';x.font='800 40px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,34);const m=new T3.Mesh(new T3.PlaneGeometry(2.8,.7),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(c)}));m.position.set(0,y,z);g.add(m)};
/* 警察署の外観 */
{const g=new T3.Group();g.position.set(ST[0],0,-7.4);box(g,0xb8b4aa,0,1.8,0,5.4,3.6,2.4);box(g,0x2c344c,0,3.75,0,6,.3,2.9);box(g,0x1a1418,0,1,1.22,1.4,2,.06);for(const s of[-1,1]){box(g,0xffd98a,s*1.75,1.8,1.22,1,1.1,.05);for(let i=-1;i<=1;i++)box(g,0x2a2a34,s*1.75+i*.3,1.8,1.27,.07,1.1,.04);box(g,0x8a8680,s*.95,1.2,1.3,.24,2.4,.2)}
 label(g,'星見町 警察署',2.85,1.26);const l=new T3.Mesh(new T3.SphereGeometry(.2,10,8),new T3.MeshBasicMaterial({color:0xff4a3a}));l.position.set(0,2.35,1.4);g.add(l);sc.add(g)}
const cop=i=>{if(!cops[i]){const h=V.human({kimono:0x1c2440,haori:0x1c2440,obi:0xc9a45c,hakama:0x151a2c,boot:0x0e0c10,skin:0xeac3a0,hair:0x16121a,hat:0x1c2440,ol:false,s:.96});sc.add(h.root);cops[i]={h,x:0,z:0,down:0,on:false}}return cops[i]};
function summon(n,cx){for(let i=0;i<n;i++){const c=cop(i),s=i%2?1:-1;c.on=true;c.down=0;c.x=cx+s*(8+(i>>1)*.9);c.z=-2.6+(i%5)*1.1;c.h.root.visible=true;c.h.root.rotation.set(0,0,0)}}
const clearCops=()=>{for(const c of cops){c.on=false;c.h.root.visible=false}};
const residents=()=>[...V.folk.map(h=>h.root),...V.waiters.map(w=>w.h.root),...KT.movers.map(m=>m.g)];
function arrest(){clearCops();S.mode='jail';S.t=0;S.ask=false;S.mom=false;S.hit.clear();H.jailIn();H.se('gong');H.toast('捕まった……。牢屋で頭を冷やそう',3)}
function release(msg,x,z){S.mode='';S.t=0;S.hit.clear();clearCops();H.jailOut(x??ST[0],z??ST[1]+.6);H.toast(msg,3);H.se('star')}
function backdoor(){S.mode='chase';S.t=0;S.hold=0;S.hit.clear();H.jailOut(ST[0]-4,-1.6);summon(20,ST[0]-4);H.se('scream');H.toast('追手が20人！ Xでみね打ち、または月影寺の和尚さんへ',4)}
function monk(){S.mode='talk';H.say('和尚',['待たれよ。この寺に、何のご用かな。'],()=>H.say('官兵',['町で刀を振るった者を追っている。','ここへ逃げ込まなかったか？'],()=>H.say('和尚',['はて。今夜まいったのは、月と猫だけじゃ。','その方の背丈は？　着物の色は？　……ほう、見ておらんのう。'],()=>H.say('官兵',['む……。ほかを当たるぞ！'],()=>{clearCops();S.mode='';H.toast('和尚さんのおかげで逃げ切った',3);H.se('star')}))))}
function near(p){
 if(S.mode==='jail'){const x=p.x-JAIL;
  if(x<-1.7)return{n:'裏口から抜け出す',f:backdoor,x:JAIL-2.8,z:60,y:2.4};
  if(S.mom&&x>1.7)return{n:'外の手助けで脱出する',f:()=>release('母の手引きで、こっそり抜け出した'),x:JAIL+2.8,z:60,y:2.4};
  if(S.ask)return{n:'「反省しました」',f:()=>H.say('刑事',['よろしい。二度とするでないぞ。'],()=>release('反省して、出してもらえた')),x:p.x,z:p.z,y:2.4};
  return{n:'壁にもたれる',f:()=>H.toast(`刑事が来るまで、あと${Math.max(1,Math.ceil(60-S.t))}秒`,2),x:p.x,z:p.z,y:2.4}}
 if(hyp(p.x-ST[0],p.z-ST[1])<1.9)return{n:'警察署',f:()=>H.say('刑事',['町の平和は、われわれが守る。','人に刀を向ければ、牢屋行きだぞ。']),x:ST[0],z:ST[1],y:2.4};return null}
function update(dt,T,attacking){const p=H.p();
 /* 逃げた住民は、少しの間離れた所にいる（毎フレーム元の位置に足す） */
 for(const[o,q]of scared){q.t+=dt;if(q.t>8&&dt){scared.delete(o);continue}const k=Math.min(1,q.t/1.2)*Math.min(1,(8-q.t)/1.5);o.position.x+=q.dx*7*k;o.position.z+=q.dz*1.6*k;if(q.t<1.6)o.rotation.y=Math.atan2(q.dx,q.dz)}
 if(!dt)return;
 const hitNow=attacking&&!swing;swing=attacking;
 if(H.busy()){if(S.mode==='wanted'||S.mode==='chase'){S.mode='';clearCops()}return}
 if(hitNow&&(S.mode===''||S.mode==='wanted'))for(const o of residents()){if(!o.visible||scared.has(o))continue;const dx=o.position.x-p.x,dz=o.position.z-p.z,d=hyp(dx,dz);if(d>2.1||Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-p.a),Math.cos(Math.atan2(dx,dz)-p.a)))>1.4)continue;
  scared.set(o,{t:0,dx:Math.sign(dx)||1,dz:dz<0?-.6:.6});H.pop(o.position.x,2.2,o.position.z,'きゃあっ！','hurt');H.se('scream');
  if(S.mode===''){S.hit.add(o);if(S.hit.size>=3){S.mode='wanted';S.t=0;summon(10,p.x);H.toast('「そこの者、止まれ！」官兵が駆けつけた',3.5);H.se('roar')}else H.toast(`町の人を怖がらせた（${S.hit.size}／3）`,2)}break}
 if(S.mode==='jail'){S.t+=dt;if(!S.mom&&S.t>20){S.mom=true;H.say('母の声',['（窓の外から）……こっちです。右の窓が外れますよ。'])}
  if(!S.ask&&S.t>=60){S.ask=true;H.say('刑事',['一分たったぞ。どうだ、反省したか？'])}return}
 if(S.mode!=='wanted'&&S.mode!=='chase')return;
 S.t+=dt;let alive=0,touch=false;
 for(const c of cops){if(!c.on)continue;const r=c.h.root;
  if(c.down>0){c.down+=dt;r.rotation.x=-Math.min(1.45,c.down*4);r.position.set(c.x,.1,c.z);if(c.down>1.4){c.on=false;r.visible=false}continue}
  alive++;const dx=p.x-c.x,dz=p.z-c.z,d=hyp(dx,dz)||1,v=S.t<1?0:H.speed*(d>10?1.05:.72);
  if(d>.7){c.x+=dx/d*v*dt;c.z+=dz/d*v*dt}for(const o of cops)if(o!==c&&o.on){const ex=c.x-o.x,ez=c.z-o.z,e=hyp(ex,ez);if(e<.7&&e>0){c.x+=ex/e*dt*1.5;c.z+=ez/e*dt*1.5}}
  if(hitNow&&d<2.4){c.down=.001;H.pop(c.x,2,c.z,'みね打ち','weak');H.se('hit');continue}
  r.position.set(c.x,0,c.z);r.rotation.set(0,Math.atan2(dx,dz),0);c.h.pose(V.walk(T*11+c.x,1),.5);if(d<.9)touch=true}
 S.hold=touch&&S.t>2.5?S.hold+dt:Math.max(0,S.hold-dt);
 if(S.mode==='chase'&&hyp(p.x-TEMPLE[0],p.z-TEMPLE[1])<3.5){monk();return}
 if(S.hold>.8){arrest();return}
 if(!alive){S.mode='';H.toast('追手を振り切った！',3);H.se('star')}
 else if(S.t>50){S.mode='';clearCops();H.toast('追手は、あきらめて帰っていった',3)}}
return{update,near,get S(){return S},cops,reset(){S.mode='';S.hit.clear();scared.clear();clearCops()}}};
