/* ─── THEME ─── */
function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  const btn = document.getElementById('theme-toggle');
  btn.textContent = isLight ? '☀️' : '🌙';
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

function loadTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light') {
    document.body.classList.add('light');
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = '☀️';
  }
}

/* ─── STATE ─── */
const state = {
  loginType: 'bireysel',
  user: {
    name: 'Ömür Sarı',
    username: 'omur',
    email: '',
    gender: 'Erkek',
    team: '',
    coin: 0,     // GPoint — partner discount rewards
    gcoin: 0,    // GCoin  — cosmetics shop
    xp: 0,
    rank: 0,
    level: 'Bronz',
    streak: 0,
    tasksCompleted: 0,
    rewardsUsed: 0,
    taskHistory: [],
    phone: '',
    bio: '',
    instagram: '',
    twitter: '',
    emojiStatus: '',
    profileTheme: 'blue',
    profilePhoto: '',
    cosmetics: { frame: '', card_bg: '', title: '' }
  },
  beta: true,
  currentPage: 'home',
  currentTask: null,
  currentReward: null,
  _cache: {}
};

const CACHE_TTL = 45000; // 45 saniye
function cacheValid(key) {
  const t = state._cache[key];
  return t && (Date.now() - t) < CACHE_TTL;
}
function cacheSet(key) { state._cache[key] = Date.now(); }
function cacheClear(key) { delete state._cache[key]; }

/* ─── BADGE LIST ─── */
const badgeList = [
  { id:'badge-first',    emoji:'🎯', name:'İlk Adım',        req:'İlk görevini tamamla',                     xpReward:50,   check: u => u.tasksCompleted >= 1,   progress: u => ({ cur: Math.min(u.tasksCompleted,1),   max:1     }) },
  { id:'badge-5tasks',   emoji:'💪', name:'Çalışkan',         req:'5 görev tamamla',                          xpReward:100,  check: u => u.tasksCompleted >= 5,   progress: u => ({ cur: Math.min(u.tasksCompleted,5),   max:5     }) },
  { id:'badge-10tasks',  emoji:'🏃', name:'Sporcu',           req:'10 görev tamamla',                         xpReward:200,  check: u => u.tasksCompleted >= 10,  progress: u => ({ cur: Math.min(u.tasksCompleted,10),  max:10    }) },
  { id:'badge-25tasks',  emoji:'🏅', name:'Koşucu',           req:'25 görev tamamla',                         xpReward:400,  check: u => u.tasksCompleted >= 25,  progress: u => ({ cur: Math.min(u.tasksCompleted,25),  max:25    }) },
  { id:'badge-50tasks',  emoji:'🏆', name:'Şampiyon',         req:'50 görev tamamla',                         xpReward:700,  check: u => u.tasksCompleted >= 50,  progress: u => ({ cur: Math.min(u.tasksCompleted,50),  max:50    }) },
  { id:'badge-100tasks', emoji:'👑', name:'Efsanevi Görevci', req:'100 görev tamamla',                        xpReward:1200, check: u => u.tasksCompleted >= 100, progress: u => ({ cur: Math.min(u.tasksCompleted,100), max:100   }) },
  { id:'badge-animal',   emoji:'🐾', name:'Hayvan Dostu',     req:'15 görev tamamla',                         xpReward:250,  check: u => u.tasksCompleted >= 15,  progress: u => ({ cur: Math.min(u.tasksCompleted,15),  max:15    }) },
  { id:'badge-eco',      emoji:'♻️', name:'Çevreci',          req:'20 görev tamamla',                         xpReward:300,  check: u => u.tasksCompleted >= 20,  progress: u => ({ cur: Math.min(u.tasksCompleted,20),  max:20    }) },
  { id:'badge-streak3',  emoji:'🔥', name:'Ateşli',           req:'3 günlük seri yap',                        xpReward:150,  check: u => u.streak >= 3,           progress: u => ({ cur: Math.min(u.streak,3),           max:3     }) },
  { id:'badge-streak7',  emoji:'⚡', name:'Elektrik',         req:'7 günlük seri yap',                        xpReward:400,  check: u => u.streak >= 7,           progress: u => ({ cur: Math.min(u.streak,7),           max:7     }) },
  { id:'badge-streak14', emoji:'🌪️', name:'Fırtına',          req:'14 günlük seri yap',                       xpReward:700,  check: u => u.streak >= 14,          progress: u => ({ cur: Math.min(u.streak,14),          max:14    }) },
  { id:'badge-streak30', emoji:'☄️', name:'Yıldız',           req:'30 günlük seri yap',                       xpReward:1500, check: u => u.streak >= 30,          progress: u => ({ cur: Math.min(u.streak,30),          max:30    }) },
  { id:'badge-social',   emoji:'📱', name:'Sosyal Kelebek',   req:'Sosyal medya hesabı ekle',                 xpReward:50,   check: u => !!(u.instagram||u.twitter), progress: u => ({ cur:(u.instagram||u.twitter)?1:0, max:1  }) },
  { id:'badge-team',     emoji:'⚽', name:'Taraftar',         req:'Favori takımını belirle',                  xpReward:50,   check: u => !!u.team,                progress: u => ({ cur:u.team?1:0,                      max:1     }) },
  { id:'badge-silver',   emoji:'🥈', name:'Gümüş Üye',       req:'Gümüş I seviyeye ulaş (1.000 XP)',        xpReward:0,    check: u => levelRank(u.level) >= levelRank('Gümüş I'),   progress: u => ({ cur:Math.min(u.xp||0,1000),  max:1000  }) },
  { id:'badge-gold',     emoji:'🥇', name:'Altın Üye',        req:'Altın I seviyeye ulaş (4.000 XP)',        xpReward:0,    check: u => levelRank(u.level) >= levelRank('Altın I'),   progress: u => ({ cur:Math.min(u.xp||0,4000),  max:4000  }) },
  { id:'badge-platin',   emoji:'🔷', name:'Platin Üye',       req:'Platin I seviyeye ulaş (10.000 XP)',      xpReward:0,    check: u => levelRank(u.level) >= levelRank('Platin I'),  progress: u => ({ cur:Math.min(u.xp||0,10000), max:10000 }) },
  { id:'badge-diamond',  emoji:'💎', name:'Elmas Üye',        req:'Elmas I seviyeye ulaş (25.000 XP)',       xpReward:0,    check: u => levelRank(u.level) >= levelRank('Elmas I'),   progress: u => ({ cur:Math.min(u.xp||0,25000), max:25000 }) },
  { id:'badge-legend',   emoji:'🌟', name:'Efsane',           req:'Legend I seviyeye ulaş (60.000 XP)',      xpReward:0,    check: u => levelRank(u.level) >= levelRank('Legend I'),  progress: u => ({ cur:Math.min(u.xp||0,60000), max:60000 }) },
  { id:'badge-500coin',  emoji:'🪙', name:'Coin Koleksiyoncusu', req:'500 coin biriktir',                    xpReward:100,  check: u => (u.coin||0) >= 500,      progress: u => ({ cur:Math.min(u.coin||0,500),          max:500   }) },
  { id:'badge-2000coin', emoji:'💰', name:'Zengin',           req:'2000 coin biriktir',                       xpReward:300,  check: u => (u.coin||0) >= 2000,     progress: u => ({ cur:Math.min(u.coin||0,2000),         max:2000  }) },
  { id:'badge-bio',      emoji:'📝', name:'Kendini Anlat',    req:'Profil biyografisi ekle',                  xpReward:50,   check: u => !!(u.bio && u.bio.length > 5), progress: u => ({ cur:(u.bio&&u.bio.length>5)?1:0, max:1 }) },
];

/* ─── AUTH ─── */
const CORP_PIN = '6412';

function selectType(btn, type) {
  if (type === 'kurumsal') {
    showPinGate();
    return;
  }
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.loginType = 'bireysel';
  setLoginMethod('username');
}


function showPinGate() {
  const gate = document.getElementById('pin-gate');
  if (!gate) return;
  gate.style.display = 'flex';
  document.getElementById('pin-error').textContent = '';
  const digits = gate.querySelectorAll('.pin-digit');
  digits.forEach(d => { d.value = ''; });
  digits[0].focus();

  digits.forEach((d, i) => {
    d.oninput = () => {
      d.value = d.value.replace(/\D/g, '').slice(-1);
      if (d.value && i < 3) digits[i + 1].focus();
      if (Array.from(digits).every(x => x.value)) validatePin(digits);
    };
    d.onkeydown = e => {
      if (e.key === 'Backspace' && !d.value && i > 0) digits[i - 1].focus();
    };
  });
}

function validatePin(digits) {
  const pin = Array.from(digits).map(d => d.value).join('');
  if (pin === CORP_PIN) {
    document.getElementById('pin-gate').style.display = 'none';
    document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-type="kurumsal"]').classList.add('active');
    state.loginType = 'kurumsal';
    const id = document.getElementById('login-identifier');
    if (id) id.placeholder = 'Kurumsal kullanıcı adı';
  } else {
    const inputs = document.getElementById('pin-inputs');
    inputs.classList.add('pin-shake');
    document.getElementById('pin-error').textContent = 'Yanlış PIN. Tekrar deneyin.';
    setTimeout(() => {
      inputs.classList.remove('pin-shake');
      digits.forEach(d => { d.value = ''; });
      digits[0].focus();
    }, 500);
  }
}

function cancelPinGate() {
  document.getElementById('pin-gate').style.display = 'none';
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-type="bireysel"]').classList.add('active');
}

function showRegister() {
  document.getElementById('login-panel').classList.remove('active');
  document.getElementById('register-panel').classList.add('active');
}
function showLogin() {
  document.getElementById('register-panel').classList.remove('active');
  document.getElementById('login-panel').classList.add('active');
}

function updateRegisterBtn() {
  const allChecked = ['reg-kvk','reg-terms','reg-privacy'].every(id => document.getElementById(id)?.checked);
  const btn = document.getElementById('reg-submit-btn');
  if (!btn) return;
  btn.disabled = !allChecked;
  btn.style.opacity = allChecked ? '1' : '0.5';
  btn.style.cursor  = allChecked ? '' : 'not-allowed';
}

function showKvkModal() { openModal('modal-kvk'); }
function acceptKvk() {
  const cb = document.getElementById('reg-kvk');
  if (cb) cb.checked = true;
  const errEl = document.getElementById('err-kvk');
  if (errEl) errEl.textContent = '';
  closeModal('modal-kvk');
}

function showTermsModal() { openModal('modal-terms'); }
function acceptTerms() {
  const cb = document.getElementById('reg-terms');
  if (cb) cb.checked = true;
  const errEl = document.getElementById('err-kvk');
  if (errEl) errEl.textContent = '';
  closeModal('modal-terms');
}

function showPrivacyModal() { openModal('modal-privacy'); }
function acceptPrivacy() {
  const cb = document.getElementById('reg-privacy');
  if (cb) cb.checked = true;
  const errEl = document.getElementById('err-kvk');
  if (errEl) errEl.textContent = '';
  closeModal('modal-privacy');
}

async function handleLogin() {
  const identifier = document.getElementById('login-identifier').value.trim();
  const pass       = document.getElementById('login-pass').value;

  clearLoginErrors();

  if (!identifier) { showLoginFieldError('login-err-identifier', 'Kullanıcı adı veya e-posta giriniz'); return; }
  if (!pass)        { showLoginFieldError('login-err-pass', 'Şifre giriniz'); return; }

  // Email mi username mi?
  let email = identifier;
  if (!identifier.includes('@')) {
    // Username → email: Supabase RPC ile (RLS'i atlar)
    const { data: foundEmail, error: rpcErr } = await sb.rpc('find_email_by_username', { p_username: identifier });
    if (rpcErr || !foundEmail) {
      showLoginFieldError('login-err-identifier', 'Kullanıcı bulunamadı');
      return;
    }
    email = foundEmail;
  }

  const btn = document.querySelector('#login-panel .auth-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Giriş yapılıyor…'; }

  try {
    const { user } = await sbLogin(email, pass);
    const [profile, stats] = await Promise.all([sbGetProfile(user.id), sbGetStats(user.id)]);

    if (state.loginType === 'kurumsal' && profile.role !== 'admin') {
      await sbLogout();
      showLoginFieldError('login-err-identifier', 'Bu hesabın kurumsal giriş yetkisi yok');
      if (btn) { btn.disabled = false; btn.textContent = 'Giriş Yap'; }
      return;
    }

    if (profile.is_suspended) {
      await sbLogout();
      // Tam ekran uyarı göster
      showSuspendedScreen();
      if (btn) { btn.disabled = false; btn.textContent = 'Giriş Yap'; }
      return;
    }

    state.user.id             = user.id;
    state.user.email          = user.email;
    state.user.name           = profile.full_name || profile.username || '';
    state.user.username       = profile.username  || '';
    state.user.gender         = profile.gender    || '';
    state.user.team           = profile.team      || '';
    state.user.phone          = profile.phone     || '';
    state.user.bio            = profile.bio       || '';
    state.user.instagram      = profile.instagram || '';
    state.user.twitter        = profile.twitter   || '';
    state.user.emojiStatus    = profile.emoji_status   || '';
    state.user.profileTheme   = profile.profile_theme  || 'blue';
    state.user.profilePhoto   = profile.profile_photo_url || '';
    state.user.friendCode     = profile.friend_code || '';
    state.user.role           = profile.role;
    state.user.coin           = stats.coin;
    state.user.gcoin          = stats.gcoin || 0;
    state.user.xp             = stats.xp;
    state.user.level          = xpToLevel(stats.xp);
    state.user.streak         = stats.streak;
    state.user.tasksCompleted = stats.tasks_completed;
    state.user.rewardsUsed    = stats.rewards_used;
    state.user.claimedRewards = stats.claimed_rewards || [];
    state.user.cosmetics      = profile.equipped_cosmetics || { frame: '', card_bg: '', title: '' };

    // DB'deki level alanıyla karşılaştır (offline/farklı cihaz seviye atlamalarını yakalar)
    const curLevel = state.user.level;
    const dbLevel  = LEVEL_ORDER.includes(stats.level) ? stats.level : 'Bronz I';
    if (dbLevel !== curLevel) {
      if (levelRank(curLevel) > levelRank(dbLevel)) {
        state.pendingLevelUp = curLevel;
      }
      sbUpdateStats(user.id, { level: curLevel }).catch(() => {});
    }

    sessionStorage.setItem('genco_active', '1');
    sessionStorage.setItem('genco_login_type', state.loginType);

    if (profile.role === 'admin' && state.loginType === 'kurumsal') {
      showToast('Kurumsal giriş başarılı. Admin paneline yönlendiriliyorsunuz…');
      setTimeout(() => {
        launchApp();
        goPage('admin');
        const admName = document.getElementById('adm-hero-name');
        if (admName) admName.textContent = state.user.username || state.user.name || 'Admin';
      }, 700);
    } else {
      showToast('Giriş başarılı!');
      setTimeout(() => launchApp(), 700);
    }
  } catch (err) {
    showLoginFieldError('login-err-pass', 'E-posta veya şifre hatalı');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Giriş Yap'; }
  }
}

async function handleRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const pass     = document.getElementById('reg-pass').value;
  const dob      = document.getElementById('reg-dob').value;
  const gender   = document.getElementById('reg-gender').value;
  const school   = document.getElementById('reg-school')?.value || '';
  const faculty  = document.getElementById('reg-faculty')?.value || '';
  const cls      = document.getElementById('reg-class')?.value || '';

  clearAllErrors();

  let ok = true;
  if (!validateName(name))        { showFieldError('err-name','Lütfen geçerli bilgileri giriniz'); ok=false; }
  const ures = validateUsername(username);
  if (ures !== true)              { showFieldError('err-username', ures); ok=false; }
  if (!validateEmail(email))      { showFieldError('err-email','Geçerli bir e-posta giriniz'); ok=false; }
  const pres = validatePassword(pass, username);
  if (pres !== true)              { showFieldError('err-pass', pres); ok=false; }
  if (!validateDOB(dob))          { showFieldError('err-dob','Doğum yılı 1999 - 2013 arasında olmalı'); ok=false; }
  if (!gender)                    { showFieldError('err-gender','Lütfen cinsiyet seçiniz'); ok=false; }
  const kvkOk     = document.getElementById('reg-kvk')?.checked;
  const termsOk   = document.getElementById('reg-terms')?.checked;
  const privacyOk = document.getElementById('reg-privacy')?.checked;
  if (!kvkOk || !termsOk || !privacyOk) {
    showFieldError('err-kvk', 'KVKK, Kullanım Şartları ve Gizlilik Politikası\'nı onaylamanız gerekiyor');
    ok = false;
  }

  if (!ok) return;

  const btn = document.getElementById('reg-submit-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Kaydediliyor…'; btn.style.opacity = '0.7'; btn.style.cursor = 'not-allowed'; }

  try {
    await sbRegister(email, pass, {
      username,
      full_name: name,
      gender,
      team: '',
      dob,
      school: school || '',
      faculty: faculty || '',
      class_year: cls || '',
      role: 'user'
    });
    showToast('Kayıt başarılı! E-postanı doğrula, ardından giriş yapabilirsin.');
    setTimeout(() => showLogin(), 1500);
  } catch (err) {
    if (err.message && err.message.includes('already registered')) {
      showFieldError('err-email', 'Bu e-posta zaten kayıtlı');
    } else {
      showFieldError('err-name', err.message || 'Kayıt sırasında hata oluştu');
    }
  } finally {
    if (btn) { btn.textContent = 'Kayıt Ol'; updateRegisterBtn(); }
  }
}

/* ─── PARTNER ACCORDION ─── */
function togglePartner(btn) {
  const item = btn.closest('.partner-item');
  item.classList.toggle('open');
}

const REMOVED_PARTNERS = ['Prime Alanya Berber', 'Prime Alanya Berberi'];

async function loadPartners() {
  const el = document.getElementById('partners-accordion');
  if (!el) return;
  try {
    const partners = await sbGetPartners();
    const raw  = (partners && partners.length) ? partners : DEFAULT_PARTNERS;
    const list = raw.filter(p => !REMOVED_PARTNERS.includes(p.name));
    el.innerHTML = renderPartnerItems(list);
  } catch (e) {
    console.error('loadPartners hata:', e);
    el.innerHTML = renderPartnerItems(DEFAULT_PARTNERS);
  }
}

/* ─── EVENTS ─── */
async function loadEvents() {
  const el = document.getElementById('home-events-list');
  if (!el) return;
  try {
    const events = await sbGetEvents();
    if (!events || events.length === 0) {
      el.innerHTML = '<div class="events-empty">Henüz etkinlik veya duyuru yok.</div>';
      return;
    }
    el.innerHTML = events.map(ev => {
      const d = new Date(ev.event_date || ev.created_at);
      const day = d.getDate();
      const month = d.toLocaleString('tr-TR', { month: 'short' });
      return `<div class="event-card">
        <div class="event-date-block">
          <div class="event-day">${day}</div>
          <div class="event-month">${month}</div>
        </div>
        <div class="event-body">
          <div class="event-title">${escHtml(ev.title)}</div>
          ${ev.description ? `<div class="event-description">${escHtml(ev.description)}</div>` : ''}
          ${ev.tag ? `<span class="event-tag">${escHtml(ev.tag)}</span>` : ''}
        </div>
      </div>`;
    }).join('');
  } catch(e) {
    el.innerHTML = '<div class="events-empty">Etkinlikler yüklenemedi.</div>';
  }
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

async function launchApp() {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');
  initTopBar();
  startTimer();
  refreshCoinDisplays();
  goPage('home');
  loadTasksAndRender();
  loadRewardsAndRender();
  loadEvents();
  loadPartners();
  // Bildirim dot'unu hemen ve her dakikada güncelle
  updateNotifDot();
  if (state._notifDotInterval) clearInterval(state._notifDotInterval);
  state._notifDotInterval = setInterval(() => {
    if (state.user?.id) updateNotifDot();
  }, 60000);

  // Her 15 saniyede stats'ı tazele
  if (state._statsInterval) clearInterval(state._statsInterval);
  state._statsInterval = setInterval(() => {
    if (state.user?.id && state.currentPage !== 'admin') refreshUserStats();
  }, 15000);

  // Çevrimdışıyken kademe atladıysa animasyonu göster
  if (state.pendingLevelUp) {
    const lvl = state.pendingLevelUp;
    state.pendingLevelUp = null;
    setTimeout(() => showLevelUp(lvl), 1200);
  }

  // Sıralamayı arka planda çek
  sbGetLeaderboard().then(data => {
    const myId = state.user?.id;
    let rank = 0;
    data.forEach((u, i) => { if (u.id === myId) rank = i + 1; });
    if (rank > 0) { state.user.rank = rank; refreshCoinDisplays(); }
  }).catch(() => {});

  // Cuma günü çark butonu
  setTimeout(() => checkFridayWheel(), 800);
}

function refreshCurrentPage() {
  if (!state.user?.id) return;

  // Aktif sayfayı DOM'dan tespit et
  const activePage = document.querySelector('.page.active');
  if (!activePage) return;
  const page = activePage.id.replace('page-', '');

  showToast('Yenileniyor…');

  if (page === 'home') {
    refreshUserStats();
    state._dailyTasksDate = null;
    loadTasksAndRender();
    loadRewardsAndRender();
    loadEvents();
  } else if (page === 'tasks') {
    state._dailyTasksDate = null;
    loadTasksAndRender();
  } else if (page === 'rewards') {
    loadRewardsAndRender();
  } else if (page === 'profile') {
    refreshUserStats().then(() => updateProfileDisplay());
  } else if (page === 'leaderboard') {
    loadLeaderboard();
  } else if (page === 'friends') {
    loadFriendsPage();
  } else if (page === 'notifications') {
    loadNotifications();
  } else if (page === 'task-history') {
    renderTaskHistory();
  }
}

async function refreshUserStats() {
  if (!state.user.id) return;
  try {
    const prevLevel = state.user.level;
    const stats = await sbGetStats(state.user.id);
    state.user.coin           = stats.coin;
    state.user.gcoin          = stats.gcoin || 0;
    state.user.xp             = stats.xp;
    state.user.level          = xpToLevel(stats.xp);
    state.user.streak         = stats.streak;
    state.user.tasksCompleted = stats.tasks_completed;
    state.user.rewardsUsed    = stats.rewards_used;
    state.user.claimedRewards = stats.claimed_rewards || [];
    refreshCoinDisplays();
    if (prevLevel && prevLevel !== state.user.level && levelRank(state.user.level) > levelRank(prevLevel)) {
      sbUpdateStats(state.user.id, { level: state.user.level }).catch(() => {});
      showLevelUp(state.user.level);
    }
  } catch(e) {}
}

const LEVEL_THRESHOLDS = [
  { name:'Bronz I',    xp:0      },
  { name:'Bronz II',   xp:334    },
  { name:'Bronz III',  xp:667    },
  { name:'Gümüş I',   xp:1000   },
  { name:'Gümüş II',  xp:2000   },
  { name:'Gümüş III', xp:3000   },
  { name:'Altın I',   xp:4000   },
  { name:'Altın II',  xp:6000   },
  { name:'Altın III', xp:8000   },
  { name:'Platin I',  xp:10000  },
  { name:'Platin II', xp:15000  },
  { name:'Platin III',xp:20000  },
  { name:'Elmas I',   xp:25000  },
  { name:'Elmas II',  xp:37000  },
  { name:'Elmas III', xp:48000  },
  { name:'Legend I',  xp:60000  },
  { name:'Legend II', xp:80000  },
  { name:'Legend III',xp:100000 },
];
const LEVEL_ORDER = LEVEL_THRESHOLDS.map(t => t.name);
function levelRank(l) { return LEVEL_ORDER.indexOf(l); }
function levelBase(l) { return (l || '').split(' ')[0]; }

function showLevelUp(level) {
  const emojis = { Bronz:'🥉', Gümüş:'🥈', Altın:'🥇', Platin:'🔷', Elmas:'💎', Legend:'🌟' };
  const subs   = {
    Bronz:  'İyi başlangıç! Maceran devam ediyor.',
    Gümüş:  'Harika gidiyorsun, devam et!',
    Altın:  'Ciddi bir oyuncusun artık. Süper!',
    Platin: 'İnanılmaz! Platformun en iyilerinden birisin.',
    Elmas:  'Elit seviye. Çok az kişi buraya ulaşır.',
    Legend: '🌟 Efsane oldun! Platforma adını yazdırdın.'
  };
  const base = levelBase(level);
  const overlay = document.getElementById('levelup-overlay');
  document.getElementById('lu-emoji').textContent = emojis[base] || '⭐';
  document.getElementById('lu-level').textContent = level;
  document.getElementById('lu-sub').textContent   = subs[base] || 'Tebrikler!';

  // Konfeti partikülleri oluştur
  const pc = document.getElementById('lu-particles');
  pc.innerHTML = '';
  const colors = ['#facc15','#818cf8','#7df9c2','#fb923c','#f472b6','#38bdf8'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('span');
    p.className = 'lu-particle';
    p.style.cssText = `
      left:${Math.random()*100}%;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      width:${6+Math.random()*6}px;
      height:${6+Math.random()*6}px;
      animation-delay:${Math.random()*0.8}s;
      animation-duration:${1.2+Math.random()*1}s;
    `;
    pc.appendChild(p);
  }

  overlay.style.display = 'flex';
  overlay.classList.remove('lu-hide');
  overlay.classList.add('lu-show');

  if (state._luTimer) clearTimeout(state._luTimer);
  state._luTimer = setTimeout(() => closeLevelUp(), 6000);
}

function closeLevelUp() {
  const overlay = document.getElementById('levelup-overlay');
  overlay.classList.replace('lu-show','lu-hide');
  setTimeout(() => { overlay.style.display = 'none'; }, 400);
}

async function loadTasksAndRender() {
  const list = document.getElementById('tasks-list');
  if (list) list.innerHTML = `<div class="tc-empty"><div class="tc-empty-icon">⏳</div><div>Görevler yükleniyor…</div></div>`;
  try {
    const today = new Date().toISOString().split('T')[0];
    if (state._dailyTasksDate !== today) {
      await sbAssignDailyTasks(state.user.id);
      state._dailyTasksDate = today;
    }
    let [dailyRows, submissions] = await Promise.all([
      sbGetUserDailyTasks(state.user.id),
      sbGetMySubmissions(state.user.id)
    ]);
    // Sadece hâlâ aktif olan görevleri al (admin silmiş olabilir)
    let tasks = (dailyRows || []).map(r => r.tasks).filter(t => t && t.is_active !== false);

    // Tüm atamalar silinmiş/pasif görevlere işaret ediyorsa bugünkü atamaları temizle ve yeniden ata
    if (tasks.length === 0) {
      await sbClearUserDailyTasksToday(state.user.id);
      await sbAssignDailyTasks(state.user.id);
      state._dailyTasksDate = today;
      dailyRows = await sbGetUserDailyTasks(state.user.id);
      tasks = (dailyRows || []).map(r => r.tasks).filter(t => t && t.is_active !== false);
    }
    state.tasks = tasks;
    state.submissions = submissions;
    renderTasks(tasks, submissions);
    renderHomeTaskPreview(tasks, submissions);
    updateHomeDailyProgress(tasks, submissions);
  } catch (e) {
    console.error('Görevler yüklenemedi:', e);
    if (list) list.innerHTML = `<div class="tc-empty"><div class="tc-empty-icon">⚠️</div><div>Görevler yüklenemedi</div></div>`;
  }
}

const SEED_REWARDS = [
  { emoji:'💄', name:'Eve %15 İndirim', description:'%15 indirim · Tüm ürünler', partner_name:'Eve', coin_cost:50, category:'Kozmetik', is_active:true },
];

async function loadRewardsAndRender() {
  try {
    let rewards = await sbGetRewards();
    // Seed missing rewards
    for (const seed of SEED_REWARDS) {
      if (!rewards.some(r => r.partner_name === seed.partner_name && r.category === seed.category)) {
        try { await sbCreateReward(seed); } catch(_) {}
      }
    }
    rewards = await sbGetRewards();
    state.rewards = rewards;
    renderRewards(rewards);
    renderHomeRewardsPreview(rewards);
  } catch (e) {
    console.error('Ödüller yüklenemedi:', e);
  }
}

function updateHomeDailyProgress(tasks, submissions) {
  const subMap = {};
  (submissions || []).forEach(s => { subMap[s.task_id] = s; });
  const total = tasks.length;
  const done  = tasks.filter(t => subMap[t.id]?.status === 'approved').length;
  const pct   = total ? Math.round((done / total) * 100) : 0;

  const fill  = document.querySelector('.htp-fill');
  const label = document.querySelector('.htp-done');
  const totEl = document.querySelector('.htp-label');
  if (fill)  fill.style.width = pct + '%';
  if (label) label.textContent = done;
  if (totEl) totEl.innerHTML = `<span class="htp-done">${done}</span> / ${total} tamamlandı`;

  const tpsDone  = document.querySelector('.tps-done');
  const tpsTotal = document.querySelector('.tps-total');
  if (tpsDone)  tpsDone.textContent = done;
  if (tpsTotal) tpsTotal.textContent = ` / ${total} günlük görev tamamlandı`;
}

function renderHomeTaskPreview(tasks, submissions) {
  const container = document.getElementById('home-task-preview');
  if (!container) return;
  if (!tasks || !tasks.length) {
    container.innerHTML = `<div class="tc-empty" style="padding:20px 0"><div class="tc-empty-icon">📭</div><div>Bugün görev yok</div></div>`;
    return;
  }

  const subMap = {};
  (submissions || []).forEach(s => { subMap[s.task_id] = s; });

  const statusLabel = { pending:'Görevi Yap', review:'İnceleniyor', approved:'Onaylandı ✓', rejected:'Reddedildi' };
  const iconColors  = ['rgba(245,158,11,0.12)','rgba(139,92,246,0.12)','rgba(16,185,129,0.12)',
    'rgba(59,130,246,0.12)','rgba(239,68,68,0.12)','rgba(34,197,94,0.12)','rgba(99,102,241,0.12)',
    'rgba(244,114,182,0.12)','rgba(251,146,60,0.12)','rgba(6,182,212,0.12)'];

  container.innerHTML = tasks.map((task, i) => {
    const sub    = subMap[task.id];
    const status = sub ? sub.status : 'pending';
    const chipStatus = status === 'approved' ? 'done' : status;
    const color  = iconColors[i % iconColors.length];
    return `<div class="task-preview-card ${chipStatus}" onclick="goPage('tasks')">
      <div class="tpc-icon-wrap" style="background:${color}">${task.emoji}</div>
      <div class="task-p-name">${task.title}</div>
      <div class="task-p-meta">+${task.coin_reward} 🪙 · +${task.xp_reward} ⚡</div>
      <div class="tpc-chip tpc-${chipStatus}">${statusLabel[status] || 'Bekliyor'}</div>
    </div>`;
  }).join('');
}

function renderHomeRewardsPreview(rewards) {
  const container = document.getElementById('home-rewards-preview');
  if (!container) return;
  if (!rewards || !rewards.length) {
    container.innerHTML = `<div class="rmc-loading">Ödül yok</div>`;
    return;
  }
  const preview = rewards.filter(r => !REMOVED_PARTNERS.includes(r.partner_name)).slice(0, 6);
  container.innerHTML = preview.map(r => {
    const logo = getPartnerLogo({ name: r.partner_name });
    const iconHtml = logo
      ? `<img class="rmc-logo" src="${logo}" alt="" onerror="this.outerHTML='<div class=\\'rmc-emoji\\'>${r.emoji}</div>'">`
      : `<div class="rmc-emoji">${r.emoji}</div>`;
    return `
    <div class="reward-mini-card" onclick="goPage('rewards')" style="cursor:pointer">
      ${iconHtml}
      <div class="rmc-name">${r.name}</div>
      <div class="rmc-disc">${r.description || ''}</div>
      <div class="rmc-cost">${r.coin_cost} 🪙</div>
    </div>`;
  }).join('');
}

function renderTasks(tasks, submissions) {
  const list = document.getElementById('tasks-list');
  if (!list) return;

  // Her görev için kullanıcının son submission'ını bul
  const subMap = {};
  (submissions || []).forEach(s => { subMap[s.task_id] = s; });

  const iconColors = ['rgba(245,158,11,0.12)','rgba(139,92,246,0.12)','rgba(16,185,129,0.12)',
    'rgba(59,130,246,0.12)','rgba(239,68,68,0.12)','rgba(34,197,94,0.12)','rgba(99,102,241,0.12)',
    'rgba(244,114,182,0.12)','rgba(251,146,60,0.12)','rgba(6,182,212,0.12)'];

  if (!tasks || !tasks.length) {
    list.innerHTML = `<div class="tc-empty"><div class="tc-empty-icon">📭</div><div>Henüz görev eklenmemiş</div></div>`;
    return;
  }

  // yapılmayanlar üstte, incelenenler ortada, tamamlananlar en altta
  const order = { pending:0, review:1, approved:2, rejected:3 };
  const sorted = [...tasks].sort((a, b) => {
    const sa = subMap[a.id]?.status || 'pending';
    const sb2 = subMap[b.id]?.status || 'pending';
    return (order[sa] ?? 0) - (order[sb2] ?? 0);
  });

  list.innerHTML = sorted.map((task, i) => {
    const sub    = subMap[task.id];
    const status = sub ? (sub.status === 'approved' ? 'done' : sub.status) : 'pending';
    const badgeMap = { review:'review', done:'done', rejected:'rejected' };
    const labelMap = { review:'İnceleniyor', done:'Onaylandı ✓', rejected:'Reddedildi' };
    const color = iconColors[i % iconColors.length];
    const subId = sub?.id || '';
    const rightHtml = status === 'pending'
      ? `<div class="tc-do-btn">Görevi Yap</div>`
      : `<div class="tc-badge ${badgeMap[status]}">${labelMap[status]}</div>`;
    return `<div class="task-card" onclick="openTaskModal(this)" data-status="${status}" data-task-id="${task.id}" data-sub-id="${subId}">
      <div class="tc-left">
        <div class="tc-icon-wrap" style="background:${color}"><div class="tc-icon">${task.emoji}</div></div>
        <div class="tc-info">
          <div class="tc-reward"><span class="coin-pill">+${task.coin_reward} 🪙</span><span class="xp-pill">+${task.xp_reward} XP</span></div>
          <div class="tc-name">${task.title}</div>
          <div class="tc-desc">${task.description || ''}</div>
        </div>
      </div>
      <div class="tc-right">
        ${rightHtml}
      </div>
    </div>`;
  }).join('');
}

function renderRewards(rewards) {
  const list = document.getElementById('rewards-list');
  if (!list) return;
  if (!rewards || !rewards.length) {
    list.innerHTML = `<div class="tc-empty"><div class="tc-empty-icon">🎁</div><div>Henüz ödül eklenmemiş</div></div>`;
    return;
  }

  rewards = rewards.filter(r => !REMOVED_PARTNERS.includes(r.partner_name));

  const coins = Number(state.user.coin || 0);
  const catEmoji = {
    'Cafe & Tatlı':'☕', 'Cafe':'☕', 'Tatlı':'☕',
    'Yemek':'🥩', 'Eğlence':'🎬', 'Spor':'💪',
    'Eğitim':'📖', 'Kültür':'🏛️', 'Güzellik':'💅',
    'Berber':'💈', 'Kozmetik':'💄'
  };
  const catAnchor = {
    'Cafe & Tatlı':'rw-sec-cafe', 'Cafe':'rw-sec-cafe', 'Tatlı':'rw-sec-cafe',
    'Yemek':'rw-sec-food', 'Eğlence':'rw-sec-fun', 'Spor':'rw-sec-sport',
    'Güzellik':'rw-sec-beauty', 'Berber':'rw-sec-barber', 'Kozmetik':'rw-sec-beauty'
  };
  const iconColors = ['rgba(245,158,11,0.12)','rgba(139,92,246,0.12)','rgba(16,185,129,0.12)',
    'rgba(59,130,246,0.12)','rgba(239,68,68,0.12)','rgba(34,197,94,0.12)','rgba(99,102,241,0.12)',
    'rgba(244,114,182,0.12)','rgba(251,146,60,0.12)','rgba(6,182,212,0.12)'];

  // Kategoriye göre grupla
  const cats = [...new Set(rewards.map(r => r.category).filter(Boolean))];

  let html = '';
  cats.forEach(cat => {
    const catRewards = rewards.filter(r => r.category === cat);
    const anchor = catAnchor[cat] || '';
    html += `<div class="rw-section-label"${anchor ? ` id="${anchor}"` : ''}>${catEmoji[cat] || '🎁'} ${cat}</div>`;
    catRewards.forEach((r, i) => {
      const unlocked = coins >= r.coin_cost;
      const color = iconColors[i % iconColors.length];
      const partnerLogo = getPartnerLogo({ name: r.partner_name });
      const iconHtml = partnerLogo
        ? `<img class="rw-partner-logo" src="${partnerLogo}" alt="${escHtml(r.partner_name || '')}" onerror="this.outerHTML='<div class=\\'rw-emoji-wrap\\' style=\\'background:${color}\\'>${r.emoji}</div>'">`
        : `<div class="rw-emoji-wrap" style="background:${color}">${r.emoji}</div>`;
      html += `<div class="reward-card ${unlocked ? 'unlocked' : 'locked'}" onclick="openRewardModal(this)"
        data-id="${r.id}" data-name="${r.name}" data-disc="${r.description || ''}" data-cost="${r.coin_cost}" data-emoji="${r.emoji}">
        ${iconHtml}
        <div class="rw-body">
          <div class="rw-name">${r.name}</div>
          <div class="rw-disc">${r.description || ''}</div>
        </div>
        <div class="rw-right">
          <div class="rc-badge ${unlocked ? 'unlocked-badge' : 'locked-badge'}">${unlocked ? 'Kullanılabilir' : r.coin_cost + ' GPoint Gerekli'}</div>
          <div class="rc-cost ${unlocked ? '' : 'rc-locked'}">${r.coin_cost} GPoint</div>
        </div>
        <div class="lock-overlay" style="display:${unlocked ? 'none' : 'flex'}">🔒</div>
      </div>`;
    });
  });

  list.innerHTML = html;
}

/* ─── FRIENDS ─── */
const lvlEmoji = l => ({ 'Bronz':'🥉','Gümüş':'🥈','Altın':'🥇','Elmas':'💎' }[l] || '🥉');

function copyFriendCode(el) {
  const code = state.user.friendCode;
  if (!code) return;
  navigator.clipboard.writeText(code).then(() => showToast('Kod kopyalandı: ' + code));
}

async function loadFriendsPage() {
  const codeEl = document.getElementById('my-friend-code-display');
  if (codeEl) codeEl.textContent = state.user.friendCode || '——';

  const list = document.getElementById('friends-list');
  if (!list) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const friends = await sbGetFriends(state.user.id);
    state.friends = friends;
    const countEl = document.getElementById('friends-count');
    if (countEl) countEl.textContent = friends.length;
    if (!friends.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">👥</div><div>Henüz arkadaşın yok</div><div style="font-size:13px;color:var(--text3);margin-top:4px">Kodunu paylaş veya arkadaşının kodunu gir</div></div>`;
      return;
    }
    list.innerHTML = friends.map(f => {
      const name  = f.full_name || f.username || '?';
      const xp    = f.user_stats?.xp || 0;
      const level = xpToLevel(xp);
      const photo = f.profile_photo_url || '';
      const avStyle = photo
        ? `style="background-image:url('${photo}');background-size:cover;background-position:center;color:transparent;font-size:0"`
        : '';
      return `<div class="friend-row" onclick="openFriendProfile('${f.id}')">
        <div class="friend-row-av" ${avStyle}>${photo ? '' : name[0].toUpperCase()}</div>
        <div class="adm-item-info">
          <div class="adm-item-name">${name} ${f.emoji_status || ''}</div>
          <div class="adm-item-sub">@${f.username || '—'} · ${lvlEmoji(level)} ${level} · ${xp} XP</div>
        </div>
        <span class="pm-arrow">›</span>
      </div>`;
    }).join('');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

async function searchFriendByCode() {
  const code   = (document.getElementById('friend-code-input')?.value || '').trim();
  const result = document.getElementById('friend-search-result');
  if (!result) return;
  if (code.length !== 6) { showToast('6 haneli kodu eksiksiz gir'); return; }
  if (code === state.user.friendCode) { showToast('Kendi kodunu giremezsin'); return; }

  result.innerHTML = `<div class="adm-empty" style="padding:14px 0"><div class="tc-empty-icon">⏳</div><div>Aranıyor…</div></div>`;
  try {
    const user = await sbFindUserByCode(code);
    const isFriend = await sbCheckFriendship(state.user.id, user.id);
    const name  = user.full_name || user.username || '?';
    const xp    = user.user_stats?.xp || 0;
    const level = xpToLevel(xp);
    const photo = user.profile_photo_url || '';
    const avStyle = photo
      ? `style="background-image:url('${photo}');background-size:cover;background-position:center;color:transparent;font-size:0"`
      : '';
    result.innerHTML = `<div class="friend-search-card">
      <div class="friend-row-av" ${avStyle}>${photo ? '' : name[0].toUpperCase()}</div>
      <div class="adm-item-info" style="flex:1">
        <div class="adm-item-name">${name} ${user.emoji_status || ''}</div>
        <div class="adm-item-sub">@${user.username || '—'} · ${lvlEmoji(level)} ${level}</div>
      </div>
      ${isFriend
        ? `<span class="friend-already-tag">✓ Arkadaş</span>`
        : `<button class="friend-add-btn" onclick="addFriend('${user.id}', this)">+ Ekle</button>`}
    </div>`;
  } catch (e) {
    result.innerHTML = `<div class="adm-empty" style="padding:14px 0"><div class="tc-empty-icon">🔍</div><div>Kullanıcı bulunamadı</div></div>`;
  }
}

async function addFriend(friendId, btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…'; }
  try {
    await sbSendFriendRequest(state.user.id, friendId);
    if (btn) { btn.textContent = '📨 İstek Gönderildi'; btn.classList.add('friend-added'); btn.disabled = true; }
    showToast('Arkadaşlık isteği gönderildi!');
  } catch (e) {
    showToast('İstek gönderilemedi');
    if (btn) { btn.disabled = false; btn.textContent = '+ Ekle'; }
  }
}

function openFriendProfile(userId) {
  const f = (state.friends || []).find(x => x.id === userId);
  if (!f) return;
  const name  = f.full_name || f.username || '?';
  const xp    = f.user_stats?.xp || 0;
  const level = xpToLevel(xp);

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('fmp-avatar',   name[0].toUpperCase());
  set('fmp-name',     name + (f.emoji_status ? ' ' + f.emoji_status : ''));
  set('fmp-username', '@' + (f.username || '—'));
  set('fmp-level',    lvlEmoji(level) + ' ' + level);
  set('fmp-xp',       xp);
  set('fmp-tasks',    f.user_stats?.tasks_completed || 0);
  set('fmp-streak',   f.user_stats?.streak || 0);
  set('fmp-code',     f.friend_code || '——');

  const bioEl = document.getElementById('fmp-bio');
  if (bioEl) { bioEl.textContent = f.bio || ''; bioEl.style.display = f.bio ? '' : 'none'; }
  const teamEl = document.getElementById('fmp-team');
  if (teamEl) { teamEl.textContent = f.team ? '⚽ ' + f.team : ''; teamEl.style.display = f.team ? '' : 'none'; }

  const removeBtn = document.getElementById('fmp-remove-btn');
  if (removeBtn) removeBtn.dataset.friendId = userId;

  openModal('modal-friend-profile');
}

async function removeFriendFromModal() {
  const btn = document.getElementById('fmp-remove-btn');
  const friendId = btn?.dataset.friendId;
  if (!friendId) return;
  btn.disabled = true;
  try {
    await sbRemoveFriend(state.user.id, friendId);
    closeModal('modal-friend-profile');
    showToast('Arkadaşlıktan çıkarıldı');
    loadFriendsPage();
  } catch (e) {
    showToast('İşlem başarısız');
    btn.disabled = false;
  }
}

async function handleLogout() {
  await sbLogout();
  sessionStorage.removeItem('genco_active');
  sessionStorage.removeItem('genco_login_type');
  if (state._statsInterval)    { clearInterval(state._statsInterval);    state._statsInterval    = null; }
  if (state._notifDotInterval) { clearInterval(state._notifDotInterval); state._notifDotInterval = null; }
  const dot = document.querySelector('.notif-dot');
  if (dot) dot.classList.remove('has-unread');
  // Tüm açık modalları kapat
  document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  // Camera overlay kapat
  const camOverlay = document.getElementById('camera-overlay');
  if (camOverlay) camOverlay.style.display = 'none';
  // Pin gate kapat
  const pinGate = document.getElementById('pin-gate');
  if (pinGate) pinGate.style.display = 'none';
  // Tüm accordion'ları kapat
  document.querySelectorAll('.team-grid-wrap.open').forEach(el => el.classList.remove('open'));
  document.querySelectorAll('.partners-list.open').forEach(el => el.classList.remove('open'));
  document.querySelectorAll('.events-list.open').forEach(el => el.classList.remove('open'));
  // State'i sıfırla
  state.user = { name:'', username:'', email:'', gender:'', team:'', coin:0, xp:0, rank:0,
    level:'Bronz I', streak:0, tasksCompleted:0, rewardsUsed:0, taskHistory:[], phone:'',
    bio:'', instagram:'', twitter:'', emojiStatus:'', profileTheme:'blue', profilePhoto:'',
    friendCode:'', id:null, role:'' };
  state.tasks = null;
  state.submissions = null;
  state.rewards = null;
  state.friends = null;
  state._cache = {};
  state._dailyTasksDate = null;
  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('auth-screen').classList.add('active');
  showLogin();
  // Giriş alanlarını temizle
  const identifier = document.getElementById('login-identifier');
  const pass = document.getElementById('login-pass');
  if (identifier) identifier.value = '';
  if (pass) pass.value = '';
}

function showSuspendedScreen() {
  const authSheet = document.querySelector('.auth-sheet');
  if (!authSheet) return;
  const panels = authSheet.querySelectorAll('.auth-panel');
  panels.forEach(p => p.classList.remove('active'));
  // Özel askıya alınma mesajı göster
  let suspPanel = document.getElementById('suspended-panel');
  if (!suspPanel) {
    suspPanel = document.createElement('div');
    suspPanel.id = 'suspended-panel';
    suspPanel.className = 'auth-panel active';
    suspPanel.innerHTML = `
      <div style="text-align:center;padding:20px 0">
        <div style="font-size:48px;margin-bottom:16px">🚫</div>
        <div style="font-size:20px;font-weight:700;color:var(--text1);margin-bottom:8px">Hesabınız Askıya Alındı</div>
        <div style="font-size:14px;color:var(--text3);line-height:1.6;margin-bottom:24px">
          Hesabınız yönetici tarafından askıya alınmıştır.<br>Detaylı bilgi için yönetici ile iletişime geçin.
        </div>
        <button class="btn-primary" onclick="document.getElementById('suspended-panel').remove(); showLogin()">Geri Dön</button>
      </div>`;
    authSheet.appendChild(suspPanel);
  } else {
    suspPanel.classList.add('active');
  }
}

/* ─── TOP BAR ─── */
function initTopBar() {
  const { name, username, coin, xp, level, email, team } = state.user;
  const visibleName = username || name;
  const displayName = state.beta ? visibleName : (visibleName.split(' ')[0] + ' ' + (visibleName.split(' ')[1]?.[0] || '') + '.');
  document.getElementById('topbar-name').textContent  = displayName;
  document.getElementById('topbar-level').textContent = levelEmoji(level) + ' ' + level;
  document.getElementById('topbar-avatar').textContent = (visibleName || 'U')[0].toUpperCase();

  document.getElementById('hero-name').textContent = (name.split(' ')[0] || visibleName || '').toString();

  const teamPill = document.getElementById('profile-team-pill');
  const profileTeamName = document.getElementById('profile-team-name');
  const profileTeamLogo = document.getElementById('profile-team-logo');
  if (teamPill) teamPill.style.display = team ? 'inline-flex' : 'none';
  if (profileTeamName) profileTeamName.textContent = team || '';
  if (profileTeamLogo) {
    const d = teamData[team];
    if (d) {
      profileTeamLogo.innerHTML = '';
      const badge = document.createElement('span');
      badge.className = 'team-badge-icon';
      badge.style.cssText = `background:${d.bg};color:${d.fg};width:22px;height:22px;font-size:8px`;
      badge.textContent = d.abbr;
      profileTeamLogo.appendChild(badge);
    } else {
      profileTeamLogo.innerHTML = '';
    }
  }

  const lbUserName = document.getElementById('lb-my-name');
  if (lbUserName) lbUserName.innerHTML = visibleName + ' &nbsp;<span class="lb-me-tag">Sen</span>';

  updateProfileDisplay();
}
function levelEmoji(l) {
  const map = { Bronz:'🥉', Gümüş:'🥈', Altın:'🥇', Platin:'🔷', Elmas:'💎', Legend:'🌟' };
  return map[levelBase(l)] || '⚡';
}
function xpToLevel(xp) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) return LEVEL_THRESHOLDS[i].name;
  }
  return LEVEL_THRESHOLDS[0].name;
}
function teamLogoFor(team) {
  return teamData[team]?.abbr || '⚽';
}

function teamBadgeHTML(team, size = 32) {
  const d = teamData[team];
  if (!d) return `<span style="font-size:${size * 0.6}px">⚽</span>`;
  return `<span class="team-badge-icon" style="width:${size}px;height:${size}px;background:${d.bg};color:${d.fg};font-size:${Math.max(8, size * 0.3)}px">${d.abbr}</span>`;
}

function buildTeamGrid() {
  const grid = document.getElementById('team-grid');
  if (!grid) return;
  const current = state.user.team || '';
  grid.innerHTML = '';
  Object.keys(teamData).forEach(name => {
    const d = teamData[name];
    const btn = document.createElement('button');
    btn.className = 'team-grid-btn' + (name === current ? ' active' : '');
    btn.dataset.team = name;
    btn.innerHTML = `
      <span class="team-badge-icon" style="background:${d.bg};color:${d.fg}">${d.abbr}</span>
      <span class="tgb-name">${name}</span>`;
    btn.addEventListener('click', () => selectTeam(btn, name));
    grid.appendChild(btn);
  });
  updateTeamPreview();
}

function selectTeam(btn, name) {
  document.querySelectorAll('.team-grid-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.user.team = name;
  updateTeamPreview();
}

function updateTeamPreview() {
  const preview = document.getElementById('team-selected-preview');
  if (!preview) return;
  const team = state.user.team;
  const d = teamData[team];
  if (team && d) {
    preview.innerHTML = `<span class="team-badge-icon" style="background:${d.bg};color:${d.fg};width:18px;height:18px;font-size:7px">${d.abbr}</span> ${team}`;
  } else {
    preview.textContent = 'Seçilmedi';
  }
}

function toggleTeamGrid() {
  const wrap  = document.getElementById('team-grid-wrap');
  const arrow = document.getElementById('accordion-arrow');
  const open  = wrap.classList.toggle('open');
  arrow.style.transform = open ? 'rotate(90deg)' : 'rotate(0deg)';
  if (open) buildTeamGrid();
}
function formatXP(n) {
  return n >= 1000 ? (n/1000).toFixed(1).replace('.0','') + 'K' : n;
}

/* ─── PROFILE THEMES ─── */
const profileThemes = {
  blue:   'linear-gradient(135deg,#3c5ca4,#1e2b5e)',
  green:  'linear-gradient(135deg,#1a6b4a,#0d3d2a)',
  purple: 'linear-gradient(135deg,#6b3fa0,#3d1b6e)',
  orange: 'linear-gradient(135deg,#b45309,#7c2d12)',
  pink:   'linear-gradient(135deg,#be185d,#831843)',
  cyan:   'linear-gradient(135deg,#0e7490,#164e63)'
};
const teamData = {
  'Galatasaray':     { abbr:'GS',  bg:'#E8251F', fg:'#F9C014' },
  'Fenerbahçe':      { abbr:'FB',  bg:'#1B3A6B', fg:'#FBDD00' },
  'Beşiktaş':        { abbr:'BJK', bg:'#1a1a1a', fg:'#FFFFFF' },
  'Trabzonspor':     { abbr:'TS',  bg:'#921A1D', fg:'#7AB2D3' },
  'Başakşehir':      { abbr:'BŞH', bg:'#FF6B00', fg:'#FFFFFF' },
  'Kasımpaşa':       { abbr:'KAS', bg:'#003B8E', fg:'#FFD700' },
  'Eyüpspor':        { abbr:'EYÜ', bg:'#0D5C3C', fg:'#FFFFFF' },
  'Samsunspor':      { abbr:'SAM', bg:'#D9232B', fg:'#FFFFFF' },
  'Göztepe':         { abbr:'GÖZ', bg:'#F76900', fg:'#FFD700' },
  'Çaykur Rizespor': { abbr:'RIZ', bg:'#1A6532', fg:'#FFFFFF' },
  'Konyaspor':       { abbr:'KON', bg:'#1D6B3E', fg:'#FFFFFF' },
  'Kayserispor':     { abbr:'KAY', bg:'#E30613', fg:'#FFD700' },
  'Gaziantep FK':    { abbr:'GFK', bg:'#E30613', fg:'#FFFFFF' },
  'Antalyaspor':     { abbr:'ANT', bg:'#8B0000', fg:'#FFFFFF' },
  'Alanyaspor':      { abbr:'ALA', bg:'#F0500A', fg:'#FFFFFF' },
  'Hatayspor':       { abbr:'HAT', bg:'#1B1B1B', fg:'#FFD700' },
  'Adana Demirspor': { abbr:'ADS', bg:'#0099DC', fg:'#FFFFFF' },
  'Sivasspor':       { abbr:'SIV', bg:'#D9232B', fg:'#FFD700' },
  'Bodrum FK':       { abbr:'BDF', bg:'#0052A5', fg:'#FFFFFF' },
  'Serikspor':       { abbr:'SER', bg:'#2E8B57', fg:'#FFFFFF' }
};

const igSVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="flex-shrink:0;display:block"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>`;
const xSVG  = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="flex-shrink:0;display:block"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`;

const profileCovers = {
  blue:   'linear-gradient(145deg,#1a2b5e 0%,#2d4a8f 55%,#3c5ca4 100%)',
  green:  'linear-gradient(145deg,#061a10 0%,#0d3d2a 55%,#1a6b4a 100%)',
  purple: 'linear-gradient(145deg,#1a0a38 0%,#3d1b6e 55%,#6b3fa0 100%)',
  orange: 'linear-gradient(145deg,#2a0a00 0%,#7c2d12 55%,#b45309 100%)',
  pink:   'linear-gradient(145deg,#2a0518 0%,#831843 55%,#be185d 100%)',
  cyan:   'linear-gradient(145deg,#021520 0%,#164e63 55%,#0e7490 100%)'
};

/* ─── PROFILE DISPLAY ─── */
function updateProfileDisplay() {
  const u = state.user;
  const initial = (u.name || u.username || 'U')[0].toUpperCase();
  const theme = u.profileTheme || 'blue';

  // Profile page avatar
  const profileAv = document.getElementById('profile-avatar-display');
  if (profileAv) {
    if (u.profilePhoto) {
      profileAv.style.backgroundImage = `url(${u.profilePhoto})`;
      profileAv.style.backgroundSize  = 'cover';
      profileAv.style.backgroundPosition = 'center';
      profileAv.textContent = '';
    } else {
      profileAv.style.backgroundImage = '';
      profileAv.style.background = profileThemes[theme];
      profileAv.textContent = initial;
    }
  }

  // Topbar avatar
  const topbarAv = document.getElementById('topbar-avatar');
  if (topbarAv) {
    if (u.profilePhoto) {
      topbarAv.style.backgroundImage = `url(${u.profilePhoto})`;
      topbarAv.style.backgroundSize  = 'cover';
      topbarAv.style.backgroundPosition = 'center';
      topbarAv.textContent = '';
    } else {
      topbarAv.style.backgroundImage = '';
      topbarAv.textContent = initial;
    }
  }

  // Name, username, email
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('profile-name-display',     u.name || '');
  set('profile-username-display', '@' + (u.username || ''));
  const emailEl = document.getElementById('profile-email-display');
  if (emailEl) { emailEl.textContent = u.email || ''; emailEl.style.display = u.email ? '' : 'none'; }

  // Emoji status
  set('profile-status-display', u.emojiStatus || '');

  // Bio
  const bioEl = document.getElementById('profile-bio-display');
  if (bioEl) {
    bioEl.textContent  = u.bio || '';
    bioEl.style.display = u.bio ? 'block' : 'none';
  }

  // Social links
  const socialEl = document.getElementById('profile-social-display');
  if (socialEl) {
    socialEl.innerHTML = '';
    if (u.instagram) {
      const s = document.createElement('span');
      s.className = 'social-link ig-link';
      s.innerHTML = `${igSVG} @${u.instagram}`;
      socialEl.appendChild(s);
    }
    if (u.twitter) {
      const s = document.createElement('span');
      s.className = 'social-link x-link';
      s.innerHTML = `${xSVG} @${u.twitter}`;
      socialEl.appendChild(s);
    }
    socialEl.style.display = (u.instagram || u.twitter) ? 'flex' : 'none';
  }

  // Level badge
  const lvlBadge = document.getElementById('profile-level-badge');
  if (lvlBadge) lvlBadge.textContent = levelEmoji(u.level) + ' ' + u.level;

  // Profile stats
  const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  s('stat-tasks',   u.tasksCompleted || 0);
  s('stat-rewards', u.rewardsUsed    || 0);
  s('stat-streak',  u.streak > 0 ? u.streak + ' 🔥' : '0');
  s('stat-rank',    u.rank   > 0 ? '#' + u.rank : '—');

  // XP progress bar
  const xp    = u.xp || 0;
  const rank  = levelRank(xpToLevel(xp));
  const curT  = LEVEL_THRESHOLDS[rank];
  const nextT = LEVEL_THRESHOLDS[rank + 1];
  if (nextT) {
    const pct = Math.min(100, Math.round(((xp - curT.xp) / (nextT.xp - curT.xp)) * 100));
    s('xp-next-label',    'Sonraki: ' + levelEmoji(nextT.name) + ' ' + nextT.name);
    s('xp-current-label', xp.toLocaleString('tr') + ' / ' + nextT.xp.toLocaleString('tr') + ' XP');
    const fill = document.getElementById('xp-fill-bar');
    if (fill) fill.style.width = pct + '%';
  } else {
    s('xp-next-label',    '🌟 Legend III — Zirvedesin!');
    s('xp-current-label', xp.toLocaleString('tr') + ' XP');
    const fill = document.getElementById('xp-fill-bar');
    if (fill) fill.style.width = '100%';
  }

  // Friend code
  const fcEl = document.getElementById('profile-friend-code');
  if (fcEl) fcEl.textContent = u.friendCode || '——';

  // Badges — render dynamically from badgeList, earned first
  const badgesRow = document.getElementById('badges-row');
  if (badgesRow) {
    const sortedBadges = [...badgeList].sort((a, b) => (b.check(u) ? 1 : 0) - (a.check(u) ? 1 : 0));
    badgesRow.innerHTML = sortedBadges.map(b => {
      const earned = b.check(u);
      return `<div class="badge-item ${earned?'earned':'locked'}" id="${b.id}"><span>${b.emoji}</span><span>${b.name}</span></div>`;
    }).join('');
  }

}

/* ─── PROFILE EDIT FORM ─── */
function loadProfileEditForm() {
  const u = state.user;
  const initial = (u.name || u.username || 'U')[0].toUpperCase();

  // Edit avatar preview
  const editAv = document.getElementById('edit-avatar-preview');
  if (editAv) {
    if (u.profilePhoto) {
      editAv.style.backgroundImage = `url(${u.profilePhoto})`;
      editAv.style.backgroundSize = 'cover';
      editAv.style.backgroundPosition = 'center';
      editAv.textContent = '';
    } else {
      editAv.style.backgroundImage = '';
      editAv.style.background = profileThemes[u.profileTheme || 'blue'];
      editAv.textContent = initial;
    }
  }

  // Emoji picker
  document.querySelectorAll('.emoji-opt').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.emoji === u.emojiStatus);
  });

  // Fields
  const fields = {
    'edit-name': u.name, 'edit-username': u.username,
    'edit-email': u.email, 'edit-phone': u.phone,
    'edit-bio': u.bio, 'edit-instagram': u.instagram, 'edit-twitter': u.twitter
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  });
  updateBioCount();

  // Team accordion — close and update preview
  const wrap = document.getElementById('team-grid-wrap');
  const arrow = document.getElementById('accordion-arrow');
  if (wrap) wrap.classList.remove('open');
  if (arrow) arrow.style.transform = 'rotate(0deg)';
  updateTeamPreview();

  // Theme swatches
  document.querySelectorAll('.theme-swatch').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === (u.profileTheme || 'blue'));
  });

  // Clear password fields
  ['edit-pass-current', 'edit-pass-new', 'edit-pass-confirm'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  const errEl = document.getElementById('edit-pass-err');
  if (errEl) errEl.textContent = '';
}

function updateBioCount() {
  const bio = document.getElementById('edit-bio');
  const count = document.getElementById('bio-char-count');
  if (bio && count) count.textContent = bio.value.length;
}

function selectEmoji(btn) {
  document.querySelectorAll('.emoji-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.user.emojiStatus = btn.dataset.emoji;
}

function selectProfileTheme(btn) {
  document.querySelectorAll('.theme-swatch').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.user.profileTheme = btn.dataset.theme;
  const t = btn.dataset.theme;
  const editAv = document.getElementById('edit-avatar-preview');
  if (editAv && !state.user.profilePhoto) editAv.style.background = profileThemes[t];
}

function triggerAvatarUpload() {
  document.getElementById('avatar-input').click();
}

function handleAvatarUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    state.user.profilePhoto = e.target.result;
    const editAv = document.getElementById('edit-avatar-preview');
    if (editAv) {
      editAv.style.backgroundImage = `url(${e.target.result})`;
      editAv.style.backgroundSize = 'cover';
      editAv.style.backgroundPosition = 'center';
      editAv.textContent = '';
    }
  };
  reader.readAsDataURL(file);
}

async function saveProfileEdit() {
  const u = state.user;
  const get = id => document.getElementById(id)?.value.trim() || '';

  const name      = get('edit-name');
  const username  = get('edit-username');
  const phone     = get('edit-phone');
  const bio       = get('edit-bio');
  const instagram = get('edit-instagram');
  const twitter   = get('edit-twitter');

  const passCurrent = document.getElementById('edit-pass-current')?.value || '';
  const passNew     = document.getElementById('edit-pass-new')?.value || '';
  const passConfirm = document.getElementById('edit-pass-confirm')?.value || '';
  const errEl       = document.getElementById('edit-pass-err');
  if (errEl) errEl.textContent = '';

  if (name && /\d/.test(name)) { showToast('Ad soyad geçersiz'); return; }

  if (passCurrent || passNew || passConfirm) {
    if (!passCurrent) { if (errEl) errEl.textContent = 'Mevcut şifrenizi girin'; return; }
    if (!passNew)     { if (errEl) errEl.textContent = 'Yeni şifrenizi girin'; return; }
    if (passNew !== passConfirm) { if (errEl) errEl.textContent = 'Yeni şifreler eşleşmiyor'; return; }
    const pres = validatePassword(passNew, username || u.username);
    if (pres !== true) { if (errEl) errEl.textContent = pres; return; }
  }

  const saveBtn = document.querySelector('#page-profile-edit .btn-primary');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Kaydediliyor…'; }

  // Update state immediately so UI reflects changes right away
  if (name)     u.name     = name;
  if (username) u.username = username;
  u.phone     = phone;
  u.bio       = bio;
  u.instagram = instagram;
  u.twitter   = twitter;

  initTopBar();
  goPage('profile');
  showToast('Profil güncellendi! ✓');

  // Save to DB in the background
  try {
    await sbUpdateProfile(u.id, {
      full_name:         u.name,
      username:          u.username,
      phone:             u.phone,
      bio:               u.bio,
      instagram:         u.instagram,
      twitter:           u.twitter,
      team:              u.team         || '',
      emoji_status:      u.emojiStatus  || '',
      profile_theme:     u.profileTheme || 'blue',
      profile_photo_url: u.profilePhoto || ''
    });

    if (passNew) {
      await sb.auth.updateUser({ password: passNew });
      ['edit-pass-current', 'edit-pass-new', 'edit-pass-confirm'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
      });
    }
  } catch (e) {
    console.error('saveProfileEdit DB error:', e);
    showToast('Bilgiler kaydedilemedi, tekrar dene');
  } finally {
    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Değişiklikleri Kaydet'; }
  }
}

/* ─── NAVIGATION ─── */
function goPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const targetPage = document.getElementById('page-' + page);
  targetPage.classList.add('active');
  targetPage.scrollTop = 0;
  const btn = document.querySelector(`.nav-btn[data-page="${page}"]`);
  if (btn) btn.classList.add('active');

  // Switch between user nav and admin nav
  const userNav  = document.getElementById('user-bottom-nav');
  const adminNav = document.getElementById('admin-bottom-nav');
  if (page === 'admin') {
    if (userNav)  userNav.style.display  = 'none';
    if (adminNav) adminNav.style.display = 'flex';
    document.querySelectorAll('.adm-nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.adm-tab-content').forEach(t => t.classList.remove('active'));
    const dashBtn = document.querySelector('.adm-nav-btn');
    const dashTab = document.getElementById('adm-tab-dashboard');
    if (dashBtn) dashBtn.classList.add('active');
    if (dashTab) dashTab.classList.add('active');
    loadAdminUsers(); loadAdminDashboard();
  } else {
    if (userNav)  userNav.style.display  = 'flex';
    if (adminNav) adminNav.style.display = 'none';
  }

  // Hide wheel button when leaving home; never re-show on return
  if (page !== 'home') {
    const floatBtn = document.getElementById('wheel-float-btn');
    if (floatBtn) floatBtn.classList.remove('visible');
  }

  state.currentPage = page;
  if (page === 'task-history')  renderTaskHistory();
  if (page === 'notifications') loadNotifications();
  if (page === 'leaderboard')   loadLeaderboard();
  if (page === 'friends')       loadFriendsPage();
  if (page === 'home' && state.tasks) {
    renderHomeTaskPreview(state.tasks, state.submissions);
    renderHomeRewardsPreview(state.rewards);
    updateHomeDailyProgress(state.tasks, state.submissions);
  }
  if (page === 'profile') refreshUserStats().then(() => { updateProfileDisplay(); renderCosmGrid(_cosmTabActive); applyCosmetics(); });
  else if (state.user?.id && page !== 'admin') refreshUserStats();
}

/* ─── TABS ─── */
function switchTab(btn, tabId) {
  const tabSelector = btn.classList.contains('tasks-tab') ? '.tasks-tab' : '.tab-btn';
  document.querySelectorAll(tabSelector).forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + tabId).classList.add('active');
  if (tabId === 'badge') renderBadgeTab();
  if (tabId === 'level') renderLevelTasks();
}

/* ─── REWARD CLAIM ─── */
function _claimedKey() { return `genco_claimed_${state.user?.id}`; }
function getClaimedRewards() {
  const dbClaimed = state.user?.claimedRewards || [];
  try {
    const local = JSON.parse(localStorage.getItem(_claimedKey()) || '[]');
    return [...new Set([...dbClaimed, ...local])];
  } catch { return dbClaimed; }
}
function _markClaimed(id) {
  if (!state.user.claimedRewards) state.user.claimedRewards = [];
  if (!state.user.claimedRewards.includes(id)) {
    state.user.claimedRewards = [...state.user.claimedRewards, id];
    sbUpdateStats(state.user.id, { claimed_rewards: state.user.claimedRewards }).catch(() => {});
    localStorage.setItem(_claimedKey(), JSON.stringify(state.user.claimedRewards));
  }
}

async function claimReward(id, xp, btn) {
  if (!state.user?.id) return;
  if (getClaimedRewards().includes(id)) { showToast('Bu ödül zaten alındı'); return; }
  btn.disabled = true;
  btn.textContent = 'Yükleniyor…';
  try {
    const prevLevel = state.user.level;
    const newXp = (state.user.xp || 0) + xp;
    await sbUpdateStats(state.user.id, { xp: newXp });
    state.user.xp    = newXp;
    state.user.level = xpToLevel(newXp);
    _markClaimed(id);
    refreshCoinDisplays();
    btn.textContent = 'Alındı ✓';
    btn.classList.add('claimed');
    btn.disabled = true;
    showToast(`+${xp} XP hesabına eklendi! ⚡`);
    if (levelRank(state.user.level) > levelRank(prevLevel)) {
      sbUpdateStats(state.user.id, { level: state.user.level }).catch(() => {});
      setTimeout(() => showLevelUp(state.user.level), 600);
    }
  } catch (e) {
    showToast('Hata: ' + e.message);
    btn.disabled = false;
    btn.textContent = 'Ödülü Al';
  }
}

function renderBadgeTab() {
  const u = state.user;
  const container = document.getElementById('tab-badge-list');
  if (!container) return;
  const claimed = getClaimedRewards();
  const sortedBadgeTab = [...badgeList].sort((a, b) => (a.check(u) ? 1 : 0) - (b.check(u) ? 1 : 0));
  container.innerHTML = sortedBadgeTab.map(b => {
    const earned = b.check(u);
    const { cur, max } = b.progress(u);
    const pct = max > 0 ? Math.min(100, Math.round((cur / max) * 100)) : 0;
    const rewardLabel = b.xpReward > 0 ? `<span class="xp-pill">⚡ +${b.xpReward} XP</span>` : `<span class="badge-pill">🏅 Rozet</span>`;
    let rightHtml;
    if (!earned) {
      rightHtml = `<div class="mini-progress"><div class="mini-fill" style="width:${pct}%"></div></div>
                   <div class="mini-label">${cur}/${max}</div>`;
    } else if (b.xpReward > 0 && !claimed.includes(b.id)) {
      rightHtml = `<button class="claim-btn" onclick="claimReward('${b.id}',${b.xpReward},this)">Ödülü Al</button>`;
    } else {
      rightHtml = `<div class="tc-badge done">Kazanıldı ✓</div>`;
    }
    return `<div class="task-card">
      <div class="tc-left">
        <div class="tc-icon-wrap" style="background:rgba(168,130,255,0.10)"><div class="tc-icon">${b.emoji}</div></div>
        <div class="tc-info">
          <div class="tc-name">${b.name}</div>
          <div class="tc-desc">${b.req}</div>
          <div class="tc-reward">${rewardLabel}</div>
        </div>
      </div>
      <div class="tc-right ${earned ? '' : 'progress-wrap'}">${rightHtml}</div>
    </div>`;
  }).join('');
}

function renderLevelTasks() {
  const container = document.getElementById('tab-level-list');
  if (!container) return;
  const u = state.user;
  const xp      = u.xp             || 0;
  const streak  = u.streak          || 0;
  const tasks   = u.tasksCompleted  || 0;

  const milestones = [
    // ── Streak milestones ──
    { id:'ms-streak-3',   emoji:'🔥', bg:'rgba(239,68,68,0.12)',    name:'3 Günlük Seri',         desc:'Üst üste 3 gün görev yap',        reward:'⚡ +150 XP',    xpGain:150,  cur: Math.min(streak,3),   max:3     },
    { id:'ms-streak-7',   emoji:'🔥', bg:'rgba(239,68,68,0.12)',    name:'7 Günlük Seri',         desc:'Üst üste 7 gün görev yap',        reward:'⚡ +400 XP',    xpGain:400,  cur: Math.min(streak,7),   max:7     },
    { id:'ms-streak-30',  emoji:'🔥', bg:'rgba(239,68,68,0.12)',    name:'30 Günlük Seri',        desc:'Üst üste 30 gün görev yap',       reward:'⚡ +1.500 XP',  xpGain:1500, cur: Math.min(streak,30),  max:30    },
    // ── Task count milestones ──
    { id:'ms-tasks-5',    emoji:'🏆', bg:'rgba(250,204,21,0.12)',   name:'5 Görev Tamamla',       desc:'Toplam 5 görev tamamla',          reward:'⚡ +100 XP',    xpGain:100,  cur: Math.min(tasks,5),    max:5     },
    { id:'ms-tasks-10',   emoji:'🏆', bg:'rgba(250,204,21,0.12)',   name:'10 Görev Tamamla',      desc:'Toplam 10 görev tamamla',         reward:'⚡ +200 XP',    xpGain:200,  cur: Math.min(tasks,10),   max:10    },
    { id:'ms-tasks-25',   emoji:'🏆', bg:'rgba(250,204,21,0.12)',   name:'25 Görev Tamamla',      desc:'Toplam 25 görev tamamla',         reward:'⚡ +500 XP',    xpGain:500,  cur: Math.min(tasks,25),   max:25    },
    { id:'ms-tasks-50',   emoji:'🏆', bg:'rgba(250,204,21,0.12)',   name:'50 Görev Tamamla',      desc:'Toplam 50 görev tamamla',         reward:'⚡ +1.000 XP',  xpGain:1000, cur: Math.min(tasks,50),   max:50    },
    { id:'ms-tasks-100',  emoji:'🏆', bg:'rgba(250,204,21,0.12)',   name:'100 Görev Tamamla',     desc:'Toplam 100 görev tamamla',        reward:'⚡ +2.500 XP',  xpGain:2500, cur: Math.min(tasks,100),  max:100   },
    // ── Level / XP milestones ──
    { id:'ms-lv-bronz2',  emoji:'🥉', bg:'rgba(205,127,50,0.15)',   name:'Bronz II\'ye Ulaş',    desc:'334 XP kazan',                    reward:'⚡ +50 XP',     xpGain:50,   cur: Math.min(xp,334),     max:334   },
    { id:'ms-lv-bronz3',  emoji:'🥉', bg:'rgba(205,127,50,0.15)',   name:'Bronz III\'e Ulaş',   desc:'667 XP kazan',                    reward:'⚡ +80 XP',     xpGain:80,   cur: Math.min(xp,667),     max:667   },
    { id:'ms-lv-silver1', emoji:'🥈', bg:'rgba(148,163,184,0.15)',  name:'Gümüş I\'e Ulaş',     desc:'1.000 XP kazan',                  reward:'⚡ +150 XP',    xpGain:150,  cur: Math.min(xp,1000),    max:1000  },
    { id:'ms-lv-silver2', emoji:'🥈', bg:'rgba(148,163,184,0.15)',  name:'Gümüş II\'ye Ulaş',   desc:'2.000 XP kazan',                  reward:'⚡ +200 XP',    xpGain:200,  cur: Math.min(xp,2000),    max:2000  },
    { id:'ms-lv-silver3', emoji:'🥈', bg:'rgba(148,163,184,0.15)',  name:'Gümüş III\'e Ulaş',   desc:'3.000 XP kazan',                  reward:'⚡ +250 XP',    xpGain:250,  cur: Math.min(xp,3000),    max:3000  },
    { id:'ms-lv-gold1',   emoji:'🥇', bg:'rgba(250,204,21,0.15)',   name:'Altın I\'e Ulaş',      desc:'4.000 XP kazan',                  reward:'⚡ +350 XP',    xpGain:350,  cur: Math.min(xp,4000),    max:4000  },
    { id:'ms-lv-gold2',   emoji:'🥇', bg:'rgba(250,204,21,0.15)',   name:'Altın II\'ye Ulaş',    desc:'6.000 XP kazan',                  reward:'⚡ +400 XP',    xpGain:400,  cur: Math.min(xp,6000),    max:6000  },
    { id:'ms-lv-gold3',   emoji:'🥇', bg:'rgba(250,204,21,0.15)',   name:'Altın III\'e Ulaş',    desc:'8.000 XP kazan',                  reward:'⚡ +450 XP',    xpGain:450,  cur: Math.min(xp,8000),    max:8000  },
    { id:'ms-lv-plat1',   emoji:'🔷', bg:'rgba(99,102,241,0.15)',   name:'Platin I\'e Ulaş',     desc:'10.000 XP kazan',                 reward:'⚡ +600 XP',    xpGain:600,  cur: Math.min(xp,10000),   max:10000 },
    { id:'ms-lv-plat2',   emoji:'🔷', bg:'rgba(99,102,241,0.15)',   name:'Platin II\'ye Ulaş',   desc:'15.000 XP kazan',                 reward:'⚡ +700 XP',    xpGain:700,  cur: Math.min(xp,15000),   max:15000 },
    { id:'ms-lv-plat3',   emoji:'🔷', bg:'rgba(99,102,241,0.15)',   name:'Platin III\'e Ulaş',   desc:'20.000 XP kazan',                 reward:'⚡ +800 XP',    xpGain:800,  cur: Math.min(xp,20000),   max:20000 },
    { id:'ms-lv-dia1',    emoji:'💎', bg:'rgba(20,184,166,0.15)',   name:'Elmas I\'e Ulaş',      desc:'25.000 XP kazan',                 reward:'⚡ +1.200 XP',  xpGain:1200, cur: Math.min(xp,25000),   max:25000 },
    { id:'ms-lv-dia2',    emoji:'💎', bg:'rgba(20,184,166,0.15)',   name:'Elmas II\'ye Ulaş',    desc:'37.000 XP kazan',                 reward:'⚡ +1.500 XP',  xpGain:1500, cur: Math.min(xp,37000),   max:37000 },
    { id:'ms-lv-dia3',    emoji:'💎', bg:'rgba(20,184,166,0.15)',   name:'Elmas III\'e Ulaş',    desc:'48.000 XP kazan',                 reward:'⚡ +2.000 XP',  xpGain:2000, cur: Math.min(xp,48000),   max:48000 },
    { id:'ms-lv-leg1',    emoji:'🌟', bg:'rgba(234,179,8,0.15)',    name:'Legend I\'e Ulaş',     desc:'60.000 XP kazan',                 reward:'⚡ +3.000 XP',  xpGain:3000, cur: Math.min(xp,60000),   max:60000 },
    { id:'ms-lv-leg2',    emoji:'🌟', bg:'rgba(234,179,8,0.15)',    name:'Legend II\'ye Ulaş',   desc:'80.000 XP kazan',                 reward:'⚡ +4.000 XP',  xpGain:4000, cur: Math.min(xp,80000),   max:80000 },
    { id:'ms-lv-leg3',    emoji:'🌟', bg:'rgba(234,179,8,0.15)',    name:'Legend III\'e Ulaş',   desc:'100.000 XP kazan',                reward:'⚡ +5.000 XP',  xpGain:5000, cur: Math.min(xp,100000),  max:100000},
  ];

  milestones.sort((a, b) => (a.cur >= a.max ? 1 : 0) - (b.cur >= b.max ? 1 : 0));

  const claimed = getClaimedRewards();
  container.innerHTML = milestones.map(m => {
    const done = m.cur >= m.max;
    const pct  = Math.min(100, Math.round((m.cur / m.max) * 100));
    let rightHtml;
    if (!done) {
      rightHtml = `<div class="mini-progress"><div class="mini-fill" style="width:${pct}%"></div></div>
                   <div class="mini-label">${m.cur.toLocaleString('tr')}/${m.max.toLocaleString('tr')}</div>`;
    } else if (!claimed.includes(m.id)) {
      rightHtml = `<button class="claim-btn" onclick="claimReward('${m.id}',${m.xpGain},this)">Ödülü Al</button>`;
    } else {
      rightHtml = `<div class="tc-badge done">Alındı ✓</div>`;
    }
    return `<div class="task-card">
      <div class="tc-left">
        <div class="tc-icon-wrap" style="background:${m.bg}"><div class="tc-icon">${m.emoji}</div></div>
        <div class="tc-info">
          <div class="tc-reward"><span class="xp-pill">${m.reward}</span></div>
          <div class="tc-name">${m.name}</div>
          <div class="tc-desc">${m.desc}</div>
        </div>
      </div>
      <div class="tc-right ${done ? '' : 'progress-wrap'}">${rightHtml}</div>
    </div>`;
  }).join('');
}

/* ─── COUNTDOWN TIMER ─── */
function startTimer() {
  let prevDate = new Date().toISOString().split('T')[0];
  function tick() {
    const now  = new Date();
    const next = new Date();
    next.setHours(24, 0, 0, 0);
    const diff = Math.max(0, next - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    const el = document.getElementById('task-timer');
    if (el) el.textContent = `${h}:${m}:${s}`;

    // Gün değişince görevleri otomatik yenile
    const today = now.toISOString().split('T')[0];
    if (today !== prevDate && state.user?.id) {
      prevDate = today;
      state._dailyTasksDate = null;
      sbAssignDailyTasks(state.user.id).then(() => {
        loadTasksAndRender();
        showToast('🌅 Yeni günün görevleri hazır!');
      }).catch(() => {});
    }
  }
  tick();
  setInterval(tick, 1000);
}

/* ─── TASK MODAL ─── */
const taskData = {
  '🐾': { name: 'Sokak hayvanına mama ver', desc: 'Fotoğraf çekerek kanıtla', coin: 25 },
  '🏃': { name: '150 kal kardiyo yap', desc: 'Fitness uygulaması ekranı', coin: 40 },
  '♻️': { name: 'Geri dönüşüm yap', desc: 'Çöp kutusuna atarken çek', coin: 30 },
  '📚': { name: '30 dk kitap oku', desc: 'Kitap sayfasını fotoğrafla', coin: 20 },
  '🌱': { name: 'Çiçek/bitki sula', desc: 'Sulama anını yakala', coin: 15 }
};

function openTaskModal(card) {
  const icon   = card.querySelector('.tc-icon')?.textContent?.trim();
  const status = card.dataset.status;
  const taskId = card.dataset.taskId;
  const task   = (state.tasks || []).find(t => t.id === taskId) || {};

  document.getElementById('mt-emoji').textContent  = icon || task.emoji || '📋';
  document.getElementById('mt-title').textContent  = task.title || card.querySelector('.tc-name')?.textContent || '';
  document.getElementById('mt-desc').textContent   = task.description || '';
  document.getElementById('mt-reward').textContent = `+${task.coin_reward || '?'} 🪙 kazanacaksın`;

  document.getElementById('mt-upload-section').style.display = 'block';
  document.getElementById('mt-done-section').style.display   = 'none';
  document.getElementById('mt-approved-section').style.display = 'none';
  document.getElementById('preview-img').style.display  = 'none';
  document.getElementById('submit-btn').style.display   = 'none';
  document.getElementById('upload-area').style.display  = 'block';
  resetFileInput();

  if (status === 'review') {
    document.getElementById('mt-upload-section').style.display = 'none';
    document.getElementById('mt-done-section').style.display   = 'block';
  } else if (status === 'done') {
    document.getElementById('mt-upload-section').style.display = 'none';
    document.getElementById('mt-approved-section').style.display = 'block';
  }

  state.currentTask = { icon, task, card, taskId };
  openModal('modal-task');
}

function triggerUpload() {
  document.getElementById('file-input').click();
}
function resetFileInput() {
  const fi = document.getElementById('file-input');
  fi.value = '';
  state._taskProofDataUrl = null;
}
function handleFileUpload(input) {
  const file = input.files[0];
  if (!file) return;
  state._taskProofDataUrl = null;
  const reader = new FileReader();
  reader.onerror = () => showToast('Fotoğraf okunamadı, lütfen tekrar deneyin');
  reader.onload = (e) => {
    const raw = e.target.result;
    // Önizlemeyi hemen göster
    const prevImg = document.getElementById('preview-img');
    prevImg.src = raw;
    prevImg.style.display = 'block';
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('submit-btn').style.display  = 'block';
    // Canvas ile sıkıştır ve sakla (submit'te tekrar okumaya gerek kalmasın)
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = Math.min(1, maxW / image.width);
        canvas.width  = Math.round(image.width  * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        state._taskProofDataUrl = canvas.toDataURL('image/jpeg', 0.75);
      } catch {
        state._taskProofDataUrl = raw; // sıkıştırma başarısız → orijinali kullan
      }
    };
    image.onerror = () => { state._taskProofDataUrl = raw; };
    image.src = raw;
  };
  reader.readAsDataURL(file);
}
async function submitTask() {
  const { card, task, taskId } = state.currentTask || {};
  if (!taskId) return;

  const btn = document.getElementById('submit-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…'; }

  try {
    const proofUrl = state._taskProofDataUrl || null;

    await sbSubmitTask({
      task_id:   taskId,
      user_id:   state.user.id,
      status:    'review',
      proof_url: proofUrl
    });

    // UI güncelle
    document.getElementById('mt-upload-section').style.display = 'none';
    document.getElementById('mt-done-section').style.display   = 'block';

    if (card) {
      card.dataset.status = 'review';
      const badge = card.querySelector('.tc-badge');
      if (badge) { badge.className = 'tc-badge review'; badge.textContent = 'İnceleniyor'; }
    }

    showToast('Görev incelemeye gönderildi! 📨');
    // Listeyi yenile
    loadTasksAndRender();
  } catch (e) {
    showToast('Hata: ' + (e.message || 'Görev gönderilemedi'));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Gönder'; }
  }
}

async function renderTaskHistory() {
  const list = document.getElementById('task-history-list');
  if (!list) return;
  list.innerHTML = `<div class="th-empty"><div class="th-empty-icon">⏳</div><div class="th-empty-text">Yükleniyor…</div></div>`;

  try {
    const subs = await sbGetMySubmissions(state.user.id);
    state.taskHistoryData = subs;

    // Özet sayaçlar
    const approved = subs.filter(s => s.status === 'approved').length;
    const review   = subs.filter(s => s.status === 'review').length;
    const rejected = subs.filter(s => s.status === 'rejected').length;
    const setEl = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setEl('th-sum-total',    subs.length);
    setEl('th-sum-approved', approved);
    setEl('th-sum-review',   review);
    setEl('th-sum-rejected', rejected);

    renderTaskHistoryList('all');
  } catch (e) {
    list.innerHTML = `<div class="th-empty"><div class="th-empty-icon">⚠️</div><div class="th-empty-text">Yüklenemedi</div></div>`;
  }
}

function filterTaskHistory(btn, filter) {
  document.querySelectorAll('.th-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTaskHistoryList(filter);
}

function renderTaskHistoryList(filter) {
  const list = document.getElementById('task-history-list');
  if (!list) return;
  const all  = state.taskHistoryData || [];
  const subs = filter === 'all' ? all : all.filter(s => s.status === filter);

  if (!subs.length) {
    const labels = { all:'Henüz hiç görev gönderilmedi', approved:'Onaylanan görev yok', review:'Bekleyen görev yok', rejected:'Reddedilen görev yok' };
    list.innerHTML = `<div class="th-empty"><div class="th-empty-icon">📭</div><div class="th-empty-text">${labels[filter] || 'Görev yok'}</div><div class="th-empty-sub">Görevler sekmesinden yeni görev tamamla</div></div>`;
    return;
  }

  const statusCfg = {
    approved: { cls: 'th-approved', label: 'Onaylandı ✓' },
    review:   { cls: 'th-review',   label: 'İnceleniyor' },
    rejected: { cls: 'th-rejected', label: 'Reddedildi'  },
    pending:  { cls: 'th-review',   label: 'Bekliyor'    }
  };

  list.innerHTML = subs.map(s => {
    const task   = s.tasks || {};
    const cfg    = statusCfg[s.status] || statusCfg.pending;
    const date   = new Date(s.submitted_at).toLocaleDateString('tr-TR', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
    const reviewed = s.reviewed_at ? new Date(s.reviewed_at).toLocaleDateString('tr-TR', { day:'2-digit', month:'short' }) : null;

    return `<div class="th-item">
      <div class="th-icon">${task.emoji || '📋'}</div>
      <div class="th-body">
        <div class="th-name">${task.title || 'Görev'}</div>
        <div class="th-date">Gönderildi: ${date}</div>
        ${reviewed ? `<div class="th-date">İncelendi: ${reviewed}</div>` : ''}
        ${s.rejection_reason ? `<div class="th-reject-reason">❌ ${s.rejection_reason}</div>` : ''}
      </div>
      <div class="th-right">
        ${s.status === 'approved' ? `<div class="th-coin">+${task.coin_reward || 0} 🪙</div><div class="th-xp">+${task.xp_reward || 0} XP</div>` : ''}
        <div class="th-status ${cfg.cls}">${cfg.label}</div>
      </div>
    </div>`;
  }).join('');
}

/* ─── REWARD MODAL ─── */
function openRewardModal(card) {
  if (card.classList.contains('locked')) return;
  document.getElementById('mr-emoji').textContent = card.dataset.emoji;
  document.getElementById('mr-name').textContent  = card.dataset.name;
  document.getElementById('mr-disc').textContent  = card.dataset.disc;
  document.getElementById('mr-cost').textContent  = card.dataset.cost + ' GPoint harcanacak';

  document.getElementById('mr-main').style.display    = 'block';
  document.getElementById('mr-success').style.display = 'none';

  state.currentReward = card.dataset;
  openModal('modal-reward');
}

function openCamera() {
  closeModal('modal-reward');
  document.getElementById('camera-overlay').style.display = 'flex';
}
function closeCamera() {
  document.getElementById('camera-overlay').style.display = 'none';
}
async function simulateQR() {
  closeCamera();
  const cost     = parseInt(state.currentReward?.cost || 0);
  const rewardId = state.currentReward?.id;

  try {
    if (rewardId && state.user.id) {
      await sbRedeemReward(state.user.id, rewardId);
      const newCoin = Math.max(0, state.user.coin - cost);
      await sbUpdateStats(state.user.id, {
        coin: newCoin,
        rewards_used: (state.user.rewardsUsed || 0) + 1
      });
      state.user.coin = newCoin;
      state.user.rewardsUsed = (state.user.rewardsUsed || 0) + 1;
    } else {
      state.user.coin = Math.max(0, state.user.coin - cost);
    }
  } catch (e) {
    state.user.coin = Math.max(0, state.user.coin - cost);
  }

  refreshCoinDisplays();
  loadRewardsAndRender();

  openModal('modal-reward');
  document.getElementById('mr-main').style.display    = 'none';
  document.getElementById('mr-success').style.display = 'block';
  showToast('Ödül kullanıldı! 🎉');
}

// ---------------- Validation Helpers ----------------
// Simple in-memory username store
const existingUsernames = ['admin','user1','omur'];

// ---------------- Rewards availability ----------------
function updateRewardsAvailability(){
  const coins = Number(state.user.coin || 0);
  document.querySelectorAll('.reward-card').forEach(card=>{
    const cost = parseInt(card.dataset.cost || '0');
    const badge = card.querySelector('.rc-badge');
    const costEl = card.querySelector('.rc-cost');
    const lockOverlay = card.querySelector('.lock-overlay');
    if (coins >= cost) {
      card.classList.remove('locked');
      card.classList.add('unlocked');
      if (badge) { badge.className = 'rc-badge unlocked-badge'; badge.textContent = 'Kullanılabilir'; }
      if (costEl) { costEl.classList.remove('rc-locked'); costEl.textContent = cost + ' GPoint'; }
      if (lockOverlay) lockOverlay.style.display = 'none';
    } else {
      card.classList.remove('unlocked');
      card.classList.add('locked');
      if (badge) { badge.className = 'rc-badge locked-badge'; badge.textContent = cost + ' GPoint Gerekli'; }
      if (costEl) { costEl.classList.add('rc-locked'); costEl.textContent = cost + ' GPoint'; }
      if (lockOverlay) lockOverlay.style.display = 'flex';
    }
  });
}

// refresh various coin displays across the UI
function refreshCoinDisplays(){
  const u = state.user;
  const c  = Number(u.coin  || 0);
  const x  = u.xp   || 0;
  const r  = u.rank  || 0;

  const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

  // Topbar
  s('topbar-coin', c);
  s('topbar-xp',   formatXP(x));

  // Home stats
  s('home-stat-coin', c);
  s('home-stat-xp',   formatXP(x));
  s('home-stat-rank', r > 0 ? '#' + r : '—');

  // Home XP bar
  const rnkH  = levelRank(xpToLevel(x));
  const curTH = LEVEL_THRESHOLDS[rnkH];
  const nxtTH = LEVEL_THRESHOLDS[rnkH + 1];
  const pctH  = nxtTH ? Math.min(100, Math.round(((x - curTH.xp) / (nxtTH.xp - curTH.xp)) * 100)) : 100;
  const fillH = document.querySelector('.home-xp-fill');
  const curH  = document.querySelector('.home-xp-cur');
  const nxtH  = document.querySelector('.home-xp-next');
  if (fillH) fillH.style.width = pctH + '%';
  if (curH)  curH.textContent  = x.toLocaleString('tr') + ' XP';
  if (nxtH)  nxtH.textContent  = nxtTH ? (nxtTH.name + ' için ' + nxtTH.xp.toLocaleString('tr') + ' XP') : 'Zirvedesin! 🌟';

  // Home level chip
  const lvlChip = document.querySelector('.home-chip-level');
  if (lvlChip) lvlChip.textContent = levelEmoji(u.level) + ' ' + u.level + ' Üye';

  // Home streak chip
  const strChip = document.querySelector('.home-chip-streak');
  if (strChip) strChip.textContent = '🔥 ' + (u.streak || 0) + ' günlük seri';

  // Rewards coin bar
  const csb = document.querySelector('.csb-val');
  if (csb) csb.textContent = c.toLocaleString('tr');

  // Leaderboard "Sen" row
  s('lb-my-xp',    x.toLocaleString('tr') + ' XP');
  s('lb-my-pos',   r > 0 ? r : '—');
  s('lb-my-level', levelEmoji(u.level) + ' ' + u.level);
  const lbAv = document.getElementById('lb-my-avatar');
  if (lbAv) lbAv.textContent = (u.username || u.name || 'U')[0].toUpperCase();
}

// Login validation helpers
function clearLoginErrors(){
  ['login-err-identifier', 'login-err-pass'].forEach(id=>{
    const e=document.getElementById(id); if(e) e.textContent='';
  });
}
function showLoginFieldError(id, msg){
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.color = '#ffbaba'; }
}
function validatePasswordLogin(p, identifier){
  if (!p) return 'Şifre boş olamaz';
  if (p.length < 8) return 'Şifre en az 8 karakter olmalı';
  if (/\s/.test(p)) return 'Şifre boşluk içeremez';
  if (identifier && p === identifier) return 'Şifre kullanıcı/e-posta ile aynı olamaz';
  if (!/[A-Z]/.test(p)) return 'Şifre en az 1 büyük harf içermeli';
  if (!/[a-z]/.test(p)) return 'Şifre en az 1 küçük harf içermeli';
  if (!/[0-9]/.test(p)) return 'Şifre en az 1 sayı içermeli';
  return true;
}

function showFieldError(id, msg){
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.color = '#ffbaba'; }
}
function clearAllErrors(){
  ['err-name','err-username','err-pass','err-dob','err-gender','err-kvk'].forEach(id=>{
    const e=document.getElementById(id); if(e) e.textContent='';
  });
}

function validateName(n){
  if (!n) return false;
  // if contains any digit
  return !/\d/.test(n);
}
function validateEmail(e){
  return /.+@.+\..+/.test(e);
}
function validateUsername(u){
  if (!u) return 'Kullanıcı adı boş olamaz';
  if (u.length < 3 || u.length > 20) return 'Kullanıcı adı 3-20 karakter olmalı';
  if (/\s/.test(u)) return 'Kullanıcı adında boşluk kullanamazsınız';
  if (/^[0-9]/.test(u)) return 'Kullanıcı adı sayı ile başlayamaz';
  if (/[çğıöşüÇĞİÖŞÜ]/.test(u)) return 'Türkçe karakter kullanamazsınız';
  if (/[._]$/.test(u)) return 'Kullanıcı adı nokta veya alt çizgi ile bitemez';
  if (existingUsernames.includes(u.toLowerCase())) return 'Bu kullanıcı adı zaten alınmış';
  return true;
}
function validatePassword(p, username){
  if (!p) return 'Şifre boş olamaz';
  if (p.length < 8) return 'Şifre en az 8 karakter olmalı';
  if (/\s/.test(p)) return 'Şifre boşluk içeremez';
  if (username && p === username) return 'Şifre kullanıcı adı ile aynı olamaz';
  if (!/[A-Z]/.test(p)) return 'Şifre en az 1 büyük harf içermeli';
  if (!/[a-z]/.test(p)) return 'Şifre en az 1 küçük harf içermeli';
  if (!/[0-9]/.test(p)) return 'Şifre en az 1 sayı içermeli';
  return true;
}
function validateDOB(d){
  if (!d) return false;
  const y = new Date(d).getFullYear();
  return y >= 1999 && y <= 2013;
}

/* ─── MODAL HELPERS ─── */
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
// Close on backdrop click (delegated)
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) closeModal(this.id);
  });
  overlay.querySelector('.modal-box')?.addEventListener('click', e => e.stopPropagation());
});

/* ─── TOAST ─── */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  el.style.cssText = `
    position:fixed;bottom:90px;left:50%;transform:translateX(-50%);
    background:#1c1e28;border:1px solid var(--accent);
    color:#f0f0f5;padding:10px 18px;border-radius:30px;
    font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;
    z-index:9999;animation:fadeUp .3s ease;white-space:nowrap;
    box-shadow:0 4px 20px rgba(0,0,0,0.4);
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

/* ─── KOZMETİK MAĞAZASI ─── */
const COSMETICS = [
  // Çerçeveler
  { id:'frame_gold',    type:'frame',   name:'Altın Çerçeve',    emoji:'⭐', price:150, desc:'Altın renkli profil çerçevesi' },
  { id:'frame_royal',   type:'frame',   name:'Kraliyet',          emoji:'👑', price:300, desc:'Mor & altın degradeli çerçeve' },
  { id:'frame_neon',    type:'frame',   name:'Neon',              emoji:'⚡', price:200, desc:'Cyan neon glow çerçevesi' },
  { id:'frame_fire',    type:'frame',   name:'Ateş',              emoji:'🔥', price:350, desc:'Kırmızı-turuncu ateş çerçeve' },
  { id:'frame_galaxy',  type:'frame',   name:'Galaksi',           emoji:'🌌', price:400, desc:'Mor galaksi çerçevesi' },
  // Kart arka planı
  { id:'card_midnight', type:'card_bg', name:'Gece Yarısı',       emoji:'🌙', price:120, desc:'Derin lacivert arka plan' },
  { id:'card_forest',   type:'card_bg', name:'Orman',             emoji:'🌿', price:120, desc:'Koyu yeşil arka plan' },
  { id:'card_sunset',   type:'card_bg', name:'Gün Batımı',        emoji:'🌅', price:150, desc:'Turuncu-kırmızı gradient' },
  { id:'card_ocean',    type:'card_bg', name:'Okyanus',           emoji:'🌊', price:150, desc:'Derin mavi gradient' },
  // Unvanlar
  { id:'title_aktif',   type:'title',   name:'⚡ Aktif Üye',      emoji:'⚡', price:80,  desc:'Aktif üye unvanı', val:'⚡ Aktif Üye' },
  { id:'title_oncu',    type:'title',   name:'🚀 Öncü',           emoji:'🚀', price:160, desc:'Öncü üye unvanı',  val:'🚀 Öncü' },
  { id:'title_legend',  type:'title',   name:'🌟 Legend',         emoji:'🌟', price:250, desc:'Efsane unvanı',    val:'🌟 Legend' },
  { id:'title_scholar', type:'title',   name:'📚 Akademisyen',    emoji:'📚', price:120, desc:'Akademisyen unvanı', val:'📚 Akademisyen' },
];

let _cosmTabActive = 'frame';

function toggleCosmAccordion(btn) {
  btn.closest('.cosm-accordion-wrap').classList.toggle('open');
}

function switchCosmTab(btn, type) {
  document.querySelectorAll('.cosm-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  _cosmTabActive = type;
  renderCosmGrid(type);
}

function renderCosmGrid(type) {
  const grid = document.getElementById('cosm-grid');
  if (!grid) return;
  const items  = COSMETICS.filter(c => c.type === type);
  const owned  = state.user.cosmetics || {};
  const gcoin  = Number(state.user.gcoin || 0);

  grid.innerHTML = items.map(item => {
    const equip  = owned[type] === item.id;
    const canBuy = gcoin >= item.price && !equip;
    return `<div class="cosm-card ${equip ? 'cosm-equipped' : ''}">
      <div class="cosm-preview cosm-prev-${item.id}">
        <span class="cosm-prev-emoji">${item.emoji}</span>
      </div>
      <div class="cosm-name">${item.name}</div>
      <div class="cosm-desc">${item.desc}</div>
      <div class="cosm-footer">
        ${equip
          ? `<button class="cosm-btn cosm-btn-unequip" onclick="unequipCosmetic('${type}')">Çıkar</button>`
          : `<button class="cosm-btn ${canBuy?'cosm-btn-buy':'cosm-btn-locked'}"
               onclick="buyCosmetic('${item.id}')" ${canBuy?'':'disabled'}>
               💎 ${item.price}
             </button>`}
      </div>
    </div>`;
  }).join('');
}

async function buyCosmetic(itemId) {
  const item = COSMETICS.find(c => c.id === itemId);
  if (!item) return;
  const gcoin = Number(state.user.gcoin || 0);
  if (gcoin < item.price) { showToast('Yeterli GCoin yok 💎'); return; }

  try {
    const newGcoin = gcoin - item.price;
    await sbUpdateStats(state.user.id, { gcoin: newGcoin });
    const newCosmetics = { ...state.user.cosmetics, [item.type]: item.id };
    await sb.from('profiles').update({ equipped_cosmetics: newCosmetics }).eq('id', state.user.id);
    state.user.gcoin = newGcoin;
    state.user.cosmetics = newCosmetics;
    refreshCoinDisplays();
    applyCosmetics();
    renderCosmGrid(item.type);
    showToast(item.emoji + ' ' + item.name + ' takıldı!');
  } catch(e) {
    showToast('Hata: ' + (e.message || 'İşlem başarısız'));
  }
}

async function unequipCosmetic(type) {
  try {
    const newCosmetics = { ...state.user.cosmetics, [type]: '' };
    await sb.from('profiles').update({ equipped_cosmetics: newCosmetics }).eq('id', state.user.id);
    state.user.cosmetics = newCosmetics;
    applyCosmetics();
    renderCosmGrid(type);
    showToast('Kozmetik çıkarıldı');
  } catch(e) { showToast('Hata oluştu'); }
}

function applyCosmetics() {
  const c = state.user.cosmetics || {};

  // Frame
  const allFrames = COSMETICS.filter(x => x.type === 'frame').map(x => 'cosm-' + x.id);
  document.querySelectorAll('.user-avatar, .profile-avatar, .edit-avatar').forEach(el => {
    el.classList.remove(...allFrames);
    if (c.frame) el.classList.add('cosm-' + c.frame);
  });

  // Card bg
  const profileCard = document.querySelector('.profile-card');
  const allCards = COSMETICS.filter(x => x.type === 'card_bg').map(x => 'cosm-' + x.id);
  if (profileCard) {
    profileCard.classList.remove(...allCards);
    if (c.card_bg) profileCard.classList.add('cosm-' + c.card_bg);
  }

  // Title
  const titleEl = document.getElementById('profile-cosm-title');
  if (titleEl) {
    const t = COSMETICS.find(x => x.id === c.title);
    titleEl.textContent = t ? t.val : '';
    titleEl.style.display = t ? '' : 'none';
  }
}

/* ─── CUMA ÇARKI ─── */
const WHEEL_PRIZES = [
  { emoji: '🪙', label: '10 GCoin',  coin: 10,  xp: 0,   color: '#facc15' },
  { emoji: '✨', label: '100 XP',    coin: 0,   xp: 100, color: '#312e81' },
  { emoji: '🪙', label: '25 GCoin',  coin: 25,  xp: 0,   color: '#f97316' },
  { emoji: '⭐', label: '200 XP',    coin: 0,   xp: 200, color: '#1e40af' },
  { emoji: '🪙', label: '50 GCoin',  coin: 50,  xp: 0,   color: '#facc15' },
  { emoji: '✨', label: '50 XP',     coin: 0,   xp: 50,  color: '#4c1d95' },
  { emoji: '🏆', label: '100 GCoin', coin: 100, xp: 0,   color: '#ea580c' },
  { emoji: '🎁', label: '30G+150XP', coin: 30,  xp: 150, color: '#6d28d9' },
];

let wheelSpinning = false;
let wheelAngle = 0;

function isFriday() {
  return new Date().getDay() === 5;
}

async function checkFridayWheel() {
  if ((!isFriday() && !state.beta) || !state.user.id) return;
  try {
    const spin = await sbCheckWeeklySpin(state.user.id);
    if (!spin || state.beta) {
      const btn = document.getElementById('wheel-float-btn');
      if (btn) btn.classList.add('visible');
    }
  } catch (e) { /* silent */ }
}

function drawWheel(rotDeg) {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const cx = W / 2, cy = W / 2;
  const r = cx - 4;
  const count = WHEEL_PRIZES.length;
  const arcSize = (2 * Math.PI) / count;
  const rotRad = rotDeg * (Math.PI / 180);

  ctx.clearRect(0, 0, W, W);

  WHEEL_PRIZES.forEach((prize, i) => {
    const start = rotRad + i * arcSize;
    const end   = start + arcSize;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = prize.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Text label
    const lightSlice = ['#facc15','#f97316','#ea580c'].includes(prize.color);
    const textColor  = lightSlice ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.92)';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + arcSize / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '14px serif';
    ctx.fillText(prize.emoji, r * 0.66, -9);
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = textColor;
    ctx.fillText(prize.label, r * 0.66, 7);
    ctx.restore();
  });

  // Center circle
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
  ctx.fillStyle = '#1e1b4b';
  ctx.fill();
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('G', cx, cy);
}

function openWheelModal() {
  drawWheel(wheelAngle);
  document.getElementById('wheel-result').classList.remove('show');
  const btn = document.getElementById('wheel-spin-btn');
  if (btn) { btn.disabled = false; btn.textContent = '🎡 Çevir!'; }
  openModal('modal-wheel');
}

async function spinWheel() {
  if (wheelSpinning) return;
  if (!state.user.id) { showToast('Giriş yapman gerekiyor'); return; }

  const spinBtn = document.getElementById('wheel-spin-btn');
  if (spinBtn) { spinBtn.disabled = true; spinBtn.textContent = 'Çevriliyor…'; }
  wheelSpinning = true;

  const prizeIndex = Math.floor(Math.random() * WHEEL_PRIZES.length);
  const prize = WHEEL_PRIZES[prizeIndex];

  // Calculate final angle so prizeIndex center aligns with pointer (top = -90 deg)
  const sliceDeg = 360 / WHEEL_PRIZES.length;
  const targetFinal = ((-90 - (prizeIndex + 0.5) * sliceDeg) % 360 + 360) % 360;
  const startAngle  = ((wheelAngle % 360) + 360) % 360;
  const delta = targetFinal + 5 * 360 - startAngle;

  const duration = 4000;
  const startTime = performance.now();

  function animate(now) {
    const t    = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 4); // ease-out quartic
    const cur  = startAngle + ease * delta;
    drawWheel(cur % 360);
    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      wheelAngle = ((startAngle + delta) % 360 + 360) % 360;
      drawWheel(wheelAngle);
      wheelSpinning = false;
      onSpinComplete(prize);
    }
  }
  requestAnimationFrame(animate);
}

async function onSpinComplete(prize) {
  // Build prize label
  const parts = [];
  if (prize.coin > 0) parts.push(`+${prize.coin} 🪙`);
  if (prize.xp  > 0) parts.push(`+${prize.xp} ⚡`);
  const prizeLabel = parts.join(' · ');

  // Show result overlay
  const overlay   = document.getElementById('wheel-result');
  const emojiEl   = document.getElementById('wheel-result-emoji');
  const textEl    = document.getElementById('wheel-result-text');
  const barFill   = document.getElementById('wro-bar-fill');
  if (emojiEl) emojiEl.textContent = prize.emoji;
  if (textEl)  textEl.textContent  = prizeLabel;
  if (overlay) overlay.classList.add('show');

  // Animate progress bar (3s countdown)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (barFill) barFill.style.width = '100%';
    });
  });

  // 1. Spin kaydı (hata olsa da devam et)
  try { await sbRecordWeeklySpin(state.user.id, prize.coin, prize.xp); } catch (_) {}

  // 2. İstatistik güncelle
  try {
    const newCoin = (state.user.coin || 0) + prize.coin;
    const newXp   = (state.user.xp   || 0) + prize.xp;
    await sbUpdateStats(state.user.id, { coin: newCoin, xp: newXp });
    state.user.coin  = newCoin;
    state.user.xp    = newXp;
    state.user.level = xpToLevel(newXp);
    refreshCoinDisplays();
  } catch (e) {
    showToast('İstatistik güncellenemedi: ' + (e.message || ''));
  }

  // 3. Bildirim gönder
  try {
    await sbAddNotification(
      state.user.id,
      '🎡 Şans Çarkı Ödülü',
      `Tebrikler! Çarktan ${prizeLabel} kazandın.`,
      'spin'
    );
  } catch (_) {}

  // Auto-close after 3s
  setTimeout(() => {
    closeModal('modal-wheel');
    if (overlay) overlay.classList.remove('show');
    if (barFill) barFill.style.transition = 'none';
    if (barFill) { barFill.style.width = '0%'; }
    requestAnimationFrame(() => {
      if (barFill) barFill.style.transition = 'width 3s linear';
    });
    const floatBtn = document.getElementById('wheel-float-btn');
    if (floatBtn) floatBtn.classList.remove('visible');
  }, 3000);
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', async () => {
  loadTheme();

  // Session restore: yalnızca aynı sekme yenilenirse oturumu devam ettir.
  // Yeni sekme / tarayıcı kapatıp açma → login ekranı gösterilir.
  const sameTabRefresh  = sessionStorage.getItem('genco_active');
  const savedLoginType  = sessionStorage.getItem('genco_login_type') || 'bireysel';
  try {
    const session = await sbGetSession();
    if (sameTabRefresh && session && session.user) {
      const u = session.user;
      try {
        const [profile, stats] = await Promise.all([sbGetProfile(u.id), sbGetStats(u.id)]);
        if (!profile.is_suspended) {
          state.user.id           = u.id;
          state.user.email        = u.email;
          state.user.name         = profile.full_name || profile.username || '';
          state.user.username     = profile.username  || '';
          state.user.gender       = profile.gender    || '';
          state.user.team         = profile.team      || '';
          state.user.phone        = profile.phone     || '';
          state.user.bio          = profile.bio       || '';
          state.user.instagram    = profile.instagram || '';
          state.user.twitter      = profile.twitter   || '';
          state.user.emojiStatus  = profile.emoji_status   || '';
          state.user.profileTheme = profile.profile_theme  || 'blue';
          state.user.profilePhoto = profile.profile_photo_url || '';
          state.user.friendCode   = profile.friend_code || '';
          state.user.role         = profile.role;
          state.user.coin         = stats.coin;
          state.user.gcoin        = stats.gcoin || 0;
          state.user.xp           = stats.xp;
          state.user.level        = xpToLevel(stats.xp);
          state.user.streak       = stats.streak;
          state.user.tasksCompleted = stats.tasks_completed;
          state.user.rewardsUsed    = stats.rewards_used;
          state.user.claimedRewards = stats.claimed_rewards || [];
          state.user.cosmetics      = profile.equipped_cosmetics || { frame: '', card_bg: '', title: '' };
          if (profile.role === 'admin' && savedLoginType === 'kurumsal') {
            launchApp();
            goPage('admin');
          } else {
            launchApp();
          }
          return;
        }
      } catch(e2) { /* profil yüklenemedi, normal login ekranını göster */ }
    }
  } catch(e) { /* session yok veya hata */ }
  // Setup registration form dynamic fields
  const school = document.getElementById('reg-school');
  const facultyGroup = document.getElementById('group-faculty');
  const deptGroup = document.getElementById('group-department');
  const classGroup = document.getElementById('group-class');
  const facultySel = document.getElementById('reg-faculty');
  const dept = document.getElementById('reg-department');
  const cls = document.getElementById('reg-class');
  const labelFaculty = document.getElementById('label-faculty');
  const labelClass   = document.getElementById('label-class');
  const dob = document.getElementById('reg-dob');
  if (dob) {
    dob.setAttribute('min', '1999-01-01');
    dob.setAttribute('max', '2013-12-31');
  }

  const ALKU_FACULTIES = [
    '— Seçiniz —',
    '── Fakülteler ──',
    'Eğitim Fakültesi',
    'İktisadi, İdari ve Sosyal Bilimler Fakültesi',
    'Rafet Kayış Mühendislik Fakültesi',
    'Tıp Fakültesi',
    'Sağlık Bilimleri Fakültesi',
    'Spor Bilimleri Fakültesi',
    'Sanat, Tasarım ve Mimarlık Fakültesi',
    'Gazipaşa Havacılık ve Uzay Bilimleri Fakültesi',
    'Diş Hekimliği Fakültesi',
    '── Meslek Yüksek Okulları ──',
    'Akseki Meslek Yüksekokulu',
    'Alanya Ticaret ve Sanayi Odası Meslek Yüksekokulu',
    'Alanya Ticaret ve Sanayi Odası Turizm Meslek Yüksekokulu',
    'Sağlık Hizmetleri Meslek Yüksekokulu',
    'Gazipaşa Mustafa Rahmi Büyükballı Meslek Yüksekokulu',
    'Yabancı Diller Yüksekokulu'
  ];
  const HEP_CAMPUSES = [
    '— Seçiniz —',
    'Alanya Hep Üniversitesi Merkez Kampüs',
    'Alanya Hep Üniversitesi Kale Kampüs'
  ];

  function populateFaculty(options, label) {
    facultySel.innerHTML = '';
    options.forEach((opt, i) => {
      const o = document.createElement('option');
      if (opt.startsWith('──')) {
        o.disabled = true;
        o.textContent = opt;
      } else if (i === 0) {
        o.value = '';
        o.textContent = opt;
      } else {
        o.value = opt;
        o.textContent = opt;
      }
      facultySel.appendChild(o);
    });
    if (labelFaculty) labelFaculty.textContent = label;
  }

  if (school) {
    school.addEventListener('change', (e) => {
      const v = e.target.value;
      if (!v || v === 'Okumuyorum') {
        facultyGroup.style.display = 'none';
        deptGroup.style.display = 'none';
        classGroup.style.display = 'none';
      } else if (v === 'ALKU') {
        facultyGroup.style.display = 'block';
        deptGroup.style.display = 'block';
        classGroup.style.display = 'block';
        populateFaculty(ALKU_FACULTIES, 'Fakülte / Yüksekokul');
        dept.innerHTML = '<option value="">— Bölüm seçiniz —</option>';
        cls.innerHTML = '';
        [1,2,3,4].forEach(n => { const o=document.createElement('option'); o.value=n; o.textContent=n+'. Sınıf'; cls.appendChild(o); });
        if (labelClass) labelClass.textContent = 'Sınıf';
      } else if (v === 'AlanyaHEP') {
        facultyGroup.style.display = 'block';
        deptGroup.style.display = 'block';
        classGroup.style.display = 'block';
        populateFaculty(HEP_CAMPUSES, 'Kampüs');
        dept.innerHTML = '<option value="">— Bölüm seçiniz —</option>';
        cls.innerHTML = '';
        [1,2,3,4].forEach(n => { const o=document.createElement('option'); o.value=n; o.textContent=n+'. Sınıf'; cls.appendChild(o); });
        if (labelClass) labelClass.textContent = 'Sınıf';
      } else {
        // Lise
        facultyGroup.style.display = 'none';
        deptGroup.style.display = 'none';
        classGroup.style.display = 'block';
        cls.innerHTML = '';
        [9,10,11,12].forEach(n => { const o=document.createElement('option'); o.value=n; o.textContent=n+'. Sınıf'; cls.appendChild(o); });
        if (labelClass) labelClass.textContent = 'Sınıf';
      }
    });
  }
  // emoji picker delegation
  const emojiPicker = document.getElementById('emoji-picker');
  if (emojiPicker) {
    emojiPicker.addEventListener('click', e => {
      const btn = e.target.closest('.emoji-opt');
      if (btn) selectEmoji(btn);
    });
  }

  // bio character counter
  const bioArea = document.getElementById('edit-bio');
  if (bioArea) bioArea.addEventListener('input', updateBioCount);

  // theme swatch delegation
  const themeRow = document.querySelector('.theme-swatch-row');
  if (themeRow) {
    themeRow.addEventListener('click', e => {
      const btn = e.target.closest('.theme-swatch');
      if (btn) selectProfileTheme(btn);
    });
  }

  // ensure rewards reflect current coin amount
  updateRewardsAvailability();
  refreshCoinDisplays();
});

async function loadLeaderboard() {
  try {
    const data = await sbGetLeaderboard();
    const myId = state.user?.id;

    const countEl = document.getElementById('lb-count');
    if (countEl) countEl.textContent = data.length + ' katılımcı';

    let myRank = 0;
    data.forEach((u, i) => { if (u.id === myId) myRank = i + 1; });
    if (myRank > 0) { state.user.rank = myRank; refreshCoinDisplays(); }

    function getName(u) {
      const p = u.profiles;
      if (!p) return 'Kullanıcı';
      return p.username || p.full_name || 'Kullanıcı';
    }
    function getInitial(u) { return (getName(u)[0] || '?').toUpperCase(); }
    function getPhotoStyle(u) {
      const photo = u.profiles?.profile_photo_url || '';
      if (photo) return `style="background-image:url('${photo}');background-size:cover;background-position:center;color:transparent;font-size:0"`;
      return '';
    }

    // Podium: visual order is 2nd, 1st, 3rd
    const pod = document.getElementById('lb-podium');
    if (pod) {
      const visualOrder = [data[1], data[0], data[2]];
      const ranks       = [2, 1, 3];
      pod.innerHTML = visualOrder.map((u, i) => {
        const r = ranks[i];
        if (!u) return `<div class="lb-pod lb-pod-${r}"><div class="lb-pod-av">—</div><div class="lb-pod-name">—</div><div class="lb-pod-xp">0 XP</div><div class="lb-pod-stand lb-stand-${r}"><span>${r}</span></div></div>`;
        const isMe  = u.id === myId;
        const crown = r === 1 ? '<div class="lb-pod-crown">👑</div>' : '';
        const photoS = getPhotoStyle(u);
        return `<div class="lb-pod lb-pod-${r}${isMe ? ' lb-pod-me' : ''}">
          ${crown}
          <div class="lb-pod-av${isMe ? ' lb-av-me' : ''}" ${photoS}>${photoS ? '' : getInitial(u)}</div>
          <div class="lb-pod-name">${getName(u)}${isMe ? ' <span class="lb-me-tag">Sen</span>' : ''}</div>
          <div class="lb-pod-xp">${(u.xp || 0).toLocaleString('tr')} XP</div>
          <div class="lb-pod-stand lb-stand-${r}"><span>${r}</span></div>
        </div>`;
      }).join('');
    }

    // List: rank 4-10 arası (max 7 kişi)
    const list = document.getElementById('lb-list');
    if (list) {
      const rest = data.slice(3, 10);
      if (!rest.length) {
        list.innerHTML = '';
      } else {
        list.innerHTML = rest.map((u, i) => {
          const rank = i + 4;
          const isMe = u.id === myId;
          const lvl  = u.level || xpToLevel(u.xp || 0);
          const photoS = getPhotoStyle(u);
          return `<div class="lb-row-new${isMe ? ' lb-row-me' : ''}">
            <div class="lb-rn-pos">${rank}</div>
            <div class="lb-rn-av${isMe ? ' lb-av-me' : ''}" ${photoS}>${photoS ? '' : getInitial(u)}</div>
            <div class="lb-rn-info">
              <div class="lb-rn-name">${getName(u)}${isMe ? ' <span class="lb-me-tag">Sen</span>' : ''}</div>
              <div class="lb-rn-lvl">${levelEmoji(lvl)} ${lvl}</div>
            </div>
            <div class="lb-rn-xp">${(u.xp || 0).toLocaleString('tr')} XP</div>
          </div>`;
        }).join('');
      }
    }

    // Update "my position" sticky row at the bottom
    const myRow = document.querySelector('.lb-row-me.lb-my-row-sticky');
    if (myRank > 0) {
      const me = data[myRank - 1];
      if (me) {
        const lvl = me.level || xpToLevel(me.xp || 0);
        const s = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        s('lb-my-pos',   myRank);
        s('lb-my-xp',    (me.xp || 0).toLocaleString('tr') + ' XP');
        s('lb-my-level', levelEmoji(lvl) + ' ' + lvl);
        const av = document.getElementById('lb-my-avatar');
        if (av) {
          const photo = me.profiles?.profile_photo_url || '';
          if (photo) {
            av.style.backgroundImage = `url('${photo}')`;
            av.style.backgroundSize = 'cover';
            av.style.backgroundPosition = 'center';
            av.textContent = '';
          } else {
            av.style.backgroundImage = '';
            av.textContent = getInitial(me);
          }
        }
        const nameEl = document.getElementById('lb-my-name');
        if (nameEl) nameEl.innerHTML = getName(me) + ' &nbsp;<span class="lb-me-tag">Sen</span>';
      }
    } else {
      // Sıralamada yoksa kendi bilgilerini göster
      const s = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      s('lb-my-pos',   '—');
      s('lb-my-xp',    (state.user.xp || 0).toLocaleString('tr') + ' XP');
      s('lb-my-level', levelEmoji(state.user.level) + ' ' + state.user.level);
    }
  } catch (e) {
    console.error('loadLeaderboard error:', e);
    showToast('Sıralama yüklenemedi');
  }
}

function togglePassVis(btn) {
  const input = btn.previousElementSibling;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.querySelector('.eye-show').style.display = isHidden ? 'none'  : '';
  btn.querySelector('.eye-hide').style.display = isHidden ? ''      : 'none';
}

function switchLbPeriod(btn) {
  document.querySelectorAll('.lb-period-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadLeaderboard();
}

/* ─── ADMIN ─── */
function switchAdminTab(btn, tabId) {
  document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.adm-tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('adm-tab-' + tabId).classList.add('active');
}

function switchAdminSection(btn, tabId) {
  document.querySelectorAll('.adm-nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.adm-tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('adm-tab-' + tabId).classList.add('active');
  if (tabId === 'dashboard') { loadAdminUsers(); loadAdminDashboard(); }
  if (tabId === 'approvals') loadAdminApprovals();
  if (tabId === 'tasks')     loadAdminTasks();
  if (tabId === 'rewards')   loadAdminRewards();
  if (tabId === 'messages')  loadAdminMessages();
  if (tabId === 'activity')  loadAdminActivity();
  if (tabId === 'daily')     loadAdminDailyTasks();
  if (tabId === 'events')    loadAdminEvents();
  if (tabId === 'partners')  loadAdminPartners();
  if (tabId === 'profile')   loadAdminProfile();
}

async function loadAdminApprovals(force = false) {
  const list = document.getElementById('approval-list');
  if (!list) return;
  if (!force && cacheValid('approvals') && state.adminAllSubmissions) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const subs = await sbGetAllSubmissions();
    state.adminAllSubmissions = subs;
    cacheSet('approvals');
    const pending  = subs.filter(s => s.status === 'review');
    const approved = subs.filter(s => s.status === 'approved');
    const rejected = subs.filter(s => s.status === 'rejected');
    updateAdminPending(pending.length);
    document.querySelectorAll('.adm-filter').forEach(btn => {
      const oc = btn.getAttribute('onclick') || '';
      if (oc.includes("'pending'"))  btn.innerHTML = `Bekleyen <span>${pending.length}</span>`;
      if (oc.includes("'approved'")) btn.innerHTML = `Onaylanan <span>${approved.length}</span>`;
      if (oc.includes("'rejected'")) btn.innerHTML = `Reddedilen <span>${rejected.length}</span>`;
    });
    renderApprovalList('pending');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

function renderApprovalList(filter) {
  const list = document.getElementById('approval-list');
  if (!list) return;
  const subs = state.adminAllSubmissions || [];
  const statusMap = { pending: 'review', approved: 'approved', rejected: 'rejected' };
  const filtered = subs.filter(s => s.status === (statusMap[filter] || 'review'));

  if (!filtered.length) {
    const labels = { pending: 'Bekleyen onay yok', approved: 'Onaylanan görev yok', rejected: 'Reddedilen görev yok' };
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">✅</div><div>${labels[filter] || 'Görev yok'}</div></div>`;
    return;
  }

  list.innerHTML = filtered.map(s => {
    const isPending = s.status === 'review';
    return `
      <div class="approval-card" data-sub-id="${s.id}" data-user-id="${s.user_id}">
        <div class="apv-top">
          <div class="apv-user">
            <div class="apv-avatar">${(s.profiles?.username || s.profiles?.full_name || '?')[0].toUpperCase()}</div>
            <div class="apv-info">
              <div class="apv-name">${s.profiles?.full_name || s.profiles?.username || 'Kullanıcı'}</div>
              <div class="apv-task">${s.tasks?.emoji || '📋'} ${s.tasks?.title || 'Görev'}</div>
            </div>
          </div>
          <div class="apv-reward">+${s.tasks?.coin_reward || 0} 🪙</div>
        </div>
        ${s.proof_url
          ? `<img class="apv-proof" src="${s.proof_url}" alt="Kanıt" onclick="window.open('${s.proof_url}','_blank')">`
          : '<div class="apv-no-proof">📎 Kanıt fotoğrafı yüklenmemiş</div>'}
        ${(s.description || s.submission_date) ? `<div class="apv-extra">
          ${s.description ? `<div class="apv-extra-desc">💬 ${escHtml(s.description)}</div>` : ''}
          ${s.submission_date ? `<div class="apv-extra-date">📅 ${s.submission_date}</div>` : ''}
        </div>` : ''}
        ${isPending
          ? `<div class="apv-actions">
               <button class="apv-btn reject" onclick="rejectApproval(this)">✕ Reddet</button>
               <button class="apv-btn approve" onclick="approveApproval(this)">✓ Onayla</button>
             </div>`
          : `<div class="apv-status-tag ${s.status}">${s.status === 'approved' ? '✅ Onaylandı' : '❌ Reddedildi'}</div>`
        }
      </div>`;
  }).join('');
}

async function loadAdminUsers(force = false) {
  const list = document.getElementById('adm-user-list');
  if (!list) return;
  if (!force && cacheValid('users') && state.adminAllUsers) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const _timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000));
    const users = await Promise.race([sbGetAllUsers(), _timeout]);
    state.adminAllUsers = users;
    cacheSet('users');
    const statEl = document.getElementById('adm-stat-users');
    if (statEl) statEl.textContent = users.length;
    if (!users.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">👥</div><div>Henüz kullanıcı yok</div></div>`;
      return;
    }
    list.innerHTML = users.map(u => {
      const suspended = u.is_suspended;
      const initial   = (u.username || u.full_name || '?')[0].toUpperCase();
      const photoStyle = u.profile_photo_url
        ? `style="background-image:url('${u.profile_photo_url}');background-size:cover;background-position:center;color:transparent"`
        : '';
      return `
      <div class="adm-user-row adm-item-row" data-level="${xpToLevel(u.user_stats?.xp || 0)}" data-suspended="${!!suspended}" style="${suspended ? 'opacity:0.5' : ''}">
        <div class="adm-item-avatar ${suspended ? 'suspended' : ''}" ${photoStyle}>${u.profile_photo_url ? '' : initial}</div>
        <div class="adm-item-info">
          <div class="adm-item-name">${u.full_name || u.username || 'İsimsiz'} ${suspended ? '<span style="font-size:10px;color:#ef4444">⏸ Askıda</span>' : ''}</div>
          <div class="adm-item-sub">@${u.username || '—'} · ${u.team || 'Takım yok'} · ${u.user_stats?.xp || 0} XP</div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-act-btn" onclick="openUserDetailModal('${u.id}')">⚙️</button>
        </div>
      </div>`;
    }).join('');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div><button class="adm-modal-btn-secondary" style="margin-top:10px;font-size:13px" onclick="loadAdminUsers(true)">↻ Tekrar Dene</button></div>`;
  }
}

function openUserDetailModal(userId) {
  const u = (state.adminAllUsers || []).find(x => x.id === userId);
  if (!u) return;
  state.managingUser = u;

  const av = document.getElementById('adm-user-detail-av');
  av.textContent = (u.username || u.full_name || '?')[0].toUpperCase();
  av.className = 'adm-user-modal-av' + (u.is_suspended ? ' suspended' : '');

  document.getElementById('adm-user-modal-name').textContent   = u.full_name || u.username || 'Kullanıcı';
  document.getElementById('adm-user-detail-sub').textContent   = `@${u.username || '—'} · ${u.team || 'Takım yok'}`;
  document.getElementById('adm-user-xp').textContent           = u.user_stats?.xp    || 0;
  document.getElementById('adm-user-coin').textContent         = u.user_stats?.coin  || 0;
  document.getElementById('adm-user-tasks').textContent        = u.user_stats?.tasks_completed || 0;
  document.getElementById('adm-user-streak').textContent       = u.user_stats?.streak || 0;

  const suspBtn = document.getElementById('adm-suspend-btn');
  if (suspBtn) {
    suspBtn.textContent   = u.is_suspended ? '▶ Aktif Et' : '⏸ Askıya Al';
    suspBtn.style.color   = u.is_suspended ? '#10b981' : '';
    suspBtn.style.borderColor = u.is_suspended ? 'rgba(16,185,129,0.3)' : '';
  }

  document.getElementById('adm-give-coin').value = '';
  document.getElementById('adm-give-xp').value   = '';
  document.getElementById('adm-notif-msg').value  = '';
  openModal('modal-admin-user');
}

async function adjustUserBalance(sign) {
  const u = state.managingUser;
  if (!u) return;
  const coinAmt = parseInt(document.getElementById('adm-give-coin').value) || 0;
  const xpAmt   = parseInt(document.getElementById('adm-give-xp').value)   || 0;
  if (coinAmt < 1 && xpAmt < 1) { showToast('Coin veya XP miktarı girin'); return; }

  const coinDelta = coinAmt * sign;
  const xpDelta   = xpAmt   * sign;

  const curCoin = u.user_stats?.coin || 0;
  const curXp   = u.user_stats?.xp   || 0;
  if (sign === -1 && coinAmt > 0 && curCoin < coinAmt) { showToast('Kullanıcının yeterli coin\'i yok'); return; }
  if (sign === -1 && xpAmt   > 0 && curXp   < xpAmt)   { showToast('Kullanıcının yeterli XP\'si yok'); return; }

  try {
    await sbAdminGiveBonus(u.id, coinDelta, xpDelta);

    const action = sign === 1 ? 'eklendi' : 'çıkarıldı';
    const parts  = [];
    if (coinAmt > 0) parts.push(`${sign === 1 ? '+' : '-'}${coinAmt} 🪙`);
    if (xpAmt   > 0) parts.push(`${sign === 1 ? '+' : '-'}${xpAmt} XP`);
    const notifTitle = sign === 1 ? 'Admin Bonusu 🎁' : 'Admin Düzeltmesi ⚠️';
    await sbAdminSendNotif(u.id, notifTitle, `${parts.join(' ve ')} hesabından ${action}.`, sign === 1 ? 'bonus' : 'admin_message');

    if (u.user_stats) {
      u.user_stats.coin = Math.max(0, curCoin + coinDelta);
      u.user_stats.xp   = Math.max(0, curXp   + xpDelta);
    }
    document.getElementById('adm-user-coin').textContent = u.user_stats?.coin || 0;
    document.getElementById('adm-user-xp').textContent   = u.user_stats?.xp   || 0;
    document.getElementById('adm-give-coin').value = '';
    document.getElementById('adm-give-xp').value   = '';
    showToast(sign === 1 ? '✓ Verildi' : '✓ Alındı');
  } catch (e) {
    showToast('Hata: ' + e.message);
  }
}

async function sendUserNotif() {
  const u = state.managingUser;
  if (!u) return;
  const msg = document.getElementById('adm-notif-msg').value.trim();
  if (!msg) { showToast('Mesaj boş olamaz'); return; }
  try {
    await sbAdminSendNotif(u.id, 'Admin Mesajı 📢', msg, 'admin_message');
    document.getElementById('adm-notif-msg').value = '';
    showToast('Bildirim gönderildi ✓');
  } catch (e) {
    showToast('Hata: ' + e.message);
  }
}

async function toggleUserSuspend() {
  const u = state.managingUser;
  if (!u) return;
  const newVal = !u.is_suspended;
  try {
    await sbSuspendUser(u.id, newVal);
    u.is_suspended = newVal;
    const btn = document.getElementById('adm-suspend-btn');
    if (btn) {
      btn.textContent       = newVal ? '▶ Aktif Et' : '⏸ Askıya Al';
      btn.style.color       = newVal ? '#10b981' : '';
      btn.style.borderColor = newVal ? 'rgba(16,185,129,0.3)' : '';
    }
    const av = document.getElementById('adm-user-detail-av');
    if (av) av.className = 'adm-user-modal-av' + (newVal ? ' suspended' : '');
    showToast(newVal ? 'Kullanıcı askıya alındı' : 'Kullanıcı aktif edildi');
    cacheClear('users'); loadAdminUsers();
  } catch (e) {
    showToast('Hata: ' + e.message);
  }
}

function deleteUserAccount(btn) {
  const u = state.managingUser;
  if (!u) return;
  const displayName = u.full_name || u.username || 'Bu kullanıcı';
  showConfirm(
    `"${displayName}" adlı kullanıcıyı ve tüm verilerini kalıcı olarak silmek istediğine emin misin?`,
    '🗑️ Evet, Sil',
    async () => {
      btn.disabled = true;
      btn.textContent = 'Siliniyor…';
      try {
        await sbDeleteUserAllData(u.id);
        if (state.adminAllUsers) {
          state.adminAllUsers = state.adminAllUsers.filter(x => x.id !== u.id);
        }
        closeModal('modal-admin-user');
        showToast('Kullanıcı ve tüm verileri silindi');
        cacheClear('users'); loadAdminUsers(true);
      } catch (e) {
        showToast('Hata: ' + e.message);
        btn.disabled = false;
        btn.textContent = '🗑️ Sil';
      }
    }
  );
}

async function loadAdminTasks(force = false) {
  const list = document.getElementById('adm-task-list');
  if (!list) return;
  if (!force && cacheValid('tasks') && state.adminTasks) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const tasks = await sbGetTasks();
    state.adminTasks = tasks;
    cacheSet('tasks');
    const statEl = document.getElementById('adm-stat-tasks');
    if (statEl) statEl.textContent = tasks.length;
    if (!tasks.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">📋</div><div>Henüz görev yok</div></div>`;
      return;
    }
    list.innerHTML = tasks.map(t => `
      <div class="adm-item-row" data-id="${t.id}">
        <input type="checkbox" class="adm-bulk-check task-check" data-id="${t.id}" onchange="updateBulkBar('task')">
        <div class="adm-item-avatar" style="font-size:20px;background:rgba(251,146,60,0.15)">${t.emoji}</div>
        <div class="adm-item-info">
          <div class="adm-item-name">${t.title}</div>
          <div class="adm-item-sub">${t.difficulty || 'Orta'} · ${t.category || '—'} · +${t.coin_reward} 🪙 +${t.xp_reward} XP</div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-act-btn" onclick="openAdminTaskModal('${t.id}')">✏️</button>
          <button class="adm-act-btn" onclick="deleteAdminTask('${t.id}', this)">🗑️</button>
        </div>
      </div>`).join('');
    document.getElementById('task-sel-all').checked = false;
    updateBulkBar('task');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

async function loadAdminRewards(force = false) {
  const list = document.getElementById('adm-reward-list');
  if (!list) return;
  if (!force && cacheValid('rewards') && state.adminRewards) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const rewards = await sbGetRewards();
    state.adminRewards = rewards;
    cacheSet('rewards');
    if (!rewards.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">🎁</div><div>Henüz ödül yok</div></div>`;
      return;
    }
    list.innerHTML = rewards.map(r => `
      <div class="adm-item-row" data-id="${r.id}">
        <input type="checkbox" class="adm-bulk-check reward-check" data-id="${r.id}" onchange="updateBulkBar('reward')">
        <div class="adm-item-avatar" style="font-size:20px;background:rgba(125,249,194,0.1)">${r.emoji}</div>
        <div class="adm-item-info">
          <div class="adm-item-name">${r.name}</div>
          <div class="adm-item-sub">${r.description || ''} · ${r.partner_name || ''} · ${r.coin_cost} 🪙</div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-act-btn" onclick="openAdminRewardModal('${r.id}')">✏️</button>
          <button class="adm-act-btn" onclick="deleteAdminReward('${r.id}', this)">🗑️</button>
        </div>
      </div>`).join('');
    document.getElementById('reward-sel-all').checked = false;
    updateBulkBar('reward');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

/* ─── CONFIRM DIALOG ─── */
function showConfirm(msg, label, onOk) {
  document.getElementById('confirm-msg').textContent = msg;
  const okBtn = document.getElementById('confirm-ok-btn');
  okBtn.textContent = label || 'Evet';
  okBtn.onclick = () => { closeModal('modal-confirm'); onOk(); };
  openModal('modal-confirm');
}

function confirmLogout() {
  showConfirm('Çıkış yapmak istediğine emin misin?', '🚪 Çıkış Yap', handleLogout);
}

/* ─── BULK SELECT / DELETE ─── */
function selectAllAdminItems(type, cb) {
  document.querySelectorAll(`.${type}-check`).forEach(c => c.checked = cb.checked);
  updateBulkBar(type);
}

function updateBulkBar(type) {
  const checked = document.querySelectorAll(`.${type}-check:checked`);
  const delBtn  = document.getElementById(`${type}-del-btn`);
  if (delBtn) delBtn.style.display = checked.length > 0 ? 'flex' : 'none';
  if (delBtn && checked.length > 0) delBtn.textContent = `🗑️ ${checked.length} Seçiliyi Sil`;
}

async function deleteSelectedAdminItems(type) {
  const checked = document.querySelectorAll(`.${type}-check:checked`);
  const ids = Array.from(checked).map(c => c.dataset.id);
  if (!ids.length) return;
  showConfirm(
    `${ids.length} ${type === 'task' ? 'görevi' : 'ödülü'} silmek istediğine emin misin?`,
    '🗑️ Evet, Sil',
    async () => {
      try {
        for (const id of ids) {
          if (type === 'task')   await sbDeleteTask(id);
          if (type === 'reward') await sbDeleteReward(id);
        }
        if (type === 'task') {
          await sbClearAllDailyTasksToday();
          cacheClear('tasks'); loadAdminTasks(true);
          state._dailyTasksDate = null;
        }
        if (type === 'reward') { cacheClear('rewards'); loadAdminRewards(true); }
        showToast(`${ids.length} ${type === 'task' ? 'görev' : 'ödül'} silindi`);
      } catch(e) { showToast('Hata: ' + e.message); }
    }
  );
}

/* ─── ADMIN DAILY TASKS ─── */
let _admDailyTimerInterval = null;

function startAdminDailyTimer() {
  if (_admDailyTimerInterval) clearInterval(_admDailyTimerInterval);
  function tick() {
    const now  = new Date();
    const next = new Date(); next.setHours(24, 0, 0, 0);
    const diff = Math.max(0, next - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    const el = document.getElementById('adm-daily-timer');
    if (el) el.textContent = `${h}:${m}:${s}`;
  }
  tick();
  _admDailyTimerInterval = setInterval(tick, 1000);
}

async function loadAdminDailyTasks(force = false) {
  const list = document.getElementById('adm-daily-list');
  if (!list) return;
  if (!force && cacheValid('daily') && state._adminDailyData) {
    renderAdminDailyList(state._adminDailyData);
    startAdminDailyTimer();
    return;
  }
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  startAdminDailyTimer();
  try {
    const [dailyRows, todaySubs] = await Promise.all([
      sbGetAllDailyTasksToday(),
      sbGetTodaySubmissions()
    ]);

    // Group daily tasks by user
    const userMap = {};
    (dailyRows || []).forEach(row => {
      const uid = row.user_id;
      if (!userMap[uid]) {
        userMap[uid] = {
          profile: row.profiles || {},
          tasks: []
        };
      }
      userMap[uid].tasks.push({ task_id: row.task_id, task: row.tasks || {} });
    });

    // Mark completed tasks from submissions
    const approvedSet = new Set();
    const pendingSet  = new Set();
    (todaySubs || []).forEach(s => {
      const key = s.user_id + '_' + s.task_id;
      if (s.status === 'approved') approvedSet.add(key);
      else pendingSet.add(key);
    });

    state._adminDailyData = { userMap, approvedSet, pendingSet };
    cacheSet('daily');
    renderAdminDailyList(state._adminDailyData);
  } catch(e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

function renderAdminDailyList({ userMap, approvedSet, pendingSet }) {
  const list     = document.getElementById('adm-daily-list');
  const poolEl   = document.getElementById('adm-daily-task-pool');
  const taskCntEl = document.getElementById('adm-daily-task-count');
  const userCntEl = document.getElementById('adm-daily-user-count');
  if (!list) return;

  const users = Object.entries(userMap);

  /* ── Task pool: unique tasks across all users today ── */
  const taskMap = {}; // task_id → { task, assignedTo: Set, doneBy: Set, waitingBy: Set }
  users.forEach(([uid, { tasks }]) => {
    tasks.forEach(t => {
      if (!taskMap[t.task_id]) taskMap[t.task_id] = { task: t.task, assignedTo: new Set(), doneBy: new Set(), waitingBy: new Set() };
      taskMap[t.task_id].assignedTo.add(uid);
      const key = uid + '_' + t.task_id;
      if (approvedSet.has(key)) taskMap[t.task_id].doneBy.add(uid);
      else if (pendingSet.has(key)) taskMap[t.task_id].waitingBy.add(uid);
    });
  });

  const uniqueTasks = Object.values(taskMap);
  // Sort by completion count desc
  uniqueTasks.sort((a, b) => b.doneBy.size - a.doneBy.size);

  if (taskCntEl) taskCntEl.textContent = uniqueTasks.length + ' farklı görev';
  if (userCntEl) userCntEl.textContent = users.length + ' üye';

  if (poolEl) {
    if (!uniqueTasks.length) {
      poolEl.innerHTML = `<div class="adm-empty" style="padding:16px"><div class="adm-empty-icon">📅</div><div>Bugün görev atanmadı</div></div>`;
    } else {
      poolEl.innerHTML = uniqueTasks.map(({ task, assignedTo, doneBy, waitingBy }) => {
        const total   = assignedTo.size;
        const done    = doneBy.size;
        const waiting = waitingBy.size;
        const pct     = total > 0 ? Math.round((done / total) * 100) : 0;
        const barColor = pct === 100 ? '#10b981' : pct > 50 ? '#6366f1' : '#fbbf24';
        return `<div class="adm-daily-task-card">
          <div class="adtc-top">
            <span class="adtc-emoji">${task.emoji || '📋'}</span>
            <div class="adtc-info">
              <div class="adtc-title">${task.title || 'Görev'}</div>
              <div class="adtc-meta">${task.difficulty || 'Orta'} · +${task.coin_reward || 0}🪙 +${task.xp_reward || 0}⚡</div>
            </div>
            <div class="adtc-badge">${done}/${total}</div>
          </div>
          <div class="adtc-bar-wrap">
            <div class="adtc-bar" style="width:${pct}%;background:${barColor}"></div>
          </div>
          ${waiting > 0 ? `<div class="adtc-pills"><span class="adtc-wait-pill">⏳ ${waiting} onay bekliyor</span></div>` : ''}
        </div>`;
      }).join('');
    }
  }

  /* ── User list ── */
  if (!users.length) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">📅</div><div>Bugün henüz görev atanmadı</div></div>`;
    return;
  }
  users.sort((a, b) => {
    const ca = a[1].tasks.filter(t => approvedSet.has(a[0] + '_' + t.task_id)).length;
    const cb = b[1].tasks.filter(t => approvedSet.has(b[0] + '_' + t.task_id)).length;
    return cb - ca;
  });

  list.innerHTML = users.map(([uid, { profile, tasks }]) => {
    const name    = profile.full_name || profile.username || 'Kullanıcı';
    const initial = name[0].toUpperCase();
    const photo   = profile.profile_photo_url || '';
    const total   = tasks.length;
    const done    = tasks.filter(t => approvedSet.has(uid + '_' + t.task_id)).length;
    const waiting = tasks.filter(t => !approvedSet.has(uid + '_' + t.task_id) && pendingSet.has(uid + '_' + t.task_id)).length;
    const pct     = total > 0 ? Math.round((done / total) * 100) : 0;
    const barColor = pct === 100 ? '#10b981' : pct > 50 ? '#6366f1' : '#fbbf24';
    const avStyle  = photo ? `style="background-image:url('${photo}');background-size:cover;background-position:center;color:transparent"` : '';

    const taskPills = tasks.map(t => {
      const key = uid + '_' + t.task_id;
      const isDone    = approvedSet.has(key);
      const isWaiting = !isDone && pendingSet.has(key);
      return `<span class="adm-daily-pill ${isDone ? 'dp-done' : isWaiting ? 'dp-wait' : 'dp-none'}" title="${t.task.title || ''}">${t.task.emoji || '📋'}</span>`;
    }).join('');

    return `<div class="adm-daily-row">
      <div class="act-av" ${avStyle}>${photo ? '' : initial}</div>
      <div class="adm-daily-info">
        <div class="adm-daily-name">${name}
          <span class="adm-daily-count">${done}/${total}</span>
          ${waiting > 0 ? `<span class="adm-daily-wait">⏳${waiting}</span>` : ''}
        </div>
        <div class="adm-daily-bar-wrap">
          <div class="adm-daily-bar" style="width:${pct}%;background:${barColor}"></div>
        </div>
        <div class="adm-daily-pills">${taskPills}</div>
      </div>
    </div>`;
  }).join('');
}

/* ─── ADMIN ACTIVITY ─── */

function formatTimeAgo(isoStr) {
  if (!isoStr) return '';
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'şimdi';
  if (mins < 60) return `${mins}dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}sa önce`;
  const days = Math.floor(hrs / 24);
  return `${days}g önce`;
}

async function loadAdminActivity(force = false) {
  const list = document.getElementById('adm-activity-list');
  if (!list) return;
  if (!force && cacheValid('activity') && state.adminAllSubmissions) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const subs = state.adminAllSubmissions || await sbGetAllSubmissions();
    if (!state.adminAllSubmissions) { state.adminAllSubmissions = subs; cacheSet('activity'); }
    if (!subs.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">📊</div><div>Henüz hareket yok</div></div>`;
      return;
    }
    list.innerHTML = subs.slice(0, 80).map(s => {
      const user    = s.profiles || {};
      const task    = s.tasks    || {};
      const name    = user.full_name || user.username || 'Kullanıcı';
      const initial = name[0].toUpperCase();
      const photo   = user.profile_photo_url || '';
      const status  = s.status;

      const statusHtml = status === 'approved'
        ? '<span class="act-status act-approved">✅ Onaylandı</span>'
        : status === 'rejected'
        ? '<span class="act-status act-rejected">❌ Reddedildi</span>'
        : '<span class="act-status act-pending">⏳ Bekliyor</span>';

      const rewardHtml = status === 'approved'
        ? `<span class="act-reward">+${task.coin_reward || 0}🪙 +${task.xp_reward || 0}⚡</span>`
        : s.rejection_reason
        ? `<span class="act-reject-reason">${s.rejection_reason}</span>`
        : '';

      const timeAgo = formatTimeAgo(s.submitted_at);

      const avStyle = photo
        ? `style="background-image:url('${photo}');background-size:cover;background-position:center;color:transparent"`
        : '';
      return `<div class="act-item">
        <div class="act-av" ${avStyle}>${photo ? '' : initial}</div>
        <div class="act-info">
          <div class="act-header">
            <span class="act-name">${name}</span>
            <span class="act-time">${timeAgo}</span>
          </div>
          <div class="act-task">${task.emoji || '📋'} ${task.title || 'Görev'}</div>
          <div class="act-meta">${statusHtml}${rewardHtml}</div>
        </div>
      </div>`;
    }).join('');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

async function loadAdminAdmins(force = false) {
  const list = document.getElementById('adm-admins-list');
  if (!list) return;
  if (!force && cacheValid('admins') && state.adminAdmins) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const admins = await sbGetAdmins();
    state.adminAdmins = admins;
    cacheSet('admins');
    if (!admins.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">🛡️</div><div>Admin bulunamadı</div></div>`;
      return;
    }
    list.innerHTML = admins.map(u => {
      const initial    = (u.username || u.full_name || '?')[0].toUpperCase();
      const photoStyle = u.profile_photo_url
        ? `style="background-image:url('${u.profile_photo_url}');background-size:cover;background-position:center;color:transparent"`
        : '';
      return `
      <div class="adm-admin-row">
        <div class="adm-admin-av" ${photoStyle}>${u.profile_photo_url ? '' : initial}</div>
        <div class="adm-item-info">
          <div class="adm-item-name">${u.full_name || u.username || 'İsimsiz'} <span class="adm-ca-badge">🛡️ CodeAdmin</span></div>
          <div class="adm-item-sub">@${u.username || '—'} · ${u.email || ''}</div>
        </div>
      </div>`;
    }).join('');
  } catch (e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

async function loadAdminMessages(force = false) {
  const list = document.getElementById('adm-message-list');
  if (!list) return;
  if (!force && cacheValid('messages') && state.adminMessages) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const msgs = await sbGetHelpMessages();
    state.adminMessages = msgs;
    cacheSet('messages');
    const unread = msgs.filter(m => m.status === 'open').length;
    const badge = document.getElementById('adm-msg-badge');
    if (badge) { badge.textContent = unread; badge.style.display = unread ? '' : 'none'; }

    if (!msgs.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">💬</div><div>Henüz mesaj yok</div></div>`;
      return;
    }

    list.innerHTML = msgs.map(m => {
      const name = m.profiles?.full_name || m.profiles?.username || 'Kullanıcı';
      const initials = name[0].toUpperCase();
      const date = new Date(m.created_at).toLocaleDateString('tr-TR', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
      const statusLabel = m.status === 'open' ? '<span class="adm-msg-status open">Yeni</span>'
        : m.status === 'replied' ? '<span class="adm-msg-status replied">Yanıtlandı</span>'
        : '<span class="adm-msg-status closed">Kapatıldı</span>';
      return `
        <div class="adm-msg-card" data-msg-id="${m.id}">
          <div class="adm-msg-header">
            <div class="adm-msg-user">
              <div class="adm-item-avatar">${initials}</div>
              <div>
                <div class="adm-item-name">${name}</div>
                <div class="adm-item-sub">${m.topic || 'Konu yok'} · ${date}</div>
              </div>
            </div>
            ${statusLabel}
          </div>
          <div class="adm-msg-body">${m.message}</div>
          ${m.admin_reply ? `<div class="adm-msg-reply"><strong>Yanıtınız:</strong> ${m.admin_reply}</div>` : ''}
          <div class="adm-msg-actions">
            <button class="adm-act-btn" onclick="openReplyModal('${m.id}')">💬 Yanıtla</button>
            ${m.status !== 'closed' ? `<button class="adm-act-btn" onclick="closeHelpMsg('${m.id}', this)">✓ Kapat</button>` : ''}
          </div>
        </div>`;
    }).join('');
  } catch (e) {
    console.error('loadAdminMessages error:', e);
    const errMsg = e?.message || JSON.stringify(e) || 'Bilinmeyen hata';
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div><div style="font-size:11px;color:#ef4444;margin-top:6px;max-width:280px;word-break:break-all">${errMsg}</div></div>`;
  }
}

function openReplyModal(msgId) {
  const msg = (state.adminMessages || []).find(m => m.id === msgId);
  if (!msg) return;
  const name = msg.profiles?.full_name || msg.profiles?.username || 'Kullanıcı';
  document.getElementById('reply-modal-user').textContent = name;
  document.getElementById('reply-modal-topic').textContent = msg.topic || '';
  document.getElementById('reply-modal-msg').textContent = msg.message;
  document.getElementById('reply-modal-input').value = msg.admin_reply || '';
  document.getElementById('reply-modal-msgid').value = msgId;
  openModal('modal-admin-reply');
}

async function submitAdminReply() {
  const msgId = document.getElementById('reply-modal-msgid').value;
  const reply = document.getElementById('reply-modal-input').value.trim();
  if (!reply) { showToast('Yanıt boş olamaz'); return; }

  const btn = document.querySelector('#modal-admin-reply .adm-modal-btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…'; }

  try {
    await sbReplyHelpMessage(msgId, reply);
    const msg = (state.adminMessages || []).find(m => m.id === msgId);
    if (msg) {
      await sbAddNotification(msg.user_id, 'Destek Yanıtı 💬',
        `"${msg.topic}" konusundaki mesajınıza yanıt geldi: ${reply}`, 'admin_message');
    }
    closeModal('modal-admin-reply');
    showToast('Yanıt gönderildi ve kullanıcı bildirildi');
    loadAdminMessages();
  } catch (e) {
    showToast('Yanıt gönderilemedi');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Gönder'; }
  }
}

async function closeHelpMsg(msgId, btn) {
  if (btn) btn.disabled = true;
  try {
    await sbCloseHelpMessage(msgId);
    showToast('Mesaj kapatıldı');
    loadAdminMessages();
  } catch (e) {
    showToast('İşlem başarısız');
    if (btn) btn.disabled = false;
  }
}

async function approveApproval(btn) {
  const card  = btn.closest('.approval-card');
  const subId = card.dataset.subId;
  const userId = card.dataset.userId;

  btn.disabled = true;
  try {
    const result = await sbApproveSubmission(subId, state.user.id);
    const coinReward = result.tasks?.coin_reward || 0;
    const xpReward   = result.tasks?.xp_reward   || 0;

    // Kullanıcı istatistiğini güncelle
    if (userId) {
      const uStats = await sbGetStats(userId);
      await sbUpdateStats(userId, {
        coin: (uStats.coin || 0) + coinReward,
        xp:   (uStats.xp   || 0) + xpReward,
        tasks_completed: (uStats.tasks_completed || 0) + 1,
        // level intentionally not updated here — login/refreshUserStats detects the change and sets it
      });
      await sbAddNotification(userId, 'Görev Onaylandı! ✅',
        `Görevin onaylandı. +${coinReward} 🪙 ve +${xpReward} XP kazandın!`, 'task_approved');
    }

    card.style.transition = 'opacity 0.3s, transform 0.3s';
    card.style.opacity = '0';
    card.style.transform = 'translateX(30px)';
    setTimeout(() => {
      card.remove();
      const sub = (state.adminAllSubmissions || []).find(s => s.id === subId);
      if (sub) sub.status = 'approved';
      updateAdminPending();
    }, 300);
    showToast('Görev onaylandı ✓');
  } catch (e) {
    showToast('Hata: ' + (e.message || 'Onaylanamadı'));
    btn.disabled = false;
  }
}

async function rejectApproval(btn) {
  const card  = btn.closest('.approval-card');
  const subId = card.dataset.subId;
  const userId = card.dataset.userId;

  btn.disabled = true;
  try {
    await sbRejectSubmission(subId, state.user.id, '');
    if (userId) {
      await sbAddNotification(userId, 'Görev Reddedildi',
        'Gönderdiğin görev reddedildi. Tekrar deneyebilirsin.', 'task_rejected');
    }
    card.style.transition = 'opacity 0.3s, transform 0.3s';
    card.style.opacity = '0';
    card.style.transform = 'translateX(-30px)';
    setTimeout(() => {
      card.remove();
      const sub = (state.adminAllSubmissions || []).find(s => s.id === subId);
      if (sub) sub.status = 'rejected';
      updateAdminPending();
    }, 300);
    showToast('Görev reddedildi');
  } catch (e) {
    showToast('Hata: ' + (e.message || 'Reddedilemedi'));
    btn.disabled = false;
  }
}

function updateAdminPending(count) {
  if (count === undefined) count = document.querySelectorAll('#approval-list .approval-card').length;
  const badge = document.getElementById('adm-nav-badge');
  const stat  = document.getElementById('adm-stat-pending');
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? '' : 'none'; }
  if (stat)  stat.textContent = count;
  if (count === 0) {
    const list = document.getElementById('approval-list');
    if (list) list.innerHTML = `<div class="adm-empty">
      <div class="adm-empty-icon">✅</div>
      <div class="adm-empty-title">Bekleyen onay yok</div>
      <div class="adm-empty-sub">Tüm görev gönderimleri incelendi</div>
    </div>`;
  }
}

function filterApprovals(btn, filter) {
  document.querySelectorAll('.adm-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderApprovalList(filter);
}

/* ─── ADMIN TASK CRUD ─── */
function openAdminTaskModal(taskId) {
  const task = taskId ? (state.adminTasks || []).find(t => t.id === taskId) : null;
  state.editingTask = task || null;
  document.getElementById('adm-modal-task-title').textContent = task ? 'Görevi Düzenle' : 'Yeni Görev Ekle';
  document.getElementById('adm-task-emoji').value      = task?.emoji       || '';
  document.getElementById('adm-task-name').value       = task?.title       || '';
  document.getElementById('adm-task-desc').value       = task?.description || '';
  document.getElementById('adm-task-coin').value       = task?.coin_reward || '';
  document.getElementById('adm-task-xp').value         = task?.xp_reward   || '';
  document.getElementById('adm-task-category').value   = task?.category    || 'Çevre';
  document.getElementById('adm-task-difficulty').value = task?.difficulty  || 'Orta';
  openModal('modal-admin-task');
}

async function saveAdminTask() {
  const emoji      = document.getElementById('adm-task-emoji').value.trim();
  const title      = document.getElementById('adm-task-name').value.trim();
  const desc       = document.getElementById('adm-task-desc').value.trim();
  const coin       = parseInt(document.getElementById('adm-task-coin').value) || 0;
  const xp         = parseInt(document.getElementById('adm-task-xp').value)   || 0;
  const category   = document.getElementById('adm-task-category').value;
  const difficulty = document.getElementById('adm-task-difficulty').value;

  if (!title) { showToast('Görev başlığı boş olamaz'); return; }
  if (!emoji) { showToast('Emoji ekle'); return; }
  if (coin < 1 || xp < 1) { showToast('Ödüller 0\'dan büyük olmalı'); return; }

  const saveBtn = document.querySelector('#modal-admin-task .adm-modal-btn-primary');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Kaydediliyor…'; }

  try {
    const payload = { emoji, title, description: desc, coin_reward: coin, xp_reward: xp, category, difficulty };
    if (state.editingTask) {
      await sbUpdateTask(state.editingTask.id, payload);
      showToast('Görev güncellendi ✓');
    } else {
      await sbCreateTask({ ...payload, is_active: true });
      showToast('Görev eklendi ✓');
    }
    closeModal('modal-admin-task');
    cacheClear('tasks'); loadAdminTasks();
    if (state.user.id) loadTasksAndRender();
  } catch (e) {
    showToast('Hata: ' + (e.message || 'Kaydedilemedi'));
  } finally {
    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Kaydet'; }
  }
}

async function deleteAdminTask(taskId, btn) {
  if (btn.dataset.confirm !== 'yes') {
    btn.dataset.confirm = 'yes';
    btn.textContent = '⚠️';
    btn.style.background = 'rgba(239,68,68,0.2)';
    setTimeout(() => {
      if (btn.dataset.confirm) { btn.dataset.confirm = ''; btn.textContent = '🗑️'; btn.style.background = ''; }
    }, 3000);
    return;
  }
  btn.disabled = true;
  try {
    await sbDeleteTask(taskId);
    await sbClearAllDailyTasksToday();
    showToast('Görev silindi');
    cacheClear('tasks'); loadAdminTasks();
    state._dailyTasksDate = null;
    if (state.user.id) loadTasksAndRender();
  } catch (e) {
    showToast('Hata: ' + e.message);
    btn.disabled = false;
  }
}

/* ─── SEED DEFAULT TASKS ─── */
const DEFAULT_TASKS = [
  { emoji:'🤳', title:'Bir arkadaşınla selfie paylaş',              description:'Arkadaşınla çektiğin selfiyi yükle.',                        category:'Sosyal',       difficulty:'Kolay'  },
  { emoji:'📸', title:'Etkinlik alanından fotoğraf yükle',          description:'Katıldığın etkinlik alanından bir fotoğraf çek.',              category:'Etkinlik',     difficulty:'Kolay'  },
  { emoji:'⚽', title:'Basketbol/Futbol oynarken fotoğraf paylaş',  description:'Spor yaparken çekilmiş bir fotoğrafını yükle.',               category:'Spor',         difficulty:'Orta'   },
  { emoji:'🏫', title:'Okulunda fotoğraf çek',                      description:'Okulundan bir kare paylaş.',                                  category:'Eğitim',       difficulty:'Kolay'  },
  { emoji:'📚', title:'Çalışma masanı paylaş',                      description:'Çalışma alanının fotoğrafını çek.',                           category:'Eğitim',       difficulty:'Kolay'  },
  { emoji:'📖', title:'Kütüphaneden fotoğraf paylaş',               description:'Kütüphanede olduğunu kanıtla.',                               category:'Eğitim',       difficulty:'Kolay'  },
  { emoji:'🚶', title:'Bugünkü yürüyüşünden fotoğraf paylaş',       description:'Yürüyüş sırasında çektiğin bir fotoğraf yükle.',              category:'Sağlık',       difficulty:'Kolay'  },
  { emoji:'🌿', title:'Bir park/doğa fotoğrafı paylaş',             description:'Doğadan güzel bir kare paylaş.',                             category:'Doğa',         difficulty:'Kolay'  },
  { emoji:'👗', title:'Bugünkü kombinini paylaş',                   description:'Günün kombini nasıl? Göster bakalım.',                        category:'Yaşam',        difficulty:'Kolay'  },
  { emoji:'☕', title:'Anlaşmalı kafedeki içeceğinin fotoğrafını çek', description:'Anlaşmalı kafeden aldığın içeceği fotoğrafla.',             category:'Yaşam',        difficulty:'Kolay'  },
  { emoji:'🚌', title:'Otobüs/metro/tramvay yolculuğundan fotoğraf paylaş', description:'Toplu taşımadayken bir fotoğraf çek.',                category:'Yaşam',        difficulty:'Kolay'  },
  { emoji:'🌅', title:'Hoşuna giden manzara paylaş',                description:'Etkilendiğin bir manzara fotoğrafı yükle.',                  category:'Doğa',         difficulty:'Kolay'  },
  { emoji:'🐾', title:'Sokak kedisi/köpek fotoğrafı çek',           description:'Bir sokak hayvanıyla fotoğraf çek.',                         category:'Hayvanlar',    difficulty:'Kolay'  },
  { emoji:'♻️', title:'Çöp attığını veya çevreyi temiz tuttuğunu göster', description:'Çevreye duyarlı bir anı fotoğrafla kanıtla.',          category:'Çevre',        difficulty:'Kolay'  },
  { emoji:'👥', title:'Arkadaş grubunla fotoğraf paylaş',           description:'En az 3 kişilik bir grup fotoğrafı yükle.',                  category:'Sosyal',       difficulty:'Kolay'  },
  { emoji:'🍽️', title:'Bugünkü yemeğini paylaş',                    description:'Bugün ne yedin? Fotoğrafla göster.',                         category:'Yaşam',        difficulty:'Kolay'  },
  { emoji:'📱', title:"Genco'yu story'de paylaş",                   description:"Genco uygulamasını Instagram/X story'inde paylaş.",           category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'🎥', title:'Genco hakkında kısa video paylaş',            description:"Genco hakkında kısa bir video hazırla ve paylaş.",           category:'Sosyal Medya', difficulty:'Orta'   },
  { emoji:'🐦', title:'Genco hakkında tweet paylaş',                 description:'#gencoapp #GencoylaKazan etiketleriyle tweet at.',           category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'❤️', title:"Genco Instagram gönderisini beğen",          description:'Genco Instagram hesabındaki son gönderiyi beğen.',            category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'💬', title:'Genco paylaşımına yorum yap',                 description:'Genco Instagram/X hesabına anlamlı bir yorum yaz.',          category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'🏷️', title:'Bir gönderide arkadaşını etiketle',          description:'Genco gönderisinde bir arkadaşını etiketle.',                category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'🔄', title:'Genco gönderisini repost/share yap',          description:'Genco paylaşımını X veya Instagram\'da paylaş.',             category:'Sosyal Medya', difficulty:'Kolay'  },
  { emoji:'👋', title:'Arkadaşın senin linkinle kayıt olsun',        description:'Referans linkinle bir arkadaşını Genco\'ya davet et.',       category:'Sosyal',       difficulty:'Zor'    },
  { emoji:'🏆', title:'Genco postunda en çok beğeni alan yorumu yap', description:"Genco'nun son gönderisine en çok beğeni alan yorumu yaz.", category:'Sosyal Medya', difficulty:'Zor'    },
  { emoji:'🤝', title:'1 yeni arkadaş ekle',                         description:'Platformda en az 1 yeni arkadaş ekle.',                     category:'Sosyal',       difficulty:'Kolay'  },
];

function seedDefaultTasks() {
  showConfirm(
    `Mevcut TÜM görevler silinip ${DEFAULT_TASKS.length} yeni görev eklenecek. Emin misin?`,
    'Evet, Güncelle',
    async () => {
      const btn = document.querySelector('[onclick="seedDefaultTasks()"]');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Güncelleniyor…'; }
      try {
        const existing = await sbGetTasks();
        await Promise.all(existing.map(t => sbDeleteTask(t.id)));
        for (const task of DEFAULT_TASKS) {
          await sbCreateTask({ ...task, coin_reward: 0, xp_reward: 0, is_active: true });
        }
        // Tüm kullanıcıların bugünkü görev atamalarını sil → yeni görevler yüklensin
        await sbClearAllDailyTasksToday();
        cacheClear('tasks');
        loadAdminTasks(true);
        state._dailyTasksDate = null;
        loadTasksAndRender();
        showToast(`✅ ${DEFAULT_TASKS.length} görev güncellendi`);
      } catch(e) {
        showToast('Hata: ' + (e.message || 'Görevler güncellenemedi'));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🔄 Tümünü Sıfırla'; }
      }
    }
  );
}

/* ─── ADMIN REWARD CRUD ─── */
function openAdminRewardModal(rewardId) {
  const reward = rewardId ? (state.adminRewards || []).find(r => r.id === rewardId) : null;
  state.editingReward = reward || null;
  document.getElementById('adm-modal-reward-title').textContent = reward ? 'Ödülü Düzenle' : 'Yeni Ödül Ekle';
  document.getElementById('adm-reward-emoji').value    = reward?.emoji        || '';
  document.getElementById('adm-reward-name').value     = reward?.name         || '';
  document.getElementById('adm-reward-desc').value     = reward?.description  || '';
  document.getElementById('adm-reward-partner').value  = reward?.partner_name || '';
  document.getElementById('adm-reward-cost').value     = reward?.coin_cost    || '';
  document.getElementById('adm-reward-category').value = reward?.category     || 'Yemek';
  openModal('modal-admin-reward');
}

async function saveAdminReward() {
  const emoji    = document.getElementById('adm-reward-emoji').value.trim();
  const name     = document.getElementById('adm-reward-name').value.trim();
  const desc     = document.getElementById('adm-reward-desc').value.trim();
  const partner  = document.getElementById('adm-reward-partner').value.trim();
  const cost     = parseInt(document.getElementById('adm-reward-cost').value) || 0;
  const category = document.getElementById('adm-reward-category').value;

  if (!name)  { showToast('Ödül adı boş olamaz'); return; }
  if (!emoji) { showToast('Emoji ekle'); return; }
  if (cost < 1) { showToast('Coin maliyeti 0\'dan büyük olmalı'); return; }

  const saveBtn = document.querySelector('#modal-admin-reward .adm-modal-btn-primary');
  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Kaydediliyor…'; }

  try {
    const payload = { emoji, name, description: desc, partner_name: partner, coin_cost: cost, category };
    if (state.editingReward) {
      await sbUpdateReward(state.editingReward.id, payload);
      showToast('Ödül güncellendi ✓');
    } else {
      await sbCreateReward({ ...payload, is_active: true });
      showToast('Ödül eklendi ✓');
    }
    closeModal('modal-admin-reward');
    cacheClear('rewards'); loadAdminRewards();
    if (state.user.id) loadRewardsAndRender();
  } catch (e) {
    showToast('Hata: ' + (e.message || 'Kaydedilemedi'));
  } finally {
    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Kaydet'; }
  }
}

async function deleteAdminReward(rewardId, btn) {
  if (btn.dataset.confirm !== 'yes') {
    btn.dataset.confirm = 'yes';
    btn.textContent = '⚠️';
    btn.style.background = 'rgba(239,68,68,0.2)';
    setTimeout(() => {
      if (btn.dataset.confirm) { btn.dataset.confirm = ''; btn.textContent = '🗑️'; btn.style.background = ''; }
    }, 3000);
    return;
  }
  btn.disabled = true;
  try {
    await sbDeleteReward(rewardId);
    showToast('Ödül silindi');
    cacheClear('rewards'); loadAdminRewards();
    if (state.user.id) loadRewardsAndRender();
  } catch (e) {
    showToast('Hata: ' + e.message);
    btn.disabled = false;
  }
}

function adminSearchUsers(query) {
  adminFilterUsers();
}

let _activeUserFilter = 'all';

function setUserFilter(btn, filter) {
  document.querySelectorAll('.afc').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  _activeUserFilter = filter;
  adminFilterUsers();
}

function adminFilterUsers() {
  const query  = (document.querySelector('#adm-tab-users .adm-search')?.value || '').toLowerCase().trim();
  const filter = _activeUserFilter || 'all';
  const rows   = document.querySelectorAll('#adm-user-list .adm-user-row');
  rows.forEach(row => {
    const nameText  = (row.querySelector('.adm-item-name')?.textContent || '').toLowerCase();
    const subText   = (row.querySelector('.adm-item-sub')?.textContent  || '').toLowerCase();
    const level     = row.dataset.level     || '';
    const suspended = row.dataset.suspended || '0';

    const matchSearch = !query || nameText.includes(query) || subText.includes(query);
    let matchFilter = true;
    if (filter === 'suspended') matchFilter = suspended === 'true';
    else if (filter.startsWith('level:')) matchFilter = level === filter.slice(6);

    row.style.display = (matchSearch && matchFilter) ? '' : 'none';
  });
}

/* ─── NOTIFICATIONS PAGE ─── */
async function updateNotifDot() {
  if (!state.user?.id) return;
  try {
    const notifs = await sbGetNotifications(state.user.id);
    const hasUnread = notifs.some(n => !n.is_read);
    const dot = document.querySelector('.notif-dot');
    if (dot) dot.classList.toggle('has-unread', hasUnread);
  } catch(e) {}
}

async function loadNotifications() {
  const list = document.getElementById('notif-list');
  if (!list || !state.user.id) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const notifs = await sbGetNotifications(state.user.id);
    if (!notifs.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">🔔</div><div>Henüz bildirim yok</div></div>`;
      return;
    }
    const typeMap = {
      task_approved:   { icon:'✅', bg:'rgba(125,249,194,0.12)' },
      task_rejected:   { icon:'❌', bg:'rgba(239,68,68,0.10)' },
      bonus:           { icon:'🎁', bg:'rgba(251,146,60,0.12)' },
      admin_message:   { icon:'📢', bg:'rgba(99,102,241,0.12)' },
      friend_request:  { icon:'👥', bg:'rgba(99,102,241,0.15)' },
      friend_accepted: { icon:'🎉', bg:'rgba(125,249,194,0.12)' },
      friend_rejected: { icon:'👋', bg:'rgba(255,255,255,0.06)' }
    };
    list.innerHTML = notifs.map(n => {
      const t = typeMap[n.type] || { icon:'🔔', bg:'rgba(255,255,255,0.06)' };

      let msgData = null;
      let displayMsg = n.message;
      if (n.type === 'friend_request') {
        try { msgData = JSON.parse(n.message); displayMsg = msgData.text || n.message; } catch(e2) {}
      }

      const friendActions = (n.type === 'friend_request' && !n.is_read && msgData?.requesterId)
        ? `<div class="notif-friend-actions">
             <button class="notif-accept-btn" onclick="acceptFriendRequest('${msgData.requesterId}','${n.id}',this)">✓ Onayla</button>
             <button class="notif-reject-btn" onclick="rejectFriendRequest('${msgData.requesterId}','${n.id}',this)">✕ Reddet</button>
           </div>`
        : '';

      return `<div class="notif-item ${n.is_read ? '' : 'notif-unread'}" onclick="markNotifRead(this,'${n.id}')">
        <div class="notif-icon-wrap" style="background:${t.bg}">${t.icon}</div>
        <div class="notif-body">
          <div class="notif-title">${n.title}</div>
          <div class="notif-desc">${displayMsg}</div>
          ${friendActions}
          <div class="notif-time">${timeAgo(n.created_at)}</div>
        </div>
      </div>`;
    }).join('');
    // After rendering, update dot based on remaining unread
    const dot = document.querySelector('.notif-dot');
    if (dot) {
      const stillUnread = notifs.some(n => !n.is_read);
      dot.classList.toggle('has-unread', stillUnread);
    }
  } catch(e) {
    list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⚠️</div><div>Yüklenemedi</div></div>`;
  }
}

async function clearAllNotifications() {
  if (!state.user?.id) return;
  const btn = document.getElementById('notif-clear-all-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Temizleniyor…'; }
  try {
    await sbClearAllNotifications(state.user.id);
    const dot = document.querySelector('.notif-dot');
    if (dot) dot.classList.remove('has-unread');
    await loadNotifications();
  } catch(e) {
    showToast('Hata: ' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Tümünü Temizle'; }
  }
}

async function acceptFriendRequest(requesterId, notifId, btn) {
  if (btn) { btn.disabled = true; btn.textContent = '…'; }
  try {
    const alreadyFriends = await sbCheckFriendship(state.user.id, requesterId);
    if (!alreadyFriends) {
      await sbAddFriend(state.user.id, requesterId);
    }
    await sbMarkNotifRead(notifId);
    const myName = state.user.name || state.user.username || 'Kullanıcı';
    await sbAddNotification(requesterId, 'Arkadaşlık İsteği Kabul Edildi! 🎉',
      `${myName} arkadaşlık isteğini kabul etti. Artık arkadaşsınız!`, 'friend_accepted');
    showToast('Arkadaşlık isteği kabul edildi! 🎉');
    loadNotifications();
    loadFriendsPage();
  } catch(e) {
    showToast('İşlem başarısız');
    if (btn) { btn.disabled = false; btn.textContent = '✓ Onayla'; }
  }
}

async function rejectFriendRequest(requesterId, notifId, btn) {
  if (btn) { btn.disabled = true; btn.textContent = '…'; }
  try {
    await sbMarkNotifRead(notifId);
    const myName = state.user.name || state.user.username || 'Kullanıcı';
    await sbAddNotification(requesterId, 'Arkadaşlık İsteği',
      `${myName} arkadaşlık isteğini reddetti.`, 'friend_rejected');
    showToast('Arkadaşlık isteği reddedildi');
    loadNotifications();
  } catch(e) {
    showToast('İşlem başarısız');
    if (btn) { btn.disabled = false; btn.textContent = '✕ Reddet'; }
  }
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'Az önce';
  if (mins < 60) return `${mins} dk önce`;
  const h = Math.floor(mins / 60);
  if (h < 24)    return `${h} saat önce`;
  return `${Math.floor(h / 24)} gün önce`;
}

async function markNotifRead(el, notifId) {
  if (!el.classList.contains('notif-unread')) return;
  el.classList.remove('notif-unread');
  await sbMarkNotifRead(notifId);
  // Update dot if no more unread
  const anyUnread = document.querySelectorAll('.notif-item.notif-unread').length > 0;
  const dot = document.querySelector('.notif-dot');
  if (dot) dot.classList.toggle('has-unread', anyUnread);
}

function scrollToSection(chip, sectionId) {
  document.querySelectorAll('.rw-cat').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  if (!sectionId) {
    document.getElementById('page-rewards').querySelector('.page-inner').scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function toggleFaq(item) {
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

function toggleLsItem(item) {
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.ls-item.open').forEach(el => el.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

async function submitHelp(){
  const topic = document.getElementById('help-topic')?.value || '';
  const msg   = document.getElementById('help-msg')?.value || '';
  if (!topic) { showToast('Lütfen bir konu seçin'); return; }
  if (!msg.trim()) { showToast('Lütfen mesajınızı yazın'); return; }

  const btn = document.querySelector('#page-help .btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…'; }

  try {
    await sbSendHelpMessage(state.user.id, topic, msg.trim());
    showToast("Mesajınız admin'e iletildi 📨");
    document.getElementById('help-topic').value = '';
    document.getElementById('help-msg').value = '';
  } catch (e) {
    showToast('Gönderilemedi, lütfen tekrar deneyin');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Gönder 📨'; }
  }
}

/* ─── ADMIN DASHBOARD ─── */

const LEVEL_COLORS = { Bronz:'#cd7f32', Gümüş:'#9ca3af', Altın:'#facc15', Platin:'#818cf8', Elmas:'#38bdf8', Legend:'#f472b6' };
const LEVEL_ORDER_FULL = ['Bronz','Gümüş','Altın','Platin','Elmas','Legend'];

async function loadAdminDashboard(force = false) {
  if (!force && cacheValid('dashboard') && state._dashLoaded) {
    renderDashboard(); return;
  }
  try {
    const [users, subs] = await Promise.all([
      state.adminAllUsers       || sbGetAllUsers(),
      state.adminAllSubmissions || sbGetAllSubmissions()
    ]);
    state.adminAllUsers        = users;
    state.adminAllSubmissions  = subs;
    state._dashLoaded          = true;
    cacheSet('dashboard');
    renderDashboard();
  } catch (e) {
    showToast('Dashboard yüklenemedi');
  }
}

function renderDashboard() {
  const users = state.adminAllUsers        || [];
  const subs  = state.adminAllSubmissions  || [];

  const todayStr = new Date().toISOString().split('T')[0];

  const totalUsers   = users.length;
  const pending      = subs.filter(s => s.status === 'review').length;
  const todayDone    = subs.filter(s => s.status === 'approved' && (s.submitted_at || '').startsWith(todayStr)).length;
  const totalXp      = users.reduce((acc, u) => acc + (u.user_stats?.xp || 0), 0);

  const el = id => document.getElementById(id);
  if (el('dash-total-users')) el('dash-total-users').textContent = totalUsers;
  if (el('dash-pending'))     el('dash-pending').textContent     = pending;
  if (el('dash-today-done'))  el('dash-today-done').textContent  = todayDone;
  if (el('dash-total-xp'))    el('dash-total-xp').textContent    = totalXp >= 1000 ? (totalXp/1000).toFixed(1)+'K' : totalXp;

  /* Level dağılımı — DB'deki level alanına değil, XP'den hesapla */
  const levelCount = {};
  LEVEL_ORDER_FULL.forEach(l => levelCount[l] = 0);
  users.forEach(u => {
    const lv = levelBase(xpToLevel(u.user_stats?.xp || 0));
    if (levelCount[lv] !== undefined) levelCount[lv]++;
  });
  const chartEl = el('dash-level-chart');
  if (chartEl) {
    const max = Math.max(...Object.values(levelCount), 1);
    const BAR_MAX_H = 64;
    chartEl.innerHTML = LEVEL_ORDER_FULL.map(lv => {
      const cnt = levelCount[lv];
      const h   = Math.max(Math.round((cnt / max) * BAR_MAX_H), cnt > 0 ? 4 : 0);
      return `<div class="dlc-col">
        <div class="dlc-bar-wrap"><div class="dlc-bar" style="height:${h}px;background:${LEVEL_COLORS[lv]}"></div></div>
        <div class="dlc-count">${cnt}</div>
        <div class="dlc-label">${lv}</div>
      </div>`;
    }).join('');
  }

  /* En aktif üyeler */
  const userDone = {};
  subs.filter(s => s.status === 'approved').forEach(s => { userDone[s.user_id] = (userDone[s.user_id] || 0) + 1; });
  const topUsers = users
    .map(u => ({ ...u, done: userDone[u.id] || 0 }))
    .sort((a,b) => b.done - a.done)
    .filter(u => u.done > 0)
    .slice(0, 5);
  const topEl = el('dash-top-users');
  if (topEl) {
    topEl.innerHTML = topUsers.length
      ? topUsers.map((u,i) => {
          const initial = (u.username || u.full_name || '?')[0].toUpperCase();
          const photoStyle = u.profile_photo_url
            ? `style="background-image:url('${u.profile_photo_url}');background-size:cover;background-position:center;color:transparent"`
            : '';
          return `<div class="dash-top-row">
            <span class="dash-top-rank">${i+1}</span>
            <div class="dash-top-av" ${photoStyle}>${u.profile_photo_url ? '' : initial}</div>
            <div class="dash-top-info">
              <div class="dash-top-name">${u.full_name || u.username || 'Kullanıcı'}</div>
              <div class="dash-top-sub">${u.done} görev · ${u.user_stats?.xp || 0} XP</div>
            </div>
          </div>`;
        }).join('')
      : '<div class="adm-empty" style="padding:16px"><div>Henüz onaylanan görev yok</div></div>';
  }
}

/* ─── ADMIN PROFILE ─── */

function loadAdminProfile() {
  const u = state.user;
  const name     = u.name || u.username || 'Admin';
  const username = u.username || '';
  const photo    = u.profilePhoto || '';

  const avEl = document.getElementById('adm-profile-av');
  if (avEl) {
    if (photo) {
      avEl.style.backgroundImage    = `url('${photo}')`;
      avEl.style.backgroundSize     = 'cover';
      avEl.style.backgroundPosition = 'center';
      avEl.textContent = '';
    } else {
      avEl.style.backgroundImage = '';
      avEl.textContent = name[0].toUpperCase();
    }
  }
  const nameEl = document.getElementById('adm-profile-name');
  if (nameEl) nameEl.textContent = name;
  const userEl = document.getElementById('adm-profile-username');
  if (userEl) userEl.textContent = username ? '@' + username : '';

  const users    = state.adminAllUsers        || [];
  const subs     = state.adminAllSubmissions  || [];
  const tasks    = state.adminTasks           || [];
  const approved = subs.filter(s => s.status === 'approved').length;

  const el = id => document.getElementById(id);
  if (el('adm-pstat-users'))    el('adm-pstat-users').textContent    = users.length || '—';
  if (el('adm-pstat-approved')) el('adm-pstat-approved').textContent = approved     || '—';
  if (el('adm-pstat-tasks'))    el('adm-pstat-tasks').textContent    = tasks.length || '—';
}

/* ─── DUYURU / BROADCAST ─── */

async function sendBroadcast() {
  const title   = document.getElementById('duyuru-baslik')?.value.trim();
  const message = document.getElementById('duyuru-mesaj')?.value.trim();
  const team    = document.getElementById('duyuru-hedef')?.value;

  if (!title)   { showToast('Başlık boş olamaz'); return; }
  if (!message) { showToast('Mesaj boş olamaz'); return; }

  const btn = document.querySelector('.duyuru-send-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…'; }

  try {
    const users = state.adminAllUsers || await sbGetAllUsers();
    state.adminAllUsers = users;
    const targets = team ? users.filter(u => u.team === team) : users;
    if (!targets.length) { showToast('Hedef kullanıcı bulunamadı'); return; }

    await Promise.all(targets.map(u =>
      sbAddNotification(u.id, title, message, 'admin_message')
    ));

    showToast(`📢 ${targets.length} kullanıcıya duyuru gönderildi`);
    document.getElementById('duyuru-baslik').value  = '';
    document.getElementById('duyuru-mesaj').value   = '';
    document.getElementById('duyuru-hedef').value   = '';
  } catch (e) {
    showToast('Duyuru gönderilemedi: ' + (e.message || 'Hata'));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Gönder ➤'; }
  }
}

/* ─── ADMIN PARTNERS CRUD ─── */

const PARTNER_LOGOS = {
  'luuq cafe':         'luuqcafe.png',
  'kavurmacı göksay':  'kavurmaci.png',
  'just burger':       'justburger.png',
  'milklac':           'milklac.png',
  'eve':               'eve.png',
  'ixir':              'ixir.png',
  'gloria jeans':      'gloriajeans.png',
  'valencia':          'valencia.png',
  'özgü döner':        'ozgudoner.png',
  'ozgu doner':        'ozgudoner.png',
};

function getPartnerLogo(p) {
  if (p.logo_url) return p.logo_url;
  if (!p.name) return '';
  const key = p.name.toLowerCase().trim()
    .replace(/i̇/g, 'i').replace(/ı/g, 'i').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o');
  // exact normalized match
  const normMap = {};
  for (const [k, v] of Object.entries(PARTNER_LOGOS)) {
    const nk = k.replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ö/g,'o');
    normMap[nk] = v;
  }
  if (normMap[key]) return normMap[key];
  // partial match
  const found = Object.entries(normMap).find(([k]) => key.includes(k) || k.includes(key));
  return found ? found[1] : '';
}

const DEFAULT_PARTNERS = [
  { emoji:'☕', name:'Luuq Cafe',         tag:'Cafe & Tatlı',                        description:'Alanya\'nın en popüler kafelerinden Luuq Cafe, Genco üyelerine özel %20 indirim sunuyor.',                              discount:'%20 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🥩', name:'Kavurmacı Göksay', tag:'Yemek • Merkez & Oba Şubeleri',       description:'Geleneksel kavurma lezzetini sunan Kavurmacı Göksay, Merkez ve Oba şubelerinde Genco üyelerine %15 indirim yapıyor.', discount:'%15 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🍔', name:'Just Burger',       tag:'Yemek • Merkez & Mahmutlar Şubeleri', description:'Just Burger, Merkez ve Mahmutlar şubelerinde Genco üyelerine tüm siparişlerde %15 indirim uyguluyor.',           discount:'%15 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🥛', name:'MilkLac',           tag:'Cafe & Tatlı',                        description:'MilkLac\'ın özel içecek ve tatlılarında Genco üyelerine %10 indirim ayrıcalığı.',                                       discount:'%10 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'💄', name:'Eve',               tag:'Kozmetik',                            description:'Eve kozmetik ürünlerinde Genco üyelerine %15 indirim sunuyor.',                                                          discount:'%15 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🍹', name:'İxir',              tag:'Cafe & Bar',                          description:'İxir\'in eşsiz içecek menüsünde Genco üyelerine özel indirim ayrıcalığı.',                                              discount:'%15 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'👗', name:'Gloria Jeans',      tag:'Giyim & Moda',                        description:'Gloria Jeans\'in sezon koleksiyonlarında Genco üyelerine %10 indirim fırsatı.',                                          discount:'%10 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🍽️', name:'Valencia',          tag:'Restoran',                            description:'Valencia Restoran\'ın zengin menüsünde Genco üyelerine özel %15 indirim.',                                              discount:'%15 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
  { emoji:'🥙', name:'Özgü Döner',        tag:'Yemek • Döner',                       description:'Özgü Döner\'in lezzetli döner çeşitlerinde Genco üyelerine %10 indirim.',                                               discount:'%10 İndirim', note:'Ödülü kullanmak için Ödüller sekmesinden kupon al.' },
];

function renderPartnerItems(partners) {
  return partners.map(p => {
    const logo = getPartnerLogo(p);
    const logoEl = logo
      ? `<img class="pr-logo" src="${escHtml(logo)}" alt="${escHtml(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="pr-emoji" style="display:none">${p.emoji || '🏪'}</div>`
      : `<div class="pr-emoji">${p.emoji || '🏪'}</div>`;
    return `
    <div class="partner-row">
      ${logoEl}
      <div class="pr-body">
        <div class="pr-name">${escHtml(p.name)}</div>
        ${p.tag ? `<div class="pr-tag">${escHtml(p.tag)}</div>` : ''}
      </div>
    </div>`;
  }).join('');
}

function renderAdminPartnerRows(partners) {
  return partners.map(p => {
    const logo = getPartnerLogo(p);
    return `
    <div class="adm-item-row">
      ${logo
        ? `<img class="adm-partner-thumb" src="${escHtml(logo)}" alt="" onerror="this.style.display='none'">`
        : `<span class="adm-partner-thumb-emoji">${p.emoji || '🏪'}</span>`}
      <div class="adm-item-body">
        <div class="adm-item-name">${escHtml(p.name)}</div>
        <div class="adm-item-sub">${p.tag ? escHtml(p.tag) : ''}${p.discount ? ' · ' + escHtml(p.discount) : ''}</div>
      </div>
      <div class="adm-item-actions">
        ${p.id ? `<button class="adm-act-btn" onclick="openAdminPartnerModal('${p.id}')">✏️</button>` : ''}
        ${p.id ? `<button class="adm-act-btn" onclick="deleteAdminPartner('${p.id}', this)">🗑️</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

async function loadAdminPartners() {
  const list = document.getElementById('adm-partners-list');
  if (!list) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    let partners = await sbGetPartners();
    if (!partners || !partners.length) {
      // Tablo boş → varsayılan 6 ortağı otomatik ekle
      for (const p of DEFAULT_PARTNERS) {
        await sbCreatePartner({ ...p, is_active: true });
      }
      partners = await sbGetPartners();
      loadPartners();
    }
    state.adminPartners = partners || [];
    list.innerHTML = (partners && partners.length)
      ? renderAdminPartnerRows(partners)
      : `<div class="adm-empty"><div class="adm-empty-icon">🤝</div><div>Henüz iş ortağı yok</div></div>`;
  } catch (e) {
    console.error('loadAdminPartners hata:', e);
    // DB yoksa/hata verirse varsayılanları göster (salt okunur)
    list.innerHTML = renderAdminPartnerRows(DEFAULT_PARTNERS);
  }
}

function previewPartnerLogo(input) {
  const file = input.files[0];
  if (!file) return;
  const preview     = document.getElementById('adm-partner-logo-preview');
  const placeholder = document.getElementById('adm-partner-logo-placeholder');
  const reader = new FileReader();
  reader.onload = e => {
    preview.src = e.target.result;
    preview.style.display = 'block';
    if (placeholder) placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function _resetLogoPickerUI() {
  const preview     = document.getElementById('adm-partner-logo-preview');
  const placeholder = document.getElementById('adm-partner-logo-placeholder');
  const fileInput   = document.getElementById('adm-partner-logo-file');
  if (preview)     { preview.src = ''; preview.style.display = 'none'; }
  if (placeholder) placeholder.style.display = 'block';
  if (fileInput)   fileInput.value = '';
  const hidden = document.getElementById('adm-partner-logo');
  if (hidden) hidden.value = '';
}

function openAdminPartnerModal(partnerId) {
  const fields = ['adm-partner-emoji','adm-partner-name','adm-partner-tag','adm-partner-desc','adm-partner-discount','adm-partner-note'];
  fields.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  _resetLogoPickerUI();

  const titleEl = document.getElementById('adm-partner-modal-title');
  const saveBtn = document.getElementById('adm-partner-save-btn');

  if (partnerId) {
    const partner = state.adminPartners?.find(p => String(p.id) === String(partnerId));
    if (partner) {
      document.getElementById('adm-partner-emoji').value    = partner.emoji    || '';
      document.getElementById('adm-partner-name').value     = partner.name     || '';
      document.getElementById('adm-partner-tag').value      = partner.tag      || '';
      document.getElementById('adm-partner-desc').value     = partner.description || '';
      document.getElementById('adm-partner-discount').value = partner.discount  || '';
      document.getElementById('adm-partner-note').value     = partner.note      || '';
      document.getElementById('adm-partner-logo').value     = partner.logo_url  || '';
      if (partner.logo_url) {
        const preview     = document.getElementById('adm-partner-logo-preview');
        const placeholder = document.getElementById('adm-partner-logo-placeholder');
        if (preview)     { preview.src = partner.logo_url; preview.style.display = 'block'; }
        if (placeholder) placeholder.style.display = 'none';
      }
    }
    if (titleEl) titleEl.textContent = 'İş Ortağı Düzenle';
    if (saveBtn) { saveBtn.textContent = 'Kaydet'; saveBtn.dataset.editId = partnerId; }
  } else {
    if (titleEl) titleEl.textContent = 'İş Ortağı Ekle';
    if (saveBtn) { saveBtn.textContent = 'Ekle'; delete saveBtn.dataset.editId; }
  }

  openModal('modal-admin-partner');
}

async function saveAdminPartner() {
  const emoji    = document.getElementById('adm-partner-emoji').value.trim() || '🏪';
  const name     = document.getElementById('adm-partner-name').value.trim();
  const tag      = document.getElementById('adm-partner-tag').value.trim() || null;
  const desc     = document.getElementById('adm-partner-desc').value.trim() || null;
  const discount = document.getElementById('adm-partner-discount').value.trim() || null;
  const note     = document.getElementById('adm-partner-note').value.trim() || null;

  if (!name) { showToast('Dükkan adı boş olamaz'); return; }

  const btn = document.getElementById('adm-partner-save-btn');
  const editId = btn?.dataset.editId;

  if (btn) { btn.disabled = true; btn.textContent = editId ? 'Kaydediliyor…' : 'Ekleniyor…'; }

  try {
    // Logo dosyası seçildiyse Supabase Storage'a yükle
    let logo_url = document.getElementById('adm-partner-logo').value.trim() || null;
    const logoFile = document.getElementById('adm-partner-logo-file')?.files[0];
    if (logoFile) {
      if (btn) btn.textContent = 'Logo yükleniyor…';
      logo_url = await sbUploadPartnerLogo(logoFile);
    }

    if (editId) {
      const updates = { emoji, name };
      if (tag      !== null) updates.tag         = tag;
      if (desc     !== null) updates.description = desc;
      if (discount !== null) updates.discount    = discount;
      if (note     !== null) updates.note        = note;
      if (logo_url !== null) updates.logo_url    = logo_url;
      await sbUpdatePartner(editId, updates);
      showToast('İş ortağı güncellendi ✅');
    } else {
      const newPartner = { emoji, name, is_active: true };
      if (tag      !== null) newPartner.tag         = tag;
      if (desc     !== null) newPartner.description = desc;
      if (discount !== null) newPartner.discount    = discount;
      if (note     !== null) newPartner.note        = note;
      if (logo_url !== null) newPartner.logo_url    = logo_url;
      await sbCreatePartner(newPartner);
      showToast('İş ortağı eklendi 🤝');
    }
    closeModal('modal-admin-partner');
    loadAdminPartners();
    loadPartners();
  } catch (e) {
    console.error('saveAdminPartner hata:', e);
    showToast('Hata: ' + (e.message || JSON.stringify(e)));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = editId ? 'Kaydet' : 'Ekle'; }
  }
}

async function deleteAdminPartner(partnerId, btn) {
  btn.disabled = true;
  try {
    await sbDeletePartner(partnerId);
    showToast('İş ortağı kaldırıldı');
    loadAdminPartners();
    loadPartners();
  } catch (e) {
    showToast('Hata: ' + e.message);
    btn.disabled = false;
  }
}

/* ─── ADMIN EVENTS CRUD ─── */

async function loadAdminEvents() {
  const list = document.getElementById('adm-events-list');
  if (!list) return;
  list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">⏳</div><div>Yükleniyor…</div></div>`;
  try {
    const events = await sbGetEvents();
    state.adminEvents = events;
    if (!events.length) {
      list.innerHTML = `<div class="adm-empty"><div class="adm-empty-icon">📅</div><div>Etkinlik yok</div></div>`;
      return;
    }
    list.innerHTML = events.map(ev => {
      const d = new Date(ev.event_date || ev.created_at);
      const dateStr = d.toLocaleDateString('tr-TR', { day:'numeric', month:'short', year:'numeric' });
      return `<div class="adm-item-row">
        <div class="adm-item-body">
          <div class="adm-item-name">📅 ${escHtml(ev.title)}</div>
          <div class="adm-item-sub">${dateStr}${ev.tag ? ' · ' + escHtml(ev.tag) : ''}</div>
        </div>
        <div class="adm-item-actions">
          <button class="adm-act-btn" onclick="deleteAdminEvent('${ev.id}', this)">🗑️</button>
        </div>
      </div>`;
    }).join('');
  } catch (e) {
    console.error('loadAdminEvents hata:', e);
    list.innerHTML = `<div class="adm-empty">Yüklenemedi: ${e.message || e}</div>`;
  }
}

function openAdminEventModal() {
  document.getElementById('adm-event-title').value       = '';
  document.getElementById('adm-event-description').value = '';
  document.getElementById('adm-event-date').value        = '';
  document.getElementById('adm-event-tag').value         = '';
  openModal('modal-admin-event');
}

async function saveAdminEvent() {
  const title       = document.getElementById('adm-event-title').value.trim();
  const description = document.getElementById('adm-event-description').value.trim() || null;
  const eventDate   = document.getElementById('adm-event-date').value || null;
  const tag         = document.getElementById('adm-event-tag').value.trim() || null;

  if (!title) { showToast('Başlık boş olamaz'); return; }

  const btn = document.querySelector('#modal-admin-event .adm-modal-btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Ekleniyor…'; }

  try {
    await sbCreateEvent({ title, description, event_date: eventDate, tag });
    showToast('Etkinlik eklendi 📅');
    closeModal('modal-admin-event');
    loadAdminEvents();
    loadEvents();
  } catch (e) {
    showToast('Hata: ' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Ekle'; }
  }
}

async function deleteAdminEvent(eventId, btn) {
  btn.disabled = true;
  try {
    await sbDeleteEvent(eventId);
    showToast('Etkinlik silindi');
    loadAdminEvents();
    loadEvents();
  } catch (e) {
    showToast('Hata: ' + e.message);
    btn.disabled = false;
  }
}
