/* 小学生向けの補助：ふりがな・ほしのかけら・道しるべ・色の解放。判定の本体は game.js */
window.makeKids=C=>{
const T=window.THREE,V=C.V,save=C.save;
const KANA=[['大入道','おおにゅうどう'],['北斗七星','ほくとしちせい'],['七連斬','しちれんざん'],['星綴り','ほしつづり'],['星筆','ほしふで'],['星片','せいへん'],['宵面','よいめん'],['怪異','かいい'],['縁喰い','えんくい'],['生成り','きなり'],['浅葱','あさぎ'],['山吹','やまぶき'],['萌黄','もえぎ'],['若竹','わかたけ'],['竜胆','りんどう'],['朽葉','くちば'],['結界','けっかい'],['封印','ふういん'],['手巾','てぬぐい'],['憲兵','けんぺい'],['和尚','おしょう'],['女給','じょきゅう'],['月影寺','つきかげでら'],['喫茶','きっさ'],['千代','ちよ'],['朔','さく'],['紬','つむぎ'],['迷子','まいご'],['想い','おもい'],['縁','えん']];
const map=new Map(KANA),re=new RegExp(KANA.map(k=>k[0]).join('|'),'g');
const ruby=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(re,w=>`<ruby>${w}<rt>${map.get(w)}</rt></ruby>`);
/* 色：最初は白・青・黄の3色。進むほど増える */
const ORDER=[8,3,6,4,7,5,10,11,9];
const unlock=why=>{const i=ORDER.find(n=>!save.cols.includes(n));if(i===undefined)return false;save.cols.push(i);C.store();const c=C.colors[i];C.se('big');C.toast(`${why}　新しい色「${c.crest} ${c.name}」（${c.eff}）`,3.2);const p=C.p();V.burst(p.x,1.4,p.z,c.hex,40,5,.18,2,1);V.ring(p.x,.3,p.z,c.hex,4);return true};
const discover=(id,name)=>{if(save.found.includes(id))return;save.found.push(id);C.store();if(!unlock(`発見：${name}`)){C.star();C.toast(`発見：${name}（${save.found.length}か所目）`,2.4)}};
/* ほしのかけら：出だしの3つ（すぐ星綴りが使える）と、町に散らばる分 */
const AT=[[-21.5,1.5],[-20.7,1.1],[-20,.7],[-9.5,-.6],[1,.4],[7,.2],[-5.5,8],[-10.5,6],[6,11],[17,-1],[-33,.5],[32,.8],[-56,-1],[-80,.6],[-110,-1],[62,-2],[90,.5],[140,-1],[176,1]];
const geo=new T.OctahedronGeometry(.23),mat=new T.MeshBasicMaterial({color:0xffe27a,fog:false}),halo=new T.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:.35,depthWrite:false,fog:false,blending:T.AdditiveBlending});
const gems=AT.map(([x,z])=>{const m=new T.Mesh(geo,mat),h=new T.Mesh(new T.RingGeometry(.28,.5,20),halo);h.rotation.x=-Math.PI/2;h.position.y=-.72;m.add(h);m.position.set(x,.75,z);V.sc.add(m);return{m,got:0}});
let n=0;
/* 道しるべ：主人公から次の目的地へ流れる光の粒 */
const dm=new T.MeshBasicMaterial({color:0xfff0a8,transparent:true,opacity:.9,depthWrite:false,fog:false}),dg=new T.CircleGeometry(.11,10);
const dots=Array.from({length:8},()=>{const m=new T.Mesh(dg,dm);m.rotation.x=-Math.PI/2;m.visible=false;V.sc.add(m);return m});
return{ruby,unlock,discover,gems,get count(){return n},total:AT.length,
 reset(){n=0;for(const g of gems){g.got=0;g.m.visible=true}},
 step(px,pz,active){if(!active)return;gems.forEach(g=>{if(g.got||Math.hypot(g.m.position.x-px,g.m.position.z-pz)>.85)return;g.got=1;g.m.visible=false;n++;V.burst(px,1,pz,0xffe27a,22,4,.14,1,.7);V.ring(px,.2,pz,0xffe27a,2.4);C.se('star');C.star();if(n===1)C.toast('ほしのかけら、ゲット！',2);else if(n===3)C.toast('かけらが3つ！ これで必殺技「星筆」が使える',3);else if(n%5===0&&!unlock(`かけら${n}こ`))C.toast(`かけら ${n}こ`,1.6)})},
 draw(T_,px,pz,way){for(const g of gems)if(!g.got){g.m.rotation.y=T_*2;g.m.position.y=.75+Math.sin(T_*3+g.m.position.x)*.1}
  dots.forEach((m,i)=>{if(!way){m.visible=false;return}const dx=way[0]-px,dz=way[1]-pz,d=Math.hypot(dx,dz)||1,s=1+((i+T_*2.2)%8)*.75;m.visible=s<d;m.position.set(px+dx/d*s,.07,pz+dz/d*s)})}}};
