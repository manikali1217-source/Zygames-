/* =====================================================================
   Zygames - ADS (AdsGram + Monetag + RichAds)
   index.html me wallet.js (aur notify.js) ke BAAD load karo:
     <script src="ads.js?v=2"></script>
   ===================================================================== */

/* ================= SETTINGS ================= */
const AG_COIN  = 'int-62552';     /* Coin Task  (AdsGram interstitial block, isliye int- prefix) */
const AG_TOKEN = '62553';         /* Token Task (AdsGram rewarded) */
const AG_TASK  = 'task-62554';    /* Gem Task   (AdsGram Task format) */
const AG_WIN   = 'int-62556';     /* game win ad (AdsGram) */

const COIN_AD_REWARD   = 5;       /* 1 ad = kitne coin */
const TOKEN_AD_REWARD  = 10;      /* 1 ad = kitne game token */
const TOKEN_ADS_BATCH  = 5;       /* itne ads ke baad cooldown */
const GEM_TASKS_BATCH  = 3;       /* itne tasks complete = reward (pehle 10 tha) */
const GEM_REWARD       = 30;      /* 3 tasks = 30 gem */
const GEM_TOKEN_REWARD = 10;      /* 3 tasks = 10 game token */
const SURVEY_ADS       = 2;       /* Monetag in-app: kitne ads */
const SURVEY_MIN_SEC   = 10;      /* isse kam time me wapas aaya to reward nahi */
const SURVEY_COINS     = 10;      /* har valid ad par coin */
const CD = {                      /* cooldown (ms) */
  coin: 10 * 60e3,
  token: 60 * 60e3,
  gem: 3 * 60 * 60e3,
  survey: 60 * 60e3,
  gemgap: 60 * 1000          /* 1 task poora hone ke baad agla task kam se kam 1 minute baad */
};

/* ================= HELPERS ================= */
const cdLeft = k => Math.max(0, ((ST.cdUntil && ST.cdUntil[k]) || 0) - Date.now());
const setCd = k => { ST.cdUntil = ST.cdUntil || {}; ST.cdUntil[k] = Date.now() + CD[k]; };
const fmtT = ms => {
  const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
};
const rf = () => { refresh(); document.querySelectorAll('.vt').forEach(e => e.textContent = ST.tokens); };
const rerenderTrophy = () => { if (cur !== 'trophy') return; const t = $('scr').scrollTop; go('trophy'); $('scr').scrollTop = t; };

document.head.insertAdjacentHTML('beforeend', `<style>
adsgram-task{display:block;margin-top:calc(8*var(--u))}
.gt{margin:calc(4*var(--u)) 0 calc(10*var(--u));padding:calc(10*var(--u));border-radius:calc(14*var(--u));background:#1b1847;border:1px solid #372c85}
</style>`);

/* ================= RICHADS (Telegram SDK) =================
   SDK index.html me load hota hai aur wahin initialize hota hai (pubId 997172, appId 9762).
   Yahan sirf ad dikhane ke functions hain. Har call try/catch me hai, taaki RichAds na chale to app na ruke. */
const RA_GAP = 45e3;                 /* do RichAds ke beech kam se kam itna gap (ms) */
let raLast = 0;
function raCtl() { return window.TelegramAdsController || null; }
function raCall(name) {
  const c = raCtl();
  if (!c || typeof c[name] !== 'function') return false;
  try { c[name](); return true; } catch (e) { console.warn('richads ' + name, e); return false; }
}
/* kind: 'banner' | 'video' | 'push' */
function showRich(kind) {
  if (Date.now() - raLast < RA_GAP) return false;
  const fn = kind === 'video' ? 'triggerInterstitialVideo' : kind === 'push' ? 'triggerNativeNotification' : 'triggerInterstitialBanner';
  const ok = raCall(fn);
  if (ok) raLast = Date.now();
  return ok;
}
/* app khulne ke kuch der baad ek halka push-style RichAds (har session me ek baar) */
let raBoot = false;
function richBoot() {
  if (raBoot || !raCtl()) return;
  raBoot = true;
  setTimeout(() => showRich('push'), 8000);
}
setTimeout(richBoot, 1500);

/* ================= ADSGRAM (rewarded / interstitial) ================= */
const AGC = {};
/* Reward block = sirf number (62553). Interstitial block = "int-" prefix (int-62552).
   Galat prefix ka error aaye to code khud doosra try karta hai aur sahi wala yaad rakhta hai. */
const AGK = 'ag_ids';
let AGM = {}; try { AGM = JSON.parse(localStorage.getItem(AGK)) || {}; } catch (e) {}
const swapId = b => b.startsWith('int-') ? b.slice(4) : 'int-' + b;
function agRun(blockId) {
  try { AGC[blockId] = AGC[blockId] || window.Adsgram.init({ blockId }); }
  catch (e) { return Promise.reject({ description: String(e && e.message || e) }); }
  return AGC[blockId].show();
}
async function agShow(base) {
  if (!window.Adsgram) { toast('Ad not loaded'); return false; }
  const first = AGM[base] || base;
  try { const r = await agRun(first); return !!(r && r.done); }
  catch (e) {
    const msg = String((e && (e.description || e.message)) || '');
    if (/prefix|block type|start with|starts with|int-/i.test(msg)) {
      const alt = swapId(first);
      try {
        const r = await agRun(alt);
        AGM[base] = alt; try { localStorage.setItem(AGK, JSON.stringify(AGM)); } catch (_) {}
        return !!(r && r.done);
      } catch (e2) { toast((e2 && e2.description) || 'No ad available'); return false; }
    }
    toast(msg || 'No ad available'); return false;
  }
}

/* ================= COIN / TOKEN TASK ================= */
doTask = gate(async function (id) {
  if (id === 'gem' || adBusy) return;
  if (cdLeft(id) > 0) return toast('Wait ' + fmtT(cdLeft(id)));
  adBusy = true;
  const ok = await agShow(id === 'coin' ? AG_COIN : AG_TOKEN);
  adBusy = false;
  if (!ok) return;
  if (id === 'coin') {
    ST.coins += COIN_AD_REWARD;                 /* direct: referral "life" me nahi ginta */
    setCd('coin');
    toast('+' + COIN_AD_REWARD + ' coins');
  } else {
    ST.tokens += TOKEN_AD_REWARD;
    ST.tkN = (Number(ST.tkN) || 0) + 1;
    toast('+' + TOKEN_AD_REWARD + ' game tokens');
    if (ST.tkN >= TOKEN_ADS_BATCH) { ST.tkN = 0; setCd('token'); }
  }
  save(); rf(); rerenderTrophy();
  setTimeout(() => showRich('banner'), 1200);    /* task ke baad RichAds bhi */
});
getToken = function () { return doTask('token'); };

/* ================= GEM TASK (AdsGram Task format) ================= */
let gemRetry = null;
function mountGemTask() {
  clearTimeout(gemRetry);
  const box = $('gtask');
  if (!box || cdLeft('gem') > 0 || cdLeft('gemgap') > 0) return;
  if (!customElements.get('adsgram-task')) { gemRetry = setTimeout(mountGemTask, 2000); return; }
  box.innerHTML = `<adsgram-task data-block-id="${AG_TASK}" data-debug="false">
    <span slot="reward">Task</span><div slot="button">Go</div><div slot="claim">Claim</div><div slot="done">Done</div></adsgram-task>`;
  const el = box.firstElementChild;
  const none = () => {
    box.innerHTML = '<div class="gt"><small>No task right now. It will appear automatically...</small></div>';
    gemRetry = setTimeout(() => { if (cur === 'trophy') mountGemTask(); }, 30000);
  };
  el.addEventListener('onBannerNotFound', none);
  el.addEventListener('onError', none);
  el.addEventListener('onTooLongSession', none);
  let got = false;
  el.addEventListener('reward', () => {
    if (got) return; got = true;               /* ek task = ek hi reward */
    ST.gemN = (Number(ST.gemN) || 0) + 1;
    if (ST.gemN >= GEM_TASKS_BATCH) {
      ST.gemN = 0; ST.gems += GEM_REWARD; ST.tokens += GEM_TOKEN_REWARD; setCd('gem');
      toast('+' + GEM_REWARD + ' gem, +' + GEM_TOKEN_REWARD + ' token');
    } else { setCd('gemgap'); toast('Task ' + ST.gemN + '/' + GEM_TASKS_BATCH + ' done. Next task in 1 min'); }
    save(); rf(); rerenderTrophy();
  });
}

/* ================= LEADERBOARD PAGE ================= */
V.trophy = () => {
  const bals = [['coin', ST.coins, 'Coin'], ['gem', ST.gems, 'Gem'], ['telegram', ST.tokens, 'Token']];
  const btn = (k, oc) => cdLeft(k) > 0 ? `<span class="tag" data-cd="${k}">${fmtT(cdLeft(k))}</span>` : pbtn('Watch Ad', oc);
  const row = (icon, title, sub, right) => `<div class="ms"><span class="mi">${A(icon, 34)}</span><div class="mm"><b>${title}</b><div>${sub}</div></div>${right}</div>`;
  return `<div class="rt">${back()}<h2>Leaderboard</h2></div>
${feedHtml()}
<div class="bals">${bals.map(([i, v, l]) => `<div>${A(i, 30)}<b>${v}</b><small>${l}</small></div>`).join('')}<div><i class="xp">XP</i><b>${ST.xp}</b><small>XP</small></div></div>
<div class="sh"><span class="st">Daily Tasks</span></div>
${row('gem', 'Gem Task', `+${GEM_REWARD} ${A('gem', 16)} +${GEM_TOKEN_REWARD} ${A('telegram', 16)} • ${Number(ST.gemN) || 0}/${GEM_TASKS_BATCH} tasks`,
    cdLeft('gem') > 0 ? `<span class="tag" data-cd="gem">${fmtT(cdLeft('gem'))}</span>` : '')}
${cdLeft('gem') > 0 ? '' : cdLeft('gemgap') > 0
  ? `<div class="gt"><small>Next task in <b data-cd="gemgap">${fmtT(cdLeft('gemgap'))}</b></small></div>`
  : '<div id="gtask"></div>'}
${row('coin', 'Coin Task', `+${COIN_AD_REWARD} ${A('coin', 16)} per ad`, btn('coin', "doTask('coin')"))}
${row('telegram', 'Token Task', `+${TOKEN_AD_REWARD} ${A('telegram', 16)} per ad • ${Number(ST.tkN) || 0}/${TOKEN_ADS_BATCH} ads`, btn('token', "doTask('token')"))}`;
};
const goAds = go;
go = function (v) { goAds(v); if (v === 'trophy') mountGemTask(); };

/* cooldown timer: har second */
setInterval(() => {
  if (cur !== 'trophy') return;
  let ended = false;
  document.querySelectorAll('[data-cd]').forEach(e => {
    const l = cdLeft(e.dataset.cd);
    if (l <= 0) ended = true; else e.textContent = fmtT(l);
  });
  if (ended) rerenderTrophy();
}, 1000);

/* ================= GAME PLAY: token zaroori ================= */
const playTok = play;
play = function (id) {
  if (!ready) return toast('Connecting... ' + connError);
  if (live || adBusy) return;
  if (!LIST.find(x => x.id === id)) return;
  if ((Number(ST.tokens) || 0) < 1) return toast('Need 1 game token. Watch ads in Leaderboard');
  ST.tokens--; save(); rf();
  playTok(id);
};

/* ================= WIN PAR AD (Monetag / AdsGram / RichAds baari-baari) ================= */
const endGameAds = endGame;
endGame = function (won) {
  const w = live;
  endGameAds(won);
  if (won && w && Date.now() - w.t >= MIN_PLAY_SEC * 1000) setTimeout(winAd, 700);
};
async function winAd() {
  if (adBusy) return;
  adBusy = true;
  ST.winAd = (Number(ST.winAd) || 0) + 1; save();
  try {
    const k = ST.winAd % 3;
    if (k === 1) { if (typeof show_12379360 === 'function') await show_12379360(); }   /* 1,4,7.. Monetag */
    else if (k === 2) await agShow(AG_WIN);                                            /* 2,5,8.. AdsGram */
    else if (!showRich('banner')) await agShow(AG_WIN);                                /* 3,6,9.. RichAds (na chale to AdsGram) */
  } catch (e) { console.warn('win ad', e); }
  adBusy = false;
}

/* ================= SURVEY QUEST = Monetag In-App Interstitial ================= */
/* Monetag in-app ads ka per-ad callback nahi hota. Isliye ad khulne par app
   background/hidden hota hai (visibility / Telegram deactivated) aur wapas aane tak ka time naapte hain. */
let SVY = null;
const svOut = () => { if (SVY && !SVY.h) SVY.h = Date.now(); };
const svIn = () => {
  if (!SVY || !SVY.h) return;
  const dur = Date.now() - SVY.h; SVY.h = 0;
  SVY.n++;
  if (dur >= SURVEY_MIN_SEC * 1000) { ST.coins += SURVEY_COINS; toast('+' + SURVEY_COINS + ' coins'); }
  else toast('Ad closed under ' + SURVEY_MIN_SEC + 's: no reward');
  save(); rf();
  if (SVY.n >= SURVEY_ADS) { clearTimeout(SVY.t); SVY = null; setCd('survey'); save(); toast('Done! Next ads in 1 hour'); }
};
document.addEventListener('visibilitychange', () => document.hidden ? svOut() : svIn());
try { if (TG && TG.onEvent) { TG.onEvent('deactivated', svOut); TG.onEvent('activated', svIn); } } catch (e) {}

function startSurvey() {
  if (!ready) return toast('Connecting... ' + connError);
  if (SVY) return toast('Ads running...');
  if (cdLeft('survey') > 0) return toast('Next ads in ' + fmtT(cdLeft('survey')));
  if (typeof show_12379360 !== 'function') return toast('Ad not loaded');
  SVY = { n: 0, h: 0, t: setTimeout(() => { SVY = null; }, 6 * 60e3) };   /* 6 min me ads na aaye to session band */
  try {
    show_12379360({ type: 'inApp', inAppSettings: { frequency: SURVEY_ADS, capping: 0.1, interval: 30, timeout: 5, everyPage: false } });
    toast('Ads will start in 5 sec');
  } catch (e) { clearTimeout(SVY.t); SVY = null; toast('Ad failed'); }
}
const questGoAds = questGo;
questGo = function (id) { if (id === 'q2') return startSurvey(); questGoAds(id); };

/* ================= RETRY (game ke andar dobara khelna) = 1 token ================= */
const retryBase = retryGame;
let lastRetry = 0;
retryGame = function (f) {
  if (!live) return;
  if (Date.now() - lastRetry < 800) return;               /* game ne double message bheja to ek hi baar token kate */
  if ((Number(ST.tokens) || 0) < 1) { toast('Need 1 game token'); endGame(false); return; }
  lastRetry = Date.now();
  ST.tokens--; save(); rf();
  retryBase(f);                                           /* ab game ko 'retry-ok' jata hai (updated tokens ke saath) */
};
