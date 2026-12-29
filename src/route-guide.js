import * as THREE from '../vendor/three.module.js';
import {Flat} from './kit.js';

const labels={
  fr:['Guidage au sol','Carte','Virages','Continu','À gauche','À droite','Demi-tour','Tu roules à contresens','Direction du guidon'],
  en:['Road guidance','Map','Turns','Full','Turn left','Turn right','Turn around','Wrong way','Rider heading'],
  ar:['الإرشاد على الطريق','الخريطة','المنعطفات','متواصل','انعطف يسارًا','انعطف يمينًا','استدر','أنت في الاتجاه المعاكس','اتجاه الدراجة']
};

// Use the menu's existing segmented setting handler and persistence.
export function guideOptions(settings){
  const row=document.querySelector('[data-a="coastFollow"]')?.parentElement;
  if(!row)return;
  const text=labels[settings.lang],section=document.createElement('div');
  section.className='set';
  const heading=document.createElement('span');
  heading.textContent=text[0];
  const options=document.createElement('div');
  options.className='seg';
  options.dataset.k='guidance';
  options.setAttribute('role','group');
  options.setAttribute('aria-label',text[0]);
  ['map','turns','full'].forEach((value,i)=>{
    const button=document.createElement('button');
    button.dataset.v=value;button.textContent=text[i+1];
    button.setAttribute('aria-pressed',String((settings.guidance||'turns')===value));
    button.style.paddingInline='7px';
    options.append(button);
  });
  section.append(heading,options);
  row.after(section);
}

// Binary search avoids scanning a 27 km track to show one junction.
function lower(list,d,turn=false){
  let lo=0,hi=list.length;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if((turn?list[mid].s:list[mid])<d)lo=mid+1;else hi=mid;
  }
  return lo;
}

const vertexShader=`
  attribute vec2 aS;
  varying vec2 v;
  varying float d;
  void main(){
    v=aS;
    vec4 m=modelViewMatrix*vec4(position,1.);
    d=-m.z;
    gl_Position=projectionMatrix*m;
  }`;
const fragmentShader=`
  varying vec2 v;
  varying float d;
  uniform float uT;
  uniform float uTurn;
  uniform float uSide;
  void main(){
    float k=abs(v.y*2.-1.);
    if(uTurn<0.){
      float c=fract((v.x+k*.75)/2.6-uT*.55);
      float a=smoothstep(.42,.5,c)*(1.-smoothstep(.92,1.,c))*(1.-smoothstep(.86,1.,k));
      gl_FragColor=vec4(.07,.33,.80,(.25+.65*a)*(1.-smoothstep(90.,170.,d)));
    }else{
      // Two stationary broken chevrons before and after the bend.
      // Centre them on the actual turn, not the current camera or bike.
      float line;
      if(v.x<uTurn&&uSide!=0.){
        // Flat.ribbon assigns y=1 on the right, y=0 on the left.
        // Stretch the two tips along the road for the low rider viewpoint.
        float side=(v.y*2.-1.)*uSide;
        float lengthwise=abs(v.x-uTurn+6.65);
        float edge=abs(abs(side+lengthwise*.47-.40)-.32);
        line=max(edge-.14,(lengthwise-1.82)*.45);
      }else{
        float x=v.x-uTurn+k*.95;
        float edge=abs(abs(abs(x)-6.5)-1.0);
        line=max(edge-.22,(k-.73)*.75);
      }
      float fade=1.-smoothstep(22.,44.,d);
      float aa=clamp(fwidth(line)*.55,.025,.22);
      float alpha=(1.-smoothstep(.09-aa,.09+aa,line))*fade;
      vec3 ink=mix(vec3(.94,.80,.42),vec3(.025,.075,.09),smoothstep(-aa,aa,line));
      gl_FragColor=vec4(ink,.91*alpha);
    }
    #include <colorspace_fragment>
  }`;

// The bicycle, not the free camera, is the reference for left and right.
// Put the heading needle inside the existing 360° control to avoid covering
// the view, including on narrow screens with touch steering enabled.
function compass(button){
  const label=document.createElement('span'),needle=document.createElement('span');
  label.textContent=button.textContent;
  needle.setAttribute('aria-hidden','true');
  needle.style.cssText='position:absolute;inset:0;display:grid;place-items:center;pointer-events:none';
  needle.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" opacity=".55"/><path d="M16 4 25 25 16 21 7 25Z" fill="currentColor"/></svg>';
  button.style.position='relative';
  button.replaceChildren(label,needle);
  const title=button.title;
  let previous;
  return (angle,language)=>{
    const degrees=Math.round(angle*180/Math.PI/5)*5;
    const value=Math.abs(degrees)<25?0:degrees;
    if(value===previous)return;
    previous=value;
    label.style.visibility=value?'hidden':'';
    needle.hidden=!value;
    needle.firstChild.style.transform=value?'rotate('+value+'deg)':'';
    button.title=value?title+' · '+labels[language][8]:title;
    button.setAttribute('aria-label','360° · '+title);
  };
}

// Some mobile and Linux fonts show a missing glyph for the turn arrows.
// Preserve the cue's textContent so ui.coastCue can keep skipping equal text.
function turnIcon(glyph){
  const ns='http://www.w3.org/2000/svg';
  const icon=document.createElementNS(ns,'svg'),desc=document.createElementNS(ns,'desc');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.style.cssText='width:1.35em;height:1.35em;vertical-align:middle;display:inline-block';
  icon.setAttribute('aria-hidden','true');
  desc.textContent=glyph;
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',glyph==='↱'||glyph==='↰'?'M5 21V12Q5 8 9 8H20M15 3L20 8L15 13':'M19 21V10A7 7 0 0 0 5 10V16M1 12L5 16L9 12');
  if(glyph==='↰')path.setAttribute('transform','translate(24 0) scale(-1 1)');
  path.setAttribute('fill','none');
  path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','2.8');
  path.setAttribute('stroke-linecap','round');
  path.setAttribute('stroke-linejoin','round');
  icon.append(desc,path);
  return icon;
}

export class RouteGuide extends THREE.Mesh {
  constructor(time,calm){
    super(new THREE.BufferGeometry(),new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{uT:calm?{value:0}:time,uTurn:{value:-1},uSide:{value:0}},
      vertexShader,fragmentShader
    }));
    this.name='Route guide';
    this.position.y=.045;
    this.frustumCulled=false;
    this.renderOrder=80;
    this.visible=false;
  }
  follow(path,guided){
    this.visible=!!path&&!guided;
    this.material.uniforms.uTurn.value=-1;
    this.turn=-1;
    this.side=0;
    this.announce='';
    this.needle?.(0);
    if(this.status)this.status.textContent='';
    if(!path)return;
    const flat=new Flat(9e9);
    flat.ribbon(path.pts,.75);
    this.geometry.dispose();
    this.geometry=flat.geos()[0]?.[0]||new THREE.BufferGeometry();
  }
  // Restrict both the index buffer range and the paint to one junction.
  // Continuous guidance, races and single-address navigation retain the
  // original route mesh. No additional draw or geometry per arrow.
  marks(directions,pos,cue,mode,clear){
    const {turns,path}=directions;
    if(cue?.arrow){
      const next=turns[lower(turns,pos.s-1.5,true)];
      this.turn=next?.s??-1;
      this.side=next?Math.sign(next.angle):0;
    }else if(pos.s>this.turn+10||pos.s<this.turn-45)this.turn=-1;
    if(mode==='map'||clear){this.visible=false;return}
    const full=mode==='full';
    const recovering=cue?.wrong||pos.d>14;
    const mark=full?-1:recovering?Math.round(pos.s/12)*12:this.turn;
    this.material.uniforms.uSide.value=recovering||full?0:this.side;
    this.visible=full||mark>=0;
    if(!this.visible||mark===this.material.uniforms.uTurn.value)return;
    this.material.uniforms.uTurn.value=mark;
    if(full)this.geometry.setDrawRange(0,Infinity);
    else{
      const first=Math.max(0,lower(path.cum,mark-10)-1);
      const end=Math.min(path.cum.length-1,lower(path.cum,mark+10));
      this.geometry.setDrawRange(first*6,Math.max(0,(end-first)*6));
    }
  }
  display(directions,pos,cue,settings,clear,angle){
    this.marks(directions,pos,cue,settings.guidance,clear);
    if(!this.status?.isConnected){
      const button=document.getElementById('b360');
      if(!button)return;
      this.needle=compass(button);
      this.cueBox=document.getElementById('coastCue');
      this.announce=''; // The HUD is rebuilt when language or touch input changes.
      const status=this.status=document.createElement('span');
      status.style.cssText='position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden';
      status.setAttribute('role','status');
      status.setAttribute('aria-atomic','true');
      document.getElementById('hud').append(status);
    }
    this.needle(clear?0:angle,settings.lang);
    const text=this.cueBox?.firstChild;
    if(text?.nodeType===3&&cue){
      const arrow=cue.wrong?'↶':cue.arrow;
      this.icons??=new Map();
      if(!this.icons.has(arrow))this.icons.set(arrow,turnIcon(arrow));
      text.deleteData(0,1);
      this.cueBox.prepend(this.icons.get(arrow));
    }
    const key=clear||!cue?'':cue.wrong?'wrong':this.turn+'-'+(cue.distance<=9);
    if(key===this.announce)return;
    this.announce=key;
    const t=labels[settings.lang];
    this.status.textContent=!key?'':cue.wrong?t[7]:
      t[cue.arrow==='↰'?4:cue.arrow==='↱'?5:6]+(cue.distance>9?' · '+cue.distance+' m':'');
  }
}
