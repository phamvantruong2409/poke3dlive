// Cổng người chơi Poke3D Live — đăng ký bằng ID TikTok + mật khẩu, xác minh bằng mã bình luận, xem hồ sơ realtime.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const CFG = window.PKM_PORTAL_CONFIG || {};
const $ = (id) => document.getElementById(id);
const VIEWS = ['viewAuth', 'viewVerify', 'viewProfile', 'viewLoading'];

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
// Icon hệ (bộ icon của game, assets/types). Hệ lạ → chấm màu.
const typeIcon = (t) => (TYPE_VI[t]
  ? `<img class="ticon" src="assets/types/POKEMON_TYPE_${t.toUpperCase()}_BORDERED.png" alt="" title="${TYPE_VI[t]}" draggable="false">`
  : `<i style="background:${TYPE_COLOR[t] || '#777'}"></i>`);
const STAT_ROWS = [['hp', 'Máu'], ['atk', 'Tấn công'], ['def', 'Phòng thủ'], ['spa', 'Công đặc biệt'], ['spd', 'Thủ đặc biệt'], ['spe', 'Tốc độ']];
const n0 = (v) => Number(v) || 0;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cleanId = (s) => String(s || '').trim().replace(/^@+/, '').toLowerCase();
const validId = (s) => /^[a-z0-9._]{2,24}$/.test(s);
const titleMove = (id) => String(id || '').split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other';
const FORM_ART = window.PKM_FORM_ART || {};
const NO_SHINY = new Set(window.PKM_FORM_ART_NO_SHINY || []);
function monArt(m) {
  const file = (m.formKey && FORM_ART[m.formKey]) || String(Number(m.dexId) || 0);
  const shiny = Boolean(m.isShiny) && !NO_SHINY.has(m.formKey);
  const src = `${SPRITE_BASE}/home/${shiny ? 'shiny/' : ''}${file}.png`;
  const fallback = `${SPRITE_BASE}/official-artwork/${shiny ? 'shiny/' : ''}${file.replace('female/', '')}.png`;
  return `src="${src}" onerror="this.onerror=null;this.src='${fallback}'"`;
}
const bikipIcon = (move) => `bikip/${encodeURIComponent(move)}.webp`;

function show(view) {
  for (const v of VIEWS) $(v).hidden = v !== view;
}
function setMsg(el, text, ok = false) {
  el.textContent = text || '';
  el.classList.toggle('ok', ok);
}

if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || CFG.supabaseAnonKey.startsWith('DAN_KHOA')) {
  show('viewLoading');
  $('viewLoading').innerHTML = '<p>Chưa cấu hình khoá Supabase trong <code>config.js</code>.</p>';
  throw new Error('missing config');
}

const sb = createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
let channel = null;
let pollTimer = null;
let lastProfile = null;
let myId = '';
let boardChannel = null;
let boardTimer = null;
let lastBoard = null;

// ----------------------------------------------------------------------------- điều hướng chính
const ERR_VI = {
  id_taken: 'ID này đã có người đăng ký.',
  invalid_tiktok_id: 'ID TikTok không hợp lệ.',
  already_linked: 'Tài khoản này đã gắn với một ID khác.',
  not_authenticated: 'Phiên đăng nhập đã hết, hãy thử lại.',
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
    // vừa tạo tài khoản nhưng ID đã có chủ → cho chọn "Lấy lại ID"
    $('who').hidden = true;
    show('viewAuth');
    return;
  }
  // Tài khoản không còn gắn ID nào (ID đã được người khác lấy lại) → đăng xuất.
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

// ----------------------------------------------------------------------------- đăng nhập / đăng ký
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
  $('formLogin').hidden = t.dataset.tab !== 'login';
  $('formRegister').hidden = t.dataset.tab !== 'register';
  $('takenBox').hidden = true;
  setMsg($('authMsg'), '');
}));

$('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target; const btn = f.querySelector('button');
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
  const f = e.target; const btn = f.querySelector('button');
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
  await sb.auth.signOut();
  lastProfile = null;
  route();
});

// ----------------------------------------------------------------------------- lấy lại ID (tuỳ chọn)
function renderReclaim(rc) {
  show('viewVerify');
  $('verifyId').textContent = '@' + rc.tiktok_id;
  const expired = new Date(rc.expires_at) < new Date();
  $('verifyCode').textContent = expired ? 'Mã đã hết hạn' : rc.code;
  $('verifyExpire').textContent = expired ? 'Bấm "Lấy mã mới".' : 'Mã hết hạn lúc ' + new Date(rc.expires_at).toLocaleString('vi-VN');
}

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
  renderProfile(tiktokId, data);
}

function startProfileWatch(tiktokId, userId) {
  channel = sb.channel('prof-' + tiktokId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_profiles', filter: `tiktok_id=eq.${tiktokId}` },
      (payload) => renderProfile(tiktokId, payload.new))
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'player_accounts' }, () => route())
    .subscribe();
  // dự phòng khi kết nối realtime bị ngắt
  pollTimer = setInterval(() => loadProfile(tiktokId), 30000);
}

function renderProfile(tiktokId, row) {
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
    for (const id of ['pKpis', 'pBikip', 'bikipCount', 'pRank', 'pTeam', 'pBox', 'pRankNow']) $(id).innerHTML = '';
    return;
  }
  const n = (v) => Number(v) || 0;
  const parts = [`<b>${n(d.wins)}</b> thắng`, `<b>${n(d.losses)}</b> thua`, `<b>${n(d.captures)}</b> đã bắt`];
  for (const [k, label] of [['premier', 'Premier'], ['ultra', 'Ultra'], ['master', 'Master']]) {
    if (n(d.balls?.[k]) > 0) parts.push(`<b>${n(d.balls[k])}</b> ${label}`);
  }
  $('pKpis').innerHTML = parts.join(' · ');

  const bikips = bikipItems(d.bikip);
  $('bikipCount').textContent = bikips.length ? `${bikips.filter((x) => x.unlocked).length} đã mở` : '';
  $('pBikip').innerHTML = bikips.length ? bikips.map((x) => `
    <button type="button" class="bk${x.unlocked ? ' open' : ''}" data-bk="${esc(x.move)}" title="${esc(x.name)}">
      <img src="${bikipIcon(x.move)}" alt="" loading="lazy">
      <div class="bk-name">${esc(x.name)}</div>
      <div class="bk-sub">${x.unlocked ? 'Đã mở' : `${x.shards}/${x.required} mảnh`}</div>
      ${x.unlocked ? '' : `<div class="sbar"><i style="width:${Math.round((x.shards / x.required) * 100)}%"></i></div>`}
    </button>`).join('') : '<p class="muted">Chưa có bí kíp hay mảnh bí kíp nào</p>';

  const weeks = (d.rankWeeks || []).slice().reverse();
  $('pRank').innerHTML = weeks.length
    ? '<table class="rank"><tr><th>Tuần</th><th>Bậc</th><th>Điểm</th><th>T</th><th>H</th><th>B</th></tr>'
      + weeks.map((w) => {
        const t = tierOf(w.points);
        return `<tr><td>${esc(fmtWeek(w.week))}</td><td class="tier-cell">${RANK ? RANK.medalSvg(t.id, 'mini-medal') : ''}<span style="color:${t.c2}">${esc(t.name)}</span></td><td><b>${n(w.points)}</b></td><td>${n(w.wins)}</td><td>${n(w.draws)}</td><td>${n(w.losses)}</td></tr>`;
      }).join('')
      + '</table>'
    : '<p class="muted">Chưa đấu PvP</p>';

  const prev = new Map();
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) prev.set(m.uid, JSON.stringify(m));
  const team = d.team || []; const box = d.box || [];
  $('teamCount').textContent = team.length;
  $('boxCount').textContent = box.length;
  $('pTeam').innerHTML = team.map((m) => monCard(m, m.slot - 1 === d.activeSlot, prev)).join('');
  $('pBox').innerHTML = box.length ? box.map((m) => monCard(m, false, prev)).join('') : '<p class="hint">Hộp trống.</p>';
  lastProfile = d;
  if (openUid) renderDetail();
}

// ---- Rank: khung avatar theo bậc (giống game) + khối rank tuần
const RANK = window.PkmRankMedal || null;
const TIER_FALLBACK = { id: 'novice', name: 'Tập Sự', minPoints: 0, c2: '#f59e0b', c3: '#fed7aa' };
const tierOf = (points) => (RANK ? RANK.getTier(points) : TIER_FALLBACK);
const fmtWeek = (w) => { const [y, m, d] = String(w).split('-'); return d ? `${d}/${m}/${y}` : String(w); };
function fmtLeft(ms) {
  const h = Math.max(0, Math.floor(ms / 3600000)); const d = Math.floor(h / 24);
  return d > 0 ? `${d} ngày ${h % 24} giờ` : `${h} giờ ${Math.max(0, Math.floor(ms / 60000) % 60)} phút`;
}
function currentRank(d) {
  const r = d?.rank;
  // Hết tuần mà game chưa đẩy bản mới → tuần mới bắt đầu từ 0 điểm.
  if (!r || (r.resetAt && Date.now() >= r.resetAt)) return { points: 0, wins: 0, draws: 0, losses: 0, place: 0, resetAt: 0 };
  return r;
}
function renderRankHead(row, d) {
  const r = currentRank(d);
  const name = row?.display_name || myId || '';
  $('pFrame').innerHTML = RANK
    ? RANK.avatarFrameHtml({ points: r.points }, { variant: 'portal', name, avatarUrl: row?.avatar_url || '' })
    : '';
  if (!d) { $('pRankNow').innerHTML = ''; return; }
  const t = tierOf(r.points);
  const next = RANK ? RANK.TIERS[RANK.TIERS.indexOf(t) + 1] : null;
  const pct = next ? Math.max(3, Math.min(100, ((r.points - t.minPoints) / (next.minPoints - t.minPoints)) * 100)) : 100;
  const left = r.resetAt ? fmtLeft(r.resetAt - Date.now()) : '';
  $('pRankNow').innerHTML = `
    <div class="rn-top" style="--rk-c2:${t.c2};--rk-c3:${t.c3}">
      ${RANK ? RANK.medalSvg(t.id, 'rn-medal') : ''}
      <div>
        <div class="rn-tier">${esc(t.name)}</div>
        <div class="rn-pts"><b>${r.points}</b> điểm${r.place ? ` · hạng <b>#${r.place}</b>` : ''}</div>
      </div>
    </div>
    <div class="rn-wld">${r.wins} thắng · ${r.draws} hoà · ${r.losses} thua</div>
    <div class="sbar"><i style="width:${pct.toFixed(1)}%;background:${t.c2}"></i></div>
    <div class="rn-next">${next ? `Còn ${next.minPoints - r.points} điểm lên ${esc(next.name)}` : 'Bậc cao nhất'}${left ? ` · reset sau ${left}` : ''}</div>`;
}

// Bản cũ (v1) chỉ có unlocked + shards: dựng tạm danh sách, coi 10 mảnh là đủ.
function bikipItems(bk) {
  if (Array.isArray(bk?.items)) return bk.items;
  const unlocked = bk?.unlocked || []; const shards = bk?.shards || {};
  return [...new Set([...unlocked, ...Object.keys(shards)])].map((move) => ({
    move, name: titleMove(move), required: 10, unlocked: unlocked.includes(move), shards: unlocked.includes(move) ? 10 : Math.min(10, shards[move] || 0),
  }));
}

function monCard(m, active, prev) {
  const changed = prev.size && prev.get(m.uid) !== JSON.stringify(m);
  return `
  <button type="button" class="mon${active ? ' active' : ''}${changed ? ' flash' : ''}" data-uid="${esc(m.uid)}">
    ${m.isShiny ? '<span class="shiny-tag">✦ Shiny</span>' : ''}${m.stars ? `<span class="star-tag" title="Trùng sinh ${m.stars} lần">★${m.stars}</span>` : ''}
    <img class="mon-img" loading="lazy" alt="" ${monArt(m)}>
    <span class="mon-name">${esc(m.name)}</span>
    <span class="mon-sub">Lv.${m.level}</span>
  </button>`;
}

function findMon(uid) {
  return [...(lastProfile?.team || []), ...(lastProfile?.box || [])].find((m) => m.uid === uid) || null;
}

let openUid = null;
function renderDetail() {
  const m = openUid && findMon(openUid);
  if (!m) { closeDetail(); return; }
  const active = (lastProfile.team || []).includes(m) && m.slot - 1 === lastProfile.activeSlot;
  const types = (m.types || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('');
  const xpPct = Math.max(0, Math.min(100, (m.xp / Math.max(1, m.xpNeeded)) * 100));
  const st = m.stats;
  const maxStat = st ? Math.max(st.atk, st.def, st.spa, st.spd, st.spe, st.hp / 4, 1) : 1;
  const stats = st ? STAT_ROWS.map(([k, label]) => {
    const w = Math.min(100, ((k === 'hp' ? st[k] / 4 : st[k]) / maxStat) * 100);
    return `<div class="srow"><span>${label}</span><b>${n0(st[k])}</b><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
  }).join('') : '';
  // Bộ chiêu thật của con này trong game (4 chiêu cố định theo cá thể) + tuyệt kỹ bí kíp + chiêu chiến thuật.
  // Bấm vào chiêu → hiện mô tả (đúng hiệu ứng trong game) ngay dưới danh sách chiêu đó.
  const moveLi = (mv, extra = '', suffix = '') => {
    const dot = mv.type ? typeIcon(mv.type) : '';
    const inner = `${extra}${dot}<span>${esc(mv.name)}${suffix}</span>${mv.power ? `<em>${mv.power}</em>` : ''}`;
    return mv.desc
      ? `<li><button type="button" class="mv" data-mv="${esc(mv.id || mv.name)}" data-desc="${esc(mv.desc)}" aria-expanded="false">${inner}</button></li>`
      : `<li>${inner}</li>`;
  };
  const moves = Array.isArray(m.moves) ? m.moves.map((mv) => moveLi(mv)) : (m.levelMoves || []).map((mv) => `<li>${esc(titleMove(mv))}</li>`);
  const reward = m.reward || (m.rewardMove ? { name: titleMove(m.rewardMove) } : null);
  // Mỗi PKM đúng 4 chiêu: 3 chiêu đánh + 1 chiêu chiến thuật. Bí kíp = chiêu thứ 5 (tuyệt kỹ khi đầy Nộ).
  for (const mv of (m.tactical || []).slice(0, 1)) moves.push(moveLi({ ...mv, type: '', power: 0 }));
  const fifth = reward
    ? `<h3>Chiêu thứ 5 · Bí kíp</h3><ul class="mlist">${moveLi(reward, '★ ', ' <small class="muted">· tuyệt kỹ khi đầy Nộ</small>').replace('<li>', '<li class="reward">')}</ul><p class="mdesc" hidden></p>`
    : '';
  $('monDetail').innerHTML = `
    <button type="button" class="close" aria-label="Đóng" data-close>×</button>
    <div class="d-head">
      <img class="d-img" alt="" ${monArt(m)}>
      <div>
        <h2>${esc(m.name)}${m.isShiny ? ' <span class="shiny-tag inline">✦ Shiny</span>' : ''}</h2>
        <div class="mon-sub">#${m.dexId} · Lv.${m.level}${active ? ' · <span class="stars">đang ra sân</span>' : ''}</div>
        <div class="types">${types}</div>
      </div>
    </div>
    ${m.stars ? `<div class="reborn"><span class="rb-stars">${'★'.repeat(m.stars)}<i>${'★'.repeat(Math.max(0, 5 - m.stars))}</i></span><span>Trùng sinh ${m.stars}/5 · +${m.stars * 5}% toàn bộ chỉ số · EXP ×1.5</span></div>` : ''}
    <div class="d-xp"><span>EXP</span><span>${n0(m.xp)} / ${n0(m.xpNeeded)}</span></div>
    <div class="sbar"><i style="width:${xpPct.toFixed(1)}%"></i></div>
    <h3>Chỉ số</h3>
    <div class="slist">${stats}</div>
    ${moves.length ? `<h3>4 chiêu</h3><ul class="mlist">${moves.join('')}</ul><p class="mdesc" hidden></p>` : ''}${fifth}`;
  showMoveDesc(openMove);
}
// Chiêu đang mở mô tả (giữ nguyên khi hồ sơ cập nhật trực tiếp và bảng vẽ lại).
let openMove = null;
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
    p.hidden = !sel;
    p.textContent = sel ? sel.dataset.desc : '';
  }
}
function openDetail(uid) {
  if (uid !== openUid) openMove = null;
  openUid = uid;
  renderDetail();
  if (!$('monDialog').open) $('monDialog').showModal();
}
function closeDetail() {
  openUid = null;
  if ($('monDialog').open) $('monDialog').close();
}
for (const id of ['pTeam', 'pBox']) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('.mon[data-uid]');
    if (b) openDetail(b.dataset.uid);
  });
}
$('monDialog').addEventListener('click', (e) => {
  if (e.target === $('monDialog') || e.target.closest('[data-close]')) return closeDetail();
  const mv = e.target.closest('.mv[data-mv]');
  if (mv) showMoveDesc(mv.dataset.mv === openMove ? null : mv.dataset.mv);
});
$('monDialog').addEventListener('close', () => { openUid = null; });

// ---- Bảng xếp hạng tuần + phần thưởng (1 bản chung do game đẩy lên bảng portal_board) ----
document.querySelectorAll('.ptab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.ptab').forEach((x) => {
    x.classList.toggle('on', x === t);
    x.setAttribute('aria-selected', x === t ? 'true' : 'false');
  });
  $('tabMe').hidden = t.dataset.ptab !== 'me';
  $('tabBoard').hidden = t.dataset.ptab !== 'board';
  if (t.dataset.ptab === 'board') renderBoard(lastBoard);
}));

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
    <span class="bname"><b>${esc(r.name)}${me ? ' <small class="you">bạn</small>' : ''}</b>${r.tiktokId ? `<small>@${esc(r.tiktokId)}</small>` : ''}</span>
    <span class="btier" title="${esc(t.name)}">${RANK ? RANK.medalSvg(t.id, 'mini-medal') : ''}</span>
    <span class="bpts"><b>${n0(r.points)}</b><small>${n0(r.wins)}T · ${n0(r.draws)}H · ${n0(r.losses)}B</small></span>
  </div>`;
}
function renderBoard(b) {
  lastBoard = b;
  if ($('tabBoard').hidden && b) return;
  const stale = b && b.resetAt && Date.now() >= b.resetAt;
  if (!b) {
    for (const id of ['bPrizes', 'bLast', 'bWeek', 'bCount', 'bReset']) $(id).innerHTML = '';
    $('bTop').innerHTML = '<p class="hint">Bảng xếp hạng chưa có dữ liệu — sẽ hiện khi game cập nhật.</p>';
    return;
  }
  $('bWeek').textContent = `· tuần ${fmtWeek(b.week)}`;
  const top = stale ? [] : (b.top || []);
  $('bPrizes').innerHTML = (b.prizes || []).map((p) => {
    const lead = top[p.place - 1];
    const name = (window.PKM_BIKIP || {})[p.move]?.n || p.name || p.move;
    return `<button type="button" class="prize p${p.place}" data-bk="${esc(p.move)}">
      <span class="pz-place">Top ${p.place}</span>
      <img src="${bikipIcon(p.move)}" alt="" loading="lazy">
      <span class="pz-name">${esc(name)}</span>
      <span class="pz-sub">${p.type ? typeIcon(p.type) : ''}Bí kíp ${esc(p.tierLabel || PRIZE_TIER_VI[p.tier] || '')}</span>
      <span class="pz-lead">${lead ? `Đang dẫn: <b>${esc(lead.name)}</b>` : 'Chưa có ai'}</span>
    </button>`;
  }).join('');
  $('bReset').textContent = stale
    ? 'Tuần mới đã bắt đầu — bảng sẽ cập nhật khi game chạy.'
    : `Trao thưởng & reset lúc 0h Chủ nhật${b.resetAt ? ` · còn ${fmtLeft(b.resetAt - Date.now())}` : ''}. Bấm vào bí kíp để xem Pokémon học được.`;
  $('bCount').textContent = top.length ? `· ${n0(b.players) || top.length} người chơi` : '';
  let rows = top.map((r) => boardRow(r, r.tiktokId && r.tiktokId === myId)).join('');
  // Ngoài top hiển thị: vẫn thấy hạng của mình ở cuối.
  const mine = currentRank(lastProfile);
  if (!stale && myId && !top.some((r) => r.tiktokId === myId) && mine.points > 0) {
    rows += `<div class="bgap">…</div>${boardRow({ place: mine.place, name: $('pName').textContent || myId, tiktokId: myId, avatar: '', ...mine }, true)}`;
  }
  $('bTop').innerHTML = rows || '<p class="hint">Tuần này chưa ai có điểm rank — đấu PvP trong live để lên bảng!</p>';
  const last = b.last;
  const winners = (last?.winners || []).filter((w) => w.status !== 'no_profile');
  $('bLast').innerHTML = winners.length ? `
    <h2 class="sec">Tuần trước <span class="muted">· ${esc(fmtWeek(last.week))}</span></h2>
    <div class="board">${winners.map((w) => `<div class="brow p${w.place}">
      <span class="bplace">${w.place}</span>
      ${avatarHtml(w.name, w.avatar)}
      <span class="bname"><b>${esc(w.name)}</b><small>${n0(w.points)} điểm</small></span>
      <span class="bwin">${w.move ? `<img src="${bikipIcon(w.move)}" alt="" loading="lazy">${esc(w.moveName || (window.PKM_BIKIP || {})[w.move]?.n || w.move)}` : '<small class="muted">đã có đủ bí kíp bậc này</small>'}</span>
    </div>`).join('')}</div>` : '';
}
$('bPrizes').addEventListener('click', (e) => {
  const b = e.target.closest('.prize[data-bk]');
  if (b && b.dataset.bk) openBikip(b.dataset.bk);
});

// ---- Bí kíp: bấm ô bí kíp → các Pokémon học được (đúng danh sách của game); bấm tên → hình Pokémon đó ----
const BIKIP = window.PKM_BIKIP || {};
let openBk = null;
function renderBikipDetail(move, pickDex = null) {
  const c = BIKIP[move];
  const item = bikipItems(lastProfile?.bikip).find((x) => x.move === move) || null;
  const owned = new Set([...(lastProfile?.team || []), ...(lastProfile?.box || [])].map((m) => Number(m.dexId)));
  const species = (c?.s || []).slice().sort((a, b) => owned.has(b[0]) - owned.has(a[0]));
  const status = item ? (item.unlocked ? '<span class="stars">Đã mở</span>' : `${item.shards}/${item.required} mảnh`) : '';
  const sub = [c ? (c.c === 'physical' ? 'Vật lý' : 'Đặc biệt') : '', c?.l ? 'Huyền thoại' : '', status].filter(Boolean).join(' · ');
  const pick = species.find((s) => s[0] === pickDex) || null;
  $('bkDetail').innerHTML = `
    <button type="button" class="close" aria-label="Đóng" data-close>×</button>
    <div class="d-head">
      <img class="bk-big" alt="" src="${bikipIcon(move)}">
      <div>
        <h2>${esc(c?.n || item?.name || titleMove(move))}</h2>
        <div class="mon-sub">${sub}</div>
        ${c?.t ? `<div class="types"><span>${typeIcon(c.t)}${esc(TYPE_VI[c.t] || c.t)}</span></div>` : ''}
      </div>
    </div>
    ${c?.d ? `<p class="mdesc">${esc(c.d)}</p>` : ''}
    <h3>Pokémon học được · ${species.length}</h3>
    ${species.length ? `<div class="learners">${species.map(([dex, name]) => `
      <button type="button" class="ln${owned.has(dex) ? ' own' : ''}${dex === pickDex ? ' on' : ''}" data-dex="${dex}" aria-pressed="${dex === pickDex}"${owned.has(dex) ? ' title="Bạn đang có"' : ''}>${esc(name)}</button>`).join('')}</div>`
      : '<p class="muted">Chưa có dữ liệu</p>'}
    ${pick ? `<div class="ln-view">
      <img alt="" ${monArt({ dexId: pick[0] })}>
      <div><b>${esc(pick[1])}</b><div class="mon-sub">#${pick[0]}${owned.has(pick[0]) ? ' · <span class="stars">bạn đang có</span>' : ''}</div>
        <div class="types">${(pick[2] || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')}</div></div>
    </div>` : (species.length ? '<p class="muted hint">Bấm vào tên để xem hình Pokémon</p>' : '')}`;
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

sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') route();
});
route();
