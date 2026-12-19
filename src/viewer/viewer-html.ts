import type { Hotspot, SceneLink } from '@/data/sites';

import { PANNELLUM_CSS, PANNELLUM_JS } from './pannellum-assets';

/** Messages the viewer page sends back to the app. */
export type ViewerMessage =
  | { type: 'ready' }
  | { type: 'hotspot'; index: number }
  /** an arrow was tapped: move to that scene */
  | { type: 'go'; to: string }
  | { type: 'yaw'; yaw: number }
  /** a tap (not a drag) on the image while placement mode is on: where a hotspot would go */
  | { type: 'pick'; yaw: number; pitch: number }
  | { type: 'error'; message: string };

/**
 * Builds a self-contained HTML page running Pannellum. Everything (viewer code, styles,
 * image) is inline, so it works with no network.
 * `bridge` is how the page talks back: React Native WebView, or the parent window on web.
 */
export function buildViewerHtml(imageSrc: string, hotspots: Hotspot[], bridge: 'native' | 'web', links: SceneLink[] = []) {
  const spots = hotspots.map((h, i) => ({ pitch: h.pitch, yaw: h.yaw, index: i }));
  const arrows = links.map((l) => ({ pitch: l.pitch, yaw: l.yaw, to: l.to }));
  const post =
    bridge === 'native'
      ? 'function post(m){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(m));}'
      : 'function post(m){window.parent&&window.parent.postMessage(JSON.stringify(Object.assign({source:"rouh-viewer"},m)),"*");}';

  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${PANNELLUM_CSS}
html,body,#pano{margin:0;width:100%;height:100%;background:#14110F;overflow:hidden}
.pnlm-load-box,.pnlm-about-msg{display:none!important}
.rt-spot{width:40px;height:40px;box-sizing:border-box;border-radius:50%;border:2px solid #FFF4DF;background:rgba(20,17,15,.55);
color:#FFF4DF;font:700 15px/36px system-ui,sans-serif;text-align:center;cursor:pointer;animation:rtp 1.8s ease-out infinite}
.rt-spot.on{background:#B5562C}
/* Pannellum centres every hotspot on its point itself, so no negative margins here. */
.rt-pick{width:22px;height:22px;box-sizing:border-box;border-radius:50%;border:3px solid #E08A57;box-shadow:0 0 0 2px #110C0A;pointer-events:none}
.rt-pick:after{content:'';position:absolute;left:6px;top:6px;width:4px;height:4px;border-radius:50%;background:#E08A57}
/* An arrow lying on the ground, pointing away from the viewer: walk that way to the next scene. */
.rt-arrow{width:84px;height:84px;cursor:pointer}
.rt-arrow svg{width:84px;height:84px;transform:perspective(220px) rotateX(52deg);filter:drop-shadow(0 6px 4px rgba(0,0,0,.45));animation:rta 1.6s ease-in-out infinite}
@keyframes rta{0%,100%{translate:0 0}50%{translate:0 -7px}}
@keyframes rtp{0%{box-shadow:0 0 0 0 rgba(255,244,223,.7)}100%{box-shadow:0 0 0 14px rgba(255,244,223,0)}}
</style></head><body><div id="pano"></div>
<script>${PANNELLUM_JS}</script>
<script>
${post}
var SPOTS=${JSON.stringify(spots)};
var ARROWS=${JSON.stringify(arrows)};
var ARROW_SVG='<svg viewBox="0 0 100 100"><path d="M50 6 L92 52 L66 52 L66 94 L34 94 L34 52 L8 52 Z" fill="#FFF8EE" stroke="#1B120E" stroke-width="5" stroke-linejoin="round"/><path d="M50 18 L80 47 L60 47 L60 88" fill="none" stroke="rgba(27,18,14,.18)" stroke-width="6"/></svg>';
function mark(i){var els=document.querySelectorAll('.rt-spot');for(var k=0;k<els.length;k++){els[k].classList.toggle('on',+els[k].dataset.i===i);}}
try{
var viewer=pannellum.viewer('pano',{type:'equirectangular',panorama:${JSON.stringify(imageSrc)},autoLoad:true,
showControls:false,showZoomCtrl:false,showFullscreenCtrl:false,keyboardZoom:false,hfov:100,minHfov:50,maxHfov:120,yaw:0,pitch:0,
hotSpots:SPOTS.map(function(s){return{pitch:s.pitch,yaw:s.yaw,cssClass:'rt-spot',
createTooltipFunc:function(div){div.textContent=String(s.index+1);div.dataset.i=s.index;div.setAttribute('role','button');},
clickHandlerFunc:function(){mark(s.index);post({type:'hotspot',index:s.index});}};}).concat(ARROWS.map(function(a){return{pitch:a.pitch,yaw:a.yaw,cssClass:'rt-arrow',
createTooltipFunc:function(div){div.innerHTML=ARROW_SVG;div.setAttribute('role','button');div.setAttribute('aria-label','→');},
clickHandlerFunc:function(){post({type:'go',to:a.to});}};}))});
viewer.on('load',function(){post({type:'ready'});});
viewer.on('error',function(e){post({type:'error',message:String(e)});});
var lastYaw=null;setInterval(function(){var y=Math.round(viewer.getYaw());if(y!==lastYaw){lastYaw=y;post({type:'yaw',yaw:y});}},250);
window.rtTurn=function(d){viewer.setYaw(viewer.getYaw()+d,400);};
window.rtMark=mark;
// Placement mode: a tap that barely moves (not a drag) reports its position and drops a marker there.
var picking=false,down=null,box=document.getElementById('pano');
window.rtPick=function(on){picking=!!on;if(!picking)viewer.removeHotSpot('rt-pick');};
box.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY};},true);
box.addEventListener('pointerup',function(e){
if(!picking||!down)return;var moved=Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y);down=null;if(moved>8)return;
var c=viewer.mouseEventToCoords(e),pitch=Math.round(c[0]),yaw=Math.round(c[1]);yaw=((yaw+540)%360)-180;
viewer.removeHotSpot('rt-pick');viewer.addHotSpot({id:'rt-pick',pitch:pitch,yaw:yaw,cssClass:'rt-pick'});
post({type:'pick',yaw:yaw,pitch:pitch});},true);
}catch(e){post({type:'error',message:String(e&&e.message||e)});}
</script></body></html>`;
}
