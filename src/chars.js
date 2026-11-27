/* ===== персонажи: свои рисунки (SVG). Эмбер - дракон, Пип - пингвин, Макс - енот, Тилли - зайчиха ===== */
const INKC='#26211D';
function cEyes(x1,x2,y,mood,r){r=r||8;const one=x=>{
 if(mood==='happy')return `<path d="M${x-r+1} ${y+2}q${r-1} ${-r-2} ${2*r-2} 0" fill="none" stroke="${INKC}" stroke-width="2.6" stroke-linecap="round"/>`;
 const dx=mood==='think'?2.5:0,dy=mood==='think'?-3:mood==='wow'?-1:0,pr=mood==='wow'?r*.5:r*.58;
 return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.12}" fill="#fff"/><circle cx="${x+dx}" cy="${y+dy+1}" r="${pr}" fill="${INKC}"/><circle cx="${x+dx+pr*.35}" cy="${y+dy-pr*.3}" r="${pr*.32}" fill="#fff"/>`};
 return one(x1)+one(x2)}
function cMouth(x,y,mood,w){w=w||9;
 if(mood==='happy')return `<path d="M${x-w} ${y-1}q${w} ${w+3} ${2*w} 0z" fill="${INKC}"/><path d="M${x-w*.5} ${y+w*.62}q${w*.5} ${-w*.5} ${w} 0q${-w*.5} ${w*.45} ${-w} 0z" fill="#E8776F"/>`;
 if(mood==='think')return `<path d="M${x-w*.6} ${y+2}q${w*.6} -3 ${w*1.2} 1" fill="none" stroke="${INKC}" stroke-width="2.4" stroke-linecap="round"/>`;
 if(mood==='wow')return `<ellipse cx="${x}" cy="${y+3}" rx="${w*.5}" ry="${w*.62}" fill="${INKC}"/>`;
 return `<path d="M${x-w} ${y}q${w} ${w} ${2*w} 0" fill="none" stroke="${INKC}" stroke-width="2.6" stroke-linecap="round"/>`}
const CHAR_ART={
R:m=>`<path d="M22 98C6 88 2 72 10 62c4 10 10 14 18 16zM98 98c16-10 20-26 12-36-4 10-10 14-18 16z" fill="#B9502F"/>
 <path d="M30 120c0-22 12-34 30-34s30 12 30 34z" fill="#E0764A"/><path d="M44 120c0-14 6-24 16-24s16 10 16 24z" fill="#F6D9B8"/>
 <path d="M26 52 12 44l8 20zM94 52l14-8-8 20z" fill="#B9502F"/>
 <path d="M40 30 34 8l16 16zM80 30l6-22-16 16z" fill="#F6D9B8"/>
 <ellipse cx="60" cy="56" rx="37" ry="33" fill="#E0764A"/>
 <path d="M52 24l8-12 8 12z" fill="#B9502F"/>
 <ellipse cx="60" cy="72" rx="25" ry="17" fill="#F2A27C"/><circle cx="51" cy="65" r="2" fill="#B9502F"/><circle cx="69" cy="65" r="2" fill="#B9502F"/>
 ${cEyes(44,76,47,m,8.5)}${cMouth(60,74,m,9)}`,
P:m=>`<path d="M22 120c-4-40 8-98 38-98s42 58 38 98z" fill="#34424F"/>
 <path d="M52 22c0-8 4-13 8-16 1 5 5 6 8 4-1 6-4 10-8 12z" fill="#34424F"/>
 <path d="M34 120c-2-22 4-34 10-40-10-6-14-18-10-30 4-12 14-16 26-10 12-6 22-2 26 10 4 12 0 24-10 30 6 6 12 18 10 40z" fill="#FBF7EF"/>
 <path d="M60 60l-9 6 9 9 9-9z" fill="#F0A23B"/>
 <path d="M30 96c10 6 50 6 60 0v10c-10 6-50 6-60 0z" fill="#D9B24A"/><path d="M70 104l6 16h-10z" fill="#D9B24A"/>
 ${cEyes(46,74,52,m,7)}${m==='talk'?'':cMouth(60,80,m,6)}`,
M:m=>`<path d="M26 120c0-22 14-32 34-32s34 10 34 32z" fill="#5B8C6E"/><path d="M52 90h16l-8 14z" fill="#FBF7EF"/>
 <path d="M30 40 24 14l22 14zM90 40l6-26-22 14z" fill="#8A8F98"/><path d="M30 32 28 20l10 7zM90 32l2-12-10 7z" fill="#3A3D44"/>
 <ellipse cx="60" cy="58" rx="38" ry="31" fill="#9CA1AA"/>
 <path d="M22 58c6-14 22-16 34-8 0 12-8 20-20 20-8 0-14-4-14-12zM98 58c-6-14-22-16-34-8 0 12 8 20 20 20 8 0 14-4 14-12z" fill="#3A3D44"/>
 <ellipse cx="60" cy="74" rx="17" ry="13" fill="#FBF7EF"/><ellipse cx="60" cy="67" rx="5" ry="3.6" fill="${INKC}"/>
 ${cEyes(42,78,57,m,6.5)}${cMouth(60,75,m,7)}`,
T:m=>`<path d="M26 120c0-20 14-30 34-30s34 10 34 30z" fill="#8E7FB8"/><path d="M50 92h20l-10 12z" fill="#FBF7EF"/>
 <ellipse cx="44" cy="28" rx="9" ry="22" fill="#D9C3A5" transform="rotate(-8 44 28)"/><ellipse cx="44" cy="29" rx="4" ry="15" fill="#E9A9A0" transform="rotate(-8 44 29)"/>
 <ellipse cx="76" cy="28" rx="9" ry="22" fill="#D9C3A5" transform="rotate(10 76 28)"/><ellipse cx="76" cy="29" rx="4" ry="15" fill="#E9A9A0" transform="rotate(10 76 29)"/>
 <ellipse cx="60" cy="64" rx="32" ry="29" fill="#E2CFB4"/>
 <ellipse cx="60" cy="76" rx="14" ry="10" fill="#FBF7EF"/><path d="M56 70h8l-4 5z" fill="#E9A9A0"/>
 ${cEyes(46,74,58,m,6.5)}
 <g fill="none" stroke="${INKC}" stroke-width="1.6"><circle cx="46" cy="58" r="10.5"/><circle cx="74" cy="58" r="10.5"/><path d="M56.5 58h7M35.5 57l-7-3M84.5 57l7-3"/></g>
 ${cMouth(60,78,m,6)}`
};
function avatar(v,mood,size){const f=CHAR_ART[v]||CHAR_ART.R;return `<svg class="ava ${size||''}" viewBox="0 0 120 120" aria-hidden="true">${f(mood||'talk')}</svg>`}
