import {ROAD_HALF,GATES,roadX,roadY,roadYaw,hash,clamp} from './drive.js';

const skyVS=`
attribute vec2 p;
varying vec2 uv;
void main(){gl_Position=vec4(p,0.,1.);uv=p*.5+.5;}`;
const skyFS=`
precision mediump float;
varying vec2 uv;
uniform float ratio, clock, drift, boost, progress;
float rand(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*4375.5453);}
float noise(vec2 v){
 vec2 i=floor(v),f=fract(v),u=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1.,0.)),u.x),mix(rand(i+vec2(0.,1.)),rand(i+vec2(1.,1.)),u.x),u.y);
}
void main(){
 float h=.567;
 vec3 upper=vec3(.061,.035,.137), violet=vec3(.265,.096,.302), horizon=mix(vec3(.77,.31,.38),vec3(.57,.24,.53),progress);
 vec3 c=mix(violet,upper,smoothstep(h,.98,uv.y));
 c=mix(c,horizon,exp(-abs(uv.y-h)*8.4)*.85);
 vec2 loc=vec2((uv.x-(.56-drift*.11))*ratio,uv.y-(.653-progress*.080));
 float d=length(loc);
 c+=vec3(.36,.118,.065)*exp(-d*4.1);
 float disk=1.-smoothstep(.139,.141,d);
 float bands=mix(1.,smoothstep(.16,.34,fract(loc.y*77.+.35)),(1.-smoothstep(-.11,.025,loc.y))*.92);
 vec3 sun=mix(vec3(1.,.331,.38),vec3(1.,.871,.543),smoothstep(-.13,.13,loc.y));
 c=mix(c,sun,disk*bands);
 float haze=noise(vec2(uv.x*10.+clock*.006,uv.y*146.))*noise(vec2(uv.x*4.1,uv.y*65.));
 haze=smoothstep(.35,.64,haze)*smoothstep(.57,.64,uv.y)*(1.-smoothstep(.74,.91,uv.y))*(1.-disk);
 c=mix(c,vec3(.48,.195,.39),haze*.37);
 vec2 grid=uv*vec2(ratio*170.,170.);
 float stars=step(.995,rand(floor(grid)))*(1.-smoothstep(.09,.32,length(fract(grid)-.5)))*smoothstep(.7,.96,uv.y);
 c+=stars*vec3(.80,.71,.82)*.65;
 float hill=.553+.015*sin(uv.x*29.+1.8)+.010*sin(uv.x*75.0)+.006*sin(uv.x*132.);
 if(uv.y<hill)c=mix(vec3(.16,.081,.235),vec3(.365,.164,.35),smoothstep(.40,hill,uv.y));
 c+=vec3(.07,.027,.07)*boost;
 c+=(rand(gl_FragCoord.xy)-.5)*.013;
 gl_FragColor=vec4(c,1.);
}`;
const meshVS=`
attribute vec3 p;
attribute vec3 c;
attribute vec2 surface;
uniform vec3 camera;
uniform vec2 rot;
uniform float ratio, focus;
varying vec3 rgb;
varying float depth;
varying vec3 ground;
void main(){
 vec3 d=p-camera;
 float x=d.x*rot.x-d.z*rot.y;
 float z=d.z*rot.x+d.x*rot.y;
 depth=z;rgb=c;ground=vec3(surface,p.z);
 gl_Position=vec4(x*focus/ratio,d.y*focus+z*.135,z*1.0024-2.4,z);
}`;
const meshFS=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 rgb;
varying float depth;
varying vec3 ground;
uniform vec3 player;
uniform float sunPhase;
float wetNoise(vec2 p){return fract(sin(dot(p,vec2(47.13,71.73)))*2395.913);}
void main(){
 vec3 c=rgb;
 if(ground.y>.5){
  float x=ground.x,z=ground.z;
  vec2 f=vec2(x*13.,mod(z,170.)*.71), i=floor(f), u=smoothstep(vec2(0.),vec2(1.),fract(f));
  float ripple=mix(mix(wetNoise(i),wetNoise(i+vec2(1.,0.)),u.x),mix(wetNoise(i+vec2(0.,1.)),wetNoise(i+vec2(1.,1.)),u.x),u.y);
  ripple=mix(ripple,.52,smoothstep(72.,255.,depth));
  float broad=.57+.43*sin(z*.43+sin(x*9.)*.7);
  float puddle=smoothstep(.14,.78,broad*.55+ripple*.45);
  c+=vec3(.031,.023,.049)*(.18+ripple*.82);
  float line=exp(-abs(abs(x)-6.75)*.9);
  float street=exp(-abs(mod(z+15.,28.)-14.)*.092);
  vec3 neon=mix(vec3(.06,.60,.89),vec3(.98,.14,.52),step(0.,x));
  c+=neon*line*street*puddle*.25;
  float farGlow=exp(-abs(x-1.0)*.30)*smoothstep(0.,270.,depth);
  c+=mix(vec3(.32,.13,.11),vec3(.20,.075,.24),sunPhase)*farGlow*puddle;
  float behind=player.y-z;
  if(behind>1.8&&behind<26.){
   float tail=exp(-abs(abs(x-player.x)-.81)*2.7)*exp(-(behind-1.8)*.115);
   c+=mix(vec3(1.,.16,.26),vec3(.22,.68,1.),player.z*.79)*tail*puddle*.54;
  }
 }
 float fog=smoothstep(66.,650.,depth);
 c=mix(c,mix(vec3(.405,.183,.355),vec3(.335,.163,.390),sunPhase),fog*.91);
 gl_FragColor=vec4(c,1.);
}`;
const blurFS=`
precision mediump float;
varying vec2 uv;
uniform sampler2D image;
uniform vec2 stepUV;
uniform float extract;
vec3 pick(vec2 at){
 vec3 c=texture2D(image,at).rgb;
 float bright=max(c.r,max(c.g,c.b));
 float value=smoothstep(.53,.94,bright);
 return mix(c,c*value,extract);
}
void main(){
 vec3 c=pick(uv)*.227027;
 c+=(pick(uv+stepUV*1.384615)+pick(uv-stepUV*1.384615))*.316216;
 c+=(pick(uv+stepUV*3.230769)+pick(uv-stepUV*3.230769))*.070270;
 gl_FragColor=vec4(c,1.);
}`;
const compositeFS=`
precision mediump float;
varying vec2 uv;
uniform sampler2D image,halo;
uniform float boost;
uniform vec2 pixelSize;
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec3 c=texture2D(image,uv).rgb;
 vec3 nx=texture2D(image,uv-vec2(pixelSize.x,0.)).rgb;
 vec3 px=texture2D(image,uv+vec2(pixelSize.x,0.)).rgb;
 vec3 ny=texture2D(image,uv-vec2(0.,pixelSize.y)).rgb;
 vec3 py=texture2D(image,uv+vec2(0.,pixelSize.y)).rgb;
 float gx=abs(luma(nx)-luma(px)),gy=abs(luma(ny)-luma(py));
 float edgeGain=smoothstep(.06,.38,max(gx,gy));
 c=mix(c,gx>gy?(nx+px)*.5:(ny+py)*.5,edgeGain*.4);
 c+=texture2D(halo,uv).rgb*mix(.25,.34,boost);
 float edge=dot((uv-.5)*vec2(1.,.76),(uv-.5)*vec2(1.,.76));
 c*=1.-edge*.22;
 gl_FragColor=vec4(c,1.);
}`;
const asphalt=[[.096,.081,.164],[.103,.087,.172]], verge=[[.238,.09,.26],[.248,.094,.273]];
const paint=[[.88,.43,.67],[.26,.72,.78],[.88,.62,.34],[.52,.39,.79]];
const cyan=[.30,.91,1], rose=[1,.28,.66], ivory=[1,.82,.56], taillight=[1,.25,.40];
const shade=(rgb,n)=>rgb.map(v=>v*n);
const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function program(gl,vs,fs){
 const out=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(out,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(out);if(!gl.getProgramParameter(out,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(out));
 return out;
}
class Geometry {
 constructor(){this.data=new Float32Array(360000);this.n=0;}
 reset(){this.n=0;}
 vertex(p,c,wet){
  if(this.n+8>this.data.length){
   const bigger=new Float32Array(this.data.length*2);bigger.set(this.data);this.data=bigger;
  }
  const d=this.data;let i=this.n;
  d[i++]=p[0];d[i++]=p[1];d[i++]=p[2];d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=p[3]??0;d[i++]=wet;this.n=i;
 }
 tri(a,b,c,color,wet=0){this.vertex(a,color,wet);this.vertex(b,color,wet);this.vertex(c,color,wet);}
 quad(a,b,c,d,color,wet=0){this.tri(a,b,c,color,wet);this.tri(a,c,d,color,wet);}
 faces(a,colors){
  this.quad(a[0],a[1],a[5],a[4],colors[0]);
  this.quad(a[1],a[2],a[6],a[5],colors[1]);
  this.quad(a[2],a[3],a[7],a[6],colors[2]);
  this.quad(a[3],a[0],a[4],a[7],colors[3]);
  this.quad(a[4],a[5],a[6],a[7],colors[4]);
 }
 box(x,y,z,w,h,d,c){
  const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;
  this.faces([[a,y,e],[b,y,e],[b,y,f],[a,y,f],[a,t,e],[b,t,e],[b,t,f],[a,t,f]],[shade(c,.79),shade(c,.72),shade(c,.94),shade(c,.84),c]);
 }
}
function strip(m,z0,z1,x0,x1,y,clr,wet=0){
 const a=roadX(z0),b=roadX(z1),j=roadY(z0)+y,k=roadY(z1)+y;
 m.quad([a+x0,j,z0,x0],[a+x1,j,z0,x1],[b+x1,k,z1,x1],[b+x0,k,z1,x0],clr,wet);
}
function car(m,x,y,z,yaw,color,player,turbo,flash,time){
 const cs=Math.cos(yaw),sn=Math.sin(yaw);
 const at=(px,py,pz)=>[x+px*cs+pz*sn,y+py,z+pz*cs-px*sn];
 function shape(coords,pal){m.faces(coords.map(p=>at(...p)),pal);}
 function localBox(bx,by,bz,w,h,d,c){
  const a=bx-w/2,b=bx+w/2,e=bz-d/2,f=bz+d/2,t=by+h;
  shape([[a,by,e],[b,by,e],[b,by,f],[a,by,f],[a,t,e],[b,t,e],[b,t,f],[a,t,f]],Array(5).fill(c));
 }
 function wheel(side,wz){
  const steps=12;
  const bx=side*1.34, outside=side*1.535,cy=.37,r=.371;
  for(let j=0;j<steps;j++){
   const a=j*Math.PI*2/steps,b=(j+1)*Math.PI*2/steps;
   const rim=(xx,th,rr)=>at(xx,cy+Math.sin(th)*rr,wz+Math.cos(th)*rr);
   m.quad(rim(bx,a,r),rim(bx,b,r),rim(outside,b,r),rim(outside,a,r),[.047,.036,.069]);
   m.tri(at(outside,cy,wz),rim(outside,a,r),rim(outside,b,r),j<6?[.087,.071,.118]:[.056,.045,.095]);
   m.tri(at(outside+side*.012,cy,wz),rim(outside+side*.012,a,.207),rim(outside+side*.012,b,.207),j%3===0?[.49,.45,.61]:[.25,.216,.327]);
  }
  localBox(outside+side*.024,cy-.055,wz,.015,.11,.12,[.38,.37,.51]);
 }
 const body=flash>.35?blend(color,[1,.8,.52],flash*.7):color;
 shape([[-1.38,.27,-2.03],[1.38,.27,-2.03],[1.23,.30,2.03],[-1.23,.30,2.03],[-1.40,.98,-1.91],[1.40,.98,-1.91],[1.19,.74,2.08],[-1.19,.74,2.08]],
 [shade(body,.69),shade(body,.77),shade(body,.72),shade(body,.88),body]);
 const side=[.115,.082,.190],glass=[.31,.345,.52];
 shape([[-.99,.87,-1.16],[.99,.87,-1.16],[.99,.80,1.08],[-.99,.80,1.08],[-.77,1.55,-.46],[.77,1.55,-.46],[.71,1.54,.42],[-.71,1.54,.42]],
 [glass,side,shade(glass,1.15),shade(side,1.40),shade(body,1.14)]);
 for(const sideX of [-1,1]){
  for(const wz of [-1.30,1.27]){
   if(player)wheel(sideX,wz);else localBox(sideX*1.34,.05,wz,.43,.66,.74,[.044,.032,.072]);
  }
  localBox(sideX*.84,.54,-2.04,.79,.19,.055,taillight);
  localBox(sideX*.84,.55,-2.077,.60,.055,.02,[1,.61,.63]);
  localBox(sideX*.56,.26,-2.03,.23,.10,.15,[.46,.39,.52]);
  if(player){
   localBox(sideX*.79,.96,-1.65,.13,.19,.14,shade(body,.70));
   if(turbo){
    const l=.7+.65*hash(Math.floor(time*37)+sideX);
    m.tri(at(sideX*.56-.13,.23,-2.12),at(sideX*.56+.13,.23,-2.12),at(sideX*.56,.30,-2.12-l),cyan);
    m.tri(at(sideX*.56-.084,.22,-2.14),at(sideX*.56+.084,.22,-2.14),at(sideX*.56,.25,-2.09-l*.66),[.95,.92,1]);
   }
  }
 }
 localBox(0,.51,-2.052,.69,.24,.03,[.116,.089,.19]);
 localBox(0,.39,-2.05,.41,.11,.04,player?ivory:[.63,.57,.66]);
 if(player){
  localBox(0,1.125,-1.71,2.41,.095,.41,shade(body,.68));
  localBox(0,1.214,-1.72,2.23,.022,.32,shade(body,1.05));
  localBox(0,.262,-2.081,2.30,.09,.025,[.16,.105,.22]);
  localBox(0,.66,-2.078,2.61,.067,.028,[.99,.265,.445]);
  for(let j=0;j<4;j++){
   const k=j/4,z0=-1.06+k*.53,y0=.97+k*.49,w=.90-k*.15;
   m.quad(at(-w,y0,z0),at(w,y0,z0),at(w,y0+.025,z0+.07),at(-w,y0+.025,z0+.07),[.17,.104,.232]);
  }
  for(const sideX of [-1,1]){
   localBox(sideX*1.36,.33,.10,.14,.095,2.24,shade(body,.63));
   localBox(sideX*.99,.32,-2.077,.33,.06,.027,[.78,.39,.48]);
  }
 }
}
// In-world signage is small mesh text, so it stays readable in the postprocessed scene.
const pixel={
 A:[14,17,17,31,17,17,17],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],
 G:[14,17,16,23,17,17,14],I:[31,4,4,4,4,4,31],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],
 T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],
 X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],
 '1':[4,12,4,4,4,4,14],'2':[14,17,1,6,8,16,31],'3':[30,1,1,14,1,1,30],'8':[14,17,17,14,17,17,14]
};
function sign(m,text,x,y,z,sz,c){
 const wide=text.length*6*sz;
 const left=x-wide*.5;
 m.box(x,y-sz*1.2,z+.51,wide+sz*1.8,sz*9.4,.36,[.132,.071,.22]);
 m.quad([left-sz*.52,y-sz*.55,z],[left+wide-sz*.5,y-sz*.55,z],[left+wide-sz*.5,y-sz*.30,z],[left-sz*.52,y-sz*.30,z],shade(c,.58));
 for(let i=0;i<text.length;i++){
  const mask=pixel[text[i]];if(!mask)continue;
  for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(mask[row]&(16>>col)){
   const px=left+(i*6+col)*sz,py=y+(6-row)*sz;
   m.quad([px,py,z],[px+sz*.87,py,z],[px+sz*.87,py+sz*.87,z],[px,py+sz*.87,z],c);
  }
 }
}
function city(m,base,segment){
 for(let i=base;i<base+113;i++){
  const z=i*segment,a=z+segment,idx=(i%2+2)%2;
  strip(m,z,a,-148,-ROAD_HALF,.001,verge[idx]);strip(m,z,a,ROAD_HALF,148,.001,verge[idx]);
  strip(m,z,a,-ROAD_HALF,ROAD_HALF,.032,asphalt[idx],1);
  for(const sign of [-1,1]){
   const w0=sign*8.93,w1=sign*9.09;
   strip(m,z,a,Math.min(w0,w1),Math.max(w0,w1),.052,sign===1?[.69,.31,.64]:[.28,.62,.78]);
   if(i%2===0){
    strip(m,z,a,sign*3-.066,sign*3+.066,.052,[.62,.47,.64]);
    strip(m,z,a,sign*26-.042,sign*26+.042,.014,[.43,.18,.41]);
    strip(m,z,a,sign*53-.044,sign*53+.044,.014,[.39,.16,.39]);
   }
   if(i%4===0){
    const x=roadX(z)+sign*12,y=roadY(z);
    m.box(x,y,z,.18,2.9,.20,[.32,.24,.43]);
    m.box(x,y+2.74,z,.43,.25,.29,sign>0?rose:cyan);
    m.box(x,y+.08,z,.28,.12,.32,sign>0?ivory:cyan);
    m.box(x-sign*.40,y+2.86,z,.83,.11,.18,[.32,.23,.43]);
    m.box(x-sign*.78,y+2.77,z,.58,.112,.25,sign>0?rose:cyan);
   }
  }
  if(i%4===1){
   for(const side of [-1,1]){
    const h=hash(i*3.7+side),z0=z+hash(i+side)*12,w=5+hash(i+4*side)*9;
    const x=roadX(z0)+side*(21+22*hash(i*1.3+side)),y=roadY(z0)-.035;
    const tall=3+h*h*30+(i>105?3:0), body=blend([.175,.098,.244],[.33,.155,.34],h);
    if(i<111||i>178||h>.55){
     m.box(x,y,z0,w,tall,6+h*11,body);
     if(h>.58){
      m.box(x,y+tall,z0,w*.73,.19,5,[.44,.25,.49]);
      m.box(x+w*.24,y+tall,z0,.15,2.8,.15,[.54,.43,.63]);
      m.box(x+w*.24,y+tall+2.74,z0,.29,.13,.24,rose);
      m.box(x-w*.36,y+.82,z0+(6+h*11)*-.5,.13,tall*.91,.19,side>0?[.65,.28,.55]:[.24,.63,.77]);
     }
     const rear=z0-(6+h*11)*.5-.02;
     if(i%12===1&&tall>6){
      const words=['VANTA','METRO','NEON','EXIT','88','GATE','SIGNAL','NOIR','PULSE'];
      sign(m,words[Math.abs(Math.floor(i/4)+(side>0?4:0))%words.length],x,y+Math.min(tall-2.3,5+tall*.23),rear-.12,Math.min(.31,w/42),side>0?rose:cyan);
     }
     const windows=Math.floor(tall/2.55);
     for(let row=0;row<windows;row++)for(let col=0;col<3;col++)if(hash(i*17+row*5+col+side)>.43){
      const wx=x+(col-1)*w*.29, wy=y+1.03+row*2.15;
      m.quad([wx-.44,wy,rear],[wx+.44,wy,rear],[wx+.44,wy+.44,rear],[wx-.44,wy+.44,rear],hash(row*5+col+i)>.62?[.79,.48,.61]:[.47,.32,.59]);
     }
    }else{
     // Low silhouettes on the harbor leg let the horizon breathe.
     m.box(x,y,z0,w,1.6,11,[.22,.12,.31]);
     for(let a=0;a<5;a++)m.box(x+side*a*.73,y+.4+a*.32,z0+a*.35,.15,.31,.15,[.70,.33,.64]);
    }
   }
  }
  if(i%9===0)for(const side of [-1,1]){
   const x=roadX(z)+side*(67+hash(i)*66),y=roadY(z)-1;
   m.box(x,y,z,12+hash(i+4)*13,10+hash(i*3)*29,15,[.26,.117,.3]);
  }
 }
}
const transitSpans=[{z:406,y:10.5,name:'VANTA 88'},{z:1456,y:12.3,name:'METRO 2'},{z:2548,y:11.2,name:'LAST EXIT'}];
function skybridge(m,span){
 const {z,y:h,name}=span, x=roadX(z),y=roadY(z),height=y+h;
 const side=z<1000?cyan:z<2000?rose:blend(cyan,rose,.54);
 const hull=[.245,.139,.322],lights=shade(side,.78);
 m.box(x,height-.31,z,38,.36,4.9,hull);
 m.box(x,height+1.77,z,38,.24,4.9,hull);
 m.box(x,height+.08,z,37.8,1.53,3.56,[.316,.227,.414]);
 for(let j=-18;j<=18;j+=2){
  m.box(x+j,height,z-2.23,.12,1.78,.44,hull);
  if(j%4===0)m.box(x+j+.54,height+.37,z-1.80,.88,.74,.05,shade(side,.55));
 }
 for(const dir of [-1,1]){
  m.box(x+dir*15,y,z,.59,h+.25,1.55,hull);
  m.box(x+dir*15,y+.27,z-.786,.10,h-.22,.038,lights);
 }
 m.box(x,height+.13,z-2.46,38,.085,.12,lights);
 m.box(x,height+1.65,z-2.46,38,.08,.12,shade(side,.54));
 sign(m,name,x,height+.34,z-2.79,.19,side);
}
function gateMesh(m,z,index){
 const x=roadX(z), y=roadY(z), c=[cyan,rose,ivory][index], background=[.19,.104,.25];
 for(const side of [-1,1]){
  m.box(x+side*9.6,y,z,.72,5.4,.8,background);m.box(x+side*9.6,y+.09,z-.43,.22,5.1,.035,c);
  m.box(x+side*10.5,y+.18,z+1.8,.86,.18,3.7,c);
 }
 m.box(x,y+5.08,z,20,.58,.72,background);
 m.box(x,y+5.18,z-.38,20,.13,.052,c);
 sign(m,['NEON 1','METRO 2','EXIT 3'][index],x,y+5.79,z-.42,.27,c);
 for(let i=0;i<12;i++)m.box(x+(i-5.5)*1.53,y+.053,z, .78,.022,.40,i%2?[.87,.34,.60]:c);
}
function target(gl,w,h,depth){
 const fb=gl.createFramebuffer(),texture=gl.createTexture();
 let buffer=null;
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
 if(depth){
  buffer=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,buffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,buffer);
 }
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 if(!ok){gl.deleteFramebuffer(fb);gl.deleteTexture(texture);if(buffer)gl.deleteRenderbuffer(buffer);return null;}
 return {fb,texture,buffer,w,h};
}
export function makeView(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL is unavailable.');
 const sky=program(gl,skyVS,skyFS),mesh=program(gl,meshVS,meshFS),blur=program(gl,skyVS,blurFS),mix=program(gl,skyVS,compositeFS);
 const bg=gl.createBuffer(),data=gl.createBuffer(),staticData=gl.createBuffer(),m=new Geometry(),world=new Geometry();
 gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=(obj,n)=>gl.getUniformLocation(obj,n);
 const attr=(obj,n)=>gl.getAttribLocation(obj,n);
 const skyP=attr(sky,'p'),meshP=attr(mesh,'p'),meshC=attr(mesh,'c'),meshS=attr(mesh,'surface'),blurP=attr(blur,'p'),mixP=attr(mix,'p');
 const uniforms=(obj,names)=>Object.fromEntries(names.map(n=>[n,loc(obj,n)]));
 const su=uniforms(sky,['ratio','clock','drift','boost','progress']);
 const mu=uniforms(mesh,['ratio','camera','rot','focus','player','sunPhase']);
 const bu=uniforms(blur,['image','stepUV','extract']),cu=uniforms(mix,['image','halo','boost','pixelSize']);
 let camX=0,lean=0,fov=1.46,lastBase=Infinity;
 let scene=null,ping=null,pong=null,rejected=null;
 function screen(p){gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(p);}
 function bindTex(unit,tex){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);}
 function discard(target){if(!target)return;gl.deleteFramebuffer(target.fb);gl.deleteTexture(target.texture);if(target.buffer)gl.deleteRenderbuffer(target.buffer);}
 function resetTargets(w,h){
  for(const item of [scene,ping,pong])discard(item);
  const a=Math.max(1,Math.ceil(w/4)),b=Math.max(1,Math.ceil(h/4));
  scene=target(gl,w,h,true);ping=target(gl,a,b,false);pong=target(gl,a,b,false);
  if(!scene||!ping||!pong){
   for(const item of [scene,ping,pong])discard(item);
   scene=ping=pong=null;rejected=w+'x'+h;
  }
 }
 function meshDraw(buffer,n){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [attribute,size,offset] of [[meshP,3,0],[meshC,3,12],[meshS,2,24]]){
   gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,size,gl.FLOAT,false,32,offset);
  }
  gl.drawArrays(gl.TRIANGLES,0,n/8);
  gl.disableVertexAttribArray(meshP);gl.disableVertexAttribArray(meshC);gl.disableVertexAttribArray(meshS);
 }
 function bloom(boost,w,h){
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(blur);gl.uniform1i(bu.image,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,ping.fb);gl.viewport(0,0,ping.w,ping.h);
  bindTex(0,scene.texture);gl.uniform1f(bu.extract,1);gl.uniform2f(bu.stepUV,1/ping.w,0);screen(blurP);
  gl.bindFramebuffer(gl.FRAMEBUFFER,pong.fb);
  bindTex(0,ping.texture);gl.uniform1f(bu.extract,0);gl.uniform2f(bu.stepUV,0,1/ping.h);screen(blurP);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
  gl.useProgram(mix);bindTex(0,scene.texture);bindTex(1,pong.texture);
  gl.uniform1i(cu.image,0);gl.uniform1i(cu.halo,1);gl.uniform1f(cu.boost,boost);gl.uniform2f(cu.pixelSize,1/w,1/h);screen(mixP);
  gl.activeTexture(gl.TEXTURE0);
 }
 function draw(s,time,reduced=false,quality='film'){
  const film=quality!=='lite',dpi=Math.min(film?1.68:1,window.devicePixelRatio||1);
  const width=Math.round(canvas.clientWidth*dpi),height=Math.round(canvas.clientHeight*dpi);
  if(!width||!height||gl.isContextLost())return;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  if(film&&(scene?.w!==width||scene?.h!==height)&&rejected!==width+'x'+height)resetTargets(width,height);
  const post=film&&scene&&ping&&pong;
  const ratio=width/height, z=s.z, camZ=z-12.65, phase=clamp(z/GATES.at(-1),0,1);
  const yaw=roadYaw(z+9);
  camX+=(roadX(camZ)+s.x*.63-camX)*.15;
  lean+=(s.vx*.009-lean)*.12;
  fov+=((s.usingTurbo&&!reduced?1.29:1.46)-fov)*.12;
  const jolt=reduced?0:s.hitFlash*.19*Math.sin(time*72), boost=s.usingTurbo&&!reduced?1:0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,post?scene.fb:null);
  gl.viewport(0,0,width,height);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(sky);
  gl.uniform1f(su.ratio,ratio);gl.uniform1f(su.clock,time);gl.uniform1f(su.drift,yaw);gl.uniform1f(su.boost,boost);gl.uniform1f(su.progress,phase);
  screen(skyP);
  const base=Math.floor((z-36)/35)*5;
  if(base!==lastBase){
   lastBase=base;world.reset();city(world,base,7);
   for(const span of transitSpans)if(span.z>=base*7-20&&span.z<base*7+770)skybridge(world,span);
   gl.bindBuffer(gl.ARRAY_BUFFER,staticData);gl.bufferData(gl.ARRAY_BUFFER,world.data.subarray(0,world.n),gl.STATIC_DRAW);
  }
  m.reset();
  for(const [i,g] of GATES.entries())if(g>z-38&&g<z+685)gateMesh(m,g,i);
  for(const c of s.cars)if(c.z>z-22&&c.z<z+315)car(m,roadX(c.z)+c.x,roadY(c.z)+.05,c.z,roadYaw(c.z),paint[c.paint],false,false,c.hit?s.hitFlash*.65:0,time);
  const x=roadX(z)+s.x,y=roadY(z)+.07,c=[.89,.265,.41];
  m.quad([x-1.38,y-.023,z-2.16],[x+1.39,y-.023,z-2.16],[x+1.42,y-.02,z+1.72],[x-1.32,y-.02,z+1.72],[.074,.059,.128]);
  car(m,x,y,z,roadYaw(z)+lean,c,true,s.usingTurbo,s.hitFlash,time);
  if(s.usingTurbo&&!reduced){
   for(let i=0;i<19;i++){
    const r=hash(i+98),along=(hash(i*7.3)+time*(.75+r)*.7)%1;
    const zz=z+along*123-9,xx=roadX(zz)+(i%2?1:-1)*(9+hash(i*2.3)*35);
    const yy=roadY(zz)+.44+hash(i+11)*7;
    m.tri([xx,yy,zz],[xx+.037,yy+.026,zz],[xx,yy,zz+3+r*8],blend(rose,cyan,r));
   }
  }
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(mesh);
  gl.uniform3f(mu.camera,camX+jolt,roadY(camZ)+5.63+jolt*.42,camZ);
  gl.uniform2f(mu.rot,Math.cos(yaw),Math.sin(yaw));gl.uniform1f(mu.ratio,ratio);gl.uniform1f(mu.focus,fov);
  gl.uniform3f(mu.player,s.x,z,s.usingTurbo?1:0);gl.uniform1f(mu.sunPhase,phase);
  meshDraw(staticData,world.n);
  gl.bindBuffer(gl.ARRAY_BUFFER,data);gl.bufferData(gl.ARRAY_BUFFER,m.data.subarray(0,m.n),gl.DYNAMIC_DRAW);
  meshDraw(data,m.n);
  if(post)bloom(boost,width,height);
  canvas.dataset.renderMode=post?'cinematic':'lite';
 }
 return {draw};
}
