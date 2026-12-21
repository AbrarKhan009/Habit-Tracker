/* a11y: spoken state for toggles and tabs, focus handling and Escape for pop-up sheets */
function a11y(){
  document.querySelectorAll('.seg button,.segtab button,.chips .chip,.chip').forEach(b=>{if(!b.hasAttribute('aria-pressed')&&!b.hasAttribute('role'))b.setAttribute('aria-pressed',b.classList.contains('on')||b.classList.contains('sel')?'true':'false')});
  document.querySelectorAll('.tabs [data-tab]').forEach(b=>b.setAttribute('aria-current',b.classList.contains('on')?'page':'false'))}
let shPrev=null;
function shFocus(m){shPrev=document.activeElement;const h=m.querySelector('h3'),sh=m.firstElementChild;if(h&&sh&&!sh.hasAttribute('aria-label'))sh.setAttribute('aria-label',h.textContent.slice(0,80));
  const f=m.querySelector('button,[href],input,select,textarea');if(f)f.focus({preventScroll:true})}
function shRestore(){const p=shPrev;shPrev=null;if(p&&document.body.contains(p))try{p.focus({preventScroll:true})}catch(e){}}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('tbfs')){tbFullShow(false);e.preventDefault();return}const m=[...document.querySelectorAll('.modal,#bdgm')].pop();if(!m)return;
  if(m.id==='gsh')shClose();else{if(m.id==='whym')askWhy=null;m.remove()}e.preventDefault()});
