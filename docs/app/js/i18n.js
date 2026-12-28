/* App language: English, Urdu or Roman Urdu. The screens are written in English; this turns the
   text on screen into the chosen language as it appears, using lang/strings.js. The choice is per phone. */
const LANGS=[['en','English'],['ur','اردو'],['rom','Roman Urdu']];
const LANG=(()=>{const l=localStorage.getItem('lang');return LANGS.some(x=>x[0]===l)?l:'en'})();
function setLang(l){localStorage.setItem('lang',l);location.reload()}
const langSeg=()=>`<div class="seg thm lng" data-noi18n>${LANGS.map(([k,n])=>`<button class="${LANG===k?'on':''}" data-lang="${k}" aria-pressed="${LANG===k}">${n}</button>`).join('')}</div>`;
const i18n=(()=>{
  const exact=new Map(),pats=[],col=LANG==='ur'?1:2;
  const norm=s=>s.replace(/\s+/g,' ').trim();
  const edge=/^([^\p{L}\p{N}{(“"]*)([\s\S]*?)([^\p{L}\p{N}}.?!)”"…:%]*)$/u;
  if(LANG!=='en')for(const line of L10N.split('\n')){const p=line.split('|');if(p.length<3)continue;
    const k=norm(p[0]),v=p[col].trim();if(!k||!v)continue;exact.set(k,v);
    if(k.includes('{}')&&k.replace(/\{\}|[^A-Za-z]/g,'').length>=2){const re=new RegExp('^'+k.split('{}').map(x=>x.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&')).join('(.{0,90}?)')+'$');pats.push([re,v,k.replace(/\{\}/g,'').length])}}
  pats.sort((a,b)=>b[2]-a[2]);
  function one(s,depth){
    if(!/[A-Za-z]/.test(s)||depth>4)return s;
    if(exact.has(s))return exact.get(s);
    /* dates such as “Thursday 24 December” or “Wed 23 Dec”: translate the day and month names */
    if(/\d/.test(s)&&/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/.test(s)&&/^([\d ,–-]|(Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*)+$/.test(s))return s.replace(/[A-Za-z]+/g,w=>exact.get(w)||w);
    const [,pre,core,post]=s.match(edge);
    if(core!==s&&core){const t=one(core,depth+1);if(t!==core)return pre+t+post}
    for(const [re,v] of pats){const m=s.match(re);if(!m)continue;let i=1;return v.replace(/\{\}/g,()=>one(m[i++]||'',depth+1))}
    for(const sep of [/( · )/,/( — )/,/(?<=[.!?])( )/]){const parts=s.split(sep);if(parts.length<2)continue;
      const out=parts.map((x,i)=>i%2?x:one(x,depth+1)).join('');if(out!==s)return out}
    return s}
  const T=s=>{if(LANG==='en'||s==null)return s;return String(s).split('\n').map(l=>{const n=norm(l);if(!n)return l;const t=one(n,0);return t===n?l:l.match(/^\s*/)[0]+t+l.match(/\s*$/)[0]}).join('\n')};
  /* Quran, dua and tafsir text, and anything the person typed, is left exactly as it is */
  const SKIP='[lang=ar],[lang=ur]:not(html),[data-noi18n],.ar,.dua-ar,.dua-l,.dua-u,.qar,.qur,.qen,.tft,textarea,script,style,svg';
  const ATTR=['aria-label','placeholder','title'];
  function text(n){const v=n.nodeValue;if(v===n._t||!n.parentElement||n.parentElement.closest(SKIP))return;let t=T(v);
    /* right-to-left: keep times and time ranges in their own order */
    if(LANG==='ur')t=t.replace(/(?<!\u2066)\d{1,2}(:\d{2}){1,2}(\s?[AP]M)?(\s?–\s?\d{1,2}(:\d{2}){1,2}(\s?[AP]M)?)?/g,'\u2066$&\u2069');
    if(t!==v){n._t=t;n.nodeValue=t}}
  function attrs(e){for(const a of ATTR){const v=e.getAttribute(a);if(v){const t=T(v);if(t!==v)e.setAttribute(a,t)}}}
  function walk(n){if(n.nodeType===3){text(n);return}if(n.nodeType!==1||n.matches(SKIP))return;attrs(n);for(const c of n.childNodes)walk(c)}
  if(LANG!=='en'){
    document.documentElement.lang=LANG==='ur'?'ur':'ur-Latn';
    if(LANG==='ur')document.documentElement.dir='rtl';
    for(const f of ['alert','confirm','prompt']){const o=window[f].bind(window);window[f]=(m,...r)=>o(T(m),...r)}
    new MutationObserver(list=>{for(const m of list){if(m.type==='characterData')text(m.target);else if(m.type==='attributes'){if(!m.target.closest(SKIP))attrs(m.target)}else m.addedNodes.forEach(walk)}})
      .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
    walk(document.body)}
  return{T,exact}})();
const T=i18n.T;
document.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLang(b.dataset.lang)},true);
