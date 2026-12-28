/* history-settings: see README, 'Project structure' */
function vHistory(){
  const first=new Date(calY,calM,1),days=new Date(calY,calM+1,0).getDate(),off=(first.getDay()+6)%7,t=today(),ps=act();
  let cells='';for(let i=0;i<off;i++)cells+='<span></span>';
  for(let d=1;d<=days;d++){const k=ymd(new Date(calY,calM,d)),fut=k>t,sc=fut?0:ps.filter(p=>st(k,p.i)==='p').length/ps.length,f=sc>=.99?3:sc>=.6?2:sc>0?1:0;
    const dots=ps.map(p=>{const s=st(k,p.i);return `<i class="${s!=='-'?s:k<t?'u':''}"></i>`}).join('');
    cells+=`<button data-pick="${k}" class="h${f} ${k===t?'today':''} ${k===hSel?'sel':''}" ${fut?'disabled':''} aria-label="${d} ${MON[calM]}, ${Math.round(sc*100)}% prayed"><span class="d">${d}</span><span class="dots">${dots}</span></button>`}
  const nowM=new Date(),atNow=calY===nowM.getFullYear()&&calM===nowM.getMonth();
  return `<div class="dnav"><button class="ib" data-mon="-1" aria-label="Previous month">‹</button><div class="lbl"><b>${MON[calM]} ${calY}</b><small>Tap a day to see its namaz</small></div><button class="ib" data-mon="1" aria-label="Next month" ${atNow?'disabled':''}>›</button></div>
  <div class="cal hcal">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div>
  <div class="legend"><span><i class="h1"></i>Some prayed</span><span><i class="h2"></i>Most prayed</span><span><i class="h3"></i>All prayed ✓</span><span><i class="lm"></i>Missed</span><span><i class="lu"></i>Not marked</span></div>
  ${hSel?dayReport(hSel):''}
  ${whyCard()}
  ${weekTable(hSel)}`}
function vSettings(){
  return `<p class="sub">Account, prayer times, reminders and backups.</p>
  ${accCard()}
  <div class="card"><h3>Language</h3>${langSeg()}</div>
  <div class="card"><h3>Theme</h3><div class="seg thm">${[['light','☀️ Light'],['dark','🌙 Dark'],['auto','📱 Phone']].map(([k,l])=>`<button class="${(S.theme||'light')===k?'on':''}" data-theme="${k}" aria-pressed="${(S.theme||'light')===k}">${l}</button>`).join('')}</div></div>
  <div class="card"><h3>Prayer times</h3><p>Times are calculated on the phone from your location.</p>${citySel()}<button class="btn ghost" style="width:100%;margin-top:8px" data-geo>📍 Use my location (GPS)</button>
  
  <div style="margin-top:14px">${methSel()}${mmSel()}${adjSel()}</div>
  <div class="tog" style="margin-top:14px"><div><b>Safety margins</b><p style="margin:0">Fajr ends 8 min before sunrise, Maghrib starts 5 min after sunset — like mosque timetables.</p></div><button class="sw ${S.safe?'on':''}" data-safe role="switch" aria-checked="${S.safe}" aria-label="Safety margins"></button></div></div>
  <div class="card obl"><h3>Athan &amp; alerts</h3><p>Choose how each prayer alerts you. Tap a label to hear it.</p>${pmRows()}<h3 style="margin-top:16px">Athan sound</h3>${athPick()}</div>
  <div class="card"><div class="tog"><div><h3>Menstrual Mode</h3><p style="margin:0">For sisters: prayers are excused during your period, prayer alerts pause, and a period calendar helps you track it.</p></div><button class="sw pk ${S.mn.show?'on':''}" data-mnshow role="switch" aria-checked="${S.mn.show}" aria-label="Show Menstrual Mode"></button></div>${S.mn.show?'<button class="btn ghost" style="width:100%;margin-top:12px" data-tab="period">Open period calendar</button>':''}</div>
  <div class="card"><div class="tog"><div><h3>Count Witr</h3><p style="margin:0">Track Witr as a 6th prayer (Hanafi: wajib).</p></div><button class="sw ${S.witr?'on':''}" data-witr role="switch" aria-checked="${S.witr}" aria-label="Count Witr"></button></div></div>
  <div class="card"><h3>Older missed prayers</h3><p>If you missed prayers before you started using this app, enter how many of each. They are added to your qaza total.</p>
  <div class="grid2">${act().map(p=>`<label class="f">${p.n}<input type="number" inputmode="numeric" min="0" data-back="${p.k}" value="${S.backlog[p.k]||''}" placeholder="0"></label>`).join('')}</div></div>
  <div class="card"><h3>Reminders</h3><p>${CAP?'Notifications on this phone. They keep working when the app is closed.':'Reminders work in the Android app.'}</p>
  <div class="tog"><b>All reminders</b><button class="sw ${S.rem.on?'on':''}" data-rem="on" role="switch" aria-checked="${S.rem.on}" aria-label="All reminders"></button></div>
  ${S.rem.on?`<div class="tog rr"><div><b>Prayer start</b><p style="margin:0">When each prayer time begins</p></div><button class="sw ${S.rem.start?'on':''}" data-rem="start" role="switch" aria-checked="${S.rem.start}" aria-label="Prayer start"></button></div>
  <div class="tog rr"><div><b>Qaza warning</b><p style="margin:0">Only if not marked prayed</p></div><button class="sw ${S.rem.warn?'on':''}" data-rem="warn" role="switch" aria-checked="${S.rem.warn}" aria-label="Qaza warning"></button></div>
  ${S.rem.warn?`<label class="f rr">Warn me before qaza<select id="warnMin">${[15,30,45,60].map(m=>`<option value="${m}" ${m===S.rem.warnMin?'selected':''}>${m} minutes before</option>`).join('')}</select></label>`:''}
  ${[['mark','Mark your namaz','At 10:00, when earlier days are not marked'],['exOn','Exercise','A daily exercise reminder'],['evOn','Evening check-in','A daily reminder to mark your day'],['goals','Daily goals','At the time you set for each goal'],['week','Weekly review','Sunday at 20:00'],['nudge','Remind again after 2 hours','If the task is still not done']].map(([k,l,d])=>`<div class="tog rr"><div><b>${l}</b><p style="margin:0">${d}</p></div><button class="sw ${S.rem[k]?'on':''}" data-rem="${k}" role="switch" aria-checked="${!!S.rem[k]}" aria-label="${l}"></button></div>${!S.rem[k]?'':k==='exOn'?`<label class="f rr">Time<input type="time" data-rt="ex" value="${S.rem.ex}"></label>`:k==='evOn'?`<label class="f rr">Time<input type="time" data-rt="ev" value="${S.rem.ev}"></label>`:k==='goals'?`<div class="grid2 rr">${S.hab.map(h=>`<label class="f">${esc(h.n)}<input type="time" data-rt="${h.id}" value="${S.rem.t[h.id]||''}"></label>`).join('')}</div>`:''}`).join('')}`:''}
  <div class="actions" style="margin-top:12px"><button class="btn ghost" data-test>Send a test reminder</button></div></div>
  <div class="card"><h3>Backup</h3><p>Copy a backup and keep it somewhere safe, for example in your notes or email.</p>
  <div class="actions"><button class="btn" data-copy>Copy backup</button></div>
  <p style="margin:14px 0 8px">To restore, paste a backup here:</p><textarea id="rest" placeholder="Paste backup text"></textarea>
  <div class="actions" style="margin-top:10px"><button class="btn ${confirmRestore?'warn':'ghost'}" data-restore>${confirmRestore?'Tap again to replace all data':'Restore backup'}</button></div></div>
  <div class="card"><h3>Start over</h3><p>Deletes all history and counts.</p><button class="btn ghost" data-reset>Reset all data</button></div>
  ${fixUndoCard()}
  <div class="card"><div class="tog"><div><h3>Anonymous usage statistics</h3><p style="margin:0">Counts installs and daily use. No names or personal data are sent.</p></div><button class="sw ${statsOff()?'':'on'}" data-stats role="switch" aria-checked="${!statsOff()}" aria-label="Anonymous usage statistics"></button></div></div>
  <p class="sect">About</p>
  <div class="card ab">
    <div class="abr abh"><div><b>Azan: Prayer Times &amp; Dua</b><small>Namaz, qaza, duas and daily habits</small></div></div>
    <div class="abr">${athCredits()}</div>
    <div class="abr"><b>App version</b><span>${APPV} (${APPCODE})</span></div>
    <div class="abr"><b>Prayer times</b><span>${esc(getLoc().n)} · ${S.asrH?'Hanafi':'Shafi'} · ${CMD()[0].replace(/ \(.*\)/,'')}</span></div>
    <div class="abr"><b>Days tracked</b><span>${(n=>n+(n===1?' day':' days'))(new Set([...Object.keys(S.days),...Object.keys(S.hd),...Object.keys(S.xw),...Object.keys(S.sd)]).size)}</span></div>
    <button class="btn ghost abup" data-updchk>Check for updates</button><p class="ver" id="updst"></p>
    <div class="abr"><b>Contact</b><a href="mailto:engr.abrar096@gmail.com">engr.abrar096@gmail.com</a></div>
    <div class="abr"><div><b>Developer</b><small>Muhammad Abrar Khan</small></div><a class="abl" href="https://www.linkedin.com/in/abrar-khan-35b456b0" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2zM8 19H5V9.5h3V19zM6.5 8.2a1.7 1.7 0 1 1 0-3.5 1.7 1.7 0 0 1 0 3.5zM19 19h-3v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V19h-3V9.5h2.9v1.3h.04a3.2 3.2 0 0 1 2.9-1.6c3 0 3.6 2 3.6 4.6V19z"/></svg> LinkedIn</a></div>
    <div class="abr"><div><b>Privacy</b><small>What is stored and why</small></div><a class="abl" href="https://abrarkhan009.github.io/Habit-Tracker/privacy.html" rel="noopener">Read</a></div>
    <div class="abr"><div><b>Source code</b><small>Open source on GitHub</small></div><a class="abl" href="https://github.com/AbrarKhan009/Habit-Tracker" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg> GitHub</a></div>
  </div>
  <p class="made">Made with <span aria-label="love">❤️</span> in Chemnitz</p>`}
