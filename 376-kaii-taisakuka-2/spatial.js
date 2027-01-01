// Axis is the direction along the wall. Coordinates match world.js wall().
export function blocked(ear, source, walls) {
  for (const w of walls) {
    if (w.open || w.enabled === false) continue;
    const cross = w.axis === 'x' ? 'z' : 'x';
    const d = source[cross] - ear[cross];
    if (Math.abs(d) < 1e-8) continue;
    const t = (w.at - ear[cross]) / d;
    if (t <= 0 || t >= 1) continue;
    const y = ear.y + t * (source.y - ear.y);
    const base = w.y ?? 0;
    if (y < base || y > base + w.h) continue;
    const k = w.axis;
    const p = ear[k] + t * (source[k] - ear[k]);
    if (p >= Math.min(w.a,w.b) && p <= Math.max(w.a,w.b)) return true;
  }
  return false;
}
export function setOcclusion(ctx, filter, gain, occluded) {
  const now = ctx.currentTime;
  filter.frequency.setTargetAtTime(Math.min(ctx.sampleRate * .45, occluded ? 950 : 18000),now,.06);
  gain.gain.setTargetAtTime(occluded ? .45 : 1,now,.06);
}

// Transform to listener space. Leave the shared AudioListener untouched.
export function phoneScene(ctx, master, world, mode='C') {
  const ear={x:0,y:1.55,z:0}, lines=new Map();
  const doors=world.gate.map(()=>({axis:'x',at:0,h:2.2}));
  const walls=world.soundWalls.concat(doors);
  const phones=world.phones.map(([x,y,z])=>({x,y,z}));
  let fx=0,fz=-1,ready=false,check=0,failed=false;
  function sweep(){
    doors.forEach((d,i)=>{
      const x=world.gate[i].position.x;
      d.a=x-.48; d.b=x+.48;
    });
  }
  function place(line,first,test){
    const {p,source,filter,gain}=line;
    const x=source.x-ear.x,z=source.z-ear.z;
    const now=ctx.currentTime;
    const X=-fz*x+fx*z,Y=source.y-ear.y,Z=-fx*x-fz*z;
    if(p.positionX){
      const put=(param,v)=>first?param.setValueAtTime(v,now):param.setTargetAtTime(v,now,.035);
      put(p.positionX,X); put(p.positionY,Y); put(p.positionZ,Z);
    }else p.setPosition(X,Y,Z);
    if(filter && test){
      const wall=blocked(ear,source,walls);
      if(first){
        filter.frequency.value=Math.min(ctx.sampleRate*.45,wall?950:18000);
        gain.gain.value=wall?.45:1;
      }else if(wall!==line.wall)setOcclusion(ctx,filter,gain,wall);
      line.wall=wall;
    }
  }
  function drop(l){
    l.p.disconnect(); l.filter?.disconnect(); l.gain?.disconnect();
  }
  return {
    update(pos,from,to,height){
      if(!pos || failed || mode==='A')return;
      ear.x=pos.x; ear.y=pos.y+height; ear.z=pos.z;
      const x=to.x-from.x,z=to.z-from.z,n=Math.hypot(x,z);
      if(n>.001){fx=x/n;fz=z/n}
      ready=true;
      if(!lines.size)return;
      const now=ctx.currentTime,test=now>=check;
      if(test){check=now+.09;sweep()}
      for(const [id,line] of lines){
        if(now>line.end){drop(line);lines.delete(id)}
        else place(line,false,test);
      }
    },
    output(i,seconds){
      if(!ready || failed || !ctx.createPanner || !phones.length)return master;
      const id=i%phones.length;
      let line=lines.get(id);
      if(!line){
        try{
          const p=ctx.createPanner();
          p.panningModel='HRTF';p.distanceModel='inverse';
          p.refDistance=3;p.rolloffFactor=.22;
          line={p,source:phones[id],input:p};
          if(mode!=='B'){
            const filter=ctx.createBiquadFilter(),gain=ctx.createGain();
            filter.type='lowpass';filter.Q.value=-3;
            filter.connect(gain).connect(p);
            Object.assign(line,{input:filter,filter,gain});
          }
          sweep();place(line,true,true);p.connect(master);lines.set(id,line);
        }catch(e){failed=true;this.clear();return master}
      }
      line.end=Math.max(line.end||0,ctx.currentTime+seconds+.12);
      return line.input;
    },
    clear(){for(const line of lines.values())drop(line);lines.clear()}
  };
}
