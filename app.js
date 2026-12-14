// Cổng người chơi Poke3D Live — đăng ký bằng ID TikTok + mật khẩu, xác minh bằng mã bình luận, xem hồ sơ realtime.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { applyWeeklyRewardOverrides } from './weekly-reward-overrides.js?v=20261213geomancy';

const CFG = window.PKM_PORTAL_CONFIG || {};
const $ = (id) => document.getElementById(id);
const VIEWS = ['viewAuth', 'viewVerify', 'viewProfile', 'viewLoading', 'viewCodexGuest'];
let codexPanelEl = null;
function mountCodexPanel(toGuest = false) {
  if (!codexPanelEl) codexPanelEl = $('tabCodex')?.firstElementChild || null;
  if (!codexPanelEl) return;
  const target = toGuest ? $('codexGuestHost') : $('tabCodex');
  if (target && codexPanelEl.parentElement !== target) {
    target.appendChild(codexPanelEl);
  }
}

const TYPE_VI = {
  normal: 'Thường', fire: 'Lửa', water: 'Nước', electric: 'Điện', grass: 'Cỏ', ice: 'Băng', fighting: 'Giác Đấu',
  poison: 'Độc', ground: 'Đất', flying: 'Bay', psychic: 'Tâm Linh', bug: 'Côn Trùng', rock: 'Đá', ghost: 'Ma',
  dragon: 'Rồng', dark: 'Bóng Tối', steel: 'Thép', fairy: 'Tiên',
};
const TYPE_COLOR = {
  normal: '#9099a1', fire: '#ff9c54', water: '#4d90d5', electric: '#f3d23b', grass: '#63bb5b', ice: '#74cec0',
  fighting: '#ce4069', poison: '#ab6ac8', ground: '#d97746', flying: '#8fa8dd', psychic: '#f97176', bug: '#90c12c',
  rock: '#c7b78b', ghost: '#5269ac', dragon: '#0a6dc4', dark: '#5a5366', steel: '#5a8ea1', fairy: '#ec8fe6',
};
const TYPE_CHART = window.PKM_TYPE_CHART || {};
const typeIcon = (t) => (TYPE_VI[t]
  ? `<img class="ticon" src="assets/types/POKEMON_TYPE_${t.toUpperCase()}_BORDERED.png" alt="" title="${TYPE_VI[t]}" draggable="false">`
  : `<i style="background:${TYPE_COLOR[t] || '#777'}"></i>`);
const STAT_ROWS = [['hp', 'Máu'], ['atk', 'Tấn công'], ['def', 'Phòng thủ'], ['spa', 'Công đặc biệt'], ['spd', 'Thủ đặc biệt'], ['spe', 'Tốc độ']];
const STAT_SHORT = { hp: 'Máu', atk: 'Tấn công', def: 'Phòng thủ', spa: 'Công ĐB', spd: 'Thủ ĐB', spe: 'Tốc độ' };
const n0 = (v) => Number(v) || 0;
const fmtNum = (v) => n0(v).toLocaleString('vi-VN');
const statTotal = (m) => (m?.stats ? STAT_ROWS.reduce((acc, [k]) => acc + n0(m.stats[k]), 0) : 0);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cleanId = (s) => String(s || '').trim().replace(/^@+/, '').toLowerCase();
const validId = (s) => /^[a-z0-9._]{2,24}$/.test(s);
const normSearch = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const titleMove = (id) => String(id || '').split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other';
const FORM_ART = window.PKM_FORM_ART || {};
const NO_SHINY = new Set(window.PKM_FORM_ART_NO_SHINY || []);
const RANK = window.PkmRankMedal || null;
const BIKIP = window.PKM_BIKIP || {};
const ABILITIES_API = window.PvpAbilities || null;
const MOVE_FX = window.PKM_MOVE_EFFECTS || {};
const MEGA_FORMS = window.PKM_MEGA_FORMS || {};
const MEGA_GROUP_VI = { mega: 'Mega', primal: 'Nguyên Thủy', transform: 'Biến hình' };

function megaFormArtAttr(dexId, formKey, isShiny = false) {
  const fk = String(formKey || '').trim().toLowerCase();
  const id = Number(fk.split(':')[0]) || Number(dexId) || 0;
  if (fk && FORM_ART[fk]) return monArt({ dexId: id, formKey: fk, isShiny });
  const cat = fk ? MEGA_FORMS[fk] : null;
  if (cat?.th) {
    const fallback = `${SPRITE_BASE}/home/${isShiny && !NO_SHINY.has(fk) ? 'shiny/' : ''}${id}.png`;
    return `src="assets/mega-thumbs/${esc(cat.th)}" onerror="this.onerror=null;this.src='${fallback}'"`;
  }
  return monArt({ dexId: id, formKey: fk || null, isShiny });
}

function megaSectionLabel(forms) {
  if (!Array.isArray(forms) || !forms.length) return 'Tiến hóa Mega';
  const groups = new Set(forms.map((f) => {
    const fk = String(f.formKey || '').toLowerCase();
    return MEGA_FORMS[fk]?.g || (fk.endsWith(':primal') ? 'primal' : (/:mega/.test(fk) ? 'mega' : 'transform'));
  }));
  if (groups.size === 1) {
    if (groups.has('primal')) return 'Hồi quy Nguyên Thủy';
    if (groups.has('transform')) return 'Biến hình đặc biệt';
    return 'Tiến hóa Mega';
  }
  return 'Tiến hóa Mega / Nguyên Thủy';
}

const ABILITY_CAT_VI = {
  offense: 'Công kích',
  defense: 'Phòng thủ',
  immunity: 'Miễn nhiễm',
  speed: 'Tốc độ',
  status: 'Trạng thái',
  sustain: 'Hồi phục',
  contact: 'Phản đòn / Chạm',
  entry: 'Ra sân',
  weather: 'Thời tiết',
  terrain: 'Địa hình',
  clutch: 'Máu thấp',
  ko: 'Hạ gục (K.O)',
  signature: 'Độc quyền',
  other: 'Đặc biệt',
};

function resolveMonAbility(dexId, formKey = null, fallback = null) {
  const id = Number(dexId) || 0;
  const ab = id && ABILITIES_API?.resolve ? ABILITIES_API.resolve(id, formKey || null, null) : null;
  const src = ab || fallback;
  if (!src) return null;
  return {
    id: String(src.id || ''),
    nameVi: String(src.nameVi || src.label || src.nameEn || ''),
    nameEn: String(src.nameEn || ''),
    icon: String(src.icon || '✨'),
    cat: String(src.cat || 'other'),
    desc: String(src.desc || ''),
  };
}

function resolveMoveInfo(mv, { isReward = false, isTactical = false } = {}) {
  const rawId = String(mv?.id || mv?.name || '').trim().toLowerCase();
  const fx = MOVE_FX[rawId] || null;
  const bk = isReward ? BIKIP[rawId] : null;
  const tags = [];
  const pushTag = (tg) => {
    const s = String(tg || '').trim();
    if (s && !tags.includes(s)) tags.push(s);
  };
  if (isReward) pushTag('Bí kíp · Chiêu thứ 5');
  else if (isTactical) pushTag('Hỗ trợ');

  const baseTags = isReward
    ? (bk?.tags?.length ? bk.tags : fx?.tags || [])
    : (mv?.tags?.length ? mv.tags : fx?.tags || []);
  for (const tg of baseTags) pushTag(tg);

  const cd = Number(mv?.cd || (isReward ? (bk?.cd || fx?.cd) : fx?.cd)) || 0;
  if (cd > 0 && !tags.some((t) => t.startsWith('Hồi'))) pushTag(`Hồi ~${cd}s`);

  let mainText = '';
  let altText = '';
  let flavorText = '';
  if (isTactical) {
    mainText = fx?.te || mv?.desc || '';
    if (fx?.e && mainText !== fx.e) altText = fx.e;
  } else if (isReward) {
    mainText = bk?.e || fx?.be || mv?.desc || fx?.e || '';
    if (bk?.te || fx?.te) altText = bk?.te || fx?.te;
    flavorText = bk?.d || fx?.d || '';
  } else {
    mainText = fx?.e || mv?.desc || '';
    if (fx?.te) altText = fx.te;
    flavorText = fx?.d || '';
  }
  // Tránh lặp lại phần hình ảnh nếu mainText đã chứa nó
  if (flavorText && mainText.includes(flavorText.slice(0, 24))) flavorText = '';

  const fallbackPower = Number(mv?.power || (isReward ? bk?.p : fx?.p)) || 0;
  const fallbackType = String(mv?.type || (isReward ? bk?.t : fx?.t) || '');
  return {
    id: rawId,
    name: mv?.name || (isReward ? bk?.n : fx?.n) || titleMove(rawId),
    type: fallbackType,
    power: fallbackPower,
    cd,
    tags: tags.slice(0, 6),
    mainText: mainText || 'Chưa có mô tả chi tiết cho chiêu này.',
    altText,
    flavorText,
  };
}

function monArt(m) {
  const file = (m.formKey && FORM_ART[m.formKey]) || String(Number(m.dexId) || 0);
  const shiny = Boolean(m.isShiny) && !NO_SHINY.has(m.formKey);
  const src = `${SPRITE_BASE}/home/${shiny ? 'shiny/' : ''}${file}.png`;
  const fallback = `${SPRITE_BASE}/official-artwork/${shiny ? 'shiny/' : ''}${file.replace('female/', '')}.png`;
  return `src="${src}" onerror="this.onerror=null;this.src='${fallback}'"`;
}
const bikipIcon = (move) => `bikip/${encodeURIComponent(move)}.webp`;

function show(view) {
  if (view !== 'viewCodexGuest' && typeof mountCodexPanel === 'function') {
    mountCodexPanel(false);
  }
  for (const v of VIEWS) {
    const el = $(v);
    if (el) el.hidden = v !== view;
  }
}
function setMsg(el, text, ok = false) {
  el.textContent = text || '';
  el.classList.toggle('ok', ok);
}

// Dải 6 bậc rank trên màn hình đăng nhập
(function renderAuthTiers() {
  const host = $('authTiers');
  if (!host || !RANK) return;
  host.innerHTML = RANK.TIERS.map((t) => `
    <div class="tier-pill">
      ${RANK.medalSvg(t.id)}
      <span style="color:${t.c2}">${esc(t.name)}</span>
      <small>${t.minPoints}+ đ</small>
    </div>`).join('');
})();

if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || CFG.supabaseAnonKey.startsWith('DAN_KHOA')) {
  show('viewLoading');
  $('viewLoading').innerHTML = '<p>Chưa cấu hình khoá Supabase trong <code>config.js</code>.</p>';
  throw new Error('missing config');
}

const sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
// Presence is shared by guests and signed-in players. One browser counts once across tabs.
const viewerId = (() => {
  try {
    let id = localStorage.getItem('pkm_portal_viewer');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('pkm_portal_viewer', id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
})();
const onlineChannel = sb.channel('portal-online-v1', { config: { presence: { key: crypto.randomUUID() } } });
onlineChannel
  .on('presence', { event: 'sync' }, () => {
    const viewers = new Set();
    for (const entries of Object.values(onlineChannel.presenceState())) {
      for (const entry of entries) if (entry.viewerId) viewers.add(entry.viewerId);
    }
    $('onlineCount').textContent = String(viewers.size);
    $('onlineBadge').classList.add('is-connected');
  })
  .subscribe(async (status) => {
    if (status === 'SUBSCRIBED') await onlineChannel.track({ viewerId });
    else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
      $('onlineCount').textContent = '—';
      $('onlineBadge').classList.remove('is-connected');
    }
  });
window.addEventListener('pagehide', () => { void onlineChannel.untrack(); });
window.addEventListener('pageshow', (event) => {
  if (event.persisted) void onlineChannel.track({ viewerId });
});
let channel = null;
let pollTimer = null;
let lastProfile = null;
let lastProfileStamp = '';
let lastProfileId = '';
let myId = '';
let boardChannel = null;
let boardTimer = null;
let lastBoard = null;
let boxFilter = 'all';
let boxQuery = '';
let boxType = 'all';
let boxSort = 'default';
let bkFilter = 'all';
let activeMeTab = 'team';
let renderedBoxUids = [];
const BOX_COUNT = 6;
const BOX_SIZE = 16;
const BOX_START = 7;
let activeBoxTab = 1; // 1..6 hoặc 'all'
let swapMode = false;
let swapSource = null; // { slot, label }
let swapBusy = false;
let swapStatusTimer = null;

// ----------------------------------------------------------------------------- điều hướng chính
const ERR_VI = {
  id_taken: 'ID này đã có người đăng ký.',
  invalid_tiktok_id: 'ID TikTok không hợp lệ.',
  already_linked: 'Tài khoản này đã gắn với một ID khác.',
  not_authenticated: 'Phiên đăng nhập đã hết, hãy thử lại.',
  not_linked: 'Tài khoản chưa liên kết với ID TikTok.',
  invalid_slot: 'Vị trí ô không hợp lệ.',
  box_only_swap: 'Trên web chỉ được đổi vị trí giữa các Box (Box 1–6). Muốn đổi với Túi, hãy dùng lệnh "xep" trên live.',
  invalid_mega_key: 'Dạng Mega không hợp lệ.',
  too_many_pending: 'Bạn đang có nhiều lệnh chờ live xử lý, vui lòng đợi vài giây.',
};
const errText = (err) => {
  const m = String(err?.message || err || '');
  const k = Object.keys(ERR_VI).find((x) => m.includes(x));
  return k ? ERR_VI[k] : m;
};

async function route() {
  stopLive();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    $('who').hidden = true;
    show('viewAuth');
    return;
  }
  const uid = session.user.id;
  const { data: acc, error } = await sb.from('player_accounts').select('*').eq('user_id', uid).maybeSingle();
  if (error) {
    show('viewAuth');
    setMsg($('authMsg'), 'Lỗi tải tài khoản: ' + error.message);
    return;
  }
  if (acc) {
    $('who').hidden = false;
    $('whoName').textContent = '@' + acc.tiktok_id;
    show('viewProfile');
    myId = acc.tiktok_id;
    await loadProfile(acc.tiktok_id);
    startProfileWatch(acc.tiktok_id, uid);
    startBoardWatch();
    return;
  }
  const { data: rc } = await sb.from('player_reclaims').select('*').eq('user_id', uid).maybeSingle();
  if (rc) {
    $('who').hidden = false;
    $('whoName').textContent = '@' + rc.tiktok_id;
    renderReclaim(rc);
    startReclaimWatch(uid);
    return;
  }
  if (pendingTakenId) {
    $('who').hidden = true;
    show('viewAuth');
    return;
  }
  await sb.auth.signOut();
  show('viewAuth');
  setMsg($('authMsg'), 'Tài khoản này không còn gắn với ID TikTok nào. Hãy đăng nhập hoặc tạo lại.');
}

let pendingTakenId = '';

function stopLive() {
  if (channel) { sb.removeChannel(channel); channel = null; }
  if (boardChannel) { sb.removeChannel(boardChannel); boardChannel = null; }
  clearInterval(pollTimer); pollTimer = null;
  clearInterval(boardTimer); boardTimer = null;
}

function switchMeTab(name) {
  activeMeTab = name || 'team';
  document.querySelectorAll('[data-me-tab]').forEach((btn) => {
    const on = btn.dataset.meTab === activeMeTab;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('#tabMe [data-me-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.mePanel !== activeMeTab;
  });
}

function resetFilters() {
  boxFilter = 'all';
  boxQuery = '';
  boxType = 'all';
  boxSort = 'default';
  bkFilter = 'all';
  activeBoxTab = 1;
  swapMode = false;
  swapSource = null;
  swapBusy = false;
  clearTimeout(swapStatusTimer);
  if ($('boxSearch')) $('boxSearch').value = '';
  if ($('boxType')) $('boxType').value = 'all';
  if ($('boxSort')) $('boxSort').value = 'default';
  document.querySelectorAll('[data-box-filter]').forEach((b) => b.classList.toggle('on', b.dataset.boxFilter === 'all'));
  document.querySelectorAll('[data-bk-filter]').forEach((b) => b.classList.toggle('on', b.dataset.bkFilter === 'all'));
  switchMeTab('team');
  updateSwapUi();
}

// ----------------------------------------------------------------------------- đăng nhập / đăng ký
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => {
    const active = x === t;
    x.classList.toggle('active', active);
    x.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  $('formLogin').hidden = t.dataset.tab !== 'login';
  $('formRegister').hidden = t.dataset.tab !== 'register';
  $('takenBox').hidden = true;
  setMsg($('authMsg'), '');
}));

document.querySelectorAll('[data-pw-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    if (!input) return;
    const nextShow = input.type === 'password';
    input.type = nextShow ? 'text' : 'password';
    btn.textContent = nextShow ? 'Ẩn' : 'Hiện';
    btn.setAttribute('aria-label', nextShow ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
});

$('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target; const btn = f.querySelector('button[type="submit"]');
  const id = cleanId(f.tiktok.value);
  if (!validId(id)) return setMsg($('authMsg'), 'ID TikTok không hợp lệ.');
  btn.disabled = true; setMsg($('authMsg'), '');
  try {
    const { data: email, error } = await sb.rpc('login_email', { p_tiktok_id: id });
    if (error) throw error;
    if (!email) throw new Error('ID này chưa có tài khoản. Hãy bấm "Tạo tài khoản".');
    const { error: e2 } = await sb.auth.signInWithPassword({ email, password: f.password.value });
    if (e2) throw new Error(/invalid/i.test(e2.message) ? 'Sai mật khẩu.' : e2.message);
    f.reset();
    await route();
  } catch (err) {
    setMsg($('authMsg'), errText(err));
  } finally {
    btn.disabled = false;
  }
});

$('formRegister').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target; const btn = f.querySelector('button[type="submit"]');
  const id = cleanId(f.tiktok.value);
  if (!validId(id)) return setMsg($('authMsg'), 'ID TikTok chỉ gồm chữ, số, dấu chấm, gạch dưới (2–24 ký tự).');
  if (f.password.value.length < 6) return setMsg($('authMsg'), 'Mật khẩu tối thiểu 6 ký tự.');
  if (f.password.value !== f.password2.value) return setMsg($('authMsg'), 'Hai mật khẩu không khớp.');
  btn.disabled = true; setMsg($('authMsg'), ''); $('takenBox').hidden = true; pendingTakenId = '';
  try {
    const { data: free, error: e0 } = await sb.rpc('id_available', { p_tiktok_id: id });
    if (e0) throw e0;
    await sb.auth.signOut();
    const email = `p${crypto.randomUUID().replace(/-/g, '')}@${CFG.emailDomain}`;
    const { data, error } = await sb.auth.signUp({ email, password: f.password.value });
    if (error) throw error;
    if (!data.session) throw new Error('Supabase đang bật "Confirm email" — chủ phòng cần tắt mục này.');
    if (!free) {
      showTaken(id);
      return;
    }
    const { error: e2 } = await sb.rpc('claim_id', { p_tiktok_id: id });
    if (e2) {
      if (String(e2.message).includes('id_taken')) { showTaken(id); return; }
      throw e2;
    }
    f.reset();
    await route();
  } catch (err) {
    setMsg($('authMsg'), errText(err));
  } finally {
    btn.disabled = false;
  }
});

function showTaken(id) {
  pendingTakenId = id;
  $('takenId').textContent = '@' + id;
  $('takenBox').hidden = false;
}

$('btnReclaim').addEventListener('click', async () => {
  if (!pendingTakenId) return;
  const { error } = await sb.rpc('start_reclaim', { p_tiktok_id: pendingTakenId });
  if (error) return setMsg($('authMsg'), errText(error));
  pendingTakenId = '';
  $('takenBox').hidden = true;
  $('formRegister').reset();
  route();
});

$('btnLogout').addEventListener('click', async () => {
  stopLive();
  pendingTakenId = '';
  resetFilters();
  await sb.auth.signOut();
  lastProfile = null;
  route();
});

// ----------------------------------------------------------------------------- lấy lại ID
let activeVerifyCode = '';
function renderReclaim(rc) {
  show('viewVerify');
  $('verifyId').textContent = '@' + rc.tiktok_id;
  const expired = new Date(rc.expires_at) < new Date();
  activeVerifyCode = expired ? '' : String(rc.code || '');
  $('verifyCode').textContent = expired ? 'Mã đã hết hạn' : rc.code;
  $('verifyExpire').textContent = expired ? 'Bấm "Lấy mã mới".' : 'Mã hết hạn lúc ' + new Date(rc.expires_at).toLocaleString('vi-VN');
  if ($('btnCopyCode')) {
    $('btnCopyCode').disabled = expired || !activeVerifyCode;
    $('btnCopyCode').textContent = 'Sao chép mã';
  }
}

$('btnCopyCode')?.addEventListener('click', async () => {
  if (!activeVerifyCode) return;
  try {
    await navigator.clipboard.writeText(activeVerifyCode);
    $('btnCopyCode').textContent = 'Đã sao chép';
    setTimeout(() => { if ($('btnCopyCode')) $('btnCopyCode').textContent = 'Sao chép mã'; }, 1800);
  } catch {
    setMsg($('verifyMsg'), 'Không thể tự sao chép — hãy bôi đen mã ở trên.');
  }
});

$('btnNewCode').addEventListener('click', async () => {
  const id = $('verifyId').textContent.replace(/^@/, '');
  const { error } = await sb.rpc('start_reclaim', { p_tiktok_id: id });
  if (error) return setMsg($('verifyMsg'), errText(error));
  setMsg($('verifyMsg'), 'Đã tạo mã mới.', true);
  route();
});

$('btnCancelReclaim').addEventListener('click', async () => {
  stopLive();
  await sb.auth.signOut();
  route();
});

function startReclaimWatch(userId) {
  channel = sb.channel('acc-' + userId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_accounts', filter: `user_id=eq.${userId}` }, () => route())
    .subscribe();
  pollTimer = setInterval(async () => {
    const { data } = await sb.from('player_accounts').select('tiktok_id').eq('user_id', userId).maybeSingle();
    if (data) route();
  }, 5000);
}

// ----------------------------------------------------------------------------- hồ sơ
async function loadProfile(tiktokId) {
  const { data, error } = await sb.from('player_profiles').select('*').eq('tiktok_id', tiktokId).maybeSingle();
  if (error) return;
  if (lastProfileId === tiktokId && lastProfileStamp === (data?.updated_at || '')) return;
  renderProfile(tiktokId, data);
}

async function checkProfileUpdate(tiktokId) {
  // Poll only the timestamp; Realtime delivers the full row when connected.
  const { data, error } = await sb.from('player_profiles').select('updated_at').eq('tiktok_id', tiktokId).maybeSingle();
  if (error) return;
  if (lastProfileId !== tiktokId || lastProfileStamp !== (data?.updated_at || '')) await loadProfile(tiktokId);
}

function startProfileWatch(tiktokId, userId) {
  channel = sb.channel('prof-' + tiktokId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_profiles', filter: `tiktok_id=eq.${tiktokId}` },
      (payload) => {
        if (lastProfileId !== tiktokId || lastProfileStamp !== (payload.new?.updated_at || '')) renderProfile(tiktokId, payload.new);
      })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'player_accounts' }, () => route())
    .subscribe();
  pollTimer = setInterval(() => {
    if (!document.hidden) void checkProfileUpdate(tiktokId);
  }, 30000);
}

function syncBoxTypeOptions(box) {
  const sel = $('boxType');
  if (!sel) return;
  const present = [...new Set(box.flatMap((m) => m.types || []))].sort((a, b) => (TYPE_VI[a] || a).localeCompare(TYPE_VI[b] || b, 'vi'));
  const prev = boxType;
  sel.innerHTML = '<option value="all">Tất cả hệ</option>'
    + present.map((t) => `<option value="${esc(t)}">${esc(TYPE_VI[t] || t)}</option>`).join('');
  if (present.includes(prev)) {
    sel.value = prev;
  } else {
    boxType = 'all';
    sel.value = 'all';
  }
}

function slotPlaceLabel(globalSlot) {
  const sn = Number(globalSlot) || 0;
  if (sn >= 1 && sn < BOX_START) return `Đội hình · ô ${sn}`;
  const idx = sn - BOX_START;
  if (idx >= 0) {
    const b = Math.floor(idx / BOX_SIZE) + 1;
    const local = (idx % BOX_SIZE) + 1;
    return `Box ${b} · ô ${local}`;
  }
  return `Ô #${sn}`;
}

function updateSwapUi(msgText = '', msgTone = '') {
  const btn = $('btnSwapMode');
  const bar = $('swapBar');
  const textEl = $('swapBarText');
  const msgEl = $('swapMsg');
  const clearBtn = $('btnSwapClear');
  if (btn) {
    btn.classList.toggle('on', swapMode);
    btn.textContent = swapMode ? '✕ Đang đổi Box' : '⇄ Đổi vị trí Box';
  }
  if (bar) bar.hidden = !swapMode;
  document.body.classList.toggle('is-swap-mode', swapMode);
  if (textEl) {
    if (swapBusy) {
      textEl.textContent = '⏳ Đang gửi lệnh đổi vị trí giữa các Box về live...';
    } else if (swapSource) {
      textEl.innerHTML = `Đã chọn <b>${esc(swapSource.label)}</b> — bấm vào ô đích (có thể chuyển qua Box khác) để đổi.`;
    } else {
      textEl.textContent = 'Chỉ đổi giữa các Box (Box 1–6). Bấm chọn Pokémon ở ô nguồn rồi chọn ô đích.';
    }
  }
  if (clearBtn) clearBtn.hidden = !swapSource || swapBusy;
  if (msgEl && msgText !== undefined) {
    msgEl.textContent = msgText;
    msgEl.className = 'swap-msg' + (msgTone ? ` is-${msgTone}` : '');
  }
}

function renderBoxTabs(box) {
  const tabsEl = $('boxTabs');
  if (!tabsEl) return;
  tabsEl.hidden = false;
  const counts = Array(BOX_COUNT).fill(0);
  for (const m of box) {
    const idx = Number(m?.slot) - BOX_START;
    if (idx >= 0 && idx < BOX_COUNT * BOX_SIZE) {
      counts[Math.floor(idx / BOX_SIZE)] += 1;
    }
  }
  const btns = [];
  for (let b = 1; b <= BOX_COUNT; b++) {
    const on = activeBoxTab === b;
    const tag = b === 1 ? 'Box 1 · Live' : `Box ${b}`;
    btns.push(`<button type="button" class="box-tab${on ? ' on' : ''}" data-box-tab="${b}" role="tab" aria-selected="${on}"><span>${tag}</span><b>${counts[b - 1]}/${BOX_SIZE}</b></button>`);
  }
  const allOn = activeBoxTab === 'all';
  btns.push(`<button type="button" class="box-tab${allOn ? ' on' : ''}" data-box-tab="all" role="tab" aria-selected="${allOn}"><span>Tất cả</span><b>${box.length}/${BOX_COUNT * BOX_SIZE}</b></button>`);
  tabsEl.innerHTML = btns.join('');
}

function renderBoxList(box, prev = new Map()) {
  renderBoxTabs(box);
  const showTools = box.length >= 4 || activeBoxTab === 'all';
  if ($('boxTools')) $('boxTools').hidden = !showTools;
  const q = normSearch(boxQuery);
  const hasFilter = boxFilter !== 'all' || boxType !== 'all' || Boolean(q) || boxSort !== 'default';

  if (activeBoxTab !== 'all' && !hasFilter) {
    const bNum = Number(activeBoxTab) || 1;
    const startSlot = BOX_START + (bNum - 1) * BOX_SIZE;
    const bySlot = new Map(box.map((m) => [Number(m.slot), m]));
    const html = [];
    const uids = [];
    for (let i = 0; i < BOX_SIZE; i++) {
      const globalSlot = startSlot + i;
      const mon = bySlot.get(globalSlot);
      if (mon) {
        uids.push(mon.uid);
        html.push(boxCard(mon, prev, false));
      } else {
        html.push(emptyBoxSlotCard(bNum, i + 1, globalSlot));
      }
    }
    renderedBoxUids = uids;
    $('pBox').innerHTML = html.join('');
    return;
  }

  if (!box.length) {
    renderedBoxUids = [];
    $('pBox').innerHTML = '<p class="hint">Hộp trống.</p>';
    return;
  }
  let filtered = box.filter((m) => {
    if (boxFilter === 'shiny' && !m.isShiny) return false;
    if (boxFilter === 'reborn' && !m.stars) return false;
    if (boxType !== 'all' && !(m.types || []).includes(boxType)) return false;
    if (q && !normSearch(m.name).includes(q) && !String(m.dexId || '').includes(q)) return false;
    return true;
  });
  if (boxSort === 'level') {
    filtered = filtered.slice().sort((a, b) => n0(b.level) - n0(a.level) || statTotal(b) - statTotal(a));
  } else if (boxSort === 'stats') {
    filtered = filtered.slice().sort((a, b) => statTotal(b) - statTotal(a) || n0(b.level) - n0(a.level));
  } else if (boxSort === 'name') {
    filtered = filtered.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'vi'));
  }
  renderedBoxUids = filtered.map((m) => m.uid);
  $('pBox').innerHTML = filtered.length
    ? filtered.map((m) => boxCard(m, prev, true)).join('')
    : '<div class="empty-filter">Không có Pokémon nào khớp bộ lọc hiện tại.</div>';
}

function renderBikipList(bikips) {
  const showTools = bikips.length >= 4;
  if ($('bkTools')) $('bkTools').hidden = !showTools;
  const hasLegend = bikips.some((x) => BIKIP[x.move]?.l);
  const legBtn = document.querySelector('[data-bk-filter="legend"]');
  if (legBtn) legBtn.hidden = !hasLegend;
  if (!hasLegend && bkFilter === 'legend') bkFilter = 'all';

  if (!bikips.length) {
    $('pBikip').innerHTML = '<p class="muted">Chưa có bí kíp hay mảnh bí kíp nào</p>';
    return;
  }
  const filtered = bikips.filter((x) => {
    if (bkFilter === 'open') return x.unlocked;
    if (bkFilter === 'locked') return !x.unlocked;
    if (bkFilter === 'legend') return Boolean(BIKIP[x.move]?.l);
    return true;
  });
  $('pBikip').innerHTML = filtered.length ? filtered.map((x) => {
    const c = BIKIP[x.move];
    const meta = [c?.t ? typeIcon(c.t) : '', c?.p ? `${c.p}` : ''].filter(Boolean).join('');
    return `
    <button type="button" class="bk${x.unlocked ? ' open' : ''}" data-bk="${esc(x.move)}" title="${esc(x.name)}">
      ${c?.l ? '<span class="bk-legend-tag">HT</span>' : ''}
      <img src="${bikipIcon(x.move)}" alt="" loading="lazy">
      <div class="bk-name">${esc(c?.n || x.name)}</div>
      ${meta ? `<div class="bk-meta">${meta}</div>` : ''}
      <div class="bk-sub">${x.unlocked ? 'Đã mở' : `${x.shards}/${x.required} mảnh`}</div>
      ${x.unlocked ? '' : `<div class="sbar"><i style="width:${Math.round((x.shards / Math.max(1, x.required)) * 100)}%"></i></div>`}
    </button>`;
  }).join('') : '<div class="empty-filter">Không có bí kíp nào trong mục này.</div>';
}

function renderRankHistory(d) {
  const weeks = (d.rankWeeks || []).slice().reverse();
  if (!weeks.length) {
    $('pRank').innerHTML = '<p class="muted">Chưa có lịch sử đấu PvP theo tuần.</p>';
    return;
  }
  const rowsHtml = weeks.map((w) => {
    const t = tierOf(w.points);
    const total = n0(w.wins) + n0(w.draws) + n0(w.losses);
    const wr = total > 0 ? Math.round((n0(w.wins) / total) * 100) : 0;
    return `<tr>
      <td>${esc(fmtWeek(w.week))}</td>
      <td class="tier-cell">${RANK ? RANK.medalSvg(t.id, 'mini-medal') : ''}<span style="color:${t.c2}">${esc(t.name)}</span></td>
      <td class="num"><b>${n0(w.points)}</b></td>
      <td class="num">${n0(w.wins)} / ${n0(w.draws)} / ${n0(w.losses)}</td>
      <td class="num"><span class="wr-inline"><span>${total ? `${wr}%` : '—'}</span><span class="wr-mini"><i style="width:${wr}%"></i></span></span></td>
    </tr>`;
  }).join('');

  const tableHtml = `
    <div class="table-card">
      <table class="rank">
        <thead><tr><th>Tuần</th><th>Bậc</th><th class="num">Điểm</th><th class="num">T / H / B</th><th class="num">Tỉ lệ</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;

  // Biểu đồ tiến trình (gồm các tuần trước + tuần hiện tại nếu đã có điểm)
  const chrono = (d.rankWeeks || []).map((w) => ({
    label: fmtWeek(w.week).slice(0, 5),
    points: n0(w.points),
    wins: n0(w.wins),
    draws: n0(w.draws),
    losses: n0(w.losses),
  }));
  const cur = currentRank(d);
  if (cur.points > 0 || cur.wins + cur.draws + cur.losses > 0) {
    chrono.push({ label: 'Tuần này', points: n0(cur.points), wins: n0(cur.wins), draws: n0(cur.draws), losses: n0(cur.losses) });
  }
  const peakPts = Math.max(...chrono.map((x) => x.points), 0);
  const peakTier = tierOf(peakPts);
  const sumW = chrono.reduce((s, x) => s + x.wins, 0);
  const sumM = chrono.reduce((s, x) => s + x.wins + x.draws + x.losses, 0);
  const sumWr = sumM > 0 ? Math.round((sumW / sumM) * 100) : 0;

  let sparkHtml = '';
  if (chrono.length >= 2) {
    const W = 280; const H = 88; const padX = 12; const padY = 14;
    const maxP = Math.max(peakPts, 10);
    const pts = chrono.map((item, i) => {
      const x = padX + (i / (chrono.length - 1)) * (W - padX * 2);
      const y = H - padY - (item.points / maxP) * (H - padY * 2);
      return { ...item, x, y, tier: tierOf(item.points) };
    });
    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${H - 4} L${pts[0].x.toFixed(1)},${H - 4} Z`;
    const dots = pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${p.tier.c2}" stroke="#13161e" stroke-width="2"><title>${esc(p.label)}: ${p.points} điểm (${esc(p.tier.name)})</title></circle>`).join('');
    sparkHtml = `
      <div class="spark-wrap">
        <svg class="spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Biểu đồ điểm rank theo tuần">
          <defs>
            <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#eab64d" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#eab64d" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <line x1="0" y1="${H - 4}" x2="${W}" y2="${H - 4}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
          <path d="${areaD}" fill="url(#sparkFill)"/>
          <path d="${lineD}" fill="none" stroke="#eab64d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          ${dots}
        </svg>
        <div class="spark-labels">
          <span>${esc(chrono[0].label)}</span>
          <span>${esc(chrono[chrono.length - 1].label)}</span>
        </div>
      </div>`;
  }

  const insightsHtml = `
    <div class="rank-insights">
      <div class="ri-head">
        <span class="ri-title">Tổng quan PvP</span>
        <span style="font-size:12px;font-weight:600;color:${peakTier.c2}">${esc(peakTier.name)}</span>
      </div>
      <div class="ri-stats">
        <div class="ri-box"><small>Đỉnh cao</small><b>${fmtNum(peakPts)} đ</b></div>
        <div class="ri-box"><small>Tổng trận</small><b>${fmtNum(sumM)}</b></div>
        <div class="ri-box"><small>Tỉ lệ thắng</small><b>${sumM ? `${sumWr}%` : '—'}</b></div>
      </div>
      ${sparkHtml}
    </div>`;

  $('pRank').innerHTML = `<div class="rank-grid">${tableHtml}${insightsHtml}</div>`;
}

function renderProfile(tiktokId, row) {
  lastProfileId = tiktokId;
  lastProfileStamp = row?.updated_at || '';
  const d = row?.data || null;
  $('pName').textContent = row?.display_name || tiktokId;
  $('pHandle').textContent = '@' + tiktokId;
  renderRankHead(row, d);
  $('pUpdated').textContent = row?.updated_at
    ? new Date(row.updated_at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    : 'chưa có dữ liệu';
  $('emptyMsg').hidden = Boolean(d);
  $('viewProfile').classList.toggle('no-data', !d);
  if (!d) {
    for (const id of ['pKpis', 'pBalls', 'pBikip', 'bikipCount', 'teamCount', 'teamSummary', 'boxCount', 'boxSummary', 'pRank', 'pTeam', 'pBox', 'pRankNow', 'boxTabs', 'meBadgeTeam', 'meBadgeBox', 'meBadgeBikip', 'meBadgeRank']) {
      if ($(id)) $(id).innerHTML = '';
    }
    if ($('boxTabs')) $('boxTabs').hidden = true;
    if ($('btnSwapMode')) $('btnSwapMode').hidden = true;
    if ($('swapBar')) $('swapBar').hidden = true;
    if ($('boxTools')) $('boxTools').hidden = true;
    if ($('bkTools')) $('bkTools').hidden = true;
    return;
  }
  if ($('btnSwapMode')) $('btnSwapMode').hidden = false;

  const team = d.team || [];
  const box = d.box || [];
  const allMons = [...team, ...box];
  const bikips = bikipItems(d.bikip);
  const unlockedCount = bikips.filter((x) => x.unlocked).length;

  // Kho bóng ngay trong phần định danh Hero
  const ballsHtml = [['premier', 'Premier'], ['ultra', 'Ultra'], ['master', 'Master']]
    .filter(([k]) => n0(d.balls?.[k]) > 0)
    .map(([k, label]) => `<span class="ball-chip ball-${k}"><b>${fmtNum(d.balls[k])}</b> ${label}</span>`)
    .join('');
  if ($('pBalls')) $('pBalls').innerHTML = ballsHtml;

  // Khối 4 chỉ số KPI tổng quan
  const wins = n0(d.wins);
  const losses = n0(d.losses);
  const battles = wins + losses;
  const wrPct = battles > 0 ? ((wins / battles) * 100) : 0;
  const shinyTotal = allMons.filter((m) => m.isShiny).length;
  const avgLv = team.length ? (team.reduce((s, m) => s + n0(m.level), 0) / team.length) : 0;
  const bkPct = bikips.length ? Math.round((unlockedCount / bikips.length) * 100) : 0;

  $('pKpis').innerHTML = `
    <div class="kpi-tile">
      <span class="kpi-label">Tỉ lệ thắng</span>
      <div class="kpi-val">${battles ? `${wrPct.toFixed(1)}%` : '—'}<small>${fmtNum(wins)}T · ${fmtNum(losses)}B</small></div>
      <div class="kpi-bar is-ok"><i style="width:${wrPct.toFixed(1)}%"></i></div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Đã thu phục</span>
      <div class="kpi-val">${fmtNum(d.captures)}<small>lượt</small></div>
      <div class="kpi-sub">${fmtNum(allMons.length)} đang giữ${shinyTotal ? ` · ${shinyTotal} Shiny` : ''}</div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Đội hình</span>
      <div class="kpi-val">${team.length}<small>/ 6 ô</small></div>
      <div class="kpi-sub">${team.length ? `Cấp TB Lv.${avgLv.toFixed(1)}` : 'Chưa có đội hình'}</div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Bí kíp</span>
      <div class="kpi-val">${unlockedCount}<small>/ ${bikips.length}</small></div>
      <div class="kpi-bar"><i style="width:${bkPct}%"></i></div>
    </div>`;

  // Bí kíp
  $('bikipCount').textContent = bikips.length ? `${unlockedCount}/${bikips.length} đã mở` : '';
  renderBikipList(bikips);

  // Lịch sử rank
  renderRankHistory(d);

  // Badges trên thanh sub-tab Hồ sơ
  if ($('meBadgeTeam')) $('meBadgeTeam').textContent = `${team.length}/6`;
  if ($('meBadgeBox')) $('meBadgeBox').textContent = `${box.length}`;
  if ($('meBadgeBikip')) $('meBadgeBikip').textContent = bikips.length ? `${unlockedCount}/${bikips.length}` : '';
  if ($('meBadgeRank')) $('meBadgeRank').textContent = (d.rankWeeks || []).length ? String(d.rankWeeks.length) : '';

  // Đội hình & Hộp chứa
  const prev = new Map();
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) prev.set(m.uid, JSON.stringify(m));

  $('teamCount').textContent = team.length ? `${team.length}/6` : '';
  if ($('teamSummary')) {
    const teamBst = team.reduce((s, m) => s + statTotal(m), 0);
    $('teamSummary').textContent = team.length && teamBst ? `Tổng chỉ số đội ${fmtNum(teamBst)}` : '';
  }
  $('pTeam').innerHTML = team.length
    ? team.map((m, idx) => squadCard(m, idx, m.slot - 1 === d.activeSlot, prev)).join('')
    : '<p class="hint">Chưa có Pokémon trong đội hình.</p>';

  $('boxCount').textContent = box.length ? `${box.length}/${BOX_COUNT * BOX_SIZE}` : `0/${BOX_COUNT * BOX_SIZE}`;
  if ($('boxSummary')) {
    const bShiny = box.filter((m) => m.isShiny).length;
    const bReborn = box.filter((m) => m.stars > 0).length;
    const parts = ['6 Box × 16 ô · Box 1 hiện trên Live'];
    if (bShiny) parts.push(`${bShiny} Shiny`);
    if (bReborn) parts.push(`${bReborn} Trùng sinh`);
    $('boxSummary').textContent = parts.join(' · ');
  }
  syncBoxTypeOptions(box);
  renderBoxList(box, prev);

  lastProfile = d;
  if (openUid) renderDetail();
  if ($('tabCodex') && !$('tabCodex').hidden) renderCodex();
}

// Bộ lọc hộp chứa, chuyển tab Box & bí kíp
$('boxTabs')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-box-tab]');
  if (!btn) return;
  const raw = btn.dataset.boxTab;
  activeBoxTab = raw === 'all' ? 'all' : (Number(raw) || 1);
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
$('boxSearch')?.addEventListener('input', (e) => {
  boxQuery = e.target.value || '';
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
$('boxType')?.addEventListener('change', (e) => {
  boxType = e.target.value || 'all';
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
$('boxSort')?.addEventListener('change', (e) => {
  boxSort = e.target.value || 'default';
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
document.querySelectorAll('[data-box-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    boxFilter = btn.dataset.boxFilter;
    document.querySelectorAll('[data-box-filter]').forEach((b) => b.classList.toggle('on', b === btn));
    if (lastProfile) renderBoxList(lastProfile.box || []);
  });
});
document.querySelectorAll('[data-bk-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    bkFilter = btn.dataset.bkFilter;
    document.querySelectorAll('[data-bk-filter]').forEach((b) => b.classList.toggle('on', b === btn));
    if (lastProfile) renderBikipList(bikipItems(lastProfile.bikip));
  });
});

// ---- Rank: khung avatar theo bậc + khối rank tuần
const TIER_FALLBACK = { id: 'novice', name: 'Tập Sự', minPoints: 0, c2: '#f59e0b', c3: '#fed7aa' };
const tierOf = (points) => (RANK ? RANK.getTier(points) : TIER_FALLBACK);
const fmtWeek = (w) => { const [y, m, d] = String(w).split('-'); return d ? `${d}/${m}/${y}` : String(w); };
function fmtLeft(ms) {
  const h = Math.max(0, Math.floor(ms / 3600000)); const d = Math.floor(h / 24);
  return d > 0 ? `${d} ngày ${h % 24} giờ` : `${h} giờ ${Math.max(0, Math.floor(ms / 60000) % 60)} phút`;
}
function currentRank(d) {
  const r = d?.rank;
  if (!r || (r.resetAt && Date.now() >= r.resetAt)) return { points: 0, wins: 0, draws: 0, losses: 0, place: 0, resetAt: 0 };
  return r;
}
function hexTint(hex, alpha = 0.085) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return `rgba(234, 182, 77, ${alpha})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
function renderRankHead(row, d) {
  const r = currentRank(d);
  const name = row?.display_name || myId || '';
  const t = tierOf(r.points);
  $('profileHero')?.style.setProperty('--hero-tint', hexTint(t.c2, d ? 0.1 : 0.05));
  $('pFrame').innerHTML = RANK
    ? RANK.avatarFrameHtml({ points: r.points }, { variant: 'portal', name, avatarUrl: row?.avatar_url || '' })
    : '';
  if (!d) { $('pRankNow').innerHTML = ''; return; }
  const next = RANK ? RANK.TIERS[RANK.TIERS.indexOf(t) + 1] : null;
  const pct = next ? Math.max(3, Math.min(100, ((r.points - t.minPoints) / (next.minPoints - t.minPoints)) * 100)) : 100;
  const left = r.resetAt ? fmtLeft(r.resetAt - Date.now()) : '';
  const tot = n0(r.wins) + n0(r.draws) + n0(r.losses);
  const wp = tot ? (n0(r.wins) / tot) * 100 : 0;
  const dp = tot ? (n0(r.draws) / tot) * 100 : 0;
  const lp = tot ? (n0(r.losses) / tot) * 100 : 0;
  const wr = tot ? `${Math.round(wp)}% thắng` : '';

  $('pRankNow').innerHTML = `
    <div class="rn-top" style="--rk-c2:${t.c2};--rk-c3:${t.c3}">
      <div class="rn-medal-box">${RANK ? RANK.medalSvg(t.id, 'rn-medal') : ''}</div>
      <div class="rn-head-meta">
        <div class="rn-tier-row">
          <span class="rn-tier">${esc(t.name)}</span>
          ${r.place ? `<span class="rn-place">#${r.place}</span>` : ''}
        </div>
        <div class="rn-pts"><b>${fmtNum(r.points)}</b> điểm tuần</div>
      </div>
    </div>
    <div class="rn-wld-row">
      <span><span class="w-ok">${r.wins} thắng</span> · ${r.draws} hoà · <span class="w-bad">${r.losses} thua</span></span>
      ${wr ? `<span class="rn-wr">${wr}</span>` : ''}
    </div>
    ${tot ? `<div class="wld-bar"><span class="seg-w" style="width:${wp.toFixed(1)}%"></span><span class="seg-d" style="width:${dp.toFixed(1)}%"></span><span class="seg-l" style="width:${lp.toFixed(1)}%"></span></div>` : ''}
    <div class="sbar"><i style="width:${pct.toFixed(1)}%;background:${t.c2}"></i></div>
    <div class="rn-next">${next ? `Còn ${next.minPoints - r.points} điểm lên ${esc(next.name)}` : 'Bậc cao nhất'}${left ? ` · reset sau ${left}` : ''}</div>`;
}

function bikipItems(bk) {
  if (Array.isArray(bk?.items)) return bk.items;
  const unlocked = bk?.unlocked || []; const shards = bk?.shards || {};
  return [...new Set([...unlocked, ...Object.keys(shards)])].map((move) => ({
    move, name: titleMove(move), required: 10, unlocked: unlocked.includes(move), shards: unlocked.includes(move) ? 10 : Math.min(10, shards[move] || 0),
  }));
}

function squadCard(m, idx, active, prev) {
  const changed = prev.size && prev.get(m.uid) !== JSON.stringify(m);
  const typesHtml = (m.types || []).length
    ? `<span class="mon-types">${m.types.map((t) => typeIcon(t)).join('')}</span>`
    : '';
  const xpPct = Math.max(0, Math.min(100, (n0(m.xp) / Math.max(1, n0(m.xpNeeded))) * 100));
  const bst = statTotal(m);
  const reward = m.reward || (m.rewardMove ? { id: m.rewardMove, name: BIKIP[m.rewardMove]?.n || titleMove(m.rewardMove) } : null);
  const ab = resolveMonAbility(m.dexId, m.formKey, m.ability);
  const rawSlot = Number(m.slot) || idx + 1;
  const slotNum = String(rawSlot).padStart(2, '0');
  return `
  <button type="button" class="squad-card${active ? ' active' : ''}${changed ? ' flash' : ''}" data-uid="${esc(m.uid)}" data-group="team">
    <div class="sq-head">
      ${active ? '<span class="sq-active-badge">★ Ra sân</span>' : `<span class="sq-slot">#${slotNum}</span>`}
      <span class="sq-badges">
        ${m.isShiny ? '<span class="shiny-tag" title="Shiny">✦<span class="tag-txt"> Shiny</span></span>' : ''}
        ${m.stars ? `<span class="star-tag" title="Trùng sinh ${m.stars} lần">★${m.stars}</span>` : ''}
      </span>
    </div>
    <div class="sq-body">
      <div class="sq-stage"><img class="sq-img" loading="lazy" alt="" ${monArt(m)}></div>
      <div class="sq-info">
        <div class="sq-name">${esc(m.name)}</div>
        <div class="sq-meta"><span class="sq-lv">Lv.${m.level}</span>${typesHtml}</div>
        <div class="sq-xp"><div class="sbar"><i style="width:${xpPct.toFixed(1)}%"></i></div></div>
        ${ab ? `<div class="sq-ab" title="${esc(ab.nameVi)}: ${esc(ab.desc)}">${esc(ab.icon)} ${esc(ab.nameVi)}</div>` : ''}
      </div>
    </div>
    <div class="sq-foot">
      <span class="sq-stat-sum">${bst ? `Chỉ số <b>${fmtNum(bst)}</b>` : `#${m.dexId}`}</span>
      ${reward ? `<span class="sq-ult" title="Bí kíp đang gắn: ${esc(reward.name)}">★ ${esc(reward.name)}</span>` : '<span>4 chiêu</span>'}
    </div>
  </button>`;
}

function boxCard(m, prev, showBoxPrefix = false) {
  const changed = prev.size && prev.get(m.uid) !== JSON.stringify(m);
  const typesHtml = (m.types || []).length
    ? `<span class="mon-types">${m.types.map((t) => typeIcon(t)).join('')}</span>`
    : '';
  const bst = statTotal(m);
  const globalSlot = Number(m.slot) || 0;
  const idx = globalSlot - BOX_START;
  const bNum = idx >= 0 ? Math.floor(idx / BOX_SIZE) + 1 : 1;
  const localNum = idx >= 0 ? (idx % BOX_SIZE) + 1 : globalSlot;
  const slotBadge = showBoxPrefix ? `B${bNum}·${localNum}` : `#${localNum}`;
  const isSrc = swapMode && swapSource?.slot === globalSlot;
  return `
  <button type="button" class="mon${changed ? ' flash' : ''}${isSrc ? ' is-swap-src' : ''}" data-uid="${esc(m.uid)}" data-slot="${globalSlot}" data-name="${esc(m.name)}" data-group="box">
    <span class="mon-slot-badge" title="${esc(slotPlaceLabel(globalSlot))} (ô tổng #${globalSlot})">${slotBadge}</span>
    ${m.isShiny ? '<span class="shiny-tag" title="Shiny">✦<span class="tag-txt"> Shiny</span></span>' : ''}${m.stars ? `<span class="star-tag" title="Trùng sinh ${m.stars} lần">★${m.stars}</span>` : ''}
    <div class="mon-stage"><img class="mon-img" loading="lazy" alt="" ${monArt(m)}></div>
    <span class="mon-name">${esc(m.name)}</span>
    <span class="mon-meta"><span class="mon-sub">Lv.${m.level}</span>${typesHtml}</span>
    ${bst ? `<span class="mon-bst">Tổng ${fmtNum(bst)}</span>` : ''}
  </button>`;
}

function emptyBoxSlotCard(boxNum, localIdx, globalSlot) {
  const isSrc = swapMode && swapSource?.slot === globalSlot;
  return `
  <button type="button" class="mon is-empty-slot${isSrc ? ' is-swap-src' : ''}" data-slot="${globalSlot}" data-empty="1" data-group="box" title="Box ${boxNum} · ô ${localIdx} (trống)">
    <span class="mon-slot-badge">#${localIdx}</span>
    <div class="mon-stage"><span class="empty-slot-dot"></span></div>
    <span class="mon-name muted">Trống</span>
  </button>`;
}

function findMon(uid) {
  return [...(lastProfile?.team || []), ...(lastProfile?.box || [])].find((m) => m.uid === uid) || null;
}

let openUid = null;
let openGroup = 'team';
let openMove = null;
let openMegaPreviewKey = null;
let detailMoveInfoMap = new Map();

function currentGroupUids() {
  if (openGroup === 'team') return (lastProfile?.team || []).map((m) => m.uid);
  return renderedBoxUids.length ? renderedBoxUids : (lastProfile?.box || []).map((m) => m.uid);
}

function stepMon(delta) {
  const list = currentGroupUids();
  const idx = list.indexOf(openUid);
  if (idx < 0 || list.length <= 1) return;
  const nextIdx = (idx + delta + list.length) % list.length;
  openMove = null;
  openMegaPreviewKey = null;
  openUid = list[nextIdx];
  renderDetail();
}

function renderDetail() {
  const m = openUid && findMon(openUid);
  if (!m) { closeDetail(); return; }
  detailMoveInfoMap = new Map();
  const active = (lastProfile.team || []).includes(m) && m.slot - 1 === lastProfile.activeSlot;
  const megaForms = Array.isArray(m.megaForms) ? m.megaForms : [];
  const previewForm = openMegaPreviewKey
    ? megaForms.find((f) => String(f.formKey || '').toLowerCase() === openMegaPreviewKey) || null
    : null;
  if (openMegaPreviewKey && !previewForm) openMegaPreviewKey = null;
  const previewCat = previewForm ? MEGA_FORMS[openMegaPreviewKey] || null : null;
  const isPreview = Boolean(previewForm);
  const previewDex = previewForm ? (Number(String(previewForm.formKey || '').split(':')[0]) || m.dexId) : m.dexId;

  const baseTypes = (m.types || []).map((t) => String(t).toLowerCase());
  const dispTypes = isPreview && previewCat?.t?.length ? previewCat.t : baseTypes;
  const typeChanged = isPreview && JSON.stringify(dispTypes) !== JSON.stringify(baseTypes);
  const types = dispTypes.map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')
    + (typeChanged ? '<span class="change-pill">Đổi hệ</span>' : '');

  const baseAb = resolveMonAbility(m.dexId, m.formKey, m.ability);
  const ab = isPreview
    ? resolveMonAbility(previewDex, previewForm.formKey, previewForm.ability || baseAb)
    : baseAb;
  const abChanged = Boolean(isPreview && ab && baseAb && ab.id !== baseAb.id);
  const abHtml = ab ? `
    <div class="ability-card">
      <div class="ab-head">
        <span class="ab-ico" aria-hidden="true">${esc(ab.icon)}</span>
        <div class="ab-names">
          <b>${esc(ab.nameVi)}</b>
          <small>${esc(ab.nameEn)}</small>
        </div>
        ${abChanged ? '<span class="change-pill">Đổi đặc tính</span>' : ''}
        <span class="ab-cat">${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</span>
      </div>
      <p class="ab-desc">${esc(ab.desc)}</p>
    </div>` : '';

  const xpPct = Math.max(0, Math.min(100, (n0(m.xp) / Math.max(1, n0(m.xpNeeded))) * 100));
  const st = m.stats;
  let statHeading = 'Chỉ số';
  let statMeta = '';
  let stats = '';
  if (isPreview && previewCat) {
    const canScaleOwn = Boolean(!m.megaViaEvo && st && Array.isArray(previewCat.mul));
    const vals = STAT_ROWS.map(([k], i) => {
      if (canScaleOwn) {
        const baseV = n0(st[k]);
        const newV = Math.round(baseV * (Number(previewCat.mul[i]) || 1));
        return { k, label: STAT_ROWS[i][1], baseV, newV, delta: newV - baseV };
      }
      const baseV = n0(previewCat.s50b?.[i]);
      const newV = n0(previewCat.s50m?.[i]);
      return { k, label: STAT_ROWS[i][1], baseV, newV, delta: newV - baseV };
    });
    statHeading = canScaleOwn ? 'Chỉ số sau tiến hóa' : 'Chỉ số Lv.50 sau tiến hóa';
    const baseSum = vals.reduce((s, x) => s + x.baseV, 0);
    const newSum = vals.reduce((s, x) => s + x.newV, 0);
    const sumDelta = newSum - baseSum;
    statMeta = `Tổng ${fmtNum(newSum)}${sumDelta ? ` (${sumDelta > 0 ? '+' : ''}${fmtNum(sumDelta)})` : ''}`;
    const scaled = vals.map((x) => (x.k === 'hp' ? x.newV / 4 : x.newV));
    const maxStat = Math.max(...scaled, 1);
    stats = vals.map((x, i) => {
      const w = Math.min(100, (scaled[i] / maxStat) * 100);
      const isTop = scaled[i] >= maxStat * 0.999;
      const dTag = x.delta !== 0
        ? `<span class="stat-delta ${x.delta > 0 ? 'is-up' : 'is-dn'}">${x.delta > 0 ? '+' : ''}${x.delta}</span>`
        : '';
      return `<div class="srow${isTop ? ' is-top' : ''}" title="${esc(x.label)}: ${x.baseV} → ${x.newV}"><div class="srow-top"><span>${STAT_SHORT[x.k] || x.label}</span><span class="srow-vals">${dTag}<b>${x.newV}</b></span></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
    }).join('');
  } else if (st) {
    const scaled = STAT_ROWS.map(([k]) => (k === 'hp' ? n0(st[k]) / 4 : n0(st[k])));
    const maxStat = Math.max(...scaled, 1);
    const statSum = statTotal(m);
    statMeta = statSum ? `Tổng ${fmtNum(statSum)}` : '';
    stats = STAT_ROWS.map(([k, label], i) => {
      const val = scaled[i];
      const w = Math.min(100, (val / maxStat) * 100);
      const isTop = val >= maxStat * 0.999;
      return `<div class="srow${isTop ? ' is-top' : ''}" title="${esc(label)}: ${n0(st[k])}"><div class="srow-top"><span>${STAT_SHORT[k] || label}</span><b>${n0(st[k])}</b></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
    }).join('');
  }

  const moveLi = (mv, extra = '', suffix = '', opts = {}) => {
    const info = resolveMoveInfo(mv, opts);
    const key = (opts.isReward ? 'rw:' : opts.isTactical ? 'tc:' : 'mv:') + (info.id || info.name);
    detailMoveInfoMap.set(key, info);
    const dot = info.type ? typeIcon(info.type) : '';
    const rightBadge = info.power > 0
      ? `<em>${info.power}</em>`
      : (info.cd > 0 ? `<em>${info.cd}s</em>` : '');
    const inner = `${extra}${dot}<span>${esc(info.name)}${suffix}</span>${rightBadge}`;
    return `<li><button type="button" class="mv" data-mv="${esc(key)}" aria-expanded="false">${inner}</button></li>`;
  };
  const moves = Array.isArray(m.moves)
    ? m.moves.map((mv) => moveLi(mv))
    : (m.levelMoves || []).map((mv) => moveLi({ id: mv, name: titleMove(mv) }));
  const reward = m.reward || (m.rewardMove ? { id: m.rewardMove, name: BIKIP[m.rewardMove]?.n || titleMove(m.rewardMove), type: BIKIP[m.rewardMove]?.t, power: BIKIP[m.rewardMove]?.p } : null);
  for (const mv of (m.tactical || []).slice(0, 1)) moves.push(moveLi({ ...mv, type: '', power: 0 }, '', '', { isTactical: true }));
  const fifth = reward
    ? `<div class="d-moves-sec is-fifth"><h3>Chiêu thứ 5 · Bí kíp</h3><ul class="mlist">${moveLi(reward, '★ ', ' <small class="muted">· Nộ</small>', { isReward: true }).replace('<li>', '<li class="reward">')}</ul><div class="mdesc" hidden></div></div>`
    : '';

  const list = currentGroupUids();
  const pos = list.indexOf(m.uid);
  const navHtml = list.length > 1 && pos >= 0
    ? `<div class="d-nav">
        <button type="button" class="d-nav-btn" data-step="-1" aria-label="Pokémon trước">‹</button>
        <span class="d-nav-pos">${pos + 1} / ${list.length}</span>
        <button type="button" class="d-nav-btn" data-step="1" aria-label="Pokémon tiếp theo">›</button>
      </div>`
    : '<span></span>';

  const prefKey = String(m.preferredMegaKey || '').toLowerCase();
  const megaArtAttr = (f) => megaFormArtAttr(m.dexId, f.formKey, m.isShiny);
  const secTitle = megaSectionLabel(megaForms);
  let megaHtml = '';
  if (!megaForms.length) {
    megaHtml = `<div class="mega-sec is-none"><h3>Tiến hóa Mega</h3><span class="mega-none">Không có</span></div>`;
  } else if (megaForms.length === 1) {
    const f = megaForms[0];
    const key = String(f.formKey || '').toLowerCase();
    const isViewing = openMegaPreviewKey === key;
    const fDex = Number(key.split(':')[0]) || m.dexId;
    const mAb = resolveMonAbility(fDex, f.formKey, f.ability);
    const isPrimal = key.endsWith(':primal');
    const hint = m.megaViaEvo
      ? `Tiến hóa lên ${m.megaViaEvo}, tặng quà live để kích hoạt.`
      : (isPrimal ? 'Tặng quà trên live để Hồi quy Nguyên Thủy.' : 'Tặng quà trên live để kích hoạt.');
    megaHtml = `<div class="mega-sec">
      <h3>${esc(secTitle)}</h3>
      <div class="mega-single${isViewing ? ' is-viewing' : ''}">
        <img class="mega-opt-img" alt="" ${megaArtAttr(f)}>
        <div class="mega-single-info">
          <div class="mega-single-top">
            <b>${esc(f.name)}</b>
            ${mAb ? `<span class="mega-opt-ab" title="${esc(mAb.nameVi)}: ${esc(mAb.desc)}">${esc(mAb.icon)} ${esc(mAb.nameVi)}</span>` : ''}
          </div>
          <small>${esc(hint)}</small>
        </div>
        <button type="button" class="mega-preview-btn${isViewing ? ' on' : ''}" data-mega-preview="${isViewing ? '' : esc(key)}">${isViewing ? '← Dạng gốc' : 'Xem chỉ số ›'}</button>
      </div>
    </div>`;
  } else {
    const isRandomSel = !prefKey || prefKey === 'random' || prefKey.endsWith(':random');
    const hint = m.megaViaEvo
      ? `Có ${megaForms.length} dạng (khi tiến hóa lên ${m.megaViaEvo}) · chọn 1 dạng hoặc để Ngẫu nhiên:`
      : `Có ${megaForms.length} dạng · chọn 1 dạng cố định hoặc để Ngẫu nhiên khi tặng quà:`;
    megaHtml = `<div class="mega-sec">
      <h3>${esc(secTitle)} <span class="mega-badge-multi">${megaForms.length} dạng</span></h3>
      <p class="mega-hint">${esc(hint)}</p>
      <div class="mega-grid">${megaForms.map((f) => {
        const key = String(f.formKey || '').toLowerCase();
        const isSel = !isRandomSel && prefKey === key;
        const isViewing = openMegaPreviewKey === key;
        const fDex = Number(key.split(':')[0]) || m.dexId;
        const mAb = resolveMonAbility(fDex, f.formKey, f.ability);
        return `<div class="mega-opt${isSel ? ' on' : ''}${isViewing ? ' is-viewing' : ''}" title="${mAb ? esc(`${mAb.nameVi}: ${mAb.desc}`) : ''}">
          <img class="mega-opt-img" alt="" ${megaArtAttr(f)}>
          <span class="mega-opt-name">${esc(f.name)}</span>
          ${mAb ? `<span class="mega-opt-ab">${esc(mAb.icon)} ${esc(mAb.nameVi)}</span>` : ''}
          <div class="mega-opt-actions">
            <button type="button" class="mega-act-btn${isViewing ? ' on' : ''}" data-mega-preview="${isViewing ? '' : esc(key)}">${isViewing ? '← Gốc' : 'Xem'}</button>
            <button type="button" class="mega-act-btn is-pick${isSel ? ' on' : ''}" data-mega-key="${esc(key)}"${megaBusy ? ' disabled' : ''}>${isSel ? '✓ Đã chọn' : 'Chọn live'}</button>
          </div>
        </div>`;
      }).join('')}</div>
      <button type="button" class="mega-random-opt${isRandomSel ? ' on' : ''}" data-mega-key="0:random"${megaBusy ? ' disabled' : ''}>
        <span class="mega-rand-ico" aria-hidden="true">🎲</span>
        <span class="mega-rand-info">
          <b>Ngẫu nhiên</b>
          <small>Tự chọn 1 trong ${megaForms.length} dạng khi tặng quà live</small>
        </span>
        <span class="mega-rand-state">${isRandomSel ? '✓ Đang chọn' : 'Chọn'}</span>
      </button>
      <div id="megaPrefMsg" class="mega-msg"></div>
    </div>`;
  }

  const headImgAttr = isPreview
    ? megaFormArtAttr(previewDex, previewForm.formKey, m.isShiny)
    : monArt(m);
  const monTint = hexTint(TYPE_COLOR[dispTypes[0]] || '#eab64d', isPreview ? 0.2 : 0.16);
  const rebornPill = m.stars
    ? `<span class="reborn-pill" title="Trùng sinh ${m.stars}/5 · +${m.stars * 5}% toàn bộ chỉ số · EXP ×1.5">★${m.stars} +${m.stars * 5}%</span>`
    : '';
  const groupTag = isPreview
    ? `<span class="mega-preview-tag">${esc(MEGA_GROUP_VI[previewCat?.g || 'mega'])}</span>`
    : '';
  const backBtn = isPreview
    ? `<button type="button" class="mega-back-btn" data-mega-preview="">← Dạng gốc</button>`
    : '';

  $('monDetail').innerHTML = `
    <div class="d-toolbar">
      <div class="d-toolbar-left">${navHtml}${backBtn}</div>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head${isPreview ? ' is-mega-preview' : ''}" style="--mon-tint:${monTint}">
        <div class="d-art-wrap"><img class="d-img" alt="" ${headImgAttr}></div>
        <div class="d-head-main">
          <h2>${esc(isPreview ? previewForm.name : m.name)}${groupTag}${m.isShiny ? '<span class="shiny-tag inline">✦ Shiny</span>' : ''}${rebornPill}</h2>
          <div class="mon-sub">#${m.dexId} · Lv.${m.level}${active ? ' · <span class="stars">Đang ra sân</span>' : ''}${isPreview ? ` · <span class="muted">Từ ${esc(m.name)}</span>` : ''}</div>
          <div class="types">${types}</div>
          <div class="d-xp-inline">
            <div class="d-xp"><span>EXP ${Math.round(xpPct)}%</span><span>${fmtNum(m.xp)} / ${fmtNum(m.xpNeeded)}</span></div>
            <div class="sbar"><i style="width:${xpPct.toFixed(1)}%"></i></div>
          </div>
        </div>
      </div>
      ${abHtml}
      <div class="d-stats-card">
        <div class="detail-sec-head"><h3>${esc(statHeading)}</h3>${statMeta ? `<span class="detail-sec-meta">${esc(statMeta)}</span>` : ''}</div>
        <div class="slist">${stats}</div>
      </div>
      ${megaHtml}
      ${moves.length ? `<div class="d-moves-sec"><h3>4 chiêu <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">· bấm xem hiệu ứng</span></h3><ul class="mlist">${moves.join('')}</ul><div class="mdesc" hidden></div></div>` : ''}${fifth}
    </div>`;
  showMoveDesc(openMove);
}

function renderMoveDescHtml(info) {
  if (!info) return '';
  const tagsHtml = info.tags?.length
    ? `<div class="mtags">${info.tags.map((tg) => {
        const cls = tg.includes('Bí kíp') ? 'mtag is-bk' : (tg.startsWith('Hồi') ? 'mtag is-cd' : 'mtag');
        return `<span class="${cls}">${esc(tg)}</span>`;
      }).join('')}</div>`
    : '';
  return `${tagsHtml}<div class="mdesc-main">${esc(info.mainText)}</div>`
    + (info.altText ? `<div class="mdesc-alt"><b>Khi dùng ở ô Hỗ trợ:</b> ${esc(info.altText)}</div>` : '')
    + (info.flavorText ? `<div class="mdesc-flavor">${esc(info.flavorText)}</div>` : '');
}

function showMoveDesc(key) {
  openMove = null;
  for (const b of $('monDetail').querySelectorAll('.mv')) {
    const on = key != null && b.dataset.mv === key;
    b.classList.toggle('on', on);
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) openMove = key;
  }
  for (const p of $('monDetail').querySelectorAll('.mdesc')) {
    const sel = p.previousElementSibling?.querySelector('.mv.on');
    if (!sel) {
      p.hidden = true;
      p.innerHTML = '';
    } else {
      p.hidden = false;
      p.innerHTML = renderMoveDescHtml(detailMoveInfoMap.get(sel.dataset.mv));
      p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

function openDetail(uid, group = 'team') {
  if (uid !== openUid) { openMove = null; openMegaPreviewKey = null; }
  openUid = uid;
  openGroup = group;
  renderDetail();
  if (!$('monDialog').open) $('monDialog').showModal();
}

function closeDetail() {
  openUid = null;
  openMegaPreviewKey = null;
  if ($('monDialog').open) $('monDialog').close();
}

let megaBusy = false;

async function pollPortalAction(table, actionId, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 650));
    const { data: row, error } = await sb
      .from(table)
      .select('status,message')
      .eq('id', actionId)
      .maybeSingle();
    if (error) break;
    if (row && row.status !== 'pending') return row;
  }
  return null;
}

async function submitMegaPref(monUid, megaKey) {
  if (megaBusy || !monUid || !megaKey) return;
  megaBusy = true;
  const setMegaMsg = (txt, tone = '') => {
    const el = $('megaPrefMsg');
    if (el) {
      el.textContent = txt;
      el.className = 'mega-msg' + (tone ? ` is-${tone}` : '');
    }
  };
  const isRand = megaKey === '0:random' || megaKey === 'random';
  setMegaMsg(isRand ? 'Đang lưu chế độ Ngẫu nhiên lên live…' : 'Đang lưu lựa chọn dạng Mega lên live…', 'wait');
  try {
    const { data: actionId, error } = await sb.rpc('request_mega_pref', { p_mon_uid: monUid, p_mega_key: megaKey });
    if (error) {
      setMegaMsg(errText(error), 'err');
      return;
    }
    const finalRow = await pollPortalAction('player_mega_actions', actionId);
    if (!finalRow) {
      setMegaMsg(isRand ? 'Đã gửi chế độ Ngẫu nhiên! Máy live sẽ lưu trong vài giây.' : 'Đã gửi lựa chọn! Máy live sẽ lưu trong vài giây.', 'ok');
      await loadProfile(myId);
    } else if (finalRow.status === 'done') {
      await loadProfile(myId);
      setMegaMsg(finalRow.message || (isRand ? 'Đã đặt chế độ Ngẫu nhiên!' : 'Đã lưu dạng Tiến hóa Mega!'), 'ok');
    } else {
      setMegaMsg(finalRow.message || 'Không lưu được dạng Mega.', 'err');
    }
  } finally {
    megaBusy = false;
  }
}

async function submitBoxSwap(fromSlot, toSlot) {
  if (swapBusy || !fromSlot || !toSlot || fromSlot === toSlot) return;
  if (fromSlot < BOX_START || toSlot < BOX_START) {
    updateSwapUi(ERR_VI.box_only_swap, 'err');
    return;
  }
  swapBusy = true;
  clearTimeout(swapStatusTimer);
  updateSwapUi('Đang gửi yêu cầu tới live…', 'wait');
  try {
    const { data: actionId, error } = await sb.rpc('request_box_swap', { p_from_slot: fromSlot, p_to_slot: toSlot });
    if (error) {
      updateSwapUi(errText(error), 'err');
      return;
    }
    const finalRow = await pollPortalAction('player_box_actions', actionId);
    swapSource = null;
    if (!finalRow) {
      updateSwapUi('Đã gửi lệnh! Máy live sẽ cập nhật trong vài giây (hãy kiểm tra live đang bật).', 'ok');
      await loadProfile(myId);
    } else if (finalRow.status === 'done') {
      await loadProfile(myId);
      updateSwapUi(finalRow.message || 'Đã đổi vị trí & đồng bộ lên live!', 'ok');
      swapStatusTimer = setTimeout(() => { if (swapMode) updateSwapUi('', ''); }, 4500);
    } else {
      updateSwapUi(finalRow.message || 'Không thể đổi vị trí lúc này.', 'err');
    }
  } finally {
    swapBusy = false;
    updateSwapUi(undefined, undefined);
    if (lastProfile) renderBoxList(lastProfile.box || []);
  }
}

function handleSwapSlotClick(btn) {
  if (swapBusy) return;
  const slot = Number(btn?.dataset?.slot);
  if (!slot || slot < BOX_START) {
    updateSwapUi(ERR_VI.box_only_swap, 'err');
    return;
  }
  const isEmpty = btn.dataset.empty === '1';
  const name = btn.dataset.name || '';
  const place = slotPlaceLabel(slot);
  const label = name ? `${place} (${name})` : `${place} (trống)`;

  if (!swapSource) {
    if (isEmpty) {
      updateSwapUi('Hãy chọn ô có Pokémon làm ô đầu tiên.', 'err');
      return;
    }
    swapSource = { slot, label };
    updateSwapUi('', '');
    if (lastProfile) renderBoxList(lastProfile.box || []);
    return;
  }
  if (swapSource.slot === slot) {
    swapSource = null;
    updateSwapUi('', '');
    if (lastProfile) renderBoxList(lastProfile.box || []);
    return;
  }
  submitBoxSwap(swapSource.slot, slot);
}

$('btnSwapMode')?.addEventListener('click', () => {
  swapMode = !swapMode;
  if (!swapMode) swapSource = null;
  if (swapMode && activeBoxTab === 'all') activeBoxTab = 1;
  updateSwapUi('', '');
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
$('btnSwapClear')?.addEventListener('click', () => {
  if (swapBusy) return;
  swapSource = null;
  updateSwapUi('', '');
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
$('btnSwapDone')?.addEventListener('click', () => {
  if (swapBusy) return;
  swapMode = false;
  swapSource = null;
  updateSwapUi('', '');
  if (lastProfile) renderBoxList(lastProfile.box || []);
});

$('pTeam').addEventListener('click', (e) => {
  const b = e.target.closest('[data-uid]');
  if (b) openDetail(b.dataset.uid, 'team');
});
$('pBox').addEventListener('click', (e) => {
  if (swapMode) {
    const slotBtn = e.target.closest('[data-slot]');
    if (slotBtn) handleSwapSlotClick(slotBtn);
    return;
  }
  const b = e.target.closest('[data-uid]');
  if (b) openDetail(b.dataset.uid, 'box');
});

$('monDialog').addEventListener('click', (e) => {
  if (e.target === $('monDialog') || e.target.closest('[data-close]')) return closeDetail();
  const stBtn = e.target.closest('[data-step]');
  if (stBtn) return stepMon(Number(stBtn.dataset.step));
  const prevBtn = e.target.closest('[data-mega-preview]');
  if (prevBtn) {
    openMegaPreviewKey = prevBtn.dataset.megaPreview ? String(prevBtn.dataset.megaPreview).toLowerCase() : null;
    renderDetail();
    return;
  }
  const megaBtn = e.target.closest('[data-mega-key]');
  if (megaBtn && openUid) return submitMegaPref(openUid, megaBtn.dataset.megaKey);
  const mv = e.target.closest('.mv[data-mv]');
  if (mv) showMoveDesc(mv.dataset.mv === openMove ? null : mv.dataset.mv);
});
$('monDialog').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); stepMon(-1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); stepMon(1); }
});
$('monDialog').addEventListener('close', () => { openUid = null; openMegaPreviewKey = null; });

// ---- Bảng xếp hạng tuần + Tra cứu Đặc tính / Chiêu thức / Bí kíp
let guestReturnView = 'viewAuth';

function switchProfileTab(name) {
  mountCodexPanel(false);
  document.querySelectorAll('.ptab').forEach((x) => {
    const on = x.dataset.ptab === name;
    x.classList.toggle('on', on);
    x.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('tabMe').hidden = name !== 'me';
  $('tabBoard').hidden = name !== 'board';
  if ($('tabCodex')) $('tabCodex').hidden = name !== 'codex';
  if (name === 'board') renderBoard(lastBoard);
  if (name === 'codex') renderCodex();
}

document.querySelectorAll('.ptab').forEach((t) => t.addEventListener('click', () => switchProfileTab(t.dataset.ptab)));
document.querySelectorAll('[data-me-tab]').forEach((t) => t.addEventListener('click', () => switchMeTab(t.dataset.meTab)));
$('btnGoBoard')?.addEventListener('click', () => switchProfileTab('board'));

$('btnTopCodex')?.addEventListener('click', () => {
  if (!$('viewProfile').hidden) {
    switchProfileTab('codex');
    $('tabCodex')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  guestReturnView = !$('viewVerify').hidden ? 'viewVerify' : 'viewAuth';
  mountCodexPanel(true);
  show('viewCodexGuest');
  renderCodex();
});

$('btnCodexBack')?.addEventListener('click', () => {
  mountCodexPanel(false);
  show(guestReturnView || 'viewAuth');
});

async function loadBoard() {
  const { data, error } = await sb.from('portal_board').select('data,updated_at').eq('id', 'rank').maybeSingle();
  if (error) { renderBoard(null); return; }
  renderBoard(data?.data || null);
}
function startBoardWatch() {
  loadBoard();
  boardChannel = sb.channel('board-rank')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'portal_board', filter: 'id=eq.rank' }, (payload) => renderBoard(payload.new?.data || null))
    .subscribe();
  boardTimer = setInterval(loadBoard, 60000);
}

const PRIZE_TIER_VI = { rare: 'Hiếm', medium: 'Vừa', common: 'Thường' };
function avatarHtml(name, url) {
  const ch = esc((Array.from(String(name || '?').trim())[0] || '?').toUpperCase());
  return `<span class="av">${ch}${url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
}
function boardRow(r, me) {
  const t = tierOf(r.points);
  return `<div class="brow${me ? ' me' : ''}${r.place <= 3 ? ` p${r.place}` : ''}">
    <span class="bplace">${r.place || '—'}</span>
    ${avatarHtml(r.name, r.avatar)}
    <span class="bname"><b>${esc(r.name)}${me ? '<small class="you">Bạn</small>' : ''}</b>${r.tiktokId ? `<small>@${esc(r.tiktokId)}</small>` : ''}</span>
    <span class="btier" title="${esc(t.name)}">${RANK ? RANK.medalSvg(t.id, 'mini-medal') : ''}<span class="btier-label" style="color:${t.c2}">${esc(t.name)}</span></span>
    <span class="bpts"><b>${fmtNum(r.points)}</b><small>${n0(r.wins)}T · ${n0(r.draws)}H · ${n0(r.losses)}B</small></span>
  </div>`;
}

function renderBoard(b) {
  b = applyWeeklyRewardOverrides(b, BIKIP);
  lastBoard = b;
  if ($('tabBoard').hidden && b) return;
  const stale = b && b.resetAt && Date.now() >= b.resetAt;
  if (!b) {
    for (const id of ['bPrizes', 'bLast', 'bWeek', 'bCount']) $(id).innerHTML = '';
    $('bReset').hidden = true;
    $('bTop').innerHTML = '<p class="board-empty">Bảng xếp hạng chưa có dữ liệu — sẽ hiện khi game cập nhật.</p>';
    return;
  }
  $('bWeek').textContent = `· tuần ${fmtWeek(b.week)}`;
  const top = stale ? [] : (b.top || []);
  $('bPrizes').innerHTML = (b.prizes || []).map((p) => {
    const lead = top[p.place - 1];
    const cat = BIKIP[p.move];
    const name = cat?.n || p.name || p.move;
    const pwr = cat?.p ? ` · ${cat.p}` : '';
    return `<button type="button" class="prize p${p.place}" data-bk="${esc(p.move)}">
      <span class="pz-place">Top ${p.place}</span>
      <img src="${bikipIcon(p.move)}" alt="" loading="lazy">
      <span class="pz-name">${esc(name)}</span>
      <span class="pz-sub">${p.type ? typeIcon(p.type) : ''}Bí kíp ${esc(p.tierLabel || PRIZE_TIER_VI[p.tier] || '')}${pwr}</span>
      <span class="pz-lead-box">
        ${lead
          ? `${avatarHtml(lead.name, lead.avatar)}<span class="pz-lead-text"><small>Đang dẫn · ${fmtNum(lead.points)} đ</small><b>${esc(lead.name)}</b></span>`
          : '<span class="pz-empty">Chưa có người dẫn đầu</span>'}
      </span>
    </button>`;
  }).join('');

  const noteText = stale
    ? 'Tuần mới đã bắt đầu — bảng xếp hạng sẽ cập nhật khi buổi live tiếp theo chạy.'
    : `Trao thưởng & reset lúc 0h Chủ nhật${b.resetAt ? ` · còn ${fmtLeft(b.resetAt - Date.now())}` : ''}. Bấm vào ô bí kíp để xem danh sách Pokémon học được.`;
  $('bReset').hidden = false;
  $('bReset').innerHTML = `<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 5.3V9l2.6 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>${esc(noteText)}</span>`;

  $('bCount').textContent = top.length ? `· ${fmtNum(n0(b.players) || top.length)} người chơi` : '';
  let rows = top.map((r) => boardRow(r, r.tiktokId && r.tiktokId === myId)).join('');
  const mine = currentRank(lastProfile);
  if (!stale && myId && !top.some((r) => r.tiktokId === myId) && mine.points > 0) {
    rows += `<div class="bgap">•••</div>${boardRow({ place: mine.place, name: $('pName').textContent || myId, tiktokId: myId, avatar: '', ...mine }, true)}`;
  }
  $('bTop').innerHTML = rows
    ? `<div class="board-head"><span>Hạng</span><span>Huấn luyện viên</span><span>Bậc</span><span>Điểm</span></div>${rows}`
    : '<p class="board-empty">Tuần này chưa ai có điểm rank — đấu PvP trong live để lên bảng!</p>';

  const last = b.last;
  const winners = (last?.winners || []).filter((w) => w.status !== 'no_profile');
  $('bLast').innerHTML = winners.length ? `
    <section class="panel-sec">
      <div class="sec-bar"><div class="sec-title-wrap"><h2 class="sec">Vinh danh tuần trước <span class="muted">· ${esc(fmtWeek(last.week))}</span></h2></div></div>
      <div class="last-grid">${winners.map((w) => {
        const mvName = w.moveName || BIKIP[w.move]?.n || w.move;
        return `<div class="champ-card p${w.place}">
          <div class="champ-top">
            <span class="champ-place">#${w.place}</span>
            ${avatarHtml(w.name, w.avatar)}
            <span class="bname"><b>${esc(w.name)}</b><small>${fmtNum(w.points)} điểm</small></span>
          </div>
          ${w.move
            ? `<button type="button" class="champ-reward" data-bk="${esc(w.move)}"><img src="${bikipIcon(w.move)}" alt="" loading="lazy"><span>${esc(mvName)}</span></button>`
            : '<div class="champ-reward"><span class="muted">Đã có đủ bí kíp bậc này</span></div>'}
        </div>`;
      }).join('')}</div>
    </section>` : '';
}

$('bPrizes').addEventListener('click', (e) => {
  const b = e.target.closest('.prize[data-bk]');
  if (b && b.dataset.bk) openBikip(b.dataset.bk);
});
$('bLast').addEventListener('click', (e) => {
  const b = e.target.closest('[data-bk]');
  if (b && b.dataset.bk) openBikip(b.dataset.bk);
});

// ---- Bí kíp: chi tiết, tác động trận đấu & Pokémon học được (kèm Đặc tính)
let openBk = null;
function renderBikipDetail(move, pickDex = null) {
  const c = BIKIP[move];
  const fx = MOVE_FX[move] || null;
  const item = bikipItems(lastProfile?.bikip).find((x) => x.move === move) || null;
  const owned = new Set([...(lastProfile?.team || []), ...(lastProfile?.box || [])].map((m) => Number(m.dexId)));
  const species = (c?.s || []).slice().sort((a, b) => owned.has(b[0]) - owned.has(a[0]));
  const status = item ? (item.unlocked ? '<span class="stars">Đã mở</span>' : `${item.shards}/${item.required} mảnh`) : '';
  const mvType = c?.t || fx?.t || '';
  const mvCat = c?.c || fx?.c || 'special';
  const mvPow = c?.p || fx?.p || 0;
  const sub = [
    mvCat === 'status' ? 'Phòng ngự / Hỗ trợ' : (mvCat === 'physical' ? 'Vật lý' : 'Đặc biệt'),
    mvPow ? `Sức mạnh ${mvPow}` : '',
    c?.l ? 'Huyền thoại' : '',
    status,
  ].filter(Boolean).join(' · ');
  const pick = species.find((s) => s[0] === pickDex) || null;
  const pickAb = pick ? resolveMonAbility(pick[0], null) : null;

  const info = resolveMoveInfo({
    id: move,
    name: c?.n || item?.name || titleMove(move),
    type: mvType,
    power: mvPow,
    cd: c?.cd || fx?.cd,
    tags: c?.tags || fx?.tags,
  }, { isReward: true });

  const visualDesc = c?.d || fx?.d || '';
  const effectHtml = `
    <div class="bk-effect-box">
      <div class="bk-effect-title">Tác động trong trận đấu</div>
      ${renderMoveDescHtml({ ...info, flavorText: '' })}
      ${visualDesc ? `<div class="mdesc-flavor"><b>Hiệu ứng hình ảnh:</b> ${esc(visualDesc)}</div>` : ''}
    </div>`;

  $('bkDetail').innerHTML = `
    <div class="d-toolbar">
      <span></span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head">
        <img class="bk-big" alt="" src="${bikipIcon(move)}">
        <div class="d-head-main">
          <h2>${esc(c?.n || item?.name || titleMove(move))}</h2>
          <div class="mon-sub">${sub}</div>
          ${mvType ? `<div class="types"><span>${typeIcon(mvType)}${esc(TYPE_VI[mvType] || mvType)}</span></div>` : ''}
        </div>
      </div>
      ${effectHtml}
      <h3>Pokémon học được · ${species.length}</h3>
      ${species.length ? `<div class="learners">${species.map(([dex, name]) => {
        const ab = resolveMonAbility(dex, null);
        const abTip = ab ? `${ab.icon} Đặc tính: ${ab.nameVi} — ${ab.desc}` : '';
        const tip = [owned.has(dex) ? 'Bạn đang có' : '', abTip].filter(Boolean).join(' · ');
        return `<button type="button" class="ln${owned.has(dex) ? ' own' : ''}${dex === pickDex ? ' on' : ''}" data-dex="${dex}" aria-pressed="${dex === pickDex}"${tip ? ` title="${esc(tip)}"` : ''}>${esc(name)}</button>`;
      }).join('')}</div>`
        : '<p class="muted">Chưa có dữ liệu</p>'}
      ${pick ? `<div class="ln-view">
        <img alt="" ${monArt({ dexId: pick[0] })}>
        <div><b>${esc(pick[1])}</b><div class="mon-sub">#${pick[0]}${owned.has(pick[0]) ? ' · <span class="stars">bạn đang có</span>' : ''}</div>
          <div class="types">${(pick[2] || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')}</div>
          ${pickAb ? `<div class="ln-ab"><span>${esc(pickAb.icon)} <b>Đặc tính: ${esc(pickAb.nameVi)}</b> <small>(${esc(pickAb.nameEn)})</small></span><span class="ln-ab-desc">${esc(pickAb.desc)}</span></div>` : ''}
        </div>
      </div>` : (species.length ? '<p class="muted hint">Bấm vào tên để xem hình Pokémon &amp; Đặc tính</p>' : '')}
    </div>`;
}
function openBikip(move) {
  openBk = move;
  renderBikipDetail(move);
  if (!$('bkDialog').open) $('bkDialog').showModal();
}
$('pBikip').addEventListener('click', (e) => {
  const b = e.target.closest('.bk[data-bk]');
  if (b) openBikip(b.dataset.bk);
});
$('bkDialog').addEventListener('click', (e) => {
  if (e.target === $('bkDialog') || e.target.closest('[data-close]')) { $('bkDialog').close(); return; }
  const ln = e.target.closest('.ln[data-dex]');
  if (ln && openBk) {
    const dex = Number(ln.dataset.dex);
    renderBikipDetail(openBk, ln.classList.contains('on') ? null : dex);
    $('bkDetail').querySelector('.ln-view')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
});
$('bkDialog').addEventListener('close', () => { openBk = null; });

function openMegaDetail(formKey) {
  const fk = String(formKey || '').toLowerCase();
  const mg = MEGA_FORMS[fk];
  if (!mg) return;
  openBk = null;
  renderMegaDetail(mg);
  if (!$('bkDialog').open) $('bkDialog').showModal();
}

function renderMegaDetail(mg) {
  const baseAb = resolveMonAbility(mg.d, null);
  const megaAb = resolveMonAbility(mg.d, mg.k, baseAb);
  const abChanged = Boolean(megaAb && baseAb && megaAb.id !== baseAb.id);
  const typeChanged = JSON.stringify(mg.bt || []) !== JSON.stringify(mg.t || []);
  const ownedList = [...(lastProfile?.team || []), ...(lastProfile?.box || [])].filter((m) => Number(m.dexId) === Number(mg.d));

  const baseTypesHtml = (mg.bt || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('');
  const megaTypesHtml = (mg.t || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')
    + (typeChanged ? '<span class="change-pill">Đổi hệ</span>' : '');

  const grpLabel = mg.g === 'primal'
    ? 'Hồi quy Nguyên Thủy'
    : (mg.g === 'transform' ? 'Biến hình đặc biệt' : 'Tiến hóa Mega');

  const abHtml = megaAb ? `
    <div class="ability-card">
      <div class="ab-head">
        <span class="ab-ico" aria-hidden="true">${esc(megaAb.icon)}</span>
        <div class="ab-names">
          <b>${esc(megaAb.nameVi)}</b>
          <small>${esc(megaAb.nameEn)}</small>
        </div>
        ${abChanged ? '<span class="change-pill">Đổi đặc tính</span>' : ''}
        <span class="ab-cat">${esc(ABILITY_CAT_VI[megaAb.cat] || megaAb.cat)}</span>
      </div>
      <p class="ab-desc">${esc(megaAb.desc)}</p>
      ${abChanged && baseAb ? `<div class="cx-alt"><b>Trước tiến hóa:</b> ${esc(baseAb.icon)} ${esc(baseAb.nameVi)} (${esc(baseAb.nameEn)})</div>` : ''}
    </div>` : '';

  const s50b = mg.s50b || [];
  const s50m = mg.s50m || [];
  const sumB50 = s50b.reduce((a, b) => a + n0(b), 0);
  const sumM50 = s50m.reduce((a, b) => a + n0(b), 0);
  const sumDelta50 = sumM50 - sumB50;
  const scaled50 = s50m.map((v, i) => (i === 0 ? n0(v) / 4 : n0(v)));
  const max50 = Math.max(...scaled50, 1);
  const stats50Html = STAT_ROWS.map(([k, label], i) => {
    const bv = n0(s50b[i]);
    const mv = n0(s50m[i]);
    const delta = mv - bv;
    const w = Math.min(100, (scaled50[i] / max50) * 100);
    const isTop = scaled50[i] >= max50 * 0.999;
    const dTag = delta !== 0
      ? `<span class="stat-delta ${delta > 0 ? 'is-up' : 'is-dn'}">${delta > 0 ? '+' : ''}${delta}</span>`
      : '';
    return `<div class="srow${isTop ? ' is-top' : ''}" title="${esc(label)}: ${bv} → ${mv}"><div class="srow-top"><span>${STAT_SHORT[k] || label}</span><span class="srow-vals">${dTag}<b>${mv}</b></span></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
  }).join('');

  const bsSum = (mg.bs || []).reduce((a, b) => a + n0(b), 0);
  let loreNote = 'Áp dụng hệ số Mega chuẩn trong trận: +20% Máu & Công, +15% Thủ, +12% Tốc.';
  if (Array.isArray(mg.fs) && mg.fs.length === 6) {
    const fsSum = mg.fs.reduce((a, b) => a + n0(b), 0);
    const fsDiff = fsSum - bsSum;
    const pairs = STAT_ROWS.map(([k], i) => `${STAT_SHORT[k]} ${mg.fs[i]}`).join(' · ');
    loreNote = `Chỉ số gốc Pokédex: BST ${fsSum} (${fsDiff >= 0 ? '+' : ''}${fsDiff}) · ${pairs}`;
  }

  const ownNote = ownedList.length
    ? `Bạn đang sở hữu <b>${ownedList.length}</b> ${esc(mg.bn)} trong hồ sơ.`
    : `Bạn chưa sở hữu ${esc(mg.bn)} — săn Boss hoặc ấp/tiến hóa trên live để mở khóa.`;

  const monTint = hexTint(TYPE_COLOR[(mg.t || [])[0]] || '#a87be6', 0.18);
  $('bkDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="cx-mega-group is-${esc(mg.g)}">${esc(grpLabel)} · #${mg.d}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="mega-compare-head" style="--mon-tint:${monTint}">
        <div class="mc-side">
          <img class="mc-img" alt="" ${monArt({ dexId: mg.d })}>
          <div class="mc-name">${esc(mg.bn)}</div>
          <div class="types">${baseTypesHtml}</div>
        </div>
        <span class="mc-arrow" aria-hidden="true">→</span>
        <div class="mc-side is-evolved">
          <img class="mc-img" alt="" ${megaFormArtAttr(mg.d, mg.k, false)}>
          <div class="mc-name">${esc(mg.n)}</div>
          <div class="types">${megaTypesHtml}</div>
        </div>
      </div>
      ${abHtml}
      <div class="d-stats-card">
        <div class="detail-sec-head">
          <h3>Chỉ số PvP Lv.50</h3>
          <span class="detail-sec-meta">Tổng ${fmtNum(sumM50)}${sumDelta50 ? ` (${sumDelta50 > 0 ? '+' : ''}${fmtNum(sumDelta50)})` : ''}</span>
        </div>
        <div class="slist">${stats50Html}</div>
        <div class="mega-lore-note">${esc(loreNote)}</div>
      </div>
      <div class="bk-effect-box">
        <div class="bk-effect-title">Kích hoạt trên live</div>
        <div class="mdesc-main">${mg.g === 'primal' ? 'Tặng quà trên live khi đang dùng ' + esc(mg.bn) + ' để kích hoạt Hồi quy Nguyên Thủy trong trận.' : 'Tặng quà trên live khi đang dùng ' + esc(mg.bn) + ' để kích hoạt ' + esc(mg.n) + ' trong trận.'}</div>
        <div class="mdesc-alt">${ownNote}</div>
      </div>
    </div>`;
}

// ---- Từ điển Tra cứu (Đặc tính · Chiêu thức · Bí kíp · Mega/Primal)
let cxTab = 'abilities';
let cxLimit = 60;
let cxInited = false;
let cxSpeciesNames = null;
let cxAbEntries = [];
let cxMvEntries = [];
let cxBkEntries = [];
let cxMegaEntries = [];
let cxDexEntries = null;
let cxDexLoading = null;
let cxDexById = new Map();
let openCxAbilityId = null;

function getCaughtDexSet() {
  return new Set([
    ...(lastProfile?.caughtDexIds || []),
    ...(lastProfile?.team || []).map((m) => m.dexId),
    ...(lastProfile?.box || []).map((m) => m.dexId),
  ].map(Number).filter((id) => id > 0));
}

function getOwnedDexCounts() {
  const counts = new Map();
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) {
    const id = Number(m?.dexId);
    if (id > 0) counts.set(id, (counts.get(id) || 0) + 1);
  }
  return counts;
}

function loadPokedex() {
  if (cxDexEntries || cxDexLoading) return cxDexLoading;
  cxDexLoading = fetch('assets/pokedex.json?v=20261214dex1')
    .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then((rows) => {
      cxDexById = new Map();
      cxDexEntries = rows.map((sp) => {
        const entry = {
          ...sp,
          id: Number(sp.id),
          searchBlob: normSearch(`${sp.id} ${sp.name} ${(sp.types || []).map((t) => TYPE_VI[t] || t).join(' ')}`),
        };
        cxDexById.set(entry.id, entry);
        if (cxSpeciesNames && !cxSpeciesNames.has(entry.id)) cxSpeciesNames.set(entry.id, entry.name);
        return entry;
      });
      if ($('cxCntDex')) $('cxCntDex').textContent = `(${cxDexEntries.length})`;
      if (cxTab === 'pokedex') renderCodex();
      if (openCxAbilityId && $('codexDialog')?.open) openCodexAbility(openCxAbilityId);
    })
    .catch(() => {
      cxDexLoading = null;
      if (cxTab === 'pokedex' && $('codexList')) {
        $('codexList').innerHTML = '<div class="empty-filter">Không tải được Pokédex. Hãy thử tải lại trang.</div>';
      }
    });
  return cxDexLoading;
}

function typeMultiplier(attack, defense) {
  const rule = TYPE_CHART[attack] || {};
  if (rule.zero?.includes(defense)) return 0;
  if (rule.double?.includes(defense)) return 2;
  if (rule.half?.includes(defense)) return 0.5;
  return 1;
}

function renderTypeChart() {
  const types = Object.keys(TYPE_VI);
  const attack = $('cxAtkType').value || 'normal';
  const defense = $('cxDefType').value || 'normal';
  const effect = typeMultiplier(attack, defense);
  if ($('codexTotalPill')) $('codexTotalPill').textContent = '18 hệ';
  if ($('codexSummary')) {
    $('codexSummary').innerHTML = `${typeIcon(attack)} <b>${esc(TYPE_VI[attack])}</b> tấn công ${typeIcon(defense)} <b>${esc(TYPE_VI[defense])}</b> <strong class="type-result type-${String(effect).replace('.', '-')}">×${effect}</strong> <span class="type-hint">· Bấm ô trong bảng để đổi nhanh</span>`;
  }
  if ($('codexMoreWrap')) $('codexMoreWrap').hidden = true;
  const listEl = $('codexList');
  if (!listEl) return;
  listEl.classList.remove('compact-grid', 'dex-grid');
  listEl.classList.add('is-types');
  listEl.innerHTML = `<div class="type-chart-scroll"><table class="type-chart" aria-label="Bảng khắc hệ: hàng tấn công, cột phòng thủ"><thead><tr><th>Đánh ↓ / Thủ →</th>${types.map((t) => `<th title="${esc(TYPE_VI[t])}">${typeIcon(t)}</th>`).join('')}</tr></thead><tbody>${types.map((atk) => `<tr><th>${typeIcon(atk)}<span>${esc(TYPE_VI[atk])}</span></th>${types.map((def) => {
    const n = typeMultiplier(atk, def);
    const cls = [
      'type-cell',
      `type-${String(n).replace('.', '-')}`,
      atk === attack ? 'is-row-hi' : '',
      def === defense ? 'is-col-hi' : '',
      atk === attack && def === defense ? 'is-selected' : '',
    ].filter(Boolean).join(' ');
    return `<td class="${cls}" data-atk="${esc(atk)}" data-def="${esc(def)}" title="${esc(TYPE_VI[atk])} → ${esc(TYPE_VI[def])}: ×${n}">${n === 1 ? '·' : `×${n}`}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div><p class="type-legend"><b>×2</b> rất hiệu quả · <b>×0.5</b> giảm sát thương · <b>×0</b> vô hiệu. Hai hệ phòng thủ nhân hai hệ số với nhau.</p>`;
}

function initCodexData() {
  if (cxInited) return;
  cxInited = true;

  // Map tên Pokémon từ Bí kíp & hồ sơ hiện có để gắn ví dụ lên từng Đặc tính
  cxSpeciesNames = new Map();
  for (const bk of Object.values(BIKIP)) {
    for (const [dex, name] of (bk.s || [])) {
      if (!cxSpeciesNames.has(Number(dex))) cxSpeciesNames.set(Number(dex), name);
    }
  }
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) {
    if (m?.dexId && m?.name) cxSpeciesNames.set(Number(m.dexId), m.name);
  }

  const abDefs = ABILITIES_API?.ABILITY_DEFS || {};
  const spMap = ABILITIES_API?.SPECIES_ABILITY_MAP || {};
  const fmMap = ABILITIES_API?.FORM_ABILITY_MAP || {};
  const abDexes = new Map();
  const abForms = new Map();
  for (const [dexStr, abId] of Object.entries(spMap)) {
    if (!abDexes.has(abId)) abDexes.set(abId, []);
    abDexes.get(abId).push(Number(dexStr));
  }
  for (const [fk, abId] of Object.entries(fmMap)) {
    if (!abForms.has(abId)) abForms.set(abId, []);
    abForms.get(abId).push(fk);
  }

  cxAbEntries = Object.values(abDefs).map((ab) => {
    const dexList = [...(abDexes.get(ab.id) || [])].sort((a, b) => a - b);
    const formList = [...(abForms.get(ab.id) || [])].sort();
    const knownNames = dexList.map((d) => cxSpeciesNames.get(d)).filter(Boolean).slice(0, 4);
    const searchBlob = normSearch([ab.id, ab.nameVi, ab.nameEn, ab.desc, ABILITY_CAT_VI[ab.cat], ...knownNames].join(' '));
    return { ...ab, dexList, formList, dexCount: dexList.length, formCount: formList.length, knownNames, searchBlob };
  }).sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi'));

  cxMvEntries = Object.entries(MOVE_FX).map(([id, fx]) => {
    const isBk = Boolean(BIKIP[id] || fx.bk);
    const bodyText = [fx.e, fx.te, fx.be].filter(Boolean).join(' ');
    const searchBlob = normSearch([id, fx.n, TYPE_VI[fx.t], bodyText, ...(fx.tags || [])].join(' '));
    return { id, ...fx, isBk, searchBlob };
  }).sort((a, b) => (b.isBk - a.isBk) || (b.p - a.p) || a.n.localeCompare(b.n, 'vi'));

  cxBkEntries = Object.entries(BIKIP).map(([id, bk]) => {
    const fx = MOVE_FX[id] || {};
    const speciesText = (bk.s || []).map((s) => s[1]).join(' ');
    const effText = bk.e || fx.be || fx.e || '';
    const searchBlob = normSearch([id, bk.n, TYPE_VI[bk.t], effText, bk.te || fx.te, bk.d, speciesText].join(' '));
    return { id, ...bk, effText, te: bk.te || fx.te || '', cd: bk.cd || fx.cd || 8.5, tags: bk.tags?.length ? bk.tags : (fx.tags || []), searchBlob };
  }).sort((a, b) => (b.l - a.l) || (b.p - a.p) || a.n.localeCompare(b.n, 'vi'));

  const grpOrder = { primal: 0, mega: 1, transform: 2 };
  cxMegaEntries = Object.values(MEGA_FORMS).map((mg) => {
    const baseAb = resolveMonAbility(mg.d, null);
    const megaAb = resolveMonAbility(mg.d, mg.k, baseAb);
    const typeChanged = JSON.stringify(mg.bt || []) !== JSON.stringify(mg.t || []);
    const abChanged = Boolean(megaAb && baseAb && megaAb.id !== baseAb.id);
    const bstBase50 = (mg.s50b || []).reduce((a, b) => a + n0(b), 0);
    const bstMega50 = (mg.s50m || []).reduce((a, b) => a + n0(b), 0);
    const bstGain50 = bstMega50 - bstBase50;
    const typeNames = [...(mg.bt || []), ...(mg.t || [])].map((t) => TYPE_VI[t] || t);
    const searchBlob = normSearch([
      mg.k, mg.d, mg.bn, mg.n, MEGA_GROUP_VI[mg.g],
      ...typeNames,
      baseAb?.nameVi, baseAb?.nameEn,
      megaAb?.nameVi, megaAb?.nameEn, megaAb?.desc,
    ].join(' '));
    return { ...mg, baseAb, megaAb, typeChanged, abChanged, bstBase50, bstMega50, bstGain50, searchBlob };
  }).sort((a, b) => (grpOrder[a.g] - grpOrder[b.g]) || (a.d - b.d) || a.n.localeCompare(b.n, 'vi'));

  if ($('cxCntAb')) $('cxCntAb').textContent = `(${cxAbEntries.length})`;
  if ($('cxCntMv')) $('cxCntMv').textContent = `(${cxMvEntries.length})`;
  if ($('cxCntBk')) $('cxCntBk').textContent = `(${cxBkEntries.length})`;
  if ($('cxCntMg')) $('cxCntMg').textContent = `(${cxMegaEntries.length})`;

  if ($('cxAbCat')) {
    const cats = [...new Set(cxAbEntries.map((x) => x.cat))].sort((a, b) => (ABILITY_CAT_VI[a] || a).localeCompare(ABILITY_CAT_VI[b] || b, 'vi'));
    $('cxAbCat').innerHTML = '<option value="all">Tất cả nhóm đặc tính</option>'
      + cats.map((c) => `<option value="${esc(c)}">${esc(ABILITY_CAT_VI[c] || c)}</option>`).join('');
  }
  if ($('cxMvType')) {
    const types = Object.keys(TYPE_VI).sort((a, b) => TYPE_VI[a].localeCompare(TYPE_VI[b], 'vi'));
    $('cxMvType').innerHTML = '<option value="all">Tất cả hệ</option>'
      + types.map((t) => `<option value="${esc(t)}">${esc(TYPE_VI[t])}</option>`).join('');
  }
  const typeOptions = Object.entries(TYPE_VI).map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join('');
  $('cxAtkType').innerHTML = typeOptions;
  $('cxDefType').innerHTML = typeOptions;
}

function renderCodex() {
  initCodexData();
  const q = normSearch($('cxSearch')?.value || '');
  const listEl = $('codexList');
  const sumEl = $('codexSummary');
  const moreWrap = $('codexMoreWrap');
  const pillEl = $('codexTotalPill');
  if (!listEl) return;

  const hasProfile = Boolean(lastProfile);
  $('cxSearchWrap').hidden = cxTab === 'types';
  if ($('cxAbCat')) $('cxAbCat').hidden = cxTab !== 'abilities';
  if ($('cxMvType')) $('cxMvType').hidden = !['moves', 'bikip', 'mega'].includes(cxTab);
  if ($('cxMvRole')) $('cxMvRole').hidden = cxTab !== 'moves';
  if ($('cxBkFilter')) $('cxBkFilter').hidden = cxTab !== 'bikip';
  if ($('cxMegaGroup')) $('cxMegaGroup').hidden = cxTab !== 'mega';
  $('cxDexFilter').hidden = cxTab !== 'pokedex' || !hasProfile;
  $('cxAtkType').hidden = cxTab !== 'types';
  $('cxDefType').hidden = cxTab !== 'types';

  if (cxTab === 'types') return renderTypeChart();
  if (cxTab === 'pokedex' && !cxDexEntries) {
    listEl.classList.remove('compact-grid', 'dex-grid', 'is-types');
    listEl.innerHTML = '<div class="empty-filter">Đang tải Pokédex…</div>';
    sumEl.textContent = '';
    moreWrap.hidden = true;
    void loadPokedex();
    return;
  }

  let items = [];
  const caught = hasProfile ? getCaughtDexSet() : null;
  if (cxTab === 'abilities') {
    const cat = $('cxAbCat')?.value || 'all';
    items = cxAbEntries.filter((x) => (cat === 'all' || x.cat === cat) && (!q || x.searchBlob.includes(q)));
    if (pillEl) pillEl.textContent = `${cxAbEntries.length} đặc tính`;
  } else if (cxTab === 'moves') {
    const tp = $('cxMvType')?.value || 'all';
    const role = $('cxMvRole')?.value || 'all';
    items = cxMvEntries.filter((x) => {
      if (tp !== 'all' && x.t !== tp) return false;
      if (role === 'physical' && x.c !== 'physical') return false;
      if (role === 'special' && x.c !== 'special') return false;
      if (role === 'status' && !x.te && x.c !== 'status') return false;
      if (role === 'bikip' && !x.isBk) return false;
      if (role === 'drain' && !(x.tags || []).some((t) => t.includes('Hút máu'))) return false;
      if (role === 'shield_break' && !(x.tags || []).some((t) => t.includes('Phá Khiên') || t.includes('Xuyên Protect'))) return false;
      if (role === 'anti_air' && !(x.tags || []).some((t) => t.includes('bay') || t.includes('Bay'))) return false;
      if (role === 'switch' && !(x.tags || []).some((t) => t.includes('đổi'))) return false;
      if (q && !x.searchBlob.includes(q)) return false;
      return true;
    });
    if (pillEl) pillEl.textContent = `${cxMvEntries.length} chiêu thức`;
  } else if (cxTab === 'mega') {
    const tp = $('cxMvType')?.value || 'all';
    const grp = $('cxMegaGroup')?.value || 'all';
    items = cxMegaEntries.filter((x) => {
      if (tp !== 'all' && !(x.t || []).includes(tp)) return false;
      if (grp === 'type_change' && !x.typeChanged) return false;
      else if (grp !== 'all' && grp !== 'type_change' && x.g !== grp) return false;
      if (q && !x.searchBlob.includes(q)) return false;
      return true;
    });
    if (pillEl) pillEl.textContent = `${cxMegaEntries.length} dạng tiến hóa`;
  } else if (cxTab === 'pokedex') {
    if (!hasProfile) {
      items = cxDexEntries.filter((sp) => !q || sp.searchBlob.includes(q));
      if (pillEl) pillEl.textContent = `${cxDexEntries.length} loài`;
    } else {
      const filter = $('cxDexFilter').value || 'all';
      items = cxDexEntries.filter((sp) => {
        const isCaught = caught.has(sp.id);
        return (filter === 'all' || (filter === 'caught' && isCaught) || (filter === 'unknown' && !isCaught))
          && (!q || sp.searchBlob.includes(q));
      });
      if (pillEl) pillEl.textContent = `${caught.size}/${cxDexEntries.length} đã bắt`;
    }
  } else {
    const tp = $('cxMvType')?.value || 'all';
    const bkMode = $('cxBkFilter')?.value || 'all';
    items = cxBkEntries.filter((x) => {
      if (tp !== 'all' && x.t !== tp) return false;
      if (bkMode === 'legend' && !x.l) return false;
      if (bkMode === 'normal' && x.l) return false;
      if (q && !x.searchBlob.includes(q)) return false;
      return true;
    });
    if (pillEl) pillEl.textContent = `${cxBkEntries.length} bí kíp`;
  }

  const shown = items.slice(0, cxLimit);
  if (sumEl) {
    const guestHint = cxTab === 'pokedex' && !hasProfile ? ' Đăng nhập để theo dõi tiến độ đã bắt.' : '';
    sumEl.textContent = items.length
      ? `Đang hiển thị ${shown.length} / ${items.length} kết quả${q ? ` cho “${$('cxSearch').value.trim()}”` : ''}.${guestHint}`
      : 'Không tìm thấy kết quả phù hợp.';
  }
  if (moreWrap) {
    moreWrap.hidden = shown.length >= items.length;
    if ($('btnCodexMore')) $('btnCodexMore').textContent = `Xem thêm (${items.length - shown.length} còn lại)`;
  }

  listEl.classList.remove('is-types');
  listEl.classList.toggle('compact-grid', cxTab === 'abilities' || cxTab === 'moves');
  listEl.classList.toggle('dex-grid', cxTab === 'pokedex');
  if (!shown.length) {
    listEl.classList.remove('compact-grid', 'dex-grid');
    listEl.innerHTML = '<div class="empty-filter">Không có dữ liệu khớp bộ lọc hiện tại.</div>';
    return;
  }

  if (cxTab === 'abilities') {
    listEl.innerHTML = shown.map((ab) => {
      return `<button type="button" class="codex-tile" data-cx-ability="${esc(ab.id)}" aria-label="Xem đặc tính ${esc(ab.nameVi)}">
        <span class="tile-icon" aria-hidden="true">${esc(ab.icon)}</span>
        <b>${esc(ab.nameVi)}</b>
        <small>${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</small>
      </button>`;
    }).join('');
  } else if (cxTab === 'moves') {
    listEl.innerHTML = shown.map((mv) => {
      return `<button type="button" class="codex-tile" data-cx-move="${esc(mv.id)}" aria-label="Xem chiêu ${esc(mv.n)}">
        <span class="tile-icon" aria-hidden="true">${mv.t ? typeIcon(mv.t) : '✦'}</span>
        <b>${mv.isBk ? '★ ' : ''}${esc(mv.n)}</b>
        <small>${esc(TYPE_VI[mv.t] || mv.t)}${mv.p ? ` · ${mv.p} lực` : ''}</small>
      </button>`;
    }).join('');
  } else if (cxTab === 'pokedex') {
    listEl.innerHTML = shown.map((sp) => {
      const isUnlocked = !hasProfile || caught.has(sp.id);
      return `<button type="button" class="dex-card${isUnlocked ? ' is-caught' : ' is-unknown'}" data-cx-dex="${sp.id}" aria-label="Pokédex #${sp.id}${isUnlocked ? ` ${esc(sp.name)}` : ', chưa bắt'}">
        <span class="dex-num">#${String(sp.id).padStart(4, '0')}</span>
        <img class="dex-art" alt="" loading="lazy" decoding="async" ${monArt({ dexId: sp.id })}>
        <b>${isUnlocked ? esc(sp.name) : '???'}</b>
        <span class="dex-types">${isUnlocked ? (sp.types || []).map(typeIcon).join('') : 'Chưa bắt'}</span>
      </button>`;
    }).join('');
  } else if (cxTab === 'mega') {
    listEl.innerHTML = shown.map((mg) => {
      const typesFlow = mg.typeChanged
        ? `${(mg.bt || []).map(typeIcon).join('')} → ${(mg.t || []).map(typeIcon).join('')}`
        : (mg.t || []).map(typeIcon).join('');
      return `<button type="button" class="codex-card is-click" data-cx-mega="${esc(mg.k)}">
        <div class="cx-head">
          <img class="cx-mega-art" alt="" loading="lazy" ${megaFormArtAttr(mg.d, mg.k, false)}>
          <div class="cx-head-main">
            <div class="cx-title">${esc(mg.n)}</div>
            <div class="cx-sub cx-types-flow">${typesFlow}<span>${(mg.t || []).map((t) => TYPE_VI[t] || t).join(' / ')}</span>${mg.typeChanged ? '<span class="change-pill">Đổi hệ</span>' : ''}</div>
          </div>
          <span class="cx-mega-group is-${esc(mg.g)}">${esc(MEGA_GROUP_VI[mg.g] || 'Mega')}</span>
        </div>
        ${mg.megaAb ? `<p class="cx-desc"><b>${esc(mg.megaAb.icon)} ${esc(mg.megaAb.nameVi)}:</b> ${esc(mg.megaAb.desc)}</p>` : ''}
        <div class="cx-foot">
          <span class="cx-stat-pill">Lv.50: <b>${fmtNum(mg.bstMega50)}</b> <em class="stat-delta is-up">+${fmtNum(mg.bstGain50)}</em></span>
          <span>#${mg.d} ${esc(mg.bn)} · Chi tiết ›</span>
        </div>
      </button>`;
    }).join('');
  } else {
    listEl.innerHTML = shown.map((bk) => {
      const tags = (bk.tags || []).slice(0, 5).map((tg) => {
        const cls = tg.includes('Bí kíp') ? 'mtag is-bk' : (tg.startsWith('Hồi') ? 'mtag is-cd' : 'mtag');
        return `<span class="${cls}">${esc(tg)}</span>`;
      }).join('');
      const learnersPreview = (bk.s || []).slice(0, 4).map((x) => x[1]).join(', ');
      return `<button type="button" class="codex-card is-click" data-cx-bk="${esc(bk.id)}">
        <div class="cx-head">
          <img class="ticon" style="width:28px;height:28px;border-radius:6px;object-fit:cover" src="${bikipIcon(bk.id)}" alt="" loading="lazy">
          <div class="cx-head-main">
            <div class="cx-title">★ ${esc(bk.n)} ${bk.l ? '<small class="stars">· Huyền thoại</small>' : ''}</div>
            <div class="cx-sub">${typeIcon(bk.t)}${esc(TYPE_VI[bk.t] || bk.t)} · ${bk.c === 'physical' ? 'Vật lý' : bk.c === 'status' ? 'Phòng ngự' : 'Đặc biệt'}${bk.p ? ` · Sức mạnh ${bk.p}` : ''}</div>
          </div>
        </div>
        ${tags ? `<div class="mtags">${tags}</div>` : ''}
        <p class="cx-desc">${esc(bk.effText)}</p>
        ${bk.te ? `<div class="cx-alt"><b>Ô Hỗ trợ:</b> ${esc(bk.te)}</div>` : ''}
        <div class="cx-foot"><span>${bk.s?.length || 0} loài học được${learnersPreview ? ` (${esc(learnersPreview)}…)` : ''}</span><span>Xem chi tiết ›</span></div>
      </button>`;
    }).join('');
  }
}

function openCodexAbility(abId) {
  initCodexData();
  const ab = cxAbEntries.find((x) => x.id === abId);
  if (!ab) return;
  openCxAbilityId = ab.id;
  if (!cxDexEntries) void loadPokedex();

  const ownedCounts = getOwnedDexCounts();
  const speciesLimit = 60;
  const shownDex = ab.dexList.slice(0, speciesLimit);
  const restDex = Math.max(0, ab.dexList.length - shownDex.length);
  const formLinks = ab.formList
    .map((fk) => MEGA_FORMS[String(fk).toLowerCase()])
    .filter(Boolean);

  $('codexDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="ab-cat">${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head">
        <div class="d-art-wrap"><span class="tile-icon" style="font-size:32px" aria-hidden="true">${esc(ab.icon)}</span></div>
        <div class="d-head-main">
          <h2>${esc(ab.nameVi)}</h2>
          <div class="mon-sub">${esc(ab.nameEn)} · <code>${esc(ab.id)}</code></div>
          <div class="mon-sub">${ab.dexCount} loài gốc${ab.formCount ? ` · ${ab.formCount} dạng đặc biệt` : ''}</div>
        </div>
      </div>
      <div class="bk-effect-box">
        <div class="bk-effect-title">Hiệu ứng Đặc tính</div>
        <div class="mdesc-main">${esc(ab.desc)}</div>
      </div>
      ${formLinks.length ? `
        <h3>Dạng Mega / Đặc biệt sở hữu · ${formLinks.length}</h3>
        <div class="learners">
          ${formLinks.map((mg) => `<button type="button" class="ln cx-pill-btn" data-cx-open-mega="${esc(mg.k)}">${esc(mg.n)}</button>`).join('')}
        </div>` : ''}
      <h3>Pokémon sở hữu · ${ab.dexList.length}</h3>
      ${shownDex.length ? `<div class="learners">
        ${shownDex.map((dex) => {
          const spName = cxDexById.get(dex)?.name || cxSpeciesNames?.get(dex) || `#${dex}`;
          const ownCnt = ownedCounts.get(dex) || 0;
          return `<button type="button" class="ln${ownCnt ? ' own' : ''}" data-cx-open-dex="${dex}" title="${ownCnt ? `Bạn đang có ${ownCnt}` : `#${dex}`}">${esc(spName)}</button>`;
        }).join('')}
        ${restDex ? `<span class="ln">+${restDex} loài khác</span>` : ''}
      </div>` : '<p class="muted">Chỉ xuất hiện trên dạng đặc biệt.</p>'}
    </div>`;
  if (!$('codexDialog').open) $('codexDialog').showModal();
}

function openCodexMove(moveId) {
  initCodexData();
  const id = String(moveId || '').trim().toLowerCase();
  const mv = cxMvEntries.find((x) => x.id === id);
  if (!mv) return;
  openCxAbilityId = null;

  const catLabel = mv.c === 'physical' ? 'Vật lý' : (mv.c === 'status' ? 'Hỗ trợ' : 'Đặc biệt');
  const cdText = Number(mv.cd) > 0 ? `Hồi ~${mv.cd}s` : '';
  const subParts = [catLabel, mv.p ? `Sức mạnh ${mv.p}` : '', cdText].filter(Boolean).join(' · ');
  const tagsHtml = (mv.tags || []).slice(0, 6).map((tg) => {
    const cls = tg.includes('Bí kíp') ? 'mtag is-bk' : (tg.startsWith('Hồi') ? 'mtag is-cd' : 'mtag');
    return `<span class="${cls}">${esc(tg)}</span>`;
  }).join('');
  const mainBody = mv.e || mv.te || mv.be || 'Chưa có mô tả chi tiết cho chiêu này.';
  const altBody = (mv.e && mv.te && mv.te !== mv.e) ? `<div class="mdesc-alt"><b>Khi dùng ở ô Hỗ trợ:</b> ${esc(mv.te)}</div>` : '';
  const bkBody = (mv.isBk && mv.be && mv.be !== mainBody) ? `<div class="mdesc-alt"><b>Bản Bí kíp:</b> ${esc(mv.be)}</div>` : '';
  const flavorBody = mv.d ? `<div class="mdesc-flavor">${esc(mv.d)}</div>` : '';
  const hasBikip = Boolean(BIKIP[mv.id]);

  $('codexDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="mon-sub">${esc(catLabel)} · <code>${esc(mv.id)}</code></span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head" style="--mon-tint:${hexTint(TYPE_COLOR[mv.t] || '#eab64d', 0.16)}">
        ${hasBikip
          ? `<img class="bk-big" alt="" src="${bikipIcon(mv.id)}">`
          : `<div class="d-art-wrap"><span class="tile-icon" style="font-size:28px" aria-hidden="true">${mv.t ? typeIcon(mv.t) : '✦'}</span></div>`}
        <div class="d-head-main">
          <h2>${mv.isBk ? '★ ' : ''}${esc(mv.n)}</h2>
          <div class="mon-sub">${esc(subParts)}</div>
          ${mv.t ? `<div class="types"><span>${typeIcon(mv.t)}${esc(TYPE_VI[mv.t] || mv.t)}</span></div>` : ''}
        </div>
      </div>
      <div class="bk-effect-box">
        <div class="bk-effect-title">Hiệu ứng chiêu thức</div>
        ${tagsHtml ? `<div class="mtags">${tagsHtml}</div>` : ''}
        <div class="mdesc-main">${esc(mainBody)}</div>
        ${altBody}${bkBody}${flavorBody}
      </div>
      ${hasBikip ? `<button type="button" class="ghost btn-sm" data-cx-open-bk="${esc(mv.id)}">Xem Bí kíp &amp; Pokémon học được ›</button>` : ''}
    </div>`;
  if (!$('codexDialog').open) $('codexDialog').showModal();
}

function openCodexDex(dexId) {
  initCodexData();
  const id = Number(dexId);
  if (!id) return;
  openCxAbilityId = null;
  if (!cxDexEntries) {
    void loadPokedex().then(() => { if (cxDexEntries) openCodexDex(id); });
    return;
  }
  const sp = cxDexById.get(id);
  if (!sp) return;

  const hasProfile = Boolean(lastProfile);
  const caught = hasProfile ? getCaughtDexSet() : null;
  const isCaught = hasProfile && caught.has(sp.id);
  const isLocked = hasProfile && !isCaught;

  if (isLocked) {
    $('codexDetail').innerHTML = `
      <div class="d-toolbar">
        <span class="dex-status-pill is-locked">#${String(sp.id).padStart(4, '0')} · Chưa bắt</span>
        <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
      </div>
      <div class="d-body">
        <div class="d-head">
          <div class="d-art-wrap"><img class="d-img dex-hero-art is-unknown" alt="" ${monArt({ dexId: sp.id })}></div>
          <div class="d-head-main">
            <h2>???</h2>
            <div class="mon-sub">Pokémon #${String(sp.id).padStart(4, '0')} chưa được mở khóa trong Pokédex của bạn.</div>
          </div>
        </div>
        <div class="bk-effect-box">
          <div class="bk-effect-title">Cách mở khóa</div>
          <div class="mdesc-main">Thu phục, ấp trứng hoặc săn Boss loài này trên live TikTok để mở khóa thông tin đầy đủ trong Pokédex.</div>
        </div>
      </div>`;
    if (!$('codexDialog').open) $('codexDialog').showModal();
    return;
  }

  const ownedCount = hasProfile ? (getOwnedDexCounts().get(sp.id) || 0) : 0;
  const statusLabel = hasProfile
    ? (ownedCount ? `Đã bắt · Đang giữ ×${ownedCount}` : 'Đã bắt')
    : 'Pokédex';
  const monTint = hexTint(TYPE_COLOR[(sp.types || [])[0]] || '#eab64d', 0.16);
  const ab = resolveMonAbility(sp.id, null);

  const weak = [];
  const resist = [];
  const immune = [];
  for (const atk of Object.keys(TYPE_VI)) {
    const mult = (sp.types || []).reduce((acc, def) => acc * typeMultiplier(atk, def), 1);
    if (mult === 0) immune.push({ type: atk, mult });
    else if (mult > 1) weak.push({ type: atk, mult });
    else if (mult < 1) resist.push({ type: atk, mult });
  }
  weak.sort((a, b) => b.mult - a.mult);
  resist.sort((a, b) => a.mult - b.mult);

  const defChipsHtml = (arr) => arr.map(({ type, mult }) => `<span class="dex-def-chip">${typeIcon(type)}${esc(TYPE_VI[type])}<b>×${mult}</b></span>`).join('');
  const megaForms = cxMegaEntries.filter((mg) => Number(mg.d) === sp.id);
  const learnBikips = cxBkEntries.filter((bk) => (bk.s || []).some(([d]) => Number(d) === sp.id));

  $('codexDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="dex-status-pill${isCaught ? ' is-caught' : ''}">#${String(sp.id).padStart(4, '0')} · ${esc(statusLabel)}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head" style="--mon-tint:${monTint}">
        <div class="d-art-wrap"><img class="d-img" alt="" ${monArt({ dexId: sp.id })}></div>
        <div class="d-head-main">
          <h2>${esc(sp.name)}</h2>
          <div class="types">${(sp.types || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')}</div>
        </div>
      </div>
      ${ab ? `
        <button type="button" class="ability-card cx-ab-click" data-cx-open-ability="${esc(ab.id)}">
          <div class="ab-head">
            <span class="ab-ico" aria-hidden="true">${esc(ab.icon)}</span>
            <div class="ab-names">
              <b>${esc(ab.nameVi)}</b>
              <small>${esc(ab.nameEn)}</small>
            </div>
            <span class="ab-cat">${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</span>
          </div>
          <p class="ab-desc">${esc(ab.desc)}</p>
        </button>` : ''}
      <div class="d-stats-card">
        <div class="detail-sec-head">
          <h3>Khắc hệ phòng thủ</h3>
          <span class="detail-sec-meta">${(sp.types || []).map((t) => TYPE_VI[t] || t).join(' / ')}</span>
        </div>
        <div class="dex-def-grid">
          ${weak.length ? `<div class="dex-def-row is-weak"><span class="dex-def-label">Yếu</span><div class="dex-def-chips">${defChipsHtml(weak)}</div></div>` : ''}
          ${resist.length ? `<div class="dex-def-row is-resist"><span class="dex-def-label">Kháng</span><div class="dex-def-chips">${defChipsHtml(resist)}</div></div>` : ''}
          ${immune.length ? `<div class="dex-def-row is-immune"><span class="dex-def-label">Miễn</span><div class="dex-def-chips">${defChipsHtml(immune)}</div></div>` : ''}
        </div>
      </div>
      ${megaForms.length ? `
        <h3>Tiến hóa / Biến hình · ${megaForms.length}</h3>
        <div class="learners">
          ${megaForms.map((mg) => `<button type="button" class="ln cx-pill-btn" data-cx-open-mega="${esc(mg.k)}">${esc(mg.n)}</button>`).join('')}
        </div>` : ''}
      ${learnBikips.length ? `
        <h3>Bí kíp học được · ${learnBikips.length}</h3>
        <div class="learners">
          ${learnBikips.map((bk) => `<button type="button" class="ln cx-pill-btn" data-cx-open-bk="${esc(bk.id)}">★ ${esc(bk.n)}</button>`).join('')}
        </div>` : ''}
    </div>`;
  if (!$('codexDialog').open) $('codexDialog').showModal();
}

document.querySelectorAll('[data-cx-tab]').forEach((btn) => btn.addEventListener('click', () => {
  cxTab = btn.dataset.cxTab;
  cxLimit = 60;
  document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x === btn));
  renderCodex();
}));
let cxTimer = null;
$('cxSearch')?.addEventListener('input', () => {
  clearTimeout(cxTimer);
  cxTimer = setTimeout(() => { cxLimit = 60; renderCodex(); }, 120);
});
for (const selId of ['cxAbCat', 'cxMvType', 'cxMvRole', 'cxBkFilter', 'cxMegaGroup', 'cxDexFilter', 'cxAtkType', 'cxDefType']) {
  $(selId)?.addEventListener('change', () => { cxLimit = 60; renderCodex(); });
}
$('btnCodexMore')?.addEventListener('click', () => { cxLimit += 80; renderCodex(); });
$('codexList')?.addEventListener('click', (e) => {
  const bkEl = e.target.closest('[data-cx-bk]');
  if (bkEl && bkEl.dataset.cxBk) { openBikip(bkEl.dataset.cxBk); return; }
  const mgEl = e.target.closest('[data-cx-mega]');
  if (mgEl && mgEl.dataset.cxMega) { openMegaDetail(mgEl.dataset.cxMega); return; }
  const abEl = e.target.closest('[data-cx-ability]');
  if (abEl && abEl.dataset.cxAbility) { openCodexAbility(abEl.dataset.cxAbility); return; }
  const mvEl = e.target.closest('[data-cx-move]');
  if (mvEl && mvEl.dataset.cxMove) { openCodexMove(mvEl.dataset.cxMove); return; }
  const dexEl = e.target.closest('[data-cx-dex]');
  if (dexEl && dexEl.dataset.cxDex) { openCodexDex(dexEl.dataset.cxDex); return; }
  const cellEl = e.target.closest('td[data-atk][data-def]');
  if (cellEl && $('cxAtkType') && $('cxDefType')) {
    $('cxAtkType').value = cellEl.dataset.atk;
    $('cxDefType').value = cellEl.dataset.def;
    renderTypeChart();
  }
});
$('codexDialog')?.addEventListener('click', (e) => {
  if (e.target === $('codexDialog') || e.target.closest('[data-close]')) {
    $('codexDialog').close();
    return;
  }
  const bkBtn = e.target.closest('[data-cx-open-bk]');
  if (bkBtn) {
    $('codexDialog').close();
    openBikip(bkBtn.dataset.cxOpenBk);
    return;
  }
  const mgBtn = e.target.closest('[data-cx-open-mega]');
  if (mgBtn) {
    $('codexDialog').close();
    openMegaDetail(mgBtn.dataset.cxOpenMega);
    return;
  }
  const dexBtn = e.target.closest('[data-cx-open-dex]');
  if (dexBtn) {
    openCodexDex(dexBtn.dataset.cxOpenDex);
    return;
  }
  const abBtn = e.target.closest('[data-cx-open-ability]');
  if (abBtn) openCodexAbility(abBtn.dataset.cxOpenAbility);
});
$('codexDialog')?.addEventListener('close', () => { openCxAbilityId = null; });

sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') route();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && myId && !$('viewProfile').hidden) void checkProfileUpdate(myId);
});
route();
