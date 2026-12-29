// One shared print for the fleet. Each row has an end (224x240) and
// a side (784x240). The gaps protect the glass and skirt at lower mips.
export function busFinish() {
  const tile=document.createElement('canvas');
  tile.width=1024;tile.height=512;
  const g=tile.getContext('2d');
  const ink='#12191d',silver='#a7afb3',paper='#f7f6ea';
  function rect(x,y,w,h,c,r=0){
    g.fillStyle=c;
    if(!r)return g.fillRect(x,y,w,h);
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function grad(y,h,...colors){
    const p=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));
    return p;
  }
  function text(s,x,y,size,c,max){
    g.font='bold '+size+'px Arial,sans-serif';g.textAlign='center';
    g.fillStyle=c;g.fillText(s,x,y,max);
  }
  function line(color,w,...p){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.stroke();
  }
  function lens(x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function glass(x,y,w,h){
    rect(x,y,w,h,grad(y,h,'#101922','#23505b','#22323a','#101d20'),4);
    rect(x+1,y+1,w-2,1,'#577379');
    rect(x+1,y+h-5,w-2,3,'#0e1114');
  }
  function base(w){
    rect(-4,-8,w+8,256,grad(0,240,'#777e83','#444d52','#1a2126'));
    rect(-4,14,w+8,3,silver);
    rect(-4,24,w+8,143,ink);
    rect(-4,157,w+8,84,grad(157,84,'#e3a209','#ffce21','#ffbd08','#e6a211','#b87617'));
    rect(-4,159,w+8,1,'#ffe273');
    rect(-4,231,w+8,2,'#ac760a');
    rect(-4,239,w+8,5,'#272524');
  }
  function plate(y,n=0){
    rect(86,y-2,52,15,'#503c25',3);rect(88,y,48,11,paper,1);
    text(String(35266+n*179),101,y+9,9,ink,23);
    text('بأده'[n%4],120,y+7,9,ink,9);text('6',131,y+9,9,ink,7);
    for(const x of [114,125])rect(x,y+1,1,9,ink);
  }
  function front(){
    base(224);glass(15,35,194,115);
    rect(15,32,194,29,'#080e13',3);
    text('حافلات البيضاء',112,53,21,'#ffd45b',154);
    rect(20,66,184,5,'#16262a');rect(118,71,2,70,'#425059');
    lens(162,110,8,'#171c1e');rect(149,119,26,21,'#132127',8);
    rect(19,135,186,12,'#1b2227',2);
    for(const s of [-1,1]){
      g.save();g.translate(112,0);g.scale(s,1);
      line('#805611',1,99,167,61,181,49,199,0,201);
      line('#ffd857',2,96,170,64,183,53,201,0,203);
      line('#775209',1,41,207,48,232,99,232);
      line('#443929',17,55,202,91,191);
      line(silver,13,55,202,91,191);
      for(const x of [63,76,87]){
        const y=202-(x-55)*.28;lens(x,y,5,'#41474c');lens(x,y,4,'#dae9ec');lens(x-1,y-1,2.4,'#fff');
      }
      lens(76,220,6,ink);lens(76,220,4,silver);
      rect(76,30,17,3,paper,1);g.restore();
    }
    line('#060708',2,35,142,84,127,143,130);
    line('#060708',2,125,143,170,131,195,132);
    text('Irizar',112,155,10,paper,46);
    text('CASA bus',143,170,8,paper,46);
    lens(112,168,7,silver);lens(112,168,5,'#213d5d');
    for(let i=0;i<3;i++){lens(55+i*12,221,5,'#2055ad');lens(55+i*12,221,2,paper)}
    plate(216);
  }
  function rear(){
    base(224);
    rect(16,26,192,137,'#0b1115',14);glass(25,34,174,103);
    rect(69,37,86,20,ink,4);text('حافلات البيضاء',112,52,14,'#ffd45b',78);
    for(let j=0;j<12;j++)rect(29,63+j*5.7,166,.7,'#70533566');
    rect(69,22,86,4,'#9b1214',2);
    text('Irizar',112,151,12,silver,52);text('CASA bus',58,151,9,paper,48);

    rect(32,166,160,40,'#8e660e',4);
    for(let j=0;j<7;j++){
      rect(35,169+5*j,154,4,'#292824',1);rect(35,169+5*j,154,1,'#796741');
    }
    for(let i=0;i<4;i++)rect(53+39*i,167,2,37,'#a87511');
    for(const x of [19,205]){
      rect(x-9,131,18,77,'#38181b',8);
      for(let j=0;j<4;j++){
        const y=143+j*17;
        lens(x,y,7,'#190e10');lens(x,y,6,['#db2521','#ff8511','#be1314','#e0e0d6'][j]);
        lens(x-1,y-2,2.8,'#ffffff77');
      }
      rect(x-7,222,14,4,'#9a110d',2);
    }
    line('#82510c',1,0,211,224,211);plate(216);
  }
  function side(right){
    base(784);
    // z grows toward the rear. Mirror the structure, then letter it
    // in the viewer's orientation on both sides.
    g.save();
    if(right){g.translate(784,0);g.scale(-1,1)}
    const bays=[12,112,220,321,426,536,637,766];
    for(let j=0;j<bays.length-1;j++){
      const a=bays[j],w=bays[j+1]-a;
      const door=right&&(j===0||j===3);
      if(door){
        rect(a,27,w,209,ink,4);
        for(let i=0;i<2;i++){
          const x=a+i*w/2;glass(x+5,37,w/2-10,187);
          rect(x+8,108,2,87,'#a88628');rect(x+5,154,w/2-10,3,silver);
        }
        rect(a,232,w,4,silver);continue;
      }
      glass(a+2,33,w-4,120);
      rect(a+13,36,2,110,'#85733088');
      if(j%2===0){rect(a+8,38,w-16,14,ink,2);rect(a+9,39,w-18,2,silver)}
      for(let i=0;i<3;i++){
        const x=a+17+27*i;
        rect(x-7,121,18,29,'#142327',5);
        if((i*3+j)%4<2){
          lens(x+5,103+j%3*4,7,'#172428');rect(x-6,112+j%3*4,21,30,'#1a272b',8);
        }
      }
      rect(a,157,1.3,77,'#a57210');
    }
    for(let j=0;j<9;j++)rect(677,164+j*5,83,3,'#534128');
    for(const x of [100,238,473,661,754]){rect(x,211,14,6,'#ac690a',3);rect(x+2,212,10,2,'#ffb554')}
    g.restore();
    text('حافلات البيضاء',right?589:62,62,15,'#fed34d',90);
    text('CASA',right?558:153,223,right?66:80,paper,right?196:266);
    text('CASA bus',right?265:349,187,19,paper,106);

  }
  rect(0,0,1024,512,ink);
  for(let i=0;i<2;i++){
    g.save();g.translate(8,8+256*i);if(i)rear();else front();
    g.translate(232,0);side(!!i);g.restore();
  }
  // The wheel cut-outs leave room for eight registration
  // numbers without another image. Both ends pick the same strip.
  for(let n=0;n<8;n++){
    const x=[399,845,865,419][n>>1];
    g.save();g.translate(x-112,201+256*(n>>2)+18*(n%2));
    plate(0,n);g.restore();
  }
  return tile;
}
