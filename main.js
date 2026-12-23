/* Chanuka Fernando portfolio: photo, scroll slides, UI extras. */
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('in')),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
const dots=[...document.querySelectorAll('#dots a')],nav=document.getElementById('nav'),dotsEl=document.getElementById('dots');
const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const me=document.getElementById('me'),img=me.querySelector('img');
/* loading screen: the name fills with silver, then flies into the corner as the logo */
const pre=document.getElementById('pre'),logo=document.getElementById('logo'),pct=document.getElementById('pct'),brand=document.getElementById('brand');
const quick=matchMedia('(prefers-reduced-motion:reduce)').matches;
let loaded=false;Promise.all([img.decode().catch(()=>{}),document.fonts?document.fonts.ready:0]).then(()=>loaded=true);
const t0=performance.now(),DUR=quick?300:2600;
function open_(){document.body.classList.add('ready');pre.classList.add('gone')}
function land(){const a=logo.getBoundingClientRect(),b=brand.getBoundingClientRect();
pre.classList.add('go');logo.style.transform='translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px) scale('+b.width/a.width+')';
setTimeout(open_,950)}
(function step(now){let k=Math.min(1,((now||t0)-t0)/DUR);k=k*k*(3-2*k);const p=Math.floor(k*(loaded?100:92));
pre.style.setProperty('--p',p);pct.textContent=p+'%';
if(p<100)return requestAnimationFrame(step);
pre.classList.add('full');setTimeout(quick?open_:land,quick?0:850)})();
/* position per slide: X = offset from centre (part of screen width), H = height (part of screen height) */
const XD=[.2,-.22,.3,.3,.22],HD=[.82,.82,.74,.82,.74];
const XM=[.2,.26,.26,.24,.22],HM=[.62,.4,.32,.34,.38];
function place(){const mob=innerWidth<700,s=Math.min(scrollY/innerHeight,4),k=Math.min(3,Math.floor(s)),f=sm(s-k);
const X=mob?XM:XD,H=mob?HM:HD,x=X[k]+(X[k+1]-X[k])*f,hh=(H[k]+(H[k+1]-H[k])*f)*innerHeight;
me.style.height=hh+'px';me.style.transform='translateX(-50%)';me.style.left=(50+x*100)+'%';
const red=Math.max(0,1-Math.abs(s-3))>.5;me.classList.toggle('onred',red);nav.style.setProperty('--nc',red?'#0c0c0c':'');nav.style.setProperty('--nb',red?'#ff1a00':'');dotsEl.style.setProperty('--nc',red?'#0c0c0c':'');
const a=Math.round(s);dots.forEach((d,q)=>d.classList.toggle('on',q===a))}
addEventListener('scroll',place,{passive:true});addEventListener('resize',place);place();

/* ---------- extras ---------- */
const bar=document.getElementById('bar'),count=document.getElementById('count'),cur=document.getElementById('cur');
const root=document.documentElement,fine=matchMedia('(pointer:fine)').matches;
const SL=document.querySelectorAll('section').length;
function ui(){const max=root.scrollHeight-innerHeight||1;bar.style.transform='scaleX('+Math.min(1,scrollY/max)+')';count.textContent=String(Math.min(SL,Math.round(scrollY/innerHeight)+1)).padStart(2,'0')+' / '+String(SL).padStart(2,'0')}
addEventListener('scroll',ui,{passive:true});ui();
/* theme toggle (remembers choice) */
const th=document.getElementById('theme');
try{const sv=localStorage.getItem('cf-theme');if(sv)root.dataset.theme=sv}catch(e){}
th.onclick=()=>{const dark=getComputedStyle(root).getPropertyValue('--dark').trim()==='1';root.dataset.theme=dark?'light':'dark';try{localStorage.setItem('cf-theme',root.dataset.theme)}catch(e){}};
/* keyboard slide navigation */
addEventListener('keydown',e=>{const k=e.key;if(['ArrowDown','PageDown',' ','ArrowUp','PageUp','Home','End'].indexOf(k)<0)return;e.preventDefault();
let i=Math.round(scrollY/innerHeight);i=k==='Home'?0:k==='End'?SL-1:(k==='ArrowUp'||k==='PageUp')?i-1:i+1;i=Math.max(0,Math.min(SL-1,i));scrollTo({top:i*innerHeight,behavior:'smooth'})});
/* custom cursor, magnetic buttons (mouse only) */
if(fine){
addEventListener('pointermove',e=>{cur.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)';cur.classList.toggle('big',!!e.target.closest('a,button,.row'))});
document.querySelectorAll('.btn,.pill').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.25)+'px,'+((e.clientY-r.top-r.height/2)*.35)+'px)'});b.addEventListener('pointerleave',()=>b.style.transform='')});
}
