// 大爆発：火の渦がまわるドーム、画面を向いた二重の光の輪、放射状の光すじ、地面を走る弧。色はパレットで変える
// 使い方：const b=new Boom(scene,camera); b.fire(x,y,z,{size:1.4,pal:BOOM.fire}); 毎コマ b.update(秒)
import * as T from 'three';
export const BOOM={ fire:['#fff6c8','#ffc040','#ff6a1c','#8a1c14'], gold:['#ffffff','#ffe98a','#f0a81c','#7a3a10'], water:['#ffffff','#a8ecff','#2f9cf0','#123a8a'], elec:['#ffffff','#e0f4ff','#7ab4ff','#4a2ab0'], heal:['#ffffff','#d8ffb0','#5ad070','#146a4a'] };
const N='float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const C='uniform vec3 c0,c1,c2,c3;uniform float t,s;';
export class Boom{
  constructor(scene,cam){ this.s=scene; this.cam=cam; this.t=9; const U=()=>({t:{value:0},s:{value:0},c0:{value:new T.Color()},c1:{value:new T.Color()},c2:{value:new T.Color()},c3:{value:new T.Color()}}); this.mats=[];
    const M=(v,f,o={})=>{ const m=new T.ShaderMaterial({uniforms:U(),vertexShader:v,fragmentShader:C+N+f,transparent:true,depthWrite:false,depthTest:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,...o}); this.mats.push(m); return m }, vs='varying vec2 u;varying vec3 nr,vw;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);nr=normalize(normalMatrix*normal);vw=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
    const add=(g,m,r)=>{ const o=new T.Mesh(g,m); o.visible=false; o.frustumCulled=false; o.renderOrder=r; scene.add(o); return o };
    // ドーム：ねじれて昇る炎。ふちが明るい。段階をつけてドット絵になじませる
    this.dome=add(new T.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2),M(vs,'varying vec2 u;varying vec3 nr,vw;void main(){float a=u.x*12.566,y=u.y;float w=n(vec2(cos(a)*2.+y*5.-t*9.,sin(a)*2.+t*3.+y*4.));w+=.5*n(vec2(sin(a+y*6.)*5.,cos(a+y*6.)*5.-t*14.));float f=pow(1.-abs(dot(nr,vw)),1.6);float k=w*.62+f*.75;k=floor(k*6.)/6.;float cut=smoothstep(s-.12,s+.02,k*.8+.12);vec3 c=mix(c3,c2,smoothstep(.15,.4,k));c=mix(c,c1,smoothstep(.45,.7,k));c=mix(c,c0,smoothstep(.85,1.1,k));gl_FragColor=vec4(c*(.75+k*.7),cut*(1.-smoothstep(.75,1.,s)));}'),15);
    this.dark=add(new T.SphereGeometry(.96,24,12,0,Math.PI*2,0,Math.PI/2),M(vs,'varying vec2 u;varying vec3 nr,vw;void main(){gl_FragColor=vec4(c3*.6,(1.-smoothstep(.1,.55,s))*.62);}',{blending:T.NormalBlending}),14);
    // 画面を向いた二重の輪
    const pv='varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'; this.rings=add(new T.PlaneGeometry(2,2),M(pv,'varying vec2 u;void main(){float r=length(u);float e=1.-pow(1.-s,3.);float a=smoothstep(.030,.0,abs(r-e*.94))+.55*smoothstep(.014,.0,abs(r-e*.72));gl_FragColor=vec4(mix(c1,c0,.6)*1.5,a*(1.-s)*(1.-s*.3));}'),17);
    // 光すじ
    this.rays=add(new T.PlaneGeometry(2,2),M(pv,'varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x);float w=n(vec2(a*9.,1.7))*n(vec2(a*23.+3.,t*6.));w=smoothstep(.18,.5,w);float v=w*smoothstep(1.,.25,r)*smoothstep(.12,.3,r);gl_FragColor=vec4(mix(c1,c0,w),floor(v*5.+.5)/5.*(1.-s)*(1.-s)*.8);}'),16);
    // 地面の弧
    this.arc=add(new T.RingGeometry(.35,1,48,1),M(pv,'varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x);float w=n(vec2(a*2.5+r*7.-t*10.,r*16.));w=smoothstep(.5,.72,w);gl_FragColor=vec4(mix(c2,c1,w),w*(1.-s)*smoothstep(1.,.82,r)*.85);}'),13); this.arc.rotation.x=-Math.PI/2; this.all=[this.dome,this.dark,this.rings,this.rays,this.arc] }
  fire(x,y,z,{size=1.4,pal=BOOM.fire,d=.95}={}){ this.t=0; this.d=d; this.sz=size; const c=pal.map(k=>new T.Color(k)); this.mats.forEach(m=>c.forEach((q,i)=>m.uniforms['c'+i].value.copy(q))); this.all.forEach(o=>{o.visible=true;o.position.set(x,.03,z)}); this.rings.position.y=this.rays.position.y=y; this.rings.position.z=this.rays.position.z=z+.5; this.update(0) }
  update(dt){ if(this.t>=9)return; this.t+=dt; const s=Math.min(1,this.t/this.d),e=1-(1-Math.min(1,s*2.6))**3,S=this.sz; this.mats.forEach(m=>{m.uniforms.s.value=s;m.uniforms.t.value=this.t}); this.dome.scale.set(S*e,S*e*1.05,S*e*.8); this.dark.scale.copy(this.dome.scale); this.dome.rotation.y=this.t*2.4; for(const o of [this.rings,this.rays])o.quaternion.copy(this.cam.quaternion); this.rings.scale.setScalar(S*2.5); this.rays.scale.setScalar(S*2.3*(.6+e*.4)); this.arc.scale.setScalar(S*(1+e*2.1)); if(s>=1)this.clear() }
  clear(){ this.t=9; this.all.forEach(o=>o.visible=false) } }
