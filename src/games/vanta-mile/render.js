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
uniform vec3 camera;
uniform vec2 rot;
uniform float ratio, focus;
varying vec3 rgb;
varying float depth;
void main(){
 vec3 d=p-camera;
 float x=d.x*rot.x-d.z*rot.y;
 float z=d.z*rot.x+d.x*rot.y;
 depth=z;rgb=c;
 gl_Position=vec4(x*focus/ratio,d.y*focus+z*.135,z*1.00034-.33,z);
}`;
const meshFS=`
precision mediump float;
varying vec3 rgb;
varying float depth;
void main(){
 float fog=smoothstep(68.,650.,depth);
 vec3 c=mix(rgb,vec3(.385,.171,.348),fog*.93);
 float line=(fract(gl_FragCoord.y*.5)>.5?.002:0.);
 gl_FragColor=vec4(c-line,1.);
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
 constructor(){this.data=new Float32Array(230000);this.n=0;}
 reset(){this.n=0;}
 vertex(p,c){
  const d=this.data;let i=this.n;
  if(i+6>d.length)return;
  d[i++]=p[0];d[i++]=p[1];d[i++]=p[2];d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];this.n=i;
 }
 tri(a,b,c,color){this.vertex(a,color);this.vertex(b,color);this.vertex(c,color);}
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color);}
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
function strip(m,z0,z1,x0,x1,y,clr){
 const a=roadX(z0),b=roadX(z1),j=roadY(z0)+y,k=roadY(z1)+y;
 m.quad([a+x0,j,z0],[a+x1,j,z0],[b+x1,k,z1],[b+x0,k,z1],clr);
}
function car(m,x,y,z,yaw,color,player,turbo,flash,time){
 const cs=Math.cos(yaw),sn=Math.sin(yaw);
 const at=(px,py,pz)=>[x+px*cs+pz*sn,y+py,z+pz*cs-px*sn];
 function shape(coords,pal){m.faces(coords.map(p=>at(...p)),pal);}
 function localBox(bx,by,bz,w,h,d,c){
  const a=bx-w/2,b=bx+w/2,e=bz-d/2,f=bz+d/2,t=by+h;
  shape([[a,by,e],[b,by,e],[b,by,f],[a,by,f],[a,t,e],[b,t,e],[b,t,f],[a,t,f]],Array(5).fill(c));
 }
 const body=flash>.35?blend(color,[1,.8,.52],flash*.7):color;
 shape([[-1.38,.27,-2.03],[1.38,.27,-2.03],[1.23,.30,2.03],[-1.23,.30,2.03],[-1.40,.98,-1.91],[1.40,.98,-1.91],[1.19,.74,2.08],[-1.19,.74,2.08]],
 [shade(body,.69),shade(body,.77),shade(body,.72),shade(body,.88),body]);
 const side=[.115,.082,.190],glass=[.31,.345,.52];
 shape([[-.99,.87,-1.16],[.99,.87,-1.16],[.99,.80,1.08],[-.99,.80,1.08],[-.77,1.55,-.46],[.77,1.55,-.46],[.71,1.54,.42],[-.71,1.54,.42]],
 [glass,side,shade(glass,1.15),shade(side,1.40),shade(body,1.14)]);
 for(const sideX of [-1,1]){
  for(const wz of [-1.30,1.27]){
   localBox(sideX*1.33,.04,wz,.43,.69,.77,[.044,.032,.072]);
   localBox(sideX*1.56,.19,wz,.018,.31,.37,[.34,.37,.49]);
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
 if(player){localBox(0,1.125,-1.71,2.41,.11,.41,shade(body,.67));localBox(0,.262,-2.081,2.30,.09,.025,[.18,.10,.21]);}
}
function city(m,base,segment){
 for(let i=base;i<base+110;i++){
  const z=i*segment,a=z+segment,idx=(i%2+2)%2;
  strip(m,z,a,-148,-ROAD_HALF,.001,verge[idx]);strip(m,z,a,ROAD_HALF,148,.001,verge[idx]);
  strip(m,z,a,-ROAD_HALF,ROAD_HALF,.032,asphalt[idx]);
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
   }
  }
  if(i%4===1){
   for(const side of [-1,1]){
    const h=hash(i*3.7+side),z0=z+hash(i+side)*12,w=5+hash(i+4*side)*9;
    const x=roadX(z0)+side*(21+22*hash(i*1.3+side)),y=roadY(z0)-.035;
    const tall=3+h*h*30+(i>105?3:0), body=blend([.175,.098,.244],[.33,.155,.34],h);
    if(i<111||i>178||h>.55){
     m.box(x,y,z0,w,tall,6+h*11,body);
     if(h>.58)m.box(x,y+tall,z0,.18,2.5,.18,[.55,.33,.56]);
     const rear=z0-(6+h*11)*.5-.02, windows=Math.floor(tall/2.55);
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
function gateMesh(m,z,index){
 const x=roadX(z), y=roadY(z), c=[cyan,rose,ivory][index], background=[.19,.104,.25];
 for(const side of [-1,1]){
  m.box(x+side*9.6,y,z,.72,5.4,.8,background);m.box(x+side*9.6,y+.09,z-.43,.22,5.1,.035,c);
  m.box(x+side*10.5,y+.18,z+1.8,.86,.18,3.7,c);
 }
 m.box(x,y+5.08,z,20,.58,.72,background);
 m.box(x,y+5.18,z-.38,20,.13,.052,c);
 for(let i=0;i<12;i++)m.box(x+(i-5.5)*1.53,y+.053,z, .78,.022,.40,i%2?[.87,.34,.60]:c);
}
export function makeView(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL is unavailable.');
 const sky=program(gl,skyVS,skyFS),mesh=program(gl,meshVS,meshFS);
 const bg=gl.createBuffer(),data=gl.createBuffer(),m=new Geometry();
 gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=(obj,n)=>gl.getUniformLocation(obj,n);
 const skyP=gl.getAttribLocation(sky,'p'),meshP=gl.getAttribLocation(mesh,'p'),meshC=gl.getAttribLocation(mesh,'c');
 const su={ratio:loc(sky,'ratio'),clock:loc(sky,'clock'),drift:loc(sky,'drift'),boost:loc(sky,'boost'),progress:loc(sky,'progress')};
 const mu={ratio:loc(mesh,'ratio'),camera:loc(mesh,'camera'),rot:loc(mesh,'rot'),focus:loc(mesh,'focus')};
 let camX=0,lean=0,fov=1.46;
 function draw(s,time,reduced=false){
  const dpi=Math.min(1.55,window.devicePixelRatio||1),width=Math.round(canvas.clientWidth*dpi),height=Math.round(canvas.clientHeight*dpi);
  if(!width||!height||gl.isContextLost())return;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const ratio=width/height, z=s.z, camZ=z-12.9;
  const yaw=roadYaw(z+9);
  camX+=(roadX(camZ)+s.x*.63-camX)*.15;
  lean+=(s.vx*.009-lean)*.12;
  fov+=((s.usingTurbo&&!reduced?1.29:1.46)-fov)*.12;
  const jolt=reduced?0:s.hitFlash*.19*Math.sin(time*72);
  gl.viewport(0,0,width,height);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(sky);gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.enableVertexAttribArray(skyP);gl.vertexAttribPointer(skyP,2,gl.FLOAT,false,0,0);
  gl.uniform1f(su.ratio,ratio);gl.uniform1f(su.clock,time);gl.uniform1f(su.drift,yaw);gl.uniform1f(su.boost,s.usingTurbo&&!reduced?1:0);gl.uniform1f(su.progress,clamp(z/GATES.at(-1),0,1));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  m.reset();city(m,Math.floor((z-36)/7),7);
  for(const [i,g] of GATES.entries())if(g>z-38&&g<z+685)gateMesh(m,g,i);
  for(const c of s.cars)if(c.z>z-22&&c.z<z+315)car(m,roadX(c.z)+c.x,roadY(c.z)+.05,c.z,roadYaw(c.z),paint[c.paint],false,false,c.hit?s.hitFlash*.65:0,time);
  const x=roadX(z)+s.x,y=roadY(z)+.07,c=[.88,.265,.40];
  m.quad([x-1.72,y-.023,z-2.38],[x+1.72,y-.023,z-2.38],[x+1.53,y-.02,z+1.8],[x-1.53,y-.02,z+1.8],[.065,.047,.126]);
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
  gl.uniform3f(mu.camera,camX+jolt,roadY(camZ)+5.68+jolt*.42,camZ);
  gl.uniform2f(mu.rot,Math.cos(yaw),Math.sin(yaw));gl.uniform1f(mu.ratio,ratio);gl.uniform1f(mu.focus,fov);
  gl.bindBuffer(gl.ARRAY_BUFFER,data);gl.bufferData(gl.ARRAY_BUFFER,m.data.subarray(0,m.n),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(meshP);gl.enableVertexAttribArray(meshC);gl.vertexAttribPointer(meshP,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(meshC,3,gl.FLOAT,false,24,12);
  gl.drawArrays(gl.TRIANGLES,0,m.n/6);gl.disableVertexAttribArray(meshC);
 }
 return {draw};
}
