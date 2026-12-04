/* =====================================================================
   Zygames - Wallet, Withdrawal, Convert, Game Token, Ads + REAL REFERRAL
   index.html ke main <script> ke BAAD load hota hai.
   (Ye poori file purani wallet.js ki jagah rakho. referral.js ki ab zarurat nahi.)
   ===================================================================== */

/* ================= SETTINGS (yahan se badlo) ================= */
let COINS_PER_XP = 200;          /* 100 coin = 0.5 XP */
let GEMS_PER_XP  = 50;           /* 50 gem = 1 XP */
let XP_INR       = 1;            /* 1 XP = ₹1 */
let MIN_INR      = 10;           /* UPI / Bank minimum */
let MIN_USDT_INR = 500;          /* USDT minimum: network fee zyada hoti hai */
let USDT_RATE    = 98;           /* 1 USDT = ₹98 (aap set karo, margin ke saath) */
const WIN_COINS    = { easy: 2, medium: 3, hard: 4 };  /* games.js me level:'easy' likho */
let MIN_PLAY_SEC = 10;           /* isse jaldi "win" aaye to reward nahi */
let MAX_TOKEN_ADS = 30;          /* ek din me maximum token ads */
const AD_DEMO      = true;         /* true = nakli test ad (kamai ₹0) */
const BOT_LINK     = 'https://t.me/Zygames_bot';   /* BotFather me Mini App "Main App" set hona chahiye */
const REF_NEED_COINS = 200;      /* dost ko itne coin (games/spin se) collect karne padenge tab invite valid */
const REF_PERCENT    = 4;        /* invite valid hone par inviter ko is % ka reward */
const REF_BONUS      = Math.floor(REF_NEED_COINS * REF_PERCENT / 100);   /* 200 ka 4% = 8 coin */

/* purane bade rewards ghata diye, warna loss hota */
SPIN_PRIZES.splice(0, SPIN_PRIZES.length, 1, 0, 2, 3, 1, 5, 2, 1);
[20, 400, 1000].forEach((r, i) => { REF_REWARDS[i].r = r; });
let STREAK_COINS = 10;
const QUEST_COINS = { q1: 10, q2: 20, q4: 5 };

/* naye user ke default */
Object.assign(ST, { coins: 0, xp: 0, tokens: 0, adDay: '', adCount: 0 });
const lvlOf = g => WIN_COINS[g.level] ? g.level : 'easy';
/* game jeetne par reward: admin me Win coins (rc) khali ho to level wala coin, Win gems (rg) default 0 */
const applyReward = g => {
  g.coins = (g.rc != null && g.rc !== '') ? Number(g.rc) : WIN_COINS[lvlOf(g)];
  g.gems  = Number(g.rg) || 0;
};
LIST.forEach(applyReward);

/* ================= STYLE ================= */
document.head.insertAdjacentHTML('beforeend', `<style>
.tk{display:flex;align-items:center;justify-content:space-between;margin-top:calc(12*var(--u));padding:calc(9*var(--u)) calc(12*var(--u));border-radius:calc(14*var(--u));background:#1b1847;border:1px solid #372c85;font-size:calc(13*var(--u));font-weight:600}
.wc{margin-top:calc(14*var(--u));padding:calc(16*var(--u));border-radius:calc(18*var(--u));background:linear-gradient(180deg,#1d1a4c,#15133a);border:1px solid #372c85}
.wc h4{font-size:calc(15*var(--u));margin-bottom:calc(10*var(--u))}
.wc small{color:var(--mut);font-size:calc(12*var(--u));line-height:1.5;display:block}
.wbig{font-size:calc(34*var(--u));font-weight:800}
.tabs{display:flex;gap:calc(8*var(--u));margin-bottom:calc(10*var(--u))}
.tabs button,.am button{flex:1;padding:calc(9*var(--u)) 0;border-radius:calc(10*var(--u));border:1px solid #372c85;background:rgba(255,255,255,.04);color:#cfc8ff;font-weight:600;font-size:calc(12.5*var(--u))}
.tabs button.on{background:linear-gradient(180deg,var(--pu1),var(--pu2));color:#fff;border-color:transparent}
.am{display:flex;gap:calc(8*var(--u));margin-top:calc(8*var(--u))}
.inp{width:100%;margin-top:calc(8*var(--u));padding:calc(12*var(--u));border-radius:calc(10*var(--u));border:1px solid #372c85;background:#0f0d2b;color:#fff;font-family:inherit;font-size:16px}
.ln{display:flex;justify-content:space-between;gap:10px;padding:calc(9*var(--u)) 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:calc(13*var(--u));text-align:left}
.ln span:last-child{text-align:right;word-break:break-all}
.bals{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(8*var(--u));margin-top:calc(16*var(--u))}
.bals>div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:calc(10*var(--u)) 2px;border-radius:calc(14*var(--u));background:#1b1847;border:1px solid #372c85}
.bals .xp{width:calc(30*var(--u));height:calc(30*var(--u))}
.bals small{color:var(--mut);font-size:calc(11*var(--u))}
.st-pending{color:#ffc24a}.st-paid{color:#2be07d}.st-rejected{color:#ff6b7a}
</style>`);

/* ================= ADS =================
   Return: true = ad poora dekha, false = band kiya / ad nahi mila.
   Asli ad network yahan jodo (AD_DEMO=false karke). */
function showAd(type) {
  if (!AD_DEMO) { toast('Ad not available'); return Promise.resolve(false); }
  return new Promise(done => {
    const m = document.createElement('div');
    m.className = 'md'; m.style.zIndex = 90;
    let s = 5, t;
    m.innerHTML = `<div class="sp"><button class="x">✕</button><h3>TEST AD</h3><p id="adt"></p></div>`;
    $('app').appendChild(m);
    const end = ok => { clearInterval(t); m.remove(); done(ok); };
    const paint = () => { m.querySelector('#adt').textContent = s + ' sec...'; };
    paint();
    m.querySelector('.x').onclick = () => end(false);
    t = setInterval(() => { if (--s <= 0) end(true); else paint(); }, 1000);
  });
}

/* ================= GAME TOKEN ================= */
let adBusy = false;
async function getToken() {
  if (adBusy) return;
  const today = new Date().toDateString();
  if (ST.adDay !== today) { ST.adDay = today; ST.adCount = 0; }
  if (ST.adCount >= MAX_TOKEN_ADS) return toast('Daily limit reached');
  adBusy = true;
  const ok = await showAd('rewarded');
  adBusy = false;
  if (!ok) return;
  ST.tokens++; ST.adCount++; save();
  toast('+1 game token');
  document.querySelectorAll('.vt').forEach(e => e.textContent = ST.tokens);
}
const tokenBar = () => `<div class="tk"><span style="display:flex;align-items:center;gap:8px">${A('telegram', 22)}Game Token: <b class="vt">${ST.tokens}</b></span>${pbtn('Watch Ad +1', 'getToken()')}</div>`;

/* ================= PLAY / WIN / LOSE ================= */
let live = null;
function play(id) {
  const g = LIST.find(x => x.id === id);
  if (!g || live || adBusy) return;
  live = { g, t: Date.now() };
  const o = document.createElement('div'); o.id = 'gm'; o.className = 'gmo';
  o.innerHTML = `<div class="gb"><button class="bk" onclick="closeGame()">${A('back', 18)}</button><span>${g.name}</span><span style="margin-left:auto;display:flex;align-items:center;gap:6px">Win: +${g.coins} ${A('coin', 16)}${g.gems ? ` +${g.gems} ${A('gem', 16)}` : ''}</span></div><iframe src="${g.url}${g.url.includes('?') ? '&' : '?'}tokens=${ST.tokens}" allow="autoplay;fullscreen"></iframe>`;
  $('app').appendChild(o);
}
function endGame(won) {
  if (!live) return;
  const { g, t } = live; live = null;
  const o = $('gm'); if (o) o.remove();
  go(cur);
  if (!won) return;
  if (Date.now() - t < MIN_PLAY_SEC * 1000) return toast('Too fast: no reward');
  addCoins(g.coins);
  if (g.gems) { ST.gems = (Number(ST.gems) || 0) + g.gems; save(); refresh(); }
  toast('+' + g.coins + ' coins' + (g.gems ? ' +' + g.gems + ' gems' : ''));
}
function closeGame() { endGame(false); }   /* beech me chhodna = haar */
/* haar ke baad game ke andar hi dobara khelna (ab free) */
function retryGame(f) {
  if (!live) return;
  live.t = Date.now();
  f.contentWindow.postMessage({ ws: 'retry-ok', tokens: ST.tokens }, '*');
}
/* Game se bhejo: jeet -> {ws:'complete'}   haar -> {ws:'lose'} ya {ws:'exit'}   dobara -> {ws:'retry'} */
addEventListener('message', e => {
  const d = e.data, f = document.querySelector('#gm iframe');
  if (!d || !f || f.contentWindow !== e.source) return;
  if (d.ws === 'complete') endGame(true);
  if (d.ws === 'lose' || d.ws === 'exit') endGame(false);
  if (d.ws === 'retry') retryGame(f);
});

/* ================= SPIN (ad ke baad) ================= */
const spinNow = doSpin;
doSpin = async function () {
  if (adBusy || spinning || ST.spin === new Date().toDateString()) return;
  adBusy = true;
  const ok = await showAd('rewarded');
  adBusy = false;
  if (ok && $('spm')) spinNow();
};

/* ================= STREAK ================= */
function dailyCheck() {
  BAL.forEach(k => { base[k] = Number(ST[k]) || 0; });
  ST.xp = Number(ST.xp) || 0; ST.tokens = Number(ST.tokens) || 0; ST.adCount = Number(ST.adCount) || 0;
  const t = new Date().toDateString();
  if (ST.lastDay === t) return;
  const y = new Date(Date.now() - 864e5).toDateString();
  ST.streak = ST.lastDay === y ? (ST.streak || 0) + 1 : 1; ST.lastDay = t;
  if (ST.streak % 7 === 0) { ST.coins += STREAK_COINS; setTimeout(() => toast('Streak bonus +' + STREAK_COINS + ' coin'), 700); }
  save();
}

/* ================= POPUP ================= */
function sheet(title, body, okText, onOk) {
  const m = document.createElement('div'); m.className = 'md';
  m.innerHTML = `<div class="sp"><button class="x">✕</button><h3>${title}</h3>${body}<button class="pb big" style="margin-top:16px"><span>${okText}</span></button></div>`;
  $('app').appendChild(m);
  m.querySelector('.x').onclick = () => m.remove();
  m.querySelector('.pb').onclick = () => { m.remove(); onOk(); };
}

/* ================= CONVERT ================= */
function convert(kind) {
  const coin = kind === 'coins';
  const unit = coin ? 100 : GEMS_PER_XP;                 /* ek step */
  const per = coin ? unit / COINS_PER_XP : 1;            /* ek step ka XP */
  const have = Number(ST[kind]) || 0, steps = Math.floor(have / unit);
  const name = coin ? 'coin' : 'gem';
  if (!steps) return toast(`Need ${unit} ${name}`);
  const use = steps * unit, get = steps * per;
  sheet('Convert', `<p>${use} ${name} → <b>${get} XP</b> (₹${get * XP_INR})</p>`, 'Convert', () => {
    if (ST[kind] < use) return;
    ST[kind] -= use; ST.xp += get; save(); refresh(); go(cur);
    toast('+' + get + ' XP');
  });
}

/* ================= WITHDRAW PAGE ================= */
let method = 'upi', net = 'TRC20', sending = false;
const minFor = () => method === 'usdt' ? MIN_USDT_INR : MIN_INR;
const field = (id, ph, mode = 'text') => `<input class="inp" id="${id}" placeholder="${ph}" inputmode="${mode}" autocomplete="off">`;
function redeemNow() { go('wallet'); }

V.wallet = () => `<div class="rt"><button class="bk" onclick="go('redeem')">${A('back', 18)}</button><h2>Withdraw</h2></div>
<div class="wc"><small>Withdrawable Balance</small><div class="wbig">₹${(ST.xp * XP_INR).toFixed(2)}</div><small>${ST.xp} XP • ≈ ${(ST.xp * XP_INR / USDT_RATE).toFixed(2)} USDT</small></div>
<div class="wc"><h4>Convert to XP</h4>
 <div class="ln"><span>${ST.coins} coin<small>100 coin = ${100 / COINS_PER_XP} XP</small></span>${pbtn('Convert', "convert('coins')")}</div>
 <div class="ln"><span>${ST.gems} gem<small>${GEMS_PER_XP} gem = 1 XP</small></span>${pbtn('Convert', "convert('gems')")}</div></div>
<div class="wc"><h4>Payment Method</h4>
 <div class="tabs">${[['upi', '₹ UPI'], ['bank', '₹ Bank'], ['usdt', 'USDT']].map(([k, l]) => `<button class="${method === k ? 'on' : ''}" onclick="method='${k}';go('wallet')">${l}</button>`).join('')}</div>
 ${method === 'upi' ? field('f1', 'UPI ID (name@bank)') : ''}
 ${method === 'bank' ? field('f1', 'Account holder name') + field('f2', 'Account number', 'numeric') + field('f3', 'IFSC code') : ''}
 ${method === 'usdt' ? `<div class="tabs">${['TRC20', 'BEP20'].map(n => `<button class="${net === n ? 'on' : ''}" onclick="net='${n}';go('wallet')">${n}</button>`).join('')}</div>` + field('f1', net + ' wallet address') : ''}
 ${field('amt', `Amount ₹ (minimum ${minFor()})`, 'numeric')}
 <div class="am">${[...new Set([minFor(), minFor() * 2, minFor() * 5])].map(a => `<button onclick="$('amt').value=${a}">₹${a}</button>`).join('')}</div>
 <button class="pb big" style="margin-top:14px" onclick="askWithdraw()"><span>Withdraw</span></button>
 <small style="margin-top:10px">${method === 'usdt' ? `Rate: 1 USDT = ₹${USDT_RATE}. Wrong address = money lost.` : 'Paid after review.'}</small></div>`;
V.history = () => `<div class="rt"><button class="bk" onclick="go('redeem')">${A('back', 18)}</button><h2>History</h2></div>
<div class="wc"><div id="hist"><small>Loading...</small></div></div>`;

function askWithdraw() {
  const v = id => ($(id) ? $(id).value.trim() : '');
  const amt = Number(v('amt'));
  let to;
  if (method === 'upi') {
    if (!/^[\w.\-]{2,}@[a-zA-Z][a-zA-Z0-9]+$/.test(v('f1'))) return toast('Invalid UPI ID');
    to = { upi: v('f1') };
  } else if (method === 'bank') {
    const ifsc = v('f3').toUpperCase();
    if (v('f1').length < 3) return toast('Enter name');
    if (!/^\d{9,18}$/.test(v('f2'))) return toast('Invalid account number');
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return toast('Invalid IFSC');
    to = { name: v('f1'), account: v('f2'), ifsc };
  } else {
    const re = net === 'TRC20' ? /^T[1-9A-HJ-NP-Za-km-z]{33}$/ : /^0x[a-fA-F0-9]{40}$/;
    if (!re.test(v('f1'))) return toast('Invalid ' + net + ' address');
    to = { network: net, address: v('f1') };
  }
  if (!Number.isInteger(amt) || amt < minFor()) return toast('Minimum ₹' + minFor());
  if (amt > ST.xp * XP_INR) return toast('Low balance');
  if (!DB || !UID) return toast('No internet');
  const usdt = method === 'usdt' ? Number((amt / USDT_RATE).toFixed(2)) : null;
  const rows = Object.values(to).map(x => String(x).replace(/[<>&"]/g, '')).join('<br>');
  sheet('Confirm', `<div class="ln"><span>Amount</span><span>₹${amt}${usdt ? ` (${usdt} USDT)` : ''}</span></div><div class="ln"><span>To</span><span>${rows}</span></div>`,
    'Confirm', () => sendWithdraw({ method, to, amount: amt / XP_INR, inr: amt, usdt }));
}

async function sendWithdraw(req) {
  if (sending) return;
  sending = true;
  try {
    const uref = DB.collection('users').doc(UID), wref = DB.collection('withdrawals').doc();
    clearTimeout(_st);
    await flush();
    const left = await DB.runTransaction(async t => {
      const xp = Number((await t.get(uref)).data().xp) || 0;
      if (xp < req.amount) throw new Error('balance');
      t.update(uref, { xp: xp - req.amount, lastW: wref.id });
      t.set(wref, { ...req, uid: UID, status: 'pending', at: Date.now() });
      return xp - req.amount;
    });
    ST.xp = base.xp = left;
    toast('Request sent');
    if (cur === 'wallet') go('history');
  } catch (e) {
    console.warn(e); toast('Request failed');
  }
  sending = false;
}

async function loadHistory() {
  const box = () => $('hist');
  if (!DB || !UID) { if (box()) box().innerHTML = `<small>Not connected ${connError}</small>`; return; }
  try {
    const snap = await DB.collection('withdrawals').where('uid', '==', UID).get();
    const list = snap.docs.map(d => d.data()).sort((a, b) => b.at - a.at);
    if (!box()) return;
    box().innerHTML = list.length ? list.map(w => {
      const s = ['pending', 'paid', 'rejected'].includes(w.status) ? w.status : 'pending';
      return `<div class="ln"><span>₹${Number(w.inr)} • ${String(w.method).replace(/[^a-z]/g, '').toUpperCase()}<small>${new Date(w.at).toLocaleDateString('en-IN')}</small></span><span class="st-${s}">${s}</span></div>`;
    }).join('') : '<small>No withdrawals yet</small>';
  } catch (e) { console.warn(e); if (box()) box().innerHTML = '<small>Could not load history</small>'; }
}

/* ================= REDEEM PAGE ke numbers theek karo ================= */
function startRedeemAnim() {
  const e = $('bal'); if (!e) return;
  e.textContent = ST.xp;
  const s = $('scr');
  s.querySelector('.bal .val').textContent = `= ₹${(ST.xp * XP_INR).toFixed(2)} • ${ST.coins} coin • ${ST.gems} gem`;
  s.querySelector('.xr small').textContent = `${lvInfo().to} coin to Level ${lvInfo().lv + 1}`;
  s.querySelector('.qh p').textContent = 'Complete quests and earn coins';
  s.querySelector('.hbtn').onclick = () => go('wallet');
  const cards = s.querySelectorAll('.q');
  QUESTS.forEach((q, i) => {
    if (QUEST_COINS[q.id] && cards[i]) cards[i].querySelector('.rw').innerHTML = `<b>+${QUEST_COINS[q.id]}</b><span>${A('coin', 14)} coin</span>`;
  });
  s.querySelector('.sc.b .big').innerHTML = `+${STREAK_COINS} ${A('coin', 20)}`;
}

/* ================= NAVIGATION ================= */
const baseGo = go;
go = function (v) {
  baseGo(v);
  if (v === 'history') loadHistory();
};

/* ================= LEADERBOARD TASKS (din me ek baar) ================= */
const TASKS = [
  { id: 'gem',   title: 'Gem Task',   ads: 20, n: 30, key: 'gems',   icon: 'gem' },
  { id: 'coin',  title: 'Coin Task',  ads: 10, n: 50, key: 'coins',  icon: 'coin' },
  { id: 'token', title: 'Token Task', ads: 1,  n: 1,  key: 'tokens', icon: 'telegram' }
];
function taskState() {
  const day = new Date().toDateString();
  if (!ST.task || ST.task.day !== day) ST.task = { day, gem: 0, coin: 0, token: 0 };
  return ST.task;
}
async function doTask(id) {
  const x = TASKS.find(t => t.id === id);
  if (!x || adBusy || taskState()[id] >= x.ads) return;
  adBusy = true;
  const ok = await showAd('rewarded');
  adBusy = false;
  if (!ok) return;
  const s = taskState();
  s[id]++;
  if (s[id] === x.ads) { ST[x.key] += x.n; toast(`+${x.n} ${x.id}`); }
  save();
  if (cur === 'trophy') { const top = $('scr').scrollTop; go('trophy'); $('scr').scrollTop = top; }
}
V.trophy = () => {
  const s = taskState();
  const bals = [['coin', ST.coins, 'Coin'], ['gem', ST.gems, 'Gem'], ['telegram', ST.tokens, 'Token']];
  return `<div class="rt">${back()}<h2>Leaderboard</h2></div>
<div class="bals">${bals.map(([i, v, l]) => `<div>${A(i, 30)}<b>${v}</b><small>${l}</small></div>`).join('')}<div><i class="xp">XP</i><b>${ST.xp}</b><small>XP</small></div></div>
<div class="sh"><span class="st">Daily Tasks</span></div>
${TASKS.map(x => `<div class="ms"><span class="mi">${A(x.icon, 34)}</span><div class="mm"><b>${x.title}</b><div>+${x.n} ${A(x.icon, 16)} • ${s[x.id]}/${x.ads} ads</div></div>
${s[x.id] >= x.ads ? '<span class="tag ok">Done</span>' : pbtn('Watch Ad', `doTask('${x.id}')`)}</div>`).join('')}`;
};

/* ================= SAVE: balance me sirf badlav bhejo =================
   Taaki admin ka edit / refund app overwrite na kare. */
const BAL = ['coins', 'gems', 'tokens', 'xp'];
const base = { coins: 0, gems: 0, tokens: 0, xp: 0 };
function flush() {
  if (!DB || !UID) return Promise.resolve();
  const data = { ...ST };
  delete data.banned; delete data.lastW;
  delete data.invited;                       /* invited sirf referrals collection se aata hai, user doc me nahi likhna */
  const sent = {};
  BAL.forEach(k => {
    const d = (Number(ST[k]) || 0) - base[k];
    delete data[k];
    if (d) { data[k] = firebase.firestore.FieldValue.increment(d); sent[k] = d; base[k] += d; }
  });
  return DB.collection('users').doc(UID).set(data, { merge: true }).catch(e => {
    for (const k in sent) base[k] -= sent[k];
    console.warn('save fail', e); throw e;
  });
}
save = function () { if (!DB || !UID) return; clearTimeout(_st); _st = setTimeout(() => flush().catch(() => {}), 1500); };
async function syncUser() {
  if (!DB || !UID) return;
  try {
    const d = (await DB.collection('users').doc(UID).get({ source: 'server' })).data() || {};
    let changed = false;
    BAL.forEach(k => {
      const server = Number(d[k]) || 0;
      if (server !== base[k]) { ST[k] = server + ((Number(ST[k]) || 0) - base[k]); base[k] = server; changed = true; }
    });
    ST.banned = !!d.banned;
    if (changed && (cur === 'wallet' || cur === 'trophy')) baseGo(cur);
  } catch (e) { console.warn(e); }
}

/* ================= ADMIN SETTINGS (public/config) ================= */
async function loadCfg() {
  try {
    const c = (await DB.collection('public').doc('config').get()).data();
    if (c) applyCfg(c);
  } catch (e) { console.warn(e); }
}

/* admin ke game images ko game ke url me ?board=..&white=.. banake jodo */
function gameUrl(g) {
  const q = new URLSearchParams();
  Object.entries(g.img || {}).forEach(([k, v]) => { if (v) q.set(k, v); });
  const s = q.toString();
  return s ? g.url + (g.url.includes('?') ? '&' : '?') + s : g.url;
}
/* loading screen (app + game) ki background image, upar halka dark layer taaki text saaf dikhe */
function setLoadBg(u) {
  const old = document.getElementById('cfg-ld'); if (old) old.remove();
  if (!u || !/^https?:\/\//.test(u)) return;
  document.head.insertAdjacentHTML('beforeend', `<style id="cfg-ld">.ld,.gld{background:linear-gradient(rgba(11,9,32,.3),rgba(11,9,32,.55)),url("${encodeURI(u)}") center/cover no-repeat,#0b0920}</style>`);
}

function applyCfg(c) {
  const num = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);
  COINS_PER_XP = num(c.coinsPerXp, 0) || COINS_PER_XP;
  GEMS_PER_XP = num(c.gemsPerXp, 0) || GEMS_PER_XP;
  MIN_INR = num(c.minInr, MIN_INR); MIN_USDT_INR = num(c.minUsdtInr, MIN_USDT_INR);
  USDT_RATE = num(c.usdtRate, 0) || USDT_RATE;
  MIN_PLAY_SEC = num(c.minPlaySec, MIN_PLAY_SEC); MAX_TOKEN_ADS = num(c.maxTokenAds, MAX_TOKEN_ADS);
  STREAK_COINS = num(c.streakCoins, STREAK_COINS);
  Object.assign(WIN_COINS, c.winCoins);
  /* app ka naam ab sirf index.html (APP_A / APP_B) se aata hai, admin config se nahi */
  if (c.spin && c.spin.length === 8) SPIN_PRIZES.splice(0, 8, ...c.spin);
  (c.refs || []).forEach((r, i) => { if (REF_REWARDS[i]) Object.assign(REF_REWARDS[i], { n: r.n, r: r.r, t: `Invite ${r.n} friends` }); });
  (c.tasks || []).forEach((t, i) => { if (TASKS[i]) { TASKS[i].ads = t.ads || TASKS[i].ads; TASKS[i].n = num(t.n, TASKS[i].n); } });
  if (c.games && c.games.length) LIST.splice(0, LIST.length, ...c.games.filter(g => !g.off).map(g => ({ ...g, thumb: g.image || '', url: gameUrl(g) })));
  LIST.forEach(applyReward);
  setLoadBg(c.loadBg);
  if (c.banner) document.head.insertAdjacentHTML('beforeend', `<style>.bn{background:url("${encodeURI(c.banner)}") center/cover no-repeat}.bn .fox{display:none}</style>`);
}

/* ================= ASLI PAYOUT FEED (sirf admin ke Paid kiye hue) ================= */
let payouts = [], payAt = 0;
const clean = v => String(v).replace(/[<>&"']/g, '');
/* Recent Payouts: cards side se aate rehte hain (ticker), neeche list nahi banti */
document.head.insertAdjacentHTML('beforeend', `<style>
.pw{overflow:hidden;padding-bottom:calc(14*var(--u))}
.ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:calc(12*var(--u))}
.ph h4{margin:0}
.live{display:inline-flex;align-items:center;gap:calc(6*var(--u));font-size:calc(11*var(--u));font-weight:700;letter-spacing:.6px;color:#2be07d;background:rgba(43,224,125,.12);border:1px solid rgba(43,224,125,.35);padding:calc(3*var(--u)) calc(10*var(--u));border-radius:calc(12*var(--u))}
.live i{width:calc(7*var(--u));height:calc(7*var(--u));border-radius:50%;background:#2be07d;animation:ldot 1.4s ease-in-out infinite}
@keyframes ldot{0%{box-shadow:0 0 0 0 rgba(43,224,125,.7)}70%,100%{box-shadow:0 0 0 calc(7*var(--u)) rgba(43,224,125,0)}}
.pt{overflow:hidden;margin:0 calc(-16*var(--u));-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)}
.pk{display:flex;width:max-content;animation:pslide linear infinite;will-change:transform}
.pk:active{animation-play-state:paused}
@keyframes pslide{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.pc{flex:none;display:flex;align-items:center;gap:calc(10*var(--u));margin-right:calc(10*var(--u));padding:calc(9*var(--u)) calc(14*var(--u)) calc(9*var(--u)) calc(9*var(--u));border-radius:calc(16*var(--u));background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid #3a2f8f;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.pa{flex:none;width:calc(36*var(--u));height:calc(36*var(--u));border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:calc(15*var(--u));background:linear-gradient(160deg,#c66bff,#6b1fe0);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}
.pm b{display:block;font-size:calc(13*var(--u));font-weight:600;white-space:nowrap}
.pm small{font-size:calc(11*var(--u))}
.pr{display:flex;align-items:center;gap:calc(5*var(--u));font-weight:800;font-size:calc(15*var(--u));color:#2be07d;white-space:nowrap}
.pr i{font-style:normal;display:grid;place-items:center;width:calc(18*var(--u));height:calc(18*var(--u));border-radius:50%;background:#2be07d;color:#06240f;font-size:calc(11*var(--u));font-weight:900}
@media (prefers-reduced-motion:reduce){.pk{animation:none}.pt{overflow-x:auto;-webkit-mask-image:none;mask-image:none}}
</style>`);
const payCard = p => {
  const nm = clean(p.name || 'User');
  return `<div class="pc"><span class="pa">${(nm.match(/[A-Za-z0-9]/) || ['U'])[0].toUpperCase()}</span><div class="pm"><b>${nm}</b><small>${new Date(p.at).toLocaleDateString('en-IN')}</small></div><span class="pr">₹${Number(p.inr)}<i>✓</i></span></div>`;
};
const feedHtml = () => {
  if (!payouts.length) return `<div class="wc"><h4>Recent Payouts</h4><small>No payouts yet</small></div>`;
  let half = payouts.slice(0, 10);
  const src = half;
  while (half.length < 6) half = half.concat(src);          /* kam payout ho to bhi track bhara rahe */
  const cards = half.map(payCard).join('');
  /* cards 2 baar: track -50% khisakta hai to loop bina jhatke ke chalta hai */
  return `<div class="wc pw"><div class="ph"><h4>Recent Payouts</h4><span class="live"><i></i>LIVE</span></div><div class="pt"><div class="pk" style="animation-duration:${half.length * 3.5}s">${cards}${cards}</div></div></div>`;
};
async function loadPayouts() {
  if (!DB || Date.now() - payAt < 300000) return;     /* 5 min me ek baar */
  payAt = Date.now();
  try {
    payouts = ((await DB.collection('public').doc('payouts').get()).data() || {}).list || [];
    if (cur === 'trophy') go('trophy');
  } catch (e) { console.warn(e); }
}
const baseTrophy = V.trophy;
V.trophy = () => baseTrophy().replace('<div class="bals">', feedHtml() + '<div class="bals">');

/* ================= LIVE HISTORY: ghoomta loader -> ✅ ================= */
let stopHist = null;
function watchHistory() {
  if (stopHist) { stopHist(); stopHist = null; }
  const box = () => $('hist');
  if (!DB || !UID) { if (box()) box().innerHTML = '<small>Offline</small>'; return; }
  const seen = {};
  stopHist = DB.collection('withdrawals').where('uid', '==', UID).onSnapshot(snap => {
    let changed = false;
    const list = snap.docs.map(d => {
      const w = d.data();
      if (seen[d.id] && seen[d.id] !== w.status) changed = true;
      seen[d.id] = w.status; return w;
    }).sort((a, b) => b.at - a.at);
    if (changed) syncUser();
    if (!box()) return;
    box().innerHTML = list.length ? list.map(w => {
      const icon = w.status === 'paid' ? '<i class="mark">✅</i>' : w.status === 'rejected' ? '<i class="mark">❌</i>' : '<i class="spin"></i>';
      const label = w.status === 'paid' ? 'Success' : w.status === 'rejected' ? 'Rejected' : 'Processing';
      return `<div class="ln hi"><span>₹${Number(w.inr)} • ${clean(w.method).toUpperCase()}<small>${new Date(w.at).toLocaleDateString('en-IN')} • ${label}</small></span>${icon}</div>`;
    }).join('') : '<small>No withdrawals yet</small>';
  }, e => { console.warn(e); if (box()) box().innerHTML = '<small>Could not load history</small>'; });
}
loadHistory = watchHistory;
document.head.insertAdjacentHTML('beforeend', `<style>
@keyframes turn{to{transform:rotate(360deg)}}
.hi{align-items:center}
.spin{flex:none;width:22px;height:22px;border-radius:50%;border:3px solid rgba(255,194,74,.25);border-top-color:#ffc24a;animation:turn .8s linear infinite}
.mark{font-style:normal;font-size:20px}
</style>`);

const navGo = go;
go = function (v) {
  const moved = v !== cur;
  if (v !== 'history' && stopHist) { stopHist(); stopHist = null; }
  navGo(v);
  if (moved && v === 'trophy') loadPayouts();
  if (moved && (v === 'wallet' || v === 'redeem')) syncUser();
};
const baseRedeem = startRedeemAnim;
startRedeemAnim = function () {
  baseRedeem();
  const h = $('scr').querySelector('.hbtn');
  if (h) h.onclick = () => go('history');
};
const baseAsk = askWithdraw;
askWithdraw = function () { if (ST.banned) return toast('Account blocked'); baseAsk(); };

/* =====================================================================
   REAL REFERRAL SYSTEM (fake invites band)
   - Link: https://t.me/Zygames_bot?startapp=<TelegramID>      (ref_ hata diya)
   - Naya user inviter ke saath referrals/<invitee TG ID> me "pending" save hota hai
   - Dost ki pehli game jeetne par "verified" => tabhi inviter ka count badhta hai
   - Self-invite, duplicate invite, purana user, bot account: sab block
   ===================================================================== */
/* CHANGE 1: link me ab ref_ nahi, sirf ID */
const myRefLink = () => TGU ? `${BOT_LINK}?start=${TGU.id}` : BOT_LINK;

/* refer page me naya Telegram link dikhao */
const baseRefer = V.refer;
V.refer = () => baseRefer().split(refLink()).join(TGU ? myRefLink() : 'Open from Telegram to get your link');

copyLink = function () {
  if (!TGU) return toast('Open the app from Telegram');
  const l = myRefLink();
  (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject())
    .then(() => toast('Link copied'))
    .catch(() => {
      const t = document.createElement('textarea'); t.value = l; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); toast('Link copied'); } catch (e) {} t.remove();
    });
};
shareLink = function () {
  if (!TGU) return toast('Open the app from Telegram');
  const l = myRefLink(), txt = 'Join me on ' + APP_A + APP_B + ' and earn coins!';
  const u = 'https://t.me/share/url?url=' + encodeURIComponent(l) + '&text=' + encodeURIComponent(txt);
  if (TG && TG.openTelegramLink) TG.openTelegramLink(u);
  else if (navigator.share) navigator.share({ title: APP_A + APP_B, text: txt, url: l }).catch(() => {});
  else copyLink();
};
addInvite = function () {};            /* manual/fake invite add band */

let refInit = false;
async function initReferral() {
  if (refInit || !DB || !UID || !TGU || TGU.is_bot) return;
  refInit = true;
  const me = String(TGU.id);
  try {
    const rref = DB.collection('referrals').doc(me);       /* doc id = invitee TG ID => ek user ka sirf ek inviter */
    const sp = (TG.initDataUnsafe && TG.initDataUnsafe.start_param) || '';
    /* CHANGE 2: naya link (6959062335) aur purana link (ref_6959062335) dono chalenge */
    const m = /^(?:ref_)?(\d{4,15})$/.exec(sp);
    const snap = await rref.get();
    const isNew = !ST.joinedAt && !ST.earned && (Number(ST.coins) || 0) === 0;   /* purana user refer nahi ho sakta */
    if (!snap.exists && m && m[1] !== me && isNew) {                              /* self-invite block */
      await rref.set({ inviter: m[1], invitee: me, uid: UID, status: 'pending', at: Date.now(),
        name: (tgName() || TGU.username || 'User').slice(0, 40) });
    }
    if (!ST.joinedAt) { ST.joinedAt = Date.now(); save(); }
    await refreshInvited();
  } catch (e) { refInit = false; console.warn('ref init', e); }
}

/* Dost (invitee) jab games/spin se REF_NEED_COINS coin collect kar le, tab invite "verified" hota hai */
let refVerified = false;
async function verifyReferral() {
  if (refVerified || !DB || !TGU) return;
  refVerified = true;
  try {
    const rref = DB.collection('referrals').doc(String(TGU.id));
    const s = await rref.get();
    if (s.exists && s.data().status === 'pending') {
      await rref.update({ status: 'verified', verifiedAt: Date.now() });
      toast('Invite complete! Your friend got reward');
    }
  } catch (e) { refVerified = false; console.warn('verify', e); }
}

/* sirf games/spin ke coins gine jate hain (ad task / streak ke nahi), taaki farming na ho */
const bAddCoins = addCoins;
let noLife = false;                       /* mission reward / invite bonus "life" me nahi ginte */
const bClaim = claimRef;
claimRef = function (i) { noLife = true; try { bClaim(i); } finally { noLife = false; } };
addCoins = function (n) {
  bAddCoins(n);
  if (n > 0 && !noLife) {
    ST.life = (Number(ST.life) || 0) + n; save();
    if (ST.life >= REF_NEED_COINS) verifyReferral();
  }
};

/* Inviter: verified invites ginta hai aur har naye verified invite par 4% (8 coin) ek baar deta hai */
async function refreshInvited() {
  if (!DB || !TGU) return;
  try {
    const q = await DB.collection('referrals').where('inviter', '==', String(TGU.id)).get();
    FRIENDS = q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.at || 0) - (a.at || 0));
    const ok = FRIENDS.filter(f => f.status === 'verified');
    ST.invited = ok.length;                       /* sirf verified (200 coin kamaye) dost */
    ST.refPaid = ST.refPaid || {};
    let fresh = 0;
    ok.forEach(f => { if (!ST.refPaid[f.id]) { ST.refPaid[f.id] = 1; fresh++; } });
    if (fresh) { addCoins0(fresh * REF_BONUS); ST.earned = (Number(ST.earned) || 0) + fresh * REF_BONUS; toast('Invite bonus +' + fresh * REF_BONUS + ' coins'); save(); }
    if (cur === 'refer') go('refer');
  } catch (e) { console.warn('count', e); }
}
/* bonus ko "life" me na ginne ke liye original addCoins */
const addCoins0 = n => bAddCoins(n);

/* Invite kiye hue doston ki list (naam + status) */
let FRIENDS = [];
const bRefer2 = () => {
  const h = V.__refer0();
  const k = h.indexOf('Referral Missions');          /* Referral Missions (0/1, 0/20, 0/50) wala hissa hata do */
  return k < 0 ? h : h.slice(0, h.lastIndexOf('<div class="sh">', k));
};
V.__refer0 = V.refer;
V.refer = () => bRefer2().replace('Invite friends, share your referral link, and earn coins whenever they join.',
  `Share your link. When your friend collects ${REF_NEED_COINS} coins, you earn ${REF_PERCENT}% (${REF_BONUS} coins).`)
  + `<div class="sh"><span class="st">${A('users', 26)}Invited Friends</span></div>
<div class="wc">${FRIENDS.length ? FRIENDS.map(f => {
    const ok = f.status === 'verified';
    return `<div class="ln"><span>${esc(f.name || 'User')}<small>${ok ? 'Reward received' : 'Joined • needs ' + REF_NEED_COINS + ' coins'}</small></span><span class="${ok ? 'st-paid' : 'st-pending'}">${ok ? '✅ Done' : '⏳ Pending'}</span></div>`;
  }).join('') : '<small>No friends yet</small>'}</div>`;

/* purana (fake) invited count jo user document me save tha, hata do. Asli count referrals se aata hai */
const bDaily = dailyCheck;
dailyCheck = function () { ST.invited = 0; bDaily(); initReferral(); };

const bGoRef = go;
go = function (v) {
  const moved = v !== cur;
  bGoRef(v);
  if (moved && v === 'refer') refreshInvited();
};

/* ================= TEZ START: pehle screen, phir Firebase ================= */
let ready = false, connError = '', fbStarted = false;
const CFG_KEY = 'ws_cfg';
loadCfg = async function () {
  try {
    const c = (await DB.collection('public').doc('config').get()).data();
    if (!c) return;
    applyCfg(c);
    try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {}
  } catch (e) { console.warn(e); }
};
/* Firebase library load na hui ho (slow/blocked net) to yahin dobara load karo */
function loadFirebaseLibs() {
  return ['app', 'auth', 'firestore'].reduce((p, n) => p.then(() => new Promise((ok, no) => {
    const sc = document.createElement('script');
    sc.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js';
    sc.onload = ok; sc.onerror = no; document.head.appendChild(sc);
  })), Promise.resolve());
}
async function connect() {
  try {
    if (typeof firebase === 'undefined') {
      try { await loadFirebaseLibs(); } catch (_) { throw { code: 'no-internet' }; }
    }
    if (!fbStarted) {
      if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(firebaseConfig);
      DB = firebase.firestore();
      try { await DB.enablePersistence(); } catch (e) {}
      fbStarted = true;
    }
    const au = firebase.auth();
    let user = await new Promise(r => { const off = au.onAuthStateChanged(x => { off(); r(x); }); });
    if (!user) user = (await au.signInAnonymously()).user;
    const ref = DB.collection('users').doc(user.uid), snap = await ref.get();
    if (snap.exists) Object.assign(ST, snap.data()); else await ref.set(ST);
    UID = user.uid;
    /* Telegram ka naam aur profile photo (sirf Telegram ke andar milta hai) */
    if (TGU) { ST.name = tgName(); ST.photo = TGU.photo_url || ''; ST.tgId = TGU.id; }
    await loadCfg();
    ready = true; connError = '';
    dailyCheck();
    if (!document.querySelector('.md') && !$('gm')) go(cur);
  } catch (e) {
    console.warn(e);
    connError = '(' + (e.code || e.name || 'error') + ')';
    setTimeout(connect, 5000);
  }
}
boot = function () {
  try { const c = JSON.parse(localStorage.getItem(CFG_KEY)); if (c) applyCfg(c); } catch (e) {}
  if (TGU) { ST.name = tgName(); ST.photo = TGU.photo_url || ''; }
  go('home');
  connect();
  /* app loading screen: kam se kam 3.4 sec dikhao, phir fade-out */
  const wait = Math.max(0, 3400 - (performance.now() - (window.__ld0 || 0)));
  setTimeout(() => { const l = $('ld'); if (l) { l.classList.add('out'); setTimeout(() => l.remove(), 600); } }, wait);
};
/* data load hone se pehle balance badalne wale button ruke rahenge */
const gate = fn => function (...args) {
  if (!ready) return toast('Connecting... ' + connError);
  return fn.apply(this, args);
};
play = gate(play); getToken = gate(getToken); doTask = gate(doTask); openSpin = gate(openSpin);
convert = gate(convert); claimRef = gate(claimRef); askWithdraw = gate(askWithdraw);

/* game tap karne par hi load hota hai; tab tak Zygames animated loader, game load hote hi hat jata hai */
const openGame = play;
play = function (id) {
  openGame(id);
  const o = $('gm'), f = o && o.querySelector('iframe');
  if (!f || f.dataset.wait) return;
  f.dataset.wait = 1;
  const l = document.createElement('div');
  l.className = 'gld'; l.id = 'gld';
  l.innerHTML = LDTXT() + '<div class="ldb"><i></i></div>';
  o.appendChild(l);
  try { ZySfx.letters(7); } catch (e) {}              /* loading text ka sound */
  const hide = () => { l.classList.add('out'); setTimeout(() => l.remove(), 450); };
  f.addEventListener('load', () => setTimeout(hide, 300));
  setTimeout(hide, 15000);                           /* safety: 15 sec baad bhi hat jaye */
};

/* images phone me save (sirf https hosting par chalta hai) */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));

boot();
