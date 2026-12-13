/* Fine-pointer silk trail. Native cursor stays authoritative, no permanent animation loop. */
(()=>{'use strict';
 const fine=matchMedia('(hover:hover) and (pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), forced=matchMedia('(forced-colors: active)');
 const canvas=document.createElement('canvas');canvas.className='zora-pointer-trail';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;document.body.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let points=[],frame=0,w=0,h=0,dpr=1;const life=220;
 const enabled=()=>fine.matches&&!reduced.matches&&!forced.matches&&!document.hidden&&!document.body.classList.contains('lite');
 function clear(){if(frame)cancelAnimationFrame(frame);frame=0;points=[];ctx.clearRect(0,0,w,h);canvas.hidden=true;}
 function resize(){clear();dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
 function draw(now){frame=0;if(!enabled()){clear();return}points=points.filter(p=>now-p.t<life);ctx.clearRect(0,0,w,h);if(points.length<2){if(points.length)frame=requestAnimationFrame(draw);else canvas.hidden=true;return;}
 const rect=canvas.getBoundingClientRect(),sx=w/(rect.width||w),sy=h/(rect.height||h);ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],fade=Math.max(0,1-(now-a.t)/life);const ax=(a.x-rect.left)*sx,ay=(a.y-rect.top)*sy,bx=(b.x-rect.left)*sx,by=(b.y-rect.top)*sy;
 ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.strokeStyle=`rgba(96,55,106,${.49*fade*fade})`;ctx.lineWidth=1+5*fade;ctx.stroke();ctx.strokeStyle=`rgba(224,194,151,${.68*fade*fade})`;ctx.lineWidth=.65+1.2*fade;ctx.stroke();}
 frame=requestAnimationFrame(draw);
 }
 function move(e){if(e.pointerType!=='mouse'||!enabled()){if(points.length)clear();return;}const dialog=document.querySelector('#overlay[open]');const host=dialog&&dialog.contains(e.target)?dialog:document.body;if(canvas.parentNode!==host){clear();host.append(canvas)}const now=performance.now(),last=points.at(-1);if(last&&(now-last.t>100||Math.hypot(e.clientX-last.x,e.clientY-last.y)>160))points=[];if(last&&points.length&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<1)return;points.push({x:e.clientX,y:e.clientY,t:now});if(points.length>24)points.shift();canvas.hidden=false;if(!frame)frame=requestAnimationFrame(draw);}
 // hidden attribute wins over the canvas display style.
 document.addEventListener('pointermove',move,{passive:true,capture:true});document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear()},{passive:true});addEventListener('blur',clear);addEventListener('resize',resize,{passive:true});addEventListener('hashchange',clear);document.addEventListener('visibilitychange',clear);[fine,reduced,forced].forEach(m=>m.addEventListener?.('change',clear));resize();
})();
