import type { Hotspot } from '@/data/sites';

import { PANNELLUM_CSS, PANNELLUM_JS } from './pannellum-assets';

/** Messages the viewer page sends back to the app. */
export type ViewerMessage =
  | { type: 'ready' }
  | { type: 'hotspot'; index: number }
  | { type: 'yaw'; yaw: number }
  /** a tap (not a drag) on the image while placement mode is on: where a hotspot would go */
  | { type: 'pick'; yaw: number; pitch: number }
  | { type: 'error'; message: string };

/**
 * Builds a self-contained HTML page running Pannellum. Everything (viewer code, styles,
 * image) is inline, so it works with no network.
 * `bridge` is how the page talks back: React Native WebView, or the parent window on web.
 */
export function buildViewerHtml(imageSrc: string, hotspots: Hotspot[], bridge: 'native' | 'web') {
  const spots = hotspots.map((h, i) => ({ pitch: h.pitch, yaw: h.yaw, index: i }));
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
@keyframes rtp{0%{box-shadow:0 0 0 0 rgba(255,244,223,.7)}100%{box-shadow:0 0 0 14px rgba(255,244,223,0)}}
</style></head><body><div id="pano"></div>
<script>${PANNELLUM_JS}</script>
<script>
${post}
var SPOTS=${JSON.stringify(spots)};
function mark(i){var els=document.querySelectorAll('.rt-spot');for(var k=0;k<els.length;k++){els[k].classList.toggle('on',+els[k].dataset.i===i);}}
try{
var viewer=pannellum.viewer('pano',{type:'equirectangular',panorama:${JSON.stringify(imageSrc)},autoLoad:true,
showControls:false,showZoomCtrl:false,showFullscreenCtrl:false,keyboardZoom:false,hfov:100,minHfov:50,maxHfov:120,yaw:0,pitch:0,
hotSpots:SPOTS.map(function(s){return{pitch:s.pitch,yaw:s.yaw,cssClass:'rt-spot',
createTooltipFunc:function(div){div.textContent=String(s.index+1);div.dataset.i=s.index;div.setAttribute('role','button');},
clickHandlerFunc:function(){mark(s.index);post({type:'hotspot',index:s.index});}};})});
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
