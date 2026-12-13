/* ZORA — Infinite Silk. SVG in actual document coordinates, no scroll loop. */
(()=>{'use strict';
const NS='http://www.w3.org/2000/svg';
const tones={
 '01':'#faf8f5','H02':'#f1e6eb','H03':'#ece0d1','H04':'#faf6f0','H05':'#eadbe9','H06':'#302235','H07':'#e9ebdf','H08':'#e9dcd0','H09':'#f0e4ef','H10':'#e8d9e8',
 '02':'#f2e5ed','03':'#eee1d3','04':'#faf7f2','05':'#efe4d9','06':'#f4ede6','07':'#ead9eb',
 '08':'#f4e9f0','09':'#f8f3eb','10':'#ede1e9','11':'#f7f2ea','12':'#f1e5df','13':'#faf7f2','14':'#e7e8db',
 '15':'#eee0ed','16':'#e4d5e8','17':'#f3e6ec','18':'#e9ded3','19':'#e3cde4','20':'#eee5e8','21':'#f2e5ef',
 '22':'#f4e9ec','23':'#e9d9c9','24':'#302235','25':'#ede2e7','26':'#e8e5db','27':'#f2e8f0',
 '28':'#f4ebe3','29':'#efe5dc','30':'#e7e4d9','31':'#f6f1ea','32':'#ecdfed',
 '33':'#f5eef1','34':'#ede9df','35':'#f8f4ee','36':'#f2e9e6','37':'#f8f4f0',
 '38':'#faf7f2','39':'#f5eff0','40':'#f1e9ee','41':'#f9f6f2','42':'#efe5ef',missing:'#faf8f5'};
const dark='#302235',clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let root,svg,observer,frame=0,route='',signature='';
function el(name,attrs={}){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function blend(a,b,t){const v=(s,i)=>parseInt(s.slice(1+i*2,3+i*2),16);return '#'+[0,1,2].map(i=>Math.round(v(a,i)*(1-t)+v(b,i)*t).toString(16).padStart(2,'0')).join('')}
function gradient(defs,id,stops,H,derive){const g=el('linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:0,y2:H});for(let i=0;i<stops.length;i++){const s=stops[i],prev=stops[i-1];if(prev&&prev.c!==s.c){const a=derive(prev.c),b=derive(s.c);for(let j=1;j<10;j++){const t=j/10,e=t*t*(3-2*t);g.append(el('stop',{offset:clamp((prev.y+(s.y-prev.y)*t)/H,0,1).toFixed(7),'stop-color':blend(a,b,e)}))}}g.append(el('stop',{offset:clamp(s.y/H,0,1).toFixed(7),'stop-color':derive(s.c)}))}defs.append(g);return `url(#${id})`}
// Smooth Hermite spline x(y), using common slopes at knots. No per-section resets.
function curve(points){const slopes=points.map((p,i)=>{if(i===0||i===points.length-1)return 0;const a=points[i-1],b=points[i+1];return (b.x-a.x)/Math.max(1,b.y-a.y)});let d=`M ${points[0].x} ${points[0].y}`;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dy=(b.y-a.y)/3;d+=` C ${(a.x+slopes[i-1]*dy).toFixed(2)} ${(a.y+dy).toFixed(2)} ${(b.x-slopes[i]*dy).toFixed(2)} ${(b.y-dy).toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`}return d}
function render(){frame=0;if(!root||!svg?.isConnected)return;const shell=root.parentElement, W=shell.clientWidth;const top=Math.max(0,root.getBoundingClientRect().top-shell.getBoundingClientRect().top);const H=Math.ceil(top+root.offsetHeight);if(W<1||H<1)return;
 const rect=root.getBoundingClientRect(),blocks=[...root.children].filter(n=>n.matches('section[data-section],.site-footer')).map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n),y=r.top-rect.top+top;const isDark=n.matches('.home-look,.dark-section,.site-footer');return {id:n.dataset.section||'footer',y,h:r.height,pt:parseFloat(s.paddingTop)||0,pb:parseFloat(s.paddingBottom)||0,dark:isDark,c:isDark?dark:(tones[n.dataset.section]||'#faf8f5')}});
 if(!blocks.length)return;const key=JSON.stringify([W,H,top,blocks]);if(key===signature)return;signature=key;
 const stops=[{y:0,c:blocks[0].c}];const put=(y,c)=>{const last=stops.at(-1);y=clamp(y,last.y,H);if(y-last.y<.01){if(last.c===c)return;y=Math.min(H,last.y+.01)}stops.push({y,c})};
 for(let i=0;i<blocks.length;i++){const b=blocks[i],prev=blocks[i-1],next=blocks[i+1],end=b.y+b.h;if(b.dark){
   // The dark plateau begins before any foreground and ends after it.
   put(b.y+Math.max(0,b.pt-22),dark);put(next?end-Math.max(0,b.pb-22):end,dark);
 }else{
   if(prev?.dark)put(b.y+Math.max(0,Math.min(b.pt-12,55)),b.c);
   put(b.y+b.h*.5,b.c);
   if(next?.dark)put(end-Math.min(50,Math.max(0,b.pb-12)),b.c);
 }}put(H,blocks.at(-1).c);
 const defs=el('defs');const base=gradient(defs,'silk-base',stops,H,c=>c);
 const accent=gradient(defs,'silk-accent',stops,H,c=>c===dark?'#49344d':blend(c,'#b697bd',.27));
 const light=gradient(defs,'silk-light',stops,H,c=>c===dark?'#59415d':blend(c,'#ffffff',.37));
 const side=gradient(defs,'silk-side',stops,H,c=>c===dark?'#3c2b42':blend(c,'#bca891',.18));
 const soft=route==='/checkout'||route==='/shopping-guide',mobile=W<760,amp=(soft?.45:mobile?.76:1);
 const seq=[.82,.64,.88,.74,.57,.81,.66,.86,.69,.79];
 const seed=route.split('').reduce((a,c)=>a+c.charCodeAt(0),0)%seq.length;
 const pts=[{x:W*.85,y:0},...blocks.map((b,i)=>({x:W*(.84+(seq[(i+seed)%seq.length]-.84)*amp),y:clamp(b.y+b.h*.5,0,H)})),{x:W*.78,y:H}].filter((p,i,a)=>!i||p.y>a[i-1].y+.1);
 if(pts.at(-1).y<H)pts.push({x:W*.78,y:H});
 const ribbon=curve(pts),inner=curve(pts.map(p=>({x:p.x+W*(mobile?.105:.14),y:p.y})));
 const left=curve(pts.map((p,i)=>({x:W*(.10+(.84-p.x/W)*.54+(i%2)*.025),y:p.y})));
 const art=[defs,el('rect',{width:W,height:H,fill:base}),el('path',{d:ribbon+` L ${W} ${H} L ${W} 0 Z`,fill:accent,opacity:soft?.46:.77}),el('path',{d:inner+` L ${W} ${H} L ${W} 0 Z`,fill:light,opacity:soft?.22:.50}),el('path',{d:left+` L 0 ${H} L 0 0 Z`,fill:side,opacity:soft?.18:.40})];
 // A faint, continuous highlight implies a single studio light from the upper left.
 if(!mobile&&!soft)art.push(el('path',{d:ribbon,fill:'none',stroke:light,'stroke-width':1.15,opacity:.65}));
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.replaceChildren(...art);root.dataset.environment='infinite-silk';
}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function unmount(){if(frame)cancelAnimationFrame(frame);frame=0;observer?.disconnect();observer=null;window.removeEventListener('resize',schedule);if(root)delete root.dataset.environment;svg?.remove();root=null;svg=null;signature=''}
function mount(node,path){unmount();root=node;route=path;svg=el('svg',{class:'silk-environment','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'});root.parentElement.prepend(svg);render();if('ResizeObserver'in window){observer=new ResizeObserver(schedule);observer.observe(root);observer.observe(root.parentElement);const header=document.querySelector('#header');if(header)observer.observe(header);for(const n of root.children)if(n!==svg)observer.observe(n)}window.addEventListener('resize',schedule,{passive:true});document.fonts?.ready.then(schedule)}
window.ZoraEnvironment={mount,unmount};
})();
