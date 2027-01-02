/* はじまりの物語。タイトル →（とばせる）→ 本編。絵はその場でcanvasに描く。 */
window.makePrologue=(done,se)=>{
const PAGES=[
 ['lost','今夜、星が七つ、消えた。','星は、町の人の「伝えられなかった想い」を\n預かっていたんだ。'],
 ['giant','迷子の想いは、大入道に。','行き場をなくした想いは白い面になり、\n集まって大入道になる。'],
 ['hero','キミは朔（さく）。','届かなかった手紙を読んで、\n星と想いを空へ帰そう！']];
const box=document.createElement('div');box.id='prologue';box.hidden=true;
box.innerHTML='<canvas width="360" height="300"></canvas><h2></h2><p></p><div class="row"><button class="btn" id="proSkip">とばす</button><button class="btn main" id="proNext">つぎへ</button></div><small></small>';
document.body.append(box);
const cv=box.querySelector('canvas'),g=cv.getContext('2d'),$=q=>box.querySelector(q);
let i=0,t=0,raf=0;
const dot=(x,y,r,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
const mask=(x,y,s)=>{dot(x,y,s,'#efe6d2');g.fillStyle='#d84335';g.fillRect(x-s*.55,y-s*.25,s*.38,s*.14);g.fillRect(x+s*.17,y-s*.25,s*.38,s*.14);g.fillStyle='#2a2040';g.fillRect(x-s*.22,y+s*.35,s*.44,s*.1)};
const town=()=>{g.fillStyle='#120e22';for(let k=0;k<9;k++){const x=k*44-12,h=40+(k*37%31);g.fillRect(x,300-h,40,h);g.beginPath();g.moveTo(x-6,300-h);g.lineTo(x+20,282-h);g.lineTo(x+46,300-h);g.fill()}g.fillStyle='#ffc46e';for(let k=0;k<22;k++)g.fillRect((k*53+9)%350,268+(k*17%22),5,6)};
const STARS=[[60,70],[112,52],[152,84],[198,108],[212,160],[280,156],[300,102]];
function draw(){t+=1/60;const k=PAGES[i][0],bg=g.createLinearGradient(0,0,0,300);bg.addColorStop(0,'#0b1030');bg.addColorStop(1,'#4a2e62');g.fillStyle=bg;g.fillRect(0,0,360,300);
 for(let n=0;n<60;n++)dot((n*97)%360,(n*61)%230,1,'#fff',.25+.25*Math.sin(t*2+n));
 if(k==='sky'||k==='lost'){g.strokeStyle='rgba(255,230,170,.35)';g.beginPath();STARS.forEach(([x,y],n)=>g[n?'lineTo':'moveTo'](x,y));if(k==='sky')g.stroke();STARS.forEach(([x,y],n)=>{const gone=k==='lost'?Math.min(1,Math.max(0,t*1.6-n*.45)):0;dot(x,y,11,'#ffe9a8',.25*(1-gone));dot(x,y+gone*70,5,'#fff2c0',1-gone)});town()}
 if(k==='mask'){town();for(let n=0;n<6;n++){const a=t*.5+n*1.05;mask(180+Math.cos(a)*105,140+Math.sin(a*1.3)*55,22+n%3*4)}}
 if(k==='giant'){const y=Math.max(0,60-t*40);g.fillStyle='#241248';g.beginPath();g.ellipse(180,250+y,118,170,0,0,7);g.fill();g.fillStyle='#efe6d2';for(const s of[-1,1]){g.beginPath();g.moveTo(180+s*18,62+y);g.lineTo(180+s*48,14+y);g.lineTo(180+s*40,74+y);g.fill()}mask(180,100+y,44);for(let n=0;n<5;n++)mask(180+Math.cos(t+n*1.25)*135,150+Math.sin(t*1.4+n)*40,13);town()}
 if(k==='hero'){town();const a=g.createRadialGradient(180,130,5,180,130,130);a.addColorStop(0,'rgba(255,220,150,.55)');a.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=a;g.fillRect(0,0,360,300);g.save();g.translate(180,125);g.rotate(-.12);g.fillStyle='#ede1cb';g.fillRect(-55,-75,110,150);g.fillStyle='#b8432f';g.fillRect(-55,-75,110,10);g.fillStyle='#2a2030';g.font='22px serif';g.textAlign='center';[...'また、星の下で'].forEach((c,n)=>{g.globalAlpha=Math.min(1,Math.max(0,t*2-n*.3));g.fillText(c,0,-46+n*19)});g.restore();g.globalAlpha=1}
 raf=requestAnimationFrame(draw)}
function page(n){i=n;t=0;$('h2').textContent=PAGES[n][1];$('p').textContent=PAGES[n][2];$('#proNext').textContent=n===PAGES.length-1?'夜の街へ':'つぎへ';$('small').textContent=`${n+1} / ${PAGES.length}`}
function close(){box.hidden=true;cancelAnimationFrame(raf);done()}
$('#proNext').onclick=()=>{se('talk');i<PAGES.length-1?page(i+1):close()};$('#proSkip').onclick=close;
return{open(){box.hidden=false;page(0);cancelAnimationFrame(raf);draw()}}};
