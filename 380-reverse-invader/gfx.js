/* 描画：192x144の番号(0明〜3暗)だけを書く画面。最後に4色へ置き換えるので、5色目は絶対に出ない */
const W=192,H=144,FH=128;
const fb=new Uint8Array(W*H);
const T=255;
const PALS=[
 {n:'エリアごと',c:null},
 {n:'よあけ',c:['#fbe7c2','#e8907a','#7d4a86','#231a45']},
 {n:'モノクロ',c:['#f1f1ee','#a7a7ab','#5b5b66','#18181f']},
 {n:'ミント',c:['#f3fff6','#8fdcc4','#3f7f95','#1a2348']}
];
let clipB=H,TX=0;/* TXは描く位置の横ずらし */
const cls=c=>fb.fill(c);
function px(x,y,c){x=(x+TX)|0;y|=0;if(x>=0&&x<W&&y>=0&&y<clipB)fb[y*W+x]=c}
function rect(x,y,w,h,c){x=(x+TX)|0;y|=0;for(let j=Math.max(0,y);j<Math.min(clipB,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)fb[j*W+i]=c}
function dith(x,y,w,h,c,k=0){x=(x+TX)|0;y|=0;for(let j=Math.max(0,y);j<Math.min(clipB,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)if(((i+j+k)&1)===0)fb[j*W+i]=c}
function box(x,y,w,h,c){rect(x,y,w,1,c);rect(x,y+h-1,w,1,c);rect(x,y,1,h,c);rect(x+w-1,y,1,h,c)}
function line(x0,y0,x1,y1,c,step=1,ph=0){x0|=0;y0|=0;x1|=0;y1|=0;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=ph;for(;;){if(n++%step===0)px(x0,y0,c);if(x0===x1&&y0===y1)break;const q=2*e;if(q>=dy){e+=dy;x0+=sx}if(q<=dx){e+=dx;y0+=sy}}}
function ring(x,y,r,c,step=1,ph=0){const n=Math.max(8,r*6.3|0);for(let i=0;i<n;i++)if((i+ph)%step===0){const a=i/n*6.2832;px(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),c)}}
/* ---- 文字 ---- */
const FONT={};{const a=[...FONT_SRC];for(let i=0;i<a.length;i+=17){const g=[];for(let k=0;k<8;k++)g.push(parseInt(a[i+1+k*2]+a[i+2+k*2],16));FONT[a[i]]=g}}
FONT['0']=[0,0xe0,0xa0,0xa0,0xa0,0xe0,0,0];/* 元の0は中の点で8に見えるため差し替え */
const half=c=>c.charCodeAt(0)<128;
const tw=s=>{let w=0;for(const c of s)w+=half(c)?(c===' '?4:5):8;return w};
function text(s,x,y,c=3,bg=-1){x|=0;y|=0;if(bg>=0)rect(x-1,y-1,tw(s)+1,9,bg);for(const ch of s){const g=FONT[ch];if(g)for(let j=0;j<8;j++)for(let i=0;i<8;i++)if(g[j]&(128>>i))px(x+i,y+j,c);x+=half(ch)?(ch===' '?4:5):8}}
const ctext=(s,y,c,bg)=>text(s,((W-tw(s))/2|0)-TX,y,c,bg);
/* 数字は桁幅をそろえる */
const num=(n,l)=>String(Math.min(n|0,10**l-1)).padStart(l,'0');
/* ---- 絵の部品 ---- */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
class Sc{
 constructor(w,h){this.w=w;this.h=h;this.d=new Uint8Array(w*h).fill(T)}
 p(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<this.w&&y>=0&&y<this.h)this.d[y*this.w+x]=c;return this}
 g(x,y){return x<0||y<0||x>=this.w||y>=this.h?T:this.d[y*this.w+x]}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c);return this}
 l(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.p(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);return this}
 /* 光を左上から当てた球。dは網点の強さ */
 e(cx,cy,rx,ry,lo=2,hi=0,d=.35){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const u=(x-cx)/rx,v=(y-cy)/ry,q=u*u+v*v;if(q>1)continue;const z=Math.sqrt(1-q);let l=(-u*.45-v*.7+z*.65);l=Math.max(0,Math.min(1,l*.75+.25));const t=lo+(hi-lo)*l+((BAY[(y&3)*4+(x&3)]/16)-.5)*d;this.d[y*this.w+x]=Math.max(0,Math.min(3,Math.round(t)))}return this}
 f(cx,cy,rx,ry,c){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)this.d[y*this.w+x]=c}return this}
 poly(P,c,c2){for(let y=0;y<this.h;y++){const xs=[];for(let i=0;i<P.length;i++){const[a,b]=P[i],[e,f]=P[(i+1)%P.length];if((b<=y&&f>y)||(f<=y&&b>y))xs.push(a+(y-b)/(f-b)*(e-a))}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.ceil(xs[k]);x<=xs[k+1];x++)this.p(x,y,c2!==undefined&&((x+y)&1)?c2:c)}return this}
 a(rows,ox=0,oy=0){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c>='0'&&c<='3')this.p(ox+i,oy+j,+c)}));return this}
 st(s,ox,oy,flip){for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const c=s.d[y*s.w+(flip?s.w-1-x:x)];if(c!==T)this.p(ox+x,oy+y,c)}return this}
 out(c=3){const s=this.d.slice();for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(s[y*this.w+x]===T){const q=(a,b)=>a>=0&&b>=0&&a<this.w&&b<this.h&&s[b*this.w+a]!==T;if(q(x-1,y)||q(x+1,y)||q(x,y-1)||q(x,y+1))this.d[y*this.w+x]=c}return this}
}
function halo(s){if(s.hl)return s.hl;const h=new Sc(s.w+2,s.h+2).st(s,1,1);const m=new Sc(s.w+2,s.h+2);for(let y=0;y<h.h;y++)for(let x=0;x<h.w;x++)if(h.d[y*h.w+x]===T&&(h.g(x-1,y)!==T||h.g(x+1,y)!==T||h.g(x,y-1)!==T||h.g(x,y+1)!==T))m.p(x,y,1);return s.hl=m}
let darkBg=false;
/* mode 1=白黒反転(予兆) 2=影 3=白抜き。x,yは中心 */
function spr(s,x,y,flip=false,mode=0){if(darkBg&&!s.nh)blit(halo(s),x,y,flip,0);blit(s,x,y,flip,mode)}
function blit(s,x,y,flip,mode){const X=((x+TX)|0)-(s.w>>1),Y=(y|0)-(s.h>>1);for(let j=0;j<s.h;j++){const yy=Y+j;if(yy<0||yy>=clipB)continue;for(let i=0;i<s.w;i++){const xx=X+i;if(xx<0||xx>=W)continue;let c=s.d[j*s.w+(flip?s.w-1-i:i)];if(c===T)continue;if(mode===1)c=3-c;else if(mode===2)c=3;else if(mode===3)c=0;fb[yy*W+xx]=c}}}
const frames=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/n*Math.PI*2));

/* ================= ドット絵 ================= */
const S={};
S.ship=['','u','d'].map((k)=>{const s=new Sc(20,14);
 s.a([
 '...33...............',
 '..3003..............',
 '..32003.............',
 '...32003333.........',
 '...3200000033333....',
 '.3331111003320033...',
 '32221111133200022333',
 '32222111112222220003',
 '.3332222222222223333',
 '...322222222333333..',
 '...32223333.........',
 '..32223.............',
 '..3223..............',
 '...33...............']);
 if(k==='u'){s.r(0,11,20,3,T);s.a(['...3223.............','....33..............'],0,11)}
 if(k==='d'){s.r(0,0,20,3,T);s.a(['....33..............','...3003.............'],0,1)}
 return s});
S.fire=[4,7,5].map(n=>{const s=new Sc(8,5);s.r(8-n,2,n,1,0);s.r(8-(n>>1),1,n>>1,3,0);s.r(8-(n>>1)+1,2,2,1,1);return s.out()});
/* ビット：はぐるまの羽の小型機 */
S.bit=frames(4,(i)=>{const s=new Sc(15,13);s.e(7,7,4.6,4.4,2,0);s.f(5,7,2.2,2.2,3).p(4,6,0).p(5,6,0);const w=[4,6,4,2][i];s.r(7-w,1,w*2+1,1,1).r(7,1,1,3,2);return s.out()});
/* 電磁クラゲ */
S.jelly=frames(4,(i,a)=>{const s=new Sc(19,20);const p=Math.sin(a);for(let k=0;k<5;k++){const x=4+k*2.7;for(let y=9;y<19-(k&1)*2;y++)s.p(x+Math.sin(y*.7+a+k)*1.2,y,(y&2)?1:2)}s.e(9,7,7.3+p*.6,6-p*.7,2,0);s.r(3,8,13,1,2);s.r(5,5,2,2,3).r(10,5,2,2,3).p(5,5,0).p(10,5,0);if(i&1)s.p(9,2,3).p(8,3,3).p(9,4,3);return s.out()});
/* ヤドカリ機兵：よろいあり / なし */
const crab=(s,i,ox)=>{const k=[0,1,0,-1][i];for(let n=0;n<3;n++)s.l(ox+3+n*3,13,ox+1+n*3+(n&1?k:-k),17,2);s.e(ox+5,10,5,4,2,0);s.l(ox+1,8,ox,5,2).l(ox+4,7,ox+3,4,2).r(ox-1,3,2,2,3).r(ox+2,2,2,2,3);s.e(ox-1,12+k*.5,2.6,2.2,1,0);s.r(ox-3,12,2,1,3)};
S.hermit=frames(4,(i)=>{const s=new Sc(24,20);s.e(15,8.5,7.6,7.6,2,0);s.l(11,2,18,14,3).l(15,1,21,10,3).l(9,6,14,15,2);s.p(13,4,0).p(12,5,0);crab(s,i,6);s.r(1,5,2,11,1).r(1,5,1,11,0).p(1,7,3).p(1,13,3);return s.out()});
S.crab=frames(4,(i)=>{const s=new Sc(20,20);crab(s,i,6);s.e(12,10,3,3,3,1);return s.out()});
/* 分裂ムカデ */
S.chead=frames(4,(i)=>{const s=new Sc(17,15);const k=[0,1,0,-1][i];s.e(9,7,6,5.5,2,0);s.r(4,5,2,3,3).p(4,5,0);s.l(5,2,2,0+(i&1),2).l(3,10,0,11+k,3).l(3,9,1,8-k,3);s.l(9,12,8+k,14,2).l(12,12,12-k,14,2);return s.out()});
S.cseg=frames(4,(i)=>{const s=new Sc(13,15);const k=[0,1,0,-1][i];s.e(6,7,4.8,4.6,2,0);s.r(5,3,2,8,1);s.l(4,11,3+k,14,3).l(8,11,8-k,14,3).l(4,3,3-k,0,3).l(8,3,8+k,0,3);return s.out()});
/* 誘導アンコウ */
S.angler=frames(4,(i,a)=>{const s=new Sc(27,24);const m=[0,1,2,1][i];s.poly([[20,13],[26,7],[25,13],[26,20]],1);s.e(13,14,10,8,2.4,0);s.poly([[3,14],[13,14-m],[13,17+m],[3,18+m]],3);for(let k=0;k<4;k++)s.p(4+k*2,14,0).p(5+k*2,17+m,0);s.f(8,9,2.4,2.4,0).r(7,9,2,2,3);s.l(12,6,8,2,3).l(8,2,4,2+m,3);s.f(3,4+m,1.8,1.8,(i&1)?0:1);s.l(14,17,17,20,3).l(17,17,19,19,3);return s.out()});
/* 折り紙機獣：鳥 / 槍 */
S.bird=frames(4,(i)=>{const s=new Sc(23,22);const u=[-8,-3,5,-1][i];s.poly([[9,11],[14,11+u],[20,11+u*.7],[15,12]],u<0?0:2);s.poly([[1,9],[9,8],[17,12],[8,14]],1);s.poly([[1,9],[9,8],[8,11]],0);s.poly([[8,10],[16,11+u*1.1],[14,13]],u<0?1:0);s.poly([[16,11],[22,8],[19,13]],2);s.p(5,9,3);return s.out()});
S.spear=frames(2,(i)=>{const s=new Sc(27,11);s.poly([[0,5],[15,1],[26,5],[15,9]],1);s.poly([[0,5],[15,1],[26,5]],0);s.l(1,5,25,5,2);if(i)s.l(18,3,25,4,2);return s.out()});
/* ミラー機兵：自機の写し */
S.mirror=frames(2,(i)=>{const s=new Sc(20,14);const o=S.ship[0];for(let y=0;y<14;y++)for(let x=0;x<20;x++){let c=o.d[y*20+19-x];if(c===T)continue;if(c===0)c=2;else if(c===2)c=0;s.p(x,y,c)}s.r(5,6+i,3,1,3);return s});
S.turret=frames(2,(i)=>{const s=new Sc(17,15);s.e(9,7,6,5.5,2,0);s.r(0,6,6,3,1).r(0,6,6,1,0).r(0,5,2,5,2);s.r(9,3,1,9,3).p(12,5+i*3,3);return s.out()});
/* 弾 */
S.eb=[new Sc(7,7).f(3,3,2.5,2.5,0).p(3,3,3).p(3,2,3).p(2,3,3).p(4,3,3).p(3,4,3).out(),new Sc(7,7).f(3,3,2.5,2.5,3).p(3,3,0).p(3,2,0).p(2,3,0).p(4,3,0).p(3,4,0).out()];
S.big=[new Sc(11,11).e(5,5,4.2,4.2,1,0).out(),new Sc(11,11).e(5,5,4.2,4.2,1,0).f(5,5,2,2,3).out()];
S.home=[0,1].map(i=>new Sc(9,7).poly([[0,3],[4,0],[8,1],[8,5],[4,7]],i).p(3,3,3).out());
S.rev=[0,1].map(i=>new Sc(9,7).a(i?['...3.....','..303....','.30003333','30000003.','.30003333','..303....','...3.....']:['....3....','...303...','333000 3.'.replace(' ','0'),'.30000003','33300003.','...303...','....3....']));
S.shot=new Sc(8,3).a(['33333333','30000003','33333333']);
S.pier=new Sc(14,5).a(['....333333333.','3333000000003.','.3000000000003','3333000000003.','....333333333.']);
S.heart=[0,1].map(i=>new Sc(11,10).a(['..33...33..','.3003.3003.','300003000 3'.replace(' ','0'),'30000000003','30000000023','.300000023.','..3000023..','...30023...','....323....','.....3.....'].map(r=>i?r.replace(/2/g,'1'):r)));
S.fake=[0,1].map(i=>{const s=new Sc(11,14);s.l(5,0,5,3,3);s.st(S.heart[0],0,4);s.p(3,7,3).p(7,7,3);if(i)s.r(3,9,5,1,3).p(4,10,3).p(6,10,3);return s});
S.star=[0,1].map(i=>new Sc(9,9).poly(i?[[4,0],[5.5,3],[8.5,4],[5.5,5],[4,8.5],[2.5,5],[-.5,4],[2.5,3]]:[[4,1],[5.5,3],[7.5,4],[5.5,5],[4,7.5],[2.5,5],[.5,4],[2.5,3]],0).out());
S.key=new Sc(9,9).a(['.3333333.','300000003','300303003','300303003','300333003','300303003','300303003','300000003','.3333333.']);/* Hの鍵印 */
S.boom=frames(6,(i)=>{const r=[4,7,9,10,10.5,10.5][i],h=[0,0,2.5,6,8,9.6][i],s=new Sc(25,25);for(let y=0;y<25;y++)for(let x=0;x<25;x++){const u=x-12,v=y-12,q=Math.sqrt(u*u+v*v)+Math.sin(Math.atan2(v,u)*6+i*1.3)*1.1;if(q<r&&q>=h)s.p(x,y,q<r*.55?0:i>3?(((x+y)&1)?T:1):q<r*.8?0:1)}return i<5?s.out():s});
S.puff=[new Sc(5,5).f(2,2,2,2,0).out(),new Sc(3,3).f(1,1,1,1,1),new Sc(1,1).r(0,0,1,1,2)];
/* ---- ボス ---- */
S.octo=[0,1,2].map(m=>{const s=new Sc(48,46);s.e(25,20,20,18,2.5,0,.8);s.e(24,36,15,7,3,1,.6);
 for(let k=0;k<5;k++){const a=-2.6+k*.45;s.p(25+Math.cos(a)*17,20+Math.sin(a)*15,3).p(26+Math.cos(a)*17,20+Math.sin(a)*15,3)}
 s.l(25,3,25,9,2).l(12,8,17,13,2).l(38,8,33,13,2);
 s.f(19,23,11,10,3);
 if(m===0){s.e(19,23,9.6,8.6,1.6,.4,.6);s.r(9,22,21,2,3);for(let k=0;k<5;k++)s.p(12+k*4,19,3).p(12+k*4,27,3)}
 else{s.f(19,23,9.4,8.4,0);if(m===2)s.r(9,13,21,5,1).r(9,18,21,1,3)}
 return s.out()});
S.link=[5,4,3.4].map(r=>{const n=Math.ceil(r)*2+3;return new Sc(n,n).e(n/2-.5,n/2-.5,r-.4,r-.4,2,0).out()});
S.claw=[0,1].map(i=>{const s=new Sc(17,17);s.e(11,8,4.6,4.6,2,0);const o=i?3.5:1;s.poly([[9,5],[2,6-o],[0,8-o],[5,8]],1).poly([[9,11],[2,10+o],[0,8+o],[5,8]],1);s.r(10,7,3,3,3).p(10,7,0);return s.out()});
S.dhead=[0,1].map(m=>{const s=new Sc(36,30);const o=m?4:0;s.poly([[20,6],[34,0],[28,9]],1).poly([[22,20],[35,27],[27,17]],2);s.e(21,14,11,10,2.4,0,.7);s.poly([[14,7],[3,10-o*.5],[0,14-o*.5],[14,15]],1).poly([[14,16],[4,17+o],[2,15+o],[14,13]],2);if(m){s.poly([[14,12],[4,13],[4,16],[14,17]],3)}for(let k=0;k<4;k++)s.p(3+k*3,14-o*.4,0).p(5+k*3,16+o*.8,0);s.f(15,9,2.6,2,0).r(14,9,2,1,3);s.l(12,6,19,5,3);s.p(3,11,3);for(let k=0;k<3;k++)s.l(22+k*3,7+k,24+k*3,13+k,2);return s.out()});
S.dseg=[0,1].map(i=>{const s=new Sc(21,21);s.e(10,10,8,8,2.4,0,.6);s.r(9,1,3,19,i?0:2).r(1,9,19,3,i?0:2).f(10,10,3.4,3.4,3).f(10,10,1.8,1.8,i?0:1);return s.out()});
S.gfort=(()=>{const s=new Sc(58,50);s.poly([[14,4],[46,4],[56,16],[56,36],[46,46],[14,46],[4,34],[4,16]],1);s.poly([[14,4],[46,4],[50,9],[10,9]],0);s.poly([[12,42],[48,42],[46,46],[14,46]],2);for(let k=0;k<3;k++){s.r(6,12+k*9,14,7,0).r(6,18+k*9,14,1,2).r(19,12+k*9,1,7,2).p(8,14+k*9,3).p(17,14+k*9,3);s.l(6,11+k*9,20,11+k*9,3)}s.r(24,13,24,24,2);for(let y=0;y<24;y+=2)s.r(24,13+y,24,1,1);s.r(23,12,26,1,3).r(23,37,26,1,3).r(23,12,1,26,3).r(48,12,1,26,3);s.f(36,25,7,7,3).e(36,25,5,5,2,0);s.r(28,0,3,4,2).r(40,0,3,4,2);return s.out()})();
S.gcan=(()=>{const s=new Sc(62,50);s.poly([[26,8],[50,8],[58,18],[58,34],[50,44],[26,44],[20,34],[20,18]],1);s.poly([[26,8],[50,8],[53,12],[24,12]],0);s.poly([[22,38],[54,38],[50,44],[26,44]],2);for(const[y,l,h]of[[9,14,6],[20,22,10],[35,14,6]]){s.r(24-l,y,l,h,1).r(24-l,y,l,1,0).r(24-l,y+h-1,l,1,2).r(24-l,y-1,4,h+2,2).r(24-l,y+1,1,h-2,3).r(24-(l>>1),y,1,h,3)}s.f(40,25,9,9,3).e(40,25,7.5,7.5,2,0,.7).f(38,25,3,3,3).p(37,24,0);for(let k=0;k<4;k++)s.p(30+k*7,41,3);return s.out()})();
S.gdash=[0,1].map(i=>{const s=new Sc(66,40);s.poly([[0,20],[22,8],[22,32]],1);for(let k=0;k<4;k++){const x=4+k*5+i*2;s.l(x,20-(x*.5),x+2,20+(x*.5),k&1?3:2)}s.poly([[22,6],[48,10],[60,4],[54,20],[60,36],[48,30],[22,34]],1);s.poly([[22,6],[48,10],[50,14],[22,12]],0).poly([[22,28],[50,26],[48,30],[22,34]],2);s.r(24,16,18,8,2).r(24,16,18,1,3).f(46,20,4,4,3).f(46,20,2.5,2.5,0);s.poly([[56,16],[65,20],[56,24]],i?0:1);return s.out()});
S.mari=[0,1].map(i=>{const s=new Sc(38,46);s.poly([[19,16],[34,44],[28,40],[24,45],[19,40],[14,45],[10,40],[4,44]],2,3);s.poly([[19,16],[24,40],[19,38],[14,40]],1);s.r(18,24,2,2,3).r(18,30,2,2,3);s.poly([[8,8],[30,8],[27,5],[25,-3],[13,-3],[11,5]],3);s.r(12,4,14,2,1);s.e(19,13,7.5,7,1,0,.3);s.r(14,11,4,3,3).r(21,11,4,3,3).p(15,12,0).p(22,12,0);if(i)s.r(15,17,9,2,3).p(17,17,0).p(20,17,0);else s.l(15,17,19,18,3).l(19,18,24,17,3);s.p(19,15,2);return s.out()});
S.hand=[0,1].map(i=>{const s=new Sc(17,16);s.e(8,5,5,4,1,0,.3);const o=i?2:0;for(let k=0;k<4;k++)s.l(4+k*2.6,7,2+k*4-(i?(k-1.5)*2:0),13-o,0).l(5+k*2.6,7,3+k*4-(i?(k-1.5)*2:0),13-o,1);return s.out()});
/* ---- 題字 ---- */
const LET={R:['11110','10011','10011','11110','11100','10110','10011'],E:['11111','11000','11000','11110','11000','11000','11111'],V:['10011','10011','10011','10011','11011','01110','00100'],S:['01111','11000','11000','01110','00011','00011','11110'],I:['11','11','11','11','11','11','11'],N:['10011','11011','11111','10111','10011','10011','10011'],A:['01110','11011','10011','10011','11111','10011','10011'],D:['11110','11011','10011','10011','10011','11011','11110']};
S.let={};for(const k in LET){const g=LET[k],w=g[0].length*2;const s=new Sc(w+4,20);g.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1')s.r(1+i*2,1+j*2+(j>3?1:0),2,j===3?3:2,0)}));
 for(let y=10;y<17;y++)for(let x=0;x<s.w;x++)if(s.g(x,y)===0&&(y>12||((x+y)&1)))s.p(x,y,1);
 const o=new Sc(w+4,20);for(let y=0;y<20;y++)for(let x=0;x<w+4;x++)if(s.g(x,y)!==T){o.p(x+1,y+2,3);o.p(x+2,y+2,3)}s.out();o.st(s,0,0);S.let[k]=o}

/* ================= 背景（横320でくり返す帯を最初に1回だけ作る） ================= */
const BW=320;
const rnd=(seed)=>()=>((seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
const strip=()=>{const s=new Sc(BW,FH);const p=s.p;s.p=function(x,y,c){return p.call(this,((Math.round(x)%BW)+BW)%BW,y,c)};return s};
const BG=[];
BG[0]=(()=>{const R=rnd(11),f=strip(),m=strip(),n=strip();
 for(let k=0;k<9;k++){const x=k*36+R()*14|0,h=34+R()*34|0,w=7+R()*5|0;f.r(x,118-h,w,h,1).r(x-1,118-h,w+2,3,1);for(let q=0;q<5;q++)f.f(x+4+q*7,112-h-q*4,3+q*1.1,2.2+q*.8,1);f.r(x-10,100,26,20,1);for(let y=102;y<116;y+=4)for(let i=0;i<5;i++)f.r(x-8+i*5,y,2,2,0)}
 for(let k=0;k<5;k++){const x=k*64+8;m.r(x,84,30,36,1);for(let y=84;y<120;y++)for(let i=0;i<30;i++)if(((i+y)&1)&&i>19)m.p(x+i,y,2);m.r(x,84,30,1,2).r(x,94,30,1,2).r(x+4,78,22,6,1).r(x+4,78,22,1,2);m.r(x+34,70,4,50,1).r(x+37,70,1,50,2).r(x+32,76,8,3,2).r(x+34,68,30,4,1).r(x+34,71,30,1,2)}
 for(let x=0;x<BW;x+=16){n.r(x,120,16,8,2).r(x,120,16,1,3).r(x,121,15,1,1).r(x+15,120,1,8,3).p(x+3,124,3).p(x+11,124,3);n.r(x,0,16,5,2).r(x,1,16,1,1).r(x,5,16,1,3).r(x+7,0,3,7,3).r(x+8,0,1,7,1)}
 for(let k=0;k<4;k++){const x=30+k*80;n.r(x,6,5,8+k%2*8,2).r(x,6,1,8+k%2*8,1).r(x-1,13+k%2*8,7,3,3)}
 return{base:0,dark:false,l:[[f,.2],[m,.5],[n,1]]}})();
BG[1]=(()=>{const R=rnd(5),f=strip(),m=strip(),n=strip();
 for(let k=0;k<14;k++){const x=k*24+R()*10,w=5+R()*9,h=20+R()*50;f.poly([[x-w,FH],[x,FH-h],[x+w,FH]],0,1).poly([[x+8-w,0],[x+8,h*.7],[x+8+w,0]],0,1)}
 for(let k=0;k<6;k++){const x=k*54+R()*20,y=88+R()*18;m.poly([[x-18,y],[x+20,y-1],[x+13,y+7],[x+5,y+12],[x+1,y+26],[x-4,y+13],[x-12,y+8]],2);for(let i=-17;i<20;i++){m.p(x+i,y-1-(R()*2|0),0);m.p(x+i,y+1,(i&3)?2:3)}for(let q=0;q<3;q++){const X=x-11+q*11,L=6+R()*9;for(let j=0;j<L;j++)m.p(X+Math.sin(j*.5+q)*1.5,y+9+j,2)}}
 let b=10,t=8;for(let x=0;x<BW;x++){b+=R()*3-1.5;t+=R()*3-1.5;b=Math.max(5,Math.min(13,b));t=Math.max(3,Math.min(12,t));if(x>300){b+=(10-b)*.2;t+=(8-t)*.2}const sp=x%40<9?(4.5-Math.abs(x%40-4.5))*2.4:0;n.r(x,FH-b-sp,1,b+sp,2).r(x,0,1,t+sp*1.3,2).p(x,FH-b-sp,3).p(x,t+sp*1.3,3);if(x&1)n.p(x,FH-b-sp+2,1).p(x,FH-3,3).p(x+1,1,3)}
 return{base:1,dark:false,l:[[f,.2],[m,.5],[n,1]],bub:1}})();
BG[2]=(()=>{const f=strip(),m=strip(),n=strip();
 for(let x=0;x<BW;x+=40){f.r(x,0,40,FH,0).r(x+38,0,1,FH,1);for(let y=6;y<FH;y+=30){f.r(x,y,38,1,1).p(x+3,y+4,1).p(x+34,y+4,1).p(x+3,y+25,1).p(x+34,y+25,1)}}
 for(let k=0;k<4;k++){const x=k*80+20;m.f(x+20,60,21,21,1).f(x+20,60,17,17,0);for(let q=0;q<6;q++){const a=q*1.047;m.poly([[x+20,60],[x+20+Math.cos(a)*16,60+Math.sin(a)*16],[x+20+Math.cos(a+.5)*16,60+Math.sin(a+.5)*16]],1)}m.f(x+20,60,4,4,2);m.r(x+52,0,10,FH,1).r(x+52,0,1,FH,2).r(x+61,0,1,FH,2);for(let y=4;y<FH;y+=12)m.l(x+53,y,x+60,y+11,2)}
 for(let x=0;x<BW;x+=20){for(const[y,s]of[[0,0],[116,1]]){n.r(x,y,20,12,1).r(x,y+(s?0:11),20,1,3).r(x,y+(s?1:10),20,1,0).r(x+19,y,1,12,3).r(x+4,y+4,10,4,3).r(x+5,y+5,8,2,2)}for(let i=0;i<20;i++)if(((x+i)>>2)&1)n.p(x+i,114,3).p(x+i,115,3).p(x+i,12,3)}
 return{base:0,dark:false,l:[[f,.15],[m,.45],[n,1]]}})();
BG[3]=(()=>{const R=rnd(9),f=strip(),m=strip(),n=strip();
 for(let k=0;k<22;k++){const x=R()*BW;for(let y=0;y<FH;y+=2)f.p(x,y,2)}
 for(let k=0;k<30;k++)f.p(R()*BW,R()*100,1);
 for(let k=0;k<4;k++){const x=k*80+24,y=40+(k&1)*44,r=22-(k&1)*6;for(let q=0;q<10;q++){const a=q*.628;m.f(x+Math.cos(a)*r,y+Math.sin(a)*r,3.4,3.4,2)}m.f(x,y,r,r,2).f(x,y,r-4,r-4,3).f(x,y,6,6,2).f(x,y,2.4,2.4,3).r(x-r+2,y-1,r*2-4,2,2).r(x-1,y-r+2,2,r*2-4,2)}
 for(let x=0;x<BW;x++){const c=Math.abs(Math.sin(x*Math.PI/32));const h=6+c*8|0;n.r(x,0,1,h,2).p(x,h,1);if(x%8<2)n.r(x,0,1,h,3);const fl=(x>>4)&1;n.r(x,118,1,10,2).p(x,118,1);for(let y=119;y<FH;y++)if(fl&&((x+y)&1))n.p(x,y,1);if(x%16===0)n.r(x,119,1,9,3)}
 return{base:3,dark:true,l:[[f,.2],[m,.45],[n,1]]}})();
BG[4]=(()=>{const R=rnd(21),f=strip(),m=strip(),n=strip();
 for(let k=0;k<26;k++){let x=R()*BW|0,y=(R()*15|0)*8+6;for(let q=0;q<4;q++){const L=8+(R()*4|0)*6;if(q&1){const d=R()<.5?-1:1;f.l(x,y,x,y+d*L,2);y+=d*L}else{f.l(x,y,x+L,y,2);x+=L}}f.r(x-1,y-1,3,3,2)}
 for(let k=0;k<5;k++){const x=k*64+30,y=30+(k*37)%70;m.e(x,y,13,11,3,1.6,1).f(x-3,y-2,3.4,3,2).p(x-4,y-3,1);for(let q=0;q<5;q++){const a=q*1.25+k;for(let j=0;j<16;j++)m.p(x+Math.cos(a+j*.05)*(12+j),y+Math.sin(a+j*.05)*(10+j),2)}}
 for(let x=0;x<BW;x++){const h=7+Math.sin(x*Math.PI/20)*3+Math.sin(x*Math.PI/32)*2;n.r(x,FH-h,1,h,2).p(x,FH-h,1).r(x,0,1,h-1,2).p(x,h-1,1);if((x%20)<4)n.p(x,FH-3,1).p(x,3,1).p(x,FH-4,3)}
 return{base:3,dark:true,l:[[f,.2],[m,.5],[n,1]],pulse:1}})();
function drawBG(i,sx,t,all){const b=BG[i];const skip=!all&&i<5&&ter.on;darkBg=b.dark;const bs=b.base;for(let p=0;p<FH*W;p++)fb[p]=bs;
 b.l.forEach(([s,k],li)=>{if(skip&&li===2)return;let o=(sx*k|0)%BW;for(let y=0;y<FH;y++){let q=y*BW,r=y*W;let oo=o;if(b.bub&&li<2)oo=(o+BW+Math.round(Math.sin(y*.12+t*.03)*1.4))%BW;for(let x=0;x<W;x++){const c=s.d[q+(x+oo)%BW];if(c!==T)fb[r+x]=c}}
  if(li===0&&b.bub)for(let k=0;k<12;k++){const x=((k*47-sx*.6)%200+200)%200,y=120-((t*.35+k*31)%118);ring(x+Math.sin(t*.05+k)*2,y,1+k%3,0)}
  if(li===1&&b.pulse)for(let k=0;k<7;k++){const x=((k*53+t*1.6)%230)-20;rect(x,14+k*15,5,1,1);px(x+5,14+k*15,0)}});if(i>4)air(i,t,sx)}
/* ---- 画面へ出す ---- */
let cv,cx,img,buf32,pal32=[];
function setPal(c){pal32=c.map(h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0});c.forEach((v,i)=>document.documentElement.style.setProperty('--lcd'+i,v))}
function initGfx(c){cv=c;cv.width=W;cv.height=H;cx=cv.getContext('2d',{alpha:false,desynchronized:true});img=cx.createImageData(W,H);buf32=new Uint32Array(img.data.buffer)}
let fade=0;/* +で暗く -で明るく、番号ごとずらす */
function present(sx=0,sy=0){for(let y=0;y<H;y++)for(let x=0;x<W;x++){let X=x,Y=y;if(y<FH){X=x+sx;Y=y+sy;if(X<0)X=0;if(X>=W)X=W-1;if(Y<0)Y=0;if(Y>=FH)Y=FH-1}let c=fb[Y*W+X]+fade;c=c<0?0:c>3?3:c;buf32[y*W+x]=pal32[c]}cx.putImageData(img,0,0)}
