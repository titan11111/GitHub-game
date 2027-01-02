/* 黒猫のしぐさ20種類。game.js の npc() から毎フレーム呼ぶ。見た目と音だけで、主人公に傷は与えない。 */
window.makeCat=function(V,H){
const PI=Math.PI,C=V.cat,g=C.g,T=V.T||{},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,S=Math.sin;
g.rotation.order='YXZ';
const LAMPS=[-42,-33,-24.5,-15.5,-6.5,2.2,12.5,22,31,40];
const c={x:-16,z:-2.6,y:0,yaw:PI/2,pit:0,rol:0,a:null,t:0,k:{},bag:[],n:0};
const say=(s,h=.85)=>H.pop(c.x,c.y+h,c.z,s,'star');
const turn=(a,r)=>{c.yaw+=Math.atan2(S(a-c.yaw),Math.cos(a-c.yaw))*r};
const face=(x,z)=>turn(Math.atan2(x-c.x,z-c.z),.25);
const legs=(a,b,d,e)=>C.lg.forEach((l,i)=>l.rotation.x=[a,b,d,e][i]);
const run=(sp=9,am=.55)=>{const s=S(c.t*sp)*am;legs(s,-s,-s,s)};
function go(x,z,v,dt,sp){const dx=x-c.x,dz=z-c.z,d=hyp(dx,dz);if(d<.12){legs(0,0,0,0);return true}const s=Math.min(d,v*dt),nx=c.x+dx/d*s,nz=c.z+dz/d*s;turn(Math.atan2(dx,dz),.3);if(H.ok(nx,nz)){c.x=nx;c.z=nz}else return true;run(sp||5+v*3);return false}
const spot=r=>{for(let i=0;i<8;i++){const x=cl(c.x+(Math.random()-.5)*r*2,-46,44),z=-2.9+Math.random()*2.6;if(H.ok(x,z))return[x,z]}return[c.x,c.z]};
const once=(key,at,f)=>{if(!c.k[key]&&c.t>=at){c.k[key]=1;f()}};
const sit=(k=1)=>{c.pit=-.55*k;c.y=.02;legs(.55*k,.55*k,-1.3*k,-1.3*k)};
const lie=()=>{c.y=-.15;legs(-1.45,-1.45,1.45,1.45)};
/* 名前: [長さ秒, 毎フレーム(p=主人公, dt)] */
const A={
 walk:[4,(p,dt)=>{c.k.to=c.k.to||spot(5);if(go(...c.k.to,1.3,dt))c.t=9;C.tl.rotation.x=-.4}],
 sit:[3.4,()=>{sit();C.tl.rotation.z=S(c.t*2)*.7}],
 sleep:[6,()=>{lie();C.hd.rotation.x=.45;C.tl.rotation.x=-1.4;once('z',1,()=>say('すぅ…',.6));once('z2',3.6,()=>say('すぅ…',.6))}],
 roll:[3.2,(p,dt)=>{once('s',0,()=>say('ごろごろ',.7));c.rol=S(c.t*3.4)*PI;c.y=.16*Math.abs(S(c.rol));legs(S(c.t*9)*.7-.6,S(c.t*9+2)*.7-.6,.6,.6);const nx=c.x+S(c.t*3.4)*dt*.7;if(H.ok(nx,c.z))c.x=nx}],
 hiss:[2.2,p=>{face(p.x,p.z);once('s',.15,()=>{say('シャーッ！');H.se('hiss')});c.pit=.22;c.y=.07;C.bd.scale.set(1.05,1.15,1.35);C.tl.rotation.x=.35;C.tl.scale.set(2.2,1,2.2);legs(-.15,-.15,.15,.15);g.position.x+=S(c.t*50)*.012}],
 spin:[2.8,()=>{c.yaw+=.24;run(16,.5);C.tl.rotation.z=1.1;once('s',1.6,()=>say('くるくる'))}],
 jump:[1.8,()=>{const k=(c.t%.9)/.9;c.y=S(k*PI)*.85;c.pit=(k-.5)*.9;legs(-k,-k,k,k)}],
 scratch:[3,(p,dt)=>{if(!c.k.in){if(go(p.x+(c.x<p.x?-.5:.5),p.z,2.6,dt))c.k.in=1;c.t=Math.min(c.t,.8);return}face(p.x,p.z);c.pit=-.75;c.y=.1;legs(-1.4+S(c.t*22)*.6,-1.4-S(c.t*22)*.6,.75,.75);once('s',1,()=>{say('バリバリ！');H.se('dodge');V.burst((c.x+p.x)/2,.55,(c.z+p.z)/2,0xfff3c4,10,2,.07,3,.35)})}],
 rub:[4,(p,dt)=>{const a=c.t*2.4;go(p.x+S(a)*.62,p.z+Math.cos(a)*.62,2,dt,8);C.tl.rotation.x=.25;C.tl.rotation.z=S(c.t*6)*.3;once('s',.8,()=>say('すりすり'));once('m',2.4,()=>H.se('meow'))}],
 stretch:[2.4,()=>{const k=Math.min(1,S(Math.min(1,c.t/2.4)*PI)*1.6);c.pit=.5*k;c.y=-.03*k;legs(-1*k,-1*k,-.5*k,-.5*k);C.tl.rotation.x=.4*k}],
 wash:[3.6,()=>{sit();C.lg[0].rotation.x=-1.9+S(c.t*9)*.3;C.hd.rotation.x=.25+S(c.t*9)*.18;C.hd.rotation.z=-.25}],
 groom:[3.4,()=>{sit(.8);C.hd.rotation.y=-1.7;C.hd.rotation.x=.55+S(c.t*10)*.15}],
 claw:[3,(p,dt)=>{c.k.to=c.k.to||[LAMPS.reduce((a,b)=>Math.abs(b-c.x)<Math.abs(a-c.x)?b:a),-3.2];if(!c.k.in){if(go(...c.k.to,2,dt))c.k.in=1;c.t=0;return}turn(PI,.3);c.pit=-1.05;c.y=.14;legs(-.7+S(c.t*16)*.5,-.7-S(c.t*16)*.5,1.05,1.05);once('s',.6,()=>say('ガリガリ'))}],
 climb:[4.2,(p,dt)=>{c.k.to=c.k.to||[LAMPS.reduce((a,b)=>Math.abs(b-c.x)<Math.abs(a-c.x)?b:a),-3.34];if(!c.k.in){if(go(...c.k.to,2.4,dt))c.k.in=1;c.t=0;return}turn(PI,.4);c.pit=-1.45;const t=c.t;c.y=.2+(t<2.4?t*.55+S(t*14)*.04:Math.max(0,1.32-(t-2.4)*1.5));if(t<2.4)run(15,.7);else legs(-1,-1,.3,.3);once('a',.4,()=>say('よじ…'));once('b',2.5,()=>say('ずるずる…',1))}],
 tram:[7,(p,dt)=>{const t=V.tram.position,d=t.x-c.x;once('s',.2,()=>{say('待てー！');H.se('meow')});const z=cl(t.z+1.5,-2.9,-.4);if(go(cl(t.x-2.6*Math.sign(d||1),-46,44),z,5.2,dt,22))legs(0,0,0,0);else{c.y=Math.abs(S(c.t*11))*.16;c.pit=S(c.t*11)*.18}}],
 chase:[4,(p,dt)=>{c.k.to=c.k.to||spot(4);const[x,z]=c.k.to,fx=x+S(c.t*3)*.6,fy=.9+S(c.t*5)*.25;once('p',0,()=>say('ひらり',1.2));if(Math.random()<.35)V.burst(fx,fy,z,0xffc8da,1,.2,.09,0,.25);if(go(fx,z,3,dt,14))c.k.to=spot(3);c.y=Math.max(0,S(c.t*5))*.55;c.pit=-c.y*.9}],
 pounce:[3,(p,dt)=>{if(c.t<1.7){face(p.x,p.z);lie();c.y=-.1;g.position.x+=S(c.t*30)*.015;C.tl.rotation.z=S(c.t*14)*.6;c.k.to=[p.x+(c.x<p.x?-.55:.55),p.z]}else{go(...c.k.to,5,dt,20);const k=Math.min(1,(c.t-1.7)/.6);c.y=S(k*PI)*.75;c.pit=(k-.5);once('s',1.7,()=>say('とうっ！'))}}],
 follow:[6,(p,dt)=>{if(hyp(p.x-c.x,p.z-c.z)>1.3)go(p.x,p.z,Math.min(6.4,1.5+hyp(p.x-c.x,p.z-c.z)),dt);else{sit();face(p.x,p.z)}C.tl.rotation.x=.3}],
 flee:[2,(p,dt)=>{c.k.to=c.k.to||[cl(c.x+(c.x<p.x?-6:6),-46,44),-2.8+Math.random()*2.4];once('s',0,()=>say('ぴゅーっ'));if(go(...c.k.to,6,dt,24))c.t=9}],
 meow:[2.2,p=>{sit();face(p.x,p.z);C.hd.rotation.x=-.35*Math.max(0,S(c.t*5));once('s',.3,()=>{say('にゃー');H.se('meow')})}]
};
const NAMES={walk:'歩く',sit:'座る',sleep:'眠る',roll:'ごろごろ転がる',hiss:'シャーと怒る',spin:'くるくる回る',jump:'跳ねる',scratch:'引っかく',rub:'足にすりすり',stretch:'のび',wash:'顔を洗う',groom:'毛づくろい',claw:'柱で爪とぎ',climb:'街灯によじ登る',tram:'電車を追いかける',chase:'花びらを追う',pounce:'狙って飛びつく',follow:'ついてくる',flee:'逃げ出す',meow:'鳴く'};
const FREE=['walk','sit','sleep','roll','spin','jump','stretch','wash','groom','claw','climb','chase','meow','walk'];
const NEAR=['rub','scratch','hiss','pounce','follow','roll','meow','flee'];
const draw=list=>{let b=c.k['b'+list.length];const key=list===NEAR?'near':'free';c[key]=c[key]&&c[key].length?c[key]:[...list].sort(()=>Math.random()-.5);return c[key].pop()};
function begin(n){c.a=n;c.t=0;c.k={};c.n++}
let tramX=null,cool=0,was=false;
/* つかまえると、しばらく後ろをついてくる */
const TAG=60;
function tag(){c.caught=TAG;begin('follow');say('にゃあ♪',1);H.se('meow');V.burst(c.x,.8,c.z,0xffc8da,14,2,.09,2,.5)}
function trail(dt,p){c.caught-=dt;const bx=p.x-S(p.a)*1.1,bz=p.z-Math.cos(p.a)*1.1,d=hyp(bx-c.x,bz-c.z);
 if(d>9){c.x=bx;c.z=bz}
 c.y=0;c.pit=0;c.rol=0;C.hd.rotation.set(0,0,0);C.bd.scale.set(.8,.8,1.5);C.tl.scale.set(1,1,1);C.tl.rotation.set(.3,0,S(c.t*3)*.3);
 if(d>.35){const s=Math.min(d,Math.min(14,2+d*3)*dt);turn(Math.atan2(bx-c.x,bz-c.z),.35);c.x+=(bx-c.x)/d*s;c.z+=(bz-c.z)/d*s;run(14);c.y=Math.abs(S(c.t*9))*.09}else{sit();turn(Math.atan2(p.x-c.x,p.z-c.z),.2)}
 c.t+=dt;g.position.set(c.x,c.y,c.z);g.rotation.set(c.pit,c.yaw,c.rol);
 if(c.caught<=0){c.caught=0;say('にゃ〜（またね）',1);begin('walk')}}
function update(dt,p,free,inside){if(!dt)return;dt=Math.min(dt,.06);cool-=dt;
 if(c.caught>0){if(!inside)trail(dt,p);return}
 const t=V.tram.position,tv=tramX===null?0:(t.x-tramX)/dt;tramX=t.x;const d=hyp(p.x-c.x,p.z-c.z),near=free&&d<2.6;
 if(!c.a)begin('walk');
 else if(V.tram.visible&&Math.abs(tv)>.8&&Math.abs(tv)<30&&Math.abs(t.x-c.x)<9&&cool<=0&&c.a!=='tram'){cool=30;begin('tram')}
 else if(near&&!was&&FREE.includes(c.a)&&c.a!=='climb')begin(draw(NEAR));
 else if(c.t>=A[c.a][0])begin(near?draw(NEAR):draw(FREE));
 was=near;
 c.y=0;c.pit=0;c.rol=0;C.hd.rotation.set(0,0,0);C.bd.scale.set(.8,.8,1.5);C.tl.scale.set(1,1,1);C.tl.rotation.set(-.4,0,S(T.value+c.t*2)*.4||S(c.t*2)*.4);
 if(c.a==='walk'||c.a==='tram'||c.a==='follow'||c.a==='flee')legs(0,0,0,0);
 g.position.set(c.x,0,c.z);A[c.a][1](p,dt);c.t+=dt;
 const sx=g.position.x-c.x;g.position.set(c.x+(Math.abs(sx)<.05?sx:0),c.y,c.z);g.rotation.set(c.pit,c.yaw,c.rol)}
return{update,tag,c,names:NAMES,force:n=>{begin(n)}}};
