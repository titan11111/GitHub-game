/* 舞台：エリアの景色・色・地形・災害とトラップ。景色番号 0工場 1深海 2要塞 3劇場 4生命回路 5地底 6氷河 7金星 8火山 9宇宙 10土星 */
const SCN=[
{n:'はいこうじょう',s:'s0',c:['#f7e6c4','#e39b6d','#8a4b5c','#2b1b33']},
{n:'しんかい',s:'s1',c:['#d8f3ea','#62b6b0','#2a6280','#0f1f3d'],g:['rock',9,118]},
{n:'きかい ようさい',s:'s2',c:['#e9ecef','#9aa9b8','#50607a','#1a2033'],g:['steel',12,116]},
{n:'くぐつの とう',s:'s3',c:['#f7dfe8','#d07aa0','#6d2f68','#1f0f2c']},
{n:'せいめい かいろ',s:'s4',c:['#e3ffd9','#5fd0a0','#1f6f78','#0b1a33'],g:['flesh',8,120]},
{n:'ちてい どうくつ',s:'su',c:['#f6e4b4','#c08f58','#614352','#1d1526'],g:['rock',9,119]},
{n:'ひょうが',s:'si',c:['#f4fbff','#9fd0ea','#4f7fb8','#1b2553'],g:['ice',8,118]},
{n:'きんせい',s:'sv',c:['#fff0b0','#eeb13f','#a35a2a','#3b1a24'],g:['hill',0,117]},
{n:'かざん',s:'sf',c:['#ffe39a','#f0733a','#8e2436','#230d1c'],g:['lava',6,116]},
{n:'うちゅう',s:'sp',c:['#eef0ff','#9a8fe0','#4a3a8c','#110f2e'],open:1},
{n:'どせい',s:'s3',c:['#fff1cf','#dcae7c','#7a5a86','#1c1636'],open:1}];
/* ---- 新しい景色 ---- */
BG[5]=(()=>{const R=rnd(31),f=strip(),m=strip(),n=strip();
 for(let k=0;k<9;k++){const y=10+k*13;for(let x=0;x<BW;x++){const Y=y+Math.sin(x*Math.PI/80+k)*4+Math.sin(x*Math.PI/32+k*2)*2;f.p(x,Y,2);if((x+k)%2)f.p(x,Y+1,2);if((x*7+k*13)%29===0)f.r(x,Y+4,2,1,2)}}
 /* 化石 */
 const bone=(x,y)=>{m.f(x,y,11,8,2).f(x-3,y-1,3,2.6,3).f(x-9,y+3,5,3.4,2);for(let q=0;q<4;q++)m.p(x-13+q*2,y+6,3);for(let q=0;q<9;q++){m.f(x+15+q*6,y-1+Math.sin(q*.5)*3,2.4,2.4,2);if(q<7)for(let j=0;j<11-q;j++)m.p(x+15+q*6+j*.25,y+2+j+Math.sin(q*.5)*3,2)}};bone(60,84);bone(222,46);
 /* 光る結晶 */
 for(const[x,y,u]of[[20,FH-8,-1],[128,6,1],[170,FH-8,-1],[290,6,1],[306,FH-8,-1]])for(let q=0;q<4;q++){const h=14+R()*20,X=x+q*7-10,l=(q-1.5)*3;m.poly([[X-3,y],[X-3+l,y+u*h*.8],[X+l,y+u*h],[X+3+l,y+u*h*.8],[X+3,y]],2);m.l(X-2,y,X-2+l,y+u*h*.8,1).l(X-1,y,X-1+l,y+u*h*.85,1);m.p(X+l,y+u*h,0)}
 return{base:3,dark:true,l:[[f,.2],[m,.5]]}})();
BG[6]=(()=>{const R=rnd(17),f=strip(),m=strip();
 for(let x=0;x<BW;x++)for(let k=0;k<3;k++){const y=14+k*9+Math.sin(x*Math.PI/80+k)*5+Math.sin(x*Math.PI/40+k*2)*3;for(let j=0;j<6-k;j++)if((x+(y|0)+j)&1)f.p(x,y+j,1)}
 for(let k=0;k<7;k++){const x=k*46+R()*16,h=40+R()*34,w=24+R()*12;f.poly([[x-w,FH],[x,FH-h],[x+w,FH]],1);f.poly([[x,FH-h],[x+w,FH],[x+w*.2,FH]],1,2);f.poly([[x-w*.24,FH-h*.76],[x,FH-h],[x+w*.24,FH-h*.76],[x+w*.08,FH-h*.68],[x-w*.06,FH-h*.8]],0)}
 for(let k=0;k<6;k++){const x=k*54+R()*18,h=22+R()*30,l=R()*10-5;m.poly([[x-9,FH],[x-6+l,FH-h*.7],[x+l,FH-h],[x+5+l,FH-h*.8],[x+10,FH]],1);m.poly([[x+l,FH-h],[x+5+l,FH-h*.8],[x+10,FH],[x+2,FH]],2);m.l(x+l,FH-h,x-6+l,FH-h*.7,3).l(x-6+l,FH-h*.7,x-9,FH,3).l(x+l,FH-h,x+5+l,FH-h*.8,3).l(x+5+l,FH-h*.8,x+10,FH,3).l(x-3+l,FH-h*.75,x-4,FH,0)}
 return{base:0,dark:false,l:[[f,.15],[m,.5]],snow:1}})();
BG[7]=(()=>{const R=rnd(23),f=strip(),m=strip();
 for(let y=0;y<FH;y++)for(let x=0;x<BW;x++){const v=Math.sin(y*.19+Math.sin(x*Math.PI/80)*1.4)+Math.sin(y*.07+x*Math.PI/160)*.7+((BAY[(y&3)*4+(x&3)]/16)-.5)*.9;f.p(x,y,v>.75?0:v<-1.05?2:1)}
 for(let k=0;k<5;k++){const x=k*64+R()*20,w=26+R()*10,h=16+R()*10;m.poly([[x-w,FH],[x-w*.7,FH-h*.8],[x-w*.4,FH-h],[x+w*.4,FH-h],[x+w*.7,FH-h*.8],[x+w,FH]],2);m.f(x,FH-h,w*.3,2,3);m.l(x-w*.4,FH-h,x+w*.4,FH-h,1);for(let q=0;q<4;q++)m.l(x-w*.5+q*w*.3,FH-h+4,x-w*.7+q*w*.44,FH,3)}
 return{base:1,dark:false,l:[[f,.25],[m,.5]],storm:1}})();
BG[8]=(()=>{const R=rnd(41),f=strip(),m=strip();
 for(let y=0;y<60;y++)for(let x=0;x<BW;x++)if(Math.sin(y*.16+Math.sin(x*Math.PI/40)*1.2)+BAY[(y&3)*4+(x&3)]/16>1.35)f.p(x,y,2);
 for(let k=0;k<3;k++){const x=k*107+40,h=70-k*12,w=52;f.poly([[x-w,FH],[x-9,FH-h],[x+9,FH-h],[x+w,FH]],2);f.poly([[x-7,FH-h],[x+7,FH-h],[x+4,FH-h+5],[x-4,FH-h+5]],0);for(let q=0;q<3;q++){let X=x-4+q*4;for(let j=0;j<h-8;j++){X+=Math.sin(j*.3+q*2+k)*.7+(q-1)*.35;f.p(X,FH-h+4+j,j<h*.4?0:1).p(X+1,FH-h+4+j,1)}}for(let q=0;q<5;q++)f.f(x+q*7,FH-h-6-q*6,4+q*1.6,3+q,2)}
 for(let k=0;k<6;k++){const x=k*54+R()*20,h=16+R()*22;m.poly([[x-13,FH],[x-8,FH-h*.7],[x-2,FH-h],[x+3,FH-h*.75],[x+12,FH]],3);m.l(x-13,FH,x-8,FH-h*.7,1).l(x-8,FH-h*.7,x-2,FH-h,1).l(x-2,FH-h,x+3,FH-h*.75,1).l(x+3,FH-h*.75,x+12,FH,2)}
 return{base:3,dark:true,l:[[f,.12],[m,.5]],ember:1}})();
const stars_=(R,s,n)=>{for(let k=0;k<n;k++){const x=R()*BW,y=R()*FH;s.p(x,y,k%4?2:1);if(k%19===0){s.p(x,y,0).p(x-1,y,1).p(x+1,y,1).p(x,y-1,1).p(x,y+1,1)}}};
BG[9]=(()=>{const R=rnd(51),f=strip(),g=strip(),m=strip();stars_(R,f,130);
 g.e(70,FH+22,78,64,3,1,1.1);for(let k=0;k<9;k++){const x=20+R()*100,y=FH-34+R()*30;g.f(x,y,3+R()*5,1.6+R()*2,3)}
 g.e(236,34,15,15,3,.6,.9).f(231,30,4,3,2).f(241,39,3,2,3);
 /* こわれた人工衛星 */
 for(const[x,y]of[[150,86],[300,60]]){m.r(x,y,12,9,2).r(x,y,12,1,1).r(x-17,y+2,14,5,2).r(x+15,y+2,14,5,2).l(x-3,y+4,x,y+4,1).l(x+12,y+4,x+15,y+4,1);for(let q=0;q<4;q++)m.r(x-15+q*3,y+2,1,5,3).r(x+17+q*3,y+2,1,5,3);m.l(x+6,y,x+9,y-6,1).p(x+9,y-7,0)}
 return{base:3,dark:true,l:[[f,.05],[g,.12],[m,.5]]}})();
BG[10]=(()=>{const R=rnd(61),f=strip(),g=strip(),m=strip();stars_(R,f,90);
 const X=150,Y=52;const ringy=(s,front)=>{for(let y=-30;y<=30;y++)for(let x=-84;x<=84;x++){const v=y-x*.16,q=Math.hypot(x/84,v/17);if(q>1||q<.6||(q>.8&&q<.84))continue;if((v>0)!==front)continue;const c=q>.84?((x+y)&1?2:1):q>.7?1:2;s.p(X+x,Y+y,c)}};
 ringy(g,false);for(let y=-38;y<=38;y++)for(let x=-38;x<=38;x++){const q=(x*x+y*y)/1444;if(q>1)continue;const z=Math.sqrt(1-q);let l=(-x*.5-y*.45)/38+z*.6+Math.sin((y-x*.16)*.42)*.16+((BAY[(y&3)*4+(x&3)]/16)-.5)*.34;g.p(X+x,Y+y,l>.72?0:l>.34?1:l>.02?2:3)}ringy(g,true);
 for(let k=0;k<70;k++){const x=R()*BW,y=96+R()*26+Math.sin(x*Math.PI/160)*3;m.r(x,y,1+(R()*3|0),1,R()<.4?1:2)}
 return{base:3,dark:true,l:[[f,.04],[g,.1],[m,.7]]}})();
/* 景色ごとの動く空気 */
function air(i,t,sx){const b=BG[i];if(b.snow)for(let k=0;k<26;k++){const x=((k*53-sx*(.7+k%3*.25)-t*.4)%W+W)%W,y=(k*37+t*(.5+k%3*.25))%FH;px(x+Math.sin(t*.04+k)*3,y,k%3?1:2)}
 if(b.ember)for(let k=0;k<20;k++){const x=((k*47-sx*.8)%W+W)%W,y=FH-((k*31+t*(.4+k%4*.2))%FH);px(x+Math.sin(t*.06+k)*4,y,k%3?1:0)}
 if(b.storm&&t%430<5)for(let p=0;p<FH*W;p++)if(fb[p]<2)fb[p]=0}

/* ================= 地形：右端で1列ずつ作る。目標の高さを変えると急に狭くなる ================= */
const TN=1024,ter={t:new Float32Array(TN),b:new Float32Array(TN),col:0,on:false,st:'rock',T:0,B:FH,tT:0,tB:FH,sl:1,wav:null,ph:0};
const hsh=n=>{n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function terInit(g){ter.on=!!g;ter.wav=null;ter.sl=1;if(!g){ter.T=ter.tT=0;ter.B=ter.tB=FH}else{ter.st=g[0];ter.T=ter.tT=ter.bT=g[1];ter.B=ter.tB=ter.bB=g[2]}ter.col=Math.floor(G.sx);terGen()}
function terGen(){const end=Math.floor(G.sx)+W+3;if(ter.col<end-W-8)ter.col=end-W-8;while(ter.col<end){const c=ter.col++;if(ter.wav){const w=ter.wav,y=64+Math.sin((ter.ph+=1/w.p))*w.a;ter.tT=y-w.g/2;ter.tB=y+w.g/2}
  ter.T+=clamp(ter.tT-ter.T,-ter.sl,ter.sl);ter.B+=clamp(ter.tB-ter.B,-ter.sl,ter.sl);let a=ter.T,b=ter.B;
  if(ter.st==='steel'){if(c%16){a=ter.t[(c-1)&(TN-1)];b=ter.b[(c-1)&(TN-1)]}else{a=Math.round(a/4)*4;b=Math.round(b/4)*4}}
  else if(ter.st==='flesh'){a+=Math.sin(c*.16)*2+Math.sin(c*.05);b+=Math.sin(c*.13+1)*2}
  else if(ter.st==='ice'){const k=c%22;a+=k<9?(4.5-Math.abs(k-4.5))*1.1:0;b-=((c+9)%31)<6?1.5:0}
  else if(ter.st==='hill')b+=Math.sin(c*.05)*3+Math.sin(c*.13)*1.5;
  else{a+=hsh(c>>1)*3-1+(c%46<8?(4-Math.abs(c%46-4))*1.5:0);b-=hsh((c>>1)+999)*3-1+(c%38<8?(4-Math.abs(c%38-4))*1.3:0)}
  ter.t[c&(TN-1)]=a;ter.b[c&(TN-1)]=b}}
const terAt=x=>{if(!ter.on)return[0,FH];const c=Math.min(ter.col-1,Math.floor(G.sx)+(x|0))&(TN-1);return[ter.t[c],ter.b[c]]};
function terDraw(t){if(!ter.on)return;const s=Math.floor(G.sx),st=ter.st;for(let x=0;x<W;x++){const c=s+x,i=c&(TN-1),a=ter.t[i]|0,b=ter.b[i]|0;
  const put=(y,d,up)=>{let v;/* dは表面からの深さ */
   if(st==='steel'){const u=c%16;v=d===0?3:d===1?0:u===0?3:(u===4||u===11)&&(y%12===5)?3:d>4&&u>3&&u<12&&y%12>7&&y%12<11?2:1}
   else if(st==='ice'){v=d===0?3:d<3?0:((c+y*(up?1:-1))%13+13)%13<2?0:d>12&&((c+y)&1)?2:1}
   else if(st==='flesh'){v=d===0?0:d===1?1:Math.sin(c*.21+y*.3+t*.05)>.82?1:2;if(c%24<2&&d>3)v=3}
   else if(st==='hill'){v=d===0?3:d===1?1:((c+y)&1)&&d<5?3:2;if(hsh(c*31+y*7)>.96)v=3}
   else if(st==='lava'){v=d===0?1:d===1?2:hsh((c>>1)*17+(y>>1)*131)>.86?2:3;if(!up&&y>118){v=Math.sin(c*.17+t*.09)+Math.sin(c*.31-t*.05)>.5?0:1;if(y===119)v=0}}
   else{const dk=darkBg;v=d===0?(dk?1:3):d<4&&((c+y)&1)?1:2;if(hsh((c>>1)*13+(y>>1)*57)>.9)v=3}
   fb[y*W+x]=v};
  for(let y=0;y<=a&&y<FH;y++)put(y,a-y,true);for(let y=Math.max(0,b);y<FH;y++)put(y,y-b,false)}}

/* ================= 災害とトラップ ================= */
S.rock=[0,1,2].map(z=>[0,1].map(v=>{const r=[5,8,12][z],n=r*2+5,s=new Sc(n,n),c=n/2-.5,P_=[];for(let i=0;i<9;i++){const a=i/9*6.283+v*.35,q=r*(.82+hsh(i*7+z*31+v*3)*.24);P_.push([c+Math.cos(a)*q,c+Math.sin(a)*q])}const k=new Sc(n,n).e(c,c,r+1,r+1,2.7,0,.5),m=new Sc(n,n).poly(P_,1);for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m.g(x,y)!==T)s.p(x,y,Math.min(3,k.g(x,y)===T?2:k.g(x,y)));for(let q=0;q<z+1;q++){const x=c-r*.35+q*r*.5,y=c-r*.2+(q&1)*r*.5,w=r*.2+1;s.f(x,y,w,w*.8,2).p(x-1,y-1,3)}return s.out()}));
S.icic=(()=>{const s=new Sc(11,20);s.poly([[0,0],[10,0],[7,9],[5,19],[3,9]],1);s.poly([[1,0],[4,0],[4,14]],0).poly([[7,0],[10,0],[6,12]],2);return s.out()})();
S.stal=(()=>{const s=new Sc(13,20);s.poly([[0,0],[12,0],[8,9],[6,19],[3,8]],2);s.poly([[1,0],[5,0],[5,13]],1).p(9,4,3).p(7,8,3).p(8,2,3);return s.out()})();
S.fire2=[0,1].map(i=>{const s=new Sc(11,11);s.f(5,5,3.6,3.6,1).f(5,5.4,2,2,0).p(5+(i?2:-2),1,1).p(5,1,1);return s.out()});
S.acid=[0,1].map(i=>{const s=new Sc(7,10);s.f(3,6,2.3,2.3,0).l(3,1+i,3,5,0).p(4,7,1).p(3,8,1);return s.out()});
S.frag=[0,1].map(i=>new Sc(9,8).poly(i?[[1,3],[4,0],[8,3],[5,7]]:[[0,4],[3,1],[8,2],[6,6]],0).p(5,4,1).p(5,5,1).out());
S.mine=[0,1].map(i=>{const s=new Sc(19,19);for(let q=0;q<8;q++){const a=q*.785;s.l(9,9,9+Math.cos(a)*8,9+Math.sin(a)*8,2)}s.e(9,9,5.6,5.6,2.6,.4);s.f(9,9,2,2,i?0:3);return s.out()});
S.block=[0,1].map(i=>{const s=new Sc(16,16);s.r(0,0,16,16,1).r(0,0,16,1,0).r(0,0,1,16,0).r(0,15,16,1,3).r(15,0,1,16,3).l(3,3,8,6,2).l(8,6,6,11,2).l(11,3,13,8,2);if(i)s.l(1,8,14,5,3).l(7,1,9,14,3).l(3,12,12,11,3);return s});
const EBS={big:()=>S.big,home:()=>S.home,fire:()=>S.fire2,ice:()=>[S.icic,S.icic],stal:()=>[S.stal,S.stal],acid:()=>S.acid,frag:()=>S.frag};
const obs=[];let AIR={rain:0,wind:0,wv:0};
const hz=(x,y,vx,vy,k,g,r)=>{if(eb.length<140)eb.push({x,y,vx,vy,k,g,r,t:0,hz:1})};
const inR=(R,x,y,p)=>x>R[0]-p&&x<R[0]+R[2]+p&&y>R[1]-p&&y<R[1]+R[3]+p;
const stripe=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,((i+j)>>2)&1?3:0)};
const OBS={
/* 上下から打ち出すプレス機 */
press(top,x=W+12){const o={x,top:!!top,t:0,len:12};o.upd=()=>{const c=o.t%130;o.len=c<62?12:c<70?12+(c-62)*8:c<92?76:Math.max(12,76-(c-92)*2.2);if(c===30&&o.x<W)Snd.fx('tele');if(c===70&&o.x<W){Snd.fx('boom');G.shake=Math.max(G.shake,8);for(let q=-1;q<2;q++)add({k:'puff',x:o.x+q*9,y:o.top?76:FH-76,t:0,l:14,vx:q*.7,vy:0})}};
 o.rects=()=>[[o.x-11,o.top?0:FH-o.len,22,o.len]];o.soon=()=>o.t%130>28&&o.t%130<72?[[o.x-11,o.top?0:FH-78,22,78]]:[];
 o.draw=()=>{const c=o.t%130,j=c>30&&c<62?(o.t&2?1:-1):0,x=o.x+j,L=o.len,y=o.top?0:FH-L;rect(x-6,y,12,L,2);rect(x-6,y,2,L,1);rect(x+5,y,1,L,3);rect(x-7,y,1,L,3);const h=o.top?L-10:FH-L;stripe(x-11,h,22,9);box(x-12,h-1,24,11,3);if(j&&(o.t>>2)&1){const Y=o.top?L+6:FH-L-10;text('！',o.x-4,Y,darkBg?0:3)}};return o},
/* 近づくと落ちてくるつらら・つるし岩。はね返せる */
drop(k,x=W+8){const o={x,t:0,f:0};o.upd=()=>{if(o.f){if(++o.f>22){hz(o.x,terAt(o.x)[0]+9,-G.dx*.5,.5,k,.075,4);o.gone=1}}else if(o.x-P.x<46&&o.x>P.x-6){o.f=1;Snd.fx('tele')}};o.rects=()=>[[o.x-3,terAt(o.x)[0]-2,6,17]];o.soon=()=>o.f?[[o.x-5,0,10,FH]]:[];o.draw=()=>spr(k==='ice'?S.icic:S.stal,o.x+(o.f&&(o.t&2)?1:0),terAt(o.x)[0]+8);return o},
/* 隕石：撃つと割れる。はね返すと敵へ飛ぶ */
rock(y,z=1,vx=-.5,vy=0,x=W+16){const o={x,y,z,hp:[1,3,6][z],vx,vy,t:0,r:[5,8,12][z],rk:1};o.upd=()=>{o.x+=o.vx;o.y+=o.vy;if(o.y<o.r||o.y>FH-o.r)o.vy*=-1};
 o.hit=(d)=>{o.hp-=d;Snd.fx('hit');spark(o.x,o.y,3,1);if(o.hp<=0){o.gone=1;Snd.fx('boom');boom(o.x,o.y);gain(50*(o.z+1));if(o.z)for(const s of[-1,1])obs.push(OBS.rock(o.y+s*5,o.z-1,-.7,s*(.4+Math.random()*.4),o.x+4))}};o.draw=()=>spr(S.rock[o.z][(o.t>>4)&1],o.x,o.y);return o},
/* 機雷：近づくと光って破裂 */
mine(y,x=W+10){const o={x,y,t:0,r:7,hp:2,rk:1,f:0};o.upd=()=>{o.y+=Math.sin(o.t*.05)*.2;if(o.f){if(++o.f>34)o.pop()}else if(dist(o.x,o.y,P.x,P.y)<40){o.f=1;Snd.fx('warn')}};o.pop=()=>{o.gone=1;boom(o.x,o.y);Snd.fx('boom');for(let q=0;q<8;q++)shoot(o.x,o.y,q/8*TAU+.2,1.25)};o.hit=d=>{o.hp-=d;Snd.fx('hit');if(o.hp<=0){gain(100);o.pop()}};o.draw=()=>spr(S.mine[(o.t>>(o.f?1:4))&1],o.x,o.y,false,o.f&&(o.t>>2)&1?1:0);return o},
/* こわせる壁 */
wall(hole=-1,x=W+10){for(let i=0;i<7;i++)if(i!==hole){const o={x,y:12+i*17.4,t:0,r:8,hp:4,rk:0,sq:1};o.upd=()=>{};o.hit=d=>{o.hp-=d;Snd.fx('hit');spark(o.x,o.y,2,1);if(o.hp<=0){o.gone=1;Snd.fx('boom');spark(o.x,o.y,9,1);gain(30)}};o.rects=()=>[[o.x-8,o.y-8,16,16]];o.draw=()=>spr(S.block[o.hp<3?1:0],o.x,o.y);obs.push(o)}},
/* 噴火口：火の玉を山なりに吐く */
vent(n=3,x=W+8){const o={x,t:0};o.upd=()=>{const c=o.t%120;if(c===40&&o.x<W&&o.x>8)Snd.fx('tele');if(c>64&&c<64+n*8&&c%8===0&&o.x>0){hz(o.x,terAt(o.x)[1]-8,rand(-1.1,.7),rand(-2.9,-2.1),'fire',.045,3);Snd.fx('hit')}};o.draw=()=>{const y=terAt(o.x)[1]|0,c=o.t%120;rect(o.x-8,y-3,17,5,2);rect(o.x-6,y-6,13,4,2);box(o.x-6,y-6,13,3,3);rect(o.x-4,y-6,9,2,c>40&&(o.t>>2)&1?0:1);if(c>40&&c<66)for(let q=0;q<3;q++)px(o.x+rand(-4,4),y-8-rand(0,8),0)};return o},
/* 火柱 */
pillar(x=W+8,h=84){const o={x,t:0};o.u=()=>{const c=o.t%150;return c<70?0:c<78?(c-70)/8:c<112?1:Math.max(0,1-(c-112)/14)};o.upd=()=>{const c=o.t%150;if(c===28&&o.x<W)Snd.fx('tele');if(c===70&&o.x<W&&o.x>0){Snd.fx('laser');G.shake=Math.max(G.shake,7)}};o.rects=()=>{const u=o.u();return u>.2?[[o.x-6,terAt(o.x)[1]-h*u,12,h*u]]:[]};o.soon=()=>o.t%150>24&&o.t%150<80?[[o.x-6,terAt(o.x)[1]-h,12,h]]:[];
 o.draw=()=>{const c=o.t%150,y=terAt(o.x)[1]|0,u=o.u();if(c>28&&c<70&&(o.t>>2)&1){line(o.x-6,y,o.x-6,y-h,0,4,o.t>>1);line(o.x+6,y,o.x+6,y-h,0,4,o.t>>1)}if(u>0){const H=h*u;for(let j=0;j<H;j++){const w=6+Math.sin(j*.35-o.t*.7)*1.8-(j>H-10?(j-H+10)*.5:0),Y=y-j;rect(o.x-w-1,Y,w*2+2,1,3);rect(o.x-w,Y,w*2,1,1);rect(o.x-w*.5,Y,w,1,0)}}rect(o.x-8,y-2,17,3,1)};return o},
/* すき間が動く門 */
gate(y=64,gap=46,amp=26,x=W+12){const o={x,t:rand(0,99)|0};o.y=()=>y+Math.sin(o.t*.026)*amp;o.upd=()=>{};o.rects=()=>{const c=o.y();return[[o.x-9,0,18,c-gap/2],[o.x-9,c+gap/2,18,FH-c-gap/2]]};o.draw=()=>{for(const[a,b,w,h]of o.rects()){rect(a,b,w,h,1);rect(a,b,2,h,0);rect(a+w-3,b,3,h,2);for(let q=4;q<h;q+=11)rect(a+5,b+q,7,2,3);box(a,b,w,h,3)}const c=o.y();stripe(o.x-9,c-gap/2-7|0,18,6);stripe(o.x-9,c+gap/2+1|0,18,6)};return o},
/* 電気の門：流れたり止まったり */
zap(y0=0,y1=FH,ph=0,x=W+8){const o={x,t:ph};const on=()=>o.t%124>76;o.upd=()=>{if(o.t%124===77&&o.x<W&&o.x>0)Snd.fx('laser')};const ends=()=>{const[a,b]=terAt(o.x);return[Math.max(y0,a),Math.min(y1,b)]};o.rects=()=>{const[a,b]=ends();return on()?[[o.x-3,a,6,b-a],[o.x-6,a,12,8],[o.x-6,b-8,12,8]]:[[o.x-6,a,12,8],[o.x-6,b-8,12,8]]};o.soon=()=>{const[a,b]=ends();return o.t%124>40?[[o.x-3,a,6,b-a]]:[]};
 o.draw=()=>{const[a,b]=ends(),c=o.t%124;if(on()){let X=o.x;for(let y=a+6;y<b-6;y+=5){const n=o.x+rand(-4,4);line(X-1,y,n-1,y+5,3);line(X+1,y,n+1,y+5,1);line(X,y,n,y+5,0);X=n}}else if(c>44&&(o.t>>2)&1)line(o.x,a+8,o.x,b-8,darkBg?0:3,5,o.t);for(const y of[a+4,b-4]){rect(o.x-6,y-4,12,8,2);box(o.x-6,y-4,12,8,3);rect(o.x-2,y-1,4,2,on()||(c>44&&(o.t>>2)&1)?0:1)}};return o},
/* 土星の輪：氷のかけらの急流。予告のあとに流れる */
ring(y){const o={x:W/2,y,t:0,fix:1};o.upd=()=>{if(o.t===1){Snd.fx('warn')}if(o.t>62&&o.t<190&&o.t%5===0)hz(W+6,y+rand(-9,9),-rand(3,3.7),0,'frag',0,2.5);if(o.t>200)o.gone=1};o.soon=()=>o.t<190?[[0,y-11,W,22]]:[];o.draw=()=>{if(o.t<62&&(o.t>>2)&1){line(0,y-12,W,y-12,0,3,o.t);line(0,y+12,W,y+12,0,3,o.t);for(let q=0;q<5;q++)text('←',((q*44-o.t*2)%(W+20)+W+20)%(W+20)-10,y-4,0)}};return o},
/* ブラックホール：吸いよせる */
well(y=64,x=W+20){const o={x,y,t:0,r:6,pull:1};o.upd=()=>{const d=dist(o.x,o.y,P.x,P.y);if(d<72&&d>1&&!P.dead){const f=.95*(1-d/72);P.x+=(o.x-P.x)/d*f;P.y+=(o.y-P.y)/d*f}for(const l of[eb,pb])for(const b of l){const q=dist(b.x,b.y,o.x,o.y);if(q<56&&q>3){b.vx+=(o.x-b.x)/q*.05;b.vy+=(o.y-b.y)/q*.05}if(q<6)b.x=-99}};o.rects=()=>[[o.x-4,o.y-4,8,8]];
 o.draw=()=>{for(let k=0;k<42;k++){const r=9+((k*7-o.t*.35)%30+30)%30,a=k*2.4+o.t*.05+60/r;px(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.62,r<18?0:1)}for(let y=-7;y<8;y++)for(let x=-7;x<8;x++){const q=x*x+y*y;if(q<52)px(o.x+x,o.y+y,q>34?0:3)}};return o}};
function obsUpdate(){if(AIR.rain>0){AIR.rain--;if(G.time%8===0)hz(rand(8,W+40),-4,-.55+AIR.wv,1.55,'acid',0,2)}
 if(AIR.wind>0){AIR.wind--;if(!P.dead)P.x=Math.max(9,P.x+AIR.wv)}else AIR.wv=0;
 for(const o of obs.slice()){o.t++;if(!o.fix)o.x-=G.dx;if(!o.gone)o.upd();if(o.x<-30)o.gone=1;if(o.gone)continue;
  if(o.rects){for(const R of o.rects())if(inR(R,P.x,P.y,3.2)){hurt();if(P.inv>0&&!o.sq)break}}else if(o.r&&dist(o.x,o.y,P.x,P.y)<o.r+2.5)hurt();
  /* 動く岩は敵にも当たる */}
 for(let i=obs.length-1;i>=0;i--)if(obs[i].gone)obs.splice(i,1);
 if(ter.on&&!P.dead&&G.st==='play'){let a=0,b=FH;for(let x=-6;x<=8;x+=2){const q=terAt(P.x+x);a=Math.max(a,q[0]);b=Math.min(b,q[1])}if(P.y-4<a){if(a-P.y+4>1.6)hurt();P.y=Math.min(a+5,(a+b)/2)}else if(P.y+5>b){if(P.y+5-b>1.6)hurt();P.y=Math.max(b-6,(a+b)/2)}}}
/* 自機の弾が障害物に当たったか */
function obsHit(b){if(b.x>2&&b.x<W){if(b.k!=='rev'&&b.k!=='throw'&&b.k!=='homing'&&ter.on){const[a,c]=terAt(b.x);if(b.y<a||b.y>c){puff(b.x,b.y);return true}}
 for(const o of obs){if(o.gone||o.x>W+4)continue;if(o.hit){if(dist(o.x,o.y,b.x,b.y)<o.r+3||(o.sq&&inR(o.rects()[0],b.x,b.y,2))){if(b.k==='rev'&&o.sq)continue;o.hit(b.k==='throw'?9:b.k==='rev'?4:b.d);return b.k!=='pier'&&b.k!=='throw'}}else if(o.rects&&b.k!=='rev'&&b.k!=='throw'&&b.k!=='homing'&&o.x>P.x)for(const R of o.rects())if(R[2]>10&&inR(R,b.x,b.y,1)){spark(b.x,b.y,1,1);return true}}}return false}
const obsBack=()=>obs.filter(o=>!['x'].includes(o.k)&&!o.rk),obsRock=()=>obs.filter(o=>o.rk);

/* ================= 面の流れ ================= */
/* 敵の並び [コマ,種類,高さ,数,間隔] */
const W_=[
[[60,'bit',40,3,26],[240,'bit',84,3,26],[430,'jelly',50,1],[520,'jelly',84,1],[760,'bit',30,4,20],[800,'bit',96,4,20],[1040,'hermit',62,1],[1220,'jelly',34,1],[1260,'jelly',92,1],[1480,'hermit',40,1],[1540,'hermit',88,1],[1760,'bit',62,6,16],[1980,'jelly',62,1],[2020,'hermit',90,1],[2060,'bit',36,3,22],[2300,'jelly',40,1],[2340,'jelly',84,1],[2380,'bit',62,4,20],[2700,'hermit',62,1],[2780,'bit',34,5,18],[2820,'bit',92,5,18],[3080,'jelly',36,1],[3110,'jelly',62,1],[3140,'jelly',90,1],[3380,'hermit',36,1],[3430,'hermit',90,1]],
[[60,'centi',62,5,11],[360,'jelly',40,2,60],[460,'bit',90,4,20],[720,'angler',58,1],[900,'bit',34,3,24],[1160,'centi',44,6,11],[1240,'centi',84,6,11],[1560,'hermit',50,1],[1620,'jelly',88,2,50],[1860,'angler',44,1],[1960,'centi',80,6,11],[2260,'jelly',36,1],[2280,'jelly',62,1],[2300,'jelly',88,1],[2560,'hermit',40,1],[2600,'hermit',84,1],[2860,'centi',36,7,11],[2940,'centi',88,7,11],[3240,'angler',40,1],[3280,'angler',86,1],[3420,'bit',62,6,16],[3560,'jelly',46,3,40]],
[[60,'origami',46,1],[150,'origami',84,1],[420,'bit',30,5,16],[460,'bit',96,5,16],[700,'hermit',62,1],[760,'origami',36,1],[800,'origami',92,1],[1080,'centi',62,7,11],[1300,'turret',40,1],[1330,'turret',84,1],[1560,'angler',62,1],[1640,'origami',40,2,70],[1960,'jelly',44,1],[1990,'jelly',80,1],[2050,'hermit',62,1],[2280,'origami',36,1],[2300,'origami',62,1],[2320,'origami',90,1],[2520,'bit',62,8,14],[2800,'turret',36,1],[2820,'turret',62,1],[2840,'turret',88,1],[3000,'origami',50,2,60],[3260,'hermit',44,1],[3290,'hermit',82,1],[3420,'centi',62,8,11],[3560,'origami',40,1],[3580,'origami',84,1]],
[[60,'mirror',62,1],[300,'bit',36,4,20],[620,'jelly',40,1],[650,'jelly',86,1],[720,'origami',62,1],[960,'mirror',62,1],[1060,'hermit',46,1],[1120,'hermit',84,1],[1480,'centi',40,6,11],[1540,'centi',86,6,11],[1840,'angler',50,1],[1900,'origami',86,2,60],[2180,'mirror',62,1],[2260,'jelly',36,1],[2300,'jelly',92,1],[2540,'turret',44,1],[2560,'turret',84,1],[2800,'mirror',62,1],[2880,'bit',32,5,16],[2920,'bit',94,5,16],[3160,'origami',40,3,50],[3400,'jelly',50,1],[3430,'jelly',80,1],[3480,'hermit',62,1],[3560,'centi',62,8,11]],
[[50,'bit',30,6,14],[80,'bit',96,6,14],[340,'mirror',62,1],[420,'jelly',44,2,50],[760,'origami',36,1],[780,'origami',62,1],[800,'origami',90,1],[1080,'centi',40,7,11],[1120,'centi',86,7,11],[1420,'angler',44,1],[1460,'angler',84,1],[1560,'hermit',62,1],[1880,'mirror',62,1],[1960,'origami',40,2,60],[2060,'turret',50,1],[2090,'turret',80,1],[2340,'jelly',36,1],[2360,'jelly',62,1],[2380,'jelly',92,1],[2420,'hermit',62,1],[2640,'bit',62,8,12],[2860,'mirror',62,1],[2920,'angler',62,1],[3060,'origami',36,1],[3080,'origami',90,1],[3300,'turret',36,1],[3310,'turret',90,1],[3360,'centi',62,9,11],[3560,'jelly',40,2,40],[3600,'hermit',84,1],[3700,'bit',40,5,12],[3730,'bit',88,5,12]]
];

/* 予告→急に狭くなる→もどる。gapはすき間、ampは上下のうねり */
const sq=(gap,amp,per,len,spd=1.45)=>[[0,'narrow'],[60,'wav',gap,amp,per],[60,'spd',spd],[60+len,'flat'],[90+len,'spd',1]];
const cut=(at,len,ev)=>({at,len,ev});
const PLAN=[
{z:[0],boss:5,cut:[cut(1000,520,[[0,'msg','プレスきに ちゅうい！'],[10,'press',1],[90,'press',0],[170,'press',1],[235,'press',0],[300,'press',1],[300,'press',0,40]]),
 cut(1960,230,[[0,'zone',5]]),cut(2670,560,[...sq(60,16,34,330),[240,'drop','stal'],[330,'drop','stal']])],
 ev:[[420,'press',1],[2000,'drop','stal'],[2120,'drop','stal'],[2160,'drop','stal'],[2330,'wall',3],[2560,'drop','stal'],[2900,'drop','stal'],[2960,'drop','stal'],[3230,'wall',2]]},
{z:[1],boss:6,cut:[cut(1140,520,sq(54,20,30,340)),cut(1840,230,[[0,'zone',6]]),cut(2700,620,[...sq(54,18,32,420),[170,'drop','ice'],[250,'drop','ice'],[330,'drop','ice'],[410,'drop','ice']])],
 ev:[[330,'mine',34],[560,'mine',92],[620,'mine',50],[1500,'mine',30],[1540,'mine',96],[1900,'drop','ice'],[1960,'drop','ice'],[2080,'drop','ice'],[2200,'wall',4],[2420,'drop','ice'],[2450,'drop','ice'],[2480,'drop','ice'],[2900,'drop','ice'],[3000,'drop','ice'],[3180,'wall',1],[3300,'drop','ice']]},
{z:[7],boss:8,cut:[cut(1020,620,[[0,'msg','さんの あらしだ！'],[30,'rain',520],[140,'wind',-.62,360]]),cut(1930,230,[[0,'zone',8]]),cut(2700,600,[...sq(62,12,40,400,1.3),[100,'vent',2],[210,'vent',2],[320,'vent',2]])],
 ev:[[380,'rain',240],[620,'pillar'],[700,'pillar'],[1700,'rain',200],[2000,'vent',3],[2150,'pillar'],[2230,'vent',3],[2380,'pillar'],[2440,'pillar'],[2560,'vent',4],[2840,'pillar'],[2960,'vent',4],[3120,'pillar'],[3180,'pillar'],[3240,'pillar'],[3420,'vent',4]]},
{z:[9],boss:3,cut:[cut(330,560,[[0,'msg','いんせきたい とつにゅう！'],...Array.from({length:15},(_,i)=>[20+i*30,'rock',[24,96,58,38,84,16,70,104,46,90,30,64,110,20,78][i],[1,2,0,1,2,1,0,2,1,0,2,1,1,2,0][i],-.5-(i%3)*.35,((i%5)-2)*.14])]),cut(1900,230,[[0,'zone',10]]),
 cut(2700,640,[[0,'msg','わの なかを ぬけろ！'],[20,'ring',34],[150,'ring',92],[290,'ring',62],[420,'ring',30],[420,'ring',100]])],
 ev:[[720,'mine',40],[900,'well',64],[1350,'well',40],[1380,'well',92],[1650,'rock',60,2,-.7,0],[1980,'rock',40,1,-.9,.1],[2060,'rock',90,1,-.9,-.1],[2140,'ring',64],[2360,'well',62],[2500,'ring',36],[2880,'ring',92],[3050,'rock',30,2,-.6,.12],[3110,'rock',98,2,-.6,-.12],[3300,'ring',62]]},
{z:[2],boss:4,cut:[cut(720,620,[[0,'msg','もんが うごくぞ！'],[20,'gate',64,48,20],[130,'gate',52,46,26],[240,'gate',76,44,28],[350,'gate',64,42,30]]),cut(1380,480,[...sq(56,18,60,260,1.35),[140,'zap',0,128,0],[250,'zap',0,128,30]]),cut(1880,230,[[0,'zone',4]]),
 cut(2820,640,[...sq(48,20,30,440,1.5),[200,'zap',0,128,0],[330,'zap',0,128,20]])],
 ev:[[300,'press',1],[330,'press',0],[1180,'zap',0,128,0],[1240,'zap',0,128,50],[1930,'zap',0,128,0],[2080,'mine',40],[2100,'mine',88],[2260,'zap',0,128,0],[2300,'zap',0,128,40],[2560,'mine',62],[3000,'zap',0,128,0],[3200,'wall',3],[3420,'zap',0,128,0],[3450,'zap',0,128,40]]}
];
/* 元の敵の並びに「災害だけの時間」をはさみ、時刻をずらして1本にまとめる */
const SCRIPT=PLAN.map((p,i)=>{const sh=t=>t+p.cut.reduce((a,c)=>a+(t>=c.at?c.len:0),0);let off=0;const ev=p.ev.map(e=>[sh(e[0]),...e.slice(1)]);p.cut.forEach(c=>{c.ev.forEach(e=>ev.push([c.at+off+e[0],...e.slice(1)]));off+=c.len});ev.sort((a,b)=>a[0]-b[0]);return{w:W_[i].map(w=>[sh(w[0]),...w.slice(1)]),ev}});
function setScene(i){G.scn=i;terInit(SCN[i].g);applyPal();}
function applyPal(){const i=G.st==='title'||G.st==='open'||G.st==='over'?0:G.st==='ending'?6:G.scn||0;setPal(set.pal===0?SCN[i].c:PALS[set.pal].c)}
function hzEvent(e){const[,k,...a]=e;if(k==='msg')say(a[0],110);else if(k==='zone'){G.wipe=60;G.nz=a[0]}else if(k==='narrow'){G.nar=70;Snd.fx('warn')}else if(k==='wav'){ter.wav={g:a[0]+(set.easy?10:0),a:a[1],p:a[2]};ter.ph=0;ter.sl=1.15}else if(k==='flat'){ter.wav=null;ter.tT=ter.bT;ter.tB=ter.bB}else if(k==='spd')G.spdT=a[0];else if(k==='rain')AIR.rain=a[0];else if(k==='wind'){AIR.wv=a[0]*(set.easy?.7:1);AIR.wind=a[1];say('つよい かぜ！',80)}
 else{const o=OBS[k](...(k==='press'?[a[0],W+12+(a[1]||0)]:a));if(o)obs.push(o)}}
/* やられた所の直前のエリアから再開。1=後半のエリア 2=ボス */
function resume(cp){if(!cp)return;const S_=SCRIPT[G.stage],i=S_.ev.findIndex(e=>e[1]==='zone'),z=S_.ev[i];G.cp=cp;G.tut=0;if(cp===1){G.wt=z[0]+60;setScene(z[2]);Snd.play(SCN[z[2]].s)}else{G.wt=99999;setScene(PLAN[G.stage].boss);G.warn=1;Snd.stop()}G.ei=S_.ev.findIndex(e=>e[0]>G.wt);if(G.ei<0)G.ei=S_.ev.length;G.wi=S_.w.findIndex(e=>e[0]>G.wt);if(G.wi<0)G.wi=S_.w.length}
function wipeUpdate(){if(G.area)G.area--;if(G.nar)G.nar--;if(!G.wipe)return;G.wipe--;if(G.wipe===30){obs.length=eb.length=0;foes.length=0;AIR={rain:0,wind:0,wv:0};G.spdT=1;setScene(G.nz);Snd.play(SCN[G.nz].s);G.area=130;if(!B&&!G.warn)G.cp=1}}
function wipeDraw(){if(G.wipe){const u=1-Math.abs(G.wipe-30)/30;const n=u*18;for(let y=0;y<FH;y++)for(let x=0;x<W;x++)if(BAY[(y&3)*4+(x&3)]<n)fb[y*W+x]=3}
 if(G.area>0){const s=SCN[G.scn].n,w=Math.min(tw(s)+34,(130-G.area)*8,G.area*8);if(w>8){const x=(W-w)/2|0;rect(x,54,w,18,3);rect(x,55,w,1,1);rect(x,70,w,1,1);if(w>=tw(s)+16)ctext(s,59,0)}}
 if(G.nar&&(G.nar>>3)&1){for(let x=4;x<W;x+=14){text('↓',x,12,darkBg?0:3);text('↑',x,108,darkBg?0:3)}ctext(' せまくなるぞ！ ',58,0,3)}}
