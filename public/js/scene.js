// Opening scene and relief map. Loaded as a module on the main page only.
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,st=$('#stage'),cross=$('#top'),c=document.createElement('canvas'),x=c.getContext('2d',{alpha:false});st.append(c);
// Opening scene: pre-rendered frames, one per scroll step. Each frame is drawn 1:1 and the browser scales the canvas.
const SETS={t:80,w:48};let kind='',img=[],pos=0,shown=-1,noWide=false;
const prog=()=>Math.max(0,Math.min(1,-cross.getBoundingClientRect().top/(cross.offsetHeight-innerHeight)));
function load(){const k=noWide||innerWidth/innerHeight<.95?'t':'w';if(k===kind)return;kind=k;shown=-1;const n=SETS[k],set=img=new Array(n),order=[0,n-1];
  for(let s=16;s>=1;s/=2)for(let i=0;i<n;i+=s)if(!order.includes(i))order.push(i);   // coarse first, then fill the gaps
  let q=0;const next=()=>{if(img!==set||q>=order.length)return;const i=order[q++],m=new Image();
    m.onload=()=>(m.decode?m.decode().catch(()=>{}):Promise.resolve()).then(()=>{if(img===set){set[i]=m;shown=-1}next()});
    m.onerror=()=>{if(k==='w'&&i===0){noWide=true;load()}else next()};m.src=`frames/${k}${String(i).padStart(2,'0')}.webp`};
  for(let j=0;j<6;j++)next()}
function near(i){for(let d=0;d<img.length;d++){if(img[i-d])return i-d;if(img[i+d])return i+d}return -1}
function tick(){requestAnimationFrame(tick);const g=prog();pos+=(g-pos)*(still?1:.5);if(Math.abs(g-pos)<.0005)pos=g;
  const i=near(Math.round(pos*(SETS[kind]-1)));if(i<0||i===shown)return;const m=img[i];if(c.width!==m.naturalWidth||c.height!==m.naturalHeight){c.width=m.naturalWidth;c.height=m.naturalHeight}x.drawImage(m,0,0);shown=i}
load();addEventListener('resize',load);tick();window.__ready=()=>img.filter(Boolean).length;window.__shown=()=>shown;
// The map and three.js load only when the visitor gets near the map.
const mapBox=$('#map');let mapStarted=false;
async function startMap(){if(mapStarted)return;mapStarted=true;
try{const {createMap}=await import('./map.js'),mb=$('#map'),m=document.createElement('canvas');mb.append(m);
  const M=await createMap(m,{hi:'#e8703f',hiSide:'#a8431f',mid:'#f9cc9f',midSide:'#c08e62',lo:'#2c5c51',loSide:'#1a4038',edge:'#0f2f2a'},{still});
  const off={lviv:[-.5,-2.6],ternopil:[.1,-2.4],'ivano-frankivsk':[-1,.4],chernivtsi:[-.1,1.5],kyiv:[-.5,-1.7]},lab=[...mb.querySelectorAll('span[data-k]')].map(s=>[s.dataset.k,s,...off[s.dataset.k]]);
  M.onDraw=()=>{const W=mb.clientWidth;for(const[k,s,ox,oy]of lab){const[px,py]=M.place(k);s.style.transform=`translate(${Math.max(4,Math.min(W-s.offsetWidth-4,px+ox*s.offsetWidth))}px,${py+oy*s.offsetHeight}px)`}};M.redraw();
  new IntersectionObserver(e=>M.visible(e[0].isIntersecting)).observe(mb);addEventListener('resize',()=>M.redraw());new MutationObserver(()=>M.redraw()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});window.__map=M}catch(e){console.error(e)}}
if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();startMap()}},{rootMargin:'1500px 0px'});io.observe(mapBox)}else startMap();
