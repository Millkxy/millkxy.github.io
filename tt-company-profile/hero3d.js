/* Home page 3D end mill. On open or refresh: full-screen intro (the mill cuts a slot), then it glides
   to the right side of the hero. Coming back from another page: only the slowly turning mill.
   The rule for when it plays is in the <head> of index.html.
   No library, no model files: everything is generated here. Without WebGL the normal photo stays. */
(function(){
var root=document.documentElement, box=document.querySelector('.hero-img'), ov=document.getElementById('intro'), sk=document.getElementById('skip');
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fallback(){ root.classList.remove('gl','intro'); if(ov) ov.remove(); if(sk) sk.remove(); if(cv) cv.remove(); dead=true; }
var dead=false, cv=document.createElement('canvas'), gl=null;
try{ gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true}); }catch(e){}
if(!gl||!box){ fallback(); return; }
cv.className='mill'; cv.setAttribute('role','img'); cv.setAttribute('aria-label','ดอกเอ็นมิล 3 มิติ กับชิ้นงานโลหะที่กัดร่องแล้ว');
cv.addEventListener('webglcontextlost',function(e){ e.preventDefault(); fallback(); });

/* ---------- sizes (scene units) ---------- */
var R=.62, FL=2.0, LEN=3.9, BX=3.2, BZ=1.45, BH=1.15, DEP=.55;

/* ---------- geometry: patches of f(u,v) with numeric normals ---------- */
function mesh(){ return {v:[],i:[]}; }
function patch(m,f,nu,nv){
  var b=m.v.length/6,e=1e-3,a,c,p,q,r,s,x,y,z,l;
  for(a=0;a<=nv;a++) for(c=0;c<=nu;c++){
    var u=c/nu,v=a/nv; p=f(u,v); q=f(Math.min(1,u+e),v); r=f(Math.max(0,u-e),v); s=f(u,Math.min(1,v+e)); var t=f(u,Math.max(0,v-e));
    var A=[q[0]-r[0],q[1]-r[1],q[2]-r[2]],B=[s[0]-t[0],s[1]-t[1],s[2]-t[2]];
    x=A[1]*B[2]-A[2]*B[1]; y=A[2]*B[0]-A[0]*B[2]; z=A[0]*B[1]-A[1]*B[0]; l=Math.hypot(x,y,z)||1;
    m.v.push(p[0],p[1],p[2],x/l,y/l,z/l);
  }
  for(a=0;a<nv;a++) for(c=0;c<nu;c++){ var k=b+a*(nu+1)+c; m.i.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1); }
}
function quad(m,o,a,b){ patch(m,function(u,v){ return [o[0]+a[0]*u+b[0]*v,o[1]+a[1]*u+b[1]*v,o[2]+a[2]*u+b[2]*v]; },1,1); }
function ss(a,b,x){ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }
function mix(a,b,k){ return a+(b-a)*k; }

/* cross-section of one flute: land, then heel + gullet + rake face up to the next cutting edge */
var G=[[.36,.95],[.47,.75],[.6,.6],[.75,.55],[.88,.63],[.96,.82],[1,1]];
function gul(u){ var x=u*(G.length-1),i=Math.min(G.length-2,Math.floor(x)),k=x-i,g=function(n){ return G[Math.max(0,Math.min(G.length-1,n))]; };
  return [0,1].map(function(d){ var a=g(i-1)[d],b=g(i)[d],c=g(i+1)[d],e=g(i+2)[d]; return .5*(2*b+(c-a)*k+(2*a-5*b+4*c-e)*k*k+(3*b-a-3*c+e)*k*k*k); }); }
var HEL=1.27;
function tool(){
  var m=mesh();
  for(var n=0;n<4;n++)(function(n){
    function pt(a,r,y){ r=mix(r,1,ss(FL-.28,FL+.18,y))*R; var t=(a+n)*Math.PI/2+HEL*y; return [r*Math.cos(t),y,-r*Math.sin(t)]; }
    patch(m,function(u,v){ return pt(u*.36,1-.05*u,v*(FL+.2)); },5,64);
    patch(m,function(u,v){ var g=gul(u); return pt(g[0],g[1],v*(FL+.2)); },20,64);
    patch(m,function(u,v){ return pt(u*.36,(1-.05*u)*v,.05*(1-v)); },5,4);
    patch(m,function(u,v){ var g=gul(u); return pt(g[0],g[1]*v,.05*(1-v)); },20,4);
  })(n);
  function ring(r0,y0,r1,y1){ patch(m,function(u,v){ var t=u*6.28319,r=mix(r0,r1,v); return [r*Math.cos(t),mix(y0,y1,v),-r*Math.sin(t)]; },64,1); }
  ring(R,FL+.2,R,LEN-.07); ring(R,LEN-.07,R-.07,LEN); ring(R-.07,LEN,0,LEN);
  return m;
}
function one(f){ var m=mesh(); f(m); return m; }
var M={
  tool:tool(),
  top:one(function(m){ quad(m,[-BX,0,-BZ],[2*BX,0,0],[0,0,2*BZ]); }),
  floor:one(function(m){ quad(m,[-BX,-DEP,-R],[2*BX,0,0],[0,0,2*R]); }),
  walls:one(function(m){ quad(m,[-BX,-DEP,-R],[2*BX,0,0],[0,DEP,0]); quad(m,[-BX,-DEP,R],[2*BX,0,0],[0,DEP,0]); }),
  outer:one(function(m){ quad(m,[-BX,-BH,BZ],[2*BX,0,0],[0,BH,0]); quad(m,[-BX,-BH,-BZ],[2*BX,0,0],[0,BH,0]); quad(m,[-BX,-BH,-BZ],[0,0,2*BZ],[0,BH,0]); quad(m,[BX,-BH,-BZ],[0,0,2*BZ],[0,BH,0]); }),
  chip:one(function(m){ patch(m,function(u,v){ var t=u*5.2,r=.10+.035*u; return [r*Math.cos(t),(v-.5)*.15+u*.10,r*Math.sin(t)]; },22,1); }),
  shade:one(function(m){ quad(m,[-BX*1.5,-BH-.02,-BZ*2.4],[BX*3,0,0],[0,0,BZ*4.8]); })
};

/* ---------- shaders ---------- */
var VS='attribute vec3 p,n;uniform mat4 V,W;uniform vec4 F;varying vec3 P,N,L;void main(){vec4 w=W*vec4(p,1.);P=w.xyz;L=p;N=mat3(W[0].xyz,W[1].xyz,W[2].xyz)*n;vec4 c=V*w;c.xy=c.xy*F.xy+F.zw*c.w;gl_Position=c;}';
var FS='precision highp float;varying vec3 P,N,L;uniform int K;uniform vec3 E,C,T;uniform float X;const float R='+R.toFixed(3)+',BX='+BX.toFixed(3)+',BZ='+BZ.toFixed(3)+',FL='+FL.toFixed(3)+',BH='+BH.toFixed(3)+';'+
'float bar(float a,float c,float w,float s){return smoothstep(w+s,w-s,abs(a-c));}'+
'vec3 env(vec3 d,float s){vec3 c=mix(vec3(.05,.075,.13),vec3(.34,.44,.60),smoothstep(-.7,.9,d.y));float a=atan(d.x,d.z);float h=smoothstep(-.75,-.2,d.y);'+
'c+=vec3(1.5,1.5,1.45)*bar(a,-.75,.26,s)*h;c+=vec3(.35,.75,1.25)*bar(a,1.15,.16,s)*h;c+=vec3(.6,.7,.85)*bar(a,2.5,.3,s)*h;c+=vec3(.9,.95,1.)*smoothstep(.72-s,.72+s,d.y)*.8;'+
'c*=1.-.55*bar(a,.1,.28,s+.08);return c;}'+
'bool cut(vec2 q){return abs(q.y)<R&&(q.x<X||distance(q,vec2(X,0.))<R);}'+
'void main(){vec3 n=normalize(N),v=normalize(E-P);float s=.12,ao=1.;vec3 c=vec3(.80,.84,.90);'+
'if(K==6){vec2 q=L.xz/vec2(BX*1.5,BZ*2.4);float a=.55*pow(max(0.,1.-dot(q,q)),1.6);gl_FragColor=vec4(0.,.01,.04,1.)*a;return;}'+
'if(K==0){float r=length(L.xz)/R;if(L.y<FL+.24){c=vec3(.98,.62,.36);ao=mix(.32,1.,smoothstep(.56,.98,r));s=.16;}else{s=.07;c*=.96+.04*sin(L.y*240.);}}'+
'if(K==1){if(cut(L.xz))discard;s=.22;float q=L.x*.8+L.z*.35;n.x+=.07*sin(q*2.1)+.012*sin(L.z*150.);n.z+=.05*sin(q*1.3+1.);vec2 e=vec2(BX,BZ)-abs(L.xz);n.xz+=sign(L.xz)*.9*smoothstep(.05,.0,e);c=vec3(.80,.86,.95);}'+
'if(K==2){if(!cut(L.xz))discard;float k=L.x-sqrt(max(0.,R*R-L.z*L.z));float w=sin(k*42.);n.x+=.16*w;s=.14;c=vec3(.86,.90,.96);ao=.55+.45*smoothstep(R,R-.3,abs(L.z));}'+
'if(K==3){if(L.x>X)discard;n.x+=.05*sin(L.x*60.);ao=.45+.55*smoothstep(-.55,0.,L.y);}'+
'if(K==4){if(abs(L.x)>BX-.001&&L.y>-.55&&cut(vec2(L.x,L.z)))discard;s=.3;c=vec3(.62,.69,.80);n.x+=.10*sin(L.x*1.7+L.y);ao=.45+.55*smoothstep(-BH,0.,L.y);n.y+=.9*smoothstep(-.045,0.,L.y);}'+
'if(K==5){c=C;s=.2;}'+
'n=normalize(n);if(dot(n,v)<0.)n=-n;'+
'if(K>0&&K<5){float d=distance(P.xz,T.xz);ao*=1.-.55*smoothstep(1.5,.55,d)*smoothstep(1.3,-.3,T.y);}'+
'vec3 r=reflect(-v,n);float f=pow(1.-max(0.,dot(n,v)),5.);vec3 o=env(r,s)*mix(c,vec3(1.),f*.6)*ao;'+
'o+=c*ao*(.10+.28*max(0.,dot(n,normalize(vec3(-.5,.8,.6)))));o=o/(1.+.28*o);gl_FragColor=vec4(pow(o,vec3(.88)),1.);}';
var VP='attribute vec4 p;uniform mat4 V;uniform vec4 F;uniform float Z;varying float A;void main(){vec4 c=V*vec4(p.xyz,1.);c.xy=c.xy*F.xy+F.zw*c.w;gl_Position=c;A=p.w;gl_PointSize=Z*(.35+.65*A);}';
var FP='precision mediump float;varying float A;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),1.6)*A;gl_FragColor=vec4(vec3(1.,.72,.34)*g*1.5,0.);}';
function prog(a,b){ var p=gl.createProgram(); [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]].forEach(function(x){ var s=gl.createShader(x[0]); gl.shaderSource(s,x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p,s); });
  gl.bindAttribLocation(p,0,'p'); gl.bindAttribLocation(p,1,'n'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  var u={}; 'V W F K E C T X Z'.split(' ').forEach(function(k){ u[k]=gl.getUniformLocation(p,k); }); return {p:p,u:u}; }
var S,SP;
try{ S=prog(VS,FS); SP=prog(VP,FP); }catch(e){ if(window.console) console.warn(e); fallback(); return; }
Object.keys(M).forEach(function(k){ var m=M[k]; m.vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,m.vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
  m.ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW); m.n=m.i.length; m.v=m.i=null; });

/* ---------- matrices (column major) ---------- */
function mul(a,b){ var o=new Float32Array(16); for(var c=0;c<4;c++) for(var r=0;r<4;r++){ var s=0; for(var k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; }
function tr(x,y,z){ return [1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]; }
function ry(a){ var c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]; }
function rz(a){ var c=Math.cos(a),s=Math.sin(a); return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]; }
function rx(a){ var c=Math.cos(a),s=Math.sin(a); return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]; }
function cam(yaw,pitch,dist,ty){ var f=1/Math.tan(.26),n=1,q=60,P=[f,0,0,0,0,f,0,0,0,0,(q+n)/(n-q),-1,0,0,2*q*n/(n-q),0];
  var e=[dist*Math.cos(pitch)*Math.sin(yaw),ty+dist*Math.sin(pitch),dist*Math.cos(pitch)*Math.cos(yaw)];
  return {m:mul(P,mul(tr(0,0,-dist),mul(rx(pitch),mul(ry(-yaw),tr(0,-ty,0))))),e:e}; }

/* ---------- timeline (seconds) ---------- */
var CUT0=.85, CUT1=2.55, FLY0=2.75, FLY1=3.75, XS=-BX-.85, XE=BX+.85;
function pose(t){
  var y,x,tilt=0;
  var f=ss(CUT0,CUT1,t)*.45+.55*Math.max(0,Math.min(1,(t-CUT0)/(CUT1-CUT0))); x=mix(XS,XE,f); y=mix(2.6,-DEP,ss(.05,CUT0,t));
  var g=x, up=ss(CUT1,CUT1+.45,t), h=ss(CUT1+.1,FLY1,t);
  y=mix(y,.55,up)+Math.sin(Math.PI*h)*.35; x=mix(x,0,h); tilt=-.16*h;
  return {x:x,y:y,tilt:tilt,cut:g,h:h};
}
function rnd(i,k){ var s=Math.sin(i*127.1+k*311.7)*43758.5453; return s-Math.floor(s); }
var chips=[],sparks=[],i;
for(i=0;i<54;i++) chips.push({t:mix(CUT0+.1,CUT1-.12,i/54),vx:-.6-2.6*rnd(i,1),vy:3.2+3.4*rnd(i,2),vz:(rnd(i,3)-.42)*5.4,w:5+9*rnd(i,4),s:.7+.8*rnd(i,5),a:rnd(i,6)*6,c:rnd(i,7)});
for(i=0;i<130;i++) sparks.push({t:mix(CUT0+.1,CUT1-.12,rnd(i,11)),vx:-1-5*rnd(i,12),vy:1+4.5*rnd(i,13),vz:(rnd(i,14)-.4)*7,l:.25+.35*rnd(i,15)});
var TR=6, sb=new Float32Array(sparks.length*TR*4), sbuf=gl.createBuffer();
var HUES=[[.92,.95,1],[1,.80,.48],[.62,.74,1]];

/* ---------- drawing ---------- */
function bind(m){ gl.bindBuffer(gl.ARRAY_BUFFER,m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0); gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12); }
function put(m,k,W){ bind(m); gl.uniform1i(S.u.K,k); gl.uniformMatrix4fv(S.u.W,false,W); gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0); }
var dpr=1, spin=0, sway=0;
/* fr = where the square picture frame sits inside the canvas, in css px: centre x, centre y, size */
function draw(t,fr){
  var w=cv.clientWidth||1,h=cv.clientHeight||1,W=Math.round(w*dpr),H=Math.round(h*dpr); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var p=pose(t), cutting=t>CUT0+.1&&t<CUT1-.1, k=p.h, by=-3.2*(1-ss(0,.6,t));
  var sh=cutting?.012:0, c=cam(mix(.50,.42,k)+.05*Math.sin(sway*.5)*k,mix(.50,.40,k),mix(13.2,15.2,k),mix(.75,1.55,k)+sh*Math.sin(t*97));
  var F=[fr[2]/w,fr[2]/h,2*fr[0]/w-1,1-2*fr[1]/h];
  gl.useProgram(S.p); gl.uniformMatrix4fv(S.u.V,false,c.m); gl.uniform4fv(S.u.F,F); gl.uniform3fv(S.u.E,c.e); gl.uniform1f(S.u.X,p.cut); gl.uniform3f(S.u.T,p.x,p.y,0);
  var B=new Float32Array(tr(0,by,0)), bob=.06*Math.sin(sway*1.1)*k;
  gl.depthMask(false); put(M.shade,6,B); gl.depthMask(true);
  put(M.top,1,B); put(M.floor,2,B); put(M.walls,3,B); put(M.outer,4,B);
  put(M.tool,0,mul(tr(p.x,p.y+bob,0),mul(rz(p.tilt),ry(-spin))));
  if(t<CUT1+1.4&&t>CUT0){
    chips.forEach(function(q){ var a=t-q.t; if(a<0||a>1.25) return; var o=pose(q.t).x,s=q.s*ss(0,.08,a)*(1-ss(.95,1.25,a));
      gl.uniform3fv(S.u.C,HUES[Math.floor(q.c*3)]); put(M.chip,5,mul(tr(o-.3+q.vx*a,.15+q.vy*a-5.6*a*a,(q.vz>0?.35:-.35)+q.vz*a),mul(rx(q.a+q.w*a),mul(rz(q.w*.7*a),[s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1])))); });
    var n=0; sparks.forEach(function(q){ var a=t-q.t; if(a<0||a>q.l) return; var o=pose(q.t).x; for(var j=0;j<TR;j++){ var b=Math.max(0,a-j*.012); sb[n++]=o-.2+q.vx*b; sb[n++]=q.vy*b-4.9*b*b; sb[n++]=(q.vz>0?.45:-.45)+q.vz*b; sb[n++]=(1-a/q.l)*(1-j/TR); } });
    if(n){ gl.useProgram(SP.p); gl.uniformMatrix4fv(SP.u.V,false,c.m); gl.uniform4fv(SP.u.F,F); gl.uniform1f(SP.u.Z,fr[2]*dpr*.017); gl.bindBuffer(gl.ARRAY_BUFFER,sbuf); gl.bufferData(gl.ARRAY_BUFFER,sb.subarray(0,n),gl.DYNAMIC_DRAW);
      gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0); gl.blendFunc(gl.ONE,gl.ONE); gl.depthMask(false); gl.drawArrays(gl.POINTS,0,n/4); gl.depthMask(true); }
  }
}
gl.enableVertexAttribArray(0);

/* ---------- where it lives ---------- */
var BLEED=.14;                       /* canvas is a little larger than the old photo box */
function dock(){ cv.className='mill'; cv.style.cssText=''; box.appendChild(cv); dpr=Math.min(devicePixelRatio||1,2); }
function home(){ var w=cv.clientWidth,h=cv.clientHeight; return [w/2,h/2,Math.min(w,h)*1.02]; }
var T=99, rate=1, last=0, running=false, seen=true, intro=root.classList.contains('intro')&&ov&&!still;
function finish(){ intro=false; T=99; ov.remove(); sk.remove(); root.classList.remove('intro'); dock(); }
function frame(now){
  if(dead) return; running=false; var dt=Math.max(0,Math.min(.4,(now-last)/1000||0)); last=now; sway+=dt;
  if(intro){
    T+=dt*rate; if(T>=FLY0) rate=1;
    spin+=dt*mix(12,.5,ss(CUT1,FLY1,T));
    if(T>=FLY0&&!root.classList.contains('intro-out')) root.classList.add('intro-out');
    if(T>=FLY1) { finish(); draw(T,home()); }
    else{ var r=box.getBoundingClientRect(),k=ss(FLY0,FLY1,T),vw=cv.clientWidth,vh=innerHeight, q=Math.min(vw*1.12,vh*1.12);
      var y=r.top+scrollY+r.height/2;
      draw(T,[mix(vw/2,r.left+r.width/2,k),mix(vh*.54,y,k),mix(q,Math.min(r.width,r.height)*(1+2*BLEED)*1.02,k)]); }
  } else { spin+=dt*.5; draw(99,home()); }
  go();
}
function go(){ if(!running&&!dead&&!still&&(intro||seen)&&!document.hidden){ running=true; requestAnimationFrame(frame); } }
function skip(){ if(intro&&T<FLY0) rate=7; }

if(intro){
  /* slow device: never hold the visitor longer than this */
  setTimeout(function(){ if(intro&&!dead){ root.classList.add('intro-out'); finish(); draw(99,home()); go(); } },6500);
  T=0; cv.className='mill full'; document.body.appendChild(cv); dpr=Math.min(devicePixelRatio||1,innerWidth>1600?1.25:1.75);
  ov.addEventListener('click',skip); sk.addEventListener('click',skip); ['wheel','touchmove','keydown'].forEach(function(e){ addEventListener(e,skip,{passive:true}); });
} else { if(ov) ov.remove(); if(sk) sk.remove(); root.classList.remove('intro'); dock(); spin=.6; draw(99,home()); }
if('IntersectionObserver' in window) new IntersectionObserver(function(e){ seen=e[e.length-1].isIntersecting; last=performance.now(); go(); }).observe(box);
document.addEventListener('visibilitychange',function(){ last=performance.now(); go(); });
addEventListener('resize',function(){ if(!intro&&!dead) draw(99,home()); });
window.TTHero={ok:true};
last=performance.now(); go();
})();
