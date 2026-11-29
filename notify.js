/* =====================================================================
   Zygames - Notifications / Inbox / Reward Box / Support message
   index.html me wallet.js ke BAAD load hota hai:
       <script src="notify.js?v=2"></script>
   Firestore:
     notifs/{id}                 admin -> user ya 'all'  {to,title,body,reward,at}
     users/{uid}/nread/{id}      user ne padh liya
     users/{uid}/nclaims/{id}    reward claim ho gaya (sirf ek baar banta hai)
     messages/{id}               user -> admin message

   FIX: pehle yahan "NB" naam tha, jo index.html ke "const NB" se takraata tha
        (SyntaxError -> poori file band). Ab NBC use hota hai.
   ===================================================================== */

document.head.insertAdjacentHTML('beforeend', `<style>
.bel{position:relative}
.nbdg{position:absolute;top:calc(-5*var(--u));right:calc(-5*var(--u));min-width:calc(18*var(--u));height:calc(18*var(--u));padding:0 calc(4*var(--u));border-radius:calc(9*var(--u));background:#ff3b5c;color:#fff;font-style:normal;font-size:calc(10*var(--u));font-weight:700;display:grid;place-items:center;border:2px solid #14113a}
.nh{display:flex;align-items:center;gap:calc(12*var(--u))}
.nh h2{flex:1;font-size:calc(21*var(--u));font-weight:600}
.nh .pb{padding:calc(6*var(--u)) calc(12*var(--u));font-size:calc(12*var(--u))}
.nsub{color:var(--mut);font-size:calc(12.5*var(--u));margin:calc(10*var(--u)) 0 calc(12*var(--u))}
.nc{position:relative;display:flex;align-items:center;gap:calc(11*var(--u));padding:calc(12*var(--u));margin-top:calc(10*var(--u));border-radius:calc(16*var(--u));background:linear-gradient(180deg,#1a1647,#141238);border:1px solid #2b2461;cursor:pointer;transition:transform .15s}
.nc:active{transform:scale(.98)}
.nc.un{border-color:#7a5af0;background:linear-gradient(180deg,#221c60,#171440)}
.nc.un:after{content:"";position:absolute;top:calc(10*var(--u));right:calc(10*var(--u));width:calc(8*var(--u));height:calc(8*var(--u));border-radius:50%;background:#ff3b5c;box-shadow:0 0 8px #ff3b5c}
.ni{flex:none;width:calc(44*var(--u));height:calc(44*var(--u));border-radius:calc(13*var(--u));display:grid;place-items:center;color:#cbb6ff;background:#241f66;border:1px solid #4a3aa8}
.ni.g{color:#ffd95c;background:linear-gradient(160deg,#4a2a8a,#2a1a66);border-color:#c9a02a}
.nt{flex:1;min-width:0}
.nt b{display:block;font-size:calc(14.5*var(--u));font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:calc(14*var(--u))}
.nt p{font-size:calc(12.5*var(--u));color:#c8c3ee;margin-top:calc(2*var(--u));display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.nt small{display:block;font-size:calc(11*var(--u));color:var(--mut);margin-top:calc(4*var(--u))}
.rcs{display:flex;flex-wrap:wrap;gap:calc(6*var(--u));margin-top:calc(6*var(--u))}
.rc{display:inline-flex;align-items:center;gap:calc(4*var(--u));padding:calc(2*var(--u)) calc(8*var(--u));border-radius:calc(8*var(--u));background:rgba(255,201,40,.12);border:1px solid rgba(255,201,40,.35);font-size:calc(12*var(--u));font-weight:600;color:#ffd95c}
.rc .xp{width:calc(16*var(--u));height:calc(16*var(--u));font-size:calc(6.5*var(--u))}
.nc .pb{flex:none;padding:calc(7*var(--u)) calc(14*var(--u));font-size:calc(13*var(--u))}
.nmsg{white-space:pre-wrap;text-align:left;font-size:calc(14*var(--u));line-height:1.5;color:#e6e0ff;word-break:break-word;margin-bottom:calc(6*var(--u))}
textarea.inp{resize:none;line-height:1.4}
.nbtn{margin-top:calc(10*var(--u))}

/* ===== REWARD BOX ===== */
@keyframes rbfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(-8*var(--u)))}}
@keyframes rbshake{0%,100%{transform:rotate(0)}15%{transform:rotate(-9deg) scale(1.05)}30%{transform:rotate(8deg) scale(1.08)}45%{transform:rotate(-6deg) scale(1.1)}60%{transform:rotate(5deg) scale(1.08)}80%{transform:rotate(-2deg)}}
@keyframes rbspin{to{transform:rotate(360deg)}}
@keyframes rbpop{0%{opacity:0;transform:translateY(calc(30*var(--u))) scale(.3)}60%{opacity:1;transform:translateY(calc(-22*var(--u))) scale(1.15)}100%{opacity:1;transform:translateY(calc(-14*var(--u))) scale(1)}}
@keyframes rbconf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}
@keyframes rbhint{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes rbin{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
.rbx{position:absolute;inset:0;z-index:95;background:radial-gradient(ellipse at 50% 42%,rgba(90,40,190,.55),rgba(8,5,30,.96) 70%);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;animation:rbin .35s ease}
.rb-card{position:relative;width:calc(300*var(--u));text-align:center}
.rb-x{position:absolute;right:calc(-6*var(--u));top:calc(-40*var(--u));width:calc(34*var(--u));height:calc(34*var(--u));border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff}
.rb-card h3{font-size:calc(22*var(--u));font-weight:800;margin-bottom:calc(4*var(--u))}
.rb-card .sb{font-size:calc(12.5*var(--u));color:#c3bdf2;margin-bottom:calc(8*var(--u));padding:0 calc(10*var(--u));display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rb-stage{position:relative;width:calc(230*var(--u));height:calc(230*var(--u));margin:0 auto}
.rb-rays{position:absolute;left:50%;top:50%;width:calc(330*var(--u));height:calc(330*var(--u));margin:calc(-165*var(--u)) 0 0 calc(-165*var(--u));border-radius:50%;opacity:0;transition:opacity .6s;
 background:repeating-conic-gradient(rgba(255,201,40,.42) 0 9deg,transparent 9deg 18deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 66%);mask:radial-gradient(circle,#000 8%,transparent 66%);animation:rbspin 9s linear infinite}
.opened .rb-rays{opacity:1}
.rb-box{position:absolute;left:calc(35*var(--u));bottom:calc(8*var(--u));width:calc(160*var(--u));height:calc(160*var(--u));cursor:pointer;animation:rbfloat 2.4s ease-in-out infinite;filter:drop-shadow(0 0 calc(18*var(--u)) rgba(160,80,255,.7))}
.rb-box.shake{animation:rbshake .55s ease}
.opened .rb-box{animation:none;cursor:default}
.rb-box svg{width:100%;height:100%;overflow:visible}
.rb-lid{transform-box:fill-box;transform-origin:center;transition:transform .8s cubic-bezier(.2,.9,.3,1.25),opacity .8s}
.opened .rb-lid{transform:translate(calc(26*var(--u)),calc(-84*var(--u))) rotate(24deg);opacity:0}
.rb-items{position:absolute;left:0;right:0;top:calc(18*var(--u));display:flex;flex-wrap:wrap;justify-content:center;gap:calc(8*var(--u));opacity:0;z-index:3}
.opened .rb-items{animation:rbpop .75s .3s cubic-bezier(.2,.9,.3,1.2) both}
.rb-it{display:flex;flex-direction:column;align-items:center;gap:calc(2*var(--u));padding:calc(8*var(--u)) calc(12*var(--u));border-radius:calc(14*var(--u));background:rgba(20,14,70,.88);border:1px solid #c9a02a;box-shadow:0 0 calc(14*var(--u)) rgba(255,201,40,.45);font-weight:800;font-size:calc(20*var(--u));color:#ffe27a}
.rb-it small{font-size:calc(10.5*var(--u));font-weight:500;color:#c3bdf2}
.rb-it .xp{width:calc(30*var(--u));height:calc(30*var(--u));font-size:calc(11*var(--u))}
.cf{position:absolute;left:50%;top:44%;width:calc(8*var(--u));height:calc(13*var(--u));background:var(--c);opacity:0;border-radius:2px;z-index:4}
.opened .cf{animation:rbconf 1.3s ease-out forwards;animation-delay:calc(var(--d)*1ms)}
.rb-hint{font-size:calc(12.5*var(--u));color:#ffd95c;margin:calc(4*var(--u)) 0 calc(12*var(--u));animation:rbhint 1.4s ease-in-out infinite;min-height:calc(18*var(--u))}
.opened .rb-hint{animation:none;color:#2be07d}
</style>`);

/* ---------- state ---------- */
/* NOTE: NB ka naam NBC kiya (index.html me const NB already hai) */
let NA = [], NBC = [], READ = {}, CLAIMED = {}, NOTIFS = [];
let ntab = 'inbox', nInit = false, nDone = false, nSeen = {}, claimBusy = false;
const NL = { a: 0, b: 0, r: 0, c: 0 };

const clampR = r => {
  const o = {};
  ['coins', 'gems', 'tokens', 'xp'].forEach(k => {
    const v = Math.floor(Number(r && r[k]) || 0);
    if (v > 0) o[k] = Math.min(v, 1000000);
  });
  return o;
};
const hasR = n => Object.keys(clampR(n.reward)).length > 0;
const ago = t => {
  if (!t) return '';
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
  return new Date(t).toLocaleDateString('en-IN');
};
const rIcon = { coins: ['coin', 'Coins'], gems: ['gem', 'Gems'], tokens: ['telegram', 'Tokens'] };
const rChips = r => {
  r = clampR(r);
  return Object.keys(r).map(k => k === 'xp'
    ? `<span class="rc"><i class="xp">XP</i>${r[k]}</span>`
    : `<span class="rc">${A(rIcon[k][0], 16)}${r[k]}</span>`).join('');
};
const unreadCount = () => NOTIFS.filter(n => !READ[n.id] || (hasR(n) && !CLAIMED[n.id])).length;

/* ---------- bell badge ---------- */
function paintBadge() {
  const c = unreadCount();
  document.querySelectorAll('.bel').forEach(b => {
    let d = b.querySelector('.nbdg');
    if (!c) { if (d) d.remove(); return; }
    if (!d) { d = document.createElement('i'); d.className = 'nbdg'; b.appendChild(d); }
    d.textContent = c > 9 ? '9+' : c;
  });
}

/* ---------- Firestore listeners ---------- */
function startNotif() {
  if (nInit || !DB || !UID) return;
  nInit = true;
  const u = DB.collection('users').doc(UID);
  const ok = (k, fn) => s => { fn(s); NL[k] = 1; mergeN(); };
  const bad = k => e => {
    console.warn('notif', k, e);
    toast('Notif error: ' + (e && e.code ? e.code : k));   /* permission-denied yahin dikhega */
    NL[k] = 1; mergeN();
  };
  const docs = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  DB.collection('notifs').where('to', '==', UID).onSnapshot(ok('a', s => { NA = docs(s); }), bad('a'));
  DB.collection('notifs').where('to', '==', 'all').onSnapshot(ok('b', s => { NBC = docs(s); }), bad('b'));
  u.collection('nread').onSnapshot(ok('r', s => { READ = {}; s.docs.forEach(d => { READ[d.id] = 1; }); }), bad('r'));
  u.collection('nclaims').onSnapshot(ok('c', s => { CLAIMED = {}; s.docs.forEach(d => { CLAIMED[d.id] = 1; }); }), bad('c'));
}
function mergeN() {
  const m = {};
  NA.concat(NBC).forEach(n => { m[n.id] = n; });
  NOTIFS = Object.values(m).sort((a, b) => (b.at || 0) - (a.at || 0));
  if (!(NL.a && NL.b && NL.r && NL.c)) return;
  if (!nDone) {                                   /* pehli baar: purane sab "dekhe hue" maan lo, unclaimed reward popup dikhao */
    nDone = true;
    NOTIFS.forEach(n => { nSeen[n.id] = 1; });
    const first = NOTIFS.find(n => hasR(n) && !CLAIMED[n.id]);
    if (first) setTimeout(() => { if (!busyUI()) openReward(first.id); }, Math.max(1200, 3900 - performance.now()));
  } else {
    NOTIFS.forEach(n => {
      if (nSeen[n.id]) return;
      nSeen[n.id] = 1;
      toast('New message: ' + (n.title || 'Notification'));
      if (hasR(n) && !CLAIMED[n.id] && !busyUI()) setTimeout(() => { if (!busyUI()) openReward(n.id); }, 600);
    });
  }
  paintBadge();
  const l = $('nlist');
  if (l && cur === 'notif' && ntab === 'inbox') l.innerHTML = listHtml();
}
const busyUI = () => !!document.querySelector('.md,.rbx,#gm');

/* ---------- Notification page ---------- */
const nItem = n => {
  const un = !READ[n.id], hr = hasR(n), cl = !!CLAIMED[n.id];
  return `<div class="nc${un ? ' un' : ''}" onclick="openNotif('${n.id}')"><span class="ni${hr ? ' g' : ''}">${SV(hr ? 'gift' : 'bell', 22)}</span>
<div class="nt"><b>${esc(n.title || 'Message')}</b><p>${esc(n.body || '')}</p>${hr ? `<div class="rcs">${rChips(n.reward)}</div>` : ''}<small>${ago(n.at)}</small></div>
${hr ? (cl ? '<span class="tag ok">Claimed</span>' : `<button class="pb" onclick="event.stopPropagation();openReward('${n.id}')"><span>Claim</span></button>`) : ''}</div>`;
};
const listHtml = () => NOTIFS.length ? NOTIFS.map(nItem).join('') : '<div class="empty" style="margin-top:14px">No notifications yet.</div>';
const supportHtml = () => `<div class="wc"><h4>Message to Admin</h4>
<textarea class="inp" id="smsg" rows="4" maxlength="500" placeholder="Write your message..."></textarea>
<div class="nbtn">${pbtn('Send Message', 'sendSupport()', 'big')}</div>
<small style="margin-top:8px">Admin will reply here in your inbox.</small></div>
<div class="wc"><h4>Your messages</h4><div id="mym"><small>Loading...</small></div></div>`;

V.notif = () => `<div class="nh"><button class="bk" onclick="go('redeem')">${A('back', 18)}</button><h2>Notifications</h2>${pbtn('Read all', 'markAll()')}</div>
<div class="nsub">Messages and rewards from Zygames</div>
<div class="tabs"><button class="${ntab === 'inbox' ? 'on' : ''}" onclick="setNtab('inbox')">Inbox${unreadCount() ? ' (' + unreadCount() + ')' : ''}</button><button class="${ntab === 'support' ? 'on' : ''}" onclick="setNtab('support')">Contact Admin</button></div>
${ntab === 'inbox' ? `<div id="nlist">${listHtml()}</div>` : supportHtml()}`;
function setNtab(t) { ntab = t; go('notif'); }

/* ---------- read / detail ---------- */
function markRead(id) {
  if (READ[id] || !DB || !UID) return;
  READ[id] = 1; paintBadge();
  DB.collection('users').doc(UID).collection('nread').doc(id).set({ at: Date.now() }).catch(e => console.warn(e));
}
function markAll() {
  const un = NOTIFS.filter(n => !READ[n.id]);
  if (!un.length) return toast('All read');
  const b = DB.batch(), u = DB.collection('users').doc(UID).collection('nread');
  un.forEach(n => { b.set(u.doc(n.id), { at: Date.now() }); READ[n.id] = 1; });
  b.commit().catch(e => console.warn(e));
  paintBadge(); go('notif');
}
function openNotif(id) {
  const n = NOTIFS.find(x => x.id === id); if (!n) return;
  markRead(id);
  const canClaim = hasR(n) && !CLAIMED[id];
  const l = $('nlist'); if (l) l.innerHTML = listHtml();
  sheet(esc(n.title || 'Message'),
    `<div class="nmsg">${esc(n.body || '')}</div>${hasR(n) ? `<div class="rcs" style="justify-content:center">${rChips(n.reward)}</div>` : ''}<small style="margin-top:8px;color:var(--mut)">${ago(n.at)}</small>`,
    canClaim ? 'Open Reward' : 'OK', () => { if (canClaim) openReward(id); });
}

/* ---------- Claim (sirf ek baar: nclaims doc dobara nahi ban sakta) ---------- */
async function claimNotif(id) {
  const n = NOTIFS.find(x => x.id === id);
  if (!n || !hasR(n) || CLAIMED[id] || claimBusy || !DB || !UID) return false;
  claimBusy = true;
  try {
    await DB.collection('users').doc(UID).collection('nclaims').doc(id).set({ at: Date.now() });
    CLAIMED[id] = 1;
    const r = clampR(n.reward);
    ['coins', 'gems', 'tokens', 'xp'].forEach(k => { if (r[k]) ST[k] = (Number(ST[k]) || 0) + r[k]; });
    save(); refresh();
    document.querySelectorAll('.vt').forEach(e => { e.textContent = ST.tokens; });
    paintBadge();
    const l = $('nlist'); if (l) l.innerHTML = listHtml();
    return true;
  } catch (e) {
    console.warn(e); toast('Already claimed or failed');
    return false;
  } finally { claimBusy = false; }
}

/* ---------- Reward box animation ---------- */
const BOX_SVG = `<svg viewBox="0 0 160 160"><defs>
<linearGradient id="rbA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a95bff"/><stop offset="1" stop-color="#4a1fb0"/></linearGradient>
<linearGradient id="rbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffb800"/></linearGradient></defs>
<ellipse cx="80" cy="152" rx="52" ry="7" fill="rgba(0,0,0,.4)"/>
<rect x="28" y="76" width="104" height="72" rx="9" fill="url(#rbA)"/>
<rect x="28" y="76" width="104" height="10" fill="rgba(0,0,0,.18)"/>
<rect x="72" y="76" width="16" height="72" fill="url(#rbB)"/>
<g class="rb-lid"><rect x="20" y="54" width="120" height="28" rx="8" fill="#bd72ff"/><rect x="72" y="54" width="16" height="28" fill="url(#rbB)"/>
<path d="M80 54C62 30 38 36 47 49c6 8 22 5 33 5zM80 54c18-24 42-18 33-5-6 8-22 5-33 5z" fill="url(#rbB)"/><circle cx="80" cy="52" r="8" fill="#ffd95c"/></g></svg>`;

function openReward(id) {
  const n = NOTIFS.find(x => x.id === id);
  if (!n || !hasR(n)) return;
  if (CLAIMED[id]) return toast('Already claimed');
  if (document.querySelector('.rbx')) return;
  markRead(id);
  const r = clampR(n.reward);
  const items = Object.keys(r).map(k => k === 'xp'
    ? `<div class="rb-it"><i class="xp">XP</i><span data-n="${r[k]}">0</span><small>XP</small></div>`
    : `<div class="rb-it">${A(rIcon[k][0], 34)}<span data-n="${r[k]}">0</span><small>${rIcon[k][1]}</small></div>`).join('');
  const cols = ['#ffd95c', '#ff5a7a', '#3fd0ff', '#b46bff', '#2be07d', '#fff'];
  const conf = [...Array(30)].map((_, i) => {
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
    return `<i class="cf" style="--c:${cols[i % 6]};--x:calc(${(Math.cos(a) * d).toFixed(0)}*var(--u));--y:calc(${(Math.sin(a) * d - 40).toFixed(0)}*var(--u));--r:${Math.floor(Math.random() * 720 - 360)}deg;--d:${300 + Math.floor(Math.random() * 400)}"></i>`;
  }).join('');
  const o = document.createElement('div');
  o.className = 'rbx';
  o.innerHTML = `<div class="rb-card"><button class="rb-x">✕</button>
<h3>${esc(n.title || 'You got a reward!')}</h3><div class="sb">${esc(n.body || 'A gift is waiting for you')}</div>
<div class="rb-stage"><div class="rb-rays"></div><div class="rb-box">${BOX_SVG}</div><div class="rb-items">${items}</div>${conf}</div>
<div class="rb-hint">Tap the box to open</div>
<button class="pb big" id="rbc"><span>Tap to open</span></button></div>`;
  $('app').appendChild(o);

  const box = o.querySelector('.rb-box'), btn = o.querySelector('#rbc'), hint = o.querySelector('.rb-hint');
  let opened = false;
  const countUp = () => o.querySelectorAll('[data-n]').forEach(el => {
    const t = +el.dataset.n, t0 = performance.now();
    (function f(now) { const p = Math.min(1, (now - t0) / 900); el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  });
  const open = () => {
    if (opened) return; opened = true;
    box.classList.add('shake');
    try { ZySfx.letters(3); } catch (e) {}
    setTimeout(() => {
      o.classList.add('opened'); hint.textContent = 'Your reward is ready!';
      btn.firstChild.textContent = 'Claim';
      setTimeout(countUp, 450);
    }, 550);
  };
  box.onclick = open;
  btn.onclick = async () => {
    if (!opened) return open();
    btn.disabled = true;
    const ok = await claimNotif(id);
    if (ok) {
      btn.firstChild.textContent = 'Claimed ✓'; toast('Reward added');
      setTimeout(() => o.remove(), 1100);
    } else { btn.disabled = false; }
  };
  o.querySelector('.rb-x').onclick = () => o.remove();
}

/* ---------- User -> Admin message ---------- */
async function sendSupport() {
  if (!DB || !UID) return toast('No internet');
  const el = $('smsg'); if (!el) return;
  const t = el.value.trim();
  if (t.length < 3) return toast('Write a message');
  if (Date.now() - (window._lastMsg || 0) < 30000) return toast('Please wait 30 seconds');
  try {
    await DB.collection('messages').add({
      uid: UID, tgId: TGU ? String(TGU.id) : '', name: String(ST.name || 'Player').slice(0, 40),
      text: t.slice(0, 500), at: Date.now(), seen: false
    });
    window._lastMsg = Date.now(); el.value = ''; toast('Message sent'); loadMyMsgs();
  } catch (e) { console.warn(e); toast('Failed to send'); }
}
async function loadMyMsgs() {
  const box = () => $('mym');
  if (!DB || !UID) { if (box()) box().innerHTML = '<small>Offline</small>'; return; }
  try {
    const s = await DB.collection('messages').where('uid', '==', UID).get();
    const list = s.docs.map(d => d.data()).sort((a, b) => b.at - a.at).slice(0, 5);
    if (box()) box().innerHTML = list.length
      ? list.map(m => `<div class="ln"><span>${esc(m.text)}<small>${ago(m.at)}</small></span></div>`).join('')
      : '<small>No messages yet</small>';
  } catch (e) { console.warn(e); if (box()) box().innerHTML = '<small>Could not load</small>'; }
}

/* ---------- hooks ---------- */
const bRedeemN = startRedeemAnim;
startRedeemAnim = function () {
  bRedeemN();
  const b = $('scr').querySelector('.bel');
  if (b) b.onclick = () => go('notif');            /* bell tap -> notification page */
  paintBadge();
};
const bGoN = go;
go = function (v) {
  bGoN(v);
  if (v === 'notif' && ntab === 'support') loadMyMsgs();
  paintBadge();
};
const nPoll = setInterval(() => {
  if (typeof ready !== 'undefined' && ready && DB && UID) { clearInterval(nPoll); startNotif(); }
}, 400);
