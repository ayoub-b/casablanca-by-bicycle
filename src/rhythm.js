// The location recording already carries a crowd and traffic. Leave gaps
// between incidental sounds, especially once the rider stops to listen.
export class Rhythm {
  constructor(random=Math.random) {
    this.random=random;
    this.rest=new Map();
    this.bags=new Map();
  }

  take(name,count) {
    let bag=this.bags.get(name);
    if(!bag) this.bags.set(name,bag={left:[]});
    if(!bag.left.length) {
      const a=bag.left;
      for(let i=0;i<count;i++) a.push(i);
      for(let i=count-1;i>0;i--) {
        const k=Math.floor(this.random()*(i+1));
        [a[i],a[k]]=[a[k],a[i]];
      }
      if(a.at(-1)===bag.last) [a[0],a[count-1]]=[a[count-1],a[0]];
    }
    return bag.last=bag.left.pop();
  }

  next(t,w,calm,sea,day,recorded,busy) {
    const r=this.random;
    if(w.live===false || busy) return {wait:2+r()*4};
    const still=Math.abs(w.v)<.6;
    const wait=(3+r()*7)*(still?1.65:1)*(1+.65*calm);
    const choices=[];
    let sum=0;
    const add=(name,weight,rest)=>{
      if(weight<=0 || this.rest.get(name)>t) return;
      sum+=weight;
      choices.push({name,rest,sum});
    };
    if(!w.rider?.wet) {
      add('sparrow',day*(.5+w.green+calm)*(1-sea),26);
      add('gull',sea>.14?sea*(.4+day)*3:0,32);
      add('cricket',w.night*(w.green+calm),37);
    }
    // With field audio, leave horns and engines to actual vehicles.
    if(!recorded) {
      add('horn',(1-calm)*(1-sea),45);
      add('call',w.crowd,31);
      add('yard',calm*day,55);
      add('dove',day*w.green,42);
      add('bark',w.night*.3,90);
    }
    const pick=r()*(sum+.35);
    const event=choices.find(e=>e.sum>pick);
    if(!event) return {wait};
    this.rest.set(event.name,t+event.rest*(1+r()));
    return {wait,name:event.name,pan:r()*1.7-.85,far:.28+r()*.48};
  }
}
