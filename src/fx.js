/* ===== fx: иконки, цвета шагов, конфетти и искры ===== */
const LOGO='<svg viewBox="0 0 24 24"><path d="M12 2.2c.7 3 2.9 4.5 4.6 6.6a7.2 7.2 0 1 1-11.7 2.9c.5-1.6 1.4-2.8 2.5-3.7.1 1.8 1 3 2.4 3.4-.5-3.4.4-6.4 2.2-9.2z"/></svg>';
const ICO={
 today:'<path class="fillme" d="M12 2.6c.7 2.8 2.7 4.2 4.3 6.2a6.8 6.8 0 1 1-11 2.7c.5-1.5 1.3-2.6 2.3-3.5.1 1.7.9 2.8 2.2 3.2-.5-3.2.4-6 2.2-8.6z"/>',
 course:'<path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8 9 4.5zM9 4.5v12.7M15 6.8v12.7"/>',
 practice:'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle class="fillme" cx="15.5" cy="11.3" r="1.3"/><circle class="fillme" cx="17.8" cy="13.7" r="1.3"/>',
 toons:'<rect x="3" y="5" width="18" height="13" rx="3.5"/><path class="fillme" d="M10 9.1v5.8l5-2.9z"/><path d="M8.5 21h7"/>',
 progress:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.2a3 3 0 0 0 2.9 4M16 6h2.8a3 3 0 0 1-2.9 4M12 13v3.5M8.5 20.5h7M10 16.5h4"/>',
 warm:'<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
 listen:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15a2 2 0 0 1 2-2h1.5v7H6a2 2 0 0 1-2-2zM20 15a2 2 0 0 0-2-2h-1.5v7H18a2 2 0 0 0 2-2z"/>',
 chunks:'<rect x="3" y="4" width="11" height="6.5" rx="2.2"/><rect x="16" y="4" width="5" height="6.5" rx="2.2"/><rect x="3" y="13.5" width="6" height="6.5" rx="2.2"/><rect x="11" y="13.5" width="10" height="6.5" rx="2.2"/>',
 echo:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
 talk:'<path d="M4 4.5h10.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H9l-4 3.2V14H4a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="M19 8.5h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3.5-3H12"/>',
 game:'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.3h.01M17.8 13.7h.01"/>',
 recap:'<path d="M12 3 2.5 8 12 13l9.5-5zM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5"/>',
 test:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.2a3 3 0 0 0 2.9 4M16 6h2.8a3 3 0 0 1-2.9 4M12 13v3.5M8.5 20.5h7M10 16.5h4"/>',
 toon:'<rect x="3" y="5" width="18" height="13" rx="3.5"/><path d="M10 9.1v5.8l5-2.9z"/><path d="M8.5 21h7"/>',
 essay:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 cross:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'
};
const ico=(k,cls)=>`<svg viewBox="0 0 24 24"${cls?` class="${cls}"`:''}>${ICO[k]||ICO.star}</svg>`;
ICO.scene=ICO.talk;ICO.daily=ICO.warm||ICO.star;
const STEP_C={scene:'pink',daily:'violet',warm:'violet',listen:'sky',chunks:'fire',echo:'pink',talk:'teal',game:'gold',recap:'violet',test:'gold',toon:'sky',essay:'teal',words:'fire',phrases:'pink',write:'teal',review:'violet'};
const cvar=k=>`--c:var(--${k});--cd:var(--${k}-d)`;
const UNIT_C=['fire','violet','sky','teal'];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* конфетти: лёгкая анимация на canvas, сама убирает себя */
function confetti(power){
 if(reduced())return;power=power||1;
 const cv=document.createElement('canvas');cv.className='fx';document.body.appendChild(cv);
 const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
 const c=cv.getContext('2d');c.scale(dpr,dpr);
 const cols=['#FF6B35','#FF4F8B','#8B5CF6','#2F9BFF','#14C2A3','#FFC23D','#22C55E'];
 const N=Math.round(110*power),P=[];
 for(let i=0;i<N;i++){const fromL=i%2===0,a=(fromL?-60:-120)+(Math.random()*36-18);
  const sp=(9+Math.random()*9)*(H/800+.4);
  P.push({x:fromL?-10:W+10,y:H*.72,vx:Math.cos(a*Math.PI/180)*sp,vy:Math.sin(a*Math.PI/180)*sp,
   w:6+Math.random()*7,h:4+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.35,col:cols[i%cols.length],sh:Math.random()<.3?1:0})}
 let t0=performance.now();
 const tick=now=>{const t=(now-t0)/1000;c.clearRect(0,0,W,H);let alive=0;
  for(const p of P){p.vy+=.32;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;if(p.y<H+30)alive++;
   c.save();c.translate(p.x,p.y);c.rotate(p.r);c.globalAlpha=Math.max(0,Math.min(1,3.2-t));c.fillStyle=p.col;
   if(p.sh){c.beginPath();c.arc(0,0,p.h*.7,0,7);c.fill()}else c.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));c.restore()}
  if(alive&&t<3.4)requestAnimationFrame(tick);else cv.remove()};
 requestAnimationFrame(tick);
}
/* искры из элемента при верном ответе */
function burst(node){
 if(!node||reduced())return;const r=node.getBoundingClientRect();if(!r.width)return;
 const cx=r.left+r.width/2,cy=r.top+r.height/2,em=['⭐','✨','🌟','💫'];
 for(let i=0;i<9;i++){const s=document.createElement('span');s.className='spark';s.textContent=em[i%em.length];
  const a=i/9*Math.PI*2+Math.random()*.4,d=60+Math.random()*50;
  s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
  s.style.animationDelay=(i*12)+'ms';document.body.appendChild(s);setTimeout(()=>s.remove(),1000)}
}
function comboPop(text){
 if(reduced())return;const d=document.createElement('div');d.className='combo-pop';d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),1600);
}
/* число растёт от 0 до значения */
function countUp(node,to,ms){
 if(!node)return;if(reduced()||!to){node.textContent=to;return}
 const t0=performance.now();ms=ms||900;
 const f=now=>{const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);node.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);
}

/* ===== плавность: появление по прокрутке, подсветка меню, смена темы ===== */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const RV_SEL='.rows:not(.path)>*,.games>*,.stats>*,.badges>*,.week>*,.unit,.toon,.sec';
let rvIO=null;
function reveal(root){
 if(calm()||!('IntersectionObserver' in window)||!root)return;
 if(!rvIO)rvIO=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.style.setProperty('--rv',Math.min(k++,8));t.classList.add('rv-in');rvIO.unobserve(t);
  setTimeout(()=>{t.classList.remove('rv','rv-in');t.style.removeProperty('--rv')},1300)})},{rootMargin:'0px 0px -6% 0px'});
 const vh=innerHeight;let n=0;
 root.querySelectorAll(RV_SEL).forEach(x=>{if(x.classList.contains('rv')||x.closest('.pop,[hidden]')||n>80)return;n++;
  x.classList.add('rv');rvIO.observe(x)});
}
function navInd(){
 const nav=document.getElementById('nav');if(!nav)return;let ind=nav.querySelector('.nav-ind');
 if(!ind){ind=document.createElement('i');ind.className='nav-ind';nav.appendChild(ind)}
 const on=nav.querySelector('button.on .ni');if(!on||!on.offsetWidth){nav.classList.remove('has-ind');return}
 const a=nav.getBoundingClientRect(),r=on.getBoundingClientRect(),first=!nav.classList.contains('has-ind');
 if(first)ind.style.transition='none';
 ind.style.width=r.width+'px';ind.style.height=r.height+'px';ind.style.transform=`translate3d(${r.left-a.left}px,${r.top-a.top}px,0)`;
 if(first){void ind.offsetWidth;ind.style.transition=''}
 nav.classList.add('has-ind');
}
addEventListener('resize',()=>{const nav=document.getElementById('nav');if(nav){nav.classList.remove('has-ind');requestAnimationFrame(navInd)}});
let themeT=0;
function themeFade(){if(calm())return;const h=document.documentElement;h.classList.add('theming');clearTimeout(themeT);themeT=setTimeout(()=>h.classList.remove('theming'),520)}
/* старое задание плавно уезжает, пока появляется новое */
function exGhost(b){
 if(calm()||!b||!b.firstChild||b.querySelector('.lx-load'))return;
 const host=b.parentNode,g=b.cloneNode(true);g.removeAttribute('id');g.className=b.className.replace(/\bin\b/,'')+' lx-ghost';
 g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));g.style.top=b.offsetTop+'px';g.style.left=b.offsetLeft+'px';g.style.width=b.offsetWidth+'px';g.style.right='auto';
 host.querySelectorAll('.lx-ghost').forEach(x=>x.remove());host.appendChild(g);setTimeout(()=>g.remove(),320);
}
