// The glass drum bows above a straight recessed door line. Each facet maps
// its own strip of the same lobby tile so reflections follow the curvature.
export function novotel({shop,detail,block,panel,quad,sign,glass,nameUV,glassUV}){
  const {w,h,upper}=shop;
  const lintel=2.62, W=w*.923, R=W/2, step=.084;
  const H=upper?h+(upper.H-h)/17:h, rise=H-lintel;
  const metal='#283541',silver='#9ba2a3',white='#ffffff',warm='#ffd89a';
  const [u0,v0,u1,v1]=glassUV,offset=t=>u0+(u1-u0)*t;
  panel(0,h/2,.055,w,h,'#e1ded6',10);
  block(0,step*.5,.31,w,step,.552,'#8e8782');
  const doorH=lintel-step;
  for(let i=0;i<6;i++){
    const x=(i-2.5)*W/6;
    panel(x,step+doorH/2,.134,W/6,doorH,white,glass,
      [offset(i/6),v0,offset((i+1)/6),.536]);
    block(x-W/12,step+doorH/2,.186,.06,doorH,.163,metal);
    if(detail){
      panel(x,1.016,.226,W/6-.064,.032,'#dcdac6');
      panel(x,lintel-.221,.227,W/6-.095,.035,warm,3);
    }
  }
  for(const d of [-1,1]){
    block(d*R,h*.5,.211,.119,h,.285,metal);
    block(d*.105,1.27,.241,.034,.687,.047,silver);
    block(d*R*.713,lintel*.5,.273,.151,lintel,.291,'#394143');
    panel(d*R*.713,lintel*.5,.428,.03,lintel,'#cad2cf');
  }
  // At pedestrian level the metalwork stays inside the original footprint.
  // The mezzanine oversails the street with a shallow curved soffit.
  const n=detail?10:6;
  for(let i=0;i<n;i++){
    const point=(k,y,f=0)=>{
      const t=2*k/n-1;
      return [R*t,y,.305+.865*(1-t*t)+f];
    };
    const strip=(y0,y1,z,color,role,uv)=>quad(point(i,y0,z),point(i+1,y0,z),
      point(i+1,y1,z),point(i,y1,z),color,role,uv);
    const l=point(i,lintel),r=point(i+1,lintel);
    quad([l[0],lintel,.07],[r[0],lintel,.07],r,l,'#514b40');
    strip(lintel,H,0,'#e4d8c0',glass,[offset(i/n),.542,offset((i+1)/n),v1]);
    strip(lintel,lintel+.18,.018,metal);
    strip(H-.101,H,.021,metal);
    for(const f of [.33,.67])strip(lintel+rise*f-.018,lintel+rise*f+.018,.025,metal);
    if(detail){
      strip(lintel+.167,lintel+.202,.038,silver);
      strip(lintel+.831,lintel+.854,.019,'#f9c071',3);
      strip(H-.34,H-.302,.016,'#b19169');
      if(i%2===0)strip(lintel+.41,lintel+.51,.028,'#977451');
    }
    const [x,,z]=l;
    block(x,lintel+rise/2,z+.02,.048,rise,.097,metal);
    if(detail){
      panel(x+.016,lintel+rise/2,z+.076,.012,rise,silver);
      panel(x+W/(2*n),lintel-.058,.267,.082,.043,warm,3);
    }
  }
  block(R,lintel+rise/2,.325,.048,rise,.097,metal);
  for(let i=-2;i<=2;i++){
    block(i*W*.19,.093,.473,.226,.03,.17,'#896042');
    panel(i*W*.19,.094,.562,.171,.021,warm,3);
  }
  // Blue square on the solid stone wall to the right of the atrium.
  const X=upper?R+1.93:R-.851,Y=upper?h+1.14:h-.839,B=upper?1.751:1.324;
  const Z=upper?0:.481;
  block(X,Y,.437+Z,B,B,.49,'#183655');
  panel(X,Y,.696+Z,B-.044,B-.044,'#145697');
  panel(X,Y-.126*B,.709+Z,B*.971,B*.27,white,sign,nameUV);
  for(let i=0;i<10;i++){
    const arc=(j,t)=>[X+B*(j/13-.38),Y+B*(.118+.0023*(j-2)**2+t),.713+Z];
    quad(arc(i,0),arc(i+1,0),arc(i+1,.014),arc(i,.014),white,3);
  }
  return true;
}
