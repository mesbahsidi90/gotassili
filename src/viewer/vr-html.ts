/** Messages the glasses viewer page sends back to the app. */
export type VrMessage =
  | { type: 'ready' }
  /** the visitor tapped Start (needed once, for the motion-sensor permission) */
  | { type: 'started' }
  /** the visitor opened a point (looked at it for a moment, or tapped it) */
  | { type: 'hotspot'; index: number }
  /** the visitor looked at an arrow for a moment (or tapped it): move to that scene */
  | { type: 'go'; to: string }
  /** no motion sensor answered: the view follows finger drags instead */
  | { type: 'nosensor' }
  | { type: 'error'; message: string };

export type VrSpot = { yaw: number; pitch: number; title: string; text: string };

export type VrOptions = {
  image: string;
  spots: VrSpot[];
  /** arrows on the ground to the other scenes */
  links: { yaw: number; pitch: number; to: string }[];
  /** two images side by side for a phone headset; false = one image that follows the phone */
  stereo: boolean;
  rtl: boolean;
  /** point the guide is showing when the page opens (-1: none) */
  guide: number;
  /** skip the Start tap: the visitor already started once (e.g. the guide moved to another site) */
  autostart: boolean;
  text: { start: string; hint: string; guide: string };
  bridge: 'native' | 'web';
};

/**
 * Builds a self-contained HTML page that shows a 360 photo for a phone VR headset
 * (Cardboard-style viewers): a small WebGL renderer draws the view once per eye and turns with
 * the head (device orientation). Looking at a point for 1.5 s opens it, and looking at an arrow walks to that scene; the guide's point, when
 * there is one, gets an arrow that leads the eye to it. Nothing is loaded from the network.
 */
export function buildVrHtml(o: VrOptions) {
  const post =
    o.bridge === 'native'
      ? 'function post(m){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(m));}'
      : 'function post(m){window.parent&&window.parent.postMessage(JSON.stringify(Object.assign({source:"rouh-vr"},m)),"*");}';
  const cfg = { spots: o.spots, links: o.links, stereo: o.stereo, guide: o.guide, auto: o.autostart, text: o.text, dir: o.rtl ? 'rtl' : 'ltr' };

  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>
html,body{margin:0;width:100%;height:100%;background:#000;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;font-family:system-ui,sans-serif}
canvas{position:fixed;inset:0;width:100%;height:100%;display:block}
.eye{position:fixed;top:0;bottom:0;overflow:hidden;pointer-events:none}
.eye.s0{left:0;width:50%}.eye.s1{left:50%;width:50%}.eye.m{left:0;width:100%}
.eye.s1:before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:#000}
.spot{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;box-sizing:border-box;border-radius:50%;
border:2px solid #FFF4DF;background:rgba(20,17,15,.55);color:#FFF4DF;font:700 14px/30px system-ui,sans-serif;text-align:center;display:none;pointer-events:auto}
.spot.g{border-color:#E08A57;background:#B5562C;animation:rtp 1.4s ease-out infinite}
.spot.on{background:#B5562C}
@keyframes rtp{0%{box-shadow:0 0 0 0 rgba(224,138,87,.8)}100%{box-shadow:0 0 0 16px rgba(224,138,87,0)}}
.walk{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px 0 0 -38px;display:none;pointer-events:auto}
.walk svg{width:100%;height:100%;transform:perspective(200px) rotateX(50deg);filter:drop-shadow(0 5px 4px rgba(0,0,0,.5))}
.walk.on path{fill:#E08A57}
.ret{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;
background:conic-gradient(#E08A57 calc(var(--p,0)*1turn),rgba(255,244,223,.35) 0);
-webkit-mask:radial-gradient(circle,transparent 6px,#000 7px);mask:radial-gradient(circle,transparent 6px,#000 7px)}
.ret:after{content:'';position:absolute;left:9px;top:9px;width:4px;height:4px;border-radius:50%;background:#FFF4DF}
.arrow{position:absolute;left:50%;top:50%;width:0;height:0;display:none}
.arrow i{position:absolute;left:-16px;top:-16px;width:32px;height:32px;display:block}
.arrow i:before{content:'';position:absolute;left:4px;top:0;border-left:12px solid transparent;border-right:12px solid transparent;border-bottom:22px solid #E08A57;filter:drop-shadow(0 0 3px #000)}
.arrow b{position:absolute;left:-80px;width:160px;top:20px;text-align:center;color:#FFF4DF;font:600 12px system-ui,sans-serif;text-shadow:0 1px 3px #000}
.card{position:absolute;left:12%;right:12%;bottom:9%;background:rgba(20,15,12,.88);border:1px solid #E08A57;border-radius:8px;padding:10px 12px;color:#FFF4DF;display:none}
.card h3{margin:0 0 4px;font:700 15px/1.35 system-ui,sans-serif}.card p{margin:0;font:13px/1.5 system-ui,sans-serif;color:#E9DCC8}
.m .card{left:16px;right:16px;bottom:24px}
#start{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(10,8,7,.9);color:#FFF4DF;text-align:center;padding:24px}
#start button{font:700 17px system-ui,sans-serif;color:#14110F;background:#E08A57;border:0;border-radius:999px;padding:14px 30px}
#start p{margin:0;max-width:440px;font:14px/1.6 system-ui,sans-serif;color:#E9DCC8}
</style></head><body><canvas id="c"></canvas><div id="eyes"></div>
<div id="start"><button id="go"></button><p id="hint"></p></div>
<script>
${post}
var C=${JSON.stringify(cfg)};
var IMG=${JSON.stringify(o.image)};
(function(){
try{
var D=Math.PI/180,DWELL=1500,GAZE=Math.cos(6*D),KEEP=Math.cos(28*D),NEAR=Math.cos(9*D),NS=C.spots.length;
// everything that can be looked at: the points first, then the arrows to the other scenes
var ITEMS=C.spots.concat(C.links);
document.getElementById('go').textContent=C.text.start;
var hint=document.getElementById('hint');hint.textContent=C.text.hint;hint.dir=C.dir;
var cv=document.getElementById('c'),gl=cv.getContext('webgl',{antialias:false,alpha:false})||cv.getContext('experimental-webgl');
if(!gl)throw new Error('WebGL unavailable');

// ---- renderer: a full-screen triangle pair; each pixel looks up the equirectangular photo ----
function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
var prog=gl.createProgram();
gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform mat3 M;uniform vec2 F;uniform float O;uniform sampler2D T;'+
'void main(){vec3 r=normalize(M*vec3(v.x*F.x,v.y*F.y,-1.));float lon=atan(r.x,-r.z)+O;float lat=asin(clamp(r.y,-1.,1.));'+
'gl_FragColor=texture2D(T,vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927));}'));
gl.linkProgram(prog);gl.useProgram(prog);
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
var aP=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,0,0);
var uM=gl.getUniformLocation(prog,'M'),uF=gl.getUniformLocation(prog,'F'),uO=gl.getUniformLocation(prog,'O');
var tex=gl.createTexture(),loaded=false;
var img=new Image();
img.onload=function(){
  var max=gl.getParameter(gl.MAX_TEXTURE_SIZE),src=img;
  if(img.width>max||img.height>max){var k=Math.min(max/img.width,max/img.height),c2=document.createElement('canvas');
    c2.width=Math.floor(img.width*k);c2.height=Math.floor(img.height*k);c2.getContext('2d').drawImage(img,0,0,c2.width,c2.height);src=c2;}
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
  loaded=true;post({type:'ready'});
};
img.onerror=function(){post({type:'error',message:'image'});};
if(!/^data:/.test(IMG))img.crossOrigin='anonymous'; // the hosted photos allow it (CORS *)
img.src=IMG;

// ---- orientation: device sensors (as three.js DeviceOrientationControls), or finger drags ----
function qmul(a,b){return[a[0]*b[3]+a[3]*b[0]+a[1]*b[2]-a[2]*b[1],a[1]*b[3]+a[3]*b[1]+a[2]*b[0]-a[0]*b[2],a[2]*b[3]+a[3]*b[2]+a[0]*b[1]-a[1]*b[0],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function euler(x,y,z){var c1=Math.cos(x/2),c2=Math.cos(y/2),c3=Math.cos(z/2),s1=Math.sin(x/2),s2=Math.sin(y/2),s3=Math.sin(z/2);
  return[s1*c2*c3+c1*s2*s3,c1*s2*c3-s1*c2*s3,c1*c2*s3-s1*s2*c3,c1*c2*c3+s1*s2*s3];}
function mat(q){var x=q[0],y=q[1],z=q[2],w=q[3],x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  return[1-(yy+zz),xy+wz,xz-wy,xy-wz,1-(xx+zz),yz+wx,xz+wy,yz-wx,1-(xx+yy)];}
function screenAngle(){var a=screen.orientation&&typeof screen.orientation.angle==='number'?screen.orientation.angle:(window.orientation||0);return +a||0;}
// the first reading may come after the first frame: turn the view to its start again, from where the head is
function sense(e){if(!sensor){sensor=true;aligned=false;first=true;}ori=e;}
var ori=null,sensor=false,dragYaw=0,dragPitch=0;
window.addEventListener('deviceorientation',function(e){if(e.alpha==null&&e.beta==null)return;sense(e);},true);
window.rtOri=function(a,b,g){sense({alpha:a,beta:b,gamma:g});};
function rotation(){
  if(sensor&&ori){var q=euler((ori.beta||0)*D,(ori.alpha||0)*D,-(ori.gamma||0)*D);
    q=qmul(q,[-Math.SQRT1_2,0,0,Math.SQRT1_2]);var h=-screenAngle()*D/2;q=qmul(q,[0,0,Math.sin(h),Math.cos(h)]);return mat(q);}
  return mat(euler(dragPitch,-dragYaw,0));
}
// yaw offset (radians) added to the photo longitude: picked so the visitor starts facing
// the guide's point (or the photo's centre), and moved again on recenter.
var OFF=0,aligned=false;
function fwdLon(M){return Math.atan2(-M[6],M[8]);}
function face(M,yawDeg){OFF=yawDeg*D-fwdLon(M);aligned=true;}
window.rtRecenter=function(){face(rotation(),C.guide>=0&&C.spots[C.guide]?C.spots[C.guide].yaw:0);};

// ---- overlay: one layer per eye with the points, the gaze ring, the guide arrow and the info card ----
var eyes=[],host=document.getElementById('eyes'),n=C.stereo?2:1;
function el(tag,cls,parent){var e=document.createElement(tag);if(cls)e.className=cls;parent.appendChild(e);return e;}
for(var k=0;k<n;k++){
  var e={root:el('div','eye '+(C.stereo?'s'+k:'m'),host),spots:[]};
  C.spots.forEach(function(s,i){var d=el('div','spot',e.root);d.textContent=String(i+1);
    d.addEventListener('click',function(ev){ev.stopPropagation();open(i);});e.spots.push(d);});
  C.links.forEach(function(l,i){var d=el('div','walk',e.root);
    d.innerHTML='<svg viewBox="0 0 100 100"><path d="M50 6 L92 52 L66 52 L66 94 L34 94 L34 52 L8 52 Z" fill="#FFF8EE" stroke="#1B120E" stroke-width="5" stroke-linejoin="round"/></svg>';
    d.addEventListener('click',function(ev){ev.stopPropagation();open(NS+i);});e.spots.push(d);});
  if(C.stereo)e.ret=el('div','ret',e.root);
  e.arrow=el('div','arrow',e.root);el('i','',e.arrow);var lb=el('b','',e.arrow);lb.textContent=C.text.guide;lb.dir=C.dir;
  e.card=el('div','card',e.root);e.card.dir=C.dir;e.h=el('h3','',e.card);e.p=el('p','',e.card);
  eyes.push(e);
}
var shown=-1,gazing=-1,since=0,used=-1,first=true,left=false;
function open(i){if(left)return;
  if(i>=NS){left=true;used=i;eyes.forEach(function(e){e.spots[i].classList.add('on');});post({type:'go',to:ITEMS[i].to});return;}
  shown=i;used=i;eyes.forEach(function(e){e.h.textContent=C.spots[i].title;e.p.textContent=C.spots[i].text;e.card.style.display='block';
  e.spots.forEach(function(d,j){d.classList.toggle('on',j===i);});});post({type:'hotspot',index:i});}
function close(){shown=-1;eyes.forEach(function(e){e.card.style.display='none';e.spots.forEach(function(d){d.classList.remove('on');});});}
window.rtGuide=function(i){C.guide=i;eyes.forEach(function(e){e.spots.forEach(function(d,j){d.classList.toggle('g',j===i);});});
  if(!aligned&&i>=0&&C.spots[i])window.rtRecenter();};
window.rtGuide(C.guide);
function dirOf(s){var y=s.yaw*D-OFF,p=s.pitch*D;return[Math.cos(p)*Math.sin(y),Math.sin(p),-Math.cos(p)*Math.cos(y)];}

// ---- frame loop ----
var started=false;
function frame(t){
  requestAnimationFrame(frame);
  if(!started||!loaded)return;
  var dpr=Math.min(window.devicePixelRatio||1,2),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  var M=rotation();if(!aligned)window.rtRecenter();
  var ew=W/n,tanY=Math.tan((C.stereo?45:37)*D),tanX=tanY*ew/H;
  gl.uniformMatrix3fv(uM,false,new Float32Array(M));gl.uniform2f(uF,tanX,tanY);gl.uniform1f(uO,OFF);
  for(var k=0;k<n;k++){gl.viewport(k*ew,0,ew,H);gl.drawArrays(gl.TRIANGLES,0,6);}
  // camera axes in world space: columns of M; the view looks along -z
  var f=[-M[6],-M[7],-M[8]],best=-1,bestDot=-2,cssW=innerWidth/n,cssH=innerHeight;
  var proj=ITEMS.map(function(s,i){var d=dirOf(s),cx=d[0]*M[0]+d[1]*M[1]+d[2]*M[2],cy=d[0]*M[3]+d[1]*M[4]+d[2]*M[5],cz=d[0]*M[6]+d[1]*M[7]+d[2]*M[8];
    var dot=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];if(dot>bestDot){bestDot=dot;best=i;}return{x:cx,y:cy,z:cz,dot:dot};});
  eyes.forEach(function(e){proj.forEach(function(p,i){var d=e.spots[i];
    if(p.z<-0.15){var sx=(p.x/-p.z/tanX*0.5+0.5)*cssW,sy=(0.5-p.y/-p.z/tanY*0.5)*cssH;
      if(sx>-40&&sx<cssW+40&&sy>-40&&sy<cssH+40){d.style.display='block';d.style.transform='translate('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px)';return;}}
    d.style.display='none';});});
  // gaze: hold the centre ring on a point to open it
  var g=C.stereo&&bestDot>GAZE?best:-1;
  // a scene opens with the eyes still on the ground, maybe on its next arrow: look away before it counts
  if(first){first=false;if(g>=NS)used=g;}
  if(g!==gazing){gazing=g;since=t;}
  if(g<0&&used>=0&&proj[used]&&proj[used].dot<GAZE)used=-1;
  var prog=g>=0&&g!==used?Math.min(1,(t-since)/DWELL):0;
  if(prog>=1)open(g);
  eyes.forEach(function(e){if(e.ret)e.ret.style.setProperty('--p',prog.toFixed(3));});
  // the guide's point opens by itself once the visitor looks near it
  var G=C.guide;
  if(G>=0&&proj[G]&&proj[G].dot>NEAR&&shown!==G)open(G);
  if(shown>=0&&proj[shown]&&proj[shown].dot<KEEP)close();
  // arrow toward the guide's point while it is away from the centre of view
  var show=G>=0&&proj[G]&&proj[G].dot<Math.cos(20*D);
  eyes.forEach(function(e){if(!show){e.arrow.style.display='none';return;}
    var p=proj[G],a=Math.atan2(p.x,p.y),r=Math.min(cssW,cssH)*0.28;
    e.arrow.style.display='block';e.arrow.style.transform='translate('+(Math.sin(a)*r).toFixed(1)+'px,'+(-Math.cos(a)*r).toFixed(1)+'px)';
    e.arrow.firstChild.style.transform='rotate('+a.toFixed(3)+'rad)';});
}
requestAnimationFrame(frame);

// ---- start (a tap is needed for the iPhone motion permission), drags, taps ----
function go(){document.getElementById('start').style.display='none';started=true;post({type:'started'});
  setTimeout(function(){if(!sensor)post({type:'nosensor'});},1500);}
document.getElementById('go').addEventListener('click',function(){
  var R=window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission;
  if(typeof R==='function')R().then(go,go);else go();
});
if(C.auto)go();
var down=null;
window.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY,yaw:dragYaw,pitch:dragPitch,moved:0};});
window.addEventListener('pointermove',function(e){if(!down||sensor)return;var dx=e.clientX-down.x,dy=e.clientY-down.y;down.moved=Math.abs(dx)+Math.abs(dy);
  var k=2*Math.atan(Math.tan(37*D))/innerHeight;dragYaw=down.yaw-dx*k;dragPitch=Math.max(-1.45,Math.min(1.45,down.pitch+dy*k));});
window.addEventListener('pointerup',function(){if(!down)return;var m=down.moved;down=null;if(!started||m>8)return;
  // a tap (or the headset button) opens the point in the centre, or turns the view back toward the guide
  if(gazing>=0)open(gazing);else if(C.stereo)window.rtRecenter();else if(shown>=0)close();});
}catch(e){post({type:'error',message:String(e&&e.message||e)});}
})();
</script></body></html>`;
}
