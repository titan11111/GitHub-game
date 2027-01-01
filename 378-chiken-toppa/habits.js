// 知拳突破 ④  1試合だけの記憶。時刻は停止・ヒットストップを除いた60Hz。
export class AirRead {
  constructor(iq, practice, search=globalThis.location?.search || '') {
    const params=new URLSearchParams(search);
    this.iq=Math.min(3,Math.max(0,iq||0));
    this.enabled=!practice && this.iq>0 && params.get('habits')!=='0';
    this.debug=params.get('habits')==='debug';
    this.history=[];
    this.groundEnabled=this.enabled && params.get('habits')!=='air';
    this.plan=null;
    this.jump=null;
    this.next=0;
    this.last=null;
  }
  remember(kind,t,detail) {
    if(!this.enabled)return;
    this.history.push({kind,t,...detail});
    if(this.history.length>8)this.history.shift();
  }
  weight(t) {
    // 約10秒より古い攻めを捨て、最新4手に2倍の重みを置く。
    this.history=this.history.filter(a=>t-a.t<600);
    const h=this.history;
    if(h.length<3)return 0;
    let air=0,total=0,n=0;
    h.forEach(({kind},i)=>{
      const w=i>=h.length-4?2:1;
      total+=w;
      if(kind==='air'){air+=w;n++}
    });
    if(n<3)return 0;
    const trend=Math.max(0,(air/total-.5)*2);
    return [0,.32,.48,.62][this.iq]*trend*Math.min(1,(600-t+h.at(-1).t)/240);
  }
  // 先行入力やボタンを参照せず、成立済みの動作だけを記録。
  observe(p,t,d=Infinity) {
    if(!this.enabled)return;
    if(this.jump && p.st!=='air'){
      if(this.jump.kicked || p.y<=0 && p.st!=='down' && p.st!=='stun')
        this.remember(this.jump.kicked?'air':'empty',t);
      this.jump=null;
    }
    if(p.st==='air'){
      if(!this.jump)this.jump={start:t,prob:this.weight(t),tried:false,kicked:false};
      if(p.airAtk)this.jump.kicked=true;
    }else if(p.f===0 && ['atk','throw','cast'].includes(p.st)){
      const limb=/^(jab|heavy|elbow|upper|low)$/.test(p.k)?'P':
        /^(kick|high|knee|side|axe|sweep)$/.test(p.k)?'K':null;
      this.remember(p.st,t,p.st==='atk'?{limb,high:!!p.mv?.hi,close:d<=1.36}:null);
      if(this.groundEnabled && p.st==='atk')this.predict(t);
    }
  }
  // 直前の攻めから次の行動を予想。予約後は相手の次の入力で防御を変更しない。
  predict(t) {
    if(t<this.next || (this.plan && t<=this.plan.until))return;
    const last=this.history.slice(-4);
    const three=last.slice(-3);
    if(three.length<3 || !three.every(a=>a.kind==='atk') || t-three[0].t>150)return;
    let kind;
    if(three.every(a=>a.high))kind='duck';
    else if(last.length===4 && t-last[0].t<=135 &&
      last.every((a,i)=>a.kind==='atk' && a.limb && (!i || a.limb!==last[i-1].limb)))kind='rhythm';
    else if(t-three[0].t<=54 && three.every(a=>a.close && a.limb===three[0].limb && a.limb))kind='retreat';
    if(!kind)return;
    const wait=14-this.iq*2;
    this.plan={kind,at:t+wait,until:t+wait+26,history:last.map(a=>a.high?'上段':a.limb||a.kind)};
  }
  ground(t,d,room,random=Math.random) {
    const plan=this.plan;
    if(!plan || t<plan.at)return null;
    this.plan=null;
    if(t>plan.until || t<this.next || d>1.52 ||
      (plan.kind==='retreat' && room<.45))return null;
    const chance=[0,.26,.40,.54][this.iq];
    const result=random()<chance?plan.kind:null;
    if(result)this.next=t+90;
    if(this.debug){
      this.last={tick:t,history:plan.history,prediction:plan.kind,chance,choice:result||'通常判断'};
      console.debug('[知拳突破④]',this.last);
    }
    return result;
  }
  decide(t,d,random=Math.random) {
    const j=this.jump;
    if(!j || j.tried)return false;
    const age=t-j.start;
    if(age<14-this.iq*2 || age>29 || d>1.95 || t<this.next)return false;
    j.tried=true;
    const guard=j.prob>0 && random()<j.prob;
    if(guard)this.next=t+76;
    if(this.debug){
      this.last={tick:t,history:this.history.map(a=>a.kind),guard:j.prob,
        normal:1-j.prob,choice:guard?'対空ガード':'通常判断'};
      console.debug('[知拳突破④]',this.last);
    }
    return guard;
  }
}
