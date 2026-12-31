// Cổng người chơi Poke3D Live — đăng ký bằng ID TikTok + mật khẩu, xác minh bằng mã bình luận, xem hồ sơ realtime.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { applyWeeklyRewardOverrides } from './weekly-reward-overrides.js?v=20261231r16';

const CFG = window.PKM_PORTAL_CONFIG || {};
const $ = (id) => document.getElementById(id);
const VIEWS = ['viewAuth', 'viewVerify', 'viewProfile', 'viewLoading', 'viewCodexGuest', 'viewMaintenance'];

function hasAdminMaintenanceBypass() {
  const host = String(window.location?.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return true;
  const adminKey = String(CFG.maintenanceAdminKey || '').trim();
  try {
    const q = new URLSearchParams(window.location.search).get('admin');
    if (adminKey && q === adminKey) {
      sessionStorage.setItem('pkm_maint_admin', '1');
      return true;
    }
    return sessionStorage.getItem('pkm_maint_admin') === '1';
  } catch {
    return false;
  }
}

function isMaintenanceActive() {
  return Boolean(CFG.maintenanceMode && !hasAdminMaintenanceBypass());
}
let codexPanelEl = null;
function mountCodexPanel(toGuest = false) {
  if (!codexPanelEl) codexPanelEl = $('tabCodex')?.querySelector('section.panel-sec') || null;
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
const NAT_STAT_SHORT = { atk: 'Công', def: 'Thủ', spa: 'Công ĐB', spd: 'Thủ ĐB', spe: 'Tốc độ' };
const STAT_SHORT = { hp: 'Máu', atk: 'Tấn công', def: 'Phòng thủ', spa: 'Công ĐB', spd: 'Thủ ĐB', spe: 'Tốc độ' };
const n0 = (v) => Number(v) || 0;
const fmtNum = (v) => n0(v).toLocaleString('vi-VN');
const statTotal = (m) => (m?.stats ? STAT_ROWS.reduce((acc, [k]) => acc + n0(m.stats[k]), 0) : 0);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cleanId = (s) => String(s || '').trim().replace(/^@+/, '').toLowerCase();
const validId = (s) => /^[a-z0-9._]{2,24}$/.test(s);
const normSearch = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const titleMove = (id) => String(id || '').split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const RANK = window.PkmRankMedal || null;
const BIKIP = window.PKM_BIKIP || {};
const ABILITIES_API = window.PvpAbilities || null;
const MOVE_FX = window.PKM_MOVE_EFFECTS || {};
const MEGA_FORMS = window.PKM_MEGA_FORMS || {};
const ROCKET_SHADOW = window.PKM_ROCKET_SHADOW || null;
// Thumbnail 3D chụp sẵn từ model game (tools/thumbs-3d) — ảnh WebP nhẹ, giống hệt balo trên live.
const THUMBS3D = window.PKM_THUMBS3D || null;
const T3_NORMAL = new Set(THUMBS3D?.n || []);
const T3_SHINY = new Set(THUMBS3D?.s || []);
// Web CHỈ dùng ảnh 3D chụp từ model game (không lấy ảnh PokeAPI). Thứ tự ưu tiên:
//   dạng Shiny → dạng thường → loài gốc Shiny → loài gốc thường (Shiny chỉ khi có ảnh Shiny 3D).
const NO_ART = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function thumb3dUrl(dexId, formKey = null, isShiny = false) {
  if (!THUMBS3D) return '';
  const fk = String(formKey || '').trim().toLowerCase();
  const base = String(Number(dexId) || Number(fk.split(':')[0]) || 0);
  const tries = [];
  if (fk) { if (isShiny) tries.push([fk, true]); tries.push([fk, false]); }
  if (isShiny) tries.push([base, true]);
  tries.push([base, false]);
  for (const [key, shiny] of tries) {
    if ((shiny ? T3_SHINY : T3_NORMAL).has(key)) {
      return `thumbs-3d/${shiny ? 'shiny/' : ''}${key.replace(':', '-')}.webp?v=${THUMBS3D.v}`;
    }
  }
  return '';
}
const MEGA_GROUP_VI = { mega: 'Mega', primal: 'Nguyên Thủy', transform: 'Biến hình' };

function megaFormArtAttr(dexId, formKey, isShiny = false) {
  const fk = String(formKey || '').trim().toLowerCase();
  const id = Number(fk.split(':')[0]) || Number(dexId) || 0;
  if (fk && (T3_NORMAL.has(fk) || T3_SHINY.has(fk))) return monArt({ dexId: id, formKey: fk, isShiny });
  const cat = fk ? MEGA_FORMS[fk] : null;
  if (cat?.th) {
    const fallback = thumb3dUrl(id, null, isShiny) || NO_ART;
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

const POKEMON_NATURES = [
  { id: 'hardy', nameEn: 'Hardy', nameVi: 'Kiên Cường', up: null, down: null },
  { id: 'lonely', nameEn: 'Lonely', nameVi: 'Cô Độc', up: 'atk', down: 'def' },
  { id: 'brave', nameEn: 'Brave', nameVi: 'Dũng Cảm', up: 'atk', down: 'spe' },
  { id: 'adamant', nameEn: 'Adamant', nameVi: 'Cứng Cỏi', up: 'atk', down: 'spa' },
  { id: 'naughty', nameEn: 'Naughty', nameVi: 'Tinh Nghịch', up: 'atk', down: 'spd' },
  { id: 'bold', nameEn: 'Bold', nameVi: 'Táo Bạo', up: 'def', down: 'atk' },
  { id: 'docile', nameEn: 'Docile', nameVi: 'Hiền Lành', up: null, down: null },
  { id: 'relaxed', nameEn: 'Relaxed', nameVi: 'Thư Thái', up: 'def', down: 'spe' },
  { id: 'impish', nameEn: 'Impish', nameVi: 'Nghịch Ngợm', up: 'def', down: 'spa' },
  { id: 'lax', nameEn: 'Lax', nameVi: 'Lơi Lỏng', up: 'def', down: 'spd' },
  { id: 'timid', nameEn: 'Timid', nameVi: 'Nhút Nhát', up: 'spe', down: 'atk' },
  { id: 'hasty', nameEn: 'Hasty', nameVi: 'Hấp Tấp', up: 'spe', down: 'def' },
  { id: 'serious', nameEn: 'Serious', nameVi: 'Nghiêm Túc', up: null, down: null },
  { id: 'jolly', nameEn: 'Jolly', nameVi: 'Vui Vẻ', up: 'spe', down: 'spa' },
  { id: 'naive', nameEn: 'Naive', nameVi: 'Ngây Thơ', up: 'spe', down: 'spd' },
  { id: 'modest', nameEn: 'Modest', nameVi: 'Khiêm Tốn', up: 'spa', down: 'atk' },
  { id: 'mild', nameEn: 'Mild', nameVi: 'Ôn Hòa', up: 'spa', down: 'def' },
  { id: 'quiet', nameEn: 'Quiet', nameVi: 'Trầm Lặng', up: 'spa', down: 'spe' },
  { id: 'bashful', nameEn: 'Bashful', nameVi: 'E Thẹn', up: null, down: null },
  { id: 'rash', nameEn: 'Rash', nameVi: 'Bốc Đồng', up: 'spa', down: 'spd' },
  { id: 'calm', nameEn: 'Calm', nameVi: 'Điềm Tĩnh', up: 'spd', down: 'atk' },
  { id: 'gentle', nameEn: 'Gentle', nameVi: 'Dịu Dàng', up: 'spd', down: 'def' },
  { id: 'sassy', nameEn: 'Sassy', nameVi: 'Kiêu Ngạo', up: 'spd', down: 'spe' },
  { id: 'careful', nameEn: 'Careful', nameVi: 'Cẩn Trọng', up: 'spd', down: 'spa' },
  { id: 'quirky', nameEn: 'Quirky', nameVi: 'Kỳ Quặc', up: null, down: null },
];
const NATURE_BY_ID = new Map(POKEMON_NATURES.map((n) => [n.id, n]));
const ACTIVE_NATURES = POKEMON_NATURES.filter((n) => n.up && n.down);

function resolvePortalNature(m) {
  const raw = typeof m?.nature === 'string' ? m.nature.trim().toLowerCase() : '';
  if (raw && NATURE_BY_ID.has(raw)) return { ...NATURE_BY_ID.get(raw), fromServer: true };
  const seed = String(m?.uid || m?.dexId || m?.id || '1');
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const pool = ACTIVE_NATURES.length ? ACTIVE_NATURES : POKEMON_NATURES;
  return { ...pool[h % pool.length], fromServer: false };
}

// 6 chỉ số thật của 1 Pokémon (đã tính tính cách), dùng chung cho trang chi tiết và chợ. w: độ dài thanh (%), HP chia 4 cho cùng cỡ.
function monStatView(m, nat = resolvePortalNature(m)) {
  if (!m?.stats) return null;
  const mul = (k) => (nat.fromServer ? 1 : (nat.up === k ? 1.1 : (nat.down === k ? 0.9 : 1)));
  const rows = STAT_ROWS.map(([k, label]) => {
    const val = Math.max(1, Math.round(n0(m.stats[k]) * mul(k)));
    return { k, label, val, bar: k === 'hp' ? val / 4 : val, up: nat.up === k && nat.down !== k, down: nat.down === k && nat.up !== k };
  });
  const max = Math.max(...rows.map((r) => r.bar), 1);
  return { nat, total: rows.reduce((s, r) => s + r.val, 0), rows: rows.map((r) => ({ ...r, w: Math.min(100, (r.bar / max) * 100) })) };
}

// Chiêu được đổi lại MIỄN PHÍ (0 thẻ): chiêu đã từng mở bằng thẻ hoặc chiêu gốc đã bị thay trên Pokémon này.
function getFreeSwapMoveSet(m) {
  const out = new Set();
  if (Array.isArray(m?.unlockedMoves)) {
    for (const raw of m.unlockedMoves) {
      const id = String(raw || '').trim().toLowerCase();
      if (id) out.add(id);
    }
  }
  const ov = m?.moveOverrides;
  if (ov && typeof ov === 'object' && !Array.isArray(ov)) {
    for (const [k, v] of Object.entries(ov)) {
      const kk = String(k || '').trim().toLowerCase();
      const vv = String(v || '').trim().toLowerCase();
      if (kk) out.add(kk);
      if (vv) out.add(vv);
    }
  }
  // Lịch sử đổi chiêu trước dung hợp không được mở chiêu ngoài kho của dạng hiện tại.
  if (PORTAL_FUSION_RECIPES.some((r) => r.formKey === String(m?.formKey || '').toLowerCase())) {
    const legal = new Set(Array.isArray(m?.moveLibrary) ? m.moveLibrary : []);
    for (const id of out) if (!legal.has(id)) out.delete(id);
  }
  return out;
}

// Thư viện chiêu riêng của loài (đã gộp cả chuỗi tiến hoá + chiêu đã mở bằng thẻ / chiêu gốc bị thay).
// Chỉ chiêu tấn công (có sức mạnh), không phải Bí kíp và chưa nằm trong bộ chiêu hiện tại.
function getMoveLibraryForMon(m) {
  const freeSet = getFreeSwapMoveSet(m);
  const current = new Set([
    ...(Array.isArray(m?.moves) ? m.moves.map((mv) => String(mv?.id || '').toLowerCase()) : []),
    ...(Array.isArray(m?.tactical) ? m.tactical.map((mv) => String(mv?.id || '').toLowerCase()) : []),
  ]);
  const pool = [...(Array.isArray(m?.moveLibrary) ? m.moveLibrary : []), ...freeSet];
  return [...new Set(pool.map((id) => String(id || '').trim().toLowerCase()))]
    .filter((id) => id && (!BIKIP[id] || (m.formRegularMoves || []).includes(id)) && !current.has(id) && Number(MOVE_FX[id]?.p) > 0)
    .sort((a, b) => (Number(freeSet.has(b)) - Number(freeSet.has(a))) || ((Number(MOVE_FX[b]?.p) || 0) - (Number(MOVE_FX[a]?.p) || 0)));
}

function getLockedMoveSetForMon(m) {
  const out = new Set();
  if (Array.isArray(m?.lockedMoves)) {
    for (const id of m.lockedMoves) {
      const k = String(id || '').trim().toLowerCase();
      if (k) out.add(k);
    }
    return out;
  }
  const cap = Number(m?.movePowerCap);
  if (cap > 0 && Array.isArray(m?.moveLibrary)) {
    const isPika = Number(m?.dexId) === 25;
    for (const raw of m.moveLibrary) {
      const id = String(raw || '').trim().toLowerCase();
      if (!id || (BIKIP[id] && !(m.formRegularMoves || []).includes(id)) || (isPika && id === 'iron-tail')) continue;
      if ((Number(MOVE_FX[id]?.p) || 0) > cap) out.add(id);
    }
  }
  return out;
}

// Đặc tính ẩn của cá thể (ô 'h', loài có ô ẩn và đang dùng đúng đặc tính ẩn đó).
function isHiddenAbilityOf(dexId, formKey, abilitySlot, ab) {
  if (abilitySlot !== 'h' || !ab?.id || !ABILITIES_API?.getAbilityPool) return false;
  const pool = ABILITIES_API.getAbilityPool(Number(dexId) || 0, formKey || null, null);
  return Boolean(pool && pool[2] && pool[2] === ab.id);
}

// abilitySlot: ô đặc tính của cá thể (0 | 1 | 'h'); mỗi con cùng loài có thể có đặc tính khác nhau.
function resolveMonAbility(dexId, formKey = null, fallback = null, abilitySlot = null) {
  const id = Number(dexId) || 0;
  const ab = id && ABILITIES_API?.resolve ? ABILITIES_API.resolve(id, formKey || null, null, abilitySlot) : null;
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
  const normalFx = !isReward && !isTactical ? fx?.normal : null;
  const tags = [];
  const pushTag = (tg) => {
    const s = String(tg || '').trim();
    if (s && !tags.includes(s)) tags.push(s);
  };
  if (isReward) pushTag('Bí kíp');
  else if (isTactical) pushTag('Hỗ trợ');

  const baseTags = isReward
    ? (bk?.tags?.length ? bk.tags : fx?.tags || [])
    : (isTactical && fx?.tags?.length ? fx.tags : (mv?.tags?.length ? mv.tags : normalFx?.tags || fx?.tags || []));
  for (const tg of baseTags) if (isReward || tg !== 'Bí kíp') pushTag(tg);

  const cd = Number(isReward ? (bk?.cd || fx?.cd || mv?.cd) : (isTactical ? (fx?.cd || mv?.cd) : (mv?.cd || normalFx?.cd || fx?.cd))) || 0;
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

  const fallbackPower = isTactical ? 0 : Number(mv?.power || (isReward ? bk?.p : fx?.p)) || 0;
  const fallbackType = String(mv?.type || (isReward ? bk?.t : fx?.t) || '');
  return {
    id: rawId,
    // Chiêu hỗ trợ: tên tiếng Anh gốc trong danh mục (hồ sơ cũ còn lưu nhãn tiếng Việt).
    name: (isTactical && fx?.n) || mv?.name || (isReward ? bk?.n : fx?.n) || titleMove(rawId),
    type: fallbackType,
    power: fallbackPower,
    cd,
    tags: tags.slice(0, 6),
    mainText: mainText || 'Chưa có mô tả chi tiết cho chiêu này.',
    altText,
    flavorText,
  };
}

function renderChristmasEvent(profile = null) {
  const event = window.PKM_CHRISTMAS;
  if (!event || !$('noelRewards')) return;
  const saved = profile?.christmasEvent?.id === event.id ? profile.christmasEvent : {};
  const damage = Math.max(0, Number(saved.damage) || 0);
  const claimed = new Set(saved.claimed || []);
  const next = event.ITEMS.find(x => damage < x.damage);
  const now = Date.now();
  $('noelStatus').textContent = now < event.startsAt ? 'Sắp diễn ra · 19–31/12' : now >= event.endsAt ? 'Đã kết thúc · 31/12' : 'Đang diễn ra · đến 31/12';
  $('noelDamage').textContent = `${fmtNum(damage)} sát thương`;
  $('noelNext').textContent = next ? `Còn ${fmtNum(next.damage - damage)} để mở ${next.name}` : 'Đã mở đủ 10 mốc Noel!';
  $('noelProgress').max = event.ITEMS.at(-1).damage;
  $('noelProgress').value = Math.min(damage, event.ITEMS.at(-1).damage);
  if ($('noelBannerProgress')) $('noelBannerProgress').textContent = `${claimed.size}/10 quà`;
  const host = $('noelRewards');
  if (!host.dataset.noelReady) {
    host.innerHTML = event.ITEMS.map((reward, i) => `<article class="noel-reward${i === event.ITEMS.length - 1 ? ' is-final' : ''}" data-noel-card="${reward.dexId}">
      <div class="noel-card-top"><span class="noel-milestone">MỐC ${String(i + 1).padStart(2, '0')}</span><span class="noel-edition">${i === event.ITEMS.length - 1 ? 'HUYỀN ẢO' : 'NOEL 2026'}</span></div>
      <div class="noel-model" data-noel-model="${reward.dexId}" data-render-state="waiting" tabindex="0" role="img" aria-label="${esc(reward.name)} 3D. Kéo ngang hoặc dùng phím mũi tên để xoay.">
        <img src="${esc(reward.thumb)}" alt="" loading="lazy" width="240" height="150">
        <span class="noel-model-loading">Đang tải 3D…</span>
      </div>
      <div class="noel-card-info"><h3 title="${esc(reward.name)}">${esc(reward.name)}</h3><span class="noel-form-label">Phiên bản Noel · Có thể chiến đấu</span>
      <strong class="noel-target">${fmtNum(reward.damage)} <small>sát thương</small></strong><span class="noel-reward-state"></span></div>
    </article>`).join('');
    host.dataset.noelReady = event.id;
    void import('./christmas-3d.js?v=20261220lite1').then(module => module.mountChristmasModels(host, event.ITEMS)).catch(() => {
      host.querySelectorAll('.noel-model-loading').forEach(el => { el.textContent = 'Xem ảnh Pokémon'; });
    });
  }
  for (const reward of event.ITEMS) {
    const card = host.querySelector(`[data-noel-card="${reward.dexId}"]`);
    if (!card) continue;
    const received = claimed.has(reward.formKey);
    const ready = damage >= reward.damage;
    card.classList.toggle('is-claimed', received);
    card.classList.toggle('is-ready', ready && !received);
    card.querySelector('.noel-reward-state').textContent = received ? 'Đã nhận quà' : ready ? 'Đã đạt · chờ chỗ trống' : 'Chưa đạt mốc';
  }
}

function monArt(m) {
  const { src, fallback, attrs } = monArtUrl(m);
  if (fallback) {
    return `src="${esc(src)}" onerror="this.onerror=null;this.src='${fallback}'"${attrs}`;
  }
  return `src="${esc(src)}"${attrs}`;
}
const preloadedArtUrls = new Set();
function monArtUrl(m) {
  const ver = window.PKM_PORTAL_VERSION ? `?v=${encodeURIComponent(window.PKM_PORTAL_VERSION)}` : '';
  const withVer = (u) => (ver && u && !String(u).includes('?')) ? `${u}${ver}` : u;
  const noel = window.PKM_CHRISTMAS?.ITEMS?.find(x => x.formKey === m?.formKey);
  if (noel) return { src: withVer(noel.thumb), fallback: '', attrs: ` data-noel-portrait="${noel.dexId}"` };
  const rxForm = m?.formKey && ROCKET_SHADOW?.getByForm?.(m.formKey);
  if (rxForm) {
    return {
      src: withVer(rxForm.thumb),
      fallback: thumb3dUrl(rxForm.dexId, null, false) || NO_ART,
      attrs: '',
    };
  }
  return { src: thumb3dUrl(m.dexId, m.formKey, Boolean(m.isShiny)) || NO_ART, fallback: '', attrs: '' };
}
function preloadMonArts(mons) {
  if (!Array.isArray(mons) || !mons.length || preloadedArtUrls.size >= 250 || document.hidden || navigator.connection?.saveData) return;
  const queue = [];
  for (const m of mons) {
    if (!m) continue;
    const { src } = monArtUrl(m);
    if (!src || preloadedArtUrls.has(src)) continue;
    preloadedArtUrls.add(src);
    queue.push(src);
    if (queue.length >= 6 || preloadedArtUrls.size >= 250) break;
  }
  const loadBatch = (urls) => {
    for (const u of urls) {
      const im = new Image();
      im.decoding = 'async';
      im.fetchPriority = 'low';
      im.src = u;
    }
  };
  // Visible cards load their own images; warm a few thumbnails only when the page is idle.
  const run = () => { if (!document.hidden) loadBatch(queue); };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 1000);
}
// Hộp xác nhận theo giao diện game (thay window.confirm: trình duyệt tự chèn tên trang web, không chỉnh được).
// rows: [[nhãn, giá trị]...]. Trả true nếu bấm đồng ý; đóng / Huỷ / đổi tài khoản giữa chừng → false.
function askConfirm({ img = '', title, rows = [], html = '', note = '', ok = 'Đồng ý', danger = false }) {
  let dlg = $('confirmDialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'confirmDialog';
    dlg.className = 'detail confirm-dialog';
    dlg.setAttribute('aria-labelledby', 'confirmTitle');
    document.body.appendChild(dlg);
  }
  if (dlg.open) return Promise.resolve(false);
  const who = myId;
  dlg.innerHTML = `
    ${img ? `<div class="cf-stage"><img ${img} alt=""></div>` : ''}
    <h3 id="confirmTitle">${esc(title)}</h3>
    ${rows.length ? `<dl class="cf-rows">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${html}
    ${note ? `<p class="cf-note">${esc(note)}</p>` : ''}
    <div class="cf-btns">
      <button type="button" class="ghost" data-cf="no">Huỷ</button>
      <button type="button" class="primary${danger ? ' is-danger' : ''}" data-cf="yes">${esc(ok)}</button>
    </div>`;
  return new Promise((resolve) => {
    let yes = false;
    dlg.onclick = (e) => {
      const b = e.target.closest('[data-cf]');
      if (!b && e.target !== dlg) return;
      yes = b?.dataset.cf === 'yes';
      dlg.close();
    };
    dlg.addEventListener('close', () => resolve(yes && who === myId), { once: true });
    dlg.showModal();
  });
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
  document.documentElement.classList.remove('is-boot');
  document.body.classList.toggle('is-hub-home', view === 'viewProfile' && activeProfileTab === 'home');
  if ($('coinBadge')) $('coinBadge').hidden = view !== 'viewProfile';
  if ($('noticeWrap')) $('noticeWrap').hidden = view !== 'viewProfile' || !$('noticeWrap').dataset.ready;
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
// Supabase chỉ nhận 5 tin trạng thái / 30 giây cho mỗi lần nối kênh; quá mức là máy chủ ĐÓNG HẲN kênh và thư viện không tự nối lại
// (lỗi ClientPresenceRateLimitReached, 2026-12-30: đổi tab nhanh là dính). Vì vậy: gộp tin, giữ tối đa 4 tin / 31 giây
// (chừa 1 cho untrack lúc rời trang), và kênh bị đóng thì tự mở lại. Chỉ là tin chạy ngầm, không chặn thao tác nào trên web.
const PRESENCE_SETTLE_MS = 2000;
const PRESENCE_WINDOW_MS = 31000;
const PRESENCE_MAX_SENDS = 4;
const PRESENCE_REOPEN_MS = [3000, 8000, 20000, 60000];
const onlineKey = crypto.randomUUID();
let onlineChannel = null;
let onlineSubscribed = false;
let onlineLastTrackKey = '';
let onlineSendTimer = 0;
let onlineSentAt = [];
let onlineJoinedAt = 0;
let onlineReopenTimer = 0;
let onlineReopens = 0;
const onlinePresenceState = { tiktokId: '', displayName: '', tab: 'auth', since: new Date().toISOString() };

function syncOnlinePresence(patch) {
  if ('tiktokId' in patch) onlinePresenceState.tiktokId = String(patch.tiktokId || '');
  if ('displayName' in patch) onlinePresenceState.displayName = String(patch.displayName || '');
  if ('tab' in patch) onlinePresenceState.tab = String(patch.tab || 'home');
  scheduleOnlinePresence(PRESENCE_SETTLE_MS);
}

function scheduleOnlinePresence(delay) {
  clearTimeout(onlineSendTimer);
  onlineSendTimer = setTimeout(sendOnlinePresence, delay);
}

function sendOnlinePresence() {
  clearTimeout(onlineSendTimer);
  if (!onlineSubscribed) return; // nối xong kênh sẽ gửi trạng thái mới nhất
  const payload = {
    viewerId,
    since: onlinePresenceState.since,
    tab: onlinePresenceState.tab || 'home',
  };
  if (onlinePresenceState.tiktokId) payload.tiktokId = onlinePresenceState.tiktokId;
  if (onlinePresenceState.displayName) payload.displayName = onlinePresenceState.displayName;
  const key = `${payload.tiktokId || ''}|${payload.displayName || ''}|${payload.tab}`;
  if (key === onlineLastTrackKey) return;
  const now = performance.now();
  onlineSentAt = onlineSentAt.filter((at) => now - at < PRESENCE_WINDOW_MS);
  if (onlineSentAt.length >= PRESENCE_MAX_SENDS) {
    scheduleOnlinePresence(onlineSentAt[0] + PRESENCE_WINDOW_MS - now + 50);
    return;
  }
  onlineSentAt.push(now);
  onlineLastTrackKey = key;
  void onlineChannel.track(payload);
}

function openOnlineChannel() {
  const chan = sb.channel('portal-online-v1', { config: { presence: { key: onlineKey } } });
  onlineChannel = chan;
  chan
    .on('presence', { event: 'sync' }, () => {
      const viewers = new Set();
      for (const entries of Object.values(chan.presenceState())) {
        for (const entry of entries) if (entry.viewerId) viewers.add(entry.viewerId);
      }
      $('onlineCount').textContent = $('homeOnline').textContent = String(viewers.size);
      $('homeOnline').parentElement.hidden = false;
      $('onlineBadge').classList.add('is-connected');
    })
    .on('broadcast', { event: 'portal_update' }, () => {
      // Luôn xác minh lại với version.json (có giới hạn tần suất) để tránh bị ép tải lại giả.
      window.PKM_CHECK_UPDATE?.(false);
    })
    .on('broadcast', { event: 'notice' }, () => pingNotices()) // chủ dự án vừa gửi thông báo
    .subscribe((status) => {
      if (chan !== onlineChannel) return;
      if (status === 'SUBSCRIBED') {
        onlineSubscribed = true;
        onlineJoinedAt = performance.now();
        onlineSentAt = []; // mỗi lần nối kênh có hạn mức mới
        onlineLastTrackKey = '';
        sendOnlinePresence();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onlineSubscribed = false; // thư viện tự nối lại
        $('onlineCount').textContent = '—'; $('homeOnline').parentElement.hidden = true;
        $('onlineBadge').classList.remove('is-connected');
      } else if (status === 'CLOSED') {
        onlineSubscribed = false; // máy chủ đóng kênh: phải tự mở kênh mới
        reopenOnlineChannel();
      }
    });
}

function reopenOnlineChannel() {
  if (onlineReopenTimer) return;
  if (onlineJoinedAt && performance.now() - onlineJoinedAt > 60000) onlineReopens = 0;
  onlineJoinedAt = 0;
  const wait = PRESENCE_REOPEN_MS[Math.min(onlineReopens, PRESENCE_REOPEN_MS.length - 1)];
  onlineReopens += 1;
  onlineReopenTimer = setTimeout(() => {
    onlineReopenTimer = 0;
    openOnlineChannel();
  }, wait + Math.random() * 2000);
}

openOnlineChannel();
window.addEventListener('pagehide', () => {
  if (!onlineSubscribed || !onlineLastTrackKey) return;
  onlineLastTrackKey = '';
  void onlineChannel.untrack();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) sendOnlinePresence();
});
let channel = null;
let pollTimer = null;
let lastProfile = null;
let lastProfileStamp = '';
let lastProfileId = '';
let myId = '';
let myUserId = '';
let boardTimer = null;
let lastBoard = null;
let activePeerId = '';
let peerProfileSeq = 0;
let boardReturnScrollY = 0;
const PEER_PROFILE_TTL_MS = 30000;
const peerProfileCache = new Map();
let boxFilter = 'all';
let boxQuery = '';
let boxType = 'all';
let boxSort = 'default';
let bkFilter = 'all';
let activeProfileTab = 'home';
let activeMeTab = 'team';
let renderedBoxUids = [];
const BOX_COUNT = 8;
const BOX_SIZE = 16;
const BOX_DEFAULT_UNLOCKED = 2;
const MAX_STORAGE_SLOT = 6 + BOX_COUNT * BOX_SIZE;
const BONUS_BOX_UNLOCKED_BY_TID = Object.freeze({
  'maiyeupkm.minnhat07_1311': 7,
  'maiyeupkm..minnhat': 7,
});
// Số Box đang mở (máy live gửi trong boxMeta.unlocked; bản cũ chưa có thì mặc định 2, Box đã có Pokémon luôn tính là mở).
let boxUnlockedNow = BOX_DEFAULT_UNLOCKED;
function computeBoxUnlocked(d) {
  const fromServer = Math.floor(Number(d?.boxMeta?.unlocked) || 0);
  const tid = String(myId || '').trim().replace(/^@+/, '').toLowerCase();
  const bonus = Number(BONUS_BOX_UNLOCKED_BY_TID[tid]) || 0;
  let used = 0;
  for (const m of (Array.isArray(d?.box) ? d.box : [])) {
    const idx = Number(m?.slot) - BOX_START;
    if (idx >= 0) used = Math.max(used, Math.floor(idx / BOX_SIZE) + 1);
  }
  return Math.max(1, Math.min(BOX_COUNT, Math.max(fromServer || BOX_DEFAULT_UNLOCKED, used, bonus)));
}
const BOX_START = 7;
const boxInView = () => activeProfileTab === 'team' && activeMeTab === 'box';
// Pokémon của tôi đang rao trên chợ. Tải chợ thì lấy luôn từ đó; chưa mở chợ thì chỉ hỏi máy chủ khi đang xem Hộp chứa
// hoặc kho gần đầy (~2 KB, 60 giây/lần).
const STALL_MAX = 12; // số gian hàng tối đa mỗi người (market_list)
const STALL_RECHECK_MS = 60000;
const myStalls = { id: '', at: 0, busy: false, rows: [] }; // rows: [{ id, expiresAt, dexId, formKey, isShiny, name }]
const myStallsNow = () => (myId && lastProfileId === myId && myStalls.id === myId ? myStalls.rows : []);
function setMyStalls(list) {
  const rows = list.map((l) => ({ id: l.id, expiresAt: l.expiresAt, dexId: l.dexId, formKey: l.formKey || null, isShiny: Boolean(l.isShiny), name: l.name || 'Pokémon' }))
    .sort((a, b) => a.expiresAt - b.expiresAt || String(a.id).localeCompare(String(b.id))); // thứ tự cố định để dấu trong Box không nhảy ô
  const same = JSON.stringify(myStallsNow()) === JSON.stringify(rows);
  Object.assign(myStalls, { id: myId, at: Date.now(), rows });
  if (same || !lastProfile || lastProfileId !== myId) return;
  renderHome(lastProfile);
  if ($('tabTeam')?.hidden === false) renderTeamTab(lastProfile);
  else profileDirty.team = true;
}
async function loadMyStalls(d) {
  if (!sb || !myId || lastProfileId !== myId || myStalls.busy) return;
  if (myStalls.id === myId && Date.now() - myStalls.at < STALL_RECHECK_MS) return;
  if (!boxInView() && storageOf(d).free > STALL_MAX + STORAGE_LOW_SLOTS) return; // còn rộng chỗ: có đăng đủ 12 gian hàng cũng chưa gần đầy
  const id = myId;
  myStalls.busy = true;
  try {
    const { data, error } = await sb.from('market_listings').select('id,expires_at,snapshot->dexId,snapshot->formKey,snapshot->isShiny,snapshot->name')
      .eq('seller_tid', id).eq('kind', 'pokemon').eq('status', 'active');
    if (!error && id === myId) setMyStalls((data || []).map((r) => ({ ...r, expiresAt: Date.parse(r.expires_at || '') || 0 })));
  } catch { /* mất mạng: lần vẽ hồ sơ sau hỏi lại */ } finally { myStalls.busy = false; }
}
// Sức chứa = Túi 6 ô + các Box đang mở. Pokémon ở giải, trên chợ, đi khảo sát hoặc giữ Gym vẫn giữ ô, để lúc trở về luôn có chỗ
// (cùng luật với storageOf trong live-bridge/live-hub.mjs và prof_has_room trong supabase/portal-state.sql).
// room = số ô đang trống thật trong Túi và Box.
const STORAGE_LOW_SLOTS = 3;
function storageOf(d) {
  const max = BOX_START - 1 + computeBoxUnlocked(d) * BOX_SIZE;
  const here = (d?.team || []).filter(Boolean).length + (d?.box || []).filter(Boolean).length;
  const size = (list) => (list || []).filter(Boolean).length;
  const [cup, research, gym, gymBack] = [d?.cup?.mons, d?.research?.mons, d?.gym?.mons, d?.gym?.back].map(size);
  const stalls = myStallsNow();
  const used = here + cup + research + gym + gymBack + stalls.length;
  const free = Math.max(0, max - used);
  return {
    used, max, free, cup, research, gym, gymBack, market: stalls.length, room: Math.max(0, max - here),
    expired: stalls.filter((l) => l.expiresAt <= Date.now()).length,
    full: free === 0, low: free > 0 && free <= STORAGE_LOW_SLOTS,
  };
}
// Pokémon ở nơi khác mà vẫn giữ ô, hiện mờ trong các ô trống đầu tiên của Box (lúc về chúng cũng vào ô trống đầu tiên).
const AWAY_TAGS = {
  cup: ['Champions', 'đang ở giải Champions'],
  market: ['Trên chợ', 'đang bán trên chợ'],
  research: ['Khảo sát', 'đang đi khảo sát'],
  gym: ['Giữ Gym', 'đang giữ Gym'],
  back: ['Chờ về', 'đang chờ trở về'],
};
function awaySlots(d) {
  const tag = (list, kind) => (list || []).filter(Boolean).map((m) => ({ m, kind }));
  const away = [
    ...tag(d?.cup?.mons, d?.cup?.out ? 'back' : 'cup'),
    ...myStallsNow().map((m) => ({ m, kind: m.expiresAt <= Date.now() ? 'back' : 'market' })),
    ...tag(d?.research?.mons, 'research'),
    ...tag(d?.gym?.mons, 'gym'),
    ...tag(d?.gym?.back, 'back'),
  ];
  const taken = new Set((d?.box || []).filter(Boolean).map((m) => Number(m.slot)));
  const end = BOX_START + computeBoxUnlocked(d) * BOX_SIZE;
  const slots = new Map(); // ô → { m, kind }
  for (let s = BOX_START; s < end && slots.size < away.length; s += 1) if (!taken.has(s)) slots.set(s, away[slots.size]);
  return slots;
}
// Dòng giải thích dưới cảnh báo kho: con nào đang giữ ô ở nơi khác, con nào đang chờ ô trống để về.
function storageAwayText(d, st) {
  const cupBack = d?.cup?.out ? st.cup : 0; // giải xong (hoặc bị loại) mà chưa có chỗ về
  const lack = cupBack + st.expired + st.gymBack - st.room;
  const waiting = lack > 0;
  const away = [
    [st.cup - (waiting ? cupBack : 0), 'con ở giải Champions'],
    [st.market - (waiting ? st.expired : 0), 'con trên chợ'],
    [st.research, 'con đi khảo sát'],
    [st.gym + (waiting ? 0 : st.gymBack), 'con giữ Gym'],
  ];
  const back = [[cupBack, 'Pokémon từ giải'], [st.expired, 'Pokémon hết hạn bán ở chợ'], [st.gymBack, 'Pokémon từ Gym']];
  const say = (list) => list.filter(([n]) => n > 0).map(([n, t]) => `${n} ${t}`).join(', ').replace(/, ([^,]*)$/, ' và $1');
  return [
    waiting ? `${say(back)} đang chờ về, dọn ${lack} ô trống để nhận.` : '',
    say(away) ? `Đã tính cả ${say(away)}: chúng vẫn giữ ô để lúc về luôn có chỗ.` : '',
  ].filter(Boolean).join(' ');
}
function renderStorageWarn(d) {
  const el = $('storageWarn');
  if (!el) return;
  const st = d ? storageOf(d) : null;
  el.hidden = !(st?.full || st?.low);
  if (el.hidden) { el.innerHTML = ''; return; }
  el.classList.toggle('is-low', st.low);
  const canExpand = computeBoxUnlocked(d) < BOX_COUNT;
  const away = storageAwayText(d, st);
  el.innerHTML = `
    <div class="storage-warn-text">
      <strong>${st.full ? `KHO ĐẦY ${st.used}/${st.max}` : `Kho sắp đầy: còn ${st.free} ô (${st.used}/${st.max})`}</strong>
      <span>${st.full ? `Dọn ít nhất ${st.used - st.max + 1} ô thì mới ném được bóng bắt Boss trên live.` : 'Khi kho đầy, bạn sẽ không ném được bóng bắt Boss trên live.'}</span>
      ${away ? `<span>${esc(away)}</span>` : ''}
    </div>
    <div class="storage-warn-actions">
      <button type="button" class="fchip" data-storage-release>Bỏ bớt PKM</button>
      ${canExpand ? '<button type="button" class="fchip on" data-open-shop-item="expand_box">Mở thêm Box</button>' : ''}
    </div>`;
}
let activeBoxTab = 1; // 1..8 hoặc 'all'
let swapMode = false;
let releaseMode = false;
let swapSource = null; // { slot, label }
let swapBusy = false;
let releaseBusy = false;
let swapStatusTimer = null;

// Trang chủ: 1 Pokémon người chơi chọn đứng trên sân nhà (nhớ trên máy đang dùng). Chưa chọn, hoặc con đó
// không còn trong Túi/Box, thì hiện con đang ra sân. Màu và sân theo hệ của con đang hiện.
// [màu sáng, vừa, đậm]; ảnh sân: assets/home/san/<hệ>.webp; kiểu dáng: home.css
const HOME_TONES = {
  normal: ['#f0d6a8', '#9a7440', '#3d2a12'], fire: ['#ff9355', '#d94e16', '#6e1d08'], water: ['#5fb0ff', '#1f66cf', '#0b2f73'],
  electric: ['#ffd93b', '#b57f00', '#553a00'], grass: ['#7ed348', '#358a27', '#123f17'], ice: ['#7fdcf2', '#1583ad', '#0a3d5e'],
  fighting: ['#ff8ba0', '#c62c48', '#5f0f24'], poison: ['#e29bf2', '#9238a8', '#3f124c'], ground: ['#f2bd78', '#a8652a', '#4a280c'],
  flying: ['#a8ccff', '#4675c4', '#183264'], psychic: ['#ff9dc2', '#c9346c', '#5a1032'], bug: ['#c9dc4e', '#6c8512', '#2d3a08'],
  rock: ['#dcc488', '#86703a', '#3a2f14'], ghost: ['#c39cf7', '#6f3fbd', '#2d1558'], dragon: ['#9fa8ff', '#4a52cf', '#1f2173'],
  dark: ['#b3abc4', '#554a70', '#1f1930'], steel: ['#a5d4de', '#3a7889', '#133644'], fairy: ['#ffb0e4', '#c24aa3', '#541a48'],
};
const homeArt = new Set(); // ảnh lớn đã tải xong (thumbs-3d/lon/*.avif) → vẽ lại không nháy
const homeMonKey = () => `pkm_home_mon_${myId}`;
const homeMons = (d) => [...(d?.team || []), ...(d?.box || [])].filter(Boolean);
function homeMon(d) {
  const all = homeMons(d);
  const picked = storeGet(homeMonKey());
  return (picked && all.find((m) => m.uid === picked)) || (d?.team || []).find((m) => m && n0(m.slot) - 1 === n0(d.activeSlot)) || all[0];
}
let homeSeq = 0;
function renderHome(d) {
  const st = storageOf(d);
  $('homeGoText').textContent = st.full ? `Kho đầy ${st.used}/${st.max}` : 'Đội hình';
  $('homeGo').classList.toggle('is-full', st.full);
  $('homeBalls').style.setProperty('--n', String(Math.min(6, (d?.team || []).filter(Boolean).length)));
  const mon = homeMon(d);
  const home = $('tabHome');
  const key = mon ? JSON.stringify([mon.uid, mon.dexId, mon.formKey, mon.isShiny, mon.types]) : '-';
  if (home.dataset.mon === key) return;
  home.dataset.mon = key;
  home.classList.remove('is-in');
  const seq = ++homeSeq;
  const type = HOME_TONES[String(mon?.types?.[0] || '').toLowerCase()] ? String(mon.types[0]).toLowerCase() : 'water';
  const [sang, vua, dam] = HOME_TONES[type];
  const san = new URL(`assets/home/san/${type}.webp`, document.baseURI).href;
  for (const [k, v] of Object.entries({ sang, vua, dam, san: `url("${san}")` })) document.body.style.setProperty(`--h-${k}`, v);
  $('homeMon').classList.toggle('is-none', !mon);
  $('homeMon').disabled = $('homePickOpen').hidden = !mon;
  $('homeNew').hidden = Boolean(mon);
  const el = $('homeMonImg');
  const show = (src) => {
    if (seq !== homeSeq) return;
    if (src) el.src = src;
    home.classList.add('is-in', 'is-new'); // is-new: diễn cảnh bước ra bệ 1 lần, quay lại trang chủ thì đứng sẵn
    warmHome();
  };
  if (!mon) { show('assets/shop/poke-ball.svg'); return; }
  // Ảnh lớn cắt sát nên đứng đúng trên bệ. Chưa có ảnh lớn, mạng chậm hoặc máy cũ không đọc được AVIF thì dùng ảnh nhỏ.
  const small = monArtUrl(mon).src;
  const big = thumb3dUrl(mon.dexId, mon.formKey, Boolean(mon.isShiny)).replace(/^thumbs-3d\/(.*)\.webp/, 'thumbs-3d/lon/$1.avif') || small;
  if (homeArt.has(big)) { show(big); return; }
  const img = new Image();
  img.onload = () => { homeArt.add(big); show(big); };
  img.onerror = () => show(small);
  img.src = big;
  setTimeout(() => { if (!homeArt.has(big)) show(small); }, 1500);
}
// Bảng chọn Pokémon đứng ở trang chủ: cả Túi lẫn Box, bấm là đổi ngay
document.querySelectorAll('[data-home-pick]').forEach((b) => b.addEventListener('click', () => {
  const now = homeMon(lastProfile);
  if (!now) return;
  $('homePickGrid').innerHTML = homeMons(lastProfile).map((m) => `<button type="button" data-home-mon="${esc(m.uid)}"${m === now ? ' class="is-on"' : ''} title="${esc(m.name)} · Lv.${n0(m.level)}"><img loading="lazy" decoding="async" ${monArt(m)} alt="${esc(m.name)}" draggable="false"></button>`).join('');
  $('homePick').showModal();
  $('homePickGrid').querySelector('.is-on')?.scrollIntoView({ block: 'center' });
}));
$('homePick').addEventListener('click', (e) => {
  const uid = e.target.closest('[data-home-mon]')?.dataset.homeMon;
  if (uid) { storeSet(homeMonKey(), uid); renderHome(lastProfile); }
  if (uid || e.target === $('homePick') || e.target.closest('.hm-close')) $('homePick').close();
});
$('homeMonImg').addEventListener('animationend', () => $('tabHome').classList.remove('is-new'));
$('homeBall').addEventListener('click', () => $('homeMenu').showModal());
$('homeMenu').addEventListener('click', (e) => {
  if (e.target === $('homeMenu') || e.target.closest('button')) $('homeMenu').close();
}, true); // đóng bảng trước, rồi mục vừa bấm mới mở
document.querySelector('[data-home-logout]').addEventListener('click', () => $('btnLogout').click());

// ---- Vào mục không khựng. Lần đầu mở một mục, máy phải dựng thẻ, giải nén ảnh và dịch hiệu ứng cho card đồ họa: đứng hình 0,1-0,3 giây.
// Nên lúc trang chủ đứng yên, từng mục được vẽ trước ngay dưới sân nhà (sân che kín; .is-warm trong home.css). Phần này không hỏi máy chủ.
const HOME_WARM = {
  team: ['tabTeam', () => flushDirtyTab('team')],
  bag: ['tabBag', () => refreshBag()],
  shop: ['tabShop', () => renderShop()],
  board: ['tabBoard', () => renderBoard(lastBoard)],
  me: ['tabMe', () => flushDirtyTab('me')],
  bikip: ['tabBikip', () => flushDirtyTab('bikip')],
  research: ['tabResearch', () => renderResearch()],
};
const homeWarm = new Map(); // mục → việc vẽ trước đang chạy, null = đã xong
let homeBusyAt = 0; // lần chạm, lần dải sự kiện trượt gần nhất: không vẽ trước đúng lúc đó
let homeWarmTimer = 0;
let homeEnter = 0;
const homeWait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const homeFrames = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ok()); f(); });
const atHome = () => document.body.classList.contains('is-hub-home');
const warmOff = (el) => { el.classList.remove('is-warm'); el.inert = false; }; // về lại chỗ thường
// Vẽ một mục hoặc hộp dưới sân: chờ tranh nền chung và ảnh ở màn đầu, rồi 3 khung hình cho card đồ họa làm xong
async function warmUnder(el, draw) {
  el.classList.add('is-warm');
  el.inert = true;
  try {
    draw?.();
    const imgs = [...el.querySelectorAll('img')].filter((i) => i.getClientRects().length && i.getBoundingClientRect().top < window.innerHeight);
    const nen = [getComputedStyle(document.body, '::before').backgroundImage, ...[...el.querySelectorAll('[style*="url("]')].map((x) => x.getAttribute('style'))]
      .map((css) => css.match(/url\(["']?([^"')]+)/)?.[1]).filter(Boolean).map((src) => Object.assign(new Image(), { src }));
    await Promise.race([Promise.allSettled([...imgs, ...nen].map((i) => i.decode())), homeWait(1500)]);
    await homeFrames(3);
  } catch (error) { console.warn('vẽ trước không xong', el.id, error); } // mục đó mở ra vẫn vẽ như thường
  warmOff(el);
}
function warmTab(name) {
  if (!homeWarm.has(name)) {
    const [id, draw] = HOME_WARM[name];
    $(id).hidden = false;
    homeWarm.set(name, warmUnder($(id), draw).then(() => {
      homeWarm.set(name, null);
      if (activeProfileTab !== name) $(id).hidden = true;
    }));
  }
  return homeWarm.get(name);
}
// Lần lượt từng mục, lúc máy rảnh. Đang chạm, đang trượt, đang mở hộp thì đợi; mạng yếu hoặc đang tiết kiệm dữ liệu thì thôi.
function warmHome(delay = 700) {
  clearTimeout(homeWarmTimer);
  if (navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType)) return;
  document.documentElement.classList.add('is-warmed'); // tranh nền của các mục nằm sẵn dưới sân
  homeWarmTimer = setTimeout(() => (window.requestIdleCallback || setTimeout)(async () => {
    if (!atHome() || !$('tabHome').classList.contains('is-in')) return;
    const name = ['team', 'bag', 'shop', 'board', 'me', 'bikip', 'gym'].find((x) => !homeWarm.has(x) && (x !== 'board' || lastBoard) && (x !== 'gym' || window.PKM_GYM_ON));
    if (!name) return;
    const quiet = performance.now() - homeBusyAt > 600 && !document.hidden && !document.querySelector('dialog[open]');
    if (quiet) {
      if (name === 'gym') { // khung và bản đồ Hội Quán, chưa hỏi dữ liệu
        homeWarm.set(name, null);
        gymUi ||= loadGym();
        await gymUi.then((gym) => gym.prepare(false)).catch(() => { gymUi = null; });
      } else await warmTab(name);
    }
    warmHome(quiet ? 40 : 500);
  }), delay);
}
// Bấm vào mục chưa vẽ xong: trang chủ đứng yên, nút lún xuống, chờ tối đa 350 ms rồi mới sang, để chỉ chuyển cảnh đúng 1 nhịp.
async function enterFromHome(btn, job, go, max = 350) {
  const seq = ++homeEnter;
  if (job && atHome()) {
    btn.classList.add('is-wait');
    await Promise.race([job.catch(() => {}), homeWait(max)]); // hỏng thì cứ vào như thường
    btn.classList.remove('is-wait');
    if (seq !== homeEnter || document.querySelector('dialog[open]')) return; // đã bấm sang chỗ khác
  }
  go();
}
const warmJob = (name) => (HOME_WARM[name] && atHome() ? warmTab(name) : null);
const researchJob = async () => { // Nghiên cứu cần dữ liệu từ máy chủ nên chỉ hỏi khi người chơi đặt chuột (đặt tay) lên nút
  if (!rsState.data) await loadResearchStatus({ silent: true });
  if (rsState.data) await warmJob('research');
};
document.addEventListener('pointerdown', () => { homeBusyAt = performance.now(); }, { capture: true, passive: true });

// Ghi nhớ tab / sub-tab đang mở (URL hash + sessionStorage) để F5 / reload vẫn ở đúng trang đó.
const NAV_STORAGE_KEY = 'pkm_portal_nav_v1';
const PERSIST_PROFILE_TABS = new Set(['home', 'me', 'team', 'bikip', 'shop', 'bag', 'board', 'player', 'topup', 'codex']);
const PERSIST_ME_TABS = new Set(['team', 'box']);
const PERSIST_CX_TABS = new Set(['abilities', 'moves', 'pokedex', 'types', 'guide']);

function readSavedNav() {
  let tab = '';
  let meTab = '';
  let boxTab = '';
  let cx = '';
  let peerId = '';
  const rawHash = String(location.hash || '').replace(/^#/, '').trim();
  if (rawHash && !rawHash.includes('=')) {
    const parts = rawHash.split('/').filter(Boolean);
    if (PERSIST_PROFILE_TABS.has(parts[0])) {
      tab = parts[0];
      if (tab === 'team') {
        if (PERSIST_ME_TABS.has(parts[1])) meTab = parts[1];
        if (meTab === 'box' && parts[2]) {
          boxTab = parts[2] === 'all' ? 'all' : String(Math.max(1, Math.min(BOX_COUNT, Number(parts[2]) || 1)));
        }
      } else if (tab === 'codex' && PERSIST_CX_TABS.has(parts[1])) {
        cx = parts[1];
      } else if (tab === 'player' && parts[1]) {
        try {
          const pid = cleanId(decodeURIComponent(parts[1]));
          if (validId(pid)) peerId = pid;
        } catch { /* ignore */ }
      }
    }
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(NAV_STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (!tab && PERSIST_PROFILE_TABS.has(saved.tab)) tab = saved.tab;
      if (!meTab && PERSIST_ME_TABS.has(saved.meTab)) meTab = saved.meTab;
      if (!boxTab && saved.boxTab != null) {
        boxTab = saved.boxTab === 'all' ? 'all' : String(Math.max(1, Math.min(BOX_COUNT, Number(saved.boxTab) || 1)));
      }
      if (!cx && PERSIST_CX_TABS.has(saved.cxTab)) cx = saved.cxTab;
      if (!peerId && saved.peerId) {
        const pid = cleanId(saved.peerId);
        if (validId(pid)) peerId = pid;
      }
    }
  } catch { /* ignore */ }
  const safeTab = tab === 'player' && !peerId ? 'board' : (PERSIST_PROFILE_TABS.has(tab) ? tab : 'home');
  return {
    tab: safeTab,
    meTab: PERSIST_ME_TABS.has(meTab) ? meTab : 'team',
    boxTab: boxTab === 'all' ? 'all' : Math.max(1, Math.min(BOX_COUNT, Number(boxTab) || 1)),
    cxTab: PERSIST_CX_TABS.has(cx) ? cx : 'abilities',
    peerId,
  };
}

function saveNavState({ guestCodex = false } = {}) {
  let tab = guestCodex
    ? 'codex'
    : (activeProfileTab === 'invoice' ? 'topup' : (PERSIST_PROFILE_TABS.has(activeProfileTab) ? activeProfileTab : 'home'));
  if (tab === 'player' && !validId(activePeerId)) tab = 'board';
  const meTab = PERSIST_ME_TABS.has(activeMeTab) ? activeMeTab : 'team';
  const boxTab = activeBoxTab === 'all' ? 'all' : Math.max(1, Math.min(BOX_COUNT, Number(activeBoxTab) || 1));
  const cx = PERSIST_CX_TABS.has(cxTab) ? cxTab : 'abilities';
  const peerId = tab === 'player' ? activePeerId : '';
  if (!guestCodex) {
    try {
      sessionStorage.setItem(NAV_STORAGE_KEY, JSON.stringify({ tab, meTab, boxTab, cxTab: cx, peerId }));
    } catch { /* ignore */ }
  }
  if (String(location.hash || '').includes('=')) return; // không ghi đè hash OAuth / auth token
  let hash = '';
  if (tab === 'team') {
    hash = meTab === 'box' ? (boxTab === 1 ? '#team/box' : `#team/box/${boxTab}`) : '#team';
  } else if (tab === 'codex') {
    hash = cx === 'abilities' ? '#codex' : `#codex/${cx}`;
  } else if (tab === 'player' && peerId) {
    hash = `#player/${encodeURIComponent(peerId)}`;
  } else if (tab !== 'home') {
    hash = `#${tab}`;
  }
  const wantUrl = `${location.pathname}${location.search}${hash}`;
  if (`${location.pathname}${location.search}${location.hash}` !== wantUrl) {
    try { history.replaceState(null, '', wantUrl); } catch { /* ignore */ }
  }
}

function clearSavedNav() {
  try { sessionStorage.removeItem(NAV_STORAGE_KEY); } catch { /* ignore */ }
  if (location.hash && !String(location.hash).includes('=')) {
    try { history.replaceState(null, '', `${location.pathname}${location.search}`); } catch { /* ignore */ }
  }
}

// ----------------------------------------------------------------------------- điều hướng chính
const ERR_VI = {
  market_limit: 'Bạn đang có tối đa 12 gian hàng — thu hồi bớt rồi đăng tiếp.',
  mon_not_in_box: 'Pokémon không còn trong Box (chỉ bán được Pokémon trong Box).',
  already_listed: 'Pokémon này đang được rao bán.',
  no_shard: 'Không còn mảnh bí kíp để bán (bí kíp đã mở khóa chỉ bán được mảnh thừa).',
  invalid_price: 'Giá phải từ 10 xu trở lên.',
  listing_gone: 'Gian hàng không còn (đã bán, đã thu hồi hoặc hết hạn).',
  own_listing: 'Đây là món bạn đang rao bán — không tự mua được, chỉ thu hồi về kho.',
  market_box_full: 'Kho đã đầy (tính cả Pokémon ở giải, trên chợ và đi khảo sát) — dọn chỗ hoặc mở thêm Box rồi mua.',
  bikip_owned: 'Bạn đã mở khóa bí kíp này rồi.',
  bikip_all_owned: 'Bạn đã mở khóa toàn bộ bí kíp rồi — giữ lại rương nhé!',
  box_full_return: 'Túi và các Box đang mở đã đầy — dọn 1 chỗ trống rồi thu hồi Pokémon.',
  box_locked: 'Box này đang khóa — mua "Mở rộng +1 Box" trong Cửa hàng để mở.',
  box_empty: 'Cả hai ô đều trống.',
  fuse_missing: 'Cần có đủ 2 Pokémon chưa dung hợp trong Túi hoặc Box.',
  move_not_allowed: 'Chiêu này không dùng được hoặc đang bị khóa (cần tiến hóa để mở khóa).',
  moves_original: 'Pokémon đang dùng bộ chiêu gốc.',
  bikip_not_open: 'Bí kíp này chưa mở khóa hoặc không dùng được cho Pokémon này.',
  no_item: 'Bạn đã hết vật phẩm này.',
  mon_gone: 'Không tìm thấy Pokémon này trong Túi hoặc Box.',
  mon_listed: 'Pokémon này đang rao bán trên chợ — hãy thu hồi về trước.',
  invalid_mon: 'Pokémon không hợp lệ.',
  bag_min_two: 'Phải giữ ít nhất 2 Pokémon trong túi để tham gia PvP.',
  pvp_locked: 'Đội hình đang khóa trong trận PvP. Hãy đổi hoặc bỏ Pokémon trong Túi sau khi kết thúc PvP (bạn vẫn thao tác được ở Box).',
  mon_max_level: 'Pokémon này đã Lv.100.',
  rebirth_not_lv100: 'Trùng sinh cần Pokémon đạt Lv.100.',
  rebirth_max_stars: 'Pokémon này đã đạt tối đa ★5 (+25% tổng chỉ số).',
  rebirth_not_final: 'Pokémon chưa tiến hoá cuối — cần dạng tiến hoá cuối + Lv.100 để trùng sinh.',
  rebirth_rocket_blocked: 'Pokémon dạng Rocket Shadow không thể trùng sinh.',
  no_profile: 'Chưa có hồ sơ trong game — hãy vào live chơi trước.',
  checkin_done: 'Hôm nay bạn đã điểm danh rồi.',
  invalid_ball_pref: 'Bóng không hợp lệ, hãy tải lại trang.',
  checkin_closed: 'Hôm nay không có quà điểm danh (sự kiện từ 26/12 đến 05/01).',
  champion_closed: 'Đã khóa đăng ký và đội hình.',
  challenge_squad_size: 'Hãy chọn đủ số Pokémon theo luật phòng.',
  challenge_duplicate: 'Đội hình không được có 2 Pokémon trùng loài.',
  challenge_legendary: 'Đội hình vượt số huyền thoại / huyền ảo phòng cho phép.',
  challenge_rules: 'Luật phòng không hợp lệ, hãy chọn lại.',
  challenge_bet: 'Mức cược không hợp lệ.',
  challenge_self: 'Bạn không thể tự thách đấu chính mình.',
  challenge_no_player: 'Không tìm thấy người chơi có ID này.',
  challenge_busy: 'Bạn đang có 1 phòng thách đấu chưa xong — hãy xong hoặc hủy phòng đó trước.',
  challenge_not_found: 'Phòng không còn nữa (đã hủy hoặc đã đánh xong).',
  challenge_taken: 'Phòng này vừa có người khác vào trước bạn.',
  challenge_private: 'Phòng này chỉ dành cho người được mời.',
  challenge_state: 'Phòng vừa đổi trạng thái — hãy xem lại.',
  challenge_mon_gone: 'Có Pokémon trong đội đã không còn trong Túi / Box — hủy phòng rồi tạo lại.',
  challenge_locked: 'Trận đã bắt đầu trên live, không rút được nữa.',
  gym_not_found: 'Không tìm thấy Gym này.',
  gym_squad_size: 'Hãy chọn đủ 6 Pokémon khác nhau.',
  gym_type: 'Cả 6 Pokémon đều phải mang hệ của Gym này.',
  gym_keep: 'Ngoài 6 con đi đánh Gym, bạn phải còn ít nhất 3 Pokémon khác để chơi live.',
  gym_duplicate: 'Đội hình không được có 2 Pokémon trùng loài.',
  gym_legendary: 'Đội đánh Gym chỉ được có tối đa 1 huyền thoại hoặc huyền ảo.',
  gym_self: 'Bạn đang là chủ Gym này rồi.',
  gym_busy: 'Bạn đang có 1 lượt chờ đánh Gym. Hãy đánh xong hoặc rút lượt đó trước.',
  gym_wait: 'Bạn vừa thua Gym này, hãy chờ hết giờ nghỉ rồi thách đấu lại.',
  gym_gone: 'Lượt đăng ký này không còn nữa.',
  gym_locked: 'Trận đã bắt đầu trên live, không rút được nữa.',
  champion_full: 'Giải đã đủ 32 người đăng ký.',
  no_serum: 'Không còn ống huyết thanh này trong túi.',
  not_enough_serum: 'Cần đủ 10 ống huyết thanh cùng loài để ghép 1 cỗ máy.',
  no_machine: 'Bạn chưa có cỗ máy huyết thanh này trong túi.',
  wrong_species: 'Cỗ máy huyết thanh này không đúng loài Pokémon.',
  already_special_form: 'Pokémon này đã ở dạng đặc biệt, không thể tiêm huyết thanh.',
  shiny_blocked: 'Không thể tiêm huyết thanh lên Pokémon Shiny.',
  rocket_no_mega: 'Pokémon dạng Rocket Shadow không thể Tiến hóa Mega.',
  invalid_serum: 'Loại huyết thanh không hợp lệ.',
  champion_squad_size: 'Hãy chọn đủ 6 Pokémon.',
  champion_min_owned: 'Bạn cần có đủ ít nhất 10 Pokémon trong Túi và Box để đăng ký thi đấu — hãy vào live bắt tiếp hoặc vào Shop / Chợ mua thêm Pokémon!',
  champion_duplicate: 'Đội hình không được có 2 Pokémon trùng loài.',
  champion_legendary: 'Mỗi đội chỉ được 1 huyền thoại hoặc huyền ảo.',
  champion_bag_min: 'Túi phải còn ít nhất 3 Pokémon để chơi live.',
  storage_full: 'Túi và các Box đang mở đã đầy — dọn 1 chỗ trống rồi thử lại.',
  checkin_not_ready: 'Máy chủ chưa sẵn sàng — thử lại sau ít phút.',
  item_locked: 'Vật phẩm này đang tạm khóa.',
  id_taken: 'ID này đã có người đăng ký.',
  market_need_live: 'Tài khoản này chưa vào live chơi lần nào nên chưa mua bán trên chợ được. Vào live chat "vao" để chơi 1 lần là chợ tự mở.',
  market_new_account: 'Tài khoản mới tạo chưa đủ 24 giờ nên chưa được mua bán trên chợ.',
  not_on_live: 'ID TikTok này chưa vào live chơi lần nào. Hãy vào live, chat "vao" để tham gia chơi 1 lần, rồi quay lại tạo tài khoản. Nhớ nhập đúng ID (phần sau dấu @ trong trang cá nhân TikTok, không phải tên hiển thị).',
  invalid_tiktok_id: 'ID TikTok không hợp lệ.',
  already_linked: 'Tài khoản này đã gắn với một ID khác.',
  not_authenticated: 'Phiên đăng nhập đã hết, hãy thử lại.',
  not_linked: 'Tài khoản chưa liên kết với ID TikTok.',
  invalid_slot: 'Vị trí ô không hợp lệ.',
  box_only_swap: 'Máy chủ chưa cập nhật quyền xếp ô Túi — tạm thời chỉ đổi được giữa các Box.',
  invalid_mega_key: 'Dạng Mega không hợp lệ.',
  too_many_pending: 'Bạn vừa làm quá nhiều việc trong lúc tắt live — đợi bật live rồi làm tiếp.',
  not_enough_coins: 'Không đủ xu. Hãy vào Quyên góp để ủng hộ thêm nhé!',
  box_max: 'Bạn đã mở đủ 8/8 Box.',
  invalid_item: 'Vật phẩm không hợp lệ.',
  invalid_qty: 'Số lượng không hợp lệ.',
  mega_already_owned: 'Bạn đang có Đá Mega chưa dùng — dùng hết rồi mới mua thêm.',
  no_move_card: 'Bạn chưa có Thẻ Đổi Chiêu Thức (mua trong Cửa hàng).',
  move_card_required: 'Đổi chiêu cần 1 Thẻ Đổi Chiêu Thức.',
  invalid_move_swap: 'Yêu cầu đổi chiêu không hợp lệ.',
  first_topup_used: 'Bạn đã dùng ưu đãi ủng hộ lần đầu rồi.',
  too_many_orders: 'Bạn vừa tạo quá nhiều mã ủng hộ, vui lòng đợi một lúc.',
  invalid_package: 'Mức ủng hộ không hợp lệ.',
  research_locked: 'Cần sở hữu ít nhất 10 Pokémon hoặc tham gia 2 phiên live để mở Trung tâm nghiên cứu.',
  invalid_area: 'Khu vực khảo sát không hợp lệ.',
  invalid_hours: 'Thời lượng khảo sát không hợp lệ.',
  invalid_team: 'Đội khảo sát không hợp lệ.',
  team_busy: 'Đội này đang thực hiện chuyến khảo sát khác.',
  team2_locked: 'Hoàn thành 10 chuyến khảo sát để mở khóa Đội 2.',
  mon_not_in_box: 'Chỉ chọn được Pokémon đang nằm trong Box (không lấy từ Túi hoặc Champions).',
  mon_not_in_team: 'Lượt trải nghiệm Mega chỉ dùng được với Pokémon đang nằm trong Túi.',
  too_many_mons: 'Đội khảo sát cần chọn từ 1 đến 3 Pokémon.',
  mon_duplicate: 'Bạn đã chọn trùng Pokémon.',
  trip_not_ready: 'Chuyến thám hiểm chưa hoàn thành.',
  incident_active: 'Đội đang gặp sự cố — xử lý xong thì chuyến mới đi tiếp.',
  no_incident: 'Sự cố này đã được xử lý rồi.',
  invalid_choice: 'Lựa chọn này không còn dùng được — hãy tải lại.',
  incident_not_ready: 'Sự cố chưa sẵn sàng, thử lại sau ít phút.',
  trip_already_ready: 'Chuyến thám hiểm đã xong, bấm Nhận miễn phí!',
  trip_not_found: 'Không tìm thấy chuyến khảo sát.',
  box_full: 'Box đã đầy — hãy dọn đủ ô trống trước khi nhận Pokémon về.',
  sample_cap: 'Kho mẫu đã đầy (500 mẫu). Hãy chế kẹo trước rồi mới nhận chuyến này.',
  invalid_recipe: 'Công thức chế tạo không hợp lệ.',
  not_enough_samples: 'Chưa đủ Tinh thể để thực hiện.',
  notice_gone: 'Thông báo này đã hết hạn hoặc đã được gỡ.',
  notice_claimed: 'Bạn đã nhận quà này rồi.',
  notice_no_gift: 'Thông báo này không kèm quà.',
  pass_cap: 'Thời hạn gói hỗ trợ đã đạt mức tích tối đa (30 ngày).',
  topic_unknown: 'Không tìm thấy đề tài Mega.',
  topic_disabled: 'Dạng Mega này chưa được mở nghiên cứu.',
  species_missing: 'Bạn chưa sở hữu Pokémon thuộc chuỗi tiến hóa của dạng Mega này.',
  analysis_running: 'Đang có một phiên phân tích 8 giờ chạy rồi.',
  analysis_not_ready: 'Phiên phân tích chưa hoàn thành.',
  analysis_cap_reached: 'Hôm nay đã nhận đủ 2/2 điểm phân tích.',
  no_trial: 'Bạn chưa có lượt trải nghiệm Mega nào cho đề tài này.',
  trial_armed: 'Bạn đang có một lượt trải nghiệm đã lên đạn sẵn.',
  species_mismatch: 'Pokémon được chọn không đúng dạng tiến hóa cuối của đề tài Mega.',
  not_complete: 'Đề tài chưa hoàn thành.',
  weekly_not_done: 'Chưa đủ điều kiện nhận lượt tuần.',
  trial_cap: 'Số lượt đã đạt tối đa (2/2).',
  research_not_ready: 'Trung tâm nghiên cứu đang đồng bộ dữ liệu từ máy chủ live, thử lại sau vài giây.',
  awaken_not_ready: 'Chưa hoàn thành đủ các nhiệm vụ thức tỉnh.',
  already_awakened: 'Đã thức tỉnh dạng này rồi.',
  quiz_invalid: 'Câu hỏi vừa được đổi mới, mời bạn trả lời câu mới.',
  quiz_done: 'Bạn đã trả lời xong câu hỏi của dạng này.',
  quiz_not_started: 'Lượt trả lời này đã kết thúc.',
  quiz_cooldown: 'Vừa trả lời sai — chờ hồi chiêu 1 giờ mới thử lại.',
};
const errText = (err) => {
  const m = String(err?.message || err || '');
  const k = Object.keys(ERR_VI).find((x) => m.includes(x));
  return k ? ERR_VI[k] : m;
};

// Avatar người chơi (có khung rank) cạnh logo, trên điện thoại thay logo; bấm mở Hồ sơ.
// Chỉ hiện khi đã vào được hồ sơ của mình.
function setTopAvatar(name, url, points = 0) {
  const btn = $('topAvatar');
  if (!btn) return;
  btn.closest('.brand')?.classList.toggle('has-avatar', name != null);
  if (name == null) {
    btn.hidden = true;
    return;
  }
  const slot = $('topAvatarAv');
  const label = String(name || '?').trim() || '?';
  const key = `${label}|${url || ''}|${RANK ? RANK.getTier(points).id : ''}`;
  if (slot.dataset.key !== key) {
    slot.dataset.key = key;
    slot.innerHTML = RANK
      ? RANK.avatarFrameHtml({ points }, { variant: 'top', name: label, avatarUrl: url || '' })
      : avatarHtml(label, url);
  }
  $('topName').innerHTML = `<b>${esc(label)}</b><small class="tnum">${fmtNum(points)} điểm</small>`;
  btn.title = `Hồ sơ của ${label}`;
  btn.hidden = false;
}

let soonToastTimer = 0;
function showComingSoon(label) {
  let el = $('soonToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'soonToast';
    el.className = 'soon-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.innerHTML = `<b>${esc(label)}</b><span>Coming soon</span>`;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(soonToastTimer);
  soonToastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}

async function route() {
  stopLive();
  setTopAvatar(null);
  if (isMaintenanceActive()) {
    $('who').hidden = true;
    if ($('coinBadge')) $('coinBadge').hidden = true;
    if ($('btnTopCodex')) $('btnTopCodex').hidden = true;
    if ($('maintTitle') && CFG.maintenanceTitle) $('maintTitle').textContent = CFG.maintenanceTitle;
    if ($('maintDesc') && CFG.maintenanceMessage) $('maintDesc').textContent = CFG.maintenanceMessage;
    show('viewMaintenance');
    return;
  }
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    myId = '';
    myUserId = '';
    syncOnlinePresence({ tiktokId: '', displayName: '', tab: 'auth' });
    $('who').hidden = true;
    const rawHash = String(location.hash || '').replace(/^#/, '').trim();
    if (rawHash === 'codex' || rawHash.startsWith('codex/')) {
      const nav = readSavedNav();
      cxTab = nav.cxTab;
      document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x.dataset.cxTab === cxTab));
      guestReturnView = 'viewAuth';
      mountCodexPanel(true);
      show('viewCodexGuest');
      renderCodex();
      return;
    }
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
    const sameMe = myId === acc.tiktok_id;
    setTopAvatar(sameMe && lastProfileRow?.display_name ? lastProfileRow.display_name : acc.tiktok_id,
      sameMe ? lastProfileRow?.avatar_url || '' : '',
      sameMe ? currentRank(lastProfile).points : 0);
    show('viewProfile');
    if (myId !== acc.tiktok_id) {
      resetMarket();
      resetOptimisticState();
      activePeerId = '';
      peerProfileSeq += 1;
      peerProfileCache.clear();
      boardReturnScrollY = 0;
      for (const id of ['bagDialog', 'checkinDialog', 'monItemDialog', 'noticeDialog']) if ($(id)?.open) $(id).close();
    }
    myId = acc.tiktok_id;
    myUserId = uid;
    const nav = readSavedNav();
    activeBoxTab = nav.boxTab;
    cxTab = nav.cxTab;
    document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x.dataset.cxTab === cxTab));
    switchMeTab(nav.meTab, { save: false });
    syncOnlinePresence({ tiktokId: acc.tiktok_id, tab: nav.tab });
    if (nav.tab === 'player' && nav.peerId) {
      void openPlayerProfile(nav.peerId, { fromNav: true });
    } else {
      switchProfileTab(nav.tab);
    }
    startProfileWatch(acc.tiktok_id, uid);
    startWalletWatch(acc.tiktok_id);
    startBoardWatch();
    void loadCheckin();
    void loadChampion();
    void loadChallenge();
    void loadNotices();
    await Promise.allSettled([loadProfile(acc.tiktok_id), loadWallet()]);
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
  clearSavedNav();
  myId = '';
  myUserId = '';
  syncOnlinePresence({ tiktokId: '', displayName: '', tab: 'auth' });
  show('viewAuth');
  setMsg($('authMsg'), 'Tài khoản này không còn gắn với ID TikTok nào. Hãy đăng nhập hoặc tạo lại.');
}

let pendingTakenId = '';

// ---- Ví xu & vật phẩm (Supabase player_wallets — chỉ đọc; mọi thay đổi qua hàm máy chủ, xem supabase/portal-wallet.sql).
// Chưa chạy portal-wallet.sql → walletReady = false: web giữ chế độ thử cũ (admin localhost), người chơi khác 0 xu.
let wallet = null;
let walletReady = false;
let walletChannel = null;
let walletTimer = null;
let topupLedger = [];
let walletActionQueue = Promise.resolve();
let walletOptimisticPending = 0;

function needTopupLedger() {
  return Boolean(
    ($('tabTopup') && !$('tabTopup').hidden)
    || ($('tabInvoice') && !$('tabInvoice').hidden)
    || (activeInvoice && activeInvoice.status !== 'PAID')
  );
}

async function loadTopupLedger() {
  const id = myId;
  if (!id || !walletReady) return;
  const led = await sb.from('wallet_ledger')
    .select('order_number,delta_coins,amount_vnd,created_at')
    .eq('tiktok_id', id).eq('reason', 'topup').order('created_at', { ascending: false }).limit(20);
  if (id !== myId) return;
  if (!led.error) {
    topupLedger = Array.isArray(led.data) ? led.data : [];
    if (!$('tabTopup')?.hidden) renderTopup();
    checkActiveInvoicePaid(lastProfile);
  }
}

async function loadWallet({ withLedger = false, force = false } = {}) {
  const id = myId;
  if (!id) return;
  if (walletOptimisticPending > 0 && !force) return;
  const wantLedger = withLedger || needTopupLedger();
  const wReq = sb.from('player_wallets')
    .select('coins,items,first_topup_done,topup_count,updated_at').eq('tiktok_id', id).maybeSingle();
  const ledReq = wantLedger
    ? sb.from('wallet_ledger')
      .select('order_number,delta_coins,amount_vnd,created_at')
      .eq('tiktok_id', id).eq('reason', 'topup').order('created_at', { ascending: false }).limit(20)
    : null;
  const [{ data, error }, led] = ledReq ? await Promise.all([wReq, ledReq]) : [await wReq, null];
  if (id !== myId) return;
  if (walletOptimisticPending > 0 && !force) return;
  if (error) {
    walletReady = false;
    return;
  }
  walletReady = true;
  wallet = data || { coins: 0, items: {}, first_topup_done: false, topup_count: 0 };
  if (led && !led.error) topupLedger = Array.isArray(led.data) ? led.data : [];
  applyWallet();
}

function walletItemCount(key) {
  return Math.max(0, n0(wallet?.items?.[key]));
}

function applyWallet() {
  syncCoinDisplay(lastProfile);
  if (!$('tabShop')?.hidden) renderShop();
  if (!$('tabTopup')?.hidden) renderTopup();
  refreshBag();
  if ($('shopItemDialog')?.open) updateShopItemTotals();
  renderMonItem();
  if (moveSwap.open && openUid && $('monDialog')?.open && !moveSwap.busy) renderDetail();
}

// Realtime handles updates; fallback reads back off when the connection stays unavailable.
// steadyMs: data with no Realtime feed (player_profiles, to save Supabase Disk IO) is polled at this fixed gap,
// connected or not, with no backoff.
function createPortalRefresh(tiktokId, refresh, { steadyMs = 0 } = {}) {
  let connected = false;
  let busy = false;
  let stopped = false;
  let pending = false;
  let checkedAt = Date.now();
  let retryMs = 15000;
  const unavailable = () => stopped || document.hidden || myId !== tiktokId || (typeof navigator !== 'undefined' && navigator.onLine === false);
  async function run() {
    if (unavailable()) return;
    if (busy) { pending = true; return; }
    busy = true;
    checkedAt = Date.now();
    try { await refresh(); }
    catch (err) { console.warn('Chưa cập nhật được dữ liệu web:', err); }
    finally {
      busy = false;
      if (pending) { pending = false; void run(); }
    }
  }
  return {
    run,
    stop() { stopped = true; },
    status(status) {
      connected = status === 'SUBSCRIBED';
      if (connected) {
        retryMs = 15000;
        void run(); // Catch changes missed before subscription/reconnection.
      }
    },
    poll() {
      if (unavailable() || busy || Date.now() - checkedAt < (steadyMs || (connected ? 30000 : retryMs))) return;
      if (!steadyMs && !connected) retryMs = Math.min(60000, retryMs * 2);
      void run();
    },
  };
}
let profileRefresh = null;
let walletRefresh = null;

function startWalletWatch(tiktokId) {
  const watcher = createPortalRefresh(tiktokId, async () => {
    if (walletOptimisticPending === 0) await loadWallet();
  });
  walletRefresh = watcher;
  walletChannel = sb.channel('wallet-' + tiktokId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_wallets', filter: `tiktok_id=eq.${tiktokId}` }, () => {
      void watcher.run();
    })
    .subscribe(status => watcher.status(status));
  walletTimer = setInterval(() => watcher.poll(), 5000);
}

function stopLive() {
  profileRefresh?.stop(); profileRefresh = null;
  walletRefresh?.stop(); walletRefresh = null;
  document.body.classList.remove('is-rs-wide');
  if (walletChannel) { sb.removeChannel(walletChannel); walletChannel = null; }
  clearInterval(walletTimer); walletTimer = null;
  if (channel) { sb.removeChannel(channel); channel = null; }
  clearInterval(pollTimer); pollTimer = null;
  clearInterval(boardTimer); boardTimer = null;
}

function switchMeTab(name, { save = true } = {}) {
  activeMeTab = name || 'team';
  document.querySelectorAll('[data-me-tab]').forEach((btn) => {
    const on = btn.dataset.meTab === activeMeTab;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('#tabTeam [data-me-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.mePanel !== activeMeTab;
  });
  if (save) saveNavState();
  if (lastProfile && boxInView()) void loadMyStalls(lastProfile);
}

function resetFilters() {
  boxFilter = 'all';
  boxQuery = '';
  boxType = 'all';
  boxSort = 'default';
  bkFilter = 'all';
  activeBoxTab = 1;
  swapMode = false;
  releaseMode = false;
  swapSource = null;
  swapBusy = false;
  releaseBusy = false;
  clearTimeout(swapStatusTimer);
  if ($('boxSearch')) $('boxSearch').value = '';
  if ($('boxType')) $('boxType').value = 'all';
  if ($('boxSort')) $('boxSort').value = 'default';
  document.querySelectorAll('[data-box-filter]').forEach((b) => b.classList.toggle('on', b.dataset.boxFilter === 'all'));
  document.querySelectorAll('[data-bk-filter]').forEach((b) => b.classList.toggle('on', b.dataset.bkFilter === 'all'));
  switchMeTab('team', { save: false });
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
    if (!email) throw new Error(`Không tìm thấy tài khoản cho ID @${id}. Hãy kiểm tra đúng ID TikTok (không phải tên hiển thị) và đường link web bạn đã dùng để đăng ký.`);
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
    // Chỉ ID đã vào live chơi mới tạo được tài khoản; chưa vào live → không tạo, bỏ phiên vừa đăng ký.
    // Được thì máy chủ cấp mã PKMxxxxxx (chưa gắn ID): route() mở màn bình luận mã, chủ thật gõ mã lúc live là tài khoản mở.
    const { error: e2 } = await sb.rpc('claim_id', { p_tiktok_id: id });
    if (e2) {
      if (String(e2.message).includes('id_taken')) { showTaken(id); return; }
      if (String(e2.message).includes('not_on_live')) await sb.auth.signOut();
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
  clearSavedNav();
  await sb.auth.signOut();
  resetOptimisticState();
  activePeerId = '';
  peerProfileSeq += 1;
  peerProfileCache.clear();
  boardReturnScrollY = 0;
  lastProfile = null;
  wallet = null;
  walletReady = false;
  topupLedger = [];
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
// Hồ sơ trên máy chủ web là bản chính: làm gì trên web cũng đổi ngay ở đây, live chỉ làm theo.
let optimisticInFlight = 0;
let deferredProfileRow = null;
let lastProfileRow = null;
const profileDirty = { me: false, team: false, bikip: false };
let boxSwapQueue = Promise.resolve();
let prefQueue = Promise.resolve();
let expQueuePending = 0;
let expQueueError = '';
let expQueueUid = '';

function resetOptimisticState() {
  resetResearchSession();
  optimisticInFlight = 0;
  deferredProfileRow = null;
  lastProfileRow = null;
  profileDirty.me = false;
  profileDirty.team = false;
  profileDirty.bikip = false;
  boxSwapQueue = Promise.resolve();
  prefQueue = Promise.resolve();
  walletActionQueue = Promise.resolve();
  walletOptimisticPending = 0;
  expQueuePending = 0;
  expQueueError = '';
  expQueueUid = '';
}

function beginOptimistic() {
  optimisticInFlight += 1;
}

function endOptimistic({ reconcile = false, tiktokId = myId } = {}) {
  optimisticInFlight = Math.max(0, optimisticInFlight - 1);
  if (optimisticInFlight > 0) return;
  const pending = deferredProfileRow;
  deferredProfileRow = null;
  if (reconcile && tiktokId && tiktokId === myId) {
    void loadProfile(tiktokId, { force: true });
    return;
  }
  if (pending && pending.tiktokId === myId) {
    if (lastProfileId !== pending.tiktokId || lastProfileStamp !== (pending.data?.updated_at || '')) {
      renderProfile(pending.tiktokId, pending.data);
    }
  }
}

async function loadProfile(tiktokId, { force = false } = {}) {
  if (!tiktokId) return;
  if (optimisticInFlight > 0 && !force) return;
  try {
    const { data, error } = await sb.from('player_profiles').select('*').eq('tiktok_id', tiktokId).maybeSingle();
    if (tiktokId !== myId) return;
    if (error) throw error;
    if (optimisticInFlight > 0 && !force) {
      deferredProfileRow = { tiktokId, data };
      return;
    }
    if (!force && lastProfileId === tiktokId && lastProfileStamp === (data?.updated_at || '')) return;
    renderProfile(tiktokId, data);
    if ($('profileLoadStatus')) $('profileLoadStatus').hidden = true;
  } catch (err) {
    if (tiktokId !== myId) return;
    // A failed render must remain eligible for the next poll, even when the row did not change.
    lastProfileId = '';
    lastProfileStamp = '';
    console.error('Không tải được hồ sơ', err);
    if ($('profileLoadMsg')) $('profileLoadMsg').textContent = `Đã đăng nhập @${tiktokId}, nhưng chưa tải được hồ sơ: ${errText(err)}. Nếu vẫn lỗi, hãy gửi ảnh thông báo này.`;
    if ($('profileLoadStatus')) $('profileLoadStatus').hidden = false;
  }
}

$('btnRetryProfile')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  try { await loadProfile(myId, { force: true }); }
  finally { btn.disabled = false; }
});

async function checkProfileUpdate(tiktokId) {
  if (optimisticInFlight > 0) return;
  // Poll only the timestamp (player_profiles has no Realtime feed); load the full row only when it changed.
  const { data, error } = await sb.from('player_profiles').select('updated_at').eq('tiktok_id', tiktokId).maybeSingle();
  if (error || tiktokId !== myId) return;
  if (lastProfileId !== tiktokId || lastProfileStamp !== (data?.updated_at || '')) await loadProfile(tiktokId);
}

function notifyRejectedTeamAction(row) {
  if (!row || row.status !== 'rejected' || !row.message) return;
  const processedMs = Date.parse(row.processed_at || '');
  if (Number.isFinite(processedMs) && Date.now() - processedMs > 20000) return;
  clearTimeout(swapStatusTimer);
  updateSwapUi(String(row.message), 'err');
  swapStatusTimer = setTimeout(() => { updateSwapUi('', ''); }, 6000);
}

function startProfileWatch(tiktokId, userId) {
  // Profile: no Realtime (each live push rewrites a 24–137 KB row; decoding it for Realtime cost Supabase Disk IO).
  // Poll updated_at every ~5 s instead (pollTimer below ticks every 5000 ms; 4500 absorbs timer jitter).
  const watcher = createPortalRefresh(tiktokId, () => checkProfileUpdate(tiktokId), { steadyMs: 4500 });
  profileRefresh = watcher;
  channel = sb.channel('prof-' + tiktokId)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'player_box_actions', filter: `user_id=eq.${userId}` },
      (payload) => { if (myId === tiktokId) notifyRejectedTeamAction(payload.new); })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'player_mega_actions', filter: `user_id=eq.${userId}` },
      (payload) => { if (myId === tiktokId && (payload.new?.mega_key === '0:release_mon' || payload.new?.mega_key === '0:rebirth_mon')) notifyRejectedTeamAction(payload.new); })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'player_accounts' }, () => route())
    .subscribe(status => watcher.status(status));
  pollTimer = setInterval(() => watcher.poll(), 5000);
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

function updateSwapUi(msgText = undefined, msgTone = '') {
  const btn = $('btnSwapMode');
  const relBtn = $('btnReleaseMode');
  const bar = $('swapBar');
  const textEl = $('swapBarText');
  const msgEl = $('swapMsg');
  const clearBtn = $('btnSwapClear');
  const pvpLocked = Boolean(lastProfile?.pvpLocked);
  if (btn) {
    btn.classList.toggle('on', swapMode);
    btn.textContent = swapMode ? '✕ Đang xếp' : '⇄ Xếp PKM';
  }
  if (relBtn) {
    relBtn.classList.toggle('on', releaseMode);
    relBtn.textContent = releaseMode ? '✕ Đang bỏ' : 'Bỏ PKM';
  }
  document.body.classList.toggle('is-swap-mode', swapMode);
  document.body.classList.toggle('is-release-mode', releaseMode);
  if (bar) bar.classList.toggle('is-release', releaseMode);
  if (msgEl && msgText !== undefined) {
    msgEl.textContent = msgText;
    msgEl.className = 'swap-msg' + (msgTone ? ` is-${msgTone}` : '');
  }
  const hasMsg = Boolean(msgEl?.textContent);
  if (bar) bar.hidden = !swapMode && !releaseMode && !hasMsg;
  if (textEl) {
    if (releaseMode) {
      textEl.textContent = releaseBusy
        ? '⏳ Đang bỏ Pokémon…'
        : (pvpLocked
          ? 'Chế độ bỏ vĩnh viễn: đang khóa PvP — chỉ bỏ được Pokémon trong Box (luôn hỏi xác nhận).'
          : 'Chế độ bỏ vĩnh viễn: bấm Pokémon ở Túi hoặc Box để bỏ (Túi giữ tối thiểu 2 con, luôn hỏi xác nhận).');
    } else if (swapMode) {
      if (swapBusy) {
        textEl.textContent = '⏳ Đang gửi lệnh đổi vị trí về live…';
      } else if (swapSource) {
        textEl.innerHTML = `Đã chọn <b>${esc(swapSource.label)}</b> — bấm vào ô đích (có thể chuyển qua lại tab Đội hình chính và Box) để đổi.`;
      } else {
        textEl.textContent = pvpLocked
          ? 'Đang khóa PvP — tạm thời chỉ đổi được giữa các Box.'
          : 'Chọn Pokémon nguồn ở Túi hoặc Box, rồi bấm ô đích để đổi chỗ (hỗ trợ Túi ↔ Túi, Túi ↔ Box, Box ↔ Box).';
      }
    } else {
      textEl.textContent = '';
    }
  }
  if (clearBtn) clearBtn.hidden = !swapMode || !swapSource || swapBusy;
}

function renderBoxTabs(box, away) {
  const tabsEl = $('boxTabs');
  if (!tabsEl) return;
  tabsEl.hidden = false;
  const counts = Array(BOX_COUNT).fill(0);
  for (const slot of [...box.map((m) => Number(m?.slot)), ...away.keys()]) {
    const idx = slot - BOX_START;
    if (idx >= 0 && idx < BOX_COUNT * BOX_SIZE) {
      counts[Math.floor(idx / BOX_SIZE)] += 1;
    }
  }
  const btns = [];
  for (let b = 1; b <= BOX_COUNT; b++) {
    const on = activeBoxTab === b;
    const tag = b === 1 ? 'Box 1 · Live' : `Box ${b}`;
    const locked = b > boxUnlockedNow;
    btns.push(locked
      ? `<button type="button" class="box-tab is-locked${on ? ' on' : ''}" data-box-tab="${b}" role="tab" aria-selected="${on}" title="Box ${b} đang khóa — mua Mở rộng +1 Box"><span><svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg> ${tag}</span><b>Khóa</b></button>`
      : `<button type="button" class="box-tab${on ? ' on' : ''}" data-box-tab="${b}" role="tab" aria-selected="${on}"><span>${tag}</span><b>${counts[b - 1]}/${BOX_SIZE}</b></button>`);
  }
  const allOn = activeBoxTab === 'all';
  btns.push(`<button type="button" class="box-tab${allOn ? ' on' : ''}" data-box-tab="all" role="tab" aria-selected="${allOn}"><span>Tất cả</span><b>${box.length + away.size}/${boxUnlockedNow * BOX_SIZE}</b></button>`);
  tabsEl.innerHTML = btns.join('');
}

function renderBoxList(box, prev = new Map()) {
  const away = awaySlots(lastProfile);
  renderBoxTabs(box, away);
  const showTools = box.length >= 4 || activeBoxTab === 'all';
  if ($('boxTools')) $('boxTools').hidden = !showTools;
  const q = normSearch(boxQuery);
  const hasFilter = boxFilter !== 'all' || boxType !== 'all' || Boolean(q) || boxSort !== 'default';

  if (activeBoxTab !== 'all' && Number(activeBoxTab) > boxUnlockedNow) {
    const bNum = Number(activeBoxTab);
    renderedBoxUids = [];
    $('pBox').innerHTML = `
      <div class="box-locked">
        <svg class="box-locked-ico" viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><rect x="9" y="21" width="30" height="21" rx="5" fill="url(#bxLockG)"/><path d="M15.5 21v-5a8.5 8.5 0 0 1 17 0v5" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="30" r="3" fill="#1a1206"/><rect x="22.6" y="31" width="2.8" height="6" rx="1.4" fill="#1a1206"/><defs><linearGradient id="bxLockG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs></svg>
        <strong>Box ${bNum} đang khóa</strong>
        <p>Bạn đang mở <b>${boxUnlockedNow}/${BOX_COUNT}</b> Box. Mỗi lần mua <b>Mở rộng +1 Box</b> mở thêm 1 Box (16 ô) vĩnh viễn.</p>
        <button type="button" class="primary btn-sm" data-open-shop-item="expand_box">Mở khóa · ${fmtNum(SHOP_ITEMS.find((x) => x.id === 'expand_box')?.cost || 150)} xu</button>
      </div>`;
    return;
  }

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
      } else if (away.has(globalSlot)) {
        html.push(awayBoxCard(globalSlot, away.get(globalSlot), `#${i + 1}`));
      } else {
        html.push(emptyBoxSlotCard(bNum, i + 1, globalSlot));
      }
    }
    renderedBoxUids = uids;
    $('pBox').innerHTML = html.join('');
    return;
  }

  if (!box.length && !away.size) {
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
  const awayHtml = hasFilter ? '' : [...away].map(([slot, x]) => {
    const idx = slot - BOX_START;
    return awayBoxCard(slot, x, `B${Math.floor(idx / BOX_SIZE) + 1}·${(idx % BOX_SIZE) + 1}`);
  }).join('');
  $('pBox').innerHTML = filtered.length || awayHtml
    ? filtered.map((m) => boxCard(m, prev, true)).join('') + awayHtml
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
      <div class="bk-sub">${x.unlocked ? `Đã mở${n0(x.spare) ? ` · dư ${n0(x.spare)}` : ''}` : `${x.shards}/${x.required} mảnh`}</div>
      ${x.unlocked ? '' : `<div class="sbar"><i style="width:${Math.round((x.shards / Math.max(1, x.required)) * 100)}%"></i></div>`}
    </button>`;
  }).join('') : '<div class="empty-filter">Không có bí kíp nào trong mục này.</div>';
}

function formatUpdatedAt(iso) {
  return iso
    ? new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    : '';
}

function profileSummaryOf(d) {
  if (d?.summary && typeof d.summary === 'object') {
    return {
      ownedCount: n0(d.summary.ownedCount),
      shinyCount: n0(d.summary.shinyCount),
      teamCount: n0(d.summary.teamCount),
      teamAvgLevel: Number(d.summary.teamAvgLevel) || 0,
      bikipUnlocked: n0(d.summary.bikipUnlocked),
      bikipTotal: n0(d.summary.bikipTotal),
    };
  }
  const team = d?.team || [];
  const box = d?.box || [];
  const allMons = [...team, ...box];
  const bikips = bikipItems(d?.bikip);
  return {
    ownedCount: allMons.length,
    shinyCount: allMons.filter((m) => m.isShiny).length,
    teamCount: team.length,
    teamAvgLevel: team.length ? (team.reduce((s, m) => s + n0(m.level), 0) / team.length) : 0,
    bikipUnlocked: bikips.filter((x) => x.unlocked).length,
    bikipTotal: bikips.length,
  };
}

function buildBallsHtml(d) {
  return [['premier', 'Premier'], ['ultra', 'Ultra'], ['master', 'Master']]
    .filter(([k]) => n0(d?.balls?.[k]) > 0)
    .map(([k, label]) => `<span class="ball-chip ball-${k}"><b>${fmtNum(d.balls[k])}</b> ${label}</span>`)
    .join('');
}

function buildKpisHtml(d) {
  if (!d) return '';
  const sum = profileSummaryOf(d);
  const wins = n0(d.wins);
  const losses = n0(d.losses);
  const battles = wins + losses;
  const wrPct = battles > 0 ? ((wins / battles) * 100) : 0;
  const bkPct = sum.bikipTotal ? Math.round((sum.bikipUnlocked / sum.bikipTotal) * 100) : 0;
  return `
    <div class="kpi-tile">
      <span class="kpi-label">Tỉ lệ thắng</span>
      <div class="kpi-val">${battles ? `${wrPct.toFixed(1)}%` : '—'}<small>${fmtNum(wins)}T · ${fmtNum(losses)}B</small></div>
      <div class="kpi-bar is-ok"><i style="width:${wrPct.toFixed(1)}%"></i></div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Đã thu phục</span>
      <div class="kpi-val">${fmtNum(d.captures)}<small>lượt</small></div>
      <div class="kpi-sub">${fmtNum(sum.ownedCount)} đang giữ${sum.shinyCount ? ` · ${sum.shinyCount} Shiny` : ''}</div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Đội hình</span>
      <div class="kpi-val">${sum.teamCount}<small>/ 6 ô</small></div>
      <div class="kpi-sub">${sum.teamCount ? `Cấp TB Lv.${sum.teamAvgLevel.toFixed(1)}` : 'Chưa có đội hình'}</div>
    </div>
    <div class="kpi-tile">
      <span class="kpi-label">Bí kíp</span>
      <div class="kpi-val">${sum.bikipUnlocked}<small>/ ${sum.bikipTotal}</small></div>
      <div class="kpi-bar"><i style="width:${bkPct}%"></i></div>
    </div>`;
}

function buildRankHistoryHtml(d, { gradId = 'sparkFill' } = {}) {
  const weeks = (d?.rankWeeks || []).slice().reverse();
  if (!weeks.length) {
    return '<p class="muted">Chưa có lịch sử đấu PvP theo tuần.</p>';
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
            <linearGradient id="${esc(gradId)}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#eab64d" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#eab64d" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <line x1="0" y1="${H - 4}" x2="${W}" y2="${H - 4}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
          <path d="${areaD}" fill="url(#${esc(gradId)})"/>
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

  return `<div class="rank-grid">${tableHtml}${insightsHtml}</div>`;
}

function renderRankHistory(d) {
  $('pRank').innerHTML = buildRankHistoryHtml(d, { gradId: 'sparkFill' });
}

function renderMeTab(row, d) {
  profileDirty.me = false;
  if (!d) return;
  const r = row || lastProfileRow;
  renderRankHead(r, d);
  if ($('pBalls')) $('pBalls').innerHTML = buildBallsHtml(d);
  $('pKpis').innerHTML = buildKpisHtml(d);
  renderRankHistory(d);
  if ($('meBadgeRank')) $('meBadgeRank').textContent = (d.rankWeeks || []).length ? String(d.rankWeeks.length) : '';
}

function renderTeamTab(d, prev = new Map()) {
  profileDirty.team = false;
  if (!d) return;
  const team = d.team || [];
  const box = d.box || [];
  if ($('teamManageBar')) $('teamManageBar').hidden = false;
  if ($('meBadgeTeam')) $('meBadgeTeam').textContent = `${team.length}/6`;
  boxUnlockedNow = computeBoxUnlocked(d);
  const boxUsed = box.length + awaySlots(d).size;
  if ($('meBadgeBox')) $('meBadgeBox').textContent = `${boxUsed}`;

  const pvpLocked = Boolean(d.pvpLocked);
  $('teamCount').textContent = team.length ? `${team.length}/6` : '';
  if ($('teamSummary')) {
    const teamBst = team.reduce((s, m) => s + statTotal(m), 0);
    const tParts = [];
    if (team.length && teamBst) tParts.push(`Tổng chỉ số đội ${fmtNum(teamBst)}`);
    if (pvpLocked) tParts.push('Đang khóa PvP');
    $('teamSummary').textContent = tParts.join(' · ');
  }
  if (swapMode) {
    const byTeamSlot = new Map(team.map((m) => [Number(m.slot), m]));
    const slotsHtml = [];
    for (let s = 1; s < BOX_START; s++) {
      const m = byTeamSlot.get(s);
      slotsHtml.push(m
        ? squadCard(m, s - 1, s - 1 === d.activeSlot, prev, { pvpLocked, teamCount: team.length })
        : emptySquadSlotCard(s, { pvpLocked }));
    }
    $('pTeam').innerHTML = slotsHtml.join('');
  } else {
    $('pTeam').innerHTML = team.length
      ? team.map((m, idx) => squadCard(m, idx, m.slot - 1 === d.activeSlot, prev, { pvpLocked, teamCount: team.length })).join('')
      : '<p class="hint">Chưa có Pokémon trong đội hình.</p>';
  }

  $('boxCount').textContent = `${boxUsed}/${boxUnlockedNow * BOX_SIZE}`;
  if ($('boxSummary')) {
    const bShiny = box.filter((m) => m.isShiny).length;
    const bReborn = box.filter((m) => m.stars > 0).length;
    const parts = [`Đang mở ${boxUnlockedNow}/${BOX_COUNT} Box × 16 ô · Box 1 hiện trên Live`];
    if (bShiny) parts.push(`${bShiny} Shiny`);
    if (bReborn) parts.push(`${bReborn} Trùng sinh`);
    if (d.cup?.mons?.length) parts.push(d.cup.out ? `${d.cup.mons.length} con từ giải đang chờ về` : `${d.cup.mons.length} con đang ở giải Champions`);
    const st = storageOf(d);
    if (st.market > st.expired) parts.push(`${st.market - st.expired} con trên chợ`);
    if (st.research) parts.push(`${st.research} con đi khảo sát`);
    if (d.gym?.mons?.length) parts.push(`${d.gym.mons.length} con đang giữ Gym`);
    $('boxSummary').textContent = parts.join(' · ');
  }
  renderStorageWarn(d);
  syncBoxTypeOptions(box);
  renderBoxList(box, prev);
  updateSwapUi(undefined);
}

function renderBikipTab(d) {
  profileDirty.bikip = false;
  if (!d) return;
  const bikips = bikipItems(d.bikip);
  const unlockedCount = bikips.filter((x) => x.unlocked).length;
  if ($('meBadgeBikip')) $('meBadgeBikip').textContent = bikips.length ? `${unlockedCount}/${bikips.length}` : '';
  $('bikipCount').textContent = bikips.length ? `${unlockedCount}/${bikips.length} đã mở` : '';
  renderBikipList(bikips);
}

function flushDirtyTab(target) {
  if (!lastProfile) return;
  if (target === 'me' && profileDirty.me) renderMeTab(lastProfileRow, lastProfile);
  if (target === 'team' && profileDirty.team) renderTeamTab(lastProfile);
  if (target === 'bikip' && profileDirty.bikip) renderBikipTab(lastProfile);
}

function renderProfile(tiktokId, row) {
  lastProfileId = tiktokId;
  lastProfileStamp = row?.updated_at || '';
  lastProfileRow = row || null;
  const d = row?.data || null;
  const displayName = row?.display_name || tiktokId;
  if (myId === tiktokId) {
    syncOnlinePresence({ tiktokId, displayName: row?.display_name || '' });
    setTopAvatar(displayName, row?.avatar_url || '', currentRank(d).points);
  }
  $('pName').textContent = displayName;
  $('pHandle').textContent = '@' + tiktokId;
  syncCoinDisplay(d);
  $('pUpdated').textContent = formatUpdatedAt(row?.updated_at) || 'chưa có dữ liệu';
  // Chưa có Pokémon (kể cả hồ sơ trống tạo lúc đăng ký web, chưa lên live): vẫn dùng web bình thường, chỉ nhắc vào live.
  $('emptyMsg').hidden = Boolean(d) && [...(d.team || []), ...(d.box || []), ...(d.cup?.mons || []), ...(d.research?.mons || []), ...gymMonsOf(d)].some(Boolean);
  $('viewProfile').classList.toggle('no-data', !d);
  if (!d) {
    lastProfile = null;
    profileDirty.me = false;
    profileDirty.team = false;
    profileDirty.bikip = false;
    renderRankHead(row, null);
    renderStorageWarn(null);
    renderHome(null);
    refreshBag();
    for (const id of ['pKpis', 'pBalls', 'pBikip', 'bikipCount', 'teamCount', 'teamSummary', 'boxCount', 'boxSummary', 'pRank', 'pTeam', 'pBox', 'pRankNow', 'boxTabs', 'meBadgeTeam', 'meBadgeBox', 'meBadgeBikip', 'meBadgeRank']) {
      if ($(id)) $(id).innerHTML = '';
    }
    if ($('boxTabs')) $('boxTabs').hidden = true;
    if ($('teamManageBar')) $('teamManageBar').hidden = true;
    swapMode = false;
    releaseMode = false;
    swapSource = null;
    updateSwapUi('', '');
    if ($('boxTools')) $('boxTools').hidden = true;
    if ($('bkTools')) $('bkTools').hidden = true;
    return;
  }

  const prev = new Map();
  if (!$('tabTeam')?.hidden) {
    for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) prev.set(m.uid, JSON.stringify(m));
  }

  const team = d.team || [];
  const box = d.box || [];
  const allMons = [...team, ...box];
  activeFusionMons = allMons;
  boxUnlockedNow = computeBoxUnlocked(d);
  const bikips = bikipItems(d.bikip);
  const unlockedCount = bikips.filter((x) => x.unlocked).length;

  // Cập nhật chỉ số tóm tắt trên Trang chủ Hub
  renderHome(d);
  $('hubBadgeBikip').textContent = bikips.length ? `${unlockedCount}/${bikips.length}` : '';

  lastProfile = d;
  void loadMyStalls(d);
  preloadMonArts(team);
  renderChristmasEvent(d);
  renderRocketEvent(d);

  // Chỉ vẽ lại những tab đang mở; tab ẩn đánh dấu bẩn và vẽ ngay khi người chơi bấm vào.
  if (!$('tabMe')?.hidden) renderMeTab(row, d);
  else profileDirty.me = true;

  if (!$('tabTeam')?.hidden) renderTeamTab(d, prev);
  else profileDirty.team = true;

  if (!$('tabBikip')?.hidden) renderBikipTab(d);
  else profileDirty.bikip = true;

  refreshBag();
  if ($('championDialog')?.open && !champion.busy) refreshChampion();
  if ($('challengeDialog')?.open && !challenge.busy) renderChallenge();
  if (activeProfileTab === 'research' && window.PKM_RESEARCH_ON && !rsState.busy) renderResearch();
  if (activeProfileTab === 'player' && activePeerId === tiktokId) {
    renderPeerProfile(tiktokId, row);
  }
  if (openUid) renderDetail();
  if ($('tabCodex') && !$('tabCodex').hidden) renderCodex();
}

// Bộ lọc hộp chứa, chuyển tab Box & bí kíp
$('boxTabs')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-box-tab]');
  if (!btn) return;
  const raw = btn.dataset.boxTab;
  activeBoxTab = raw === 'all' ? 'all' : (Number(raw) || 1);
  saveNavState();
  if (lastProfile) renderBoxList(lastProfile.box || []);
});
// Box đang khóa → mở thẳng vật phẩm "Mở rộng +1 Box" trong cửa hàng
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open-shop-item]');
  if (!btn) return;
  openShopItem(btn.dataset.openShopItem);
});
// Dải cảnh báo kho đầy → mở Hộp chứa ở chế độ Bỏ PKM
$('storageWarn')?.addEventListener('click', (e) => {
  if (!e.target.closest('[data-storage-release]')) return;
  switchMeTab('box');
  if (!releaseMode) $('btnReleaseMode')?.click();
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
function buildRankNowHtml(d) {
  if (!d) return '';
  const r = currentRank(d);
  const t = tierOf(r.points);
  const next = RANK ? RANK.TIERS[RANK.TIERS.indexOf(t) + 1] : null;
  const pct = next ? Math.max(3, Math.min(100, ((r.points - t.minPoints) / (next.minPoints - t.minPoints)) * 100)) : 100;
  const left = r.resetAt ? fmtLeft(r.resetAt - Date.now()) : '';
  const tot = n0(r.wins) + n0(r.draws) + n0(r.losses);
  const wp = tot ? (n0(r.wins) / tot) * 100 : 0;
  const dp = tot ? (n0(r.draws) / tot) * 100 : 0;
  const lp = tot ? (n0(r.losses) / tot) * 100 : 0;
  const wr = tot ? `${Math.round(wp)}% thắng` : '';

  return `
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

function renderRankHead(row, d) {
  const r = currentRank(d);
  const name = row?.display_name || myId || '';
  const t = tierOf(r.points);
  $('profileHero')?.style.setProperty('--hero-tint', hexTint(t.c2, d ? 0.1 : 0.05));
  $('pFrame').innerHTML = RANK
    ? RANK.avatarFrameHtml({ points: r.points }, { variant: 'portal', name, avatarUrl: row?.avatar_url || '' })
    : '';
  $('pRankNow').innerHTML = buildRankNowHtml(d);
}

function bikipItems(bk) {
  if (Array.isArray(bk?.items)) return bk.items;
  const unlocked = bk?.unlocked || []; const shards = bk?.shards || {};
  return [...new Set([...unlocked, ...Object.keys(shards)])].map((move) => ({
    move, name: titleMove(move), required: 10, unlocked: unlocked.includes(move), shards: unlocked.includes(move) ? 10 : Math.min(10, shards[move] || 0),
  }));
}

let activeFusionMons = [];

const PORTAL_FUSION_RECIPES = [
  { fuseKey: '0:fuse_646_black', formKey: '646:black', coreDexId: 646, coreName: 'Kyurem', partnerDexId: 644, partnerName: 'Zekrom', targetName: 'Black Kyurem', types: ['dragon', 'ice'] },
  { fuseKey: '0:fuse_646_white', formKey: '646:white', coreDexId: 646, coreName: 'Kyurem', partnerDexId: 643, partnerName: 'Reshiram', targetName: 'White Kyurem', types: ['dragon', 'ice'] },
  { fuseKey: '0:fuse_800_dusk_mane', formKey: '800:dusk_mane', coreDexId: 800, coreName: 'Necrozma', partnerDexId: 791, partnerName: 'Solgaleo', targetName: 'Dusk Mane Necrozma', types: ['psychic', 'steel'] },
  { fuseKey: '0:fuse_800_dawn_wings', formKey: '800:dawn_wings', coreDexId: 800, coreName: 'Necrozma', partnerDexId: 792, partnerName: 'Lunala', targetName: 'Dawn Wings Necrozma', types: ['psychic', 'ghost'] },
  { fuseKey: '0:fuse_898_ice_rider', formKey: '898:ice_rider', coreDexId: 898, coreName: 'Calyrex', partnerDexId: 896, partnerName: 'Glastrier', targetName: 'Calyrex Ice Rider', types: ['psychic', 'ice'] },
  { fuseKey: '0:fuse_898_shadow_rider', formKey: '898:shadow_rider', coreDexId: 898, coreName: 'Calyrex', partnerDexId: 897, partnerName: 'Spectrier', targetName: 'Calyrex Shadow Rider', types: ['psychic', 'ghost'] },
];

function getAvailableFusions(mon, list = activeFusionMons) {
  if (!mon || mon.formKey) return [];
  const src = Array.isArray(list) ? list : [];
  const dex = Number(mon.dexId) || 0;
  const hasBase = (id) => src.some((x) => x && x.uid !== mon.uid && !x.formKey && Number(x.dexId) === id);
  return PORTAL_FUSION_RECIPES.filter((r) => (dex === r.coreDexId && hasBase(r.partnerDexId)) || (dex === r.partnerDexId && hasBase(r.coreDexId)));
}

const REBIRTH_MAX_STARS = 5;
const REBIRTH_STAT_PCT_PER_STAR = 5;
let rebirthBusy = false;
let rebirthFeedback = { uid: null, msg: '', tone: '' };

function getRebirthEligibility(m) {
  if (!m) return { showTag: false, ok: false, reason: '' };
  const lv = Math.max(1, n0(m.level));
  if (lv < 100) return { showTag: false, ok: false, reason: `Trùng sinh cần Lv.100 (hiện Lv.${lv}).` };
  const stars = Math.max(0, n0(m.stars));
  const isRocket = String(m.formKey || '').toLowerCase().endsWith(':rocket_shadow');
  if (isRocket) return { showTag: false, ok: false, reason: `${m.name} ở dạng Rocket Shadow nên không thể trùng sinh.` };
  if (stars >= REBIRTH_MAX_STARS) return { showTag: false, ok: false, reason: `${m.name} đã đạt tối đa ★${REBIRTH_MAX_STARS} (+${REBIRTH_MAX_STARS * REBIRTH_STAT_PCT_PER_STAR}% tổng chỉ số).` };
  const evoChain = Array.isArray(m.evoChain) ? m.evoChain : [];
  if (evoChain.length > 0) {
    const nextName = evoChain[0]?.name ? ` (còn lên ${evoChain[0].name})` : '';
    return { showTag: false, ok: false, reason: `${m.name} chưa tiến hoá cuối${nextName}. Trùng sinh cần dạng tiến hoá cuối + Lv.100.` };
  }
  const inBag = Number(m.slot) >= 1 && Number(m.slot) < BOX_START;
  const nextStars = stars + 1;
  const nextPct = nextStars * REBIRTH_STAT_PCT_PER_STAR;
  if (inBag && Boolean(lastProfile?.pvpLocked)) {
    return { showTag: true, ok: false, pvpLocked: true, stars, nextStars, nextPct, reason: 'Hãy hoàn tất vòng PvP/rank trước khi trùng sinh.' };
  }
  return { showTag: true, ok: true, stars, nextStars, nextPct, reason: '' };
}

function squadCard(m, idx, active, prev, { pvpLocked = false, teamCount = 0 } = {}) {
  const changed = prev.size && prev.get(m.uid) !== JSON.stringify(m);
  const canFuse = getAvailableFusions(m).length > 0;
  const canRebirth = getRebirthEligibility(m).showTag;
  const typesHtml = (m.types || []).length
    ? `<span class="mon-types">${m.types.map((t) => typeIcon(t)).join('')}</span>`
    : '';
  const xpPct = Math.max(0, Math.min(100, (n0(m.xp) / Math.max(1, n0(m.xpNeeded))) * 100));
  const bst = statTotal(m);
  const reward = m.reward || (m.rewardMove ? { id: m.rewardMove, name: BIKIP[m.rewardMove]?.n || titleMove(m.rewardMove) } : null);
  const ab = resolveMonAbility(m.dexId, m.formKey, m.ability, m.abilitySlot);
  const rawSlot = Number(m.slot) || idx + 1;
  const slotNum = String(rawSlot).padStart(2, '0');
  const isSrc = swapMode && swapSource?.slot === rawSlot;
  const isLocked = (swapMode && pvpLocked) || (releaseMode && (pvpLocked || teamCount <= 2));
  return `
  <button type="button" class="squad-card${active ? ' active' : ''}${changed ? ' flash' : ''}${canFuse ? ' has-fuse' : ''}${canRebirth ? ' has-rebirth' : ''}${isSrc ? ' is-swap-src' : ''}${isLocked ? ' is-locked-slot' : ''}" data-uid="${esc(m.uid)}" data-slot="${rawSlot}" data-name="${esc(m.name)}" data-group="team">
    <div class="sq-head">
      ${active ? '<span class="sq-active-badge">★ Ra sân</span>' : `<span class="sq-slot">#${slotNum}</span>`}
      <span class="sq-badges">
        ${canFuse ? '<span class="fuse-ready-badge" title="Đủ điều kiện dung hợp">✦ Dung hợp</span>' : ''}
        ${canRebirth ? '<span class="rebirth-ready-badge" title="Đủ điều kiện Trùng sinh (Lv.100 → Lv.1, +1★)">🔱 Trùng sinh</span>' : ''}
        ${m.isShiny ? '<span class="shiny-tag" title="Shiny">✦<span class="tag-txt"> Shiny</span></span>' : ''}
        ${m.stars ? `<span class="star-tag" title="Trùng sinh ${m.stars} lần">★${m.stars}</span>` : ''}
      </span>
    </div>
    <div class="sq-body">
      <div class="sq-stage"><img class="sq-img" decoding="async" fetchpriority="high" alt="" ${monArt(m)}></div>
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

function emptySquadSlotCard(slotNum, { pvpLocked = false } = {}) {
  const sn = String(slotNum).padStart(2, '0');
  const isSrc = swapMode && swapSource?.slot === slotNum;
  return `
  <button type="button" class="squad-card is-empty-slot${isSrc ? ' is-swap-src' : ''}${pvpLocked ? ' is-locked-slot' : ''}" data-slot="${slotNum}" data-empty="1" data-group="team" title="Đội hình · ô ${slotNum} (trống)">
    <div class="sq-head"><span class="sq-slot">#${sn}</span></div>
    <div class="sq-body is-empty">
      <span class="empty-slot-dot"></span>
      <span class="muted">Ô trống</span>
    </div>
  </button>`;
}

function boxCard(m, prev, showBoxPrefix = false) {
  const changed = prev.size && prev.get(m.uid) !== JSON.stringify(m);
  const canFuse = getAvailableFusions(m).length > 0;
  const canRebirth = getRebirthEligibility(m).showTag;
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
  <button type="button" class="mon${changed ? ' flash' : ''}${isSrc ? ' is-swap-src' : ''}${canFuse ? ' has-fuse' : ''}${canRebirth ? ' has-rebirth' : ''}" data-uid="${esc(m.uid)}" data-slot="${globalSlot}" data-name="${esc(m.name)}" data-group="box">
    <span class="mon-slot-badge" title="${esc(slotPlaceLabel(globalSlot))} (ô tổng #${globalSlot})">${slotBadge}</span>
    ${canFuse ? '<span class="fuse-ready-badge box-pos" title="Có thể dung hợp">✦ Dung hợp</span>' : ''}
    ${m.isShiny ? '<span class="shiny-tag" title="Shiny">✦<span class="tag-txt"> Shiny</span></span>' : ''}${m.stars ? `<span class="star-tag" title="Trùng sinh ${m.stars} lần">★${m.stars}</span>` : ''}
    <div class="mon-stage"><img class="mon-img" decoding="async"${showBoxPrefix && idx >= 16 ? ' loading="lazy"' : ''} alt="" ${monArt(m)}></div>
    <span class="mon-name">${esc(m.name)}</span>
    <span class="mon-meta"><span class="mon-sub">Lv.${m.level}</span>${typesHtml}</span>
    ${bst ? `<span class="mon-bst">Tổng ${fmtNum(bst)}</span>` : ''}
    ${canRebirth ? '<span class="rebirth-ready-badge box-pos" title="Đủ điều kiện Trùng sinh (Lv.100 → Lv.1, +1★)">🔱 Trùng sinh</span>' : ''}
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

// Ô đang giữ cho một con ở nơi khác. Với chế độ Xếp PKM đây vẫn là ô trống: xếp con khác vào được, dấu tự dời sang ô trống kế tiếp.
function awayBoxCard(globalSlot, { m, kind }, slotBadge) {
  const [tag, text] = AWAY_TAGS[kind];
  const name = m.name || 'Pokémon';
  return `
  <button type="button" class="mon is-empty-slot is-away is-away-${kind}" data-slot="${globalSlot}" data-empty="1" data-group="box" title="${esc(slotPlaceLabel(globalSlot))}: giữ chỗ cho ${esc(name)} ${text}">
    <span class="mon-slot-badge">${slotBadge}</span>
    <div class="mon-stage"><img class="mon-img" decoding="async" loading="lazy" alt="" ${monArt(m)}></div>
    <span class="mon-name">${esc(name)}</span>
    <span class="away-tag">${tag}</span>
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
// Bảng đổi chiêu (Thẻ Đổi Chiêu Thức): giữ trạng thái qua các lần vẽ lại hộp chi tiết.
const moveSwap = { uid: null, open: false, from: null, to: null, busy: false, msg: '', tone: '' };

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
  const evoChain = Array.isArray(m.evoChain) ? m.evoChain : [];
  const megaForms = (!evoChain.length && !m.megaViaEvo && Array.isArray(m.megaForms)) ? m.megaForms : [];
  if (!megaForms.length) openMegaPreviewKey = null;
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

  const baseAb = resolveMonAbility(m.dexId, m.formKey, m.ability, m.abilitySlot);
  const ab = isPreview
    ? resolveMonAbility(previewDex, previewForm.formKey, previewForm.ability || baseAb, m.abilitySlot)
    : baseAb;
  const abChanged = Boolean(isPreview && ab && baseAb && ab.id !== baseAb.id);
  const abHidden = isHiddenAbilityOf(isPreview ? previewDex : m.dexId, isPreview ? previewForm.formKey : m.formKey, m.abilitySlot, ab);
  const abHtml = ab ? `
    <div class="ability-card">
      <div class="ab-head">
        <span class="ab-ico" aria-hidden="true">${esc(ab.icon)}</span>
        <div class="ab-names">
          <b>${esc(ab.nameVi)}</b>
          <small>${esc(ab.nameEn)}</small>
        </div>
        ${abChanged ? '<span class="change-pill">Đổi đặc tính</span>' : ''}
        ${abHidden ? '<span class="ab-cat ab-hidden" title="Đặc tính ẩn: chỉ khoảng 10% Pokémon có">Ẩn</span>' : ''}
        <span class="ab-cat">${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</span>
      </div>
      <p class="ab-desc">${esc(ab.desc)}</p>
    </div>` : '';

  const xpPct = Math.max(0, Math.min(100, (n0(m.xp) / Math.max(1, n0(m.xpNeeded))) * 100));
  const nat = resolvePortalNature(m);
  const natMul = (k) => (!nat.fromServer ? (nat.up === k ? 1.1 : (nat.down === k ? 0.9 : 1)) : 1);
  const st = m.stats;
  let statHeading = 'Chỉ số';
  let statMeta = '';
  let stats = '';
  if (isPreview && previewCat) {
    const canScaleOwn = Boolean(!m.megaViaEvo && st && Array.isArray(previewCat.mul));
    const vals = STAT_ROWS.map(([k], i) => {
      if (canScaleOwn) {
        const baseV = Math.max(1, Math.round(n0(st[k]) * natMul(k)));
        const newV = Math.round(baseV * (Number(previewCat.mul[i]) || 1));
        return { k, label: STAT_ROWS[i][1], baseV, newV, delta: newV - baseV };
      }
      const baseV = Math.max(1, Math.round(n0(previewCat.s50b?.[i]) * (nat.up === k ? 1.1 : (nat.down === k ? 0.9 : 1))));
      const newV = Math.max(1, Math.round(n0(previewCat.s50m?.[i]) * (nat.up === k ? 1.1 : (nat.down === k ? 0.9 : 1))));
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
      const natCls = nat.up === x.k ? ' is-nat-up' : (nat.down === x.k ? ' is-nat-dn' : '');
      const natTag = nat.up === x.k
        ? '<span class="srow-nat-up" title="Tính cách tăng +10%">▲+10%</span>'
        : (nat.down === x.k ? '<span class="srow-nat-dn" title="Tính cách giảm -10%">▼-10%</span>' : '');
      const dTag = x.delta !== 0
        ? `<span class="stat-delta ${x.delta > 0 ? 'is-up' : 'is-dn'}">${x.delta > 0 ? '+' : ''}${x.delta}</span>`
        : '';
      return `<div class="srow${natCls}" title="${esc(x.label)}: ${x.baseV} → ${x.newV}"><div class="srow-top"><span>${STAT_SHORT[x.k] || x.label}${natTag}</span><span class="srow-vals">${dTag}<b>${x.newV}</b></span></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
    }).join('');
  } else if (st) {
    const view = monStatView(m, nat);
    statMeta = `Tổng ${fmtNum(view.total)}`;
    stats = view.rows.map(({ k, label, val: rawV, w }) => {
      const natCls = nat.up === k ? ' is-nat-up' : (nat.down === k ? ' is-nat-dn' : '');
      const natTag = nat.up === k
        ? '<span class="srow-nat-up" title="Tính cách tăng +10%">▲+10%</span>'
        : (nat.down === k ? '<span class="srow-nat-dn" title="Tính cách giảm -10%">▼-10%</span>' : '');
      return `<div class="srow${natCls}" title="${esc(label)}: ${rawV}"><div class="srow-top"><span>${STAT_SHORT[k] || label}${natTag}</span><b>${rawV}</b></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
    }).join('');
  }

  const natFx = nat.up && nat.down
    ? `<i class="is-up">▲${NAT_STAT_SHORT[nat.up]}</i><i class="is-dn">▼${NAT_STAT_SHORT[nat.down]}</i>`
    : '<i>Cân bằng</i>';
  const natTitle = nat.up && nat.down
    ? `${nat.nameVi} (${nat.nameEn}): +10% ${STAT_SHORT[nat.up]}, -10% ${STAT_SHORT[nat.down]} — Bấm để đổi tính cách`
    : `${nat.nameVi} (${nat.nameEn}): Trung tính — Bấm để đổi tính cách`;
  const naturePillHtml = `<button type="button" class="d-nat-pill" data-mon-item="nature" title="${esc(natTitle)}"><span class="d-nat-lbl">Tính cách</span><b>${esc(nat.nameVi)}</b>${natFx}<span class="d-nat-swap" aria-hidden="true">⇄</span></button>`;

  const swapMode = moveSwap.open && Array.isArray(m.moves) && m.moves.length > 0;
  const moveLi = (mv, extra = '', suffix = '', opts = {}) => {
    const info = resolveMoveInfo(mv, opts);
    const key = (opts.isReward ? 'rw:' : opts.isTactical ? 'tc:' : 'mv:') + (info.id || info.name);
    detailMoveInfoMap.set(key, info);
    const dot = info.type ? typeIcon(info.type) : '';
    const rightBadge = info.power > 0
      ? `<em>${info.power}</em>`
      : (info.cd > 0 ? `<em>${info.cd}s</em>` : '');
    const inner = `${extra}${dot}<span>${esc(info.name)}${suffix}</span>${rightBadge}`;
    if (swapMode && !opts.isReward) {
      const on = moveSwap.from === info.id;
      return `<li><button type="button" class="mv is-swap-pick${on ? ' is-swap-from' : ''}" data-swap-from="${esc(info.id)}" aria-pressed="${on ? 'true' : 'false'}">${inner}</button></li>`;
    }
    return `<li><button type="button" class="mv" data-mv="${esc(key)}" aria-expanded="false">${inner}</button></li>`;
  };
  const moves = Array.isArray(m.moves)
    ? m.moves.map((mv) => moveLi(mv))
    : (m.levelMoves || []).map((mv) => moveLi({ id: mv, name: titleMove(mv) }));
  const reward = m.reward || (m.rewardMove ? { id: m.rewardMove, name: BIKIP[m.rewardMove]?.n || titleMove(m.rewardMove), type: BIKIP[m.rewardMove]?.t, power: BIKIP[m.rewardMove]?.p } : null);
  for (const mv of (m.tactical || []).slice(0, 1)) moves.push(moveLi({ ...mv, type: '', power: 0 }, '', '', { isTactical: true }));
  const bikipOptions = Array.isArray(m.bikipOptions) ? m.bikipOptions : [];
  const prefBikip = String(m.preferredBikipMove || '').trim().toLowerCase();
  const isRandomBikip = !prefBikip || prefBikip === 'random' || !bikipOptions.some((o) => o.id === prefBikip);
  let fifth = '';
  if (bikipOptions.length >= 2) {
    const pickRows = bikipOptions.map((opt) => {
      const isSel = !isRandomBikip && prefBikip === opt.id;
      const liHtml = moveLi({ id: opt.id, name: opt.name, type: opt.type, power: opt.power }, '★ ', '', { isReward: true });
      const pickBtn = `<button type="button" class="bikip-pick-btn${isSel ? ' on' : ''}" data-bikip-pick="${esc(opt.id)}"${bikipBusy ? ' disabled' : ''}>${isSel ? '✓ Đang dùng' : 'Chọn'}</button>`;
      return liHtml
        .replace('<li>', `<li class="reward bikip-pick-row${isSel ? ' is-selected' : ''}">`)
        .replace('</li>', `${pickBtn}</li>`);
    }).join('');
    fifth = `<div class="d-moves-sec is-fifth">
      <h3>Chiêu thứ 5 · Bí kíp <span class="mega-badge-multi">${bikipOptions.length} bí kíp</span></h3>
      <p class="mega-hint">Chọn 1 Bí kíp cố định hoặc để Ngẫu nhiên mỗi lần đầy Nộ:</p>
      <ul class="mlist bikip-pick-list">${pickRows}</ul>
      <div class="mdesc" hidden></div>
      <button type="button" class="mega-random-opt${isRandomBikip ? ' on' : ''}" data-bikip-pick="random"${bikipBusy ? ' disabled' : ''}>
        <span class="mega-rand-ico" aria-hidden="true">🎲</span>
        <span class="mega-rand-info">
          <b>Ngẫu nhiên</b>
          <small>Tự chọn ngẫu nhiên 1 trong ${bikipOptions.length} Bí kíp mỗi lần đầy Nộ</small>
        </span>
        <span class="mega-rand-state">${isRandomBikip ? '✓ Đang chọn' : 'Chọn'}</span>
      </button>
      <div id="bikipPrefMsg" class="mega-msg"></div>
    </div>`;
  } else if (reward) {
    fifth = `<div class="d-moves-sec is-fifth"><h3>Chiêu thứ 5 · Bí kíp</h3><ul class="mlist">${moveLi(reward, '★ ', ' <small class="muted">· Nộ</small>', { isReward: true }).replace('<li>', '<li class="reward">')}</ul><div class="mdesc" hidden></div></div>`;
  }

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
  if (evoChain.length) {
    const next = evoChain[0];
    const nextArt = monArt({ dexId: next.dexId, formKey: next.formKey || null, isShiny: m.isShiny });
    const nextAb = resolveMonAbility(next.dexId, next.formKey || null, next.ability, m.abilitySlot);
    const nextTypes = (next.types || []).map(typeIcon).join('');
    const needLv = Number(next.atLevel) || 0;
    let evoHint = needLv > 0
      ? (m.level < needLv
        ? `Đạt Lv.${needLv} để tiến hóa (còn ${needLv - m.level} cấp).`
        : `Sẵn sàng tiến hóa ở Lv.${needLv}.`)
      : 'Tiến hóa khi lên cấp trên live.';
    if (evoChain.length > 1) {
      evoHint += ` · Sau đó: ${evoChain.slice(1).map((e) => `${e.name}${e.atLevel ? ` (Lv.${e.atLevel})` : ''}`).join(' → ')}`;
    }
    megaHtml = `<div class="mega-sec is-evo">
      <h3>Tiến hóa</h3>
      <div class="mega-single">
        <img class="mega-opt-img" alt="" ${nextArt}>
        <div class="mega-single-info">
          <div class="mega-single-top">
            <b>${esc(next.name)}</b>
            ${nextTypes ? `<span class="evo-types">${nextTypes}</span>` : ''}
            ${nextAb ? `<span class="mega-opt-ab" title="${esc(nextAb.nameVi)}: ${esc(nextAb.desc)}">${esc(nextAb.icon)} ${esc(nextAb.nameVi)}</span>` : ''}
          </div>
          <small>${esc(evoHint)}</small>
        </div>
        ${needLv > 0 ? `<span class="evo-lv-pill">Lv.${needLv}</span>` : ''}
      </div>
    </div>`;
  } else if (!megaForms.length) {
    megaHtml = `<div class="mega-sec is-none"><h3>Tiến hóa Mega</h3><span class="mega-none">Không có</span></div>`;
  } else if (megaForms.length === 1) {
    const f = megaForms[0];
    const key = String(f.formKey || '').toLowerCase();
    const isViewing = openMegaPreviewKey === key;
    megaHtml = `<div class="mega-sec">
      <div class="mega-single${isViewing ? ' is-viewing' : ''}">
        <img class="mega-opt-img" alt="" ${megaArtAttr(f)}>
        <div class="mega-single-info">
          <span class="mega-sec-label">${esc(secTitle)}</span>
          <b>${esc(f.name)}</b>
        </div>
        <button type="button" class="mega-preview-btn${isViewing ? ' on' : ''}" data-mega-preview="${isViewing ? '' : esc(key)}">${isViewing ? '← Gốc' : 'Xem ›'}</button>
      </div>
    </div>`;
  } else {
    const isRandomSel = !prefKey || prefKey === 'random' || prefKey.endsWith(':random');
    megaHtml = `<div class="mega-sec">
      <div class="mega-sec-head">
        <h3>${esc(secTitle)} <span class="mega-badge-multi">${megaForms.length} dạng</span></h3>
        <button type="button" class="mega-rand-chip${isRandomSel ? ' on' : ''}" data-mega-key="0:random"${megaBusy ? ' disabled' : ''}>${isRandomSel ? '✓ Ngẫu nhiên' : 'Ngẫu nhiên'}</button>
      </div>
      <div class="mega-grid">${megaForms.map((f) => {
        const key = String(f.formKey || '').toLowerCase();
        const isSel = !isRandomSel && prefKey === key;
        const isViewing = openMegaPreviewKey === key;
        return `<div class="mega-opt${isSel ? ' on' : ''}${isViewing ? ' is-viewing' : ''}">
          <img class="mega-opt-img" alt="" ${megaArtAttr(f)}>
          <div class="mega-opt-main">
            <span class="mega-opt-name">${esc(f.name)}</span>
            <div class="mega-opt-actions">
              <button type="button" class="mega-act-btn${isViewing ? ' on' : ''}" data-mega-preview="${isViewing ? '' : esc(key)}">${isViewing ? '← Gốc' : 'Xem'}</button>
              <button type="button" class="mega-act-btn is-pick${isSel ? ' on' : ''}" data-mega-key="${esc(key)}"${megaBusy ? ' disabled' : ''}>${isSel ? '✓ Đã chọn' : 'Chọn live'}</button>
            </div>
          </div>
        </div>`;
      }).join('')}</div>
      <div id="megaPrefMsg" class="mega-msg"></div>
    </div>`;
  }

  const headImgAttr = isPreview
    ? megaFormArtAttr(previewDex, previewForm.formKey, m.isShiny)
    : monArt(m);
  const monTint = hexTint(TYPE_COLOR[dispTypes[0]] || '#eab64d', isPreview ? 0.2 : 0.16);
  const rebornPill = m.stars
    ? `<span class="reborn-pill" title="Trùng sinh ${m.stars}/5 · +${m.stars * 5}% toàn bộ chỉ số">★${m.stars} +${m.stars * 5}%</span>`
    : '';
  const groupTag = isPreview
    ? `<span class="mega-preview-tag">${esc(MEGA_GROUP_VI[previewCat?.g || 'mega'])}</span>`
    : '';
  const backBtn = isPreview
    ? `<button type="button" class="mega-back-btn" data-mega-preview="">← Dạng gốc</button>`
    : '';

  const fusionOpts = getAvailableFusions(m);
  const fusionHtml = fusionOpts.length ? `<div class="fuse-card">
    <div class="mega-sec-head">
      <h3>Dung hợp Vĩnh viễn <span class="fuse-pill">Đủ điều kiện</span></h3>
    </div>
    <p class="fuse-desc">Bạn đang sở hữu đủ nguyên liệu để hợp nhất. <b>2 Pokémon gốc sẽ biến mất</b> và thế chỗ trực tiếp bởi dạng dung hợp này.</p>
    <div class="fuse-list">${fusionOpts.map((f) => {
      const fTypes = f.types.map((t) => typeIcon(t)).join('');
      // Không báo trước ra Shiny hay thường: hình xem trước luôn là dạng thường.
      const fArt = monArt({ dexId: f.coreDexId, formKey: f.formKey, isShiny: false });
      return `<div class="fuse-opt-row">
        <img class="mega-opt-img" alt="" ${fArt}>
        <div class="fuse-opt-info">
          <div class="fuse-opt-title"><b>${esc(f.targetName)}</b><span class="evo-types">${fTypes}</span></div>
          <small>Cần: ${esc(f.coreName)} + ${esc(f.partnerName)} (chưa dung hợp)</small>
        </div>
        <button type="button" class="fuse-btn" data-fuse-key="${esc(f.fuseKey)}" data-fuse-uid="${esc(m.uid)}"${fuseBusy ? ' disabled' : ''}>✦ Dung hợp</button>
      </div>`;
    }).join('')}</div>
    <div id="fuseMsg" class="mega-msg"></div>
  </div>` : '';

  const rebirthInfo = getRebirthEligibility(m);
  const inBagMon = Number(m.slot) >= 1 && Number(m.slot) < BOX_START;
  const bagCountNow = (lastProfile?.team || []).length;
  const pvpLockedNow = Boolean(lastProfile?.pvpLocked);
  const releaseDisabled = releaseBusy || (inBagMon && (pvpLockedNow || bagCountNow <= 2));
  const releaseHint = inBagMon && pvpLockedNow
    ? 'Đội hình đang khóa trong trận PvP — chỉ bỏ được sau khi kết thúc.'
    : inBagMon && bagCountNow <= 2
      ? 'Phải giữ ít nhất 2 Pokémon trong túi để tham gia PvP.'
      : `Xóa vĩnh viễn khỏi ${inBagMon ? 'Túi' : 'Box'} (không thể hoàn tác).`;
  const releaseHtml = !isPreview ? `<div class="d-release-sec">
    <div class="d-release-info">
      <h3>Bỏ Pokémon</h3>
      <p>${esc(releaseHint)}</p>
    </div>
    <button type="button" class="release-btn" data-release-uid="${esc(m.uid)}"${releaseDisabled ? ' disabled' : ''}>Bỏ vĩnh viễn</button>
    <div id="releaseMsg" class="mega-msg"></div>
  </div>` : '';

  const host = $('monDetail');
  const oldBody = host.dataset.uid === m.uid && $('monDialog').open ? host.querySelector('.d-body') : null;
  const keep = oldBody ? { top: oldBody.scrollTop, lib: host.querySelector('.move-lib-grid')?.scrollTop || 0 } : null;
  const oldHeight = oldBody?.clientHeight || 0;
  const libFor = `${m.uid}|${moveSwap.from || ''}`;
  host.dataset.uid = m.uid;
  host.innerHTML = `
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
          <div class="d-head-row-types">
            <div class="types">${types}</div>
            ${naturePillHtml}
          </div>
          <div class="d-xp-inline">
            <div class="d-xp"><span>EXP ${Math.round(xpPct)}%</span><span>${fmtNum(m.xp)} / ${fmtNum(m.xpNeeded)}</span></div>
            <div class="sbar"><i style="width:${xpPct.toFixed(1)}%"></i></div>
          </div>
        </div>
      </div>
      ${!isPreview && (walletReady || rebirthInfo.showTag) ? `<div class="d-items">
        ${walletReady && m.level < 100 ? `<button type="button" class="d-item-btn" data-mon-item="exp"><img src="${MON_ITEMS.exp_candy_5.img}" alt="">Tăng EXP</button>` : ''}
        ${rebirthInfo.showTag ? `<button type="button" class="d-item-btn is-rebirth" data-rebirth-uid="${esc(m.uid)}"${rebirthBusy || rebirthInfo.pvpLocked ? ' disabled' : ''} title="${esc(rebirthInfo.pvpLocked ? rebirthInfo.reason : `Trùng sinh về Lv.1 → ★${rebirthInfo.nextStars} (+${rebirthInfo.nextPct}% tổng chỉ số)`)}">🔱 Trùng sinh → ★${rebirthInfo.nextStars}</button>` : ''}
        ${walletReady ? `<button type="button" class="d-item-btn is-nature" data-mon-item="nature"><img src="${MON_ITEMS.nature_stone.img}" alt="">Đổi tính cách</button>` : ''}
      </div>` : ''}
      ${!isPreview && (rebirthInfo.showTag || (rebirthFeedback.uid === m.uid && rebirthFeedback.msg))
        ? `<div id="rebirthMsg" class="mega-msg${rebirthFeedback.uid === m.uid && rebirthFeedback.tone ? ` is-${rebirthFeedback.tone}` : ''}">${esc(rebirthFeedback.uid === m.uid ? rebirthFeedback.msg : (rebirthInfo.pvpLocked ? rebirthInfo.reason : ''))}</div>`
        : ''}
      ${abHtml}
      <div class="d-stats-card">
        <div class="detail-sec-head"><h3>${esc(statHeading)}</h3>${statMeta ? `<span class="detail-sec-meta">${esc(statMeta)}</span>` : ''}</div>
        <div class="slist">${stats}</div>
      </div>
      ${fusionHtml}
      ${megaHtml}
      ${moves.length ? `<div class="d-moves-sec${swapMode ? ' is-swapping' : ''}">
        <div class="detail-sec-head">
          <h3>4 chiêu <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">· ${swapMode ? 'chạm chiêu muốn thay' : 'bấm xem hiệu ứng'}</span></h3>
          ${Array.isArray(m.moves) && m.moves.length ? `<button type="button" class="btn-sm ${swapMode ? 'ghost' : 'primary btn-swap-move'}" data-toggle-movelib aria-expanded="${swapMode ? 'true' : 'false'}">${swapMode ? 'Hủy' : '⇄ Đổi chiêu'}</button>` : ''}
        </div>
        <ul class="mlist${swapMode ? ' is-swap-mode' : ''}">${moves.join('')}</ul>
        <div class="mdesc" hidden></div>
        ${Array.isArray(m.moves) && m.moves.length ? renderMoveSwapPanel(m) : ''}
      </div>` : ''}${fifth}${releaseHtml}
    </div>`;
  showMoveDesc(openMove, false);
  if (keep) {
    const grid = host.querySelector('.move-lib-grid');
    if (grid && host.dataset.libFor === libFor) grid.scrollTop = keep.lib;
    const body = host.querySelector('.d-body');
    body.scrollTop = keep.top;
    // Nội dung mới ngắn hơn cũ → chừa chỗ trống ở cuối để màn hình không tự trượt khỏi chỗ vừa bấm.
    if (keep.top - body.scrollTop > 0.5) {
      const tail = document.createElement('div');
      tail.style.flex = `0 0 ${Math.ceil(keep.top + oldHeight)}px`;
      body.append(tail);
      const extra = body.scrollHeight - body.clientHeight - keep.top;
      tail.style.flexBasis = `${Math.max(0, Math.ceil(keep.top + oldHeight - extra))}px`;
      body.scrollTop = keep.top;
    }
  }
  host.dataset.libFor = libFor;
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

function showMoveDesc(key, scroll = true) {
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
      if (scroll) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

function openDetail(uid, group = 'team') {
  if (uid !== openUid) {
    openMove = null;
    openMegaPreviewKey = null;
    Object.assign(moveSwap, { uid, open: false, from: null, to: null, msg: '', tone: '' });
  }
  if (rebirthFeedback.uid !== uid) rebirthFeedback = { uid: null, msg: '', tone: '' };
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
let bikipBusy = false;
let fuseBusy = false;

async function submitFusionAction(monUid, fuseKey) {
  const recipe = PORTAL_FUSION_RECIPES.find((r) => r.fuseKey === fuseKey);
  if (fuseBusy || !monUid || !recipe) return;
  const okConfirm = await askConfirm({
    img: monArt({ dexId: recipe.coreDexId, formKey: recipe.formKey, isShiny: false }),
    title: `Dung hợp thành ${recipe.targetName}?`,
    note: `${recipe.coreName} và ${recipe.partnerName} gốc sẽ biến mất hoàn toàn và được thay thế bởi ${recipe.targetName}.`,
    ok: 'Dung hợp',
  });
  if (!okConfirm || fuseBusy) return;
  fuseBusy = true;
  const setFuseMsg = (txt, tone = '') => {
    const el = $('fuseMsg');
    if (el) {
      el.textContent = txt;
      el.className = 'mega-msg' + (tone ? ` is-${tone}` : '');
    }
  };
  setFuseMsg(`Đang dung hợp thành ${recipe.targetName}…`, 'wait');
  try {
    if (isLocalAdminTest() && lastProfile) {
      const team = Array.isArray(lastProfile.team) ? lastProfile.team : [];
      const box = Array.isArray(lastProfile.box) ? lastProfile.box : [];
      const clicked = [...team, ...box].find((x) => x && x.uid === monUid);
      const clickedDex = Number(clicked?.dexId) || 0;
      const coreMon = clickedDex === recipe.coreDexId ? clicked : [...team, ...box].find((x) => x && x.uid !== monUid && !x.formKey && Number(x.dexId) === recipe.coreDexId);
      const partnerMon = clickedDex === recipe.partnerDexId ? clicked : [...team, ...box].find((x) => x && x.uid !== monUid && !x.formKey && Number(x.dexId) === recipe.partnerDexId);
      if (!coreMon || !partnerMon) {
        setFuseMsg(`Không tìm thấy đủ ${recipe.coreName} và ${recipe.partnerName} chưa dung hợp.`, 'err');
        return;
      }
      const coreInTeam = team.includes(coreMon);
      const partnerInTeam = team.includes(partnerMon);
      const keep = (coreInTeam || !partnerInTeam) ? coreMon : partnerMon;
      const drop = keep === coreMon ? partnerMon : coreMon;
      keep.dexId = recipe.coreDexId;
      keep.formKey = recipe.formKey;
      keep.name = recipe.targetName;
      keep.types = [...recipe.types];
      keep.level = Math.max(Number(coreMon.level) || 1, Number(partnerMon.level) || 1);
      keep.stars = Math.max(Number(coreMon.stars) || 0, Number(partnerMon.stars) || 0);
      const coreShiny = Boolean(coreMon.isShiny);
      const partnerShiny = Boolean(partnerMon.isShiny);
      keep.isShiny = coreShiny === partnerShiny ? coreShiny : Math.random() < 0.5;
      const natPool = ACTIVE_NATURES.length ? ACTIVE_NATURES : POKEMON_NATURES;
      keep.nature = (natPool[Math.floor(Math.random() * natPool.length)] || natPool[0]).id;
      keep.evoChain = [];
      const tDrop = team.indexOf(drop);
      if (tDrop >= 0) team.splice(tDrop, 1);
      const bDrop = box.indexOf(drop);
      if (bDrop >= 0) box.splice(bDrop, 1);
      openUid = keep.uid;
      render(lastProfile);
      setFuseMsg(`Dung hợp thành công! Đã nhận ${recipe.targetName}.`, 'ok');
      return;
    }
    const { data: actionId, error } = await sb.rpc('request_mega_pref', { p_mon_uid: monUid, p_mega_key: fuseKey });
    if (error) {
      setFuseMsg(errText(error), 'err');
      return;
    }
    const finalRow = await pollPortalAction('player_mega_actions', actionId);
    if (!finalRow) {
      setFuseMsg(QUEUED_MSG, 'ok');
      await loadProfile(myId);
      setFuseMsg(QUEUED_MSG, 'ok');
    } else if (finalRow.status === 'done') {
      await loadProfile(myId);
      // Con đang xem có thể là con đã hoà vào con kia → chuyển sang con vừa dung hợp.
      const all = [...(lastProfile?.team || []), ...(lastProfile?.box || [])];
      const kept = all.find((m) => m && [finalRow.result?.core, finalRow.result?.partner].includes(m.uid));
      if (kept && openUid === monUid) {
        openUid = kept.uid;
        Object.assign(itemUse, { uid: kept.uid, msg: finalRow.message || 'Dung hợp thành công!', tone: 'ok' });
        renderDetail();
      }
      setFuseMsg(finalRow.message || `Dung hợp thành công thành ${recipe.targetName}!`, 'ok');
    } else {
      setFuseMsg(finalRow.message || 'Không thể dung hợp lúc này.', 'err');
    }
  } finally {
    fuseBusy = false;
  }
}

// Máy chủ web đã làm xong (có result) → xong ngay, không cần live. Chỉ khi máy chủ chưa có dữ liệu Pokémon đó mới phải chờ game.
const QUEUED_MSG = 'Đã lưu! Sẽ tự áp dụng khi bật live.';
let gameSeemsOff = false;
async function pollPortalAction(table, actionId) {
  const deadline = Date.now() + (gameSeemsOff ? 2000 : 9000);
  while (Date.now() < deadline) {
    const { data: row, error } = await sb.from(table).select('*').eq('id', actionId).maybeSingle();
    if (error) return null;
    if (row?.result) return { ...row, status: 'done' };
    if (row && row.status !== 'pending') {
      gameSeemsOff = false;
      return row;
    }
    await new Promise((r) => setTimeout(r, 650));
  }
  gameSeemsOff = true;
  return null;
}

// ---- Dùng vật phẩm trong túi (Kẹo EXP / Đá tính cách / Rương): máy chủ trừ 1 cái và ra kết quả ngay, kể cả khi tắt live;
// bật live thì game làm đúng kết quả đó (supabase/portal-items.sql).
const itemUse = { uid: null, busy: false, msg: '', tone: '' };
async function useWalletItem(item, monUid = '-') {
  // Đợi các lệnh mua/dùng đang xếp hàng xong trước để máy chủ có đủ số lượng trong ví.
  await walletActionQueue;
  // Máy chủ ra kết quả ngay (không cần live); game chỉ làm theo kết quả đó.
  const now = await sb.rpc('use_item_now', { p_item: item, p_mon_uid: monUid || '-' });
  const missing = now.error && (now.error.code === 'PGRST202' || /use_item_now/.test(now.error.message || ''));
  if (!now.error && now.data && !now.data.queued) {
    if (wallet) {
      wallet.items = { ...(wallet.items || {}), [item]: Math.max(0, walletItemCount(item) - 1) };
      applyWallet();
    }
    if (myId) await loadProfile(myId, { force: true });
    void loadWallet();
    return { ok: true, message: now.data.message || 'Đã dùng vật phẩm.' };
  }
  const { data: actionId, error } = missing
    ? await sb.rpc('use_item', { p_item: item, p_mon_uid: monUid || '-' })
    : { data: now.data?.id, error: now.error };
  void loadWallet({ force: true });
  if (error) return { ok: false, message: errText(error) };
  const row = await pollPortalAction('player_mega_actions', actionId);
  void loadWallet({ force: true });
  if (!row) {
    if (myId) void loadProfile(myId, { force: true });
    return { ok: null, message: `${QUEUED_MSG} Không dùng được thì tự hoàn lại vật phẩm.` };
  }
  if (row.status === 'done') {
    if (myId) await loadProfile(myId, { force: true });
    return { ok: true, message: row.message || 'Đã dùng vật phẩm.' };
  }
  return { ok: false, message: `${row.message || 'Không dùng được.'} Vật phẩm đã được hoàn lại.` };
}

// Cấp + thanh EXP sau khi cộng exp, cùng luật với use_item_now (Lv.100 thì EXP về 0).
const EXP_RULES = window.PKM_EXP_RULES || null;
function expAfter(m, exp) {
  if (!EXP_RULES || !m) return null;
  let level = Math.max(1, n0(m.level));
  let xp = n0(m.xp) + exp;
  while (level < 100 && xp >= EXP_RULES.xp[level - 1]) {
    xp -= EXP_RULES.xp[level - 1];
    level += 1;
  }
  const evo = (Array.isArray(m.evoChain) ? m.evoChain : []).filter((e) => level > n0(m.level) && level >= n0(e.atLevel)).pop();
  return { level, xp: level >= 100 ? 0 : xp, xpNeeded: EXP_RULES.xp[level - 1], evoName: evo?.name || '' };
}

// Khối "Lv.40 → Lv.43" + thanh EXP trước / sau. a, b: { level, xp, xpNeeded }
function expChangeHtml(a, b, labels = ['Hiện tại', 'Sau khi dùng']) {
  const bar = (label, x, cls) => {
    const maxed = n0(x.level) >= 100;
    const pct = maxed ? 100 : Math.max(0, Math.min(100, (n0(x.xp) / Math.max(1, n0(x.xpNeeded))) * 100));
    return `<div class="exp-row ${cls}">
      <div class="exp-row-top"><span>${label} · <b>Lv.${n0(x.level)}</b></span><span>${maxed ? 'Cấp tối đa' : `${fmtNum(x.xp)} / ${fmtNum(x.xpNeeded)} (${Math.round(pct)}%)`}</span></div>
      <div class="sbar"><i style="width:${pct.toFixed(1)}%"></i></div>
    </div>`;
  };
  const up = n0(b.level) - n0(a.level);
  return `<div class="exp-change">
    <div class="exp-lv"><span>Lv.${n0(a.level)}</span><i aria-hidden="true">→</i><b>Lv.${n0(b.level)}</b><small>${up > 0 ? `+${up} cấp` : 'chưa lên cấp'}</small></div>
    ${bar(labels[0], a, 'is-old')}${bar(labels[1], b, 'is-new')}
  </div>`;
}
const itemUseExpHtml = () => (itemUse.tone === 'ok' && itemUse.exp ? expChangeHtml(itemUse.exp.from, itemUse.exp.to, ['Trước', 'Bây giờ']) : '');

async function useItemOnMon(item, monUid, ask = true) {
  if (itemUse.busy || !monUid) return;
  const info = MON_ITEMS[item];
  if (!info) return;
  const mon = findMon(monUid);
  const next = info.exp ? expAfter(mon, info.exp) : null;
  const okConfirm = !ask || await askConfirm({
    img: `src="${esc(info.img)}"`,
    title: info.ask,
    html: next ? expChangeHtml(mon, next) : '',
    note: next?.evoName ? `${mon.name} sẽ tiến hoá thành ${next.evoName}!` : '',
    rows: [
      ['Pokémon', mon?.name || 'Pokémon này'],
      ['Tác dụng', info.effect],
      ['Trong túi', `${fmtNum(walletItemCount(item))} cái`],
    ],
    ok: 'Dùng ngay',
  });
  if (!okConfirm || itemUse.busy) return;
  const before = findMon(monUid);
  const afterOpt = info.exp ? expAfter(before, info.exp) : null;
  const from = info.exp && before ? { level: before.level, xp: before.xp, xpNeeded: before.xpNeeded } : null;

  // Kẹo EXP không tiến hoá: biết chắc cấp/EXP mới → hiện ngay 0ms và xếp hàng gửi tuần tự lên máy chủ.
  if (info.exp && walletReady && wallet && walletItemCount(item) > 0 && before && n0(before.level) < 100 && afterOpt && !afterOpt.evoName) {
    const reqId = myId;
    const lv0 = Math.max(1, n0(before.level));
    const expK = Math.round(info.exp / 1000);
    wallet.items = { ...(wallet.items || {}), [item]: Math.max(0, walletItemCount(item) - 1) };
    before.level = afterOpt.level;
    before.xp = afterOpt.xp;
    before.xpNeeded = afterOpt.xpNeeded;
    const optMsg = `${before.name || 'Pokémon'} +${expK}.000 EXP${afterOpt.level > lv0 ? ` → Lv.${lv0} lên Lv.${afterOpt.level}` : ''}.`;
    Object.assign(itemUse, {
      uid: monUid,
      item,
      busy: false,
      msg: optMsg,
      tone: 'ok',
      exp: { from, to: { level: afterOpt.level, xp: afterOpt.xp, xpNeeded: afterOpt.xpNeeded } },
    });
    profileDirty.me = true;
    profileDirty.team = true;
    if (!$('tabTeam')?.hidden && lastProfile) renderTeamTab(lastProfile);
    if (openUid === monUid) renderDetail();
    applyWallet();

    expQueuePending += 1;
    expQueueUid = monUid;
    walletOptimisticPending += 1;
    beginOptimistic();
    walletActionQueue = walletActionQueue.then(async () => {
      if (myId !== reqId) return;
      try {
        const now = await sb.rpc('use_item_now', { p_item: item, p_mon_uid: monUid });
        const missing = now.error && (now.error.code === 'PGRST202' || /use_item_now/.test(now.error.message || ''));
        if (now.error && !missing) {
          expQueueError = errText(now.error);
          return;
        }
        if (!missing && now.data && !now.data.queued) return;
        const { data: actionId, error } = missing
          ? await sb.rpc('use_item', { p_item: item, p_mon_uid: monUid })
          : { data: now.data?.id, error: now.error };
        if (error) { expQueueError = errText(error); return; }
        const row = await pollPortalAction('player_mega_actions', actionId);
        if (!row) expQueueError = `${QUEUED_MSG} Không dùng được thì tự hoàn lại vật phẩm.`;
        else if (row.status !== 'done') expQueueError = `${row.message || 'Không dùng được.'} Vật phẩm đã được hoàn lại.`;
      } catch (err) {
        expQueueError = errText(err);
      } finally {
        expQueuePending = Math.max(0, expQueuePending - 1);
        walletOptimisticPending = Math.max(0, walletOptimisticPending - 1);
        const doneBurst = expQueuePending === 0;
        const errMsg = doneBurst ? expQueueError : '';
        const errUid = expQueueUid;
        if (doneBurst) expQueueError = '';
        endOptimistic({ reconcile: doneBurst, tiktokId: reqId });
        if (doneBurst && myId === reqId) {
          if (errMsg || walletOptimisticPending === 0) void loadWallet({ force: Boolean(errMsg) });
          if (errMsg) {
            Object.assign(itemUse, { uid: errUid, msg: errMsg, tone: 'err', exp: null });
            renderMonItem();
            refreshBag();
          }
        }
      }
    });
    return;
  }

  Object.assign(itemUse, { uid: monUid, item, busy: true, msg: 'Đang dùng…', tone: 'wait', exp: null });
  renderMonItem();
  refreshBag();
  try {
    const r = await useWalletItem(item, monUid);
    const after = r.ok && from ? findMon(monUid) : null; // hồ sơ vừa tải lại = kết quả thật của máy chủ
    if (after) itemUse.exp = { from, to: { level: after.level, xp: after.xp, xpNeeded: after.xpNeeded } };
    Object.assign(itemUse, { msg: r.message, tone: r.ok ? 'ok' : (r.ok === null ? 'wait' : 'err') });
  } catch (err) {
    Object.assign(itemUse, { msg: errText(err), tone: 'err' });
  } finally {
    itemUse.busy = false;
    if (openUid === monUid) renderDetail();
    renderMonItem();
    refreshBag();
  }
}

// ---- Hộp "Tăng EXP" / "Đổi tính cách" mở ngay trên trang Pokémon: có sẵn thì dùng, hết thì mua tại chỗ.
const shopCost = (id) => SHOP_ITEMS.find((x) => x.id === id)?.cost || 0;

/** Mua 1 món ngay tại chỗ đang đứng (không chuyển sang Cửa hàng) — phản hồi ngay, đồng bộ tuần tự theo hàng đợi ví. */
async function buyHere(id) {
  const cost = shopCost(id);
  if (walletReady && wallet && id !== 'expand_box' && currentCoins >= cost) {
    const reqId = myId;
    wallet.coins = Math.max(0, n0(wallet.coins) - cost);
    wallet.items = { ...(wallet.items || {}), [id]: walletItemCount(id) + 1 };
    applyWallet();
    walletOptimisticPending += 1;
    walletActionQueue = walletActionQueue.then(async () => {
      if (myId !== reqId) return;
      try {
        const { data, error } = await sb.rpc('shop_buy', { p_item: id, p_qty: 1 });
        if (error) {
          if (myId === reqId) {
            await loadWallet({ force: true });
            const errTxt = errText(error);
            if ($('monItemDialog')?.open) { Object.assign(monItem, { msg: errTxt, tone: 'err' }); renderMonItem(); }
            if (moveSwap.open && openUid) { Object.assign(moveSwap, { msg: errTxt, tone: 'err' }); renderDetail(); }
          }
          return;
        }
        if (wallet && data && walletOptimisticPending <= 1) {
          wallet.coins = n0(data.coins);
          wallet.items = data.items || wallet.items;
          applyWallet();
        }
      } catch (err) {
        if (myId === reqId) await loadWallet({ force: true });
      } finally {
        walletOptimisticPending = Math.max(0, walletOptimisticPending - 1);
      }
    });
    return { ok: true, message: '' };
  }
  if (shopBuyBusy) return { ok: false, message: 'Đang mua, đợi một chút…' };
  shopBuyBusy = true;
  try {
    await walletActionQueue;
    const { data, error } = await sb.rpc('shop_buy', { p_item: id, p_qty: 1 });
    if (error) return { ok: false, message: errText(error) };
    if (wallet && data) {
      wallet.coins = n0(data.coins);
      wallet.items = data.items || wallet.items;
    }
    return { ok: true, message: '' };
  } catch (err) {
    return { ok: false, message: errText(err) };
  } finally {
    shopBuyBusy = false;
    applyWallet();
  }
}

const monItem = { uid: null, kind: 'exp', pick: 'exp_candy_1', msg: '', tone: '' };

function openMonItem(kind, uid) {
  if (!walletReady) { closeDetail(); switchProfileTab('shop'); openShopItem(kind === 'exp' ? 'exp_candy_1' : 'nature_stone'); return; }
  const pick = kind === 'exp' ? (EXP_CANDY_IDS.find((id) => walletItemCount(id) > 0) || 'exp_candy_1') : 'nature_stone';
  Object.assign(monItem, { uid, kind, pick, msg: '', tone: '' });
  if (!itemUse.busy) Object.assign(itemUse, { msg: '', tone: '', exp: null });
  const dlg = $('monItemDialog');
  if (!dlg.open) dlg.showModal();
  renderMonItem();
}

function renderMonItem() {
  const dlg = $('monItemDialog');
  if (!dlg?.open) return;
  const m = findMon(monItem.uid);
  if (!m) { dlg.close(); return; }
  const isExp = monItem.kind === 'exp';
  const id = monItem.pick;
  const have = walletItemCount(id);
  const cost = shopCost(id);
  const busy = itemUse.busy || shopBuyBusy;
  const maxed = isExp && n0(m.level) >= 100;
  const used = itemUse.uid === m.uid && itemUse.item && (isExp ? EXP_CANDY_IDS.includes(itemUse.item) : itemUse.item === 'nature_stone') ? itemUse : null;
  const { msg, tone } = monItem.msg ? monItem : (used || monItem);
  const next = isExp && !maxed ? expAfter(m, MON_ITEMS[id].exp) : null;
  const nat = resolvePortalNature(m);
  const body = isExp
    ? `<div class="mi-candies" role="radiogroup" aria-label="Chọn kẹo EXP">${EXP_CANDY_IDS.map((c) => {
        const n = walletItemCount(c);
        return `<button type="button" class="mi-candy${c === id ? ' is-on' : ''}" role="radio" aria-checked="${c === id}" data-mi-pick="${c}"${busy ? ' disabled' : ''}>
          <img src="${MON_ITEMS[c].img}" alt=""><b>${MON_ITEMS[c].effect}</b><small class="${n > 0 ? 'is-have' : ''}">${n > 0 ? `Có ${fmtNum(n)}` : `${fmtNum(shopCost(c))} xu`}</small></button>`;
      }).join('')}</div>
      ${maxed ? '<p class="cf-note">Pokémon đã đạt Lv.100.</p>' : (next ? expChangeHtml(m, next) : '')}
      ${next?.evoName ? `<p class="cf-note mi-evo">${esc(m.name)} sẽ tiến hoá thành ${esc(next.evoName)}!</p>` : ''}`
    : `<div class="mi-nature"><img src="${MON_ITEMS.nature_stone.img}" alt="">
        <div><small>Tính cách hiện tại</small><b>${esc(nat.nameVi)}</b>
        <span>${nat.up && nat.down ? `<i class="is-up">▲${STAT_SHORT[nat.up]} +10%</i> <i class="is-dn">▼${STAT_SHORT[nat.down]} -10%</i>` : 'Cân bằng'}</span></div></div>
      <p class="cf-note">Đổi ngẫu nhiên sang 1 tính cách khác. ${have > 0 ? `Bạn có ${fmtNum(have)} đá.` : 'Bạn chưa có đá.'}</p>`;
  const lacking = have <= 0 && currentCoins < cost;
  const label = busy ? 'Đang xử lý…'
    : have > 0 ? (isExp ? 'Dùng ngay' : 'Đổi ngay · 1 đá')
      : lacking ? `Thiếu xu (cần ${fmtNum(cost)}) · Quyên góp` : `Mua · ${fmtNum(cost)} xu`;
  dlg.innerHTML = `
    <h3>${isExp ? 'Tăng EXP' : 'Đổi tính cách'}</h3>
    <div class="mi-sub"><span>${esc(m.name)} · Lv.${n0(m.level)}</span><span>${SHOP_COIN_SVG}${fmtNum(currentCoins)} xu</span></div>
    ${body}
    ${msg ? `<p class="d-item-msg is-${esc(tone || 'wait')}" role="status">${esc(msg)}</p>` : ''}
    <div class="cf-btns">
      <button type="button" class="ghost" data-mi-close>Đóng</button>
      <button type="button" class="primary" data-mi-go${busy || maxed ? ' disabled' : ''}>${label}</button>
    </div>`;
}

async function monItemGo() {
  const { pick: id, uid } = monItem;
  if (itemUse.busy || shopBuyBusy) return;
  monItem.msg = '';
  if (walletItemCount(id) > 0) { await useItemOnMon(id, uid, false); return; }
  if (currentCoins < shopCost(id)) {
    $('monItemDialog').close();
    closeDetail();
    switchProfileTab('topup');
    return;
  }
  const buying = buyHere(id);
  renderMonItem();
  const r = await buying;
  const name = SHOP_ITEMS.find((x) => x.id === id)?.name.replace(/ \(.*/, '') || 'vật phẩm';
  if (monItem.uid === uid) Object.assign(monItem, { msg: r.ok ? `Đã mua 1 ${name}. Bấm nút bên dưới để dùng.` : r.message, tone: r.ok ? 'ok' : 'err' });
  renderMonItem();
}

$('monItemDialog')?.addEventListener('click', (e) => {
  if (e.target === $('monItemDialog') || e.target.closest('[data-mi-close]')) { $('monItemDialog').close(); return; }
  const pick = e.target.closest('[data-mi-pick]')?.dataset.miPick;
  if (pick) {
    Object.assign(monItem, { pick, msg: '', tone: '' });
    if (!itemUse.busy) Object.assign(itemUse, { msg: '', tone: '', exp: null });
    renderMonItem();
    return;
  }
  if (e.target.closest('[data-mi-go]')) void monItemGo();
});

// "Mở rương: move=Tên 3/5 | …" (tin nhắn máy live) → thẻ mảnh bí kíp cho hiệu ứng mở rương
function parseChestDrops(message) {
  const body = String(message || '').replace(/^Mở rương:\s*/, '').split(' · ')[0];
  return body.split(' | ').map((part) => {
    const m = part.match(/^([a-z0-9-]+)=(.+?)\s+(\d+)\/(\d+)$/);
    if (!m) return null;
    const cat = BIKIP[m[1]] || {};
    return { move: m[1], name: cat.n || m[2], type: cat.t || '', power: cat.p || 0, legendary: Boolean(cat.l), progress: `${m[3]}/${m[4]}` };
  }).filter(Boolean);
}

async function openRealChest() {
  if (chestBusy) return;
  if (walletItemCount('bikip_chest') < 1) {
    $('chestDialog')?.close();
    openShopItem('bikip_chest');
    return;
  }
  chestBusy = true;
  renderChestDialog([], 'shaking', 'Đang mở rương bí kíp…');
  try {
    const r = await useWalletItem('bikip_chest', '-');
    chestBusy = false;
    const drops = r.ok ? parseChestDrops(r.message) : [];
    const unlocked = String(r.message || '').split(' · Mở khóa: ')[1];
    renderChestDialog(drops, drops.length ? 'opened' : 'idle', r.ok
      ? `Nhận ${drops.length} mảnh bí kíp!${unlocked ? ` Mở khóa bí kíp: ${unlocked}` : ''} Còn ${walletItemCount('bikip_chest')} rương.`
      : r.message);
  } catch (err) {
    chestBusy = false;
    renderChestDialog([], 'idle', errText(err));
  }
}

// ---- Đổi chiêu bằng Thẻ Đổi Chiêu Thức: chọn chiêu cần thay → chọn chiêu mới → đổi ngay trên máy chủ web, live làm theo.
function getMoveCardCount() {
  if (walletReady) return walletItemCount('move_relearn');
  if (isLocalAdminTest()) return Math.max(0, Number(localStorage.getItem(LOCAL_ADMIN_CARDS_KEY) || 0));
  return n0(lastProfile?.items?.moveRelearnCards ?? lastProfile?.moveCards ?? 0);
}

function useMoveCard() {
  if (walletReady || !isLocalAdminTest()) return; // ví thật: máy chủ đã trừ thẻ (request_move_swap) // bản thật: máy chủ cửa hàng trừ thẻ khi bật backend
  try { localStorage.setItem(LOCAL_ADMIN_CARDS_KEY, String(Math.max(0, getMoveCardCount() - 1))); } catch { /* ignore */ }
}

const moveSwapKeyPart = (id) => String(id || '').trim().toLowerCase().replace(/-/g, '_');

// Ghi chú chiêu ngay trong khung đổi chiêu: chiêu mới đang chọn, chưa chọn thì là chiêu đang dùng (để so sánh).
function moveSwapDescHtml(info, isNew) {
  return `<div class="move-swap-desc${isNew ? ' is-new' : ''}" aria-live="polite">
    <div class="move-swap-desc-head">${info.type ? typeIcon(info.type) : ''}<b>${esc(info.name)}</b><small>${isNew ? 'Chiêu mới' : 'Đang dùng'}</small></div>
    ${renderMoveDescHtml(info)}
  </div>`;
}

function renderMoveSwapPanel(m) {
  if (!moveSwap.open) return '';
  const cards = getMoveCardCount();
  const attacks = (m.moves || []).map((mv) => resolveMoveInfo(mv)).filter((x) => x.id);
  const tacticals = (m.tactical || []).slice(0, 1).map((mv) => resolveMoveInfo({ ...mv, type: '', power: 0 }, { isTactical: true })).filter((x) => x.id);
  const fromTac = tacticals.find((x) => x.id === moveSwap.from) || null;
  const fromInfo = attacks.find((x) => x.id === moveSwap.from) || fromTac;
  // Chiêu tấn công → thư viện chiêu tấn công của loài (tách chiêu mở khóa & chiêu mạnh bị khóa); chiêu hỗ trợ → chiêu hỗ trợ của loài + chiêu gốc/đã mở.
  const freeSet = getFreeSwapMoveSet(m);
  const lockedSet = fromTac ? new Set() : getLockedMoveSetForMon(m);
  const rawAttackLib = fromTac ? [] : getMoveLibraryForMon(m).map((id) => resolveMoveInfo({ id }));
  const lockedLib = fromTac ? [] : rawAttackLib.filter((x) => lockedSet.has(x.id));
  let lib;
  if (fromTac) {
    const tacMap = new Map();
    const tacCur = new Set(tacticals.map((x) => x.id));
    for (const t of (Array.isArray(m.tacticalLibrary) ? m.tacticalLibrary : [])) {
      const id = String(t?.id || '').trim().toLowerCase();
      if (!id || tacCur.has(id) || tacMap.has(id)) continue;
      tacMap.set(id, resolveMoveInfo({ ...t, type: '', power: 0 }, { isTactical: true }));
    }
    for (const id of freeSet) {
      if (!id || tacCur.has(id) || tacMap.has(id)) continue;
      if (!MOVE_FX[id] || Number(MOVE_FX[id]?.p) > 0) continue;
      tacMap.set(id, resolveMoveInfo({ id, type: '', power: 0 }, { isTactical: true }));
    }
    lib = [...tacMap.values()].sort((a, b) => Number(freeSet.has(b.id)) - Number(freeSet.has(a.id)));
  } else {
    lib = rawAttackLib.filter((x) => !lockedSet.has(x.id));
  }
  const to = fromInfo && lib.some((x) => x.id === moveSwap.to) ? moveSwap.to : null;
  const toInfo = to ? lib.find((x) => x.id === to) : null;
  const isFreeTo = Boolean(to && freeSet.has(to));
  const busy = moveSwap.busy;
  const toneCls = moveSwap.tone === 'ok' ? ' ok' : (moveSwap.tone === 'wait' ? ' is-wait' : '');
  const msgHtml = `<p id="moveLibMsg" class="msg${toneCls}" role="status">${esc(moveSwap.msg)}</p>`;
  const cardsHtml = `<span class="move-card-count">${fmtNum(cards)} thẻ</span>`;
  if (!fromInfo) {
    return `<div id="moveLibPanel" class="move-swap-box">
      <div class="move-swap-hint">Chạm 1 chiêu ở trên để thay ${cardsHtml}</div>
      ${msgHtml}
    </div>`;
  }
  const lockTip = 'Tiến hóa để mở khóa';
  const chip = (info) => {
    const on = info.id === to;
    const isFree = freeSet.has(info.id);
    const statBadge = info.power > 0 ? `<em>${info.power}</em>` : (info.cd > 0 ? `<em class="is-cd">${info.cd}s</em>` : '');
    const freeTag = isFree ? '<em class="is-free-tag">0 thẻ</em>' : '';
    return `<button type="button" class="move-lib-chip${on ? ' is-on' : ''}${isFree ? ' is-free' : ''}" data-pick-lib-move="${esc(info.id)}"${busy ? ' disabled' : ''} aria-pressed="${on ? 'true' : 'false'}" title="${esc(info.mainText || '')}">${info.type ? typeIcon(info.type) : ''}<span>${esc(info.name)}</span>${freeTag}${statBadge}</button>`;
  };
  const lockedChip = (info) => {
    const badge = info.power > 0 ? `<em>${info.power}</em>` : '';
    return `<button type="button" class="move-lib-chip is-locked" disabled aria-disabled="true" title="${esc(lockTip)}"><i class="move-lock-ico" aria-hidden="true">🔒</i>${info.type ? typeIcon(info.type) : ''}<span>${esc(info.name)}</span>${badge}</button>`;
  };
  let actionBtn = '';
  if (lib.length) {
    if (to && !isFreeTo && cards <= 0) {
      const cost = shopCost('move_relearn');
      actionBtn = `<button type="button" class="primary btn-sm move-swap-go" data-move-swap-buy${busy || shopBuyBusy ? ' disabled' : ''}>${shopBuyBusy ? 'Đang mua…' : (currentCoins < cost ? `Thiếu xu (cần ${cost}) · Quyên góp` : `Mua 1 Thẻ Đổi Chiêu · ${cost} xu`)}</button>`;
    } else {
      const label = busy ? 'Đang đổi…' : (toInfo ? (isFreeTo ? `Đổi lại ${toInfo.name} · Miễn phí` : `Đổi sang ${toInfo.name} · 1 thẻ`) : 'Chọn chiêu mới');
      actionBtn = `<button type="button" class="primary btn-sm move-swap-go${isFreeTo ? ' is-free' : ''}" data-move-swap-go data-move-swap-free="${isFreeTo ? '1' : '0'}"${!to || busy ? ' disabled' : ''}>${esc(label)}</button>`;
    }
  }
  const hasAnyChip = lib.length > 0 || lockedLib.length > 0;
  const lockNoteHtml = lockedLib.length
    ? '<p class="move-swap-lock-note">🔒 Tiến hóa để mở khóa</p>'
    : '';
  const emptyNoteHtml = !lib.length
    ? `<p class="move-swap-empty">${fromTac ? 'Loài này không có chiêu hỗ trợ nào khác trong bộ skill.' : (lockedLib.length ? 'Chưa có chiêu tấn công nào khác mở khóa ở dạng hiện tại.' : 'Loài này không còn chiêu tấn công nào khác để đổi.')}</p>`
    : '';
  return `<div id="moveLibPanel" class="move-swap-box">
    <div class="move-swap-hint"><span class="move-swap-from">Thay <b>${esc(fromInfo.name)}</b> bằng:</span>${cardsHtml}</div>
    ${hasAnyChip ? `<div class="move-lib-grid${fromTac ? ' is-tac' : ''}">${lib.map(chip).join('')}${lockedLib.map(lockedChip).join('')}</div>` : ''}
    ${lockNoteHtml}
    ${emptyNoteHtml}
    ${moveSwapDescHtml(toInfo || fromInfo, Boolean(toInfo))}
    ${actionBtn}
    ${msgHtml}
  </div>`;
}

async function submitMoveSwap(monUid, megaKey, { consumeCard = false, free = false, from = '', to = '' } = {}) {
  if (moveSwap.busy || !monUid || !megaKey) return;
  const viaWallet = walletReady && from && to;
  moveSwap.busy = true;
  moveSwap.msg = 'Đang đổi chiêu…';
  moveSwap.tone = 'wait';
  if (openUid === monUid) renderDetail();
  try {
    if (viaWallet) await walletActionQueue;
    const { data: actionId, error } = viaWallet
      ? await sb.rpc('request_move_swap', { p_mon_uid: monUid, p_from: from, p_to: to })
      : await sb.rpc('request_mega_pref', { p_mon_uid: monUid, p_mega_key: megaKey });
    if (error) {
      moveSwap.msg = errText(error);
      moveSwap.tone = 'err';
      return;
    }
    if (viaWallet && wallet && !free) {
      wallet.items = { ...(wallet.items || {}), move_relearn: Math.max(0, walletItemCount('move_relearn') - 1) };
      applyWallet();
    }
    const row = await pollPortalAction('player_mega_actions', actionId);
    if (!row) {
      moveSwap.msg = `${QUEUED_MSG} Không đổi được thì tự hoàn lại thẻ.`;
      void loadProfile(myId, { force: true });
      if (viaWallet) void loadWallet({ force: true });
      moveSwap.tone = 'wait';
    } else if (row.status === 'done') {
      if (consumeCard) useMoveCard();
      moveSwap.from = null;
      moveSwap.to = null;
      moveSwap.msg = row.message || 'Đã đổi chiêu!';
      moveSwap.tone = 'ok';
      await loadProfile(myId, { force: true });
    } else {
      moveSwap.msg = row.message || 'Không đổi được chiêu (thẻ không bị trừ).';
      moveSwap.tone = 'err';
      if (viaWallet) void loadWallet({ force: true });
    }
  } catch (err) {
    moveSwap.msg = errText(err);
    moveSwap.tone = 'err';
  } finally {
    moveSwap.busy = false;
    if (openUid === monUid) renderDetail();
  }
}

async function submitMegaPref(monUid, megaKey) {
  if (!monUid || !megaKey) return;
  const setMegaMsg = (txt, tone = '') => {
    const el = $('megaPrefMsg');
    if (el) {
      el.textContent = txt;
      el.className = 'mega-msg' + (tone ? ` is-${tone}` : '');
    }
  };
  const isRand = megaKey === '0:random' || megaKey === 'random';
  const mon = findMon(monUid);
  const reqId = myId;
  // Cập nhật ngay trên giao diện rồi gửi tuần tự lên máy chủ; lỗi mới hoàn tác.
  if (mon) {
    mon.preferredMegaKey = isRand ? null : megaKey;
    if (openUid === monUid) renderDetail();
    setMegaMsg(isRand ? 'Đã đặt chế độ Ngẫu nhiên!' : 'Đã lưu dạng Tiến hóa Mega!', 'ok');
  } else {
    setMegaMsg(isRand ? 'Đang lưu chế độ Ngẫu nhiên…' : 'Đang lưu dạng Mega…', 'wait');
  }
  beginOptimistic();
  prefQueue = prefQueue.then(async () => {
    if (myId !== reqId) return;
    let needReconcile = !mon;
    try {
      const { error } = await sb.rpc('request_mega_pref', { p_mon_uid: monUid, p_mega_key: megaKey });
      if (error) {
        needReconcile = true;
        if (openUid === monUid) setMegaMsg(errText(error), 'err');
      }
    } catch (err) {
      needReconcile = true;
      if (openUid === monUid) setMegaMsg(errText(err), 'err');
    } finally {
      endOptimistic({ reconcile: needReconcile, tiktokId: reqId });
    }
  });
}

async function submitBikipPref(monUid, choice) {
  if (!monUid || !choice) return;
  const setBkMsg = (txt, tone = '') => {
    const el = $('bikipPrefMsg');
    if (el) {
      el.textContent = txt;
      el.className = 'mega-msg' + (tone ? ` is-${tone}` : '');
    }
  };
  const norm = String(choice).trim().toLowerCase();
  const isRand = norm === 'random';
  const encodedKey = isRand ? '0:bikip_random' : `0:bikip_${norm.replace(/-/g, '_')}`;
  const mon = findMon(monUid);
  const reqId = myId;
  if (mon) {
    if (isRand) {
      mon.preferredBikipMove = null;
    } else {
      const opt = (mon.bikipOptions || []).find((o) => o.id === norm);
      if (opt) {
        mon.preferredBikipMove = opt.id;
        mon.rewardMove = opt.id;
        mon.reward = { id: opt.id, name: opt.name, type: opt.type, power: opt.power };
      }
    }
    if (openUid === monUid) renderDetail();
    setBkMsg(isRand ? 'Đã đặt chế độ Ngẫu nhiên!' : 'Đã lưu Bí kíp!', 'ok');
  } else {
    setBkMsg(isRand ? 'Đang lưu chế độ Ngẫu nhiên…' : 'Đang lưu Bí kíp…', 'wait');
  }
  beginOptimistic();
  prefQueue = prefQueue.then(async () => {
    if (myId !== reqId) return;
    let needReconcile = !mon;
    try {
      const { error } = await sb.rpc('request_mega_pref', { p_mon_uid: monUid, p_mega_key: encodedKey });
      if (error) {
        needReconcile = true;
        if (openUid === monUid) setBkMsg(errText(error), 'err');
      }
    } catch (err) {
      needReconcile = true;
      if (openUid === monUid) setBkMsg(errText(err), 'err');
    } finally {
      endOptimistic({ reconcile: needReconcile, tiktokId: reqId });
    }
  });
}

function syncLocalTeamBadges(d) {
  const team = d?.team || [];
  const box = d?.box || [];
  activeFusionMons = [...team, ...box];
  renderHome(d);
  profileDirty.me = true;
}

async function submitBoxSwap(fromSlot, toSlot) {
  const maxSlot = 6 + boxUnlockedNow * BOX_SIZE;
  if (!fromSlot || !toSlot || fromSlot === toSlot || fromSlot < 1 || toSlot < 1 || fromSlot > MAX_STORAGE_SLOT || toSlot > MAX_STORAGE_SLOT) {
    updateSwapUi(ERR_VI.invalid_slot, 'err');
    return;
  }
  const fromInBag = fromSlot < BOX_START;
  const toInBag = toSlot < BOX_START;
  if ((fromInBag || toInBag) && lastProfile?.pvpLocked) {
    updateSwapUi(ERR_VI.pvp_locked, 'err');
    return;
  }
  if (Math.max(fromSlot, toSlot) > maxSlot) {
    updateSwapUi(ERR_VI.box_locked, 'err');
    return;
  }
  const hasProf = Boolean(lastProfile);
  const team = hasProf ? (Array.isArray(lastProfile.team) ? lastProfile.team : (lastProfile.team = [])) : null;
  const box = hasProf ? (Array.isArray(lastProfile.box) ? lastProfile.box : (lastProfile.box = [])) : null;
  const a = hasProf ? (fromInBag ? team : box).find((m) => Number(m?.slot) === fromSlot) : null;
  const b = hasProf ? (toInBag ? team : box).find((m) => Number(m?.slot) === toSlot) : null;
  if (hasProf && !a && !b) {
    updateSwapUi(ERR_VI.box_empty, 'err');
    return;
  }
  const bagToEmptyBox = (fromInBag && !toInBag && a && !b) || (!fromInBag && toInBag && !a && b);
  if (hasProf && bagToEmptyBox && team.length <= 2) {
    updateSwapUi(ERR_VI.bag_min_two, 'err');
    return;
  }
  clearTimeout(swapStatusTimer);
  const reqId = myId;
  // Đổi vị trí ngay trên UI (0ms) và xếp lệnh gửi tuần tự FIFO để máy live chạy đúng thứ tự.
  if (hasProf) {
    const pull = (arr, mon) => { const i = arr.indexOf(mon); if (i >= 0) arr.splice(i, 1); };
    if (a) pull(fromInBag ? team : box, a);
    if (b) pull(toInBag ? team : box, b);
    if (a) { a.slot = toSlot; (toInBag ? team : box).push(a); }
    if (b) { b.slot = fromSlot; (fromInBag ? team : box).push(b); }
    team.sort((x, y) => Number(x?.slot || 0) - Number(y?.slot || 0));
    box.sort((x, y) => Number(x?.slot || 0) - Number(y?.slot || 0));
    let act = Number(lastProfile.activeSlot) || 0;
    if (fromInBag && toInBag) {
      if (act === fromSlot - 1) act = toSlot - 1;
      else if (act === toSlot - 1) act = fromSlot - 1;
    } else if (fromInBag || toInBag) {
      const bagSlot = fromInBag ? fromSlot : toSlot;
      const vacated = fromInBag ? !b : !a;
      if (act === bagSlot - 1 && vacated) {
        act = team.length ? Math.max(0, Number(team[0].slot) - 1) : 0;
      }
    }
    lastProfile.activeSlot = act;
    swapSource = null;
    syncLocalTeamBadges(lastProfile);
    renderTeamTab(lastProfile);
    updateSwapUi('Đã đổi vị trí!', 'ok');
    swapStatusTimer = setTimeout(() => { updateSwapUi('', ''); }, 2500);
  } else {
    updateSwapUi('Đang đổi ô…', 'wait');
  }
  beginOptimistic();
  boxSwapQueue = boxSwapQueue.then(async () => {
    if (myId !== reqId) return;
    let needReconcile = !hasProf;
    try {
      const { error } = await sb.rpc('request_box_swap', { p_from_slot: fromSlot, p_to_slot: toSlot });
      if (error) {
        needReconcile = true;
        updateSwapUi(errText(error), 'err');
      }
    } catch (err) {
      needReconcile = true;
      updateSwapUi(errText(err), 'err');
    } finally {
      endOptimistic({ reconcile: needReconcile, tiktokId: reqId });
    }
  });
}

async function submitReleaseMon(monUid, { fromDetail = false } = {}) {
  if (releaseBusy || !monUid || !lastProfile) return;
  const m = findMon(monUid);
  if (!m) {
    updateSwapUi(ERR_VI.mon_gone, 'err');
    return;
  }
  const slot = Number(m.slot) || 0;
  const inBag = slot >= 1 && slot < BOX_START;
  const team = Array.isArray(lastProfile.team) ? lastProfile.team : [];
  const box = Array.isArray(lastProfile.box) ? lastProfile.box : [];
  const showErr = (txt) => {
    if (fromDetail && $('releaseMsg')) {
      $('releaseMsg').textContent = txt;
      $('releaseMsg').className = 'mega-msg is-err';
    } else {
      updateSwapUi(txt, 'err');
    }
  };
  if (inBag && lastProfile.pvpLocked) return showErr(ERR_VI.pvp_locked);
  if (inBag && team.length <= 2) return showErr(ERR_VI.bag_min_two);

  const isActive = inBag && slot - 1 === Number(lastProfile.activeSlot);
  const tags = [];
  if (isActive) tags.push('Đang ra sân');
  if (m.isShiny) tags.push('Shiny');
  if (m.stars > 0) tags.push(`Trùng sinh ★${m.stars}`);
  if (String(m.formKey || '').toLowerCase().endsWith(':rocket_shadow')) tags.push('Rocket Shadow');
  if (String(m.formKey || '').toLowerCase().endsWith(':christmas')) tags.push('🎄 Noel · Event 2026');
  const rows = [
    ['Vị trí', slotPlaceLabel(slot)],
    ['Cấp độ', `Lv.${m.level}${m.stars ? ` · ★${m.stars}` : ''}`],
  ];
  if (tags.length) rows.push(['Đặc biệt', tags.join(' · ')]);
  const noteParts = ['Pokémon sẽ bị xóa vĩnh viễn và KHÔNG thể hoàn tác!'];
  if (isActive) noteParts.push('Con này đang ra sân — game sẽ tự đổi sang Pokémon khác còn sống trong túi.');
  if (m.isShiny || m.stars > 0) noteParts.push('Lưu ý: đây là Pokémon hiếm.');

  const ok = await askConfirm({
    img: monArt(m),
    title: `Bỏ vĩnh viễn ${m.name}?`,
    rows,
    note: noteParts.join(' '),
    ok: 'Bỏ vĩnh viễn',
    danger: true,
  });
  if (!ok || !lastProfile || !findMon(monUid)) return;

  clearTimeout(swapStatusTimer);
  const reqId = myId;
  const monName = m.name || 'Pokémon';
  const dexId = Number(m.dexId) || 0;
  const monFormKey = String(m.formKey || '').trim().toLowerCase();
  if (dexId > 0) {
    if (!Array.isArray(lastProfile.caughtDexIds)) lastProfile.caughtDexIds = [];
    if (!lastProfile.caughtDexIds.includes(dexId)) lastProfile.caughtDexIds.push(dexId);
  }
  if (monFormKey) {
    if (!Array.isArray(lastProfile.caughtFormKeys)) lastProfile.caughtFormKeys = [];
    if (!lastProfile.caughtFormKeys.includes(monFormKey)) lastProfile.caughtFormKeys.push(monFormKey);
  }
  const arr = inBag ? team : box;
  const idx = arr.findIndex((x) => x?.uid === monUid);
  if (idx >= 0) arr.splice(idx, 1);
  if (inBag && Number(lastProfile.activeSlot) === slot - 1) {
    lastProfile.activeSlot = team.length ? Math.max(0, Number(team[0].slot) - 1) : 0;
  }
  if (swapSource?.slot === slot) swapSource = null;
  if (openUid === monUid) closeDetail();
  syncLocalTeamBadges(lastProfile);
  renderTeamTab(lastProfile);
  updateSwapUi(`Đã bỏ vĩnh viễn ${monName}.`, 'ok');
  swapStatusTimer = setTimeout(() => { updateSwapUi('', ''); }, 3000);

  releaseBusy = true;
  updateSwapUi(undefined);
  beginOptimistic();
  boxSwapQueue = boxSwapQueue.then(async () => {
    if (myId !== reqId) return;
    let needReconcile = false;
    try {
      const { error } = await sb.rpc('release_pokemon', { p_mon_uid: monUid });
      if (error) {
        needReconcile = true;
        clearTimeout(swapStatusTimer);
        updateSwapUi(errText(error), 'err');
      }
    } catch (err) {
      needReconcile = true;
      clearTimeout(swapStatusTimer);
      updateSwapUi(errText(err), 'err');
    } finally {
      releaseBusy = false;
      updateSwapUi(undefined);
      endOptimistic({ reconcile: needReconcile, tiktokId: reqId });
    }
  });
}

async function submitRebirthMon(monUid) {
  if (rebirthBusy || !sb || !myId || !lastProfile) return;
  const m = findMon(monUid);
  if (!m) return;
  const info = getRebirthEligibility(m);
  if (!info.ok) {
    rebirthFeedback = { uid: monUid, msg: info.reason || ERR_VI.rebirth_not_lv100, tone: 'err' };
    if (openUid === monUid) renderDetail();
    return;
  }
  const ok = await askConfirm({
    img: monArt(m),
    title: `Trùng sinh ${m.name}?`,
    rows: [
      ['Vị trí', slotPlaceLabel(m.slot)],
      ['Cấp độ', 'Lv.100 → Lv.1 (EXP về 0)'],
      ['Sao trùng sinh', `★${info.stars} → ★${info.nextStars}`],
      ['Tăng chỉ số', `+${info.nextPct}% toàn bộ chỉ số & HP (cả PvP Rank & Champions)`],
    ],
    note: 'Giống Trùng sinh trên live: giữ nguyên tính cách, chiêu đã đổi và Bí kíp. Không thể hoàn tác.',
    ok: `🔱 Trùng sinh → ★${info.nextStars}`,
  });
  if (!ok || !lastProfile || !findMon(monUid)) return;
  rebirthBusy = true;
  rebirthFeedback = { uid: monUid, msg: `Đang trùng sinh ${m.name}…`, tone: '' };
  if (openUid === monUid) renderDetail();
  try {
    await walletActionQueue;
    await boxSwapQueue;
    const { data, error } = await sb.rpc('rebirth_pokemon', { p_mon_uid: monUid });
    if (error) {
      const missing = error.code === 'PGRST202' || /rebirth_pokemon/.test(error.message || '');
      rebirthFeedback = {
        uid: monUid,
        msg: missing ? 'Chức năng Trùng sinh trên web chưa được chạy SQL trên máy chủ.' : errText(error),
        tone: 'err',
      };
      return;
    }
    rebirthFeedback = {
      uid: monUid,
      msg: data?.message || `Trùng sinh thành công! ${m.name} về Lv.1 → ★${info.nextStars} (+${info.nextPct}% tổng chỉ số).`,
      tone: 'ok',
    };
    if (myId) await loadProfile(myId, { force: true });
  } catch (err) {
    rebirthFeedback = { uid: monUid, msg: errText(err), tone: 'err' };
  } finally {
    rebirthBusy = false;
    if (openUid === monUid) renderDetail();
  }
}

function handleSwapSlotClick(btn) {
  if (swapBusy) return;
  const slot = Number(btn?.dataset?.slot);
  if (!slot || slot < 1 || slot > MAX_STORAGE_SLOT) {
    updateSwapUi(ERR_VI.invalid_slot, 'err');
    return;
  }
  if (slot < BOX_START && lastProfile?.pvpLocked) {
    updateSwapUi(ERR_VI.pvp_locked, 'err');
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
    if (lastProfile) renderTeamTab(lastProfile);
    updateSwapUi('', '');
    return;
  }
  if (swapSource.slot === slot) {
    swapSource = null;
    if (lastProfile) renderTeamTab(lastProfile);
    updateSwapUi('', '');
    return;
  }
  submitBoxSwap(swapSource.slot, slot);
}

$('btnSwapMode')?.addEventListener('click', () => {
  swapMode = !swapMode;
  if (swapMode) releaseMode = false;
  swapSource = null;
  if (swapMode && activeBoxTab === 'all') activeBoxTab = 1;
  if (lastProfile) renderTeamTab(lastProfile);
  updateSwapUi('', '');
});
$('btnReleaseMode')?.addEventListener('click', () => {
  releaseMode = !releaseMode;
  if (releaseMode) swapMode = false;
  swapSource = null;
  if (lastProfile) renderTeamTab(lastProfile);
  updateSwapUi('', '');
});
$('btnSwapClear')?.addEventListener('click', () => {
  if (swapBusy) return;
  swapSource = null;
  if (lastProfile) renderTeamTab(lastProfile);
  updateSwapUi('', '');
});
$('btnSwapDone')?.addEventListener('click', () => {
  if (swapBusy) return;
  swapMode = false;
  releaseMode = false;
  swapSource = null;
  if (lastProfile) renderTeamTab(lastProfile);
  updateSwapUi('', '');
});

$('pTeam').addEventListener('click', (e) => {
  if (swapMode) {
    const slotBtn = e.target.closest('[data-slot]');
    if (slotBtn) handleSwapSlotClick(slotBtn);
    return;
  }
  const b = e.target.closest('[data-uid]');
  if (!b) return;
  if (releaseMode) void submitReleaseMon(b.dataset.uid);
  else openDetail(b.dataset.uid, 'team');
});
$('pBox').addEventListener('click', (e) => {
  if (swapMode) {
    const slotBtn = e.target.closest('[data-slot]');
    if (slotBtn) handleSwapSlotClick(slotBtn);
    return;
  }
  const b = e.target.closest('[data-uid]');
  if (!b) return;
  if (releaseMode) void submitReleaseMon(b.dataset.uid);
  else openDetail(b.dataset.uid, 'box');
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
  const fuseBtn = e.target.closest('[data-fuse-key]');
  if (fuseBtn && openUid) {
    return submitFusionAction(fuseBtn.dataset.fuseUid || openUid, fuseBtn.dataset.fuseKey);
  }
  const bkPickBtn = e.target.closest('[data-bikip-pick]');
  if (bkPickBtn && openUid) return submitBikipPref(openUid, bkPickBtn.dataset.bikipPick);
  const monItemBtn = e.target.closest('[data-mon-item]');
  if (monItemBtn && openUid) return openMonItem(monItemBtn.dataset.monItem, openUid);
  const relBtn = e.target.closest('[data-release-uid]');
  if (relBtn && !relBtn.disabled) return void submitReleaseMon(relBtn.dataset.releaseUid, { fromDetail: true });
  const rebBtn = e.target.closest('[data-rebirth-uid]');
  if (rebBtn && !rebBtn.disabled) return void submitRebirthMon(rebBtn.dataset.rebirthUid);
  if (e.target.closest('[data-toggle-movelib]')) {
    moveSwap.uid = openUid;
    moveSwap.open = !moveSwap.open;
    Object.assign(moveSwap, { from: null, to: null, msg: '', tone: '' });
    openMove = null;
    renderDetail();
    return;
  }
  const fromBtn = e.target.closest('[data-swap-from]');
  if (fromBtn) {
    const id = fromBtn.dataset.swapFrom;
    moveSwap.from = moveSwap.from === id ? null : id;
    moveSwap.to = null;
    moveSwap.msg = '';
    renderDetail();
    return;
  }
  const libBtn = e.target.closest('[data-pick-lib-move]');
  if (libBtn && !libBtn.disabled && !libBtn.classList.contains('is-locked')) {
    const id = libBtn.dataset.pickLibMove;
    moveSwap.to = moveSwap.to === id ? null : id;
    moveSwap.msg = '';
    moveSwap.tone = '';
    renderDetail();
    return;
  }
  if (e.target.closest('[data-move-swap-buy]')) {
    if (!walletReady) { closeDetail(); switchProfileTab('shop'); openShopItem('move_relearn'); return; }
    if (currentCoins < shopCost('move_relearn')) { closeDetail(); switchProfileTab('topup'); return; }
    void (async () => {
      const buying = buyHere('move_relearn');
      renderDetail();
      const r = await buying;
      Object.assign(moveSwap, { msg: r.ok ? 'Đã mua 1 thẻ — bấm nút trên để đổi chiêu.' : r.message, tone: r.ok ? 'ok' : 'err' });
      if (openUid) renderDetail();
    })();
    return;
  }
  const swapGoBtn = e.target.closest('[data-move-swap-go]');
  if (swapGoBtn && openUid && moveSwap.from && moveSwap.to) {
    const isFree = swapGoBtn.dataset.moveSwapFree === '1';
    if (!isFree && getMoveCardCount() <= 0) {
      moveSwap.msg = 'Bạn cần 1 Thẻ Đổi Chiêu Thức (mua trong Cửa hàng).';
      moveSwap.tone = 'err';
      renderDetail();
      return;
    }
    void submitMoveSwap(openUid, `0:mvswap_${moveSwapKeyPart(moveSwap.from)}__to__${moveSwapKeyPart(moveSwap.to)}`, { consumeCard: !isFree, free: isFree, from: moveSwap.from, to: moveSwap.to });
    return;
  }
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

function switchProfileTab(name, { restoreScrollY = null } = {}) {
  mountCodexPanel(false);
  const target = name || 'home';
  if (target !== 'team' && (swapMode || releaseMode)) {
    swapMode = false;
    releaseMode = false;
    swapSource = null;
    updateSwapUi('', '');
    profileDirty.team = true;
  }
  activeProfileTab = target;
  document.querySelectorAll('.is-warm').forEach(warmOff);
  saveNavState();
  syncOnlinePresence({ tab: target });
  document.querySelectorAll('.ptab').forEach((x) => {
    const on = x.dataset.ptab === target;
    x.classList.toggle('on', on);
    x.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('topAvatar')?.classList.toggle('is-on', target === 'me');
  const tabMap = {
    home: 'tabHome',
    me: 'tabMe',
    team: 'tabTeam',
    bikip: 'tabBikip',
    shop: 'tabShop',
    research: 'tabResearch',
    bag: 'tabBag',
    board: 'tabBoard',
    player: 'tabPlayer',
    topup: 'tabTopup',
    invoice: 'tabInvoice',
    codex: 'tabCodex',
  };
  Object.entries(tabMap).forEach(([key, id]) => {
    if ($(id)) $(id).hidden = key !== target;
  });
  const navRow = document.querySelector('.hub-nav-row');
  if (navRow) navRow.hidden = target === 'home';
  document.body.classList.toggle('is-hub-home', target === 'home' && !$('viewProfile').hidden);
  document.body.classList.toggle('is-rs-wide', target === 'research');
  flushDirtyTab(target);
  if (lastProfile && boxInView()) void loadMyStalls(lastProfile);
  if (target === 'board') { renderBoard(lastBoard); pollBoard(); }
  if (target === 'codex') renderCodex();
  if (target === 'shop') renderShop();
  if (target === 'research') openResearchTab();
  else stopResearchTimer();
  if (target === 'bag') refreshBag();
  if (target === 'home') warmHome();
  if (target === 'topup') {
    renderTopup();
    if (walletReady) void loadTopupLedger();
  }
  if (target === 'invoice' && walletReady) void loadTopupLedger();
  if (target !== 'invoice') {
    clearInterval(invTimerHandle);
    invTimerHandle = null;
  }
  if (target === 'board' && Number.isFinite(restoreScrollY) && restoreScrollY > 0) {
    requestAnimationFrame(() => window.scrollTo({ top: restoreScrollY, behavior: 'auto' }));
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

document.querySelectorAll('.ptab').forEach((t) => t.addEventListener('click', () => switchProfileTab(t.dataset.ptab)));
// Chọn sẵn mục trong Tra cứu trước khi mở tab.
function pickCodexTab(cx) {
  if (!PERSIST_CX_TABS.has(cx)) return;
  cxTab = cx;
  cxLimit = 60;
  document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x.dataset.cxTab === cxTab));
}
document.querySelectorAll('.home [data-go-tab]').forEach((b) => b.addEventListener('pointerenter', () => { void warmJob(b.dataset.goTab); }));
document.querySelectorAll('[data-go-tab]').forEach((b) => b.addEventListener('click', () => {
  pickCodexTab(b.dataset.goCx);
  if (b.dataset.goShopCat) {
    shopCat = b.dataset.goShopCat;
    applyShopCat();
  }
  void enterFromHome(b, warmJob(b.dataset.goTab), () => switchProfileTab(b.dataset.goTab));
}));
document.querySelectorAll('[data-me-tab]').forEach((t) => t.addEventListener('click', () => switchMeTab(t.dataset.meTab)));
$('coinBadge')?.addEventListener('click', () => switchProfileTab('topup'));
$('hubLab')?.addEventListener('pointerenter', () => { if (window.PKM_RESEARCH_ON && atHome()) void researchJob(); });
$('hubLab')?.addEventListener('click', () => {
  if (window.PKM_RESEARCH_ON) void enterFromHome($('hubLab'), researchJob(), () => switchProfileTab('research'), 500);
  else showComingSoon('Trung tâm nghiên cứu');
});
$('btnGoBoard')?.addEventListener('click', () => switchProfileTab('board'));

$('btnTopCodex')?.addEventListener('click', () => {
  if (isMaintenanceActive()) return;
  if (!$('viewProfile').hidden) {
    switchProfileTab('codex');
    $('tabCodex')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  guestReturnView = !$('viewVerify').hidden ? 'viewVerify' : 'viewAuth';
  mountCodexPanel(true);
  show('viewCodexGuest');
  saveNavState({ guestCodex: true });
  renderCodex();
});

$('btnCodexBack')?.addEventListener('click', () => {
  mountCodexPanel(false);
  clearSavedNav();
  show(guestReturnView || 'viewAuth');
});

// Bảng xếp hạng KHÔNG nghe Realtime: mỗi lần đổi điểm, Realtime gửi nguyên bảng (~21 KB, không nén) tới mọi trang đang mở,
// chiếm 63% lượng tải ra của Supabase (đo 19–30/12/2026). Thay bằng: chỉ khi đang xem mới hỏi giờ cập nhật, có đổi mới tải bảng.
const BOARD_TICK_MS = 5000;
const BOARD_OPEN_MS = 15000;   // đang mở Bảng xếp hạng
const BOARD_SIDE_MS = 120000;  // trang chủ (3 người dẫn đầu) / hồ sơ người khác (điểm tuần)
const BOARD_REDRAW_MS = 60000; // không có gì mới vẫn vẽ lại đồng hồ "còn … tới lúc reset"
let boardStamp = '';
let boardAt = 0;
let boardDrawnAt = 0;
let boardBusy = false;

function boardGap() {
  if (document.hidden || !myId) return Infinity;
  if (activeProfileTab === 'board') return BOARD_OPEN_MS;
  return activeProfileTab === 'home' || activeProfileTab === 'player' ? BOARD_SIDE_MS : Infinity;
}
async function loadBoard() {
  if (boardBusy) return;
  boardBusy = true;
  boardAt = Date.now();
  try {
    if (lastBoard) {
      const { data, error } = await sb.from('portal_board').select('updated_at').eq('id', 'rank').maybeSingle();
      if (error) return; // mất mạng một nhịp → giữ bảng đang có
      if (boardStamp && data?.updated_at === boardStamp) {
        if (Date.now() - boardDrawnAt >= BOARD_REDRAW_MS) { boardDrawnAt = Date.now(); renderBoard(lastBoard); }
        return;
      }
    }
    const { data, error } = await sb.from('portal_board').select('data,updated_at').eq('id', 'rank').maybeSingle();
    if (error) { if (!lastBoard) renderBoard(null); return; }
    boardStamp = data?.updated_at || '';
    boardDrawnAt = Date.now();
    renderBoard(data?.data || null);
  } finally {
    boardBusy = false;
  }
}
function pollBoard() {
  if (Date.now() - boardAt >= boardGap()) void loadBoard();
}
function startBoardWatch() {
  void loadBoard();
  boardTimer = setInterval(pollBoard, BOARD_TICK_MS);
}

const PRIZE_TIER_VI = { rare: 'Hiếm', medium: 'Vừa', common: 'Thường' };
function avatarHtml(name, url) {
  const ch = esc((Array.from(String(name || '?').trim())[0] || '?').toUpperCase());
  return `<span class="av">${ch}${url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
}
function boardRow(r, me) {
  const t = tierOf(r.points);
  const pid = cleanId(r.tiktokId || '');
  const cls = `brow${pid ? ' is-clickable' : ''}${me ? ' me' : ''}${r.place <= 3 ? ` p${r.place}` : ''}`;
  const inner = `
    <span class="bplace">${r.place || '—'}</span>
    ${avatarHtml(r.name, r.avatar)}
    <span class="bname"><b>${esc(r.name)}${me ? '<small class="you">Bạn</small>' : ''}</b>${pid ? `<small>@${esc(pid)}</small>` : ''}</span>
    <span class="btier" title="${esc(t.name)}">${RANK ? RANK.medalSvg(t.id, 'mini-medal') : ''}<span class="btier-label" style="color:${t.c2}">${esc(t.name)}</span></span>
    <span class="bpts"><b>${fmtNum(r.points)}</b><small>${n0(r.wins)}T · ${n0(r.draws)}H · ${n0(r.losses)}B</small></span>`;
  return pid
    ? `<button type="button" class="${cls}" data-player="${esc(pid)}" title="Xem hồ sơ ${esc(r.name)}">${inner}</button>`
    : `<div class="${cls}">${inner}</div>`;
}

// ---- Xem hồ sơ người chơi khác khi bấm từ Bảng xếp hạng
function findBoardPlayer(tiktokId) {
  const b = lastBoard;
  const stale = Boolean(b && b.resetAt && Date.now() >= b.resetAt);
  const current = (!stale && b && Array.isArray(b.top))
    ? (b.top.find((r) => cleanId(r.tiktokId) === tiktokId) || null)
    : null;
  const lastWinner = (b?.last && Array.isArray(b.last.winners))
    ? (b.last.winners.find((w) => cleanId(w.tiktokId) === tiktokId) || null)
    : null;
  return {
    current,
    lastWinner,
    week: b?.week || '',
    resetAt: Number(b?.resetAt) || 0,
  };
}

function reconcilePeerRow(tiktokId, row, boardCtx) {
  const displayName = row?.display_name || boardCtx.current?.name || boardCtx.lastWinner?.name || tiktokId;
  const avatarUrl = row?.avatar_url || boardCtx.current?.avatar || boardCtx.lastWinner?.avatar || '';
  const updatedAt = row?.updated_at || '';
  const curBoard = boardCtx.current;
  const boardRank = curBoard ? {
    week: boardCtx.week,
    points: n0(curBoard.points),
    wins: n0(curBoard.wins),
    draws: n0(curBoard.draws),
    losses: n0(curBoard.losses),
    place: n0(curBoard.place),
    resetAt: boardCtx.resetAt,
  } : null;

  if (!row?.data) {
    return {
      tiktok_id: tiktokId,
      display_name: displayName,
      avatar_url: avatarUrl,
      updated_at: updatedAt,
      data: null,
      previewData: boardRank ? { rank: boardRank } : null,
    };
  }

  const d = { ...row.data };
  if (boardRank) {
    const cur = currentRank(d);
    if (!d.rank || !cur.week || cur.week === boardRank.week) {
      const mergedRank = {
        ...(d.rank && (!d.rank.resetAt || Date.now() < d.rank.resetAt) ? d.rank : {}),
        week: boardRank.week || cur.week || '',
        place: boardRank.place || cur.place || 0,
        resetAt: cur.resetAt || boardRank.resetAt,
      };
      const curTot = n0(cur.wins) + n0(cur.draws) + n0(cur.losses);
      if (boardRank.points > n0(cur.points) || (curTot === 0 && boardRank.points > 0)) {
        mergedRank.points = boardRank.points;
        mergedRank.wins = boardRank.wins;
        mergedRank.draws = boardRank.draws;
        mergedRank.losses = boardRank.losses;
      }
      d.rank = mergedRank;
    } else {
      d.rank = boardRank;
    }
  }

  return {
    tiktok_id: tiktokId,
    display_name: displayName,
    avatar_url: avatarUrl,
    updated_at: updatedAt,
    data: d,
    previewData: d,
  };
}

function renderPeerProfile(tiktokId, row, { loading = false, error = '' } = {}) {
  const host = $('peerProfileHost');
  if (!host) return;
  const boardCtx = findBoardPlayer(tiktokId);
  const merged = reconcilePeerRow(tiktokId, row, boardCtx);
  const d = merged.data;
  const heroData = d || merged.previewData;
  const displayName = merged.display_name || tiktokId;
  const updatedText = formatUpdatedAt(merged.updated_at);

  if (!heroData && loading) {
    host.innerHTML = `
      <div class="card center peer-state">
        <div class="spinner" aria-hidden="true"></div>
        <p>Đang tải hồ sơ <b>@${esc(tiktokId)}</b>…</p>
      </div>`;
    return;
  }

  if (!heroData && error) {
    host.innerHTML = `
      <div class="card center peer-state">
        <p class="peer-err">${esc(error)}</p>
        <div class="peer-state-actions">
          <button type="button" class="primary btn-sm" data-peer-retry>Thử lại</button>
          <button type="button" class="ghost btn-sm" data-peer-back>← Quay lại Xếp hạng</button>
        </div>
      </div>`;
    return;
  }

  const r = currentRank(heroData);
  const t = tierOf(r.points);
  const heroTint = hexTint(t.c2, heroData ? 0.1 : 0.05);
  const frameHtml = RANK
    ? RANK.avatarFrameHtml({ points: r.points }, { variant: 'portal', name: displayName, avatarUrl: merged.avatar_url || '' })
    : '';
  const ballsHtml = d ? buildBallsHtml(d) : '';
  const rankNowHtml = heroData ? buildRankNowHtml(heroData) : '';
  const kpisHtml = d ? buildKpisHtml(d) : '';
  const weeksCount = (d?.rankWeeks || []).length;

  let lowerHtml = '';
  if (d) {
    lowerHtml = `
      <section class="panel-sec">
        <div class="sec-bar">
          <div class="sec-title-wrap">
            <h2 class="sec">Lịch sử xếp hạng ${weeksCount ? `<span class="count-pill">${weeksCount}</span>` : ''}</h2>
          </div>
        </div>
        <div class="rank-section">${buildRankHistoryHtml(d, { gradId: 'sparkFillPeer' })}</div>
      </section>`;
  } else if (loading) {
    lowerHtml = `
      <section class="panel-sec peer-loading-sec">
        <div class="spinner" aria-hidden="true"></div>
        <span>Đang tải chỉ số &amp; lịch sử xếp hạng…</span>
      </section>`;
  } else if (error) {
    lowerHtml = `
      <section class="panel-sec peer-msg-sec">
        <p class="peer-err">${esc(error)}</p>
        <button type="button" class="ghost btn-sm" data-peer-retry>Thử lại</button>
      </section>`;
  } else {
    lowerHtml = `
      <section class="panel-sec peer-msg-sec">
        <p class="muted">Người chơi này chưa có dữ liệu hồ sơ chi tiết.</p>
      </section>`;
  }

  host.innerHTML = `
    <div class="profile-hero" style="--hero-tint:${heroTint}">
      <div class="hero-top">
        <div class="hero-id">
          <div class="pframe">${frameHtml}</div>
          <div class="ph-main">
            <div class="ph-title-row">
              <h1>${esc(displayName)}</h1>
              ${updatedText ? `<span class="live-pill" title="Cập nhật tự động theo trận live"><span class="dot"></span><span>Trực tiếp · ${esc(updatedText)}</span></span>` : ''}
            </div>
            <div class="handle">@${esc(tiktokId)}</div>
            <div class="hero-balls">${ballsHtml}</div>
          </div>
        </div>
        ${rankNowHtml ? `<div class="rank-now">${rankNowHtml}</div>` : ''}
      </div>
      <div class="kpi-grid">${kpisHtml}</div>
    </div>
    ${lowerHtml}`;
}

async function openPlayerProfile(rawId, { force = false, fromNav = false } = {}) {
  const tiktokId = cleanId(rawId);
  if (!validId(tiktokId)) return;
  if (!fromNav && activeProfileTab === 'board') {
    boardReturnScrollY = window.scrollY;
  }
  activePeerId = tiktokId;
  const seq = ++peerProfileSeq;
  switchProfileTab('player');

  if (tiktokId === myId && lastProfileRow && !force) {
    renderPeerProfile(tiktokId, lastProfileRow);
    return;
  }

  const cached = peerProfileCache.get(tiktokId);
  if (!force && cached && (Date.now() - cached.fetchedAt) < PEER_PROFILE_TTL_MS) {
    renderPeerProfile(tiktokId, cached.row);
    return;
  }

  renderPeerProfile(tiktokId, null, { loading: true });
  try {
    const { data, error } = await sb.rpc('public_player_profile', { p_tiktok_id: tiktokId });
    if (seq !== peerProfileSeq || activePeerId !== tiktokId) return;
    if (error) {
      const msg = String(error.message || '');
      const missing = /PGRST202|404|public_player_profile/i.test(msg);
      renderPeerProfile(tiktokId, null, {
        error: missing
          ? 'Máy chủ chưa bật tính năng xem hồ sơ người chơi khác (cần chạy supabase/portal-board.sql).'
          : `Không tải được hồ sơ: ${errText(error)}`,
      });
      return;
    }
    const row = data && typeof data === 'object' ? data : null;
    if (row) peerProfileCache.set(tiktokId, { row, fetchedAt: Date.now() });
    renderPeerProfile(tiktokId, row);
  } catch (err) {
    if (seq !== peerProfileSeq || activePeerId !== tiktokId) return;
    renderPeerProfile(tiktokId, null, { error: `Không tải được hồ sơ: ${errText(err)}` });
  }
}

const lastWinnersOf = (b) => (b?.last?.winners || []).filter((w) => w.status !== 'no_profile');

// Dải sự kiện trang chủ: bục vinh danh 3 người đứng đầu tuần trước (cùng dữ liệu với mục Vinh danh ở Bảng xếp hạng).
function renderHubHonor(b) {
  const host = $('hubHonorBody');
  if (!host) return;
  const winners = lastWinnersOf(b);
  const start = Date.parse(`${b?.last?.week || ''}T00:00:00Z`);
  const dm = (t) => new Date(t).toISOString().slice(5, 10).split('-').reverse().join('/');
  $('hubHonorWeek').textContent = Number.isFinite(start) ? `${dm(start)} – ${dm(start + 6 * 86400000)}` : 'Tuần trước';
  const html = [2, 1, 3].map((place) => {
    const w = winners.find((x) => Number(x.place) === place);
    return `<span class="p${place}"><small>${esc(w?.name || '')}</small>${avatarHtml(w?.name || '–', w?.avatar)}<i>${place}</i></span>`;
  }).join('');
  if (host.dataset.html === html) return; // bảng tải lại mỗi phút: không đổi thì không vẽ lại ảnh
  host.dataset.html = html;
  host.innerHTML = html;
  warmHome();
}
$('hubHonor')?.addEventListener('click', () => {
  void enterFromHome($('hubHonor'), warmJob('board'), () => {
    switchProfileTab('board');
    $('bLast').scrollIntoView({ block: 'center' });
  });
});

function renderBoard(b) {
  b = applyWeeklyRewardOverrides(b, BIKIP);
  lastBoard = b;
  renderHubHonor(b);
  if (activeProfileTab === 'player' && activePeerId) {
    const cached = activePeerId === myId && lastProfileRow ? lastProfileRow : peerProfileCache.get(activePeerId)?.row;
    if (cached) renderPeerProfile(activePeerId, cached);
  }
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
    const leadId = cleanId(lead?.tiktokId || '');
    const cat = BIKIP[p.move];
    const name = cat?.n || p.name || p.move;
    const pwr = cat?.p ? ` · ${cat.p}` : '';
    const leadHtml = lead
      ? (leadId
        ? `<button type="button" class="pz-lead-box is-clickable" data-player="${esc(leadId)}" title="Xem hồ sơ ${esc(lead.name)}">${avatarHtml(lead.name, lead.avatar)}<span class="pz-lead-text"><small>Đang dẫn · ${fmtNum(lead.points)} đ</small><b>${esc(lead.name)}</b></span></button>`
        : `<span class="pz-lead-box">${avatarHtml(lead.name, lead.avatar)}<span class="pz-lead-text"><small>Đang dẫn · ${fmtNum(lead.points)} đ</small><b>${esc(lead.name)}</b></span></span>`)
      : '<span class="pz-lead-box"><span class="pz-empty">Chưa có người dẫn đầu</span></span>';
    return `<div class="prize p${p.place}" data-bk="${esc(p.move)}" role="button" tabindex="0">
      <span class="pz-place">Top ${p.place}</span>
      <img src="${bikipIcon(p.move)}" alt="" loading="lazy">
      <span class="pz-name">${esc(name)}</span>
      <span class="pz-sub">${p.type ? typeIcon(p.type) : ''}Bí kíp ${esc(p.tierLabel || PRIZE_TIER_VI[p.tier] || '')}${pwr}</span>
      ${leadHtml}
    </div>`;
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
    rows += `<div class="bgap">•••</div>${boardRow({ place: mine.place, name: $('pName').textContent || myId, tiktokId: myId, avatar: lastProfileRow?.avatar_url || '', ...mine }, true)}`;
  }
  $('bTop').innerHTML = rows
    ? `<div class="board-head"><span>Hạng</span><span>Huấn luyện viên</span><span>Bậc</span><span>Điểm</span></div>${rows}`
    : '<p class="board-empty">Tuần này chưa ai có điểm rank — đấu PvP trong live để lên bảng!</p>';

  const last = b.last;
  const winners = lastWinnersOf(b);
  $('bLast').innerHTML = winners.length ? `
    <section class="panel-sec">
      <div class="sec-bar"><div class="sec-title-wrap"><h2 class="sec">Vinh danh tuần trước <span class="muted">· ${esc(fmtWeek(last.week))}</span></h2></div></div>
      <div class="last-grid">${winners.map((w) => {
        const mvName = w.moveName || BIKIP[w.move]?.n || w.move;
        const wid = cleanId(w.tiktokId || '');
        const headInner = `
            <span class="champ-place">#${w.place}</span>
            ${avatarHtml(w.name, w.avatar)}
            <span class="bname"><b>${esc(w.name)}</b><small>${fmtNum(w.points)} điểm</small></span>`;
        return `<div class="champ-card p${w.place}">
          ${wid
            ? `<button type="button" class="champ-top is-clickable" data-player="${esc(wid)}" title="Xem hồ sơ ${esc(w.name)}">${headInner}</button>`
            : `<div class="champ-top">${headInner}</div>`}
          ${w.move
            ? `<button type="button" class="champ-reward" data-bk="${esc(w.move)}"><img src="${bikipIcon(w.move)}" alt="" loading="lazy"><span>${esc(mvName)}</span></button>`
            : '<div class="champ-reward"><span class="muted">Đã có đủ bí kíp bậc này</span></div>'}
        </div>`;
      }).join('')}</div>
    </section>` : '';
}

$('bTop')?.addEventListener('click', (e) => {
  const row = e.target.closest('.brow[data-player]');
  if (row && row.dataset.player) void openPlayerProfile(row.dataset.player);
});
$('bPrizes').addEventListener('click', (e) => {
  const pl = e.target.closest('.pz-lead-box[data-player]');
  if (pl && pl.dataset.player) { void openPlayerProfile(pl.dataset.player); return; }
  const b = e.target.closest('.prize[data-bk]');
  if (b && b.dataset.bk) openBikip(b.dataset.bk);
});
$('bPrizes').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.target.closest('button')) return;
  const b = e.target.closest('.prize[data-bk]');
  if (b && b.dataset.bk) { e.preventDefault(); openBikip(b.dataset.bk); }
});
$('bLast').addEventListener('click', (e) => {
  const pl = e.target.closest('.champ-top[data-player]');
  if (pl && pl.dataset.player) { void openPlayerProfile(pl.dataset.player); return; }
  const b = e.target.closest('[data-bk]');
  if (b && b.dataset.bk) openBikip(b.dataset.bk);
});
$('btnPlayerBack')?.addEventListener('click', () => {
  switchProfileTab('board', { restoreScrollY: boardReturnScrollY });
});
$('peerProfileHost')?.addEventListener('click', (e) => {
  if (e.target.closest('[data-peer-retry]') && activePeerId) {
    void openPlayerProfile(activePeerId, { force: true, fromNav: true });
  } else if (e.target.closest('[data-peer-back]')) {
    switchProfileTab('board', { restoreScrollY: boardReturnScrollY });
  }
});

// ---- Bí kíp: chi tiết, tác động trận đấu & Pokémon học được (kèm Đặc tính)
let openBk = null;
function renderBikipDetail(move, pickDex = null) {
  const c = BIKIP[move];
  const fx = MOVE_FX[move] || null;
  const item = bikipItems(lastProfile?.bikip).find((x) => x.move === move) || null;
  // Mỗi dòng: [dexId, tên, hệ, formKey?] — có formKey = dạng hợp thể dùng được bí kíp cũ lúc chưa dung hợp (Dusk Mane Necrozma ← Photon Geyser / Sunsteel Strike).
  const myMons = [...(lastProfile?.team || []), ...(lastProfile?.box || [])];
  const lnKey = (s) => s[3] || String(s[0]);
  // Dòng loài gốc (không formKey) không tính con đã dung hợp khi dạng đó có dòng riêng.
  const formRows = new Set((c?.s || []).map((s) => s[3]).filter(Boolean));
  const isOwned = (s) => myMons.some((m) => {
    if (Number(m.dexId) !== Number(s[0])) return false;
    const fk = String(m.formKey || '').toLowerCase();
    return s[3] ? fk === s[3] : !formRows.has(fk);
  });
  const species = (c?.s || []).slice().sort((a, b) => isOwned(b) - isOwned(a));
  const status = c?.a ? '<span class="stars">Có sẵn, không cần mảnh</span>' : item ? (item.unlocked ? `<span class="stars">Đã mở</span>${n0(item.spare) ? ` · Dư ${n0(item.spare)} mảnh` : ''}` : `${item.shards}/${item.required} mảnh`) : '';
  const mvType = c?.t || fx?.t || '';
  const mvCat = c?.c || fx?.c || 'special';
  const mvPow = c?.p || fx?.p || 0;
  const sub = [
    mvCat === 'status' ? 'Phòng ngự / Hỗ trợ' : (mvCat === 'physical' ? 'Vật lý' : 'Đặc biệt'),
    mvPow ? `Sức mạnh ${mvPow}` : '',
    c?.l ? 'Huyền thoại' : '',
    status,
  ].filter(Boolean).join(' · ');
  const pick = species.find((s) => lnKey(s) === String(pickDex)) || null;
  const pickAb = pick ? resolveMonAbility(pick[0], pick[3] || null) : null;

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
      ${item?.unlocked && n0(item.spare) ? `<button type="button" class="ghost btn-block" data-bk-sell="${esc(move)}">Bán mảnh thừa ở Chợ (${n0(item.spare)}) ›</button>` : ''}
      ${effectHtml}
      <h3>Pokémon học được · ${species.length}</h3>
      ${species.length ? `<div class="learners">${species.map((s) => {
        const [dex, name, , fk] = s;
        const key = lnKey(s);
        const own = isOwned(s);
        const on = key === String(pickDex);
        const ab = resolveMonAbility(dex, fk || null);
        const abTip = ab ? `${ab.icon} Đặc tính: ${ab.nameVi} — ${ab.desc}` : '';
        const tip = [own ? 'Bạn đang có' : '', fk ? (c?.a ? 'Dạng đặc biệt' : 'Dạng dung hợp') : '', abTip].filter(Boolean).join(' · ');
        return `<button type="button" class="ln${own ? ' own' : ''}${on ? ' on' : ''}" data-dex="${esc(key)}" aria-pressed="${on}"${tip ? ` title="${esc(tip)}"` : ''}>${esc(name)}</button>`;
      }).join('')}</div>`
        : '<p class="muted">Chưa có dữ liệu</p>'}
      ${pick ? `<div class="ln-view">
        <img alt="" ${monArt({ dexId: pick[0], formKey: pick[3] || null })}>
        <div><b>${esc(pick[1])}</b><div class="mon-sub">#${pick[0]}${pick[3] ? (c?.a ? ' · dạng đặc biệt' : ' · dạng dung hợp') : ''}${isOwned(pick) ? ' · <span class="stars">bạn đang có</span>' : ''}</div>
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
  const sell = e.target.closest('[data-bk-sell]');
  if (sell) {
    $('bkDialog').close();
    openMarketDialog('bikip', { tab: 'sell', selectedKey: sell.dataset.bkSell });
    return;
  }
  const ln = e.target.closest('.ln[data-dex]');
  if (ln && openBk) {
    renderBikipDetail(openBk, ln.classList.contains('on') ? null : ln.dataset.dex);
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
  const from = mg.from || null; // chỉ dạng này hoá được (Mega Floette ← Floette Infinity)
  const baseAb = resolveMonAbility(mg.d, from);
  const megaAb = resolveMonAbility(mg.d, mg.k, baseAb);
  const abChanged = Boolean(megaAb && baseAb && megaAb.id !== baseAb.id);
  const typeChanged = JSON.stringify(mg.bt || []) !== JSON.stringify(mg.t || []);
  const ownedList = [...(lastProfile?.team || []), ...(lastProfile?.box || [])]
    .filter((m) => Number(m.dexId) === Number(mg.d) && (!from || String(m.formKey || '').toLowerCase() === from));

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
    const dTag = delta !== 0
      ? `<span class="stat-delta ${delta > 0 ? 'is-up' : 'is-dn'}">${delta > 0 ? '+' : ''}${delta}</span>`
      : '';
    return `<div class="srow" title="${esc(label)}: ${bv} → ${mv}"><div class="srow-top"><span>${STAT_SHORT[k] || label}</span><span class="srow-vals">${dTag}<b>${mv}</b></span></div><div class="sbar"><i style="width:${w.toFixed(1)}%"></i></div></div>`;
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
    : (from ? `Bạn chưa sở hữu ${esc(mg.bn)}. Chỉ ${esc(mg.bn)} mới tiến hóa được thành ${esc(mg.n)}.`
      : `Bạn chưa sở hữu ${esc(mg.bn)} — săn Boss hoặc ấp/tiến hóa trên live để mở khóa.`);

  const monTint = hexTint(TYPE_COLOR[(mg.t || [])[0]] || '#a87be6', 0.18);
  $('bkDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="cx-mega-group is-${esc(mg.g)}">${esc(grpLabel)} · #${mg.d}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="mega-compare-head" style="--mon-tint:${monTint}">
        <div class="mc-side">
          <img class="mc-img" alt="" ${monArt({ dexId: mg.d, formKey: from })}>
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

// ---- Từ điển Tra cứu (Đặc tính · Chiêu thức · Khắc hệ · Pokédex · Hướng dẫn)
const DEX_REGION_LABEL = { alola: 'Alola', galar: 'Galar', hisui: 'Hisui', paldea: 'Paldea' };
const DEX_REGION_SEARCH = {
  alola: 'alola alolan vùng miền vung mien',
  galar: 'galar galarian vùng miền vung mien',
  hisui: 'hisui hisuian vùng miền vung mien',
  paldea: 'paldea paldean vùng miền vung mien',
};
let cxTab = 'abilities';
let cxLimit = 60;
let cxInited = false;
let cxSpeciesNames = null;
let cxAbEntries = [];
let cxMvEntries = [];
let cxGuideEntries = [];
let cxGuideCatMap = new Map();
let cxDexEntries = null;
let cxDexLoading = null;
let cxDexById = new Map();
let cxDexByKey = new Map();
let cxDexFormsById = new Map();
let openCxAbilityId = null;

function dexFormChipLabel(sp) {
  if (!sp?.formKey) return 'Dạng gốc';
  const suf = String(sp.formKey.split(':')[1] || '');
  if (suf === 'paldea_aqua') return 'Paldea (Aqua)';
  if (suf === 'paldea_blaze') return 'Paldea (Blaze)';
  return DEX_REGION_LABEL[sp.region] || suf;
}

// Pokémon đang giữ Gym hoặc chờ ô trống để trở về: vẫn là của người chơi, nhưng nằm ngoài Túi / Box.
const gymMonsOf = (d) => [...(d?.gym?.mons || []), ...(d?.gym?.back || [])];

function getCaughtDexSet() {
  return new Set([
    ...(lastProfile?.caughtDexIds || []),
    ...(lastProfile?.team || []).map((m) => m.dexId),
    ...(lastProfile?.box || []).map((m) => m.dexId),
    ...(lastProfile?.cup?.mons || []).map((m) => m.dexId),
    ...(lastProfile?.research?.mons || []).map((m) => m.dexId),
    ...gymMonsOf(lastProfile).map((m) => m.dexId),
  ].map(Number).filter((id) => id > 0));
}

function getCaughtFormSet() {
  return new Set([
    ...(lastProfile?.caughtFormKeys || []),
    ...(lastProfile?.team || []).map((m) => m?.formKey),
    ...(lastProfile?.box || []).map((m) => m?.formKey),
    ...(lastProfile?.cup?.mons || []).map((m) => m?.formKey),
    ...(lastProfile?.research?.mons || []).map((m) => m?.formKey),
    ...gymMonsOf(lastProfile).map((m) => m?.formKey),
  ].map((k) => String(k || '').trim().toLowerCase()).filter(Boolean));
}

function isDexEntryCaught(sp, caughtDex, caughtForms) {
  if (!sp) return false;
  if (sp.formKey) return Boolean(caughtForms?.has(sp.formKey));
  return Boolean(caughtDex?.has(sp.id));
}

function getOwnedDexCounts() {
  const counts = new Map();
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) {
    const id = Number(m?.dexId);
    const fk = String(m?.formKey || '').trim().toLowerCase();
    if (fk && cxDexByKey.has(fk)) continue;
    if (id > 0) counts.set(id, (counts.get(id) || 0) + 1);
  }
  return counts;
}

function getOwnedFormCounts() {
  const counts = new Map();
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) {
    const fk = String(m?.formKey || '').trim().toLowerCase();
    if (fk) counts.set(fk, (counts.get(fk) || 0) + 1);
  }
  return counts;
}

function loadPokedex() {
  if (cxDexEntries || cxDexLoading) return cxDexLoading;
  const dexVer = encodeURIComponent(String(window.PKM_PORTAL_VERSION || '20261231r16').trim());
  cxDexLoading = fetch(`assets/pokedex.json?v=${dexVer}`)
    .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then((rows) => {
      cxDexById = new Map();
      cxDexByKey = new Map();
      cxDexFormsById = new Map();
      cxDexEntries = rows.map((sp) => {
        const id = Number(sp.id);
        const formKey = sp.formKey ? String(sp.formKey).trim().toLowerCase() : null;
        const region = sp.region ? String(sp.region).trim().toLowerCase() : null;
        const key = formKey || String(id);
        const regionSearch = region ? (DEX_REGION_SEARCH[region] || region) : '';
        const entry = {
          ...sp,
          id,
          formKey,
          region,
          key,
          searchBlob: normSearch(`${id} #${String(id).padStart(4, '0')} ${sp.name} ${(sp.types || []).map((t) => TYPE_VI[t] || t).join(' ')} ${regionSearch} ${formKey || ''}`),
        };
        if (!formKey) cxDexById.set(id, entry);
        cxDexByKey.set(key, entry);
        if (!cxDexFormsById.has(id)) cxDexFormsById.set(id, []);
        cxDexFormsById.get(id).push(entry);
        if (!formKey && cxSpeciesNames && !cxSpeciesNames.has(id)) cxSpeciesNames.set(id, entry.name);
        return entry;
      });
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
  listEl.classList.remove('compact-grid', 'dex-grid', 'guide-grid');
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
    for (const [dex, name, , fk] of (bk.s || [])) {
      if (!fk && !cxSpeciesNames.has(Number(dex))) cxSpeciesNames.set(Number(dex), name);
    }
  }
  for (const m of [...(lastProfile?.team || []), ...(lastProfile?.box || [])]) {
    if (m?.dexId && m?.name) cxSpeciesNames.set(Number(m.dexId), m.name);
  }

  const abDefs = ABILITIES_API?.ABILITY_DEFS || {};
  const spMap = ABILITIES_API?.SPECIES_ABILITY_MAP || {};
  const fmMap = ABILITIES_API?.FORM_ABILITY_MAP || {};
  // Mỗi cá thể có 1 trong các Đặc tính của loài (Ô 1 / Ô 2 / Ẩn) → loài có Đặc tính ở bất kỳ ô nào đều được liệt kê.
  const pools = ABILITIES_API?.ABILITY_POOLS || {};
  const abDexes = new Map();
  const abHiddenDex = new Map();
  const abForms = new Map();
  const addDex = (abId, dex, hidden) => {
    if (!abId) return;
    if (!abDexes.has(abId)) abDexes.set(abId, new Set());
    abDexes.get(abId).add(dex);
    if (hidden) {
      if (!abHiddenDex.has(abId)) abHiddenDex.set(abId, new Set());
      abHiddenDex.get(abId).add(dex);
    }
  };
  const addForm = (abId, fk) => {
    if (!abId) return;
    if (!abForms.has(abId)) abForms.set(abId, new Set());
    abForms.get(abId).add(fk);
  };
  for (const [key, pool] of Object.entries(pools)) {
    if (key.includes(':')) { for (const a of pool) addForm(a, key); continue; }
    const dex = Number(key);
    const [a1, a2, ah] = pool;
    addDex(a1, dex, false);
    addDex(a2, dex, false);
    if (ah && ah !== a1 && ah !== a2) addDex(ah, dex, true);
  }
  for (const [dexStr, abId] of Object.entries(spMap)) addDex(abId, Number(dexStr), false);
  for (const [fk, abId] of Object.entries(fmMap)) addForm(abId, fk);

  cxAbEntries = Object.values(abDefs).map((ab) => {
    const dexList = [...(abDexes.get(ab.id) || [])].sort((a, b) => a - b);
    const hiddenSet = abHiddenDex.get(ab.id) || new Set();
    const formList = [...(abForms.get(ab.id) || [])].sort();
    const knownNames = dexList.map((d) => cxSpeciesNames.get(d)).filter(Boolean).slice(0, 4);
    const searchBlob = normSearch([ab.id, ab.nameVi, ab.nameEn, ab.desc, ABILITY_CAT_VI[ab.cat], ...knownNames].join(' '));
    return { ...ab, dexList, hiddenSet, formList, dexCount: dexList.length, hiddenCount: hiddenSet.size, formCount: formList.length, knownNames, searchBlob };
  }).sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi'));

  cxMvEntries = Object.entries(MOVE_FX).map(([id, raw]) => {
    const isBk = Boolean(BIKIP[id] || raw.bk);
    // Chiêu bí kíp chỉ dùng được ở dạng bí kíp → chỉ giữ ghi chú và sức mạnh của bản bí kíp.
    const fx = isBk ? { ...raw, e: raw.be || raw.e, p: BIKIP[id]?.p || raw.p } : raw;
    const bodyText = [fx.e, fx.te].filter(Boolean).join(' ');
    const searchBlob = normSearch([id, fx.n, TYPE_VI[fx.t], bodyText, ...(fx.tags || [])].join(' '));
    return { id, ...fx, isBk, searchBlob };
  }).sort((a, b) => (b.isBk - a.isBk) || (b.p - a.p) || a.n.localeCompare(b.n, 'vi'));


  if ($('cxAbCat')) {
    const cats = [...new Set(cxAbEntries.map((x) => x.cat))].sort((a, b) => (ABILITY_CAT_VI[a] || a).localeCompare(ABILITY_CAT_VI[b] || b, 'vi'));
    $('cxAbCat').innerHTML = '<option value="all">Mọi nhóm</option>'
      + cats.map((c) => `<option value="${esc(c)}">${esc(ABILITY_CAT_VI[c] || c)}</option>`).join('');
  }
  if ($('cxMvType')) {
    const types = Object.keys(TYPE_VI).sort((a, b) => TYPE_VI[a].localeCompare(TYPE_VI[b], 'vi'));
    $('cxMvType').innerHTML = '<option value="all">Mọi hệ</option>'
      + types.map((t) => `<option value="${esc(t)}">${esc(TYPE_VI[t])}</option>`).join('');
  }
  const typeOptions = Object.entries(TYPE_VI).map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join('');
  $('cxAtkType').innerHTML = typeOptions;
  $('cxDefType').innerHTML = typeOptions;

  const guideData = window.PKM_GAME_GUIDE || { categories: [], entries: [] };
  cxGuideCatMap = new Map((guideData.categories || []).map((c) => [c.id, c]));
  const flattenGuideText = (g) => {
    const parts = [g.title, g.short, cxGuideCatMap.get(g.cat)?.name || '', g.intro || '', g.note || '', ...(g.tags || [])];
    for (const sec of (g.sections || [])) {
      if (sec.heading) parts.push(sec.heading);
      if (sec.text) parts.push(sec.text);
      for (const b of (sec.bullets || [])) parts.push(b);
      for (const st of (sec.steps || [])) { parts.push(st.label || '', st.text || ''); }
      for (const row of (sec.table?.rows || [])) parts.push(...row);
      if (sec.dynamic === 'shop') {
        for (const it of SHOP_ITEMS) parts.push(it.name, it.tag, it.desc);
      } else if (sec.dynamic === 'rocket') {
        for (const rx of (ROCKET_SHADOW?.ITEMS || [])) parts.push(rx.code, rx.nameVi, rx.trainerName, rx.serumName, rx.machineName);
      }
    }
    return normSearch(parts.join(' '));
  };
  cxGuideEntries = (guideData.entries || []).map((g) => ({ ...g, searchBlob: flattenGuideText(g) }));
  if ($('cxGuideCat')) {
    $('cxGuideCat').innerHTML = '<option value="all">Mọi chủ đề</option>'
      + (guideData.categories || []).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  }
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
  if ($('cxSearch')) {
    $('cxSearch').placeholder = cxTab === 'guide' ? 'Tìm hướng dẫn, lệnh, vật phẩm…' : 'Tìm trong mục này…';
  }
  if ($('cxAbCat')) $('cxAbCat').hidden = cxTab !== 'abilities';
  if ($('cxMvType')) $('cxMvType').hidden = cxTab !== 'moves';
  if ($('cxMvRole')) $('cxMvRole').hidden = cxTab !== 'moves';
  $('cxDexFilter').hidden = cxTab !== 'pokedex' || !hasProfile;
  if ($('cxDexRegion')) $('cxDexRegion').hidden = cxTab !== 'pokedex';
  $('cxAtkType').hidden = cxTab !== 'types';
  $('cxDefType').hidden = cxTab !== 'types';
  if ($('cxGuideCat')) $('cxGuideCat').hidden = cxTab !== 'guide';

  if (cxTab === 'types') return renderTypeChart();
  if (cxTab === 'pokedex' && !cxDexEntries) {
    listEl.classList.remove('compact-grid', 'dex-grid', 'is-types', 'guide-grid');
    listEl.innerHTML = '<div class="empty-filter">Đang tải Pokédex…</div>';
    sumEl.textContent = '';
    moreWrap.hidden = true;
    void loadPokedex();
    return;
  }

  let items = [];
  const caught = hasProfile ? getCaughtDexSet() : null;
  const caughtForms = hasProfile ? getCaughtFormSet() : null;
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
  } else if (cxTab === 'pokedex') {
    const regFilter = $('cxDexRegion')?.value || 'all';
    const matchRegion = (sp) => {
      if (regFilter === 'all') return true;
      if (regFilter === 'regional') return Boolean(sp.formKey);
      if (regFilter === 'base') return !sp.formKey;
      return sp.region === regFilter;
    };
    if (!hasProfile) {
      items = cxDexEntries.filter((sp) => matchRegion(sp) && (!q || sp.searchBlob.includes(q)));
      const regCount = cxDexEntries.filter((sp) => sp.formKey).length;
      const baseCount = cxDexEntries.length - regCount;
      if (pillEl) pillEl.textContent = regCount ? `${baseCount} loài · ${regCount} vùng miền` : `${cxDexEntries.length} loài`;
    } else {
      const filter = $('cxDexFilter').value || 'all';
      let caughtCount = 0;
      items = cxDexEntries.filter((sp) => {
        const isCaught = isDexEntryCaught(sp, caught, caughtForms);
        if (isCaught) caughtCount += 1;
        return matchRegion(sp)
          && (filter === 'all' || (filter === 'caught' && isCaught) || (filter === 'unknown' && !isCaught))
          && (!q || sp.searchBlob.includes(q));
      });
      if (pillEl) pillEl.textContent = `${caughtCount}/${cxDexEntries.length} đã bắt`;
    }
  } else if (cxTab === 'guide') {
    const cat = $('cxGuideCat')?.value || 'all';
    items = cxGuideEntries.filter((g) => (cat === 'all' || g.cat === cat) && (!q || g.searchBlob.includes(q)));
    if (pillEl) pillEl.textContent = `${cxGuideEntries.length} mục`;
  }

  const shown = items.slice(0, cxLimit);
  if (sumEl) {
    const guestHint = cxTab === 'pokedex' && !hasProfile ? ' Đăng nhập để theo dõi tiến độ đã bắt.' : '';
    // Không lọc thì khỏi ghi số lượng: nhãn cạnh tiêu đề và nút "Xem thêm" đã có.
    const total = { abilities: cxAbEntries, moves: cxMvEntries, pokedex: cxDexEntries, guide: cxGuideEntries }[cxTab].length;
    sumEl.textContent = (items.length && items.length < total ? `${items.length} kết quả.` : '') + guestHint;
  }
  if (moreWrap) {
    moreWrap.hidden = shown.length >= items.length;
    if ($('btnCodexMore')) $('btnCodexMore').textContent = `Xem thêm (${items.length - shown.length} còn lại)`;
  }

  listEl.classList.remove('is-types');
  listEl.classList.toggle('compact-grid', cxTab === 'abilities' || cxTab === 'moves');
  listEl.classList.toggle('dex-grid', cxTab === 'pokedex');
  listEl.classList.toggle('guide-grid', cxTab === 'guide');
  if (!shown.length) {
    listEl.classList.remove('compact-grid', 'dex-grid', 'guide-grid');
    listEl.innerHTML = '<div class="empty-filter">Không có dữ liệu khớp bộ lọc hiện tại.</div>';
    return;
  }

  if (cxTab === 'abilities') {
    listEl.innerHTML = shown.map((ab) => {
      return `<button type="button" class="codex-tile is-ab" data-cx-ability="${esc(ab.id)}" aria-label="Xem đặc tính ${esc(ab.nameVi)}">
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
      const isUnlocked = !hasProfile || isDexEntryCaught(sp, caught, caughtForms);
      const regionLbl = sp.region ? (DEX_REGION_LABEL[sp.region] || sp.region) : '';
      const ariaName = isUnlocked ? ` ${esc(sp.name)}` : (regionLbl ? ` dạng ${esc(regionLbl)}, chưa bắt` : ', chưa bắt');
      return `<button type="button" class="dex-card${isUnlocked ? ' is-caught' : ' is-unknown'}${sp.region ? ' is-regional' : ''}" data-cx-dex="${esc(sp.key)}" aria-label="Pokédex #${sp.id}${ariaName}">
        <div class="dex-card-top">
          <span class="dex-num">#${String(sp.id).padStart(4, '0')}</span>
          ${regionLbl ? `<span class="dex-region is-${esc(sp.region)}">${esc(regionLbl)}</span>` : ''}
        </div>
        <img class="dex-art" alt="" loading="lazy" decoding="async" ${monArt({ dexId: sp.id, formKey: sp.formKey || null })}>
        <b>${isUnlocked ? esc(sp.name) : '???'}</b>
        <span class="dex-types">${isUnlocked ? (sp.types || []).map(typeIcon).join('') : 'Chưa bắt'}</span>
      </button>`;
    }).join('');
  } else if (cxTab === 'guide') {
    listEl.innerHTML = shown.map((g) => {
      const cat = cxGuideCatMap.get(g.cat);
      const art = g.img
        ? `<img src="${esc(g.img)}" alt="" loading="lazy" decoding="async">`
        : `<span aria-hidden="true">${esc(g.icon || '📘')}</span>`;
      return `<button type="button" class="guide-card tone-${esc(cat?.tone || 'cyan')}" data-cx-guide="${esc(g.id)}" aria-label="Xem hướng dẫn ${esc(g.title)}">
        <span class="guide-card-art">${art}</span>
        <span class="guide-card-body">
          <span class="guide-card-cat">${esc(cat?.name || 'Hướng dẫn')}</span>
          <b>${esc(g.title)}</b>
          <small>${esc(g.short)}</small>
        </span>
        <span class="guide-card-chev" aria-hidden="true">›</span>
      </button>`;
    }).join('');
  }
}

function renderGuideDynamic(kind) {
  if (kind === 'shop') {
    const rows = SHOP_ITEMS.map((it) => {
      const price = it.locked
        ? 'Sắp mở'
        : `${fmtNum(it.cost)} xu${it.badge ? ` (${it.badge})` : ''}`;
      return `<tr>
        <td><b>${esc(it.name)}</b></td>
        <td class="tnum gd-nowrap">${esc(price)}</td>
        <td>${esc(it.desc)}</td>
      </tr>`;
    }).join('');
    return `<div class="gd-table-wrap"><table class="gd-table"><thead><tr><th>Vật phẩm</th><th>Giá</th><th>Công dụng</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  if (kind === 'rocket') {
    const list = ROCKET_SHADOW?.ITEMS || [];
    if (!list.length) return '';
    return `<div class="gd-rx-grid">${list.map((rx) => `
      <div class="gd-rx-item">
        <img src="${esc(rx.thumb)}" alt="" loading="lazy" decoding="async">
        <div class="gd-rx-info">
          <span class="gd-rx-code">${esc(rx.code)} · ${esc(rx.trainerName)}</span>
          <b>${esc(rx.nameVi)}</b>
          <small>${esc(rx.serumName)}</small>
        </div>
      </div>`).join('')}</div>`;
  }
  return '';
}

function openCodexGuide(guideId) {
  initCodexData();
  const g = cxGuideEntries.find((x) => x.id === guideId);
  if (!g) return;
  openCxAbilityId = null;
  const cat = cxGuideCatMap.get(g.cat);
  const isGuest = !lastProfile;
  const headArt = g.img
    ? `<img src="${esc(g.img)}" alt="" style="width:44px;height:44px;object-fit:contain">`
    : `<span class="tile-icon" style="font-size:32px" aria-hidden="true">${esc(g.icon || '📘')}</span>`;

  const secHtml = (g.sections || []).map((sec) => {
    const parts = [];
    if (sec.heading) parts.push(`<h3>${esc(sec.heading)}</h3>`);
    if (sec.text) parts.push(`<p class="gd-text">${esc(sec.text)}</p>`);
    if (sec.steps?.length) {
      parts.push(`<ol class="gd-steps">${sec.steps.map((st, i) => `<li><span class="gd-step-n">${i + 1}</span><div><b>${esc(st.label)}</b><p>${esc(st.text)}</p></div></li>`).join('')}</ol>`);
    }
    if (sec.bullets?.length) {
      parts.push(`<ul class="gd-list">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`);
    }
    if (sec.table?.rows?.length) {
      parts.push(`<div class="gd-table-wrap"><table class="gd-table"><thead><tr>${(sec.table.head || []).map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map((r) => `<tr>${r.map((c, ci) => `<td${ci === 0 ? ' class="gd-key"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    }
    if (sec.dynamic) parts.push(renderGuideDynamic(sec.dynamic));
    return `<div class="gd-sec">${parts.join('')}</div>`;
  }).join('');

  const visibleActions = (g.actions || []).filter((a) => !a.tab || !isGuest);
  const actHtml = visibleActions.length
    ? `<div class="gd-actions">${visibleActions.map((a) => {
        if (a.guide) return `<button type="button" class="ghost btn-sm" data-cx-guide="${esc(a.guide)}">${esc(a.label)}</button>`;
        if (a.cx) return `<button type="button" class="ghost btn-sm" data-cx-go-sub="${esc(a.cx)}">${esc(a.label)}</button>`;
        return `<button type="button" class="primary btn-sm" data-cx-go-tab="${esc(a.tab)}">${esc(a.label)}</button>`;
      }).join('')}</div>`
    : '';

  $('codexDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="ab-cat">${esc(cat?.name || 'Hướng dẫn')}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      <div class="d-head">
        <div class="d-art-wrap">${headArt}</div>
        <div class="d-head-main">
          <h2>${esc(g.title)}</h2>
          <div class="mon-sub">${esc(g.short)}</div>
        </div>
      </div>
      ${g.intro ? `<div class="bk-effect-box"><div class="mdesc-main">${esc(g.intro)}</div></div>` : ''}
      ${secHtml}
      ${g.note ? `<div class="gd-note"><b>Lưu ý:</b> ${esc(g.note)}</div>` : ''}
      ${actHtml}
    </div>`;
  const dlg = $('codexDialog');
  if (dlg) {
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    const db = dlg.querySelector('.d-body');
    if (db) db.scrollTop = 0;
  }
}

function openCodexAbility(abId) {
  initCodexData();
  const ab = cxAbEntries.find((x) => x.id === abId);
  if (!ab) return;
  openCxAbilityId = ab.id;
  if (!cxDexEntries) void loadPokedex();

  const ownedCounts = getOwnedDexCounts();
  const ownedFormCounts = getOwnedFormCounts();
  const speciesLimit = 60;
  const shownDex = ab.dexList.slice(0, speciesLimit);
  const restDex = Math.max(0, ab.dexList.length - shownDex.length);
  const formLinks = [];
  const regionalLinks = [];
  for (const fk of ab.formList) {
    const normFk = String(fk || '').toLowerCase();
    const mg = MEGA_FORMS[normFk];
    if (mg) { formLinks.push(mg); continue; }
    const rf = cxDexByKey.get(normFk);
    if (rf) regionalLinks.push(rf);
  }
  regionalLinks.sort((a, b) => a.id - b.id || a.key.localeCompare(b.key));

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
          <div class="mon-sub">${ab.dexCount} loài gốc${ab.hiddenCount ? ` (${ab.hiddenCount} loài chỉ có ở dạng ẩn)` : ''}${ab.formCount ? ` · ${ab.formCount} dạng đặc biệt` : ''}</div>
        </div>
      </div>
      <div class="bk-effect-box">
        <div class="bk-effect-title">Hiệu ứng Đặc tính</div>
        <div class="mdesc-main">${esc(ab.desc)}</div>
      </div>
      <p class="muted hint">Mỗi con chỉ có 1 trong các Đặc tính của loài (Ô 1 / Ô 2 / Ẩn). Loài đánh dấu <b>Ẩn</b> chỉ có Đặc tính này ở dạng ẩn (khoảng 10% số con).</p>
      ${regionalLinks.length ? `
        <h3>Dạng vùng miền sở hữu · ${regionalLinks.length}</h3>
        <div class="learners">
          ${regionalLinks.map((rf) => {
            const ownCnt = ownedFormCounts.get(rf.formKey) || 0;
            const regName = DEX_REGION_LABEL[rf.region] || rf.region || '';
            return `<button type="button" class="ln${ownCnt ? ' own' : ''}" data-cx-open-dex="${esc(rf.key)}" title="${ownCnt ? `Bạn đang có ${ownCnt}` : `#${rf.id}${regName ? ` · ${regName}` : ''}`}">${esc(rf.name)}</button>`;
          }).join('')}
        </div>` : ''}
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
          const isHid = ab.hiddenSet?.has(dex);
          return `<button type="button" class="ln${ownCnt ? ' own' : ''}" data-cx-open-dex="${dex}" title="${ownCnt ? `Bạn đang có ${ownCnt}` : `#${dex}`}${isHid ? ' · Đặc tính ẩn' : ''}">${esc(spName)}${isHid ? ' <span class="ab-cat ab-hidden">Ẩn</span>' : ''}</button>`;
        }).join('')}
        ${restDex ? `<span class="ln">+${restDex} loài khác</span>` : ''}
      </div>` : '<p class="muted">Chỉ xuất hiện trên dạng đặc biệt / vùng miền.</p>'}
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
  const mainBody = mv.e || mv.te || 'Chưa có mô tả chi tiết cho chiêu này.';
  const altBody = (mv.e && mv.te && mv.te !== mv.e) ? `<div class="mdesc-alt"><b>Khi dùng ở ô Hỗ trợ:</b> ${esc(mv.te)}</div>` : '';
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
        ${altBody}${flavorBody}
      </div>
      ${hasBikip ? `<button type="button" class="ghost btn-sm" data-cx-open-bk="${esc(mv.id)}">Xem Bí kíp &amp; Pokémon học được ›</button>` : ''}
    </div>`;
  if (!$('codexDialog').open) $('codexDialog').showModal();
}

function openCodexDex(dexKey) {
  initCodexData();
  const rawKey = String(dexKey ?? '').trim().toLowerCase();
  if (!rawKey) return;
  openCxAbilityId = null;
  if (!cxDexEntries) {
    void loadPokedex().then(() => { if (cxDexEntries) openCodexDex(rawKey); });
    return;
  }
  const sp = cxDexByKey.get(rawKey) || cxDexById.get(Number(rawKey));
  if (!sp) return;

  const hasProfile = Boolean(lastProfile);
  const caught = hasProfile ? getCaughtDexSet() : null;
  const caughtForms = hasProfile ? getCaughtFormSet() : null;
  const isCaught = hasProfile && isDexEntryCaught(sp, caught, caughtForms);
  const isLocked = hasProfile && !isCaught;
  const regionLbl = sp.region ? (DEX_REGION_LABEL[sp.region] || sp.region) : '';

  const relatedForms = cxDexFormsById.get(sp.id) || [];
  const formSwitchHtml = relatedForms.length > 1
    ? `<div class="dex-form-switch" role="tablist" aria-label="Chọn dạng của Pokémon">
        ${relatedForms.map((rf) => {
          const active = rf.key === sp.key;
          const unlocked = !hasProfile || isDexEntryCaught(rf, caught, caughtForms);
          return `<button type="button" class="dex-form-chip${active ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}${rf.region ? ` is-${esc(rf.region)}` : ''}" data-cx-open-dex="${esc(rf.key)}" aria-selected="${active ? 'true' : 'false'}">${esc(dexFormChipLabel(rf))}</button>`;
        }).join('')}
      </div>`
    : '';

  if (isLocked) {
    $('codexDetail').innerHTML = `
      <div class="d-toolbar">
        <span class="dex-status-pill is-locked">#${String(sp.id).padStart(4, '0')}${regionLbl ? ` · ${esc(regionLbl)}` : ''} · Chưa bắt</span>
        <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
      </div>
      <div class="d-body">
        ${formSwitchHtml}
        <div class="d-head">
          <div class="d-art-wrap"><img class="d-img dex-hero-art is-unknown" alt="" ${monArt({ dexId: sp.id, formKey: sp.formKey || null })}></div>
          <div class="d-head-main">
            <h2>???</h2>
            <div class="mon-sub">Pokémon #${String(sp.id).padStart(4, '0')}${regionLbl ? ` (dạng ${esc(regionLbl)})` : ''} chưa được mở khóa trong Pokédex của bạn.</div>
          </div>
        </div>
        <div class="bk-effect-box">
          <div class="bk-effect-title">Cách mở khóa</div>
          <div class="mdesc-main">${regionLbl
            ? `Thu phục, tiến hóa hoặc săn Boss dạng ${esc(regionLbl)} trên live TikTok để mở khóa thông tin đầy đủ trong Pokédex.`
            : 'Thu phục, ấp trứng hoặc săn Boss loài này trên live TikTok để mở khóa thông tin đầy đủ trong Pokédex.'}</div>
        </div>
      </div>`;
    if (!$('codexDialog').open) $('codexDialog').showModal();
    return;
  }

  const ownedCount = hasProfile
    ? (sp.formKey ? (getOwnedFormCounts().get(sp.formKey) || 0) : (getOwnedDexCounts().get(sp.id) || 0))
    : 0;
  const statusLabel = hasProfile
    ? (ownedCount ? `Đã bắt · Đang giữ ×${ownedCount}` : 'Đã bắt')
    : 'Pokédex';
  const monTint = hexTint(TYPE_COLOR[(sp.types || [])[0]] || '#eab64d', 0.16);
  // Mỗi cá thể cùng loài/dạng có thể mang đặc tính khác nhau: liệt kê đủ Ô 1 / Ô 2 / Ẩn.
  const abPool = ABILITIES_API?.getAbilityPool ? ABILITIES_API.getAbilityPool(sp.id, sp.formKey || null, null) : null;
  const abList = [];
  if (abPool) {
    const slotDefs = [[0, 'Ô 1'], [1, 'Ô 2'], ['h', 'Ẩn · ~10%']];
    for (const [slot, label] of slotDefs) {
      const rawId = abPool[slot === 'h' ? 2 : slot];
      if (!rawId) continue;
      const one = resolveMonAbility(sp.id, sp.formKey || null, null, slot);
      if (!one || one.id !== rawId || abList.some((x) => x.ab.id === one.id)) continue;
      abList.push({ ab: one, label, hidden: slot === 'h' });
    }
  }
  if (!abList.length) {
    const one = resolveMonAbility(sp.id, sp.formKey || null);
    if (one) abList.push({ ab: one, label: '', hidden: false });
  }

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

  $('codexDetail').innerHTML = `
    <div class="d-toolbar">
      <span class="dex-status-pill${isCaught ? ' is-caught' : ''}">#${String(sp.id).padStart(4, '0')}${regionLbl ? ` · ${esc(regionLbl)}` : ''} · ${esc(statusLabel)}</span>
      <button type="button" class="close-inline" aria-label="Đóng" data-close>×</button>
    </div>
    <div class="d-body">
      ${formSwitchHtml}
      <div class="d-head" style="--mon-tint:${monTint}">
        <div class="d-art-wrap"><img class="d-img" alt="" ${monArt({ dexId: sp.id, formKey: sp.formKey || null })}></div>
        <div class="d-head-main">
          <h2>${esc(sp.name)}</h2>
          <div class="types">${(sp.types || []).map((t) => `<span>${typeIcon(t)}${esc(TYPE_VI[t] || t)}</span>`).join('')}</div>
        </div>
      </div>
      ${abList.length ? `<div class="dex-ab-list">${abList.length > 1 ? '<p class="dex-ab-note">Mỗi con cùng loài có thể mang một đặc tính khác nhau. Bắt được con nào thì đặc tính của con đó cố định.</p>' : ''}${abList.map(({ ab, label, hidden }) => `
        <button type="button" class="ability-card cx-ab-click" data-cx-open-ability="${esc(ab.id)}">
          <div class="ab-head">
            <span class="ab-ico" aria-hidden="true">${esc(ab.icon)}</span>
            <div class="ab-names">
              <b>${esc(ab.nameVi)}</b>
              <small>${esc(ab.nameEn)}</small>
            </div>
            ${label ? `<span class="ab-cat${hidden ? ' ab-hidden' : ''}">${esc(label)}</span>` : ''}
            <span class="ab-cat">${esc(ABILITY_CAT_VI[ab.cat] || ab.cat)}</span>
          </div>
          <p class="ab-desc">${esc(ab.desc)}</p>
        </button>`).join('')}</div>` : ''}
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
    </div>`;
  if (!$('codexDialog').open) $('codexDialog').showModal();
}

document.querySelectorAll('[data-cx-tab]').forEach((btn) => btn.addEventListener('click', () => {
  cxTab = btn.dataset.cxTab;
  cxLimit = 60;
  document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x === btn));
  saveNavState({ guestCodex: !$('viewCodexGuest')?.hidden });
  renderCodex();
}));
let cxTimer = null;
$('cxSearch')?.addEventListener('input', () => {
  clearTimeout(cxTimer);
  cxTimer = setTimeout(() => { cxLimit = 60; renderCodex(); }, 120);
});
for (const selId of ['cxAbCat', 'cxMvType', 'cxMvRole', 'cxDexFilter', 'cxDexRegion', 'cxAtkType', 'cxDefType', 'cxGuideCat']) {
  $(selId)?.addEventListener('change', () => { cxLimit = 60; renderCodex(); });
}
$('btnCodexMore')?.addEventListener('click', () => { cxLimit += 80; renderCodex(); });
$('codexList')?.addEventListener('click', (e) => {
  const gdEl = e.target.closest('[data-cx-guide]');
  if (gdEl && gdEl.dataset.cxGuide) { openCodexGuide(gdEl.dataset.cxGuide); return; }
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
  if (abBtn) { openCodexAbility(abBtn.dataset.cxOpenAbility); return; }
  const gdBtn = e.target.closest('[data-cx-guide]');
  if (gdBtn) { openCodexGuide(gdBtn.dataset.cxGuide); return; }
  const subBtn = e.target.closest('[data-cx-go-sub]');
  if (subBtn && PERSIST_CX_TABS.has(subBtn.dataset.cxGoSub)) {
    $('codexDialog').close();
    cxTab = subBtn.dataset.cxGoSub;
    cxLimit = 60;
    document.querySelectorAll('[data-cx-tab]').forEach((x) => x.classList.toggle('on', x.dataset.cxTab === cxTab));
    saveNavState({ guestCodex: !$('viewCodexGuest')?.hidden });
    renderCodex();
    return;
  }
  const tabBtn = e.target.closest('[data-cx-go-tab]');
  if (tabBtn && lastProfile) {
    $('codexDialog').close();
    switchProfileTab(tabBtn.dataset.cxGoTab);
  }
});
$('codexDialog')?.addEventListener('close', () => { openCxAbilityId = null; });

// ---- Trang chủ Hub, Số dư xu, Cửa hàng & Quyên góp VietQR (TPBank)
const TOPUP_BANK = {
  bankId: 'TPB',
  bankName: 'TPBank',
  accountNo: '13324092000',
  accountName: 'PHAM VAN TRUONG',
};
// 1 xu = 1.000đ. Ưu đãi ủng hộ đầu: 50 xu chỉ 20.000đ, mỗi tài khoản 1 lần.
const TOPUP_PACKAGES = [
  { id: 'pack_first', name: 'Ưu đãi ủng hộ đầu', coins: 50, bonus: 0, priceVnd: 20000, listPriceVnd: 50000, badge: '−60%', firstOnly: true },
  { id: 'pack_50', name: 'Mức Khởi Đầu', coins: 50, bonus: 0, priceVnd: 50000, badge: '' },
  { id: 'pack_150', name: 'Mức Chiến Binh', coins: 150, bonus: 0, priceVnd: 150000, badge: 'Phổ biến' },
  { id: 'pack_350', name: 'Mức Đại Gia', coins: 350, bonus: 0, priceVnd: 350000, badge: '' },
];

// Đã dùng ưu đãi ủng hộ đầu chưa: đọc cờ do máy chủ ghi vào hồ sơ (khi có webhook SePay/payOS).
// Máy chủ PHẢI tự chặn giá 20.000đ từ lần ủng hộ thứ 2 — đây chỉ là ẩn/hiện trên web.
function hasUsedFirstTopup(d = lastProfile) {
  if (walletReady) return Boolean(wallet?.first_topup_done) || n0(wallet?.topup_count) > 0;
  return Boolean(d?.firstTopupDone || d?.wallet?.firstTopupDone)
    || n0(d?.topupCount ?? d?.wallet?.topupCount ?? 0) > 0;
}

function visibleTopupPackages() {
  return TOPUP_PACKAGES.filter((p) => p.id !== 'pack_first');
}
const MARKET_FEE_COINS = 5;
const MARKET_MIN_PRICE = 10;
// Vật phẩm dùng cho 1 Pokémon.
const MON_ITEMS = {
  exp_candy_1: { ask: 'Dùng 1 Kẹo EXP Nhỏ?', effect: '+1.000 EXP', img: 'assets/shop/exp-candy-s.webp', exp: 1000 },
  exp_candy_5: { ask: 'Dùng 1 Kẹo EXP Vừa?', effect: '+5.000 EXP', img: 'assets/shop/exp-candy.webp', exp: 5000 },
  exp_candy_10: { ask: 'Dùng 1 Kẹo EXP Lớn?', effect: '+10.000 EXP', img: 'assets/shop/exp-candy-l.webp', exp: 10000 },
  nature_stone: { ask: 'Dùng 1 Đá Đổi Tính Cách?', effect: 'Đổi tính cách ngẫu nhiên', img: 'assets/shop/nature-stone.webp' },
};
const EXP_CANDY_IDS = ['exp_candy_1', 'exp_candy_5', 'exp_candy_10'];
const SHOP_ITEMS = [
  { id: 'exp_candy_1', img: 'assets/shop/exp-candy-s.webp', tone: 'cyan', name: 'Kẹo EXP Nhỏ (+1.000 EXP)', cost: 10, tag: 'Nâng cấp', desc: 'Cộng ngay +1.000 EXP cho 1 Pokémon trong Đội hình hoặc Box.' },
  { id: 'exp_candy_5', img: 'assets/shop/exp-candy.webp', tone: 'cyan', name: 'Kẹo EXP Vừa (+5.000 EXP)', cost: 30, tag: 'Nâng cấp', desc: 'Cộng ngay +5.000 EXP cho 1 Pokémon trong Đội hình hoặc Box.' },
  { id: 'exp_candy_10', img: 'assets/shop/exp-candy-l.webp', tone: 'cyan', name: 'Kẹo EXP Lớn (+10.000 EXP)', cost: 50, tag: 'Nâng cấp', desc: 'Cộng ngay +10.000 EXP cho 1 Pokémon trong Đội hình hoặc Box.' },
  { id: 'research_crystal_20', img: 'assets/shop/research-crystal.png', tone: 'violet', name: '20 Tinh thể Thức tỉnh', cost: 10, tag: 'Nghiên cứu', isCrystal: true, crystalQty: 20, unitLabel: 'Tinh thể', researchOnly: true, desc: 'Nhận ngay +20 Tinh thể vào kho Trung tâm nghiên cứu để kết tinh Đá Mega hoặc ghép Kẹo EXP.' },
  { id: 'nature_stone', img: 'assets/shop/nature-stone.webp', tone: 'emerald', name: 'Đá Đổi Tính Cách Ngẫu Nhiên', cost: 10, tag: 'Tính cách', desc: 'Đổi ngẫu nhiên 1 trong 25 tính cách chuẩn Pokémon (+10% / -10% chỉ số).' },
  { id: 'bikip_chest', img: 'assets/shop/bikip-chest.webp', tone: 'gold', name: 'Rương Mảnh Bí Kíp Ngẫu Nhiên', cost: 30, tag: 'Bí kíp', chestModal: true, desc: 'Mở ra ngẫu nhiên 3 mảnh bí kíp bất kỳ với hiệu ứng mở hòm.' },
  { id: 'move_relearn', img: 'assets/shop/move-card.webp', tone: 'blue', name: 'Thẻ Đổi Chiêu Thức', cost: 10, tag: 'Chiến thuật', desc: 'Mỗi thẻ thay 1 trong 4 chiêu của Pokémon: chiêu tấn công đổi sang chiêu tấn công khác, chiêu hỗ trợ đổi sang chiêu hỗ trợ khác — miễn là nằm trong bộ skill của loài (không gồm Bí kíp). Dùng thẻ trong chi tiết Pokémon → Đổi chiêu. Đổi lỗi thì không mất thẻ.' },
  { id: 'expand_box', art: 'box', tone: 'indigo', name: 'Mở rộng +1 Box (Vĩnh viễn)', cost: 150, tag: 'Tiện ích', desc: 'Mở khóa thêm 1 Box (16 ô) vĩnh viễn trên web & live. Mặc định mở sẵn Box 1–2, tối đa 8 Box — mỗi lần mua mở thêm 1 Box. Nếu game không mở được thì tự hoàn xu.' },
  { id: 'move_relearn_10', grantId: 'move_relearn', packQty: 10, unitLabel: 'Thẻ Đổi Chiêu', unitShort: 'thẻ', img: 'assets/shop/move-card.webp', tone: 'blue', name: 'Gói 10 Thẻ Đổi Chiêu', cost: 50, listCost: 100, badge: '−50%', tag: 'Gói ưu đãi', desc: 'Nhận ngay 10 Thẻ Đổi Chiêu Thức vào túi (chỉ 5 xu/thẻ, tiết kiệm 50 xu so với mua lẻ 10 xu/thẻ). Mỗi thẻ thay 1 trong 4 chiêu của Pokémon bằng chiêu khác trong bộ skill của loài.' },
  { id: 'nature_stone_10', grantId: 'nature_stone', packQty: 10, unitLabel: 'Đá Đổi Tính Cách', unitShort: 'viên', img: 'assets/shop/nature-stone.webp', tone: 'emerald', name: 'Gói 10 Đá Đổi Tính Cách', cost: 50, listCost: 100, badge: '−50%', tag: 'Gói ưu đãi', desc: 'Nhận ngay 10 Đá Đổi Tính Cách Ngẫu Nhiên vào túi (chỉ 5 xu/viên, tiết kiệm 50 xu so với mua lẻ 10 xu/viên). Đổi ngẫu nhiên sang 1 trong 25 tính cách chuẩn Pokémon (+10% / -10% chỉ số).' },
  { id: 'ball_ultra_10', ballKind: 'ultra', packQty: 10, unitLabel: 'Ultra Ball', unitShort: 'bóng', img: 'assets/shop/ultra-ball.svg', tone: 'gold', name: 'Ultra Ball (×10)', shortName: 'Ultra Ball', subHint: '1 xu/bóng', cost: 10, tag: 'Bóng bắt', desc: 'Nhận ngay 10 Ultra Ball vào kho bóng (1 xu/bóng). Tỉ lệ bắt Boss cao hơn bóng thường; dùng khi chat "bat" trên live.' },
  { id: 'ball_premier_5', ballKind: 'premier', packQty: 5, unitLabel: 'Premier Ball', unitShort: 'bóng', img: 'assets/shop/premier-ball.svg', tone: 'rose', name: 'Premier Ball (×5)', shortName: 'Premier Ball', subHint: '6 xu/bóng', cost: 30, tag: 'Bóng bắt', desc: 'Nhận ngay 5 Premier Ball (Premium Ball) vào kho bóng (6 xu/bóng). Tỉ lệ bắt Boss rất cao; dùng khi chat "bat" trên live.' },
  { id: 'ball_master_1', ballKind: 'master', packQty: 1, unitLabel: 'Master Ball', unitShort: 'bóng', img: 'assets/shop/master-ball.svg', tone: 'violet', name: 'Master Ball', shortName: 'Master Ball', subHint: 'Bắt 100%', cost: 100, tag: 'Bóng bắt', desc: 'Nhận ngay 1 Master Ball vào kho bóng. Thu phục Boss chắc chắn 100%, kể cả Pokémon Huyền thoại.' },
];
const shopGrantId = (it) => it?.grantId || it?.id || '';
const shopPackQty = (it) => Math.max(1, n0(it?.packQty || 1));
// Sàn trao đổi: không phải hàng bán — vào xem miễn phí, chỉ tính phí khi đăng bán.
const SHOP_MARKETS = [
  { type: 'pokemon', art: 'trade', tone: 'emerald', name: 'Pokémon' },
  { type: 'bikip', img: 'assets/shop/bikip-shard.webp', tone: 'gold', name: 'Mảnh Bí Kíp' },
  { type: 'rocket_serum', img: 'assets/rocket-shadow/serum-vial.png', tone: 'rocket', name: 'Huyết Thanh R' },
];

let currentCoins = 0;
let activeInvoice = null;
let invTimerHandle = null;

function fmtVnd(n) {
  return `${n0(n).toLocaleString('vi-VN')}đ`;
}

function getTopupStorageKey() {
  return `pkm_topup_orders_${myId || 'guest'}`;
}

function loadTopupOrders() {
  try {
    const raw = localStorage.getItem(getTopupStorageKey());
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveTopupOrders(list) {
  try {
    localStorage.setItem(getTopupStorageKey(), JSON.stringify(list.slice(0, 12)));
  } catch { /* ignore storage quota */ }
}

const LOCAL_ADMIN_COINS_KEY = 'pkm_local_admin_coins_tdaynha';
const LOCAL_ADMIN_CARDS_KEY = 'pkm_local_admin_cards_tdaynha';

function isLocalAdminTest() {
  const host = String(window.location?.hostname || '').toLowerCase();
  return (host === 'localhost' || host === '127.0.0.1') && myId === 'tdaynha';
}

function spendLocalAdminCoins(amount) {
  if (!isLocalAdminTest() || currentCoins < amount) return false;
  currentCoins -= amount;
  try { localStorage.setItem(LOCAL_ADMIN_COINS_KEY, String(currentCoins)); } catch { /* ignore */ }
  if ($('topCoinCount')) $('topCoinCount').textContent = fmtNum(currentCoins);
  return true;
}

function syncCoinDisplay(d) {
  if (walletReady) {
    currentCoins = n0(wallet?.coins);
  } else if (isLocalAdminTest()) {
    try {
      const saved = localStorage.getItem(LOCAL_ADMIN_COINS_KEY);
      if (saved === null) {
        currentCoins = 4000;
        localStorage.setItem(LOCAL_ADMIN_COINS_KEY, '4000');
      } else {
        currentCoins = Math.max(0, Number(saved) || 0);
      }
    } catch {
      currentCoins = 4000;
    }
  } else {
    // Đọc số xu từ dữ liệu Supabase nếu backend đã có trường coins/xu; nếu chưa có hiển thị 0 (không cho frontend tự cộng xu thật)
    currentCoins = n0(d?.coins ?? d?.xu ?? d?.wallet?.coins ?? 0);
  }
  if ($('topCoinCount')) $('topCoinCount').textContent = fmtNum(currentCoins);
  if ($('topupBalance')) $('topupBalance').textContent = fmtNum(currentCoins);
  // Đã dùng ưu đãi ủng hộ đầu → trang chủ hiển thị mức thường
  const firstUsed = hasUsedFirstTopup(d);
  $('hubTopupBadge').textContent = firstUsed ? '50 xu · 50k' : '50 xu · 20k';
  checkActiveInvoicePaid(d);
}

function getMegaRentalRemainingSec(d) {
  if (!d) return 0;
  const sec = Number(d.megaRental?.remainingSec ?? d.megaRentalSeconds ?? 0);
  if (sec > 0) return Math.floor(sec);
  const ms = Number(d.megaRental?.remainingMs ?? d.megaRentalRemainingMs ?? 0);
  return ms > 0 ? Math.floor(ms / 1000) : 0;
}

function fmtHoursLeft(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}g ${m}p` : `${m}p`;
}

// Hình vẽ SVG cho các món chưa có ảnh render (hộp Box & sàn trao đổi Pokémon).
const SHOP_ART_SVG = {
  box: `<svg class="shop-art-svg" viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <linearGradient id="sbTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
      <linearGradient id="sbFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#0b1538"/></linearGradient>
      <linearGradient id="sbSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172554"/><stop offset="1" stop-color="#070d24"/></linearGradient>
      <filter id="sbGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <path d="M22 52 80 28l58 24-58 24z" fill="url(#sbTop)" opacity=".95"/>
    <path d="M22 52v58l58 26V76z" fill="url(#sbFront)" stroke="#60a5fa" stroke-width="2"/>
    <path d="M138 52v58l-58 26V76z" fill="url(#sbSide)" stroke="#60a5fa" stroke-width="2"/>
    <path d="M22 52 80 28l58 24-58 24z" fill="none" stroke="#bfdbfe" stroke-width="2"/>
    <path d="M22 74 80 99l58-25" fill="none" stroke="#38bdf8" stroke-width="3" filter="url(#sbGlow)"/>
    <path d="M22 74 80 99l58-25" fill="none" stroke="#e0f2fe" stroke-width="1.4"/>
    <g transform="translate(51 99) skewY(24)"><circle r="13" fill="none" stroke="#7dd3fc" stroke-width="3"/><path d="M-13 0h26" stroke="#7dd3fc" stroke-width="3"/><circle r="4.5" fill="#0b1538" stroke="#e0f2fe" stroke-width="2.4"/></g>
    <g transform="translate(110 101) skewY(-24)"><rect x="-15" y="-15" width="30" height="30" rx="7" fill="#0ea5e9" opacity=".35" filter="url(#sbGlow)"/><path d="M0-9v18M-9 0h18" stroke="#e0f2fe" stroke-width="4.5" stroke-linecap="round"/></g>
  </svg>`,
  trade: `<svg class="shop-art-svg" viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <radialGradient id="stRed" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fca5a5"/><stop offset=".55" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>
      <radialGradient id="stBlue" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#93c5fd"/><stop offset=".55" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>
      <radialGradient id="stWhite" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#94a3b8"/></radialGradient>
      <linearGradient id="stArrow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/></linearGradient>
      <filter id="stGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
    </defs>
    <path d="M44 40A56 56 0 0 1 128 46" fill="none" stroke="#38bdf8" stroke-width="9" stroke-linecap="round" filter="url(#stGlow)" opacity=".7"/>
    <path d="M44 40A56 56 0 0 1 128 46" fill="none" stroke="url(#stArrow)" stroke-width="7" stroke-linecap="round"/>
    <path d="m120 30 14 18-22 4z" fill="#38bdf8"/>
    <path d="M116 124A56 56 0 0 1 32 118" fill="none" stroke="#38bdf8" stroke-width="9" stroke-linecap="round" filter="url(#stGlow)" opacity=".7"/>
    <path d="M116 124A56 56 0 0 1 32 118" fill="none" stroke="url(#stArrow)" stroke-width="7" stroke-linecap="round"/>
    <path d="m40 134-14-18 22-4z" fill="#2563eb"/>
    <g transform="translate(50 86)">
      <circle r="27" fill="url(#stWhite)"/><path d="M-27 0a27 27 0 0 1 54 0z" fill="url(#stRed)"/>
      <path d="M-27 0h54" stroke="#0f172a" stroke-width="4"/><circle r="27" fill="none" stroke="#0f172a" stroke-width="2.4"/>
      <circle r="8" fill="#f8fafc" stroke="#0f172a" stroke-width="3.4"/>
    </g>
    <g transform="translate(110 80)">
      <circle r="27" fill="url(#stWhite)"/><path d="M-27 0a27 27 0 0 1 54 0z" fill="url(#stBlue)"/>
      <path d="M-27 0h54" stroke="#0f172a" stroke-width="4"/><circle r="27" fill="none" stroke="#0f172a" stroke-width="2.4"/>
      <circle r="8" fill="#f8fafc" stroke="#0f172a" stroke-width="3.4"/>
    </g>
  </svg>`,
};

const SHOP_COIN_SVG = '<svg class="shop-coin" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#f59e0b" stroke="#b45309" stroke-width="1.4"/><circle cx="10" cy="10" r="5" fill="none" stroke="#fef3c7" stroke-width="1.2"/><circle cx="7.4" cy="6.8" r="1.4" fill="#fffbeb" opacity=".8"/></svg>';

function shopArtHtml(it) {
  if (it.img) return `<img class="shop-art-img" src="${esc(it.img)}" alt="" loading="lazy" decoding="async" draggable="false">`;
  return SHOP_ART_SVG[it.art] || '';
}

// Số lượng mua tối đa mỗi lần. 0 = không mua theo số lượng (sàn: chỉ vào sàn; phí tính khi đăng bán).
const SHOP_MAX_QTY = { mega_stone_3h: 1, bikip_chest: 5, expand_box: 1 };
const shopMaxQty = (it) => SHOP_MAX_QTY[it.id] ?? 99;
const shopSel = { id: null, qty: 1, msg: '', ok: false };
let shopCat = 'all';

function applyShopCat() {
  document.querySelectorAll('#shopCatTabs [data-shop-cat]').forEach((b) => {
    const on = b.dataset.shopCat === shopCat;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('#tabShop [data-shop-sec]').forEach((sec) => {
    const key = sec.dataset.shopSec;
    const empty = (key === 'balls' && !$('shopBalls')?.childElementCount)
      || (key === 'bundles' && !$('shopBundles')?.childElementCount);
    // data-shop-only: chỉ hiện khi mở đúng mục đó, không hiện ở "Tất cả".
    sec.hidden = empty || (shopCat === 'all' ? sec.hasAttribute('data-shop-only') : shopCat !== key);
  });
  refreshMarketHistory();
}

function renderShop() {
  const grid = $('shopGrid');
  if (!grid) return;
  const visibleShop = SHOP_ITEMS.filter((it) => !it.researchOnly || window.PKM_RESEARCH_ON);
  const balls = visibleShop.filter((it) => Boolean(it.ballKind));
  const bundles = visibleShop.filter((it) => !it.ballKind && shopPackQty(it) > 1);
  const singles = visibleShop.filter((it) => !it.ballKind && shopPackQty(it) <= 1);
  const ballsSec = $('shopBallsSec');
  const ballsHost = $('shopBalls');
  if (ballsSec && ballsHost) {
    ballsHost.innerHTML = balls.map((it) => {
      const pack = shopPackQty(it);
      return `
      <button type="button" class="shop-ball-card tone-${esc(it.tone || 'gold')}" data-shop-item="${esc(it.id)}" aria-haspopup="dialog">
        <span class="shop-ball-art" aria-hidden="true">
          <span class="shop-art-halo"></span>
          <span class="shop-art-ring"></span>
          ${shopArtHtml(it)}
          <span class="shop-bundle-qty tnum">×${fmtNum(pack)}</span>
        </span>
        <span class="shop-ball-body">
          <span class="shop-ball-name">${esc(it.shortName || it.name)}</span>
          <span class="shop-ball-sub">${esc(it.subHint || '')}</span>
          <span class="shop-price tnum">${SHOP_COIN_SVG}<span>${fmtNum(it.cost)} xu</span></span>
        </span>
      </button>`;
    }).join('');
    ballsSec.hidden = !balls.length;
  }
  const bundleSec = $('shopBundlesSec');
  const bundleHost = $('shopBundles');
  if (bundleSec && bundleHost) {
    bundleSec.hidden = !bundles.length;
    bundleHost.innerHTML = bundles.map((it) => `
      <button type="button" class="shop-bundle tone-${esc(it.tone || 'blue')}" data-shop-item="${esc(it.id)}" aria-haspopup="dialog">
        ${it.badge ? `<span class="shop-bundle-badge">${esc(it.badge)}</span>` : ''}
        <span class="shop-bundle-art" aria-hidden="true">
          <span class="shop-bundle-halo"></span>
          <span class="shop-bundle-ring"></span>
          <img class="shop-bundle-ghost" src="${esc(it.img)}" alt="" loading="lazy" decoding="async" draggable="false">
          <img class="shop-bundle-img" src="${esc(it.img)}" alt="" loading="lazy" decoding="async" draggable="false">
          <span class="shop-bundle-qty tnum">×${fmtNum(it.packQty)}</span>
        </span>
        <span class="shop-bundle-body">
          <span class="shop-bundle-tag">${esc(it.tag)}</span>
          <span class="shop-bundle-name">${esc(it.name)}</span>
          <span class="shop-bundle-sub">${fmtNum(Math.round(it.cost / it.packQty))}\u00a0xu/${esc(it.unitShort || 'cái')} · lợi ${fmtNum(Math.max(0, n0(it.listCost) - it.cost))}\u00a0xu</span>
          <span class="shop-bundle-price tnum">
            ${it.listCost ? `<s>${fmtNum(it.listCost)} xu</s>` : ''}
            <span class="shop-bundle-now">${SHOP_COIN_SVG}<b>${fmtNum(it.cost)} xu</b></span>
          </span>
        </span>
      </button>`).join('');
  }
  const megaRemSec = getMegaRentalRemainingSec(lastProfile);
  grid.innerHTML = singles.map((it) => {
    const isMegaLocked = it.id === 'mega_stone_3h' && megaRemSec > 0;
    return `
    <button type="button" class="shop-card tone-${esc(it.tone || 'cyan')}${it.locked ? ' is-locked' : ''}" data-shop-item="${esc(it.id)}" aria-haspopup="dialog">
      <span class="shop-tag">${esc(it.tag)}</span>
      <span class="shop-art" aria-hidden="true">
        <span class="shop-art-halo"></span>
        <span class="shop-art-ring"></span>
        ${shopArtHtml(it)}
      </span>
      <span class="shop-card-info">
        <span class="shop-name">${esc(it.name)}</span>
        <span class="shop-price tnum">${SHOP_COIN_SVG}<span>${fmtNum(it.cost)} xu</span></span>
        ${it.locked ? '<span class="shop-state is-locked">🔒 Tạm khóa</span>' : ''}
        ${!it.locked && isMegaLocked ? `<span class="shop-state">Đang thuê · ${esc(fmtHoursLeft(megaRemSec))}</span>` : ''}
        ${it.id === 'expand_box' && lastProfile ? `<span class="shop-state">${boxUnlockedNow >= BOX_COUNT ? `Đã mở đủ ${BOX_COUNT}/${BOX_COUNT} Box` : `Đang mở ${boxUnlockedNow}/${BOX_COUNT} Box`}</span>` : ''}
      </span>
    </button>`;
  }).join('');
  $('shopMarkets').innerHTML = SHOP_MARKETS.map((x) => `
    <button type="button" class="mk-door tone-${x.tone}" data-open-market="${x.type}" aria-haspopup="dialog" aria-label="Vào sàn ${x.name}">
      <span class="mk-door-art" aria-hidden="true">${shopArtHtml(x)}</span>
      <span class="mk-door-text"><b>${x.name}</b><span>Vào sàn ›</span></span>
    </button>`).join('');
  applyShopCat();
}

function openShopItem(id) {
  const it = SHOP_ITEMS.find((x) => x.id === id);
  const dlg = $('shopItemDialog');
  if (!it || !dlg) return;
  Object.assign(shopSel, { id, qty: 1, msg: '', ok: false });
  renderShopItemDialog();
  if (!dlg.open) dlg.showModal();
}

function renderShopItemDialog() {
  const host = $('shopItemDetail');
  const it = SHOP_ITEMS.find((x) => x.id === shopSel.id);
  if (!host || !it) return;
  const max = shopMaxQty(it);
  const gid = shopGrantId(it);
  const pack = shopPackQty(it);
  const megaRem = it.id === 'mega_stone_3h' ? getMegaRentalRemainingSec(lastProfile) : 0;
  const qtyHtml = max > 1 ? `
      <div class="sid-row">
        <span class="sid-label">Số lượng</span>
        <div class="sid-stepper">
          <button type="button" data-sid-step="-1" aria-label="Giảm">−</button>
          <input id="sidQty" type="number" inputmode="numeric" min="1" max="${max}" value="${shopSel.qty}" aria-label="Số lượng">
          <button type="button" data-sid-step="1" aria-label="Tăng">+</button>
        </div>
      </div>
      <div class="sid-chips">${[1, 5, 10, max].filter((n, i, a) => n <= max && a.indexOf(n) === i).map((n) => `<button type="button" class="sid-chip" data-sid-set="${n}">${n === max && n > 10 ? 'Tối đa' : `×${n}`}</button>`).join('')}</div>` : '';
  const noteHtml = max === 1
    ? (it.id === 'mega_stone_3h'
      ? `<p class="sid-note">${megaRem > 0 ? `Gói hiện tại còn ${esc(fmtHoursLeft(megaRem))} — chỉ mua được gói mới khi hết giờ.` : 'Mỗi lần mua 1 gói (3 giờ online live).'}</p>`
      : (it.id === 'expand_box'
        ? `<p class="sid-note">Mỗi lần mua mở khóa vĩnh viễn +1 Box (16 ô), tối đa ${BOX_COUNT} Box.</p>`
        : ''))
    : '';
  host.innerHTML = `
    <div class="sid tone-${esc(it.tone || 'cyan')}">
      <button type="button" class="sid-close" data-sid-close aria-label="Đóng">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <div class="sid-hero">
        <span class="shop-art sid-art" aria-hidden="true">
          <span class="shop-art-halo"></span>
          <span class="shop-art-ring"></span>
          ${shopArtHtml(it)}
          ${pack > 1 ? `<span class="shop-bundle-qty tnum">×${fmtNum(pack)}</span>` : ''}
        </span>
        <div class="sid-hero-text">
          <span class="shop-tag">${esc(it.tag)}</span>
          <h2 class="sid-name">${esc(it.name)}</h2>
          <span class="shop-price tnum">${it.listCost ? `<s class="sid-list-price">${fmtNum(it.listCost)}\u00a0xu</s>` : ''}<span class="sid-price-now">${SHOP_COIN_SVG}<span>${fmtNum(it.cost)}\u00a0xu</span></span><small>${it.isCrystal ? `/ ${fmtNum(it.crystalQty)} Tinh thể` : (it.ballKind ? (pack > 1 ? `/ gói ${pack} bóng` : '/ 1 bóng') : (pack > 1 ? '/ gói' : '/ 1 vật phẩm'))}</small>${it.badge ? `<span class="sid-off">${esc(it.badge)}</span>` : ''}</span>
          ${it.isCrystal ? `<span class="sid-owned">Kho Nghiên cứu: <b id="sidOwned" class="tnum">${fmtSamples(rsState.data?.sampleCent || 0)}</b> Tinh thể</span>` : ''}
          ${!it.isCrystal && it.ballKind && lastProfile ? `<span class="sid-owned">Trong kho bóng: <b id="sidOwned" class="tnum">${fmtNum(ballCount(it.ballKind))}</b> ${esc(it.unitLabel || '')}</span>` : ''}
          ${!it.isCrystal && !it.ballKind && walletReady ? `<span class="sid-owned">Trong túi: <b id="sidOwned" class="tnum">${fmtNum(walletItemCount(gid))}</b>${pack > 1 ? ` ${esc(it.unitLabel || '')}` : ''}</span>` : ''}
        </div>
      </div>
      <p class="sid-desc">${esc(it.desc)}</p>
      ${qtyHtml}
      ${noteHtml}
      <div class="sid-sum" id="sidSum"></div>
      <div class="sid-actions">
        <button type="button" class="sid-buy" id="sidBuy" data-sid-buy></button>
        ${it.isCrystal && window.PKM_RESEARCH_ON ? '<button type="button" class="sid-use" data-sid-go-research>Mở Nghiên cứu</button>' : ''}
        ${it.ballKind ? '<button type="button" class="sid-use" data-sid-go-bag-ball>Mở Túi đồ → Bóng</button>' : ''}
        ${walletReady && it.id === 'bikip_chest' && walletItemCount('bikip_chest') > 0 ? `<button type="button" class="sid-use" data-sid-open-chest>Mở rương (còn ${fmtNum(walletItemCount('bikip_chest'))})</button>` : ''}
      </div>
      ${it.isCrystal ? '<p class="sid-note">Cách dùng: vào Trung tâm nghiên cứu để kết tinh Đá Mega hoặc ghép Kẹo EXP.</p>' : ''}
      ${it.ballKind ? '<p class="sid-note">Cách dùng: vào Túi đồ → Bóng để chọn loại bóng ưu tiên ném khi chat "bat" trên live.</p>' : ''}
      ${!it.isCrystal && !it.ballKind && walletReady && (EXP_CANDY_IDS.includes(gid) || gid === 'nature_stone') ? '<p class="sid-note">Cách dùng: mở chi tiết 1 Pokémon (Đội hình / Box) → bấm Tăng EXP hoặc Đổi tính cách.</p>' : ''}
      <p class="msg sid-msg" id="sidMsg" role="status"></p>
    </div>`;
  updateShopItemTotals();
  if (it.isCrystal && !rsState.data && window.PKM_RESEARCH_ON) {
    void loadResearchStatus({ silent: true }).then(() => {
      if ($('shopItemDialog')?.open && shopSel.id === it.id) updateShopItemTotals();
    });
  }
}

function updateShopItemTotals() {
  const it = SHOP_ITEMS.find((x) => x.id === shopSel.id);
  if (!it) return;
  const max = shopMaxQty(it);
  shopSel.qty = max > 1 ? Math.max(1, Math.min(max, Math.floor(Number(shopSel.qty) || 1))) : 1;
  const qty = shopSel.qty;
  const pack = shopPackQty(it);
  const gid = shopGrantId(it);
  const total = it.cost * qty;
  const totalItems = qty * pack;
  const input = $('sidQty');
  if (input && Number(input.value) !== qty && document.activeElement !== input) input.value = String(qty);
  document.querySelectorAll('[data-sid-step]').forEach((b) => {
    b.disabled = Number(b.dataset.sidStep) < 0 ? qty <= 1 : qty >= max;
  });
  document.querySelectorAll('[data-sid-set]').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.sidSet) === qty));
  const megaLocked = it.id === 'mega_stone_3h' && getMegaRentalRemainingSec(lastProfile) > 0;
  const lacking = currentCoins < total;
  const sum = $('sidSum');
  if (sum) {
    sum.innerHTML = `<span>${it.isCrystal ? `Tổng cộng <span class="sid-grant">(+${fmtNum(qty * n0(it.crystalQty || 20))} Tinh thể)</span>` : (pack > 1 ? `Tổng cộng <span class="sid-grant">(+${fmtNum(totalItems)} ${esc(it.unitLabel || 'vật phẩm')})</span>` : 'Tổng cộng')}</span><b class="tnum">${SHOP_COIN_SVG}${fmtNum(total)} xu</b>
         <span class="sid-bal${lacking ? ' is-low' : ''}">Số dư ${fmtNum(currentCoins)} xu${lacking ? ` · thiếu ${fmtNum(total - currentCoins)} xu` : ''}</span>`;
  }
  if ($('sidOwned')) $('sidOwned').textContent = it.isCrystal ? fmtSamples(rsState.data?.sampleCent || 0) : fmtNum(it.ballKind ? ballCount(it.ballKind) : walletItemCount(gid));
  const buy = $('sidBuy');
  if (buy) {
    buy.disabled = Boolean(it.locked) || megaLocked || shopBuyBusy;
    buy.classList.toggle('is-topup', lacking && !megaLocked && !it.locked);
    buy.textContent = it.locked
      ? '🔒 Tạm khóa'
      : (megaLocked ? 'Đang thuê' : (lacking ? 'Ủng hộ thêm' : `Mua${pack > 1 ? (qty > 1 ? ` ×${qty} gói` : ' gói') : (qty > 1 ? ` ×${qty}` : '')} · ${fmtNum(total)} xu`));
  }
  const msg = $('sidMsg');
  if (msg) setMsg(msg, shopSel.msg, shopSel.ok);
}

let shopBuyBusy = false;

async function buyShopItemViaWallet(it, qty) {
  const say = (text, ok = false) => { shopSel.msg = text; shopSel.ok = ok; updateShopItemTotals(); };
  const total = it.cost * qty;
  const gid = shopGrantId(it);
  const pack = shopPackQty(it);
  const add = qty * pack;
  const gotText = pack > 1 ? ` (+${fmtNum(add)} ${it.unitLabel || 'vật phẩm'})` : '';
  // Mua vật phẩm thường (không phải mở rộng Box / bóng): cập nhật số dư & túi đồ ngay 0ms, gửi tuần tự lên máy chủ.
  if (it.id !== 'expand_box' && !it.ballKind && !it.isCrystal && wallet && currentCoins >= total) {
    const reqId = myId;
    wallet.coins = Math.max(0, n0(wallet.coins) - total);
    wallet.items = { ...(wallet.items || {}), [gid]: walletItemCount(gid) + add };
    applyWallet();
    const have = walletItemCount(gid);
    say(it.chestModal
      ? `Đã mua ${qty} × ${it.name}. Rương được cất trong túi (đang có ${have}) — bấm "Mở rương" để nhận mảnh.`
      : `Đã mua ${qty} × ${it.name}${gotText}. Vật phẩm đã vào túi (đang có ${have}).`, true);
    walletOptimisticPending += 1;
    walletActionQueue = walletActionQueue.then(async () => {
      if (myId !== reqId) return;
      try {
        const { data, error } = await sb.rpc('shop_buy', { p_item: it.id, p_qty: qty });
        if (error) {
          if (myId === reqId) {
            await loadWallet({ force: true });
            if ($('shopItemDialog')?.open && shopSel.id === it.id) say(errText(error));
          }
          return;
        }
        if (wallet && data && walletOptimisticPending <= 1) {
          wallet.coins = n0(data.coins);
          wallet.items = data.items || wallet.items;
          applyWallet();
        }
      } catch (err) {
        if (myId === reqId) {
          await loadWallet({ force: true });
          if ($('shopItemDialog')?.open && shopSel.id === it.id) say(errText(err));
        }
      } finally {
        walletOptimisticPending = Math.max(0, walletOptimisticPending - 1);
      }
    });
    return;
  }

  if (shopBuyBusy) return;
  shopBuyBusy = true;
  if ($('sidBuy')) $('sidBuy').disabled = true;
  say('Đang mua…', true);
  try {
    await walletActionQueue;
    const { data, error } = await sb.rpc('shop_buy', { p_item: it.id, p_qty: qty });
    if (error) {
      say(errText(error));
      return;
    }
    if (wallet && data) {
      wallet.coins = n0(data.coins);
      wallet.items = data.items || wallet.items;
    }
    shopBuyBusy = false;
    applyWallet();
    const have = walletItemCount(gid);
    if (data?.box_request) {
      if (myId) await loadProfile(myId, { force: true });
      say(`Đã mở thêm 1 Box (−${fmtNum(it.cost)} xu).`, true);
      return;
    }
    if (it.isCrystal || data?.crystal_added_cent) {
      if (data?.researchStatus) { rsState.data = data.researchStatus; rsState.loadedAt = Date.now(); }
      else if (rsState.data && Number.isFinite(Number(data?.sampleCent))) rsState.data.sampleCent = Number(data.sampleCent);
      renderResearch();
      const gained = n0(data?.crystal_added_cent) ? Math.round(n0(data.crystal_added_cent) / 100) : qty * n0(it.crystalQty || 20);
      const totalNow = fmtSamples(data?.sampleCent ?? rsState.data?.sampleCent ?? 0);
      say(`Đã mua +${fmtNum(gained)} Tinh thể (−${fmtNum(total)} xu). Kho Nghiên cứu hiện có ${totalNow} Tinh thể.`, true);
      return;
    }
    if (it.ballKind || data?.balls) {
      if (lastProfile) {
        lastProfile.balls = { ...(lastProfile.balls || {}), ...(data?.balls || { [it.ballKind]: ballCount(it.ballKind) + add }) };
        if ($('pBalls')) $('pBalls').innerHTML = buildBallsHtml(lastProfile);
      }
      refreshBag();
      say(`Đã mua +${fmtNum(add)} ${it.unitLabel} (−${fmtNum(total)} xu). Đang có ${fmtNum(ballCount(it.ballKind))} quả trong Túi đồ → Bóng.`, true);
      return;
    }
    say(it.chestModal
      ? `Đã mua ${qty} × ${it.name}. Rương được cất trong túi (đang có ${have}) — bấm "Mở rương" để nhận mảnh.`
      : `Đã mua ${qty} × ${it.name}${gotText}. Vật phẩm đã vào túi (đang có ${have}).`, true);
  } finally {
    shopBuyBusy = false;
    updateShopItemTotals();
  }
}

function buyShopItem() {
  const it = SHOP_ITEMS.find((x) => x.id === shopSel.id);
  const dlg = $('shopItemDialog');
  if (!it) return;
  const qty = shopSel.qty;
  const total = it.cost * qty;
  const say = (text, ok = false) => { shopSel.msg = text; shopSel.ok = ok; updateShopItemTotals(); };
  if (it.locked) {
    say('Vật phẩm này đang tạm khóa — sẽ mở lại trong bản cập nhật tới.');
    return;
  }
  if (it.id === 'expand_box' && lastProfile && boxUnlockedNow >= BOX_COUNT) {
    say(`Bạn đã mở đủ ${BOX_COUNT}/${BOX_COUNT} Box.`);
    return;
  }
  if (currentCoins < total) {
    dlg?.close();
    switchProfileTab('topup');
    return;
  }
  if (walletReady) {
    void buyShopItemViaWallet(it, qty);
    return;
  }
  if (it.chestModal) {
    dlg?.close();
    openChestDialog();
    playChestAnimation(qty);
    return;
  }
  if (isLocalAdminTest()) {
    spendLocalAdminCoins(total);
    const gid = shopGrantId(it);
    const add = qty * shopPackQty(it);
    if (it.ballKind && lastProfile) {
      lastProfile.balls = { ...(lastProfile.balls || {}), [it.ballKind]: ballCount(it.ballKind) + add };
      if ($('pBalls')) $('pBalls').innerHTML = buildBallsHtml(lastProfile);
      refreshBag();
      say(`[ADMIN TEST] Đã mua +${fmtNum(add)} ${it.unitLabel} (−${fmtNum(total)} xu). Đang có ${fmtNum(ballCount(it.ballKind))} quả.`, true);
      renderShop();
      return;
    }
    if (gid === 'move_relearn') {
      try { localStorage.setItem(LOCAL_ADMIN_CARDS_KEY, String(getMoveCardCount() + add)); } catch { /* ignore */ }
    }
    say(`[ADMIN TEST] Đã mua ${qty} × ${it.name} (-${fmtNum(total)} xu).${gid === 'move_relearn' ? ` Bạn có ${fmtNum(getMoveCardCount())} thẻ đổi chiêu.` : ''}`, true);
    renderShop();
    return;
  }
  say(`Đơn mua ${qty} × ${it.name} (${fmtNum(total)} xu) sẽ được xác thực qua backend khi bật Cửa hàng trực tuyến.`, true);
}

$('shopItemDialog')?.addEventListener('click', (e) => {
  const dlg = $('shopItemDialog');
  if (e.target === dlg || e.target.closest('[data-sid-close]')) {
    dlg.close();
    return;
  }
  const step = e.target.closest('[data-sid-step]');
  if (step) {
    shopSel.qty += Number(step.dataset.sidStep) || 0;
    shopSel.msg = '';
    updateShopItemTotals();
    return;
  }
  const set = e.target.closest('[data-sid-set]');
  if (set) {
    shopSel.qty = Number(set.dataset.sidSet) || 1;
    shopSel.msg = '';
    updateShopItemTotals();
    return;
  }
  if (e.target.closest('[data-sid-buy]')) buyShopItem();
  if (e.target.closest('[data-sid-go-research]')) {
    $('shopItemDialog')?.close();
    switchProfileTab('research');
    return;
  }
  if (e.target.closest('[data-sid-go-bag-ball]')) {
    $('shopItemDialog')?.close();
    bagView = 'ball';
    refreshBag();
    switchProfileTab('bag');
    return;
  }
  if (e.target.closest('[data-sid-open-chest]')) {
    $('shopItemDialog')?.close();
    openChestDialog();
    void openRealChest();
  }
});
$('shopCatTabs')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-shop-cat]');
  if (!b) return;
  shopCat = b.dataset.shopCat || 'all';
  applyShopCat();
});
$('shopItemDialog')?.addEventListener('input', (e) => {
  if (e.target?.id !== 'sidQty') return;
  const v = Math.floor(Number(e.target.value));
  if (Number.isFinite(v) && v >= 1) {
    shopSel.qty = v;
    shopSel.msg = '';
    updateShopItemTotals();
  }
});
$('shopItemDialog')?.addEventListener('change', (e) => {
  if (e.target?.id === 'sidQty') e.target.value = String(shopSel.qty);
});

function buildVietQrUrl(amountVnd, content) {
  return `https://img.vietqr.io/image/${TOPUP_BANK.bankId}-${TOPUP_BANK.accountNo}-compact2.png?amount=${encodeURIComponent(amountVnd)}&addInfo=${encodeURIComponent(content)}&accountName=${encodeURIComponent(TOPUP_BANK.accountName)}`;
}

// Nội dung chuyển khoản = tiền tố ngẫu nhiên + mã số 6 chữ số. Máy chủ (webhook) đối soát theo MÃ SỐ
// (orderNumber), không theo tiền tố — ngân hàng có thể đổi hoa/thường hoặc cắt bớt chữ trong nội dung.
const TOPUP_CODE_PREFIXES = ['Chuyentien', 'Quetma'];

function makeOrderCode() {
  const used = new Set(loadTopupOrders().map((o) => String(o.orderNumber || String(o.orderCode || '').replace(/\D/g, ''))));
  let num = '';
  for (let i = 0; i < 20 && (!num || used.has(num)); i++) num = String(Math.floor(100000 + Math.random() * 900000));
  const prefix = TOPUP_CODE_PREFIXES[Math.floor(Math.random() * TOPUP_CODE_PREFIXES.length)];
  return { orderCode: `${prefix}${num}`, orderNumber: num };
}

function updateInvoiceTimer() {
  const el = $('invTimer');
  if (!el || !activeInvoice) return;
  const left = activeInvoice.expiresAt - Date.now();
  if (left <= 0) {
    el.textContent = 'Đã hết hạn';
    clearInterval(invTimerHandle);
    invTimerHandle = null;
    renderInvoiceStatus();
    return;
  }
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ---- Trạng thái ủng hộ: "Tôi đã chuyển khoản" → chờ xác nhận → "Ủng hộ thành công" khi hồ sơ báo đã ghi nhận.
// Máy chủ (webhook SePay/payOS) ghi vào hồ sơ: coins mới + topupHistory [{ orderNumber, orderCode, coins, amount, status: 'PAID', paidAt }].
function updateLocalOrder(orderCode, patch) {
  const list = loadTopupOrders();
  const idx = list.findIndex((o) => o.orderCode === orderCode);
  if (idx < 0) return;
  list[idx] = { ...list[idx], ...patch };
  saveTopupOrders(list);
}

function findPaidTopupRecord(order, d = lastProfile) {
  const num = String(order?.orderNumber || String(order?.orderCode || '').replace(/\D/g, ''));
  if (!num) return null;
  if (walletReady) {
    const r = topupLedger.find((x) => String(x.order_number || '') === num);
    return r ? { coins: n0(r.delta_coins), amount: n0(r.amount_vnd), paidAt: Date.parse(r.created_at) || Date.now() } : null;
  }
  const list = Array.isArray(d?.topupHistory) ? d.topupHistory : [];
  return list.find((r) => r
    && String(r.status || 'PAID').toUpperCase() === 'PAID'
    && (String(r.orderNumber || '') === num || String(r.orderCode || '').replace(/\D/g, '') === num)) || null;
}

function renderInvoiceStatus() {
  const host = $('invStatus');
  const o = activeInvoice;
  if (!host || !o || o.status === 'PAID') return;
  const expired = Date.now() >= o.expiresAt;
  let html;
  if (o.claimedAt) {
    html = `<div class="inv-wait">
      <span class="inv-spin" aria-hidden="true"></span>
      <div>
        <b>Đang chờ ngân hàng xác nhận…</b>
        <small>${expired
          ? 'Mã ủng hộ đã hết hạn — nếu bạn đã chuyển đúng số tiền và nội dung, xu vẫn được cộng khi tiền về.'
          : 'Thường mất 10–60 giây. Cứ để nguyên trang này, xu sẽ tự cộng và báo thành công.'}</small>
      </div>
    </div>`;
  } else {
    html = `<button type="button" class="primary btn-block inv-claim" data-inv-claim>Tôi đã chuyển khoản</button>
      <p class="inv-claim-note">Bấm sau khi chuyển khoản xong trong app ngân hàng.</p>`;
  }
  if (isLocalAdminTest() && !walletReady) html += '<button type="button" class="ghost btn-sm inv-admin-sim" data-inv-sim-paid>[ADMIN TEST] Giả lập tiền về</button>';
  host.innerHTML = html;
}

function showInvoiceSuccess(order, rec = null) {
  clearInterval(invTimerHandle);
  invTimerHandle = null;
  const coins = n0(rec?.coins ?? rec?.totalCoins ?? order.totalCoins);
  const amount = n0(rec?.amount ?? rec?.priceVnd ?? order.priceVnd);
  if ($('topupInvoiceWrap')) $('topupInvoiceWrap').hidden = true;
  if ($('invSuccess')) $('invSuccess').hidden = false;
  if ($('invOkCoins')) $('invOkCoins').textContent = fmtNum(coins);
  if ($('invOkCode')) $('invOkCode').textContent = order.orderCode;
  if ($('invOkAmount')) $('invOkAmount').textContent = fmtVnd(amount);
  if ($('invOkBalance')) $('invOkBalance').textContent = fmtNum(currentCoins);
}

function markInvoicePaid(order, rec = null) {
  if (!order || order.status === 'PAID') return;
  order.status = 'PAID';
  order.paidAt = n0(rec?.paidAt) || Date.now();
  updateLocalOrder(order.orderCode, { status: 'PAID', paidAt: order.paidAt });
  showInvoiceSuccess(order, rec);
}

// Gọi mỗi khi hồ sơ cập nhật (realtime): đơn đang mở đã được máy chủ ghi nhận → báo thành công.
function checkActiveInvoicePaid(d = lastProfile) {
  if (!walletReady && !Array.isArray(d?.topupHistory)) return;
  if (!activeInvoice || activeInvoice.status === 'PAID') return;
  const rec = findPaidTopupRecord(activeInvoice, d);
  if (rec) markInvoicePaid(activeInvoice, rec);
}

function showInvoice(order) {
  activeInvoice = order;
  if (!$('topupInvoiceWrap')) return;
  switchProfileTab('invoice');
  $('topupInvoiceWrap').hidden = false;
  if ($('invSuccess')) $('invSuccess').hidden = true;
  $('invCodeTitle').textContent = `#${order.orderCode}`;
  $('invQrImg').src = buildVietQrUrl(order.priceVnd, order.orderCode);
  $('invPkgName').textContent = `${order.packageName} (${order.totalCoins} xu)`;
  $('invAmount').textContent = fmtVnd(order.priceVnd);
  $('invContent').textContent = order.orderCode;
  if ($('invCopyMsg')) $('invCopyMsg').textContent = '';
  clearInterval(invTimerHandle);
  updateInvoiceTimer();
  invTimerHandle = setInterval(updateInvoiceTimer, 1000);
  renderInvoiceStatus();
  if (order.status === 'PAID') showInvoiceSuccess(order);
  else checkActiveInvoicePaid();
}

let topupBusy = false;

async function createTopupInvoice(packageId) {
  let pkg = TOPUP_PACKAGES.find((p) => p.id === packageId);
  if (pkg?.id === 'pack_first') return;
  if (!pkg) return;
  if (walletReady) {
    // Máy chủ cấp mã số đơn (gắn tài khoản + số tiền) → webhook / chủ game cộng xu đúng người, đúng giá.
    if (topupBusy) return;
    topupBusy = true;
    try {
      const { data, error } = await sb.rpc('create_topup_order', { p_package: pkg.id });
      if (error) {
        switchProfileTab('topup');
        if (String(error.message || '').includes('first_topup_used') && wallet) {
          wallet.first_topup_done = true;
          renderTopup();
        }
        const host = $('topupMsg');
        if (host) setMsg(host, errText(error));
        return;
      }
      const num = String(data.order_number);
      const order = {
        orderCode: `${TOPUP_CODE_PREFIXES[Math.floor(Math.random() * TOPUP_CODE_PREFIXES.length)]}${num}`,
        orderNumber: num,
        packageId: pkg.id,
        packageName: pkg.name,
        totalCoins: n0(data.coins),
        priceVnd: n0(data.amount_vnd),
        createdAt: Date.now(),
        expiresAt: Date.parse(data.expires_at) || (Date.now() + 15 * 60 * 1000),
        status: 'PENDING',
        server: true,
      };
      saveTopupOrders([order, ...loadTopupOrders()]);
      showInvoice(order);
    } finally {
      topupBusy = false;
    }
    return;
  }
  const order = {
    ...makeOrderCode(),
    packageId: pkg.id,
    packageName: pkg.name,
    totalCoins: pkg.coins + pkg.bonus,
    priceVnd: pkg.priceVnd,
    createdAt: Date.now(),
    expiresAt: Date.now() + 15 * 60 * 1000,
    status: 'PENDING',
  };
  const history = [order, ...loadTopupOrders()];
  saveTopupOrders(history);
  showInvoice(order);
}

// Tranh đống xu vẽ bằng SVG: gói càng lớn đống xu càng cao (tier 1 → 3), "hero" = đống to nhất có vương miện.
let tpSvgSeq = 0;
function coinPileSvg(tier) {
  const id = `tpc${++tpSvgSeq}`;
  const piles = {
    1: [[46, 80, 3, 17], [74, 82, 2, 15]],
    2: [[30, 82, 3, 15], [58, 80, 5, 18], [88, 83, 3, 15]],
    3: [[22, 84, 3, 14], [46, 82, 6, 17], [74, 80, 8, 19], [99, 84, 4, 14]],
    hero: [[18, 86, 4, 14], [42, 84, 7, 17], [70, 82, 10, 20], [98, 86, 5, 15]],
  }[tier] || [];
  const coin = (x, y, r, top) => {
    const ry = r * 0.36; const th = r * 0.3;
    return `<g><path d="M${x - r} ${y}v${th}a${r} ${ry} 0 0 0 ${2 * r} 0v-${th}" fill="url(#${id}e)"/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id}f)" stroke="#b45309" stroke-width="0.8"/>`
      + (top ? `<ellipse cx="${x}" cy="${y}" rx="${r * 0.62}" ry="${ry * 0.62}" fill="none" stroke="#fff7cc" stroke-width="1" opacity=".85"/>`
        + `<path d="M${x} ${y - ry * 0.42}l${r * 0.12} ${ry * 0.3}h${r * 0.3}l-${r * 0.24} ${ry * 0.2}l${r * 0.09} ${ry * 0.32}l-${r * 0.27} -${ry * 0.2}l-${r * 0.27} ${ry * 0.2}l${r * 0.09} -${ry * 0.32}l-${r * 0.24} -${ry * 0.2}h${r * 0.3}z" fill="#fff3b0" opacity=".9"/>` : '')
      + '</g>';
  };
  const stacks = piles.map(([x, base, n, r]) => {
    let g = '';
    for (let i = 0; i < n; i++) g += coin(x, base - i * r * 0.3, r, i === n - 1);
    return g;
  }).join('');
  const sparks = tier === 1 ? [[92, 30, 5]] : (tier === 2 ? [[16, 40, 5], [104, 28, 6]] : [[12, 34, 6], [108, 22, 7], [60, 12, 5]]);
  const sparkSvg = sparks.map(([x, y, r], i) => `<path class="tp-spark" style="animation-delay:${i * 0.6}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="#fffbe6"/>`).join('');
  const crown = tier === 'hero' || tier === 3
    ? `<g transform="translate(${tier === 'hero' ? 56 : 60} ${tier === 'hero' ? 6 : 14})"><path d="M0 20 3 6l7 7 6-11 6 11 7-7 3 14z" fill="url(#${id}f)" stroke="#92400e" stroke-width="1"/><circle cx="16" cy="13" r="2.2" fill="#ef4444"/><circle cx="7" cy="16" r="1.5" fill="#38bdf8"/><circle cx="25" cy="16" r="1.5" fill="#38bdf8"/></g>`
    : '';
  return `<svg viewBox="0 0 120 92" class="tp-coins" aria-hidden="true"><defs>`
    + `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>`
    + `<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b45309"/><stop offset=".5" stop-color="#f59e0b"/><stop offset="1" stop-color="#92400e"/></linearGradient>`
    + `<radialGradient id="${id}g"><stop offset="0" stop-color="#fbbf24" stop-opacity=".55"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>`
    + `</defs><ellipse cx="60" cy="74" rx="56" ry="22" fill="url(#${id}g)"/>${stacks}${crown}${sparkSvg}</svg>`;
}

function renderTopup() {
  if ($('topupBalance')) $('topupBalance').textContent = fmtNum(currentCoins);
  const heroArt = $('topupHeroArt');
  if (heroArt && !heroArt.firstChild) heroArt.innerHTML = coinPileSvg('hero');
  const pkgHost = $('topupPackages');
  if (pkgHost) {
    const pkgs = visibleTopupPackages();
    const promo = null;
    const tiers = pkgs;
    const promoHtml = promo ? `
      <div class="tp-promo">
        <span class="tp-promo-shine" aria-hidden="true"></span>
        <div class="tp-promo-art">${coinPileSvg(2)}</div>
        <div class="tp-promo-body">
          <span class="tp-promo-tag">Ưu đãi ủng hộ đầu · chỉ 1 lần</span>
          <div class="tp-promo-coins tnum">${fmtNum(promo.coins + promo.bonus)}<small> xu</small></div>
          <div class="tp-promo-price tnum">${promo.listPriceVnd ? `<s>${fmtVnd(promo.listPriceVnd)}</s>` : ''}<b>${fmtVnd(promo.priceVnd)}</b>${promo.badge ? `<span class="tp-off">${esc(promo.badge)}</span>` : ''}</div>
        </div>
        <button type="button" class="tp-btn is-gold" data-topup-pkg="${esc(promo.id)}">Ủng hộ ngay</button>
      </div>` : '';
    const tierHtml = tiers.map((p, i) => {
      const lvl = Math.min(3, i + 1);
      return `
        <div class="tp-tier tier-${lvl}">
          ${p.badge ? `<span class="tp-ribbon">${esc(p.badge)}</span>` : ''}
          <div class="tp-tier-name">${esc(p.name)}</div>
          <div class="tp-tier-art">${coinPileSvg(lvl)}</div>
          <div class="tp-tier-coins tnum">${fmtNum(p.coins + p.bonus)}<small> xu</small></div>
          <div class="tp-tier-price tnum">${fmtVnd(p.priceVnd)}</div>
          <button type="button" class="tp-btn${lvl === 3 ? ' is-gold' : ''}" data-topup-pkg="${esc(p.id)}">Ủng hộ</button>
        </div>`;
    }).join('');
    pkgHost.innerHTML = `${promoHtml}<div class="tp-tiers">${tierHtml}</div>`;
  }
  // Chỉ hiện lượt đã ủng hộ thành công (máy chủ xác nhận), không hiện mã mới tạo / chưa chuyển.
  const histHost = $('topupHistory');
  if (histHost) {
    const fromProfile = walletReady
      ? topupLedger.map((r) => ({
        orderCode: (loadTopupOrders().find((o) => String(o.orderNumber || '') === String(r.order_number || ''))?.orderCode) || String(r.order_number || ''),
        coins: n0(r.delta_coins),
        amount: n0(r.amount_vnd),
        status: 'PAID',
        paidAt: Date.parse(r.created_at) || 0,
      }))
      : (Array.isArray(lastProfile?.topupHistory) ? lastProfile.topupHistory : []);
    const seen = new Set();
    const paid = [...fromProfile, ...(walletReady ? [] : loadTopupOrders())]
      .filter((o) => o && String(o.status || 'PAID').toUpperCase() === 'PAID')
      .filter((o) => {
        const k = String(o.orderCode || '');
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((x, y) => n0(y.paidAt || y.createdAt) - n0(x.paidAt || x.createdAt))
      .slice(0, 12);
    histHost.innerHTML = paid.length
      ? paid.map((o) => {
        const at = n0(o.paidAt || o.createdAt);
        const when = at ? new Date(at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        return `
          <div class="topup-hist-row">
            <div>
              <code>${esc(o.orderCode)}</code>
              <span class="muted"> · +${fmtNum(n0(o.totalCoins ?? o.coins))} xu · ${fmtVnd(n0(o.priceVnd ?? o.amount))}${when ? ` · ${esc(when)}` : ''}</span>
            </div>
            <span class="topup-paid">Đã cộng xu</span>
          </div>`;
      }).join('')
      : '<p class="muted" style="margin:0;">Chưa có lượt ủng hộ thành công nào.</p>';
  }
}

document.addEventListener('click', (e) => {
  const quick = e.target.closest('[data-quick-topup]');
  if (quick) {
    createTopupInvoice(quick.dataset.quickTopup);
    return;
  }
  if (e.target.closest('[data-inv-claim]') && activeInvoice) {
    activeInvoice.claimedAt = Date.now();
    updateLocalOrder(activeInvoice.orderCode, { claimedAt: activeInvoice.claimedAt });
    renderInvoiceStatus();
    if (myId) void checkProfileUpdate(myId);
    void loadWallet();
    return;
  }
  if (e.target.closest('[data-inv-sim-paid]') && activeInvoice && isLocalAdminTest() && !walletReady) {
    currentCoins += n0(activeInvoice.totalCoins);
    try { localStorage.setItem(LOCAL_ADMIN_COINS_KEY, String(currentCoins)); } catch { /* ignore */ }
    if ($('topCoinCount')) $('topCoinCount').textContent = fmtNum(currentCoins);
    markInvoicePaid(activeInvoice, { coins: activeInvoice.totalCoins, amount: activeInvoice.priceVnd, paidAt: Date.now() });
    return;
  }
  const pkgBtn = e.target.closest('[data-topup-pkg]');
  if (pkgBtn) {
    createTopupInvoice(pkgBtn.dataset.topupPkg);
    return;
  }
  const invBtn = e.target.closest('[data-open-inv]');
  if (invBtn) {
    const found = loadTopupOrders().find((o) => o.orderCode === invBtn.dataset.openInv);
    if (found) showInvoice(found);
    return;
  }
  const copyBtn = e.target.closest('[data-copy-text], [data-copy-target]');
  if (copyBtn && activeInvoice) {
    const val = copyBtn.dataset.copyText
      || (copyBtn.dataset.copyTarget === 'amount' ? String(activeInvoice.priceVnd) : activeInvoice.orderCode);
    navigator.clipboard?.writeText(val).then(() => {
      if ($('invCopyMsg')) $('invCopyMsg').textContent = `Đã sao chép: ${val}`;
    }).catch(() => {});
    return;
  }
  const shopCard = e.target.closest('[data-shop-item]');
  if (shopCard) { openShopItem(shopCard.dataset.shopItem); return; }
  const marketDoor = e.target.closest('[data-open-market]');
  if (marketDoor) openMarketDialog(marketDoor.dataset.openMarket);
});

// ---- Sàn trao đổi Pokémon & Sàn trao đổi Mảnh Bí Kíp (Chợ dạng lưới gian hàng · đăng miễn phí, bán được trừ 5 xu, giá ≥ 10 xu)
const MARKET_LISTING_DAYS = 7;
const MARKET_LISTING_TTL_MS = MARKET_LISTING_DAYS * 24 * 3600 * 1000;
const marketExpiresAt = (l) => n0(l?.expiresAt) || (n0(l?.createdAt) + MARKET_LISTING_TTL_MS);
function marketTimeLeft(l) {
  const ms = marketExpiresAt(l) - Date.now();
  if (ms <= 0) return 'Đã hết hạn';
  const h = Math.floor(ms / 3600e3);
  if (h >= 24) return `Còn ${Math.floor(h / 24)} ngày ${h % 24} giờ`;
  if (h >= 1) return `Còn ${h} giờ`;
  return `Còn ${Math.max(1, Math.floor(ms / 60e3))} phút`;
}
const MARKET_PRICE_START = '50'; // giá điền sẵn khi mở ô đăng bán
let marketState = { type: 'pokemon', tab: 'board', query: '', sort: 'newest', filter: 'all', selectedKey: '', price: MARKET_PRICE_START, pickId: '', error: '', okMsg: '' };

// Chợ thật trên máy chủ (bảng market_listings): đăng bán miễn phí, mua trừ xu người mua & cộng ngay cho người bán (trừ phí).
// Đồ chuyển kho ngay trên máy chủ web, không cần bật live; live chỉ làm theo.
const marketRemote = { active: [], mine: [], loaded: false, loading: false, error: '' };
let marketBusy = false;
let marketTickAt = 0;
let marketPollTimer = 0;

const MARKET_STATUS_VI = {
  pending: 'Chờ máy live nhận',
  active: 'Đang bán',
  sold: 'Đã bán',
  cancelled: 'Đã thu hồi',
  expired: 'Hết hạn',
  rejected: 'Bị từ chối',
};

function marketRowView(r) {
  const s = r?.snapshot && typeof r.snapshot === 'object' ? r.snapshot : {};
  const isPkm = r.kind === 'pokemon';
  const isSerum = r.kind === 'rocket_serum';
  const rx = isSerum ? (ROCKET_SHADOW?.getByRef?.(r.ref) || null) : null;
  const cat = (!isPkm && !isSerum) ? BIKIP[r.ref] : null;
  const nat = isPkm ? resolvePortalNature(s) : null;
  return {
    id: r.id,
    type: isPkm ? 'pokemon' : (isSerum ? 'rocket_serum' : 'bikip'),
    ref: String(r.ref || ''),
    status: r.status,
    delivery: r.delivery || null,
    sellerPaid: r.seller_paid !== false,
    message: r.message || '',
    mon: isPkm && s.stats ? s : null, // cả con Pokémon lúc đăng → bảng chỉ số trong thẻ chi tiết
    dexId: n0(s.dexId || rx?.dexId) || null,
    formKey: s.formKey || null,
    isShiny: Boolean(s.isShiny),
    move: (!isPkm && !isSerum) ? r.ref : null,
    serumId: isSerum ? (rx?.serumId || String(r.ref || '')) : null,
    legendary: (!isPkm && !isSerum) ? Boolean(cat?.l ?? s.legendary) : false,
    name: isPkm
      ? (s.name || 'Pokémon')
      : (isSerum ? (rx?.serumName || s.name || `Huyết thanh #${r.ref}`) : `Mảnh ${cat?.n || s.name || r.ref}`),
    sub: isPkm
      ? `Lv.${n0(s.level) || 1}${nat ? ` · ${nat.nameVi}` : ''}${s.stats ? ` · Tổng ${statTotal(s)}` : ''}`
      : (isSerum ? `${rx?.code || s.code || 'RX'} · ${rx?.baseName || s.baseName || ''} · 10 ống = 1 cỗ máy` : ''),
    qty: 1,
    price: n0(r.price),
    fee: n0(r.fee) || MARKET_FEE_COINS,
    feeOnSale: r.fee_on_sale === true, // false = gian hàng cũ, đã trả phí lúc đăng
    seller: r.seller_tid,
    sellerName: r.seller_name || r.seller_tid,
    buyer: r.buyer_tid || '',
    buyerName: r.buyer_name || r.buyer_tid || '',
    soldAt: Date.parse(r.sold_at || r.closed_at || '') || 0,
    soldCursor: r.sold_at || '', // chuỗi giờ gốc của máy chủ (đủ micro giây) để xin trang cũ hơn
    expiresAt: Date.parse(r.expires_at || '') || 0,
    createdAt: Date.parse(r.created_at || '') || 0,
    // Tính theo tài khoản đang đăng nhập ngay lúc vẽ, không chốt lúc tải (đổi tài khoản vẫn đúng).
    get isMine() { return Boolean(myId) && r.seller_tid === myId; },
    get isBought() { return Boolean(myId) && r.buyer_tid === myId; },
  };
}

// Đổi tài khoản → bỏ hết dữ liệu chợ của tài khoản trước (kể cả lượt tải đang dở).
let marketLoadSeq = 0;
function resetMarket() {
  marketLoadSeq += 1;
  Object.assign(marketRemote, { active: [], mine: [], loaded: false, loading: false, error: '' });
  if ($('marketDialog')?.open) $('marketDialog').close();
  resetMarketHistory({ kind: '', query: '', tid: '' });
}

// Tải chợ kiểu nhẹ (2026-12-31): món đang bán không đổi nội dung cho tới khi bán / thu hồi / hết hạn, nên sau lần tải đầu
// chỉ hỏi "có gì mới không" (~1 KB thay vì ~77 KB) rồi lấy đúng món mới hoặc vừa đổi trạng thái.
const MARKET_ACTIVE_MAX = 400;
const MARKET_MINE_MAX = 80;
const MARKET_PATCH_MAX = 60;       // thiếu nhiều món hơn mức này → tải lại cả danh sách
const MARKET_RECHECK_MS = 120000;  // lâu nhất ngần này phải đối chiếu đủ danh sách mã món một lần
let marketCheckedAt = 0;

async function marketRows(query) {
  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: data || [], count };
}
const marketActiveQuery = (cols, opts) => sb.from('market_listings').select(cols, opts).eq('status', 'active')
  .gt('expires_at', new Date().toISOString()).order('listed_at', { ascending: false }).order('id', { ascending: false });
const marketMineQuery = (cols) => sb.from('market_listings').select(cols).or(`seller_tid.eq."${myId}",buyer_tid.eq."${myId}"`)
  .order('created_at', { ascending: false }).limit(MARKET_MINE_MAX);
const marketMineSig = (status, delivery, paid, message) => [status, delivery || '', paid !== false, message || ''].join('|');

// heads = danh sách mã món đúng thứ tự trên máy chủ. Giữ món đã có, chỉ tải món thiếu hoặc đã đổi.
async function patchMarketRows(old, heads, changed, loadAll) {
  const have = new Map(old.map((x) => [x.id, x]));
  const need = heads.filter((h) => !have.has(h.id) || changed(have.get(h.id), h)).map((h) => h.id);
  if (need.length > MARKET_PATCH_MAX) return loadAll();
  if (need.length) {
    const { rows } = await marketRows(sb.from('market_listings').select('*').in('id', need));
    for (const id of need) have.delete(id);
    for (const r of rows) have.set(r.id, marketRowView(r));
  }
  return heads.map((h) => have.get(h.id)).filter(Boolean);
}

async function loadMarketActive() {
  const loadAll = async () => {
    const { rows } = await marketRows(marketActiveQuery('*').limit(MARKET_ACTIVE_MAX));
    marketCheckedAt = Date.now();
    return rows.map(marketRowView);
  };
  if (!marketRemote.loaded) return loadAll();
  if (Date.now() - marketCheckedAt < MARKET_RECHECK_MS) {
    const { rows, count } = await marketRows(marketActiveQuery('id', { count: 'exact' }).limit(1));
    const live = marketRemote.active.filter((l) => l.expiresAt > Date.now());
    // Cùng số món và cùng món mới nhất → không có gì thay đổi.
    if (count === live.length && rows[0]?.id === live[0]?.id) return live;
  }
  const { rows: heads } = await marketRows(marketActiveQuery('id').limit(MARKET_ACTIVE_MAX));
  const list = await patchMarketRows(marketRemote.active, heads, () => false, loadAll);
  marketCheckedAt = Date.now();
  return list.filter((l) => l.status === 'active');
}

async function loadMarketMine() {
  const loadAll = async () => (await marketRows(marketMineQuery('*'))).rows.map(marketRowView);
  if (!marketRemote.loaded) return loadAll();
  const { rows: heads } = await marketRows(marketMineQuery('id,status,delivery,seller_paid,message'));
  return patchMarketRows(marketRemote.mine, heads, (l, h) => marketMineSig(l.status, l.delivery, l.sellerPaid, l.message)
    !== marketMineSig(h.status, h.delivery, h.seller_paid, h.message), loadAll);
}

async function loadMarketRemote() {
  if (!sb || !walletReady || !myId || marketRemote.loading) return;
  const seq = marketLoadSeq;
  marketRemote.loading = true;
  try {
    // Việc định kỳ của chợ (trả hàng quá hạn...) — chạy nền song song, không chặn tải danh sách.
    if (Date.now() - marketTickAt > 60000) {
      marketTickAt = Date.now();
      void sb.rpc('market_tick').then(() => {}, () => {});
    }
    const [active, mine] = await Promise.all([loadMarketActive(), loadMarketMine()]);
    if (seq !== marketLoadSeq) return;
    marketRemote.active = active;
    marketRemote.mine = mine;
    marketRemote.loaded = true;
    marketRemote.error = '';
    const stalls = new Map([...active, ...mine].filter((l) => l.isMine && l.type === 'pokemon' && l.status === 'active').map((l) => [l.id, l]));
    setMyStalls([...stalls.values()]);
  } catch (err) {
    if (seq !== marketLoadSeq) return;
    marketRemote.error = /market_listings|PGRST205|42P01/.test(`${err?.message || ''} ${err?.code || ''}`)
      ? 'Chợ chưa bật trên máy chủ (cần chạy supabase/portal-market.sql).'
      : errText(err);
  } finally {
    if (seq === marketLoadSeq) marketRemote.loading = false;
  }
  refreshMarketDialog();
}

function stallImgAttr(item) {
  if (item.type === 'rocket_serum') return 'src="assets/rocket-shadow/serum-vial.png"';
  if (item.type === 'bikip' && item.move) return `src="${bikipIcon(item.move)}"`;
  if (item.dexId) return monArt({ dexId: item.dexId, formKey: item.formKey || null, isShiny: Boolean(item.isShiny) });
  return `src="assets/mega-thumbs/026-raichu-mega_x.png"`;
}

function getAllMarketListings(type) {
  return marketRemote.active.filter((l) => l.type === type && l.expiresAt > Date.now());
}

// Gian hàng của tôi (mọi trạng thái) + món tôi đã mua — cho bộ lọc "Của tôi".
function getMyMarketListings(type) {
  return marketRemote.mine.filter((l) => l.type === type);
}

function marketStatusLine(l) {
  if (l.status === 'active' && l.isMine && l.expiresAt <= Date.now()) {
    return `Đã hết hạn · ${l.type === 'pokemon' && lastProfile && !storageOf(lastProfile).room ? 'Kho đầy, dọn 1 ô để nhận lại' : 'đang trả về kho'}`;
  }
  if (l.status === 'active') return `⏳ ${marketTimeLeft(l)}`;
  if (l.status === 'sold' && l.isBought) {
    return `Bạn đã mua · ${l.message || 'đã vào kho'}`;
  }
  if (l.status === 'sold') {
    const got = `+${fmtNum(l.price - (l.feeOnSale ? l.fee : 0))} xu`;
    const cut = l.feeOnSale ? ` (đã trừ ${l.fee} xu phí)` : '';
    return l.sellerPaid ? `Đã bán cho @${l.buyer} · ${got} đã vào ví${cut}`
      : `Đã bán cho @${l.buyer} · ${got} vào ví trong vài giây${cut}`;
  }
  if (l.status === 'cancelled' || l.status === 'expired') {
    return `${MARKET_STATUS_VI[l.status]} · ${l.message || 'đã trả về kho'}`;
  }
  if (l.status === 'rejected' && l.isBought) return `Người bán không còn món này — đã hoàn bạn ${fmtNum(l.price)} xu.`;
  if (l.status === 'rejected') return `Bị từ chối: ${l.message || 'máy live không nhận'} — ${l.feeOnSale ? 'bạn không mất phí' : `đã hoàn ${l.fee} xu phí`}.`;
  return MARKET_STATUS_VI[l.status] || l.status;
}

function getMarketInventory(type) {
  const d = lastProfile || null;
  if (!d) return [];
  if (type === 'pokemon') {
    return (d.box || []).filter(Boolean).map((m) => {
      const nat = resolvePortalNature(m);
      return {
        key: String(m.uid),
        mon: m,
        dexId: m.dexId,
        formKey: m.formKey || null,
        isShiny: Boolean(m.isShiny),
        name: m.name || `#${m.dexId}`,
        sub: `Lv.${n0(m.level)} · ${nat.nameVi} · Tổng ${statTotal(m)}`,
        short: `Lv.${n0(m.level)}`,
        imgAttr: monArt(m),
      };
    });
  }
  if (type === 'rocket_serum') {
    const serums = d.rocketSerums && typeof d.rocketSerums === 'object' ? d.rocketSerums : {};
    return (ROCKET_SHADOW?.ITEMS || [])
      .map((rx) => ({ rx, avail: Math.max(0, n0(serums[rx.serumId])) }))
      .filter((x) => x.avail > 0)
      .map(({ rx, avail }) => ({
        key: rx.serumId,
        serumId: rx.serumId,
        dexId: rx.dexId,
        name: rx.serumName,
        sub: `${rx.code} · ${rx.baseName} · Đang có ${avail} ống`,
        short: `Có ${avail} ống`,
        imgAttr: `src="${esc(rx.serumIcon)}"`,
      }));
  }
  // Đồ đã đăng bán đã rời hồ sơ. Bí kíp đã mở khóa chỉ bán được mảnh thừa (nhận thêm sau khi đủ bộ).
  return bikipItems(d.bikip)
    .map((b) => ({ ...b, avail: n0(b.unlocked ? b.spare : b.shards) }))
    .filter((b) => b.avail > 0)
    .map((b) => {
      const cat = BIKIP[b.move];
      return {
        key: String(b.move),
        move: b.move,
        legendary: Boolean(cat?.l),
        name: `Mảnh ${cat?.n || b.name}`,
        sub: `${cat?.l ? 'Huyền thoại · ' : ''}${b.unlocked ? `Đã mở khóa · Dư ${b.avail} mảnh` : `Đang có ${b.shards}/${b.required} mảnh`}`,
        short: b.unlocked ? `Dư ${b.avail} mảnh` : `Có ${b.avail} mảnh`,
        imgAttr: `src="${bikipIcon(b.move)}"`,
      };
    });
}

const bikipAlreadyUnlocked = (move) => bikipItems(lastProfile?.bikip).some((b) => b.move === move && b.unlocked);

// Thẻ chi tiết đã ghi đủ giá / người bán / phí → bấm Mua hoặc Thu hồi là làm luôn, không hỏi lại.
// Bỏ qua cú chạm đúp lúc thẻ vừa mở (ngón tay còn trên ô hàng, dễ trúng nút Mua).
let marketPickAt = 0;
const marketTapTooFast = () => Date.now() - marketPickAt < 400;

async function marketBuy(listing) {
  if (marketBusy || listing.isMine) return;
  marketBusy = true;
  Object.assign(marketState, { error: '', okMsg: 'Đang mua…' });
  renderMarketDialog();
  let ok = false;
  try {
    await walletActionQueue;
    const { data, error } = await sb.rpc('market_buy', { p_id: listing.id });
    if (error) throw error;
    ok = true;
    const slot = n0(data?.slot);
    marketRemote.active = marketRemote.active.filter((x) => x.id !== listing.id);
    if (wallet) {
      wallet.coins = Math.max(0, n0(wallet.coins) - n0(listing.price));
      applyWallet();
    }
    marketState.okMsg = `Đã mua "${listing.name}" (−${fmtNum(listing.price)} xu)! ${listing.type === 'pokemon'
      ? `Pokémon đã vào ${slot ? slotPlaceLabel(slot) : 'kho của bạn'}.`
      : listing.type === 'rocket_serum'
        ? 'Ống huyết thanh đã vào Túi đồ (đủ 10 ống cùng loài để ghép Cỗ máy!).'
        : (data?.unlocked ? 'Đủ mảnh — bí kíp đã tự mở khóa, Pokémon dùng được có chiêu thứ 5 ngay!' : 'Mảnh đã vào kho của bạn.')}`;
    marketState.pickId = '';
  } catch (err) {
    // 'box_full' của phần Khảo sát có câu riêng, nên chợ dùng câu của chợ.
    Object.assign(marketState, { error: /box_full/.test(err?.message || '') ? ERR_VI.market_box_full : errText(err), okMsg: '' });
  } finally {
    marketBusy = false;
    renderMarketDialog();
    if (ok) refreshMarketHistory({ force: true });
    void Promise.all([
      loadMarketRemote(),
      myId ? loadProfile(myId, { force: true }) : null,
      loadWallet({ force: !ok }),
    ]).then(refreshMarketDialog);
  }
}

async function marketCancel(listing) {
  if (marketBusy) return;
  marketBusy = true;
  Object.assign(marketState, { error: '', okMsg: 'Đang thu hồi…' });
  renderMarketDialog();
  try {
    const { error } = await sb.rpc('market_cancel', { p_id: listing.id });
    if (error) throw error;
    marketRemote.active = marketRemote.active.filter((x) => x.id !== listing.id);
    marketRemote.mine = marketRemote.mine.map((x) => (x.id === listing.id ? { ...x, status: 'cancelled', delivery: 'done' } : x));
    Object.assign(marketState, { pickId: '', error: '', okMsg: `Đã thu hồi "${listing.name}" về ${listing.type === 'pokemon' ? 'Box' : 'kho'}.${listing.feeOnSale ? ' Bạn không mất phí.' : ` Phí đăng ${listing.fee} xu không hoàn.`}` });
  } catch (err) {
    Object.assign(marketState, { error: errText(err), okMsg: '' });
  } finally {
    marketBusy = false;
    renderMarketDialog();
    void Promise.all([
      loadMarketRemote(),
      myId ? loadProfile(myId, { force: true }) : null,
    ]).then(refreshMarketDialog);
  }
}

async function marketSubmitListing(selected, price) {
  if (marketBusy) return;
  marketBusy = true;
  Object.assign(marketState, { error: '', okMsg: 'Đang đăng bán…' });
  renderMarketDialog();
  let ok = false;
  try {
    await walletActionQueue;
    const { error } = await sb.rpc('market_list', {
      p_kind: marketState.type === 'pokemon' ? 'pokemon' : (marketState.type === 'rocket_serum' ? 'rocket_serum' : 'bikip'),
      p_ref: selected.key,
      p_price: price,
    });
    if (error) throw error;
    ok = true;
    marketState.okMsg = `Đã lên chợ "${selected.name}" giá ${fmtNum(price)} xu · hạn ${MARKET_LISTING_DAYS} ngày. Người khác mua được ngay, kể cả khi tắt live.`;
    Object.assign(marketState, { tab: 'board', filter: 'mine', pickId: '', selectedKey: '', price: MARKET_PRICE_START });
  } catch (err) {
    Object.assign(marketState, { error: errText(err), okMsg: '' });
  } finally {
    marketBusy = false;
    renderMarketDialog();
    void Promise.all([
      loadMarketRemote(),
      myId ? loadProfile(myId, { force: true }) : null,
      loadWallet({ force: !ok }),
    ]).then(refreshMarketDialog);
  }
}

const NATURE_BY_VI = new Map(POKEMON_NATURES.map((n) => [n.nameVi.toLowerCase(), n]));
// "Lv.15 · Cứng Cỏi · Tổng 425" → nhãn cấp/tổng + dòng tính cách ghi rõ tăng/giảm chỉ số nào.
function marketDetailHtml(sub) {
  const parts = String(sub || '').split(' · ').map((t) => t.trim()).filter(Boolean);
  let nat = null;
  const chips = [];
  for (const t of parts) {
    const n = NATURE_BY_VI.get(t.toLowerCase());
    if (n && !nat) nat = n;
    else chips.push(`<i>${esc(t)}</i>`);
  }
  const natRow = nat ? `
    <span class="mkt-nat" title="${esc(nat.nameVi)} (${esc(nat.nameEn)})">
      <b>${esc(nat.nameVi)}</b>
      ${nat.up && nat.down
        ? `<i class="is-up">▲ ${esc(STAT_SHORT[nat.up])} +10%</i><i class="is-down">▼ ${esc(STAT_SHORT[nat.down])} −10%</i>`
        : '<i class="is-flat">Trung tính · không tăng giảm</i>'}
    </span>` : '';
  return `${chips.length ? `<span class="mkt-bar-chips">${chips.join('')}</span>` : ''}${natRow}`;
}

// Pokémon: cấp, sao trùng sinh, tính cách, tổng và đủ 6 chỉ số. Món cũ thiếu chỉ số → dùng dòng chữ ngắn.
function marketMonDetailHtml(it) {
  const view = monStatView(it.mon);
  if (!view) return marketDetailHtml(it.sub);
  const { nat } = view;
  const stars = n0(it.mon.stars);
  return `
    <span class="mkt-bar-chips">
      <i>Lv.${n0(it.mon.level) || 1}</i>
      ${stars ? `<i class="is-star" title="Trùng sinh ${stars} lần">★${stars}</i>` : ''}
      <i class="is-nat" title="${esc(nat.nameVi)} (${esc(nat.nameEn)})">Tính cách ${esc(nat.nameVi)}</i>
      <i class="is-total">Tổng ${fmtNum(view.total)}</i>
    </span>
    <span class="mkt-stats">
      ${view.rows.map((r) => `<span class="mkt-stat${r.up ? ' is-up' : (r.down ? ' is-down' : '')}" style="--w:${r.w.toFixed(1)}%" title="${esc(r.label)}: ${r.val}${r.up ? ' (tính cách +10%)' : (r.down ? ' (tính cách −10%)' : '')}"><span>${esc(STAT_SHORT[r.k])}${r.up ? ' <em>▲10%</em>' : (r.down ? ' <em>▼10%</em>' : '')}</span><b class="tnum">${fmtNum(r.val)}</b></span>`).join('')}
    </span>`;
}

// Mảnh bí kíp: hệ, loại, sức mạnh, hồi chiêu, tác dụng ngắn và loài dùng được.
function marketBikipDetailHtml(move) {
  const cat = BIKIP[move];
  if (!cat) return '';
  const chips = [
    cat.t && TYPE_VI[cat.t] ? `<i class="is-type" style="--tc:${TYPE_COLOR[cat.t] || '#64748b'}">${esc(TYPE_VI[cat.t])}</i>` : '',
    cat.c ? `<i>${cat.c === 'physical' ? 'Vật lý' : (cat.c === 'special' ? 'Đặc biệt' : 'Hỗ trợ')}</i>` : '',
    n0(cat.p) > 0 ? `<i>Sức mạnh ${n0(cat.p)}</i>` : '',
    n0(cat.cd) > 0 ? `<i>Hồi ${cat.cd}s</i>` : '',
  ].filter(Boolean).join('');
  const effect = String(cat.e || '').split('. ').slice(1).join('. ').trim() || String(cat.e || '');
  const users = Array.isArray(cat.s) ? cat.s.map((x) => x?.[1]).filter(Boolean) : [];
  return `
    <span class="mkt-bar-chips">${chips}</span>
    ${effect ? `<span class="mkt-bk-effect">${esc(effect)}</span>` : ''}
    ${users.length ? `<span class="mkt-bk-users">Dùng cho: <b>${esc(users.slice(0, 4).join(', '))}</b>${users.length > 4 ? ` +${users.length - 4}` : ''}</span>` : ''}`;
}

// Vẽ lại do máy tự tải dữ liệu (15 giây một lần), không phải do người chơi bấm. Đang gõ giá thì để yên ô nhập,
// chỉ cập nhật số đếm: vẽ lại là mất bàn phím giữa chừng. Đang gõ ô tìm kiếm thì vẽ xong trả lại con trỏ.
function refreshMarketDialog() {
  if (!$('marketDialog')?.open) return;
  const typing = document.activeElement;
  if (typing?.id === 'mktPriceInput') {
    $('marketDetail').querySelector('[data-mkt-tab="board"]').textContent = `Đang bán (${getAllMarketListings(marketState.type).length})`;
    $('marketDetail').querySelector('[data-mkt-mine]').textContent = `Của tôi (${getMyMarketListings(marketState.type).length})`;
    return;
  }
  const caret = typing?.id === 'mktSearch' ? typing.selectionStart : null;
  renderMarketDialog();
  if (caret !== null) {
    $('mktSearch')?.focus();
    $('mktSearch')?.setSelectionRange(caret, caret);
  }
}

function renderMarketDialog() {
  const host = $('marketDetail');
  if (!host) return;
  if (!walletReady || !myId) {
    host.innerHTML = `
      <div class="mkt-head"><div><h2>Chợ Trao Đổi</h2></div>
        <button type="button" class="ghost btn-sm" data-mkt-close aria-label="Đóng">✕</button></div>
      <p class="muted mkt-empty">Đăng nhập tài khoản đã gắn ID TikTok để mua bán trên chợ.</p>`;
    return;
  }
  const isPkm = marketState.type === 'pokemon';
  const isSerum = marketState.type === 'rocket_serum';
  const title = isPkm ? 'Chợ Trao Đổi Pokémon' : (isSerum ? 'Chợ Trao Đổi Huyết Thanh Rocket' : 'Chợ Trao Đổi Mảnh Bí Kíp');
  const items = getMarketInventory(marketState.type);
  // Chưa chọn gì thì trỏ sẵn món đầu. Món đã chọn mà vừa rời kho thì KHÔNG tự nhảy sang món khác (dễ bán nhầm), phải chọn lại.
  if (!marketState.selectedKey) marketState.selectedKey = items[0]?.key || '';
  const selected = items.find((x) => x.key === marketState.selectedKey) || null;
  const allListings = getAllMarketListings(marketState.type);
  const myListings = getMyMarketListings(marketState.type);
  const baseListings = marketState.filter === 'mine' ? myListings : allListings;
  const q = normSearch(marketState.query);
  let filtered = baseListings.filter((l) => {
    if (marketState.filter === 'special' && !(isPkm ? l.isShiny : l.legendary)) return false;
    if (q && !normSearch(l.name).includes(q) && !normSearch(l.sub).includes(q)
      && !normSearch(l.seller).includes(q) && !normSearch(l.sellerName).includes(q)) return false;
    return true;
  });
  if (marketState.sort === 'price_asc') filtered = filtered.slice().sort((a, b) => a.price - b.price);
  else if (marketState.sort === 'price_desc') filtered = filtered.slice().sort((a, b) => b.price - a.price);

  const coinSvg = '<svg class="coin-svg-sm" viewBox="0 0 20 20" width="12" height="12" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/><circle cx="10" cy="10" r="4.5" fill="none" stroke="#fef3c7" stroke-width="1.2"/></svg>';
  const cellName = (name) => String(name || '').replace(/^Mảnh\s+/i, '');
  const picked = filtered.find((l) => l.id === marketState.pickId) || null;

  const boardBody = `
    <div class="mkt-toolbar">
      <input id="mktSearch" class="tool-search" type="search" value="${esc(marketState.query)}" placeholder="Tìm tên / @người bán" aria-label="Tìm trong chợ">
      <select id="mktFilter" class="tool-select" aria-label="Lọc"${isSerum ? ' hidden' : ''}>
        <option value="all"${marketState.filter === 'all' ? ' selected' : ''}>Tất cả</option>
        <option value="special"${marketState.filter === 'special' ? ' selected' : ''}>${isPkm ? 'Shiny' : 'Huyền thoại'}</option>
      </select>
      <select id="mktSort" class="tool-select" aria-label="Sắp xếp">
        <option value="newest"${marketState.sort === 'newest' ? ' selected' : ''}>Mới</option>
        <option value="price_asc"${marketState.sort === 'price_asc' ? ' selected' : ''}>Giá ↑</option>
        <option value="price_desc"${marketState.sort === 'price_desc' ? ' selected' : ''}>Giá ↓</option>
      </select>
    </div>
    ${filtered.length ? `
      <div class="mkt-cells">
        ${filtered.map((l) => {
          const tag = l.status && l.status !== 'active'
            ? `<i class="mkt-cell-tag is-status is-${esc(l.status)}">${esc(l.isBought && l.status !== 'rejected' ? 'Đã mua' : (MARKET_STATUS_VI[l.status] || l.status).replace('Chờ máy live nhận', 'Chờ'))}</i>`
            : l.isMine
            ? '<i class="mkt-cell-tag is-mine">Của tôi</i>'
            : (l.isShiny ? '<i class="mkt-cell-tag is-rare" title="Shiny">✦</i>'
              : (l.legendary ? '<i class="mkt-cell-tag is-rare" title="Huyền thoại">★</i>' : ''));
          return `
            <button type="button" class="mkt-cell${l.id === marketState.pickId ? ' is-selected' : ''}${l.isMine ? ' is-mine' : ''}${l.isShiny || l.legendary ? ' is-rare' : ''}" data-mkt-open="${esc(l.id)}" title="${esc(l.name)} · @${esc(l.seller)}">
              ${tag}
              <img ${stallImgAttr(l)} alt="" loading="lazy">
              <b>${esc(cellName(l.name))}</b>
              <span class="mkt-cell-price tnum">${coinSvg}${fmtNum(l.price)}</span>
            </button>`;
        }).join('')}
      </div>
` : `<p class="muted mkt-empty">${marketRemote.error ? esc(marketRemote.error)
    : (!marketRemote.loaded ? 'Đang tải chợ…'
      : (marketState.filter === 'mine' ? 'Bạn chưa có gian hàng hay giao dịch nào.' : 'Chưa có gian hàng nào khớp bộ lọc.'))}</p>`}
  `;

  const popMsg = marketState.error || marketState.okMsg;
  const popHtml = marketState.tab === 'board' && picked ? `
    <div class="mkt-pop" data-mkt-pop-bg>
      <div class="mkt-pop-card${picked.isShiny || picked.legendary ? ' is-rare' : ''}" role="dialog" aria-label="${esc(picked.name)}">
        <button type="button" class="ghost btn-sm mkt-pop-x" data-mkt-pop-close aria-label="Đóng">✕</button>
        <div class="mkt-pop-stage"><img ${stallImgAttr(picked)} alt=""></div>
        <strong class="mkt-pop-name">${esc(picked.name)}${picked.isShiny ? ' <em>✦ Shiny</em>' : (picked.legendary ? ' <em>★ Huyền thoại</em>' : '')}</strong>
        <div class="mkt-pop-detail">${picked.type === 'bikip' ? marketBikipDetailHtml(picked.move) : (picked.type === 'pokemon' ? marketMonDetailHtml(picked) : marketDetailHtml(picked.sub))}</div>
        ${picked.type === 'bikip' ? `<div class="mkt-pop-qty">Số lượng: <b>${Math.max(1, n0(picked.qty))} mảnh</b></div>` : ''}
        ${picked.type === 'rocket_serum' ? '<div class="mkt-pop-qty">Số lượng: <b>1 ống</b></div>' : ''}
        <div class="mkt-pop-seller">${picked.isMine ? `<b class="is-mine">${picked.type === 'pokemon' ? 'Pokémon' : (picked.type === 'rocket_serum' ? 'Ống huyết thanh' : 'Mảnh bí kíp')} của bạn${picked.status === 'active' && picked.expiresAt > Date.now() ? ' · đang rao bán' : ''}</b>` : `Người bán: <b>${esc(picked.sellerName || picked.seller)}</b>`}${!picked.isMine && picked.sellerName && picked.sellerName !== picked.seller ? ` <span class="muted">@${esc(picked.seller)}</span>` : ''}</div>
        <div class="mkt-pop-time${picked.status === 'active' ? '' : ' is-status'}">${esc(marketStatusLine(picked))}</div>
        <div class="mkt-pop-price tnum">${coinSvg} ${fmtNum(picked.price)} xu</div>
        ${popMsg ? `<p class="msg${marketState.okMsg ? ' ok' : ''}" role="alert">${esc(popMsg)}</p>` : ''}
        ${picked.status !== 'active' ? ''
          : picked.isMine
            ? `<button type="button" class="btn-block mkt-recall" data-mkt-cancel="${esc(picked.id)}"${marketBusy ? ' disabled' : ''}>Thu hồi, không bán nữa</button>
              <div class="mkt-recall-note">${picked.feeOnSale ? `Thu hồi không mất phí. Bán được thì bạn nhận ${fmtNum(picked.price - picked.fee)} xu (trừ ${picked.fee} xu phí).` : `Phí đăng ${picked.fee} xu đã trả khi đăng bán, thu hồi không được hoàn.`}</div>`
            : (picked.type === 'bikip' && bikipAlreadyUnlocked(picked.move)
              ? '<button type="button" class="ghost btn-block" disabled>Bạn đã mở khóa bí kíp này</button>'
              : `<button type="button" class="primary btn-block" data-mkt-buy="${esc(picked.id)}"${marketBusy ? ' disabled' : ''}>Mua ngay · ${fmtNum(picked.price)} xu</button>`)}
      </div>
    </div>` : '';

  const price = Math.floor(Number(marketState.price) || 0);
  const priceOk = price >= MARKET_MIN_PRICE;
  const msgHtml = `<p class="msg${marketState.okMsg ? ' ok' : ''}" id="mktMsg" role="alert">${popHtml ? '' : esc(marketState.error || marketState.okMsg)}</p>`;
  const sellBody = items.length ? `
    <div class="mkt-cells is-sell">
      ${items.map((it) => `
        <button type="button" class="mkt-cell${it.key === marketState.selectedKey ? ' is-selected' : ''}${it.isShiny || it.legendary ? ' is-rare' : ''}" data-mkt-pick="${esc(it.key)}" title="${esc(it.name)} · ${esc(it.sub)}">
          ${it.isShiny ? '<i class="mkt-cell-tag is-rare">✦</i>' : (it.legendary ? '<i class="mkt-cell-tag is-rare">★</i>' : '')}
          <img ${it.imgAttr} alt="" loading="lazy">
          <b>${esc(cellName(it.name))}</b>
          <span class="mkt-cell-sub">${esc(it.short || '')}</span>
        </button>`).join('')}
    </div>
    <div class="mkt-sell-box">
      <div class="mkt-sell-head">
        <span>Bán: <strong>${esc(selected?.name || 'chưa chọn')}</strong>${!isPkm && selected ? ` <span class="muted">× 1 ${isSerum ? 'ống' : 'mảnh'}</span>` : ''}</span>
        <span class="muted">Bán được nhận: <strong id="mktNetRecv"${priceOk ? '' : ' style="color:var(--bad-muted)"'}>${priceOk ? `${fmtNum(price - MARKET_FEE_COINS)} xu` : `Giá tối thiểu ${MARKET_MIN_PRICE} xu`}</strong></span>
      </div>
      ${selected ? `<div class="mkt-sell-detail">${isPkm ? marketMonDetailHtml(selected) : (isSerum ? marketDetailHtml(selected.sub) : marketBikipDetailHtml(selected.move))}</div>` : ''}
      ${msgHtml}
      <div class="mkt-sell-row">
        <input id="mktPriceInput" class="tool-search tnum" type="number" inputmode="numeric" min="${MARKET_MIN_PRICE}" step="1" value="${esc(marketState.price)}" aria-label="Giá bán (xu)" placeholder="Giá ≥ ${MARKET_MIN_PRICE} xu">
        <button type="button" class="primary btn-sm" id="btnMktListSubmit"${marketBusy ? ' disabled' : ''}>Đăng bán miễn phí</button>
      </div>
      <div class="mkt-sell-note">Đăng miễn phí, bán được mới trừ ${MARKET_FEE_COINS} xu. ${isPkm ? 'Pokémon rời Box trong lúc rao bán nhưng vẫn giữ 1 ô' : `${isSerum ? 'Ống huyết thanh' : 'Mảnh'} rời kho trong lúc rao bán`}; sau ${MARKET_LISTING_DAYS} ngày chưa bán thì tự trở về, không mất phí.</div>
    </div>` : `<p class="muted mkt-empty">${isPkm
      ? 'Box chưa có Pokémon nào để bán (chỉ bán Pokémon trong Box — chuyển từ Túi vào Box bằng lệnh "xep" trên live).'
      : (isSerum
          ? 'Bạn chưa có ống huyết thanh nào để bán (trở thành người hạ gục boss cuối cùng ở Boss Rocket trên live để nhận ống).'
          : 'Chưa có mảnh bí kíp nào bán được (bán được mảnh đang gom và mảnh thừa của bí kíp đã mở khóa).')}</p>`;

  const oldCells = host.querySelector('.mkt-cells');
  const oldTop = oldCells && host.dataset.tab === marketState.tab ? oldCells.scrollTop : 0;
  host.innerHTML = `
    <div class="mkt-head">
      <div>
        <h2>${esc(title)}</h2>
        <div class="mkt-rules">Đăng miễn phí · Bán được trừ ${MARKET_FEE_COINS} xu · Giá tối thiểu ${MARKET_MIN_PRICE} xu · Tối đa ${MARKET_LISTING_DAYS} ngày</div>
      </div>
      <button type="button" class="ghost btn-sm" data-mkt-close aria-label="Đóng">✕</button>
    </div>
    <div class="mkt-promo-banner" role="note">🎉 <b>Đăng bán miễn phí</b> — bán được mới trừ <b>${MARKET_FEE_COINS} xu</b>!</div>
    <div class="mkt-tabs" role="tablist">
      <button type="button" class="fchip${marketState.tab === 'board' && marketState.filter !== 'mine' ? ' on' : ''}" data-mkt-tab="board">Đang bán (${allListings.length})</button>
      <button type="button" class="fchip${marketState.tab === 'board' && marketState.filter === 'mine' ? ' on' : ''}" data-mkt-mine>Của tôi (${myListings.length})</button>
      <button type="button" class="fchip${marketState.tab === 'sell' ? ' on' : ''}" data-mkt-tab="sell">+ Đăng bán (${items.length})</button>
    </div>
    ${marketState.tab === 'board' ? boardBody : sellBody}
    ${marketState.tab === 'sell' && items.length ? '' : msgHtml}
    ${popHtml}
  `;
  host.dataset.tab = marketState.tab;
  const newCells = host.querySelector('.mkt-cells');
  if (newCells && oldTop) newCells.scrollTop = oldTop;
}

function openMarketDialog(type, start = {}) {
  const dlg = $('marketDialog');
  if (!dlg) return;
  marketState = { type, tab: 'board', query: '', sort: 'newest', filter: 'all', selectedKey: '', price: MARKET_PRICE_START, pickId: '', error: '', okMsg: '', ...start };
  renderMarketDialog();
  if (!dlg.open) dlg.showModal();
  void loadMarketRemote();
  clearInterval(marketPollTimer);
  marketPollTimer = setInterval(() => {
    if (!$('marketDialog')?.open) { clearInterval(marketPollTimer); return; }
    if (!marketBusy && !document.hidden) void loadMarketRemote(); // đang ở tab khác thì nghỉ, quay lại là tải ngay
  }, 15000);
}
$('marketDialog')?.addEventListener('close', () => clearInterval(marketPollTimer));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('marketDialog')?.open && !marketBusy) void loadMarketRemote();
});

$('marketDialog')?.addEventListener('input', (e) => {
  if (e.target?.id === 'mktSearch') {
    marketState.query = e.target.value || '';
    const caret = e.target.selectionStart || marketState.query.length;
    renderMarketDialog();
    const inp = $('mktSearch');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(caret, caret);
    }
    return;
  }
  if (e.target?.id !== 'mktPriceInput') return;
  marketState.price = e.target.value;
  const price = Math.floor(Number(e.target.value) || 0);
  const ok = price >= MARKET_MIN_PRICE;
  const netEl = $('mktNetRecv');
  if (netEl) {
    netEl.textContent = ok ? `${fmtNum(price - MARKET_FEE_COINS)} xu` : `Giá tối thiểu ${MARKET_MIN_PRICE} xu`;
    netEl.style.color = ok ? 'var(--ok-muted)' : 'var(--bad-muted)';
  }
});

$('marketDialog')?.addEventListener('change', (e) => {
  if (e.target?.id === 'mktSort') {
    marketState.sort = e.target.value || 'newest';
    renderMarketDialog();
  }
  if (e.target?.id === 'mktFilter') {
    marketState.filter = e.target.value || 'all';
    renderMarketDialog();
  }
});

$('marketDialog')?.addEventListener('click', (e) => {
  if (e.target === $('marketDialog') || e.target.closest('[data-mkt-close]')) {
    $('marketDialog').close();
    return;
  }
  const tabBtn = e.target.closest('[data-mkt-tab]');
  if (tabBtn) {
    marketState.tab = tabBtn.dataset.mktTab;
    if (marketState.filter === 'mine') marketState.filter = 'all';
    marketState.pickId = '';
    marketState.error = '';
    marketState.okMsg = '';
    renderMarketDialog();
    return;
  }
  if (e.target.closest('[data-mkt-mine]')) {
    Object.assign(marketState, { tab: 'board', filter: marketState.filter === 'mine' && marketState.tab === 'board' ? 'all' : 'mine', pickId: '', error: '', okMsg: '' });
    renderMarketDialog();
    return;
  }
  const fltBtn = e.target.closest('[data-mkt-filter]');
  if (fltBtn) {
    marketState.filter = fltBtn.dataset.mktFilter;
    renderMarketDialog();
    return;
  }
  if (e.target.closest('[data-mkt-pop-close]') || e.target.matches?.('[data-mkt-pop-bg]')) {
    marketState.pickId = '';
    marketState.error = '';
    marketState.okMsg = '';
    renderMarketDialog();
    return;
  }
  const openBtn = e.target.closest('[data-mkt-open]');
  // (gian hàng mở được cả trong danh sách "Của tôi")
  if (openBtn) {
    marketState.pickId = openBtn.dataset.mktOpen;
    marketPickAt = Date.now();
    marketState.error = '';
    marketState.okMsg = '';
    renderMarketDialog();
    return;
  }
  const pickBtn = e.target.closest('[data-mkt-pick]');
  if (pickBtn) {
    marketState.selectedKey = pickBtn.dataset.mktPick;
    marketState.error = '';
    marketState.okMsg = '';
    renderMarketDialog();
    return;
  }
  const buyBtn = e.target.closest('[data-mkt-buy]');
  if (buyBtn) {
    if (marketTapTooFast()) return;
    const listing = getAllMarketListings(marketState.type).find((x) => x.id === buyBtn.dataset.mktBuy);
    if (!listing) return;
    if (currentCoins < listing.price) {
      marketState.error = `Bạn cần ${fmtNum(listing.price)} xu để mua "${listing.name}" (hiện có ${fmtNum(currentCoins)} xu). Hãy vào Quyên góp để ủng hộ thêm nhé!`;
      marketState.okMsg = '';
      renderMarketDialog();
      return;
    }
    void marketBuy(listing);
    return;
  }
  if (e.target.closest('#btnMktListSubmit')) {
    const items = getMarketInventory(marketState.type);
    const selected = items.find((x) => x.key === marketState.selectedKey);
    const price = Math.floor(Number($('mktPriceInput')?.value) || 0);
    if (!selected) {
      marketState.error = 'Vui lòng chọn vật phẩm trong kho để bán.';
      marketState.okMsg = '';
      renderMarketDialog();
      return;
    }
    if (!Number.isFinite(price) || price < MARKET_MIN_PRICE) {
      marketState.error = `Giá bán không được thấp hơn ${MARKET_MIN_PRICE} xu! Vui lòng đặt tối thiểu ${MARKET_MIN_PRICE} xu.`;
      marketState.okMsg = '';
      renderMarketDialog();
      return;
    }
    void marketSubmitListing(selected, price);
    return;
  }
  const cancelBtn = e.target.closest('[data-mkt-cancel]');
  if (cancelBtn) {
    if (marketTapTooFast()) return;
    const listing = [...marketRemote.active, ...marketRemote.mine].find((x) => x.id === cancelBtn.dataset.mktCancel);
    if (listing) void marketCancel(listing);
  }
});

// ---- Lịch sử trao đổi công khai (mục Chợ): mọi giao dịch đã bán, ai đăng nhập cũng xem được.
// Máy chủ: market_history trong supabase/portal-market.sql (chỉ đọc). Đang mở mục Chợ thì tự làm mới 30 giây / lần.
const MARKET_HIST_PAGE = 30;
const MARKET_HIST_REFRESH_MS = 30000;
const marketHist = { rows: [], more: false, loaded: false, loading: '', error: '', kind: '', query: '', tid: '', at: 0, seq: 0 };
let marketHistTimer = 0;

const marketHistVisible = () => shopCat === 'markets' && !document.hidden
  && !$('viewProfile')?.hidden && !$('tabShop')?.hidden;

// Đổi bộ lọc / đổi tài khoản → bỏ danh sách cũ và lượt tải đang dở.
function resetMarketHistory(patch = {}) {
  clearTimeout(marketHistTimer);
  Object.assign(marketHist, { rows: [], more: false, loaded: false, loading: '', error: '', at: 0, seq: marketHist.seq + 1 }, patch);
  if ($('mkHistSearch') && 'query' in patch) $('mkHistSearch').value = marketHist.query;
  if ($('mkHistKind') && 'kind' in patch) $('mkHistKind').value = marketHist.kind;
  renderMarketHistory();
}

function refreshMarketHistory({ force = false } = {}) {
  if (!marketHistVisible() || marketHist.loading) return;
  if (force || Date.now() - marketHist.at >= MARKET_HIST_REFRESH_MS) void loadMarketHistory();
}

// Trang đầu vừa tải lại + các dòng cũ đã "Xem thêm" trước đó. Không nối được (quá nhiều giao dịch mới) → chỉ giữ trang đầu.
function mergeMarketHistory(old, page, more) {
  const last = page[page.length - 1];
  const at = more && last ? old.findIndex((x) => x.id === last.id) : -1;
  return at >= 0 && at < old.length - 1 ? { rows: [...page, ...old.slice(at + 1)], keepMore: true } : { rows: page, keepMore: false };
}

async function loadMarketHistory({ older = false } = {}) {
  if (!sb || !myId || (older && (marketHist.loading === 'older' || !marketHist.more))) return;
  const seq = marketHist.seq + 1;
  const last = older ? marketHist.rows[marketHist.rows.length - 1] : null;
  Object.assign(marketHist, { seq, loading: older ? 'older' : 'first', error: '' });
  if (!older) marketHist.at = Date.now();
  if (older || !marketHist.loaded) renderMarketHistory();
  try {
    const { data, error } = await sb.rpc('market_history', {
      p_kind: marketHist.kind,
      p_query: marketHist.query.replace(/^mảnh\s+/i, ''),
      p_tid: marketHist.tid,
      p_before: last?.soldCursor || null,
      p_before_id: last?.id || null,
      p_limit: MARKET_HIST_PAGE,
    });
    if (seq !== marketHist.seq) return;
    if (error) throw error;
    const page = (data?.rows || []).map(marketRowView);
    const more = Boolean(data?.more);
    if (older) {
      const seen = new Set(marketHist.rows.map((x) => x.id));
      marketHist.rows = [...marketHist.rows, ...page.filter((x) => !seen.has(x.id))];
      marketHist.more = more;
    } else {
      const merged = mergeMarketHistory(marketHist.rows, page, more);
      marketHist.rows = merged.rows;
      if (!merged.keepMore) marketHist.more = more;
    }
    marketHist.loaded = true;
  } catch (err) {
    if (seq !== marketHist.seq) return;
    marketHist.error = /market_history|PGRST202/.test(`${err?.message || ''} ${err?.code || ''}`)
      ? 'Lịch sử trao đổi đang được cập nhật trên máy chủ, bạn quay lại sau ít phút nhé.'
      : `Chưa tải được lịch sử: ${errText(err)}`;
  }
  marketHist.loading = '';
  renderMarketHistory();
}

function marketHistTime(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return d.toLocaleString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit',
    ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }),
  });
}

// Treo bao lâu thì có người mua (bán ngay trong vài giây là dấu hiệu 2 bên hẹn trước).
function marketHistWait(l) {
  if (!l.soldAt || !l.createdAt) return '';
  const sec = Math.max(1, Math.round((l.soldAt - l.createdAt) / 1000));
  if (sec < 60) return `Bán sau ${sec} giây`;
  if (sec < 3600) return `Bán sau ${Math.floor(sec / 60)} phút`;
  if (sec < 86400) return `Bán sau ${Math.floor(sec / 3600)} giờ`;
  return `Bán sau ${Math.floor(sec / 86400)} ngày`;
}

function marketHistRowHtml(l) {
  const who = (tid, name) => `<button type="button" class="mkh-id" data-mkh-tid="${esc(tid)}" title="${esc(name)} · xem mọi giao dịch của @${esc(tid)}">@${esc(tid)}</button>`;
  const mine = l.isMine || l.isBought;
  return `
    <li class="mkh-row${l.isShiny || l.legendary ? ' is-rare' : ''}${mine ? ' is-mine' : ''}">
      <img class="mkh-art" ${stallImgAttr(l)} alt="" loading="lazy">
      <div class="mkh-main">
        <div class="mkh-name"><b>${esc(l.name)}</b>${l.isShiny ? ' <em>✦ Shiny</em>' : (l.legendary ? ' <em>★ Huyền thoại</em>' : '')}</div>
        ${l.sub ? `<div class="mkh-sub">${esc(l.sub)}</div>` : ''}
        <div class="mkh-who">${who(l.seller, l.sellerName)} <span>bán cho</span> ${who(l.buyer, l.buyerName)}</div>
      </div>
      <div class="mkh-side">
        <b class="tnum">${fmtNum(l.price)} xu</b>
        <span class="tnum">${esc(marketHistTime(l.soldAt))}</span>
        <span class="tnum">${esc(marketHistWait(l))}</span>
      </div>
    </li>`;
}

function renderMarketHistory() {
  const host = $('mkHistList');
  if (!host) return;
  const { rows, tid, error, loading, loaded, more } = marketHist;
  const person = $('mkHistPerson');
  if (person) {
    person.hidden = !tid;
    person.innerHTML = tid
      ? `<span>Giao dịch của <b>@${esc(tid)}</b></span><button type="button" class="ghost btn-sm" data-mkh-clear>Xem tất cả</button>`
      : '';
  }
  const empty = tid || marketHist.kind || marketHist.query ? 'Không có giao dịch nào khớp.' : 'Chưa có giao dịch nào.';
  const html = `
    ${rows.length ? `<ul class="mkh-list">${rows.map(marketHistRowHtml).join('')}</ul>` : ''}
    ${!rows.length && !error ? `<p class="muted mkt-empty">${loaded ? empty : 'Đang tải lịch sử…'}</p>` : ''}
    ${error ? `<p class="msg" role="alert">${esc(error)}</p>` : ''}
    ${rows.length && more ? `<button type="button" class="ghost btn-block" data-mkh-more${loading === 'older' ? ' disabled' : ''}>${loading === 'older' ? 'Đang tải…' : 'Xem giao dịch cũ hơn'}</button>` : ''}`;
  if (host.dataset.sig === html) return; // tự làm mới mà không có gì mới → không vẽ lại
  host.dataset.sig = html;
  host.innerHTML = html;
}

$('mkHistorySec')?.addEventListener('input', (e) => {
  if (e.target?.id !== 'mkHistSearch') return;
  resetMarketHistory();
  marketHist.query = e.target.value.trim();
  marketHistTimer = setTimeout(() => refreshMarketHistory({ force: true }), 350);
});
$('mkHistorySec')?.addEventListener('change', (e) => {
  if (e.target?.id !== 'mkHistKind') return;
  resetMarketHistory({ kind: e.target.value });
  refreshMarketHistory({ force: true });
});
$('mkHistorySec')?.addEventListener('click', (e) => {
  if (e.target.closest('[data-mkh-more]')) { void loadMarketHistory({ older: true }); return; }
  const id = e.target.closest('[data-mkh-tid]');
  if (!id && !e.target.closest('[data-mkh-clear]')) return;
  resetMarketHistory({ tid: id?.dataset.mkhTid || '', query: '' });
  refreshMarketHistory({ force: true });
  $('mkHistorySec').scrollIntoView({ block: 'nearest' });
});
setInterval(() => refreshMarketHistory(), MARKET_HIST_REFRESH_MS);

// ---- Rương Mảnh Bí Kíp Ngẫu Nhiên (30 xu -> mở ra 3 mảnh có animation mở hòm)
let chestBusy = false;

function rollThreeBikipShards() {
  const keys = Object.keys(BIKIP || {}).filter((k) => !BIKIP[k].a && !bikipAlreadyUnlocked(k)); // a: có sẵn theo dạng, không có mảnh
  if (!keys.length) return [];
  const drops = [];
  for (let i = 0; i < 3; i++) {
    const move = keys[Math.floor(Math.random() * keys.length)];
    const meta = BIKIP[move] || {};
    drops.push({
      move,
      name: meta.n || titleMove(move),
      type: meta.t || '',
      power: meta.p || 0,
      legendary: Boolean(meta.l),
    });
  }
  return drops;
}

function renderChestDialog(drops = [], phase = 'idle', msg = '') {
  const host = $('chestDetail');
  if (!host) return;
  const dropsHtml = drops.length ? `
    <div class="chest-drops${drops.length > 3 ? ' is-multi' : ''}">
      ${drops.map((d, idx) => `
        <div class="chest-card${d.legendary ? ' is-legend' : ''}" style="--cdelay:${idx * 170}ms">
          ${d.legendary ? '<span class="chest-leg-tag">Huyền thoại</span>' : ''}
          <img src="${bikipIcon(d.move)}" alt="" loading="eager">
          <strong class="chest-card-name">${esc(d.name)}</strong>
          <span class="chest-card-sub">${d.type ? typeIcon(d.type) : ''}<span>+1 Mảnh${d.progress ? ` · ${esc(d.progress)}` : ''}</span></span>
        </div>`).join('')}
    </div>` : '';

  const left = walletReady ? walletItemCount('bikip_chest') : 0;
  const actionsHtml = phase === 'opened'
    ? (walletReady && left > 0
      ? `<button type="button" class="primary" id="btnChestOpenReal"${chestBusy ? ' disabled' : ''}>Mở tiếp (còn ${fmtNum(left)})</button>
         <button type="button" class="ghost" data-chest-close>Xong</button>`
      : `<button type="button" class="primary" data-chest-close>Xong</button>`)
    : `<button type="button" class="primary" id="btnChestOpenReal"${chestBusy ? ' disabled' : ''}>${walletReady
      ? (left > 0 ? `Mở rương (còn ${fmtNum(left)})` : 'Mua rương · 30 xu')
      : 'Mở rương (30 xu)'}</button>`;

  host.innerHTML = `
    <div class="mkt-head">
      <div>
        <h2>Rương Mảnh Bí Kíp Ngẫu Nhiên</h2>
        <div class="mkt-rules">Giá mở rương: <b>30 xu</b> · Nhận ngẫu nhiên <b>3 mảnh bí kíp</b> bất kỳ</div>
      </div>
      <button type="button" class="ghost btn-sm" data-chest-close aria-label="Đóng">✕</button>
    </div>
    <div class="chest-stage ${phase === 'shaking' ? 'is-shaking' : (phase === 'opened' ? 'is-opened' : '')}">
      <div class="chest-aura" aria-hidden="true"></div>
      <div class="chest-box" aria-hidden="true">
        <svg viewBox="0 0 96 84" width="92" height="80">
          <rect x="10" y="34" width="76" height="40" rx="8" fill="#7c2d12" stroke="#fbbf24" stroke-width="3"/>
          <path class="chest-lid" d="M8 36 C8 16, 88 16, 88 36 Z" fill="#b45309" stroke="#fde68a" stroke-width="3"/>
          <rect x="41" y="28" width="14" height="16" rx="3" fill="#fde68a" stroke="#78350f" stroke-width="2"/>
          <circle cx="48" cy="36" r="2.5" fill="#78350f"/>
        </svg>
      </div>
      ${dropsHtml}
    </div>
    <div class="chest-actions">${actionsHtml}</div>
    <p class="msg${msg && !msg.startsWith('Bạn cần') ? ' ok' : ''}" id="chestMsg" role="status">${esc(msg)}</p>
  `;
}

function playChestAnimation(qty = 1) {
  if (chestBusy) return;
  const count = Math.max(1, Math.min(5, Math.floor(Number(qty) || 1)));
  const cost = 30 * count;
  if (currentCoins < cost) {
    renderChestDialog([], 'idle', `Bạn cần ${cost} xu để mở ${count} rương (hiện có ${currentCoins} xu). Hãy vào Quyên góp để ủng hộ thêm!`);
    return;
  }
  if (isLocalAdminTest()) {
    spendLocalAdminCoins(cost);
  }
  chestBusy = true;
  renderChestDialog([], 'shaking', count > 1 ? `Đang mở ${count} rương bí kíp...` : 'Đang mở rương bí kíp...');
  setTimeout(() => {
    const drops = [];
    for (let i = 0; i < count; i++) drops.push(...rollThreeBikipShards());
    chestBusy = false;
    const note = isLocalAdminTest()
      ? `[ADMIN TEST] Đã mở ${count} rương (-${cost} xu, còn ${fmtNum(currentCoins)} xu) và nhận ${drops.length} mảnh bí kíp!`
      : `Giao dịch mở ${count} rương (${cost} xu) sẽ ghi mảnh vào kho qua backend khi bật Cửa hàng trực tuyến.`;
    renderChestDialog(drops, 'opened', note);
  }, 850);
}

function openChestDialog() {
  const dlg = $('chestDialog');
  if (!dlg) return;
  chestBusy = false;
  renderChestDialog([], 'idle', '');
  if (!dlg.open) dlg.showModal();
}

$('chestDialog')?.addEventListener('click', (e) => {
  if (e.target === $('chestDialog') || e.target.closest('[data-chest-close]')) {
    $('chestDialog').close();
    return;
  }
  if (e.target.closest('#btnChestOpenReal')) {
    if (walletReady) void openRealChest();
    else playChestAnimation();
  }
});

// ---- Túi đồ: vật phẩm ở ví máy chủ (mua, quà điểm danh) + bóng bắt Boss trong hồ sơ game
// Bóng: cùng thứ tự với BALL_ORDER trong live-bridge/simple-pokemon-rules.mjs.
const BALLS = [
  { id: 'master', img: 'assets/shop/master-ball.svg', name: 'Master Ball' },
  { id: 'premier', img: 'assets/shop/premier-ball.svg', name: 'Premier Ball' },
  { id: 'ultra', img: 'assets/shop/ultra-ball.svg', name: 'Ultra Ball' },
  { id: 'poke', img: 'assets/shop/poke-ball.svg', name: 'Bóng thường' },
];
const BAG_ITEMS = [
  { id: 'exp_candy_10', img: 'assets/shop/exp-candy-l.webp', tone: 'cyan', tag: 'Nâng cấp', name: 'Kẹo EXP Lớn', desc: 'Cộng 10.000 EXP cho 1 Pokémon.' },
  { id: 'exp_candy_5', img: 'assets/shop/exp-candy.webp', tone: 'cyan', tag: 'Nâng cấp', name: 'Kẹo EXP Vừa', desc: 'Cộng 5.000 EXP cho 1 Pokémon.' },
  { id: 'exp_candy_1', img: 'assets/shop/exp-candy-s.webp', tone: 'cyan', tag: 'Nâng cấp', name: 'Kẹo EXP Nhỏ', desc: 'Cộng 1.000 EXP cho 1 Pokémon.' },
  { id: 'nature_stone', img: 'assets/shop/nature-stone.webp', tone: 'emerald', tag: 'Tính cách', name: 'Đá Đổi Tính Cách', desc: 'Đổi ngẫu nhiên sang 1 tính cách khác.' },
  { id: 'move_relearn', img: 'assets/shop/move-card.webp', tone: 'blue', tag: 'Chiến thuật', name: 'Thẻ Đổi Chiêu Thức', desc: 'Thay 1 trong 4 chiêu bằng chiêu khác trong bộ skill của loài.' },
  { id: 'bikip_chest', img: 'assets/shop/bikip-chest.webp', tone: 'gold', tag: 'Bí kíp', name: 'Rương Mảnh Bí Kíp', desc: 'Mở ra 3 mảnh bí kíp ngẫu nhiên. Đủ mảnh thì bí kíp tự mở khóa.' },
];
const bagCount = (it) => walletItemCount(it.id);
const ballCount = (id) => Math.max(0, n0(lastProfile?.balls?.[id]));
const rocketSerumCount = (id) => Math.max(0, n0(lastProfile?.rocketSerums?.[String(id)]));
const rocketMachineCount = (id) => Math.max(0, n0(lastProfile?.rocketMachines?.[String(id)]));
const rocketUi = { busy: false, msg: '', ok: false };
let bagOpenId = '';
let bagView = 'ball';

// Bóng chọn để ném khi chat "bắt": hiện ngay lúc bấm, máy chủ lưu sau (bấm liên tiếp chỉ gửi lần cuối).
const ballSave = { id: '', draft: '', busy: false, msg: '', ok: false };

// Bóng đang chọn; 'random' = chọn ngẫu nhiên; hết bóng cố định thì về bóng thường. '' = chưa từng chọn (game tự ném bóng mạnh trước).
function ballPick() {
  if (ballSave.id !== myId) Object.assign(ballSave, { id: myId, draft: '', msg: '', ok: false });
  if (ballSave.draft) return ballSave.draft;
  const pref = lastProfile?.ballPref;
  const first = pref?.order?.[0] || '';
  if (!BALLS.some((b) => b.id === first)) return '';
  if (Array.isArray(pref?.off) && pref.off.length === 0) return 'random';
  return first === 'poke' || ballCount(first) > 0 ? first : 'poke';
}

// Máy chủ lưu dạng { order, off }: bóng chọn đứng đầu, các bóng đặc biệt khác không ném; off rỗng = ngẫu nhiên.
const ballPrefFor = (pick) => (pick === 'random'
  ? { order: BALLS.map((b) => b.id), off: [] }
  : {
      order: [pick, ...BALLS.map((b) => b.id).filter((k) => k !== pick)],
      off: BALLS.map((b) => b.id).filter((k) => k !== pick && k !== 'poke'),
    });

async function saveBallPick(pick) {
  const id = myId;
  Object.assign(ballSave, { id, draft: pick, msg: '', ok: false });
  refreshBag();
  if (ballSave.busy) return;
  ballSave.busy = true;
  let sent = '';
  let error = null;
  try {
    while (!error && ballSave.id === id && myId === id && sent !== ballSave.draft) {
      sent = ballSave.draft;
      const pref = ballPrefFor(sent);
      ({ error } = await sb.rpc('set_ball_pref', { p_order: pref.order, p_off: pref.off }));
    }
  } catch (err) {
    error = err;
  } finally {
    ballSave.busy = false;
  }
  if (ballSave.id !== id || myId !== id) return;
  if (!error && lastProfile) lastProfile.ballPref = ballPrefFor(sent);
  const missing = error && (error.code === 'PGRST202' || /set_ball_pref/.test(error.message || ''));
  Object.assign(ballSave, { draft: '', ok: !error, msg: !error ? 'Đã lưu.' : missing ? 'Chọn bóng chưa mở trên máy chủ.' : errText(error) });
  refreshBag();
}

function renderBallList() {
  const pick = ballPick();
  const rndOn = pick === 'random';
  $('bagBalls').innerHTML = `
    <p class="ball-help">Chọn 1 loại bóng hoặc <b>Bóng ngẫu nhiên</b>. Mỗi lần chat <b>bat</b>, <b>nem</b> hoặc <b>quang</b> lúc bắt Boss, game ném 1 quả và số bóng ở đây tự trừ. Hết bóng cố định đã chọn thì game ném Bóng thường, muốn ném loại khác hãy vào đây chọn lại.${pick ? '' : ' <b>Bạn chưa chọn: game đang tự ném bóng mạnh nhất trước.</b>'}</p>
    <ul class="ball-list">
      ${BALLS.map((b) => {
        const poke = b.id === 'poke';
        const have = ballCount(b.id);
        const on = b.id === pick;
        const empty = !poke && !have;
        return `
      <li class="ball-row${on ? ' is-on' : ''}${empty ? ' is-empty' : ''}">
        <img src="${b.img}" alt="" width="46" height="46">
        <span class="ball-info">
          <b>${esc(b.name)}</b>
          <span>${poke ? 'Vĩnh viễn · mỗi Boss 1 lượt' : empty ? 'Đã hết' : 'Ném 1 quả mất 1 quả'}</span>
        </span>
        <span class="ball-qty tnum"${poke ? ' aria-label="Vĩnh viễn"' : ''}>${poke ? '∞' : `×${fmtNum(have)}`}</span>
        <button type="button" class="ball-pick" data-ball-pick="${b.id}" aria-pressed="${on}"${on || empty ? ' disabled' : ''}>${on ? 'Đang chọn' : empty ? 'Đã hết' : 'Chọn'}</button>
      </li>`;
      }).join('')}
      <li class="ball-row${rndOn ? ' is-on' : ''}">
        <span class="ball-rnd-ico" aria-hidden="true">🎲</span>
        <span class="ball-info">
          <b>Bóng ngẫu nhiên</b>
          <span>Tự ném ngẫu nhiên từ các loại bóng bạn đang có</span>
        </span>
        <span class="ball-qty tnum" aria-label="Ngẫu nhiên">?</span>
        <button type="button" class="ball-pick" data-ball-pick="random" aria-pressed="${rndOn}"${rndOn ? ' disabled' : ''}>${rndOn ? 'Đang chọn' : 'Chọn'}</button>
      </li>
    </ul>
    <p class="ball-msg${ballSave.ok ? ' is-ok' : ''}" role="status">${esc(ballSave.draft ? 'Đang lưu…' : ballSave.msg)}</p>`;
}

async function craftRocketMachine(serumId) {
  const rx = ROCKET_SHADOW?.getByRef?.(serumId);
  if (!rx || rocketUi.busy || !sb || !myId) return;
  if (rocketSerumCount(rx.serumId) < 10) return;
  rocketUi.busy = true;
  Object.assign(rocketUi, { msg: `Đang ghép ${rx.machineName}…`, ok: false });
  refreshBag();
  try {
    await walletActionQueue;
    const { data, error } = await sb.rpc('craft_rocket_machine', { p_dex: rx.serumId });
    if (error) throw error;
    if (lastProfile) {
      if (!lastProfile.rocketSerums) lastProfile.rocketSerums = {};
      if (!lastProfile.rocketMachines) lastProfile.rocketMachines = {};
      const left = Math.max(0, rocketSerumCount(rx.serumId) - 10);
      if (left > 0) lastProfile.rocketSerums[rx.serumId] = left;
      else delete lastProfile.rocketSerums[rx.serumId];
      lastProfile.rocketMachines[rx.serumId] = rocketMachineCount(rx.serumId) + 1;
    }
    Object.assign(rocketUi, { msg: data?.message || `Đã ghép thành công 1 ${rx.machineName}!`, ok: true });
  } catch (err) {
    const missing = err && (err.code === 'PGRST202' || /craft_rocket_machine/.test(err.message || ''));
    Object.assign(rocketUi, { msg: missing ? 'Chức năng ghép Cỗ máy chưa được chạy SQL trên máy chủ.' : errText(err), ok: false });
  } finally {
    rocketUi.busy = false;
    refreshBag();
    if (myId) void loadProfile(myId, { force: true }).then(() => refreshBag());
  }
}

async function useRocketMachineOnMon(serumId, monUid) {
  const rx = ROCKET_SHADOW?.getByRef?.(serumId);
  if (!rx || rocketUi.busy || !sb || !myId) return;
  const mon = [...(lastProfile?.team || []), ...(lastProfile?.box || [])].find((m) => m && m.uid === monUid);
  if (!mon) return;
  const okAsk = await askConfirm({
    img: rx.thumb,
    title: `Tiêm ${rx.machineName}?`,
    rows: [
      ['Pokémon', `${mon.name} (Lv.${n0(mon.level)})`],
      ['Biến thành', `${rx.nameVi} (Vĩnh viễn)`],
      ['Giữ nguyên', 'Level, EXP, Sao trùng sinh, Bí kíp'],
      ['Tiêu hao', `1 ${rx.machineName}`],
    ],
    note: 'Biến đổi không thể hoàn tác và không thể Tiến hóa Mega sau khi hóa Rocket Shadow.',
    ok: 'Tiêm ngay',
  });
  if (!okAsk) return;
  rocketUi.busy = true;
  Object.assign(rocketUi, { msg: `Đang tiêm ${rx.machineName} cho ${mon.name}…`, ok: false });
  renderBagDialog();
  try {
    await walletActionQueue;
    const { data, error } = await sb.rpc('use_rocket_machine', { p_dex: rx.serumId, p_mon_uid: monUid });
    if (error) throw error;
    if (lastProfile) {
      if (!lastProfile.rocketMachines) lastProfile.rocketMachines = {};
      const leftM = Math.max(0, rocketMachineCount(rx.serumId) - 1);
      if (leftM > 0) lastProfile.rocketMachines[rx.serumId] = leftM;
      else delete lastProfile.rocketMachines[rx.serumId];
      mon.formKey = rx.formKey;
      mon.name = rx.nameVi;
      mon.megaForms = [];
      mon.preferredMegaKey = null;
      mon.evoChain = [];
    }
    Object.assign(rocketUi, { msg: data?.message || `Tiêm thành công! ${rx.baseName} đã hóa thành ${rx.nameVi}!`, ok: true });
    $('bagDialog')?.close();
    refreshBag();
  } catch (err) {
    const missing = err && (err.code === 'PGRST202' || /use_rocket_machine/.test(err.message || ''));
    Object.assign(rocketUi, { msg: missing ? 'Chức năng tiêm Cỗ máy chưa được chạy SQL trên máy chủ.' : errText(err), ok: false });
    renderBagDialog();
  } finally {
    rocketUi.busy = false;
    if (myId) void loadProfile(myId, { force: true }).then(() => refreshBag());
  }
}

function renderRocketBag() {
  const host = $('bagRocket');
  if (!host) return;
  const list = ROCKET_SHADOW?.ITEMS || [];
  const need = Number(ROCKET_SHADOW?.SERUMS_PER_MACHINE) || 10;
  const machinesOwned = list.filter((rx) => rocketMachineCount(rx.serumId) > 0);
  host.innerHTML = `
    <p class="rx-bag-msg${rocketUi.ok ? ' is-ok' : ''}" role="status">${esc(rocketUi.msg || '')}</p>
    <section>
      <div class="rx-bag-sec-head">
        <h3>⚙️ Cỗ máy huyết thanh</h3>
        <small>Tiêu hao · 1 máy biến 1 Pokémon thường thành Rocket</small>
      </div>
      ${machinesOwned.length ? `
        <div class="rx-bag-grid">
          ${machinesOwned.map((rx) => {
            const cnt = rocketMachineCount(rx.serumId);
            return `
              <article class="rx-card is-ready">
                <div class="rx-card-top">
                  <span class="rx-card-art">
                    <img class="rx-main-ico" src="${esc(rx.machineIcon)}" alt="">
                    <img class="rx-mini-mon" src="${esc(rx.thumb)}" alt="">
                  </span>
                  <div class="rx-card-info">
                    <span class="rx-card-code">${esc(rx.code)} · ×${fmtNum(cnt)}</span>
                    <strong class="rx-card-name">${esc(rx.machineName)}</strong>
                    <span class="rx-card-sub">Dành cho ${esc(rx.baseName)} thường</span>
                  </div>
                </div>
                <div class="rx-card-actions">
                  <button type="button" class="rx-btn-use" data-rx-use="${esc(rx.serumId)}"${rocketUi.busy ? ' disabled' : ''}>Sử dụng</button>
                </div>
              </article>`;
          }).join('')}
        </div>` : '<p class="rx-empty-note">Chưa có Cỗ máy huyết thanh nào. Sưu tầm đủ <b>10 ống cùng loài</b> bên dưới rồi bấm <b>Ghép Cỗ Máy</b>.</p>'}
    </section>
    <section>
      <div class="rx-bag-sec-head">
        <h3>🧪 Mảnh ống huyết thanh</h3>
        <small>Giữ dư thoải mái · Có thể đăng bán lẻ trên Chợ</small>
      </div>
      <div class="rx-bag-grid">
        ${list.map((rx) => {
          const cnt = rocketSerumCount(rx.serumId);
          const pct = Math.min(100, (cnt / need) * 100);
          const ready = cnt >= need;
          return `
            <article class="rx-card${ready ? ' is-ready' : (cnt === 0 ? ' is-empty' : '')}">
              <div class="rx-card-top">
                <span class="rx-card-art">
                  <img class="rx-main-ico" src="${esc(rx.serumIcon)}" alt="">
                  <img class="rx-mini-mon" src="${esc(rx.thumb)}" alt="">
                </span>
                <div class="rx-card-info">
                  <span class="rx-card-code">${esc(rx.code)} · ${esc(rx.baseName)}</span>
                  <strong class="rx-card-name">${esc(rx.serumName)}</strong>
                  <span class="rx-card-sub">${esc(rx.trainerName)}</span>
                </div>
              </div>
              <div class="rx-card-prog">
                <span class="rx-card-bar"><i style="width:${pct.toFixed(1)}%"></i></span>
                <span class="rx-card-qty tnum">${fmtNum(cnt)} / ${need}</span>
              </div>
              <div class="rx-card-actions">
                <button type="button" class="rx-btn-craft" data-rx-craft="${esc(rx.serumId)}"${!ready || rocketUi.busy ? ' disabled' : ''}>Ghép máy (${need})</button>
                <button type="button" class="rx-btn-sell" data-rx-sell="${esc(rx.serumId)}"${cnt < 1 || rocketUi.busy ? ' disabled' : ''}>Bán</button>
              </div>
            </article>`;
        }).join('')}
      </div>
    </section>`;
}

function renderRocketEvent(profile = lastProfile) {
  const list = ROCKET_SHADOW?.ITEMS || [];
  if (!list.length) return;
  const need = Number(ROCKET_SHADOW?.SERUMS_PER_MACHINE) || 10;
  const serumsMap = profile?.rocketSerums && typeof profile.rocketSerums === 'object' ? profile.rocketSerums : {};
  const machinesMap = profile?.rocketMachines && typeof profile.rocketMachines === 'object' ? profile.rocketMachines : {};
  const getSerum = (id) => Math.max(0, n0(serumsMap[String(id)]));
  const getMachine = (id) => Math.max(0, n0(machinesMap[String(id)]));

  let totalSerums = 0;
  let totalMachines = 0;
  let craftable = 0;
  for (const rx of list) {
    const s = getSerum(rx.serumId);
    const m = getMachine(rx.serumId);
    totalSerums += s;
    totalMachines += m;
    if (s >= need) craftable += 1;
  }

  const bannerProg = $('rocketBannerProgress');
  if (bannerProg) {
    bannerProg.textContent = craftable > 0 ? `${craftable} loài đủ ghép máy` : totalSerums > 0 ? `${fmtNum(totalSerums)} ống` : '10 mẫu vật';
  }
  if ($('rocketTotalSerums')) $('rocketTotalSerums').textContent = `${fmtNum(totalSerums)} ống`;
  if ($('rocketTotalMachines')) $('rocketTotalMachines').textContent = `${fmtNum(totalMachines)} máy`;
  if ($('rocketReadySummary')) $('rocketReadySummary').textContent = `${craftable}/${list.length} loài`;
  const modalMsg = $('rocketModalMsg');
  if (modalMsg) {
    modalMsg.textContent = rocketUi.msg || '';
    modalMsg.classList.toggle('is-ok', Boolean(rocketUi.ok));
  }

  const host = $('rocketShowcase');
  if (!host) return;
  if (!host.dataset.rxReady) {
    host.innerHTML = list.map((rx) => `<article class="rx-ev-card" data-rx-card="${rx.dexId}">
      <div class="rx-ev-top"><span class="rx-ev-code">${esc(rx.code)}</span><span class="rx-ev-machines">PROJECT RX</span></div>
      <div class="rx-model" data-rx-model="${rx.dexId}" data-render-state="waiting" tabindex="0" role="img" aria-label="${esc(rx.nameVi)} 3D. Kéo ngang hoặc dùng phím mũi tên để xoay.">
        <img src="${esc(rx.thumb)}" alt="" loading="lazy" width="240" height="150">
        <span class="rx-model-loading">Đang tải 3D…</span>
      </div>
      <div class="rx-ev-info">
        <h3 title="${esc(rx.nameVi)}">${esc(rx.nameVi)}</h3>
        <span class="rx-ev-serum-name" title="${esc(rx.serumName)}">${esc(rx.serumName)}</span>
        <div class="rx-ev-serum-box">
          <div class="rx-ev-serum-row"><img src="${esc(rx.serumIcon)}" alt="" width="17" height="17"><strong class="rx-ev-serum-qty tnum">0 / ${need}</strong></div>
          <small>ống huyết thanh</small>
          <span class="rx-ev-prog"><i style="width:0%"></i></span>
        </div>
      </div>
      <div class="rx-ev-actions">
        <button type="button" class="rx-ev-craft" data-rx-craft="${esc(rx.serumId)}" disabled>Thiếu ${need} ống</button>
        <button type="button" class="rx-ev-use" data-rx-use="${esc(rx.serumId)}" hidden>Dùng máy</button>
      </div>
    </article>`).join('');
    host.dataset.rxReady = 'rocket-shadow';
    void import('./christmas-3d.js?v=20261220rx3d2').then(module => module.mountRocketModels(host, list)).catch(() => {
      host.querySelectorAll('.rx-model-loading').forEach(el => { el.textContent = 'Xem ảnh Pokémon'; });
    });
  }

  for (const rx of list) {
    const card = host.querySelector(`[data-rx-card="${rx.dexId}"]`);
    if (!card) continue;
    const s = getSerum(rx.serumId);
    const m = getMachine(rx.serumId);
    const ready = s >= need;
    const pct = Math.min(100, (s / need) * 100);
    card.classList.toggle('is-ready', ready);
    card.classList.toggle('has-machine', m > 0);
    const machEl = card.querySelector('.rx-ev-machines');
    if (machEl) machEl.textContent = m > 0 ? `⚙ ×${fmtNum(m)} máy` : 'PROJECT RX';
    const qtyEl = card.querySelector('.rx-ev-serum-qty');
    if (qtyEl) qtyEl.textContent = `${fmtNum(s)} / ${need}`;
    const barEl = card.querySelector('.rx-ev-prog > i');
    if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;
    const craftBtn = card.querySelector('.rx-ev-craft');
    if (craftBtn) {
      craftBtn.disabled = !ready || rocketUi.busy;
      craftBtn.textContent = rocketUi.busy && ready ? 'Đang ghép…' : (ready ? `Ghép máy (${need})` : `Thiếu ${need - s} ống`);
    }
    const useBtn = card.querySelector('.rx-ev-use');
    if (useBtn) {
      useBtn.hidden = m < 1;
      useBtn.disabled = rocketUi.busy;
      useBtn.textContent = `Dùng máy (×${fmtNum(m)})`;
    }
  }
}

function refreshBag() {
  const owned = BAG_ITEMS.filter((it) => bagCount(it) > 0);
  const itemTotal = owned.reduce((s, it) => s + bagCount(it), 0);
  const ballTotal = BALLS.reduce((s, b) => s + ballCount(b.id), 0);
  const rocketTotal = (ROCKET_SHADOW?.ITEMS || []).reduce((s, rx) => s + rocketSerumCount(rx.serumId) + rocketMachineCount(rx.serumId), 0);
  const grid = $('bagGrid');
  if (grid && !$('tabBag').hidden) {
    $('bagBallCount').textContent = fmtNum(ballTotal);
    $('bagItemCount').textContent = fmtNum(itemTotal);
    if ($('bagRocketCount')) $('bagRocketCount').textContent = fmtNum(rocketTotal);
    document.querySelectorAll('[data-bag-view]').forEach((b) => {
      b.classList.toggle('on', b.dataset.bagView === bagView);
      b.setAttribute('aria-selected', String(b.dataset.bagView === bagView));
    });
    $('bagBalls').hidden = bagView !== 'ball';
    grid.hidden = bagView !== 'item';
    if ($('bagRocket')) $('bagRocket').hidden = bagView !== 'rocket';
    renderBallList();
    if (bagView === 'rocket') renderRocketBag();
    grid.classList.toggle('is-empty', !owned.length);
    grid.innerHTML = owned.length ? owned.map((it) => `
      <button type="button" class="shop-card tone-${it.tone}" data-bag-item="${it.id}" aria-haspopup="dialog">
        <span class="shop-tag">${esc(it.tag)}</span>
        <span class="shop-art" aria-hidden="true"><span class="shop-art-halo"></span><span class="shop-art-ring"></span>${shopArtHtml(it)}</span>
        <span class="shop-name">${esc(it.name)}</span>
        <span class="bag-count tnum">×${fmtNum(bagCount(it))}</span>
      </button>`).join('') : `
      <div class="bag-empty">
        <strong>Chưa có vật phẩm nào</strong>
        <p>Đồ mua ở Cửa hàng và quà bạn nhận được sẽ nằm ở đây.</p>
        <button type="button" class="primary" data-bag-shop>Vào Cửa hàng</button>
      </div>`;
  }
  if ($('bagDialog')?.open) renderBagDialog();
  renderRocketEvent(lastProfile);
}

function renderBagDialog() {
  const host = $('bagDetail');
  if (host && String(bagOpenId || '').startsWith('rocket_machine:')) {
    const sid = String(bagOpenId).slice('rocket_machine:'.length);
    const rx = ROCKET_SHADOW?.getByRef?.(sid);
    if (!rx) return;
    const have = rocketMachineCount(rx.serumId);
    const allMons = [...(lastProfile?.team || []), ...(lastProfile?.box || [])].filter(Boolean);
    const eligible = have > 0 ? allMons.filter((m) => Number(m.dexId) === rx.dexId && !m.formKey && !m.isShiny) : [];
    const blockedCount = have > 0 ? allMons.filter((m) => Number(m.dexId) === rx.dexId && (m.formKey || m.isShiny)).length : 0;
    host.innerHTML = `
      <div class="sid tone-rocket">
        <button type="button" class="sid-close" data-bag-close aria-label="Đóng">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
        <div class="sid-hero">
          <span class="shop-art sid-art" aria-hidden="true"><span class="shop-art-halo"></span><span class="shop-art-ring"></span>${shopArtHtml({ img: rx.machineIcon })}</span>
          <div class="sid-hero-text">
            <span class="shop-tag">${esc(rx.code)} · Project RX</span>
            <h2 class="sid-name">${esc(rx.machineName)}</h2>
            <span class="sid-owned">Đang có: <b class="tnum">${fmtNum(have)}</b> máy</span>
          </div>
        </div>
        <p class="sid-desc">Biến đổi vĩnh viễn 1 <b>${esc(rx.baseName)} thường</b> thành <b>${esc(rx.nameVi)}</b>. Giữ nguyên Level, EXP, Sao trùng sinh và Bí kíp. Không áp dụng cho Pokémon Shiny; sau khi hóa không thể Tiến hóa Mega.</p>
        ${rocketUi.msg ? `<p class="rx-bag-msg${rocketUi.ok ? ' is-ok' : ''}" role="status">${esc(rocketUi.msg)}</p>` : ''}
        ${have > 0 ? `
          <div class="bag-pick">Chọn ${esc(rx.baseName)} thường để cho vào máy</div>
          ${eligible.length ? `<div class="bag-mons">${eligible.map((m) => `
            <button type="button" class="mkt-cell" data-bag-rx-mon="${esc(m.uid)}" data-bag-rx-sid="${esc(rx.serumId)}"${rocketUi.busy ? ' disabled' : ''}>
              <img ${monArt(m)} alt="" loading="lazy">
              <b>${esc(m.name)}</b>
              <span class="mkt-cell-sub">Lv.${n0(m.level)}${n0(m.stars) ? ` · ★${n0(m.stars)}` : ''}</span>
            </button>`).join('')}</div>`
            : `<p class="sid-note">Bạn chưa có <b>${esc(rx.baseName)} thường</b> nào hợp lệ trong Túi hoặc Box.${blockedCount ? ` (${blockedCount} con Shiny hoặc đã ở dạng đặc biệt đã bị ẩn để bảo vệ.)` : ''}</p>`}
        ` : '<p class="sid-note">Bạn đã hết cỗ máy này.</p>'}
      </div>`;
    return;
  }
  const it = BAG_ITEMS.find((x) => x.id === bagOpenId);
  if (!host || !it) return;
  const have = bagCount(it);
  const use = MON_ITEMS[it.id];
  const pickMon = have > 0 && (use || it.id === 'move_relearn');
  const mons = pickMon ? [...(lastProfile?.team || []), ...(lastProfile?.box || [])].filter(Boolean) : [];
  const top = host.querySelector('.bag-mons')?.scrollTop || 0;
  host.innerHTML = `
    <div class="sid tone-${it.tone}">
      <button type="button" class="sid-close" data-bag-close aria-label="Đóng">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <div class="sid-hero">
        <span class="shop-art sid-art" aria-hidden="true"><span class="shop-art-halo"></span><span class="shop-art-ring"></span>${shopArtHtml(it)}</span>
        <div class="sid-hero-text">
          <span class="shop-tag">${esc(it.tag)}</span>
          <h2 class="sid-name">${esc(it.name)}</h2>
          <span class="sid-owned">Đang có: <b class="tnum">${fmtNum(have)}</b></span>
        </div>
      </div>
      <p class="sid-desc">${esc(it.desc)}</p>
      ${use && itemUse.msg && itemUse.item === it.id ? `<p class="d-item-msg is-${esc(itemUse.tone || 'wait')}" role="status">${esc(itemUse.msg)}</p>${itemUseExpHtml()}` : ''}
      ${pickMon ? `
        <div class="bag-pick">Chọn Pokémon để dùng</div>
        ${mons.length ? `<div class="bag-mons">${mons.map((m) => {
          const maxed = Boolean(use?.exp) && n0(m.level) >= 100;
          return `<button type="button" class="mkt-cell${m.isShiny ? ' is-rare' : ''}" data-bag-mon="${esc(m.uid)}"${maxed || itemUse.busy ? ' disabled' : ''}>
            <img ${monArt(m)} alt="" loading="lazy"><b>${esc(m.name)}</b><span class="mkt-cell-sub">${maxed ? 'Đã Lv.100' : `Lv.${n0(m.level)}`}</span></button>`;
        }).join('')}</div>` : '<p class="sid-note">Bạn chưa có Pokémon nào.</p>'}` : ''}
      ${it.id === 'bikip_chest' && have > 0 ? '<div class="sid-actions"><button type="button" class="sid-buy" data-bag-chest>Mở rương</button></div>' : ''}
    </div>`;
  const list = host.querySelector('.bag-mons');
  if (list) list.scrollTop = top;
}

function openBagItem(id) {
  bagOpenId = id;
  if (!itemUse.busy) Object.assign(itemUse, { msg: '', tone: '' });
  renderBagDialog();
  if (!$('bagDialog').open) $('bagDialog').showModal();
}

$('tabBag')?.addEventListener('click', (e) => {
  const v = e.target.closest('[data-bag-view]');
  if (v) { bagView = v.dataset.bagView; refreshBag(); return; }
  const pick = e.target.closest('[data-ball-pick]')?.dataset.ballPick;
  if (pick) { void saveBallPick(pick); return; }
  const craftSid = e.target.closest('[data-rx-craft]')?.dataset.rxCraft;
  if (craftSid) { void craftRocketMachine(craftSid); return; }
  const useSid = e.target.closest('[data-rx-use]')?.dataset.rxUse;
  if (useSid) {
    Object.assign(rocketUi, { msg: '', ok: false });
    openBagItem(`rocket_machine:${useSid}`);
    return;
  }
  const sellSid = e.target.closest('[data-rx-sell]')?.dataset.rxSell;
  if (sellSid) {
    openMarketDialog('rocket_serum');
    marketState.tab = 'sell';
    marketState.selectedKey = String(sellSid);
    renderMarketDialog();
  }
});

$('bagGrid')?.addEventListener('click', (e) => {
  if (e.target.closest('[data-bag-shop]')) { switchProfileTab('shop'); return; }
  const b = e.target.closest('[data-bag-item]');
  if (b) openBagItem(b.dataset.bagItem);
});

$('bagDialog')?.addEventListener('click', (e) => {
  if (e.target === $('bagDialog') || e.target.closest('[data-bag-close]')) { $('bagDialog').close(); return; }
  if (e.target.closest('[data-bag-chest]')) {
    $('bagDialog').close();
    openChestDialog();
    void openRealChest();
    return;
  }
  const rxMon = e.target.closest('[data-bag-rx-mon]');
  if (rxMon) {
    void useRocketMachineOnMon(rxMon.dataset.bagRxSid, rxMon.dataset.bagRxMon);
    return;
  }
  const b = e.target.closest('[data-bag-mon]');
  if (!b) return;
  const uid = b.dataset.bagMon;
  if (bagOpenId === 'move_relearn') {
    $('bagDialog').close();
    openDetail(uid, (lastProfile?.team || []).some((m) => m?.uid === uid) ? 'team' : 'box');
    Object.assign(moveSwap, { uid, open: true, from: null, to: null, msg: '', tone: '' });
    renderDetail();
    $('monDialog').querySelector('.d-moves-sec')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  void useItemOnMon(bagOpenId, uid);
});

// ---- Điểm danh theo sự kiện: quà và ngày do máy chủ quyết định (supabase/portal-checkin.sql), web chỉ hiển thị.
// Sự kiện nối tiếp nhau; web tự chuyển theo ngày của máy chủ. `wide` = ô ngang (cả hàng trên điện thoại).
const CHECKIN_EVENTS = [
{ id: 'noel', title: 'Điểm Danh Giáng Sinh', days: [
  { day: '2026-12-16', tag: 'Ball', img: 'ultra-ball.svg', name: 'Ultra Ball', qty: 1 },
  { day: '2026-12-17', tag: 'Nâng cấp', img: 'exp-candy-s.webp', name: 'Kẹo EXP Nhỏ', sub: '+1.000 EXP', qty: 1 },
  { day: '2026-12-18', tag: 'Tính cách', img: 'nature-stone.webp', name: 'Đá Đổi Tính Cách', qty: 1, short: 'Đá Tính Cách' },
  { day: '2026-12-19', tag: 'Bí kíp', img: 'bikip-shard.webp', name: 'Mảnh Bí Kíp', sub: 'Ngẫu nhiên', qty: 1 },
  { day: '2026-12-20', tag: 'Mốc giữa', big: true, img: 'premier-ball.svg', name: 'Premier Ball', qty: 1 },
  { day: '2026-12-21', tag: 'Nâng cấp', img: 'exp-candy-s.webp', name: 'Kẹo EXP Nhỏ', sub: '+1.000 EXP', qty: 1 },
  { day: '2026-12-22', tag: 'Ball', img: 'ultra-ball.svg', name: 'Ultra Ball', qty: 2 },
  { day: '2026-12-23', tag: 'Chiến thuật', img: 'move-card.webp', name: 'Thẻ Đổi Chiêu Thức', qty: 1, short: 'Thẻ Đổi Chiêu' },
  { day: '2026-12-24', tag: 'Bí kíp', img: 'bikip-shard.webp', name: 'Mảnh Bí Kíp', sub: 'Ngẫu nhiên', qty: 1 },
  { day: '2026-12-25', tag: 'Mốc chốt', big: true, wide: true, img: 'bikip-chest.webp', extra: 'premier-ball.svg', name: 'Rương Mảnh Bí Kíp', sub: '+ 1 Premier Ball', qty: 1, short: 'Rương Bí Kíp' },
] },
// Tới hết 31/12 là "Tạm Biệt Năm Cũ 2026", từ 01/01 đổi thành "Chào Năm Mới 2027" (banner đổi theo cùng mốc ở initEventBanner).
{ id: 'newyear', title: 'Chào Năm Mới 2027', before: { day: '2027-01-01', title: 'Tạm Biệt Năm Cũ 2026' }, days: [
  { day: '2026-12-26', tag: 'Nâng cấp', img: 'exp-candy-s.webp', name: 'Kẹo EXP Nhỏ', sub: '+1.000 EXP', qty: 1 },
  { day: '2026-12-27', tag: 'Ball', img: 'ultra-ball.svg', name: 'Ultra Ball', qty: 2 },
  { day: '2026-12-28', tag: 'Tính cách', img: 'nature-stone.webp', name: 'Đá Đổi Tính Cách', qty: 1, short: 'Đá Tính Cách' },
  { day: '2026-12-29', tag: 'Bí kíp', img: 'bikip-shard.webp', name: 'Mảnh Bí Kíp', sub: 'Ngẫu nhiên', qty: 1 },
  { day: '2026-12-30', tag: 'Chiến thuật', img: 'move-card.webp', name: 'Thẻ Đổi Chiêu Thức', qty: 1, short: 'Thẻ Đổi Chiêu' },
  { day: '2026-12-31', tag: 'Cuối năm', big: true, img: 'premier-ball.svg', name: 'Premier Ball', qty: 2 },
  { day: '2027-01-01', tag: 'Năm mới', big: true, wide: true, img: 'bikip-chest.webp', extra: 'premier-ball.svg', name: 'Rương Mảnh Bí Kíp', sub: '+ 1 Premier Ball', qty: 1, short: 'Rương Bí Kíp' },
  { day: '2027-01-02', tag: 'Ball', img: 'ultra-ball.svg', name: 'Ultra Ball', qty: 2 },
  { day: '2027-01-03', tag: 'Tính cách', img: 'nature-stone.webp', name: 'Đá Đổi Tính Cách', qty: 1, short: 'Đá Tính Cách' },
  { day: '2027-01-04', tag: 'Bí kíp', img: 'bikip-shard.webp', name: 'Mảnh Bí Kíp', sub: 'Ngẫu nhiên', qty: 1 },
  { day: '2027-01-05', tag: 'Mốc chốt', big: true, wide: true, img: 'exp-candy-l.webp', extra: 'premier-ball.svg', name: 'Kẹo EXP Lớn', sub: '+10.000 EXP + 1 Premier Ball', qty: 1 },
] },
];
const checkin = { id: '', today: '', claimed: [], loaded: false, busy: false, msg: '', ok: false };
const vnToday = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const ddmm = (day) => `${day.slice(8)}/${day.slice(5, 7)}`;
// Sự kiện đang hiện: sự kiện đầu tiên chưa hết hạn theo ngày máy chủ (chưa tải xong thì theo giao diện trang).
const checkinEvent = () => (checkin.loaded ? CHECKIN_EVENTS.find((ev) => checkin.today <= ev.days.at(-1).day) : CHECKIN_EVENTS.find((ev) => ev.id === window.PKM_CHECKIN_EVENT)) || CHECKIN_EVENTS.at(-1);
const checkinToday = () => (checkin.loaded ? checkinEvent().days.find((x) => x.day === checkin.today) || null : null);
const canCheckin = () => Boolean(checkinToday()) && !checkin.claimed.includes(checkin.today);

async function loadCheckin() {
  if (!window.PKM_EVENT_ON || !myId) return;
  const id = myId;
  if (checkin.id !== id) Object.assign(checkin, { id, today: '', claimed: [], loaded: false, msg: '', ok: false });
  const { data, error } = await sb.rpc('checkin_status');
  if (id !== myId) return;
  if (error) {
    const missing = error.code === 'PGRST202' || /checkin_status/.test(error.message || '');
    Object.assign(checkin, { ok: false, msg: missing ? 'Điểm danh chưa mở trên máy chủ.' : errText(error) });
  } else {
    if (!checkin.loaded) checkin.msg = '';
    Object.assign(checkin, { today: String(data?.today || ''), claimed: Array.isArray(data?.claimed) ? data.claimed : [], loaded: true });
  }
  refreshCheckin();
}

function refreshCheckin() {
  const due = canCheckin();
  document.querySelectorAll('[data-ck-dot], [data-ck-go]').forEach((el) => { el.hidden = !due; });
  if ($('checkinDialog')?.open) renderCheckin();
}

function renderCheckin() {
  const ev = checkinEvent();
  const title = ev.before && (checkin.today || vnToday()) < ev.before.day ? ev.before.title : ev.title;
  const claimed = ev.days.filter((x) => checkin.claimed.includes(x.day)).length;
  const cur = checkinToday();
  const ready = canCheckin();
  const label = checkin.busy ? 'Đang nhận quà…'
    : ready ? `Nhận ${cur.name} ×${cur.qty}`
      : cur ? 'Hôm nay đã điểm danh'
        : !checkin.loaded ? (checkin.msg ? 'Chưa điểm danh được' : 'Đang tải…')
          : checkin.today < ev.days[0].day ? `Bắt đầu từ ${ddmm(ev.days[0].day)}` : 'Sự kiện đã kết thúc';
  const top = $('checkinDialog').scrollTop;
  $('checkinDialog').dataset.ev = ev.id;
  $('checkinDialog').setAttribute('aria-label', title);
  $('checkinDetail').innerHTML = `
    <div class="ck-head">
      <div>
        <h2>${esc(title)}</h2>
        <p>Mỗi ngày 1 lần, không nhận bù · Đã nhận <b class="tnum">${claimed}/${ev.days.length}</b></p>
      </div>
      <button type="button" class="ghost btn-sm" data-ck-close aria-label="Đóng">✕</button>
    </div>
    <div class="ck-grid">
      ${ev.days.map((x) => {
        const done = checkin.claimed.includes(x.day);
        const isToday = checkin.loaded && x.day === checkin.today;
        const missed = checkin.loaded && !done && x.day < checkin.today;
        const state = done ? 'is-done' : isToday ? 'is-today' : missed ? 'is-missed' : '';
        return `
        <div class="ck-card ${x.big ? 'is-big' : ''} ${x.wide ? 'is-wide' : ''} ${state}" title="${esc([x.name, x.sub].filter(Boolean).join(' · '))}"${isToday && !done ? ' data-ck-claim' : ''}>
          <span class="ck-day tnum">${ddmm(x.day)}</span>
          <span class="ck-art" aria-hidden="true">
            ${x.qty > 1 ? `<img class="is-pair" src="assets/shop/${x.img}" alt="">` : ''}
            <img src="assets/shop/${x.img}" alt="">
            ${x.extra ? `<img class="is-extra" src="assets/shop/${x.extra}" alt="">` : ''}
          </span>
          <b class="ck-name">${esc(x.short || x.name)}</b>
          ${x.big && x.sub ? `<span class="ck-sub">${esc(x.sub)}</span>` : ''}
          <span class="ck-qty tnum">×${x.qty}</span>
          ${done ? '<span class="ck-stamp">✓ Đã nhận</span>' : missed ? '<span class="ck-stamp is-miss">Đã lỡ</span>' : ''}
        </div>`;
      }).join('')}
    </div>
    ${checkin.msg ? `<p class="ck-msg${checkin.ok ? ' is-ok' : ''}" role="status">${esc(checkin.msg)}</p>` : ''}
    <div class="ck-actions">
      <button type="button" class="ck-claim" data-ck-claim${ready && !checkin.busy ? '' : ' disabled'}>${esc(label)}</button>
      <button type="button" class="ghost" data-ck-bag>Túi đồ</button>
    </div>`;
  $('checkinDialog').scrollTop = top;
}

async function claimCheckin() {
  if (checkin.busy || !canCheckin()) return;
  Object.assign(checkin, { busy: true, msg: '', ok: false });
  renderCheckin();
  try {
    const { data, error } = await sb.rpc('checkin_claim');
    if (error) throw error;
    if (checkin.today && !checkin.claimed.includes(checkin.today)) {
      checkin.claimed = [...checkin.claimed, checkin.today];
    }
    Object.assign(checkin, { ok: true, msg: data?.message || 'Điểm danh thành công!' });
  } catch (err) {
    Object.assign(checkin, { ok: false, msg: errText(err) });
  } finally {
    checkin.busy = false;
    refreshCheckin();
    $('checkinDetail').querySelector('.ck-msg')?.scrollIntoView({ block: 'nearest' });
    void Promise.all([loadCheckin(), loadWallet(), myId ? loadProfile(myId, { force: true }) : null]);
  }
}

document.querySelectorAll('[data-open-checkin]').forEach((b) => b.addEventListener('click', () => {
  checkin.msg = '';
  renderCheckin();
  if (!$('checkinDialog').open) $('checkinDialog').showModal();
  void loadCheckin();
}));
$('checkinDialog')?.addEventListener('click', (e) => {
  if (e.target === $('checkinDialog') || e.target.closest('[data-ck-close]')) $('checkinDialog').close();
  else if (e.target.closest('[data-ck-claim]')) void claimCheckin();
  else if (e.target.closest('[data-ck-bag]')) { $('checkinDialog').close(); switchProfileTab('bag'); }
});

// ---- Thông báo & quà tặng: chủ dự án gửi từ trang quản trị (supabase/portal-notices.sql). Chuông ở thanh trên cùng
// rung + kêu khi có tin chưa xem; quà do máy chủ trao, mỗi người 1 lần.
const notice = { id: '', rows: [], busy: 0, msg: {}, seen: new Set(), fresh: new Set(), rung: 0, at: 0, tipSeen: 0, tipRung: 0, tipFresh: false };
let noticePingTimer = 0;
let noticePopTimer = 0;
let noticeAudio = null;
let noticeSound = null;
const NOTICE_MUTE_KEY = 'pkm_notice_mute';
// Nút dẫn đường trong thông báo → bấm hộ đúng nút có sẵn trên web. Mục đang tắt (hết sự kiện) thì không hiện nút.
const NOTICE_LINKS = {
  checkin: ['Điểm danh', '[data-open-checkin]'],
  shop: ['Cửa hàng', '[data-go-tab="shop"][data-go-shop-cat="all"]'],
  market: ['Chợ', '[data-go-tab="shop"][data-go-shop-cat="markets"]'],
  bag: ['Túi đồ', '[data-go-tab="bag"]'],
  team: ['Đội hình', '[data-go-tab="team"]'],
  bikip: ['Bí kíp', '[data-go-tab="bikip"]'],
  board: ['Xếp hạng', '[data-go-tab="board"]'],
  champions: ['Giải Champions', '[data-open-champions]'],
  challenge: ['Thách đấu', '[data-open-challenge]'],
  research: ['Nghiên cứu', '#hubLab'],
  topup: ['Quyên góp', '[data-go-tab="topup"]'],
  guide: ['Hướng dẫn', '[data-go-cx="guide"]'],
};
const storeGet = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const storeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
const noticeUnread = () => notice.rows.filter((r) => !r.read);
const noticeGifts = () => notice.rows.filter((r) => r.gift && !r.claimed);

// "Có thể bạn chưa biết": mẹo chơi trong tips.js, cứ 3 giờ tự đổi sang mẹo kế tiếp, mọi người thấy cùng một mẹo.
// Không gọi máy chủ: mẹo tính theo giờ, "đã xem" nhớ trên máy người chơi. Có mẹo mới thì chuông rung + bong bóng, không kêu.
const TIP_MS = 3 * 3600e3;
const TIP_START = Date.parse('2026-12-29T00:00:00+07:00');
const TIP_CX = { moves: 'Tra chiêu thức', abilities: 'Tra Đặc tính', types: 'Xem bảng khắc hệ', pokedex: 'Mở Pokédex' };

function currentTip() {
  const tips = window.PKM_TIPS || [];
  if (!tips.length) return null;
  const slot = Math.floor((Date.now() - TIP_START) / TIP_MS);
  return { ...tips[((slot % tips.length) + tips.length) % tips.length], at: TIP_START + slot * TIP_MS };
}

// Đợi tải xong danh sách tin (notice.at) rồi mới báo mẹo, để bong bóng quà / tin thật được lên trước.
function unreadTip() {
  const tip = currentTip();
  return tip && notice.at && tip.at > Math.max(notice.tipSeen, n0(storeGet(`pkm_tip_seen_${notice.id}`))) ? tip : null;
}

function markTipRead() {
  const tip = unreadTip();
  if (!tip) return;
  notice.tipSeen = tip.at;
  notice.tipFresh = true;
  storeSet(`pkm_tip_seen_${notice.id}`, String(tip.at));
}

async function loadNotices() {
  const id = myId;
  if (!id) return;
  if (notice.id !== id) {
    Object.assign(notice, { id, rows: [], busy: 0, msg: {}, seen: new Set(), fresh: new Set(), rung: 0, at: 0, tipSeen: 0, tipRung: 0, tipFresh: false });
    refreshNotices(); // vừa đổi tài khoản: bỏ số đỏ của tài khoản trước
  }
  notice.at = Date.now();
  const { data, error } = await sb.rpc('notice_list');
  if (id !== myId || error) return; // máy chủ chưa cài portal-notices.sql → chuông không hiện
  notice.rows = (Array.isArray(data) ? data : []).map((r) => ({ ...r, read: r.read || notice.seen.has(r.id) }));
  $('noticeWrap').dataset.ready = '1';
  $('noticeWrap').hidden = $('viewProfile').hidden;
  refreshNotices();
}

// Có tin mới lúc web đang mở: tải lại, giãn ngẫu nhiên để mọi người không gọi máy chủ cùng 1 giây.
function pingNotices() {
  if (noticePingTimer) return;
  noticePingTimer = setTimeout(() => { noticePingTimer = 0; void loadNotices(); },
    Math.max(Math.random() * 3000, 10000 - (Date.now() - notice.at)));
}

function refreshNotices() {
  if ($('noticeDialog').open) {
    markNoticesRead();
    markTipRead();
    renderNotices();
  }
  const unread = noticeUnread();
  const tip = unreadTip();
  const fresh = unread.length + (tip ? 1 : 0);
  const todo = notice.rows.filter((r) => !r.read || (r.gift && !r.claimed)).length + (tip ? 1 : 0);
  $('noticeCount').hidden = !todo;
  $('noticeCount').textContent = todo > 9 ? '9+' : String(todo);
  $('noticeBell').classList.toggle('is-ring', fresh > 0);
  $('noticeBell').classList.toggle('is-gift', !fresh && noticeGifts().length > 0);
  const label = fresh ? `Thông báo: ${fresh} tin mới` : noticeGifts().length ? 'Thông báo: có quà chưa nhận' : 'Thông báo';
  $('noticeBell').title = label;
  $('noticeBell').setAttribute('aria-label', label);
  if (unread.length) ringNotices(unread);
  else if (!tip) hideNoticePop();
  else if (notice.tipRung !== tip.at) {
    notice.tipRung = tip.at;
    showNoticePop('💡 Có thể bạn chưa biết…');
  }
}

// Mỗi tin mới chỉ kêu + bật bong bóng 1 lần; chuông thì rung tới khi người chơi bấm vào xem.
function ringNotices(unread) {
  const key = `pkm_notice_rung_${notice.id}`;
  const newest = Math.max(...unread.map((r) => Date.parse(r.createdAt) || 0)); // theo giờ hiện: tin hẹn giờ có id nhỏ hơn tin gửi sau nó
  if (newest <= notice.rung) return;
  notice.rung = newest;
  showNoticePop(unread.some((r) => r.gift && !r.claimed) ? '🎁 Bạn có quà, bấm để nhận!'
    : unread.length > 1 ? `Bạn có ${unread.length} thông báo mới` : 'Bạn có thông báo mới');
  if (newest > n0(storeGet(key))) playNoticeChime(() => storeSet(key, String(newest)));
}

function showNoticePop(text) {
  $('noticePop').textContent = text;
  $('noticePop').hidden = false;
  clearTimeout(noticePopTimer);
  noticePopTimer = setTimeout(hideNoticePop, 9000);
}

function hideNoticePop() {
  clearTimeout(noticePopTimer);
  $('noticePop').hidden = true;
}

// Tiếng Pikachu do chủ dự án chọn. Trình duyệt chặn tiếng tới khi người chơi chạm vào trang → lúc đó mới kêu.
function playNoticeChime(done) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || storeGet(NOTICE_MUTE_KEY) === '1') return;
  noticeAudio ||= new Ctx();
  const ctx = noticeAudio;
  noticeSound ||= fetch('./assets/sound/notice-pikachu.mp3')
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); })
    .then((buf) => ctx.decodeAudioData(buf));
  noticeSound.catch((err) => { noticeSound = null; console.warn('Chưa tải được tiếng chuông:', err.message); });
  const play = async () => {
    const buffer = await noticeSound;
    if (!buffer || storeGet(NOTICE_MUTE_KEY) === '1') return;
    done?.();
    const src = ctx.createBufferSource();
    const vol = ctx.createGain();
    src.buffer = buffer;
    vol.gain.value = 0.3;
    src.connect(vol).connect(ctx.destination);
    src.start();
  };
  if (ctx.state === 'running') { void play().catch(() => {}); return; }
  document.addEventListener('click', () => { void ctx.resume().then(play).catch(() => {}); }, { capture: true, once: true });
}

function markNoticesRead() {
  const ids = noticeUnread().map((r) => r.id);
  if (!ids.length) return;
  for (const r of notice.rows) {
    if (r.read) continue;
    r.read = true;
    notice.seen.add(r.id);
    notice.fresh.add(r.id);
  }
  void sb.rpc('notice_read', { p_ids: ids }).then(({ error }) => { if (error) console.warn('Chưa lưu được đã xem thông báo:', error.message); });
}

function noticeAgo(iso) {
  const min = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  if (min < 1) return 'Vừa xong';
  if (min < 60) return `${min} phút trước`;
  if (min < 1440) return `${Math.floor(min / 60)} giờ trước`;
  if (min < 7 * 1440) return `${Math.floor(min / 1440)} ngày trước`;
  return ddmm(new Date(Date.parse(iso) + 7 * 3600e3).toISOString().slice(0, 10));
}

function noticeLeft(iso) {
  const h = (Date.parse(iso) - Date.now()) / 3600e3;
  if (!(h > 0)) return 'Đã hết hạn';
  return h >= 48 ? `Còn ${Math.floor(h / 24)} ngày` : h >= 1 ? `Còn ${Math.floor(h)} giờ` : `Còn ${Math.max(1, Math.floor(h * 60))} phút`;
}

// Vật phẩm và bóng trong một phần quà { items, balls }, kèm hình và tên.
const giftItems = (gift) => [[BAG_ITEMS, gift?.items], [BALLS, gift?.balls]]
  .flatMap(([list, got]) => list.filter((it) => n0(got?.[it.id])).map((it) => ({ img: it.img, name: it.name, qty: n0(got[it.id]) })));

function noticeGiftHtml(gift) {
  const chips = [];
  if (n0(gift.coins)) chips.push([SHOP_COIN_SVG, n0(gift.coins).toLocaleString('vi-VN'), 'xu']);
  for (const it of giftItems(gift)) chips.push([`<img src="${it.img}" alt="">`, `×${it.qty}`, it.name]);
  return `<ul class="nt-gift">${chips.map(([art, qty, name]) => `<li>${art}<b class="tnum">${qty}</b><span>${esc(name)}</span></li>`).join('')}</ul>`;
}

function noticeLinkHtml(link) {
  if (/^https:\/\//.test(link || '')) return `<a class="ghost btn-sm" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Mở liên kết ↗</a>`;
  const to = NOTICE_LINKS[link];
  return to && document.querySelector(to[1]) ? `<button type="button" class="ghost btn-sm" data-nt-go="${esc(link)}">Tới ${esc(to[0])} ›</button>` : '';
}

function tipHtml() {
  const tip = currentTip();
  if (!tip) return '';
  const min = Math.max(1, Math.ceil((tip.at + TIP_MS - Date.now()) / 60000));
  const go = tip.cx ? `<button type="button" class="ghost btn-sm" data-nt-cx="${esc(tip.cx)}">${esc(TIP_CX[tip.cx] || 'Tra cứu')} ›</button>`
    : tip.guide ? `<button type="button" class="ghost btn-sm" data-nt-guide="${esc(tip.guide)}">Đọc hướng dẫn ›</button>`
      : noticeLinkHtml(tip.link);
  return `
        <article class="nt-item nt-tip">
          <p class="nt-tip-tag">💡 Có thể bạn chưa biết</p>
          <h3>${notice.tipFresh ? '<i class="nt-new">Mới</i>' : ''}${esc(tip.title)}</h3>
          <p class="nt-body">${esc(tip.text)}</p>
          <div class="nt-actions">${go}<span class="nt-time tnum">Mẹo mới sau ${min >= 60 ? `${Math.round(min / 60)} giờ` : `${min} phút`}</span></div>
        </article>`;
}

function renderNotices() {
  // Tin cần để ý (mới, quà chưa nhận) lên đầu, rồi tới mẹo chơi, rồi các tin đã xem.
  const hot = notice.rows.filter((r) => notice.fresh.has(r.id) || (r.gift && !r.claimed) || notice.msg[r.id]);
  const muted = storeGet(NOTICE_MUTE_KEY) === '1';
  const top = $('noticeDialog').scrollTop;
  $('noticeDetail').innerHTML = `
    <div class="nt-head">
      <h2>Thông báo</h2>
      <button type="button" class="ghost btn-sm" data-nt-mute aria-pressed="${muted}">${muted ? '🔕 Đang tắt tiếng' : '🔔 Có tiếng'}</button>
      <button type="button" class="ghost btn-sm" data-nt-close aria-label="Đóng">✕</button>
    </div>
    <div class="nt-list">
      ${[...hot, null, ...notice.rows.filter((r) => !hot.includes(r))].map((r) => {
        if (!r) return tipHtml();
        const m = notice.msg[r.id];
        const busy = notice.busy === r.id;
        const act = [
          !r.gift ? '' : r.claimed ? '<span class="nt-done">✓ Đã nhận quà</span>'
            : `<button type="button" class="nt-claim" data-nt-claim="${n0(r.id)}"${notice.busy ? ' disabled' : ''}>${busy ? 'Đang nhận…' : 'Nhận quà'}</button>`,
          noticeLinkHtml(r.link),
        ].join('');
        return `
        <article class="nt-item${r.gift && !r.claimed ? ' has-gift' : ''}">
          <h3>${notice.fresh.has(r.id) ? '<i class="nt-new">Mới</i>' : ''}${esc(r.title)}</h3>
          <p class="nt-time tnum">${noticeAgo(r.createdAt)}${r.expiresAt && !(r.gift && r.claimed) ? ` · ${noticeLeft(r.expiresAt)}` : ''}</p>
          ${r.body ? `<p class="nt-body">${esc(r.body)}</p>` : ''}
          ${r.gift ? noticeGiftHtml(r.gift) : ''}
          ${act ? `<div class="nt-actions">${act}</div>` : ''}
          ${m ? `<p class="ck-msg${m.ok ? ' is-ok' : ''}" role="status">${esc(m.text)}</p>` : ''}
        </article>`;
      }).join('') || '<p class="nt-empty">Chưa có thông báo nào.</p>'}
    </div>`;
  $('noticeDialog').scrollTop = top;
}

function openNotices() {
  if ($('noticeDialog').open) return;
  hideNoticePop();
  notice.msg = {};
  $('noticeDialog').showModal();
  refreshNotices();
  if (Date.now() - notice.at > 15000) void loadNotices();
}

async function claimNotice(id) {
  const row = notice.rows.find((r) => r.id === id);
  if (!row?.gift || row.claimed || notice.busy) return;
  const who = myId;
  notice.busy = id;
  delete notice.msg[id];
  renderNotices();
  let text = '';
  let ok = false;
  try {
    const { data, error } = await sb.rpc('notice_claim', { p_id: id });
    if (error) throw error;
    row.claimed = ok = true;
    text = data?.message || 'Đã nhận quà!';
  } catch (err) {
    text = errText(err);
    if (/notice_claimed/.test(err?.message || '')) row.claimed = true;
  }
  if (who !== myId) return; // vừa đổi tài khoản
  notice.busy = 0;
  notice.msg[id] = { ok, text };
  refreshNotices();
  if (ok) void Promise.all([loadWallet(), row.gift.balls ? loadProfile(myId, { force: true }) : null]);
  else void loadNotices();
}

$('noticeBell').addEventListener('click', openNotices);
$('noticePop').addEventListener('click', openNotices);
$('noticeDialog').addEventListener('close', () => { notice.fresh.clear(); notice.tipFresh = false; });
$('noticeDialog').addEventListener('click', (e) => {
  const claim = e.target.closest('[data-nt-claim]');
  const go = e.target.closest('[data-nt-go]');
  const look = e.target.closest('[data-nt-cx], [data-nt-guide]');
  if (e.target === $('noticeDialog') || e.target.closest('[data-nt-close]')) $('noticeDialog').close();
  else if (claim) void claimNotice(Number(claim.dataset.ntClaim));
  else if (go) {
    $('noticeDialog').close();
    document.querySelector(NOTICE_LINKS[go.dataset.ntGo][1])?.click();
  } else if (look) {
    $('noticeDialog').close();
    pickCodexTab(look.dataset.ntCx || 'guide');
    switchProfileTab('codex');
    if (look.dataset.ntGuide) openCodexGuide(look.dataset.ntGuide);
  } else if (e.target.closest('[data-nt-mute]')) {
    storeSet(NOTICE_MUTE_KEY, storeGet(NOTICE_MUTE_KEY) === '1' ? '0' : '1');
    renderNotices();
  }
});
// Tin gửi lúc mất kênh tức thì vẫn tới: quay lại tab hoặc cứ 5 phút thì xem lại 1 lần.
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - notice.at > 120000) void loadNotices(); });
setInterval(() => {
  if (document.hidden) return;
  // Đầu mỗi giờ xem lại ngay để tin hẹn giờ hiện kịp. Trừ 5 giây phòng đồng hồ máy chạy nhanh.
  const hourOf = (ms) => Math.floor((ms - 5000) / 3600e3);
  if (Date.now() - notice.at > 300000 || hourOf(Date.now()) !== hourOf(notice.at)) void loadNotices();
  if (myId && notice.id === myId && unreadTip() && notice.tipRung !== currentTip().at) refreshNotices(); // web đang mở mà tới giờ đổi mẹo
}, 30000);

// ---- Giải đấu Pokémon Champions 03/01/2027: đội hình + danh sách + nhánh đấu nằm ở máy chủ (supabase/portal-champions.sql).
// Pokémon trong đội giải rời Túi / Box sang lastProfile.cup; sửa đội được tới lúc khóa sổ.
const CHAMPION_OFF = () => ({
  open: false, joined: false, mySquad: null, players: [], max: 32, legends: new Set(), bracket: null, known: null,
  loaded: false, busy: false, msg: '', ok: false, pick: null, tab: '', peek: -1, demoSeen: false,
});
const champion = { id: '', ...CHAMPION_OFF() };
let championTimer = 0;

const championSaved = () => (lastProfile?.cup && !lastProfile.cup.out ? lastProfile.cup.mons || [] : []).map((m) => m.uid);
const championPool = () => [
  ...(lastProfile?.cup && !lastProfile.cup.out ? lastProfile.cup.mons || [] : []),
  ...(lastProfile?.team || []),
  ...(lastProfile?.box || []),
].filter(Boolean);
const championDirty = () => Boolean(champion.pick) && champion.pick.join() !== championSaved().join();
const championNamed = () => champion.players.some((p) => p.tiktokId === myId); // đã ghi tên (kể cả bản cũ chưa có đội hình)
// Đủ người: chỉ chặn người chưa có tên; người đã đăng ký vẫn đổi đội hình được.
const championFull = () => champion.players.length >= champion.max && !championNamed();

function applyChampion(data) {
  const keep = championDirty();
  Object.assign(champion, {
    open: Boolean(data?.open), joined: Boolean(data?.joined), loaded: true,
    mySquad: Array.isArray(data?.mySquad) && data.mySquad.length === 6 ? data.mySquad : null,
    players: Array.isArray(data?.players) ? data.players : [],
    max: Number(data?.max) || 32,
    legends: new Set((data?.legends || []).map(Number)),
    bracket: data?.bracket?.players?.length && data.bracket.status !== 'stopped' ? data.bracket : null,
  });
  if (!keep) champion.pick = null;
}

async function loadChampion() {
  if (!window.PKM_CHAMPIONS_ON || !myId) return;
  const id = myId;
  if (champion.id !== id) Object.assign(champion, CHAMPION_OFF(), { id });
  const { data, error } = await sb.rpc('champion_status');
  if (id !== myId || champion.busy) return;
  if (error) {
    const missing = error.code === 'PGRST202' || /champion_status/.test(error.message || '');
    Object.assign(champion, { ok: false, msg: missing ? 'Đăng ký chưa mở trên máy chủ.' : errText(error) });
  } else {
    if (!champion.loaded) champion.msg = '';
    applyChampion(data);
  }
  refreshChampion();
}

function refreshChampion() {
  const { joined, bracket, open, loaded } = champion;
  if ($('championCta')) {
    $('championCta').firstElementChild.textContent = bracket ? 'Nhánh đấu' : loaded && !open ? 'Tuyển thủ'
      : loaded && championFull() ? `Đủ ${champion.max}/${champion.max}`
      : joined ? '✓ Đã gửi đội' : championNamed() ? 'Gửi đội' : 'Đăng ký';
    $('championCta').classList.toggle('is-joined', joined && !bracket);
  }
  if ($('championDialog')?.open) renderChampion();
}

// Lý do không chọn được 1 Pokémon (rỗng = chọn được). Cùng luật với champion_save trên máy chủ.
function championBlock(m, picked) {
  if (picked.some((x) => Number(x.dexId) === Number(m.dexId))) return 'Trùng loài';
  if (champion.legends.has(Number(m.dexId)) && picked.some((x) => champion.legends.has(Number(x.dexId)))) return 'Đủ huyền thoại';
  if (picked.length >= 6) return 'Đã đủ 6 con';
  return '';
}

const championMon = (m) => `<span class="cp-mon"><img ${monArt(m)} alt="" loading="lazy"><b>${esc(m.name)}</b></span>`;

function championSquadTab() {
  const pool = championPool();
  const byUid = new Map(pool.map((m) => [m.uid, m]));
  if (!champion.open) {
    const mine = champion.mySquad || championSaved().map((u) => byUid.get(u)).filter(Boolean);
    return mine.length
      ? `<p class="cp-note">Đội hình đã khóa. Pokémon về lại kho khi bạn bị loại hoặc khi giải kết thúc.</p><div class="cp-squad">${mine.map(championMon).join('')}</div>`
      : `<p class="cp-empty">${champion.loaded ? 'Đã khóa đăng ký.' : 'Đang tải…'}</p>`;
  }
  const hasMin = pool.length >= 10;
  if (!champion.pick) champion.pick = championSaved();
  champion.pick = champion.pick.filter((u) => byUid.has(u));
  const picked = champion.pick.map((u) => byUid.get(u));
  const slot = (i) => {
    const m = picked[i];
    return m
      ? `<button type="button" class="cp-slot" data-cp-pick="${esc(m.uid)}" aria-label="Bỏ ${esc(m.name)}"><img ${monArt(m)} alt=""><i class="tnum">${i + 1}</i></button>`
      : `<span class="cp-slot is-empty"><i class="tnum">${i + 1}</i></span>`;
  };
  const inBag = new Set((lastProfile?.team || []).filter(Boolean).map((m) => m.uid));
  const inCup = new Set(championSaved());
  const rows = pool.map((m) => {
    const at = champion.pick.indexOf(m.uid);
    const why = at >= 0 ? '' : (!hasMin ? 'Chưa đủ 10 PKM' : championBlock(m, picked));
    const where = inCup.has(m.uid) ? 'Giải' : inBag.has(m.uid) ? 'Túi' : 'Box';
    return `<button type="button" class="mkt-cell cp-cell${at >= 0 ? ' is-on' : ''}" data-cp-pick="${esc(m.uid)}" aria-pressed="${at >= 0}"${why || champion.busy ? ' disabled' : ''}>
      ${at >= 0 ? `<i class="tnum">${at + 1}</i>` : `<em class="cp-loc">${where}</em>`}<img ${monArt(m)} alt="" loading="lazy"><b>${esc(m.name)}</b><span class="mkt-cell-sub">${why || `Lv.${n0(m.level)}${m.stars ? ` ★${m.stars}` : ''}`}</span></button>`;
  }).join('');
  const left = 6 - picked.length;
  const dirty = championDirty();
  const full = championFull();
  const label = champion.busy ? 'Đang xử lý…' : !champion.loaded ? 'Đang tải…'
    : full ? `Đã đủ ${champion.max} người đăng ký`
    : !hasMin ? `Cần đủ 10 Pokémon (đang có ${fmtNum(pool.length)})`
      : left ? `Chọn thêm ${left} Pokémon`
        : champion.joined ? (dirty ? 'Lưu đội hình mới' : '✓ Đã gửi đội hình') : 'Đăng ký thi đấu';
  const can = champion.loaded && !champion.busy && !full && hasMin && !left && (dirty || !champion.joined);
  const canCancel = champion.loaded && !champion.busy && (champion.joined || championNamed());
  return `
    <div class="cp-slots"><div><small>Mặc định Vòng 1</small><div>${[0, 1, 2].map(slot).join('')}</div></div><div><small>Thêm từ Tứ kết</small><div>${[3, 4, 5].map(slot).join('')}</div></div></div>
    ${full ? `<p class="cp-empty">Giải đã đủ <b>${champion.max} người</b> đăng ký. Hẹn bạn mùa sau, hoặc vào live xem và dự đoán nhé!</p>` : ''}
    <p class="cp-note">Chọn 6 con khác loài từ <b>Túi &amp; Box</b> (tối đa 1 huyền thoại/huyền ảo). Nếu Túi còn dưới 3 con, hệ thống tự kéo từ Box lên đủ 3. 6 con vào giải vẫn giữ ô trong kho, nên lúc về luôn có chỗ. Vào trận live vẫn đổi được con ra sân bằng lệnh <b>chon</b> / <b>dau</b>. Sửa hoặc hủy được tới 00:00 ngày 03/01.</p>
    ${!hasMin ? `<div class="cp-empty cp-need">Bạn cần có đủ ít nhất <b>10 Pokémon</b> trong Túi và Box để đăng ký thi đấu (hiện có <b>${fmtNum(pool.length)}</b> con). Hãy vào live bắt tiếp hoặc vào Shop / Chợ mua thêm Pokémon!<button type="button" class="ghost btn-sm cp-shop-btn" data-cp-shop>Vào Shop / Chợ</button></div>` : ''}
    <div class="cp-grid">${rows}</div>
    ${championMsg()}
    <div class="cp-actions">
      <button type="button" class="cp-join${champion.joined && !dirty ? ' is-joined' : ''}" data-cp-save${can ? '' : ' disabled'}>${label}</button>
      ${canCancel ? '<button type="button" class="cp-cancel" data-cp-cancel>Hủy đăng ký</button>' : ''}
    </div>`;
}

const championMsg = () => (champion.msg ? `<p class="ck-msg${champion.ok ? ' is-ok' : ''}" role="status">${esc(champion.msg)}</p>` : '');

function championListTab() {
  const { players, joined, open } = champion;
  if (!players.length) return `<p class="cp-empty">${champion.loaded ? 'Chưa có ai đăng ký. Hãy là người đầu tiên!' : 'Đang tải…'}</p>${championMsg()}`;
  return `
    ${open && !joined ? '<p class="cp-note">Gửi đội hình của bạn để xem đội của mọi người.</p>' : ''}
    <ol class="cp-list">${players.map((p, i) => {
      const me = p.tiktokId === myId;
      const row = `<span class="cp-no tnum">${i + 1}</span>${avatarHtml(p.name, p.avatar)}
        <span class="bname"><b>${esc(p.name)}${me ? '<small class="you">Bạn</small>' : ''}</b>${p.squad
          ? `<span class="cp-mini">${p.squad.map((m) => `<img ${monArt(m)} alt="${esc(m.name)}" loading="lazy">`).join('')}</span>`
          : `<small>${p.ready ? 'Đã gửi đội hình' : 'Chưa gửi đội hình'}</small>`}</span>`;
      return `<li class="${me ? 'is-me' : ''}">${p.squad
        ? `<details data-cp-who="${esc(p.tiktokId)}"><summary>${row}</summary><div class="cp-squad">${p.squad.map(championMon).join('')}</div></details>` : `<div class="cp-row">${row}</div>`}</li>`;
    }).join('')}</ol>`;
}

function championBracketDemo(animate) {
  const pathD = (a, b, my) => {
    const dir = b.y > a.y ? 1 : -1;
    const sy = a.y + dir * a.r;
    const ey = b.y - dir * b.r;
    const dx = b.x - a.x;
    if (Math.abs(dx) < 0.5) return `M${a.x} ${sy}L${b.x} ${ey}`;
    const sx = Math.sign(dx);
    const rr = Math.min(7, Math.abs(dx) / 2, Math.abs(my - sy), Math.abs(ey - my));
    return `M${a.x} ${sy}L${a.x} ${my - dir * rr}Q${a.x} ${my} ${a.x + sx * rr} ${my}L${b.x - sx * rr} ${my}Q${b.x} ${my} ${b.x} ${my + dir * rr}L${b.x} ${ey}`;
  };
  const N = {
    t1: { x: 52, y: 32, r: 17, kind: 'leaf', st: 'won' },
    t2: { x: 134, y: 32, r: 17, kind: 'leaf', st: 'lost' },
    t3: { x: 266, y: 32, r: 17, kind: 'leaf', st: 'cur' },
    t4: { x: 348, y: 32, r: 17, kind: 'leaf', st: 'cur' },
    tb1: { x: 93, y: 94, r: 16, kind: 'exit', st: 'won' },
    tb2: { x: 307, y: 94, r: 16, kind: 'exit', st: 'empty' },
    tf: { x: 200, y: 144, r: 14, kind: 'exit', st: 'empty' },
    ch: { x: 200, y: 195, r: 25, kind: 'champ', st: 'champ' },
    bf: { x: 200, y: 246, r: 14, kind: 'exit', st: 'empty' },
    bb1: { x: 93, y: 296, r: 16, kind: 'exit', st: 'empty' },
    bb2: { x: 307, y: 296, r: 16, kind: 'exit', st: 'won' },
    b1: { x: 52, y: 358, r: 17, kind: 'leaf', st: 'wait' },
    b2: { x: 134, y: 358, r: 17, kind: 'leaf', st: 'wait' },
    b3: { x: 266, y: 358, r: 17, kind: 'leaf', st: 'won' },
    b4: { x: 348, y: 358, r: 17, kind: 'leaf', st: 'lost' },
  };
  const edges = [
    ['t1', 'tb1', 64, true], ['t2', 'tb1', 64, false], ['t3', 'tb2', 64, false], ['t4', 'tb2', 64, false],
    ['tb1', 'tf', 120, false], ['tb2', 'tf', 120, false], ['tf', 'ch', 170, false],
    ['bf', 'ch', 220, false], ['bb1', 'bf', 270, false], ['bb2', 'bf', 270, false],
    ['b1', 'bb1', 326, false], ['b2', 'bb1', 326, false], ['b3', 'bb2', 326, true], ['b4', 'bb2', 326, false],
  ].map(([a, b, my, won]) => ({ d: pathD(N[a], N[b], my), won }));
  const ballSvg = (r, st) => `<g class="cp-demo-ball is-${st}" transform="scale(${((r * 1.02) / 24).toFixed(3)}) translate(-12 -12)">
    <path class="is-top" d="M3 11.1a9 9 0 0 1 18 0h-5.3a3.8 3.8 0 0 0-7.4 0Z"/>
    <path class="is-bot" d="M21 12.9a9 9 0 0 1-18 0h5.3a3.8 3.8 0 0 0 7.4 0Z"/>
    <circle class="is-core" cx="12" cy="12" r="2.2"/></g>`;
  const seat = (s) => {
    const empty = s.st === 'empty';
    const cls = `cbk-seat is-${s.kind}${empty ? ' is-empty' : ''}${s.st === 'lost' ? ' is-lost' : ''}${s.st === 'cur' ? ' is-cur' : ''}${s.st === 'won' && s.kind === 'leaf' ? ' is-demo-win' : ''}`;
    const ir = (s.r - 1.8).toFixed(1);
    const body = s.kind === 'champ'
      ? `<circle class="cp-demo-orbit" r="${s.r + 5}"/><circle class="cbk-ring" r="${s.r}"/>
         <g class="cbk-cup" transform="scale(${((s.r * 1.18) / 24).toFixed(3)}) translate(-12 -12)"><path d="M7 3h10v2h3v3a4 4 0 0 1-3.6 4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 7.6 12 4 4 0 0 1 4 8V5h3V3Zm0 4H6v1a2 2 0 0 0 1 1.7V7Zm10 0v2.7A2 2 0 0 0 18 8V7h-1Z"/></g>`
      : empty
        ? `<circle class="cbk-ring" r="${s.r}"/><text class="cp-demo-q" y="4">?</text>`
        : `<circle class="cbk-ring" r="${s.r}"/><g class="cbk-face">
            <circle class="cbk-face-bg${s.st === 'won' ? ' is-gold' : s.st === 'cur' ? ' is-live' : ''}" r="${ir}"/>
            ${ballSvg(s.r, s.st)}
          </g>`;
    return `<g class="${cls}" transform="translate(${s.x} ${s.y})">${body}</g>`;
  };
  const pill = (x, y, w, text) => `<g class="cp-demo-pill" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-9.5" width="${w}" height="19" rx="9.5"/><text y="3.3">${text}</text></g>`;
  return `
    <div class="cp-demo-head">
      <span class="cp-demo-badge">Minh họa</span>
      <p>Nhánh đấu chính thức mở khi giải bắt đầu, <b>20:00 Chủ Nhật 03/01</b>.</p>
    </div>
    <div class="cp-demo-card">
      <svg class="cbk-svg cp-demo-svg" viewBox="0 0 400 390" role="img" aria-label="Minh họa nhánh đấu Pokémon Champions">
        <defs>
          <radialGradient id="cpDemoGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
            <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.1"/>
            <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="200" cy="195" r="58" fill="url(#cpDemoGlow)"/>
        <line class="cp-demo-guide" x1="138" y1="195" x2="167" y2="195"/>
        <line class="cp-demo-guide is-gold" x1="233" y1="195" x2="262" y2="195"/>
        <g>${edges.map((e) => `<path class="cbk-link" d="${e.d}"/>`).join('')}</g>
        <g class="cbk-won">${edges.filter((e) => e.won).map((e) => `<path class="cbk-link is-won${animate ? ' is-new' : ''}" d="${e.d}" pathLength="100"/>`).join('')}</g>
        ${pill(200, 32, 82, 'VÒNG 1 · 3v3')}
        ${pill(200, 94, 92, 'BÁN KẾT · 6v6')}
        ${pill(200, 296, 92, 'BÁN KẾT · 6v6')}
        ${pill(200, 358, 82, 'VÒNG 1 · 3v3')}
        <text class="cp-demo-vs" x="93" y="35">VS</text>
        <text class="cp-demo-vs" x="93" y="361">VS</text>
        <text class="cp-demo-vs" x="307" y="361">VS</text>
        <g class="cp-demo-live" transform="translate(307 32)"><rect x="-18" y="-8.5" width="36" height="17" rx="8.5"/><text y="3">LIVE</text></g>
        <g class="cp-demo-side" transform="translate(76 195)">
          <text class="is-title" y="-3">CHUNG KẾT</text>
          <text class="is-sub" y="11">Đánh 6 vs 6</text>
        </g>
        <g class="cp-demo-side is-champ" transform="translate(324 195)">
          <text class="is-title" y="-3">NHÀ VÔ ĐỊCH</text>
          <text class="is-sub" y="11">Top 1 · Master Ball</text>
        </g>
        <g>${Object.values(N).map(seat).join('')}</g>
      </svg>
    </div>
    <ul class="cp-demo-legend" aria-label="Chú thích ký hiệu nhánh đấu">
      <li><i class="is-won"></i>Thắng đi tiếp</li>
      <li><i class="is-cur"></i>Đang thi đấu</li>
      <li><i class="is-lost"></i>Bị loại</li>
      <li><i class="is-empty"></i>Chờ cặp đấu</li>
    </ul>
    <p class="cp-note cp-demo-note">Loại trực tiếp 2 nhánh hội tụ về Chung kết. Khi giải bắt đầu, ảnh và tên tuyển thủ sẽ hiện trực tiếp trên nhánh.</p>`;
}

function championBracketTab() {
  const b = champion.bracket;
  if (!b) {
    const animate = !champion.demoSeen;
    champion.demoSeen = true;
    return championBracketDemo(animate);
  }
  const cur = b.status === 'running' && b.cur !== null ? b.nodes[b.cur] : null;
  const champ = b.players.find((p) => p.place === 1);
  const won = new Set(b.nodes.filter((n) => n.w !== null).map((n) => n.id));
  const html = window.CupBracket?.html(b, { known: champion.known || won, width: Math.max(240, ($('championDetail').clientWidth || 360) - 28) }) || '';
  champion.known = won;
  const peek = b.players[champion.peek];
  return `
    <p class="cp-now">${champ ? `Vô địch: <b>${esc(champ.name)}</b>` : cur ? `${esc(cur.name)}: <b>${esc(b.players[cur.p[0]].name)}</b> gặp <b>${esc(b.players[cur.p[1]].name)}</b>` : ''}</p>
    ${b.dropped ? `<p class="cp-note">Do số tuyển thủ lẻ, <b>${esc(b.dropped.name)}</b> (đăng ký cuối) không có cặp thi đấu.</p>` : ''}
    ${html}
    ${peek ? `<div class="cp-peek"><b>${esc(peek.name)}</b><div class="cp-squad">${peek.mons.map(championMon).join('')}</div></div>` : '<p class="cp-note">Chạm vào một người để xem đội hình.</p>'}`;
}

function championRulesTab() {
  const prize = (label, items) => `<li><b>${label}</b><span>${items}</span></li>`;
  return `
    <ul class="cp-prizes">
      ${prize('Top 1', '1 Master Ball, 1 Premier Ball, 5 Đá Đổi Tính Cách, 2 Kẹo EXP Lớn')}
      ${prize('Top 2', '2 Premier Ball, 3 Đá Đổi Tính Cách, 1 Kẹo EXP Lớn')}
      ${prize('Top 3, 4', '1 Premier Ball, 1 Ultra Ball, 2 Đá Đổi Tính Cách, 1 Kẹo EXP Vừa')}
      ${prize('Top 8', '1 Premier Ball, 1 Đá Đổi Tính Cách')}
      ${prize('Tham gia', '1 Premier Ball (các tuyển thủ còn lại sau khi giải kết thúc)')}
    </ul>
    <ul class="cp-rules">
      <li>Giới hạn <b>${champion.max} người</b> đăng ký, ai đăng ký trước có suất trước. Đã có tên thì vẫn đổi được đội hình khi giải đã đủ người, nhưng <b>đổi đội hình hoặc hủy rồi đăng ký lại sẽ bị xếp xuống cuối danh sách</b>.</li>
      <li>Cần đủ ít nhất <b>10 Pokémon</b> (Túi + Box) để đăng ký. Chọn tự do 6 con khác loài từ Túi &amp; Box, tối đa 1 huyền thoại hoặc huyền ảo.</li>
      <li>Loại trực tiếp, mỗi cặp đánh 1 trận. Trước mỗi trận có vòng chọn đội ra sân: Vòng 32 đội đánh <b>3v3</b> — chat <b>chon 2 3 1</b> (chọn 3 trong 6 con, ô đầu ra trước) hoặc <b>dau 2</b>; từ Vòng 16 đội đánh cả <b>6v6</b> — chat <b>dau 3</b> hoặc <b>chon 3 1 2...</b> chọn con ra đầu. Trận 3v3 kéo dài tối đa 2 phút; trận 6v6 tối đa 4 phút 30 giây.</li>
      <li>Mọi Pokémon về Lv.50, không tiến hóa trong giải. Sao trùng sinh và bí kíp vẫn tính.</li>
      <li>Chat <b>mega</b> để tiến hóa Mega: mỗi trận 1 con, giữ tới khi ngất hoặc bị đổi ra. Chat <b>doi 2</b> để đổi Pokémon.</li>
      <li>Quà tặng không có tác dụng trong trận. Vắng mặt thì Pokémon vẫn tự đánh theo thứ tự mặc định.</li>
      <li>Hòa trận thì hệ thống xét số Pokémon còn sống và tổng % máu còn lại để phân định người đi tiếp.</li>
      <li>Giải luôn chốt nhánh <b>32 đội</b>: thiếu người thì tự bù máy cho đủ 32 suất (lực chiến máy không vượt quá người chơi). Không có vòng sơ loại hay suất miễn đấu. Tổng cộng <b>31 trận</b>.</li>
      <li>Pokémon đã gửi tạm rời Túi / Box (nếu Túi còn dưới 3 con, hệ thống tự kéo từ Box lên đủ 3). Đăng ký và đội hình khóa lúc <b>00:00 ngày 03/01</b>; khi bị loại hoặc giải kết thúc Pokémon tự về lại kho.</li>
    </ul>`;
}

function renderChampion() {
  const tabs = [...(champion.bracket ? [['bracket', 'Nhánh đấu']] : []), ['squad', 'Đội của tôi'], ['list', `Tuyển thủ ${champion.players.length}/${champion.max}`], ['rules', 'Luật & quà'], ...(champion.bracket ? [] : [['bracket', 'Nhánh đấu']])];
  if (!champion.tab && champion.loaded) champion.tab = champion.bracket ? 'bracket' : champion.open && !championFull() ? 'squad' : 'list';
  const tab = champion.tab || 'squad';
  const host = $('championDetail');
  const keep = host.dataset.tab === tab;
  const top = keep ? host.querySelector('.cp-body')?.scrollTop || 0 : 0;
  const grid = keep ? host.querySelector('.cp-grid')?.scrollTop || 0 : 0;
  const side = keep ? host.querySelector('.cbk-scroll')?.scrollLeft : undefined;
  const openWho = keep ? [...host.querySelectorAll('details[open]')].map((x) => x.dataset.cpWho) : [];
  host.dataset.tab = tab;
  host.innerHTML = `
    <div class="cp-hero">
      <h2 class="ch-title"><small>Pokémon</small><b>Champions</b></h2>
      <p class="cp-info">20:00 Chủ Nhật 03/01 trên live</p>
      <button type="button" class="ghost btn-sm" data-cp-close aria-label="Đóng">✕</button>
    </div>
    <div class="cp-tabs" role="tablist">${tabs.map(([id, name]) => `<button type="button" role="tab" data-cp-tab="${id}" aria-selected="${id === tab}">${esc(name)}</button>`).join('')}</div>
    <div class="cp-body is-${tab}">${{ squad: championSquadTab, list: championListTab, bracket: championBracketTab, rules: championRulesTab }[tab]()}</div>`;
  host.querySelector('.cp-body').scrollTop = top;
  if (host.querySelector('.cp-grid')) host.querySelector('.cp-grid').scrollTop = grid;
  const scroller = host.querySelector('.cbk-scroll');
  if (scroller) scroller.scrollLeft = side ?? (scroller.scrollWidth - scroller.clientWidth) / 2;
  for (const d of host.querySelectorAll('details')) if (openWho.includes(d.dataset.cpWho)) d.open = true;
}

function toggleChampionPick(uid) {
  if (champion.busy || !champion.pick) return;
  const at = champion.pick.indexOf(uid);
  if (at >= 0) champion.pick.splice(at, 1);
  else if (champion.pick.length < 6) champion.pick.push(uid);
  champion.msg = '';
  renderChampion();
}

async function saveChampion() {
  if (champion.busy || champion.pick?.length !== 6) return;
  const id = myId;
  const uids = [...champion.pick];
  const first = !champion.joined;
  if (!(await askConfirm(first ? {
    title: 'Gửi 6 Pokémon vào giải?',
    note: 'Chúng tạm rời Túi và Box (nếu Túi còn dưới 3 con sẽ tự kéo từ Box lên). Bạn vẫn có thể đổi đội hoặc Hủy đăng ký trước 00:00 ngày 03/01, nhưng làm vậy sẽ bị xếp xuống cuối danh sách.',
    ok: 'Đăng ký',
  } : {
    title: 'Lưu đội hình mới?',
    note: 'Đổi đội hình (kể cả đổi thứ tự) sẽ xếp bạn xuống cuối danh sách đăng ký, như hủy rồi đăng ký lại.',
    ok: 'Lưu đội hình',
  }))) return;
  Object.assign(champion, { busy: true, msg: '', ok: false });
  renderChampion();
  try {
    const { data, error } = await sb.rpc('champion_save', { p_uids: uids });
    if (id !== myId) return;
    if (error) {
      Object.assign(champion, { ok: false, msg: errText(error) || 'Không lưu được đội hình, hãy thử lại.' });
      await loadProfile(id, { force: true });
    } else {
      applyChampion(data);
      await loadProfile(id, { force: true });
      if (id !== myId) return;
      // Chỉ xóa pick tạm sau khi hồ sơ mới đã khớp đội vừa lưu — tránh refresh đọc lastProfile cũ rồi nhảy ngược về đội cũ.
      champion.pick = championSaved().join() === uids.join() ? null : uids;
      Object.assign(champion, { ok: true, msg: first ? 'Đăng ký thành công. Hẹn gặp bạn 20:00 ngày 03/01!' : 'Đã lưu đội hình mới.' });
    }
  } catch (err) {
    if (id !== myId) return;
    Object.assign(champion, { ok: false, msg: errText(err) || 'Không kết nối được máy chủ, hãy thử lại.' });
  } finally {
    if (id === myId) {
      champion.busy = false;
      refreshChampion();
      $('championDetail')?.querySelector('.ck-msg')?.scrollIntoView({ block: 'nearest' });
    }
  }
}

async function cancelChampion() {
  if (champion.busy || !champion.open) return;
  const id = myId;
  if (!(await askConfirm({
    title: 'Hủy đăng ký giải Champions?',
    note: `Toàn bộ 6 Pokémon đã gửi sẽ quay lại Túi / Box và tên bạn sẽ được xóa khỏi danh sách tuyển thủ. Đăng ký lại sẽ xếp cuối danh sách, và có thể hết suất nếu giải đã đủ ${champion.max} người.`,
    ok: 'Hủy đăng ký',
  }))) return;
  Object.assign(champion, { busy: true, msg: '', ok: false });
  renderChampion();
  try {
    const { data, error } = await sb.rpc('champion_cancel');
    if (id !== myId) return;
    if (error) {
      Object.assign(champion, { ok: false, msg: errText(error) || 'Không hủy được đăng ký, hãy thử lại.' });
      await loadProfile(id, { force: true });
    } else {
      applyChampion(data);
      await loadProfile(id, { force: true });
      if (id !== myId) return;
      champion.pick = championSaved().length === 0 ? null : [];
      Object.assign(champion, { ok: true, msg: 'Đã hủy đăng ký. 6 Pokémon đã quay về kho của bạn.' });
    }
  } catch (err) {
    if (id !== myId) return;
    Object.assign(champion, { ok: false, msg: errText(err) || 'Không kết nối được máy chủ, hãy thử lại.' });
  } finally {
    if (id === myId) {
      champion.busy = false;
      refreshChampion();
      $('championDetail')?.querySelector('.ck-msg')?.scrollIntoView({ block: 'nearest' });
    }
  }
}

document.querySelectorAll('[data-open-champions]').forEach((b) => b.addEventListener('click', () => {
  Object.assign(champion, { msg: '', tab: '', peek: -1, demoSeen: false });
  if (!$('championDialog').open) $('championDialog').showModal();
  renderChampion();
  void loadChampion();
  clearInterval(championTimer);
  championTimer = setInterval(() => { if (!document.hidden && !champion.busy) void loadChampion(); }, 12000);
}));

// ---- Thách đấu: phòng 1v1 tự tạo (supabase/portal-challenge.sql). Luật phòng, đội hình, cược nằm ở máy chủ; máy live đánh
// khi chủ live bấm Bắt đầu. Pokémon không rời Túi / Box. Mức cược khớp challenge_bets() và live-bridge/challenge.mjs.
const CHALLENGE_BETS = [0, 5, 10, 20, 50, 100];
const CHALLENGE_FORM = () => ({ size: 3, mega: 1, legends: 1, level: 'lv50', bet: 0, invite: '', note: '' });
const CHALLENGE_OFF = () => ({
  loaded: false, busy: false, msg: '', ok: false, tab: '', view: '', joinId: 0, pick: [],
  mine: null, open: [], queue: [], recent: [], coins: 0, legends: new Set(), form: CHALLENGE_FORM(),
});
const challenge = { id: '', ...CHALLENGE_OFF() };
let challengeTimer = 0;

async function loadChallenge() {
  if (!myId) return;
  const id = myId;
  if (challenge.id !== id) Object.assign(challenge, CHALLENGE_OFF(), { id });
  const { data, error } = await sb.rpc('challenge_status');
  if (id !== myId || challenge.busy) return;
  if (error) {
    const missing = error.code === 'PGRST202' || /challenge_status/.test(error.message || '');
    Object.assign(challenge, { loaded: true, ok: false, msg: missing ? 'Chế độ Thách đấu chưa mở trên máy chủ.' : errText(error) });
  } else applyChallenge(data);
  renderChallenge();
}

function applyChallenge(data) {
  Object.assign(challenge, {
    loaded: true,
    mine: data?.mine || null,
    open: Array.isArray(data?.open) ? data.open : [],
    queue: Array.isArray(data?.queue) ? data.queue : [],
    recent: Array.isArray(data?.recent) ? data.recent : [],
    coins: n0(data?.coins),
    legends: new Set((data?.legends || []).map(Number)),
  });
  if (challenge.view === 'join' && !challenge.open.some((r) => Number(r.id) === challenge.joinId)) challenge.view = '';
}

const chlPool = () => [...(lastProfile?.team || []), ...(lastProfile?.box || [])].filter(Boolean);
const chlIsHost = (r) => r?.host?.id === myId;
const chlRules = (r) => [`${r.size} đấu ${r.size}`, r.level === 'real' ? 'Cấp thật' : 'Lv.50', r.mega ? `${r.mega} lần Mega` : 'Cấm Mega',
  Number(r.legends) >= Number(r.size) ? 'Huyền thoại tự do' : Number(r.legends) ? `Tối đa ${r.legends} huyền thoại` : 'Cấm huyền thoại'];
const chlBet = (r) => (Number(r.bet) ? `<b class="chl-bet tnum">Cược ${fmtNum(r.bet)} xu</b>` : '<b class="chl-bet is-free">Giao hữu</b>');
const chlMini = (squad) => `<span class="cp-mini">${(squad || []).map((m) => `<img ${monArt(m)} alt="${esc(m.name)}" title="${esc(m.name)}" loading="lazy">`).join('')}</span>`;
const chlSide = (side, label) => (side ? `<div class="chl-side">${avatarHtml(side.name, side.avatar)}<span class="bname"><b>${esc(side.name)}${side.id === myId ? '<small class="you">Bạn</small>' : ''}</b>
  <small>${label}</small>${chlMini(side.squad)}${Number(side.missing) ? `<em class="chl-warn">Thiếu ${n0(side.missing)} PKM trong kho</em>` : ''}</span></div>`
  : '<div class="chl-side is-empty"><span class="bname"><b>Đang chờ đối thủ…</b></span></div>');

function chlRoomCard(r, actions = '') {
  return `<article class="chl-room">
    <header><span class="chl-no tnum">#${n0(r.id)}</span>${chlBet(r)}${r.invite ? `<em class="chl-tag">Mời @${esc(r.invite)}</em>` : ''}</header>
    <div class="chl-chips">${chlRules(r).map((x) => `<span>${esc(x)}</span>`).join('')}</div>
    ${r.note ? `<p class="chl-note">“${esc(r.note)}”</p>` : ''}
    <div class="chl-vs">${chlSide(r.host, 'Chủ phòng')}<b class="chl-x">VS</b>${chlSide(r.guest, 'Người thách đấu')}</div>
    ${actions ? `<div class="chl-acts">${actions}</div>` : ''}
  </article>`;
}

const chlMsg = () => (challenge.msg ? `<p class="ck-msg${challenge.ok ? ' is-ok' : ''}" role="status">${esc(challenge.msg)}</p>` : '');

function chlMineTab() {
  const r = challenge.mine;
  if (!r) return `<p class="cp-empty">Bạn chưa có phòng nào.</p>${chlMsg()}<div class="cp-actions"><button type="button" class="cp-join" data-chl-new>＋ Tạo phòng thách đấu</button></div>`;
  const host = chlIsHost(r);
  const b = challenge.busy ? ' disabled' : '';
  const status = {
    open: host ? 'Đang chờ người vào phòng. Bạn sẽ thấy đối thủ ở đây để xác nhận.' : '',
    pending: host ? `<b>${esc(r.guest?.name)}</b> đã vào phòng. Xem đội của họ rồi bấm <b>Xác nhận đánh</b>.` : 'Đã vào phòng. Đang chờ chủ phòng xác nhận.',
    ready: 'Đã chốt trận! Trận nằm trong hàng chờ của chủ live và sẽ được mở trên live bất cứ lúc nào — hãy theo dõi live nhé.',
    live: '🔴 Trận đang diễn ra trên live!',
  }[r.status] || '';
  const acts = [];
  if (host && r.status === 'pending') acts.push(`<button type="button" class="cp-join" data-chl-accept="${n0(r.id)}"${b}>⚔ Xác nhận đánh</button>`,
    `<button type="button" class="cp-cancel" data-chl-reject="${n0(r.id)}"${b}>Từ chối người này</button>`);
  if (host && r.status === 'ready') acts.push(`<button type="button" class="cp-cancel" data-chl-reject="${n0(r.id)}"${b}>Từ chối người này</button>`);
  if (r.status !== 'live') acts.push(`<button type="button" class="cp-cancel" data-chl-leave="${n0(r.id)}"${b}>${host ? 'Hủy phòng (hoàn cược)' : 'Rời phòng (hoàn cược)'}</button>`);
  return `<p class="cp-note chl-status is-${esc(r.status)}">${status}</p>${chlRoomCard(r)}${chlMsg()}<div class="cp-actions">${acts.join('')}</div>`;
}

function chlRoomsTab() {
  const busy = Boolean(challenge.mine);
  const list = challenge.open.map((r) => chlRoomCard(r, `<button type="button" class="cp-join" data-chl-join="${n0(r.id)}"${busy || challenge.busy ? ' disabled' : ''}>${busy ? 'Bạn đang có phòng khác' : `Vào phòng${Number(r.bet) ? ` · cược ${fmtNum(r.bet)} xu` : ''}`}</button>`)).join('');
  return `<div class="cp-actions chl-top"><button type="button" class="cp-join" data-chl-new${busy || challenge.busy ? ' disabled' : ''}>${busy ? 'Bạn đang có 1 phòng chưa xong' : '＋ Tạo phòng thách đấu'}</button></div>
    ${chlMsg()}
    ${list || `<p class="cp-empty">${challenge.loaded ? 'Chưa có phòng nào đang mở. Hãy tạo phòng đầu tiên!' : 'Đang tải…'}</p>`}`;
}

function chlLiveTab() {
  const q = challenge.queue.map((r) => chlRoomCard(r, r.status === 'live' ? '<p class="chl-live">🔴 Đang đánh trên live</p>' : '')).join('');
  const done = challenge.recent.map((r) => {
    const win = r.winner ? (r.winner === r.host?.id ? r.host : r.guest) : null;
    return `<li><span class="chl-no tnum">#${n0(r.id)}</span><span>${esc(r.host?.name)} <b>vs</b> ${esc(r.guest?.name)}</span>
      <em class="${win ? 'is-win' : ''}">${win ? `🏆 ${esc(win.name)}${Number(r.bet) ? ` +${fmtNum(r.bet * 2)} xu` : ''}` : 'Hòa'}</em></li>`;
  }).join('');
  return `<h3 class="chl-h">Chờ mở trên live (${challenge.queue.length})</h3>${q || '<p class="cp-empty">Chưa có trận nào được chốt.</p>'}
    <h3 class="chl-h">Kết quả gần đây</h3>${done ? `<ol class="chl-results">${done}</ol>` : '<p class="cp-empty">Chưa có trận nào đánh xong.</p>'}`;
}

function chlRulesTab() {
  return `<ul class="chl-rules">
    <li><b>Tạo phòng</b>: tự chọn số Pokémon mỗi bên (1–6), số lần Mega mỗi bên trong trận, số huyền thoại / huyền ảo tối đa, cấp độ (Lv.50 cân bằng như Champions hoặc cấp thật) và mức cược.</li>
    <li><b>Vào phòng</b>: chọn đội theo đúng luật phòng và đặt cược bằng chủ phòng. Chủ phòng bấm <b>Xác nhận đánh</b> là trận được chốt và chuyển lên live.</li>
    <li><b>Trên live</b>: chủ live mở trận bất cứ lúc nào. Pokémon ra sân lần lượt theo thứ tự bạn xếp; vắng mặt vẫn tự đánh. Có mặt thì chat <b>mega</b> (theo số lần phòng cho) và <b>doi 2</b> để đổi Pokémon. Quà không ảnh hưởng trận.</li>
    <li><b>Cược</b>: xu bị giữ ngay khi tạo / vào phòng. Người thắng nhận <b>cả 2 phần cược</b>. Hết giờ: bên còn nhiều Pokémon đứng hơn thắng, rồi tới bên còn nhiều % máu hơn; bằng hết thì hòa và hoàn cược.</li>
    <li><b>Rút lui</b>: trước khi trận bắt đầu, chủ phòng hủy được phòng, khách rời được phòng — đều hoàn cược. Phòng chưa chốt sau 3 ngày tự hủy và hoàn cược.</li>
    <li>Pokémon <b>không rời Túi / Box</b> — vẫn chơi live bình thường. Nhưng nếu bạn bán / thả / dung hợp mất con đã chọn thì trận không bắt đầu được.</li>
    <li>Mỗi người chỉ có 1 phòng chưa xong. Không tính điểm rank, không cộng EXP.</li>
  </ul>`;
}

// Lý do không chọn được 1 Pokémon (rỗng = chọn được). Cùng luật với challenge_squad trên máy chủ.
function chlBlock(m, picked, size, legends) {
  if (picked.some((x) => Number(x.dexId) === Number(m.dexId))) return 'Trùng loài';
  if (challenge.legends.has(Number(m.dexId)) && picked.filter((x) => challenge.legends.has(Number(x.dexId))).length >= legends) {
    return legends ? 'Đủ huyền thoại' : 'Cấm huyền thoại';
  }
  if (picked.length >= size) return `Đã đủ ${size} con`;
  return '';
}

function chlPicker(size, legends) {
  const pool = chlPool();
  const byUid = new Map(pool.map((m) => [m.uid, m]));
  challenge.pick = challenge.pick.filter((u) => byUid.has(u)).slice(0, size);
  const picked = challenge.pick.map((u) => byUid.get(u));
  const inBag = new Set((lastProfile?.team || []).filter(Boolean).map((m) => m.uid));
  const slots = Array.from({ length: size }, (_, i) => {
    const m = picked[i];
    return m ? `<button type="button" class="cp-slot" data-chl-pick="${esc(m.uid)}" aria-label="Bỏ ${esc(m.name)}"><img ${monArt(m)} alt=""><i class="tnum">${i + 1}</i></button>`
      : `<span class="cp-slot is-empty"><i class="tnum">${i + 1}</i></span>`;
  }).join('');
  const cells = pool.map((m) => {
    const at = challenge.pick.indexOf(m.uid);
    const why = at >= 0 ? '' : chlBlock(m, picked, size, legends);
    return `<button type="button" class="mkt-cell cp-cell${at >= 0 ? ' is-on' : ''}" data-chl-pick="${esc(m.uid)}" aria-pressed="${at >= 0}"${why || challenge.busy ? ' disabled' : ''}>
      ${at >= 0 ? `<i class="tnum">${at + 1}</i>` : `<em class="cp-loc">${inBag.has(m.uid) ? 'Túi' : 'Box'}</em>`}<img ${monArt(m)} alt="" loading="lazy"><b>${esc(m.name)}</b><span class="mkt-cell-sub">${why || `Lv.${n0(m.level)}${m.stars ? ` ★${m.stars}` : ''}`}</span></button>`;
  }).join('');
  return `<p class="chl-label">Đội hình · thứ tự ra sân (bấm ô trên để bỏ)</p><div class="chl-slots" style="--n:${size}">${slots}</div>
    <div class="cp-grid">${cells || '<p class="cp-empty">Bạn chưa có Pokémon nào trong Túi / Box.</p>'}</div>`;
}

const chlChips = (key, opts, cur) => `<div class="chl-opts" role="group">${opts.map(([v, label, dis]) => `<button type="button" data-chl-set="${key}" data-v="${esc(v)}" aria-pressed="${String(v) === String(cur)}"${dis ? ' disabled' : ''}>${esc(label)}</button>`).join('')}</div>`;

function chlCreateView() {
  const f = challenge.form;
  const coins = walletReady ? n0(wallet?.coins) : challenge.coins;
  const legendOpts = [0, 1, 2, 3].filter((n) => n < f.size).map((n) => [n, n ? `Tối đa ${n}` : 'Cấm']);
  legendOpts.push([f.size, 'Tự do']);
  const left = f.size - challenge.pick.length;
  const can = !challenge.busy && !left && coins >= f.bet;
  return `<button type="button" class="ghost btn-sm chl-back" data-chl-back>← Quay lại</button>
    <h3 class="chl-h">Tạo phòng thách đấu</h3>
    <p class="chl-label">Số Pokémon mỗi bên</p>${chlChips('size', [1, 2, 3, 4, 5, 6].map((n) => [n, `${n} con`]), f.size)}
    <p class="chl-label">Số lần Mega mỗi bên trong trận</p>${chlChips('mega', Array.from({ length: f.size + 1 }, (_, n) => [n, n ? `${n} lần` : 'Cấm Mega']), f.mega)}
    <p class="chl-label">Huyền thoại / huyền ảo mỗi đội</p>${chlChips('legends', legendOpts, f.legends)}
    <p class="chl-label">Cấp độ</p>${chlChips('level', [['lv50', 'Lv.50 cân bằng'], ['real', 'Cấp thật']], f.level)}
    <p class="chl-label">Tiền cược mỗi người <small>(bạn có ${fmtNum(coins)} xu)</small></p>${chlChips('bet', CHALLENGE_BETS.map((n) => [n, n ? `${n} xu` : 'Giao hữu', n > coins]), f.bet)}
    <label class="chl-field"><span>Mời đích danh (tùy chọn)</span><input type="text" data-chl-input="invite" maxlength="30" placeholder="ID TikTok, bỏ trống = ai cũng vào được" value="${esc(f.invite)}" autocomplete="off"></label>
    <label class="chl-field"><span>Lời thách đấu (tùy chọn)</span><input type="text" data-chl-input="note" maxlength="80" placeholder="VD: Ai dám đấu 3v3 không Mega?" value="${esc(f.note)}" autocomplete="off"></label>
    ${chlPicker(f.size, f.legends)}
    ${chlMsg()}
    <div class="cp-actions"><button type="button" class="cp-join" data-chl-create${can ? '' : ' disabled'}>${challenge.busy ? 'Đang xử lý…' : left ? `Chọn thêm ${left} Pokémon` : coins < f.bet ? 'Không đủ xu để cược' : `Tạo phòng${f.bet ? ` · cược ${fmtNum(f.bet)} xu` : ''}`}</button></div>`;
}

function chlJoinView() {
  const r = challenge.open.find((x) => Number(x.id) === challenge.joinId);
  if (!r) return '';
  const coins = walletReady ? n0(wallet?.coins) : challenge.coins;
  const left = Number(r.size) - challenge.pick.length;
  const can = !challenge.busy && !left && coins >= Number(r.bet);
  return `<button type="button" class="ghost btn-sm chl-back" data-chl-back>← Quay lại</button>
    ${chlRoomCard(r)}
    ${chlPicker(Number(r.size), Number(r.legends))}
    ${chlMsg()}
    <div class="cp-actions"><button type="button" class="cp-join" data-chl-dojoin="${n0(r.id)}"${can ? '' : ' disabled'}>${challenge.busy ? 'Đang xử lý…' : left ? `Chọn thêm ${left} Pokémon` : coins < Number(r.bet) ? `Không đủ xu (cần ${fmtNum(r.bet)})` : `Vào phòng${Number(r.bet) ? ` · cược ${fmtNum(r.bet)} xu` : ''}`}</button></div>`;
}

function renderChallenge() {
  const mine = challenge.mine;
  const needAct = Boolean(mine && chlIsHost(mine) && mine.status === 'pending');
  document.querySelectorAll('[data-chl-count]').forEach((el) => {
    el.textContent = `${challenge.open.length}${el.matches('small') ? ' phòng' : ''}`;
    el.hidden = !challenge.open.length || needAct; // chấm (cần xác nhận) thay cho số phòng
  });
  document.querySelectorAll('[data-chl-dot]').forEach((el) => { el.hidden = !needAct; });
  const host = $('challengeDetail');
  if (!host || !$('challengeDialog')?.open) return;
  const tabs = [['mine', `Phòng của tôi${needAct ? ' •' : ''}`], ['rooms', `Phòng đang mở (${challenge.open.length})`], ['live', 'Lịch đấu & kết quả'], ['rules', 'Luật']];
  if (!challenge.tab) challenge.tab = mine ? 'mine' : 'rooms';
  const tab = challenge.tab;
  const view = challenge.view;
  const key = `${tab}:${view}`;
  const keep = host.dataset.key === key;
  const top = keep ? host.querySelector('.cp-body')?.scrollTop || 0 : 0;
  const grid = keep ? host.querySelector('.cp-grid')?.scrollTop || 0 : 0;
  const active = document.activeElement?.dataset?.chlInput;
  host.dataset.key = key;
  const body = view === 'create' ? chlCreateView() : view === 'join' ? chlJoinView()
    : { mine: chlMineTab, rooms: chlRoomsTab, live: chlLiveTab, rules: chlRulesTab }[tab]();
  host.innerHTML = `
    <div class="cp-hero chl-hero">
      <h2 class="ch-title"><small>Đấu đối kháng</small><b>Thách đấu</b></h2>
      <p class="cp-info">Tự tạo phòng · đặt luật · cược xu · đánh trên live</p>
      <button type="button" class="ghost btn-sm" data-chl-close aria-label="Đóng">✕</button>
    </div>
    ${view ? '' : `<div class="cp-tabs" role="tablist">${tabs.map(([id, name]) => `<button type="button" role="tab" data-chl-tab="${id}" aria-selected="${id === tab}">${esc(name)}</button>`).join('')}</div>`}
    <div class="cp-body chl-body">${body}</div>`;
  host.querySelector('.cp-body').scrollTop = top;
  if (host.querySelector('.cp-grid')) host.querySelector('.cp-grid').scrollTop = grid;
  if (active) {
    const el = host.querySelector(`[data-chl-input="${active}"]`);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
}

async function chlCall(fn, args, { confirm = null, done = '', after = null } = {}) {
  if (challenge.busy) return;
  if (confirm && !(await askConfirm(confirm))) return;
  const id = myId;
  Object.assign(challenge, { busy: true, msg: '', ok: false });
  renderChallenge();
  try {
    const { data, error } = await sb.rpc(fn, args);
    if (id !== myId) return;
    if (error) Object.assign(challenge, { ok: false, msg: errText(error) || 'Không làm được, hãy thử lại.' });
    else {
      applyChallenge(data);
      Object.assign(challenge, { ok: true, msg: done });
      after?.();
    }
  } catch (err) {
    if (id === myId) Object.assign(challenge, { ok: false, msg: errText(err) || 'Không kết nối được máy chủ, hãy thử lại.' });
  } finally {
    if (id === myId) {
      challenge.busy = false;
      void loadWallet({ force: true });
      renderChallenge();
      $('challengeDetail')?.querySelector('.ck-msg')?.scrollIntoView({ block: 'nearest' });
    }
  }
}

function chlSet(key, v) {
  const f = challenge.form;
  if (key === 'level') f.level = v === 'real' ? 'real' : 'lv50';
  else f[key] = n0(v);
  f.mega = Math.min(f.mega, f.size);
  if (key === 'size') f.legends = Math.min(f.legends, f.size);
  f.legends = Math.min(f.legends, f.size);
  challenge.msg = '';
  renderChallenge();
}

document.querySelectorAll('[data-open-challenge]').forEach((b) => b.addEventListener('click', () => {
  Object.assign(challenge, { msg: '', tab: '', view: '' });
  if (!$('challengeDialog').open) $('challengeDialog').showModal();
  renderChallenge();
  void loadChallenge();
  clearInterval(challengeTimer);
  challengeTimer = setInterval(() => { if (!document.hidden && !challenge.busy && !challenge.view) void loadChallenge(); }, 12000);
}));
$('challengeDialog')?.addEventListener('close', () => clearInterval(challengeTimer));
$('challengeDialog')?.addEventListener('input', (e) => {
  const k = e.target.dataset?.chlInput;
  if (k) challenge.form[k] = e.target.value;
});
$('challengeDialog')?.addEventListener('click', (e) => {
  const t = e.target;
  const q = (sel) => t.closest(sel);
  if (t === $('challengeDialog') || q('[data-chl-close]')) { $('challengeDialog').close(); return; }
  if (q('[data-chl-tab]')) { Object.assign(challenge, { tab: q('[data-chl-tab]').dataset.chlTab, msg: '' }); renderChallenge(); return; }
  if (q('[data-chl-back]')) { Object.assign(challenge, { view: '', msg: '', pick: [] }); void loadChallenge(); return; }
  if (q('[data-chl-new]')) { Object.assign(challenge, { view: 'create', msg: '', pick: [] }); renderChallenge(); return; }
  if (q('[data-chl-join]')) { Object.assign(challenge, { view: 'join', joinId: Number(q('[data-chl-join]').dataset.chlJoin), msg: '', pick: [] }); renderChallenge(); return; }
  if (q('[data-chl-set]')) { const b = q('[data-chl-set]'); if (!b.disabled) chlSet(b.dataset.chlSet, b.dataset.v); return; }
  if (q('[data-chl-pick]')) {
    const uid = q('[data-chl-pick]').dataset.chlPick;
    const at = challenge.pick.indexOf(uid);
    if (at >= 0) challenge.pick.splice(at, 1);
    else challenge.pick.push(uid);
    challenge.msg = '';
    renderChallenge();
    return;
  }
  const backToMine = () => Object.assign(challenge, { view: '', tab: 'mine', pick: [] });
  if (q('[data-chl-create]')) {
    const f = challenge.form;
    void chlCall('challenge_create', {
      p_size: f.size, p_mega: f.mega, p_legends: f.legends, p_level: f.level, p_bet: f.bet,
      p_uids: [...challenge.pick], p_invite: f.invite.trim() || null, p_note: f.note.trim(),
    }, {
      confirm: { title: 'Tạo phòng thách đấu?', rows: [['Luật', chlRules(f).join(' · ')], ['Cược', f.bet ? `${fmtNum(f.bet)} xu (giữ ngay, hoàn lại nếu hủy)` : 'Giao hữu']], ok: 'Tạo phòng' },
      done: 'Đã tạo phòng! Chờ người khác vào thách đấu.', after: () => { backToMine(); challenge.form = CHALLENGE_FORM(); },
    });
    return;
  }
  if (q('[data-chl-dojoin]')) {
    const r = challenge.open.find((x) => Number(x.id) === Number(q('[data-chl-dojoin]').dataset.chlDojoin));
    if (!r) return;
    void chlCall('challenge_join', { p_id: Number(r.id), p_uids: [...challenge.pick] }, {
      confirm: { title: `Vào phòng #${r.id} của ${r.host?.name}?`, rows: [['Luật', chlRules(r).join(' · ')], ['Cược', Number(r.bet) ? `${fmtNum(r.bet)} xu (giữ ngay, hoàn lại nếu bị từ chối / rời phòng)` : 'Giao hữu']], ok: 'Vào phòng' },
      done: 'Đã vào phòng! Chờ chủ phòng xác nhận đánh.', after: backToMine,
    });
    return;
  }
  if (q('[data-chl-accept]')) {
    void chlCall('challenge_accept', { p_id: Number(q('[data-chl-accept]').dataset.chlAccept) }, {
      confirm: { title: 'Xác nhận đánh?', note: 'Trận sẽ được chốt và chuyển cho chủ live mở trên live bất cứ lúc nào.', ok: 'Xác nhận đánh' },
      done: 'Đã chốt trận! Chờ chủ live mở trên live nhé.',
    });
    return;
  }
  if (q('[data-chl-reject]')) {
    void chlCall('challenge_reject', { p_id: Number(q('[data-chl-reject]').dataset.chlReject) }, {
      confirm: { title: 'Từ chối người thách đấu?', note: 'Họ được hoàn cược, phòng mở lại chờ người khác.', ok: 'Từ chối', danger: true },
      done: 'Đã từ chối. Phòng mở lại chờ người khác.',
    });
    return;
  }
  if (q('[data-chl-leave]')) {
    const host = chlIsHost(challenge.mine);
    void chlCall('challenge_leave', { p_id: Number(q('[data-chl-leave]').dataset.chlLeave) }, {
      confirm: host ? { title: 'Hủy phòng?', note: 'Phòng bị xóa, ai đã đặt cược đều được hoàn xu.', ok: 'Hủy phòng', danger: true }
        : { title: 'Rời phòng?', note: 'Bạn được hoàn cược, phòng mở lại cho người khác.', ok: 'Rời phòng', danger: true },
      done: host ? 'Đã hủy phòng và hoàn cược.' : 'Đã rời phòng và hoàn cược.', after: () => { challenge.tab = 'rooms'; },
    });
  }
});

// ---- Gym (portal/gym.js + supabase/portal-gym.sql): chỉ tải khi người chơi mở lần đầu; mã, kiểu, bản đồ và dữ liệu tải cùng lúc cho nhanh.
let gymUi = null;
// first: lần hỏi gym_status đầu tiên, gửi sẵn trong lúc tải (chỉ khi người chơi bấm vào Hội Quán)
function loadGym(first = null) {
  const ver = `?v=${encodeURIComponent(window.PKM_PORTAL_VERSION || '')}`;
  const css = new Promise((ok) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `gym.css${ver}`, onload: ok, onerror: ok })); });
  return Promise.all([import(`./gym.js${ver}`), import(`./gym-map.js${ver}`), css]).then(([{ createGym }, { GYM_MAP }]) => createGym({
    dialog: $('gymDialog'), map: GYM_MAP, first, rpc: (fn, args) => sb.rpc(fn, args), myId: () => myId, profile: () => lastProfile,
    still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    esc, n0, monArt, typeIcon, avatarHtml, askConfirm, errText, giftItems, TYPE_VI, warm: warmUnder,
  }));
}
document.querySelectorAll(window.PKM_GYM_ON ? '[data-gym-off]' : '[data-gym-on]').forEach((el) => el.remove()); // Gym mở: Thách đấu nhường tấm đỏ cho Hội Quán, vào bảng "Thêm"
document.querySelectorAll('[data-open-gym]').forEach((b) => {
  b.hidden = !window.PKM_GYM_ON;
  const prepare = () => { // đặt chuột (đặt tay) lên nút là hỏi dữ liệu luôn, vẽ xong cả hộp rồi mới mở
    gymUi ||= loadGym(sb.rpc('gym_status', { p_rev: null }).then((r) => r, (error) => ({ error })));
    return gymUi.then((gym) => gym.prepare());
  };
  b.addEventListener('pointerenter', () => { if (myId) prepare().catch(() => {}); });
  b.addEventListener('click', () => {
    if (!myId) return;
    void enterFromHome(b, prepare(), async () => { try { (await gymUi).open(); } catch { gymUi = null; } }, 500);
  });
});

// The Noel event lives in the swipeable home banner; its full collection opens on demand.
document.querySelectorAll('[data-open-christmas]').forEach(button => button.addEventListener('click', () => {
  renderChristmasEvent(lastProfile);
  const dialog = $('christmasDialog');
  if (dialog && !dialog.open) dialog.showModal();
}));
$('christmasDialog')?.addEventListener('click', e => {
  if (e.target.closest('[data-close-christmas]')) $('christmasDialog').close();
  if (e.target === $('christmasDialog')) {
    const rect = e.target.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) e.target.close();
  }
});
document.querySelectorAll('[data-open-rocket]').forEach(button => button.addEventListener('click', () => {
  renderRocketEvent(lastProfile);
  const dialog = $('rocketDialog');
  if (dialog && !dialog.open) dialog.showModal();
}));
$('rocketDialog')?.addEventListener('click', e => {
  const dialog = $('rocketDialog');
  if (e.target.closest('[data-close-rocket]')) { dialog.close(); return; }
  if (e.target === dialog) {
    const rect = e.target.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) { dialog.close(); return; }
  }
  const craftSid = e.target.closest('[data-rx-craft]')?.dataset.rxCraft;
  if (craftSid) { void craftRocketMachine(craftSid); return; }
  const useSid = e.target.closest('[data-rx-use]')?.dataset.rxUse;
  if (useSid) {
    dialog.close();
    Object.assign(rocketUi, { msg: '', ok: false });
    openBagItem(`rocket_machine:${useSid}`);
    return;
  }
  if (e.target.closest('[data-open-rocket-bag]')) {
    dialog.close();
    bagView = 'rocket';
    switchProfileTab('bag');
    refreshBag();
  }
});
if ($('noelBannerModels') && window.PKM_CHRISTMAS) {
  void import('./christmas-3d.js?v=20261219noel3d2').then(module => {
    module.mountChristmasModels($('noelBannerModels'), window.PKM_CHRISTMAS.ITEMS.filter(item => item.dexId === 25 || item.dexId === 151), { interactive: false });
  }).catch(() => {});
}
$('championDialog')?.addEventListener('close', () => clearInterval(championTimer));
$('championDialog')?.addEventListener('click', (e) => {
  const t = e.target;
  if (t === $('championDialog') || t.closest('[data-cp-close]')) $('championDialog').close();
  else if (t.closest('[data-cp-tab]')) {
    Object.assign(champion, { tab: t.closest('[data-cp-tab]').dataset.cpTab, msg: '' });
    renderChampion();
  } else if (t.closest('[data-cp-pick]')) toggleChampionPick(t.closest('[data-cp-pick]').dataset.cpPick);
  else if (t.closest('[data-cp-save]')) void saveChampion();
  else if (t.closest('[data-cp-cancel]')) void cancelChampion();
  else if (t.closest('[data-cp-shop]')) { $('championDialog').close(); switchProfileTab('shop'); }
  else if (champion.tab === 'bracket' && champion.bracket && t.closest('.cbk-seat[data-p]')) {
    champion.peek = Number(t.closest('.cbk-seat').dataset.p);
    renderChampion();
    $('championDetail').querySelector('.cp-peek')?.scrollIntoView({ block: 'nearest' });
  }
});

// Slider banner su kien tren Trang chu
(function initEventBanner() {
  // Hết sự kiện điểm danh → bỏ banner, nút điểm danh; đang có sự kiện → chỉ giữ banner của sự kiện đó.
  if (!window.PKM_EVENT_ON) document.querySelectorAll('[data-event-only]').forEach((el) => el.remove());
  document.querySelectorAll('[data-checkin-ev]').forEach((el) => { if (el.dataset.checkinEv !== window.PKM_CHECKIN_EVENT) el.remove(); });
  if ($('newyearBannerTitle') && vnToday() < '2027-01-01') $('newyearBannerTitle').textContent = 'Tạm biệt 2026';
  if (!window.PKM_CHAMPIONS_ON) document.querySelectorAll('[data-champions-only]').forEach((el) => el.remove());
  const slides = Array.from(document.querySelectorAll('#hubEvSlides .ev-slide'));
  if (!slides.length) return;
  $('hubEvDots').innerHTML = slides.map((_, i) => `<button type="button" class="ev-dot" aria-label="Sự kiện ${i + 1}"></button>`).join('');
  const dots = Array.from($('hubEvDots').children);
  const n = slides.length;
  const banner = $('hubEventBanner');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // pos là vị trí liên tục (1.5 = giữa banner 2 và 3), chạy vòng nên vuốt mãi một chiều vẫn được.
  let pos = 0;
  let raf = 0;
  let drag = null;
  let swiped = false;
  let touchedAt = 0;
  const draw = () => {
    const cur = ((Math.round(pos) % n) + n) % n;
    slides.forEach((s, i) => {
      const d = (i - pos) - n * Math.round((i - pos) / n);
      s.style.transform = `translate3d(${d * 100}%, 0, 0)`;
      s.style.visibility = Math.abs(d) < 0.999 ? 'visible' : 'hidden';
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === cur));
  };
  const goTo = (target) => {
    homeBusyAt = performance.now();
    cancelAnimationFrame(raf);
    const from = pos;
    const t0 = performance.now();
    const step = (now) => {
      const t = still ? 1 : Math.min(1, Math.max(0, now - t0) / 360);
      pos = t < 1 ? from + (target - from) * (1 - (1 - t) ** 3) : ((target % n) + n) % n;
      draw();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    step(t0);
  };
  dots.forEach((d, i) => d.addEventListener('click', () => { touchedAt = Date.now(); goTo(i); }));
  draw();
  if (n < 2) return;

  banner.addEventListener('pointerdown', (e) => {
    swiped = false;
    if (drag || !e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, on: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  });
  banner.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      cancelAnimationFrame(raf);
      Object.assign(drag, { on: true, x: e.clientX, from: pos });
      banner.setPointerCapture(e.pointerId);
      return;
    }
    const dt = e.timeStamp - drag.lastT;
    if (dt > 0) Object.assign(drag, { v: (e.clientX - drag.lastX) / dt, lastX: e.clientX, lastT: e.timeStamp });
    pos = drag.from - Math.max(-1, Math.min(1, dx / banner.clientWidth));
    draw();
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { on, from, v, lastT } = drag;
    drag = null;
    touchedAt = Date.now();
    if (!on) return;
    swiped = e.type === 'pointerup';
    const moved = pos - from;
    const flick = e.type === 'pointerup' && Math.abs(v) > 0.35 && e.timeStamp - lastT < 80 ? -Math.sign(v) : 0;
    const base = Math.round(from);
    // Vuốt nhanh, hoặc kéo quá 1/4 banner → sang banner kế; kéo ít thì trả về chỗ cũ.
    const dir = flick ? (Math.sign(moved) === flick ? flick : 0) : Math.abs(moved) > 0.25 ? Math.sign(moved) : 0;
    goTo(base + dir);
  };
  for (const type of ['pointerup', 'pointercancel']) banner.addEventListener(type, endDrag);
  // Cảm ứng: lúc banner giành con trỏ, nút bên trong cũng phát lostpointercapture — cái đó không phải nhấc tay.
  banner.addEventListener('lostpointercapture', (e) => { if (e.target === banner) endDrag(e); });
  // Vuốt xong không tính là bấm vào banner.
  banner.addEventListener('click', (e) => {
    if (!swiped) return;
    swiped = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  banner.addEventListener('dragstart', (e) => e.preventDefault());

  if (!still) {
    setInterval(() => {
      if (!drag && Date.now() - touchedAt > 6000 && !$('tabHome')?.hidden && !document.hidden && !document.querySelector('dialog[open], .is-warm')) goTo(Math.round(pos) + 1);
    }, 6000);
  }
})();

sb.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT') route();
  // Tab khác vừa đăng nhập tài khoản khác → tab này chuyển theo, không hiện hồ sơ / chợ của tài khoản cũ.
  const uid = session?.user?.id;
  if (uid && myUserId && uid !== myUserId && !$('viewProfile').hidden) setTimeout(route, 0);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && myId && !$('viewProfile').hidden) {
    void profileRefresh?.run();
    void walletRefresh?.run();
    void loadCheckin(); // qua ngày mới thì hiện quà mới
    void loadChampion();
  }
});
window.addEventListener('online', () => {
  void profileRefresh?.run();
  void walletRefresh?.run();
});
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  void profileRefresh?.run();
  void walletRefresh?.run();
});
// Hoãn tự động tải lại khi người chơi đang gửi thao tác, mở mã QR nạp hoặc đang gõ liệu.
window.PKM_DEFER_RELOAD = () => {
  if (optimisticInFlight > 0 || walletOptimisticPending > 0 || expQueuePending > 0) return true;
  if (itemUse.busy || moveSwap.busy || checkin.busy || champion.busy || notice.busy) return true;
  if (rsState.busy || rsState.loading) return true;
  if (activeProfileTab === 'invoice') return true;
  const el = document.activeElement;
  if (el && !el.disabled && !el.readOnly) {
    if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
    if (el.tagName === 'INPUT' && !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(String(el.type || '').toLowerCase())) {
      return true;
    }
  }
  return false;
};
renderChristmasEvent();
renderRocketEvent();

// ============================================================================
// Trung tâm nghiên cứu — Thiết kế gọn, hình ảnh & Pokémon 3D làm trung tâm
// Chỉ mở khi window.PKM_RESEARCH_ON = true (Web Bản Thử bật sẵn).
// ============================================================================
const rsState = {
  sub: 'survey', // 'survey' | 'mega'
  data: null,
  loadedAt: 0,
  session: 0,
  revision: 0,
  statusRequest: null,
  busy: false,
  loading: false,
  msg: '',
  tone: '',
  timer: 0,
  builderOpen: false,
  builderTeam: 1,
  area: 'forest',
  hours: 2,
  uids: [],
  onlyMatch: false,
  showPasses: false,
  showLogs: false,
  craftQty: { exp_candy_1: 1, exp_candy_5: 1, exp_candy_10: 1 },
  topicSearch: '',
  topicGroup: 'all', // 'all' | 'mega' | 'special'
  topicOwnedOnly: true,
  topicAwakenedOnly: false,
  topicConfirmKey: '',
  quizFeedback: null, // kết quả câu vừa trả lời (lượt đang mở hay không là do máy chủ: activeQuest.nextQuiz)
  quizQuitAsk: false,
  quizShown: false,
  activeTaskHint: '',
  trialMonUid: '',
  cancelConfirmId: '',
  speedupConfirmId: '',
  rewardModal: null,
  awakenModal: null,
  inc: null, // { tripId, view, say } — hộp xử lý sự cố đang mở
  eventsBound: false,
};

function resetResearchSession() {
  rsState.session++;
  rsState.revision++;
  rsState.statusRequest = null;
  rsState.data = null;
  rsState.loadedAt = 0;
  rsState.busy = false;
  rsState.loading = false;
  rsState.msg = '';
  rsState.tone = '';
  rsState.uids = [];
  rsState.builderOpen = false;
  rsState.quizFeedback = null;
  rsState.quizQuitAsk = false;
  rsState.rewardModal = null;
  rsState.awakenModal = null;
  rsState.inc = null;
  rsState.trialMonUid = '';
  rsState.activeTaskHint = '';
  rsState.cancelConfirmId = '';
  rsState.speedupConfirmId = '';
  rsState.topicConfirmKey = '';
}

const RS_CANDY_IMG = {
  exp_candy_1: 'assets/shop/exp-candy-s.webp',
  exp_candy_5: 'assets/shop/exp-candy.webp',
  exp_candy_10: 'assets/shop/exp-candy-l.webp',
};
const RS_CANDY_BADGE = { exp_candy_1: '+1k', exp_candy_5: '+5k', exp_candy_10: '+10k' };
const RS_MEGA_STONE_IMG = 'assets/shop/mega-stone-awaken.png';
const RS_CRYSTAL_IMG = 'assets/shop/research-crystal.png';
// Đồ nhặt được nhờ xử lý sự cố thám hiểm (chỉ hiện lúc Nhận chuyến) — khớp INCIDENT_ITEMS trong live-bridge/research-incidents.
const RS_INC_ITEMS = {
  ultra: { name: 'Ultra Ball', img: 'assets/shop/ultra-ball.svg' },
  move: { name: 'Thẻ Đổi Chiêu Thức', img: 'assets/shop/move-card.webp' },
};
const rsIncItemList = (items) => Object.entries(items || {})
  .filter(([k, n]) => RS_INC_ITEMS[k] && n0(n) > 0)
  .map(([k, n]) => ({ key: k, qty: n0(n), ...RS_INC_ITEMS[k] }));
// Ảnh kẻ địch của sự cố: '94' hoặc '720-unbound' (dạng riêng).
const rsIncArt = (img) => {
  const [dex, form] = String(img || '').split('-');
  return monArt({ dexId: Number(dex) || 0, formKey: form ? `${Number(dex) || 0}:${form}` : null });
};
const rsTripPaused = (t) => Boolean(t?.paused && t?.incident);
const rsTripReady = (t, now) => !rsTripPaused(t) && (Boolean(t?.ready) || n0(t?.endsAt) <= now);
const RS_AREA_BG = {
  forest: 'assets/bg/battle-neon.jpg',
  sea: 'assets/bg/battle-event-dialga.jpg',
  volcano: 'assets/bg/battle-firetemple.jpg',
  ruins: 'assets/bg/battle-event-mewtwo.jpg',
  idle: 'assets/bg/pvp-arena-tech.jpg',
};
const RS_AREA_SHORT = { forest: 'Rừng Cổ', sea: 'Vịnh Biển', volcano: 'Núi Lửa', ruins: 'Đền Cổ' };
const rsAreaBg = (cfg, id) => cfg?.areas?.[id]?.bg || RS_AREA_BG[id] || RS_AREA_BG.idle;
const rsAreaShort = (cfg, id) => cfg?.areas?.[id]?.short || RS_AREA_SHORT[id] || cfg?.areas?.[id]?.name || id;

const fmtSamples = (cent) => {
  const c = Math.round(n0(cent));
  if (c % 100 === 0) return Math.round(c / 100).toLocaleString('vi-VN');
  return (c / 100).toLocaleString('vi-VN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};
const fmtCountdown = (ms) => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};
const calcSpeedupCost = (endsAt, now, minsPerCoin = 15) => {
  const rem = n0(endsAt) - now;
  if (rem <= 0) return 0;
  return Math.max(1, Math.ceil(rem / (Math.max(1, n0(minsPerCoin)) * 60e3)));
};
const rsNow = () => (rsState.data ? n0(rsState.data.now) + Math.max(0, Date.now() - n0(rsState.loadedAt)) : Date.now());
const fmtDateShort = (ms) => {
  if (!ms) return '';
  try { return new Date(ms).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }); } catch { return ''; }
};

function setRsMsg(text, tone = '') {
  rsState.msg = String(text || '');
  rsState.tone = tone;
}

function stopResearchTimer() {
  if (rsState.timer) {
    clearInterval(rsState.timer);
    rsState.timer = 0;
  }
}

// Bấm ✕ / Esc trong bảng câu hỏi: lượt còn mở thì hỏi lại trước khi thoát (thoát = tính sai), xong lượt rồi thì đóng luôn.
function closeQuizResult() {
  rsState.quizFeedback = null;
  rsState.quizQuitAsk = false;
  renderResearch();
}
function askQuitQuiz() {
  if (rsState.busy) return;
  if (!rsState.data?.activeQuest?.nextQuiz) { closeQuizResult(); return; }
  rsState.quizQuitAsk = true;
  renderResearch();
}

function ensureResearchTimer() {
  if (rsState.timer) return;
  rsState.timer = setInterval(() => {
    if (activeProfileTab !== 'research') {
      stopResearchTimer();
      return;
    }
    if (document.hidden || !rsState.data || rsState.busy || rsState.loading) return;
    const now = rsNow();
    let changedReady = false;
    document.querySelectorAll('#tabResearch [data-rs-end]').forEach((el) => {
      const end = Number(el.dataset.rsEnd) || 0;
      const rem = end - now;
      if (rem <= 0) {
        if (el.dataset.rsDone !== '1') { el.dataset.rsDone = '1'; changedReady = true; }
        const quizOver = Boolean(el.closest('.rs-quiz-clock'));
        el.textContent = quizOver ? 'Hết giờ' : 'Xong!';
        if (quizOver) {
          rsState.quizFeedback = null;
          rsState.quizQuitAsk = false;
          setRsMsg('Hết 5 phút chưa trả lời: lượt này tính là sai, chờ 1 giờ rồi làm lại.', 'warn');
        }
      } else {
        el.textContent = fmtCountdown(rem);
      }
    });
    const minsPerCoin = n0(rsState.data?.cfg?.speedupMinutesPerCoin || 15);
    document.querySelectorAll('#tabResearch [data-rs-speedup-end]').forEach((el) => {
      const end = Number(el.dataset.rsSpeedupEnd) || 0;
      const cost = calcSpeedupCost(end, now, minsPerCoin);
      if (cost <= 0) {
        if (el.dataset.rsSpeedDone !== '1') { el.dataset.rsSpeedDone = '1'; changedReady = true; }
      } else {
        el.textContent = el.dataset.rsSpeedupMode === 'confirm' ? `⚡ Xong (${cost} xu)` : `⚡ ${cost} xu`;
      }
    });
    if (changedReady) void loadResearchStatus({ silent: true, force: true });
  }, 1000);
}

async function loadResearchStatus({ silent = false, force = false } = {}) {
  if (!window.PKM_RESEARCH_ON || !myId || rsState.busy) return;
  if (rsState.statusRequest) return rsState.statusRequest.promise;
  // Brief cache for tab switches; countdowns continue locally without reading Supabase.
  if (!force && rsState.data && Date.now() - rsState.loadedAt < 15000) { renderResearch(); return; }
  const request = { account: myId, session: rsState.session, revision: rsState.revision, promise: null };
  rsState.statusRequest = request;
  const current = () => myId === request.account && rsState.session === request.session;
  if (!silent) { rsState.loading = true; renderResearch(); }
  request.promise = (async () => {
    try {
      const { data, error } = await sb.rpc('research_status');
      if (!current() || rsState.revision !== request.revision) return;
      if (error) setRsMsg(errText(error), 'err');
      else if (data) {
        rsState.data = data;
        rsState.loadedAt = Date.now();
      }
    } catch (err) {
      if (current() && rsState.revision === request.revision) setRsMsg(errText(err), 'err');
    } finally {
      if (rsState.statusRequest === request) rsState.statusRequest = null;
      if (current()) {
        rsState.loading = false;
        if (!rsState.busy) renderResearch();
      }
    }
  })();
  return request.promise;
}

async function openResearchTab() {
  if (!window.PKM_RESEARCH_ON) return;
  bindResearchEvents();
  ensureResearchTimer();
  await loadResearchStatus();
}

function rsCalcPreview(areaDef, hours, teamNo, selectedMons, hasContract, cfg) {
  const count = selectedMons.length;
  if (!count || !areaDef || !cfg) return null;
  const baseCent = hours * n0(cfg.basePerHourCent || 100);
  const sizeFactor = Number(cfg.sizeFactor?.[count] ?? 1);
  const teamFactor = teamNo === 2 ? Number(cfg.team2Factor ?? 0.5) : 1;
  const areaSet = new Set(areaDef.types || []);
  let matchedCount = 0;
  for (const m of selectedMons) {
    if ((m.types || []).some((t) => areaSet.has(String(t).toLowerCase()))) matchedCount += 1;
  }
  const areaBonus = Number((matchedCount * Number(cfg.areaBonusPerMon ?? 0.1)).toFixed(2));
  const contractBonus = hasContract ? Number(cfg.contractBonus ?? 0.25) : 0;
  const yieldCent = Math.round(baseCent * sizeFactor * teamFactor * (1 + areaBonus + contractBonus));
  const expBase = Math.round(hours * n0(cfg.expPerHour || 1000) * teamFactor);
  const expMatch = Math.round(expBase * (1 + Number(cfg.expMatchBonus ?? 0.3)));
  return { baseCent, sizeFactor, teamFactor, matchedCount, areaBonus, contractBonus, yieldCent, expBase, expMatch };
}

async function rsCall(rpcName, args, okTextBuilder) {
  if (rsState.busy) return;
  const account = myId;
  const session = rsState.session;
  rsState.revision++; // An earlier status read must not overwrite the mutation result.
  rsState.busy = true;
  renderResearch();
  try {
    const { data, error } = await sb.rpc(rpcName, args || {});
    if (myId !== account || rsState.session !== session) return;
    if (error) {
      setRsMsg(errText(error), 'err');
      return;
    }
    if (data?.status) {
      rsState.data = data.status;
      rsState.loadedAt = Date.now();
    }
    setRsMsg(typeof okTextBuilder === 'function' ? okTextBuilder(data) : (okTextBuilder || 'Xong!'), 'ok');
    renderResearch(); // Show the authoritative result before refreshing related data.
    const statusOnly = ['research_pick_topic', 'research_analysis_start', 'research_trial_arm', 'research_weekly_claim', 'research_incident_choose', 'research_quiz_start', 'research_quiz_quit'];
    if (!statusOnly.includes(rpcName)) {
      const refreshes = [];
      if (!['research_craft', 'research_buy_pass', 'research_awaken_claim', 'research_analysis_claim'].includes(rpcName)) refreshes.push(loadProfile(account, { force: true }));
      if (rpcName !== 'research_send') refreshes.push(loadWallet({ force: true }));
      await Promise.all(refreshes);
    }
  } catch (err) {
    if (myId === account && rsState.session === session) setRsMsg(errText(err), 'err');
  } finally {
    if (myId === account && rsState.session === session) {
      rsState.busy = false;
      renderResearch();
    }
  }
}

function renderRsDrawers(st) {
  if (!rsState.showLogs) return '';
  const logs = st.logs || [];
  return `<div class="rs-drawer">${logs.length
    ? `<div class="rs-log-list">${logs.slice(0, 12).map((l) => `<div class="rs-log-row"><span>${esc(l.note)}</span><time>${fmtDateShort(l.at)}</time></div>`).join('')}</div>`
    : '<div class="rs-empty">Trống</div>'}</div>`;
}

function renderResearchSurvey(st) {
  const cfg = st.cfg || {};
  const areas = Object.values(cfg.areas || {});
  const now = rsNow();
  const remDaily = Math.max(0, n0(st.dailyCapCent) - n0(st.dailySampleCent));
  const trips = Array.isArray(st.trips) ? st.trips : [];
  const readyTrips = trips.filter((t) => rsTripReady(t, now) && !t.aborted);
  const pausedTrips = trips.filter(rsTripPaused);
  const unlock = st.unlock || { unlocked: true, ownedCount: 0, sessions: 0, minOwned: 10, minSessions: 2 };

  const stageHtml = (teamNo) => {
    const locked = teamNo === 2 && !st.team2Unlocked;
    const trip = trips.find((t) => t.teamNo === teamNo);
    if (locked) {
      const pct = Math.min(100, (n0(st.tripsDone) / Math.max(1, n0(cfg.team2ReqTrips || 10))) * 100);
      return `<article class="rs-stage is-compact is-locked">
        <div class="rs-stage-compact-row">
          <span class="rs-stage-name">🔒 Đội 2 <span class="rs-pill is-gold">50%</span></span>
          <span class="rs-pill is-gold tnum">${n0(st.tripsDone)}/${n0(cfg.team2ReqTrips || 10)} chuyến</span>
        </div>
        <div class="rs-bar is-gold"><i style="width:${pct}%"></i></div>
      </article>`;
    }
    if (!trip) {
      return `<article class="rs-stage is-compact is-idle">
        <div class="rs-stage-compact-row">
          <span class="rs-stage-name">Đội ${teamNo} ${teamNo === 2 ? '<span class="rs-pill is-gold">50%</span>' : ''} <small class="rs-stage-sub">Sẵn sàng</small></span>
          <button type="button" class="rs-btn-teal rs-btn-xs" data-rs-open-builder="${teamNo}" ${!unlock.unlocked || rsState.busy ? 'disabled' : ''}>+ Lập đội</button>
        </div>
      </article>`;
    }
    const isReady = rsTripReady(trip, now);
    const bg = rsAreaBg(cfg, trip.area);
    const areaTypes = cfg.areas?.[trip.area]?.types || [];
    const minsPerCoin = n0(cfg.speedupMinutesPerCoin || 15);
    // Còn sự cố phía trước: tăng tốc chỉ tới mốc đó (stopAt) — giá tính theo quãng đó.
    const stopAt = n0(trip.stopAt) || n0(trip.endsAt);
    const speedCost = calcSpeedupCost(stopAt, now, minsPerCoin);
    const confirmCancel = rsState.cancelConfirmId === trip.id;
    const confirmSpeed = rsState.speedupConfirmId === trip.id;
    const cancelBtns = confirmCancel
      ? `<button type="button" class="rs-btn-ghost rs-btn-xs rs-btn-danger" data-rs-cancel-yes="${esc(trip.id)}" ${rsState.busy ? 'disabled' : ''}>Hủy</button>
         <button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-cancel-no>Giữ</button>`
      : `<button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-cancel="${esc(trip.id)}" title="Hủy chuyến" ${rsState.busy ? 'disabled' : ''}>✕</button>`;
    const monsHtml = `<div class="rs-stage-mons">
        ${(trip.mons || []).map((m) => `<div class="rs-stage-mon"><img ${monArt(m)} alt="${esc(m.name)}"><span>${esc(m.name)}</span></div>`).join('')}
      </div>`;
    if (rsTripPaused(trip)) {
      const v = trip.incident;
      return `<article class="rs-stage is-paused" style="background-image:url('${bg}')">
      <div class="rs-stage-top">
        <span class="rs-stage-name">${esc(rsAreaShort(cfg, trip.area))} · ${areaTypes.slice(0, 4).map((t) => typeIcon(t)).join('')}</span>
        <span class="rs-pill is-red">⏸ Tạm dừng</span>
      </div>
      ${monsHtml}
      <button type="button" class="rs-inc-strip ${v.hard ? 'is-hard' : ''}" data-rs-inc-open="${esc(trip.id)}">
        <img class="rs-inc-strip-enemy ${v.enemy?.shadow ? 'is-shadow' : ''}" ${rsIncArt(v.enemy?.img)} alt="">
        <span class="rs-inc-strip-txt"><small>⚠ ${v.hard ? 'Sự cố khó' : 'Sự cố'}</small><b>${esc(v.title)}</b></span>
        <span class="rs-btn-red rs-btn-xs">Xử lý →</span>
      </button>
      <div class="rs-stage-foot">
        <span class="rs-pill">Chuyến dừng tới khi xử lý xong</span>
        <div class="rs-stage-btns">${cancelBtns}</div>
      </div>
    </article>`;
    }
    if (trip.aborted) {
      return `<article class="rs-stage is-aborted" style="background-image:url('${bg}')">
      <div class="rs-stage-top">
        <span class="rs-stage-name">${esc(rsAreaShort(cfg, trip.area))} · ${areaTypes.slice(0, 4).map((t) => typeIcon(t)).join('')}</span>
        <span class="rs-pill is-red">✕ Phải huỷ</span>
      </div>
      ${monsHtml}
      <div class="rs-stage-foot">
        <span class="rs-pill is-red">Chuyến bị huỷ vì sự cố</span>
        <div class="rs-stage-btns">
          <button type="button" class="rs-btn-ghost rs-btn-danger" data-rs-collect="${esc(trip.id)}" ${rsState.busy ? 'disabled' : ''}>Đưa đội về</button>
        </div>
      </div>
    </article>`;
    }
    return `<article class="rs-stage ${isReady ? 'is-ready' : 'is-running'}" style="background-image:url('${bg}')">
      <div class="rs-stage-top">
        <span class="rs-stage-name">${esc(rsAreaShort(cfg, trip.area))} · ${areaTypes.slice(0, 4).map((t) => typeIcon(t)).join('')}</span>
        <span class="rs-pill ${isReady ? 'is-gold' : 'is-teal'} tnum">${isReady ? 'Xong!' : `<span data-rs-end="${n0(trip.endsAt)}">${fmtCountdown(n0(trip.endsAt) - now)}</span>`}</span>
      </div>
      <div class="rs-stage-mons">
        ${(trip.mons || []).map((m) => `<div class="rs-stage-mon"><img ${monArt(m)} alt="${esc(m.name)}"><span>${esc(m.name)}</span></div>`).join('')}
      </div>
      <div class="rs-stage-foot">
        <span class="rs-pill ${isReady ? 'is-gold' : ''}">${isReady ? '✦ Sẵn sàng nhận thưởng' : `Đang thám hiểm · ${n0(trip.hours)}g`}</span>
        <div class="rs-stage-btns">
          ${isReady
            ? `<button type="button" class="rs-btn-gold" data-rs-collect="${esc(trip.id)}" ${rsState.busy ? 'disabled' : ''}>Nhận</button>`
            : (confirmCancel
              ? `<button type="button" class="rs-btn-ghost rs-btn-xs rs-btn-danger" data-rs-cancel-yes="${esc(trip.id)}" ${rsState.busy ? 'disabled' : ''}>Hủy</button>
                 <button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-cancel-no>Giữ</button>`
              : (confirmSpeed
                ? `<button type="button" class="rs-btn-gold rs-btn-xs" data-rs-speedup-yes="${esc(trip.id)}" data-rs-speedup-end="${stopAt}" data-rs-speedup-mode="confirm" ${rsState.busy || currentCoins < speedCost ? 'disabled' : ''}>⚡ Xong (${speedCost} xu)</button>
                   <button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-speedup-no>Hủy</button>`
                : `<button type="button" class="rs-btn-gold rs-btn-xs" data-rs-speedup="${esc(trip.id)}" data-rs-speedup-end="${stopAt}" title="Tăng tốc (${speedCost} xu · 1 xu/${minsPerCoin} phút)" ${rsState.busy ? 'disabled' : ''}>⚡ ${speedCost} xu</button>
                   <button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-cancel="${esc(trip.id)}" title="Hủy chuyến" ${rsState.busy ? 'disabled' : ''}>✕</button>`))}
        </div>
      </div>
    </article>`;
  };

  const selectedArea = cfg.areas?.[rsState.area] || areas[0];
  if (selectedArea && rsState.area !== selectedArea.id) rsState.area = selectedArea.id;
  const idleTeamNo = !trips.some((t) => t.teamNo === 1) ? 1 : (st.team2Unlocked && !trips.some((t) => t.teamNo === 2) ? 2 : 0);

  let builderHtml = '';
  if (rsState.builderOpen && selectedArea) {
    const areaDef = selectedArea;
    const areaTypeSet = new Set(areaDef?.types || []);
    const boxMons = (lastProfile?.box || []).filter(Boolean);
    const sortedBox = [...boxMons].sort((a, b) => {
      const am = Number((a.types || []).some((t) => areaTypeSet.has(String(t).toLowerCase())));
      const bm = Number((b.types || []).some((t) => areaTypeSet.has(String(t).toLowerCase())));
      if (bm !== am) return bm - am;
      return n0(b.level) - n0(a.level);
    });
    const filteredBox = rsState.onlyMatch
      ? sortedBox.filter((m) => (m.types || []).some((t) => areaTypeSet.has(String(t).toLowerCase())))
      : sortedBox;
    const validSelected = rsState.uids.filter((u) => boxMons.some((m) => m.uid === u)).slice(0, 3);
    rsState.uids = validSelected;
    const pickedMons = validSelected.map((u) => boxMons.find((m) => m.uid === u)).filter(Boolean);

    builderHtml = `<section class="rs-builder">
      <div class="rs-builder-head">
        <span class="rs-stage-name">Đội ${rsState.builderTeam} · ${esc(areaDef.short || areaDef.name)}</span>
        <button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-close-builder title="Đóng">✕</button>
      </div>
      <div class="rs-builder-bar">
        <div class="rs-seg">${(cfg.hours || [2, 4, 8]).map((h) => `<button type="button" class="${rsState.hours === h ? 'on' : ''}" data-rs-hours="${h}">${h}g</button>`).join('')}</div>
        <button type="button" class="rs-btn-gold rs-btn-xs" data-rs-autopick>⚡ Tự chọn 3</button>
        <button type="button" class="rs-btn-ghost rs-btn-xs ${rsState.onlyMatch ? 'on' : ''}" data-rs-toggle-match style="${rsState.onlyMatch ? 'border-color:var(--rs-gold-line);color:#fde68a;background:var(--rs-gold-dim)' : ''}">★ Đúng hệ</button>
        ${validSelected.length ? '<button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-clear-picks>Xóa</button>' : ''}
      </div>
      ${filteredBox.length
        ? `<div class="rs-mon-grid">
          ${filteredBox.map((m) => {
            const on = rsState.uids.includes(m.uid);
            const match = (m.types || []).some((t) => areaTypeSet.has(String(t).toLowerCase()));
            return `<button type="button" class="rs-mon-tile ${on ? 'on' : ''} ${match ? 'is-match' : ''}" data-rs-pick-uid="${esc(m.uid)}">
              ${on ? '<span class="rs-badge-tl">✓</span>' : ''}
              ${match ? '<span class="rs-badge-tr">+10%</span>' : ''}
              <img class="art" ${monArt(m)} alt="" loading="lazy">
              <b>${esc(m.name)}</b>
              <small>Lv.${n0(m.level)}</small>
            </button>`;
          }).join('')}
        </div>`
        : '<div class="rs-empty">Không tìm thấy Pokémon</div>'}
      <div class="rs-builder-foot">
        <div class="rs-slots-preview">
          ${[0, 1, 2].map((i) => {
            const pm = pickedMons[i];
            return pm
              ? `<button type="button" class="rs-slot-dot filled" data-rs-unpick-uid="${esc(pm.uid)}" title="Bỏ ${esc(pm.name)}"><img ${monArt(pm)} alt="${esc(pm.name)}"><i>×</i></button>`
              : '<span class="rs-slot-dot"></span>';
          }).join('')}
        </div>
        <button type="button" class="rs-btn-teal rs-btn-launch" data-rs-send ${!pickedMons.length || rsState.busy || !unlock.unlocked ? 'disabled' : ''}>Xuất phát (${validSelected.length}/3)</button>
      </div>
    </section>`;
  }

  const galleryHtml = selectedArea ? `<section class="rs-expedition-box">
    <div class="rs-story-banner" style="background-image:url('${rsAreaBg(cfg, selectedArea.id)}')">
      <div class="rs-story-head">
        <b>${esc(selectedArea.name)}</b>
        <span class="rs-type-icons">${(selectedArea.types || []).map((t) => typeIcon(t)).join('')}</span>
        ${rsState.builderOpen
          ? `<button type="button" class="rs-btn-ghost rs-btn-xs" data-rs-close-builder>Đóng đội</button>`
          : (idleTeamNo
            ? `<button type="button" class="rs-btn-teal rs-btn-xs" data-rs-open-builder="${idleTeamNo}" ${!unlock.unlocked || rsState.busy ? 'disabled' : ''}>Thám hiểm →</button>`
            : '')}
      </div>
      <p class="rs-story-txt">${esc(selectedArea.story || '')}</p>
    </div>
    ${builderHtml}
    <div class="rs-area-grid">
      ${areas.map((a) => `<button type="button" class="rs-area-tile ${rsState.area === a.id ? 'on' : ''}" data-rs-area="${esc(a.id)}" style="background-image:url('${rsAreaBg(cfg, a.id)}')" title="${esc(a.name)}">
        <b>${esc(a.short || a.name)}</b>
        <div class="rs-type-icons">${(a.types || []).map((t) => typeIcon(t)).join('')}</div>
      </button>`).join('')}
    </div>
  </section>` : '';

  const recipes = Object.values(cfg.recipes || {});
  return `
    ${!unlock.unlocked ? `<div class="rs-lock-chip">🔒 ${unlock.ownedCount}/${unlock.minOwned} PKM · ${unlock.sessions}/${unlock.minSessions} live</div>` : ''}
    ${pausedTrips.map((t) => `<button type="button" class="rs-inc-banner" data-rs-inc-open="${esc(t.id)}">
      <span>⚠ <b>Đội ${n0(t.teamNo)}</b> gặp sự cố ở ${esc(rsAreaShort(cfg, t.area))} — chuyến đang tạm dừng.</span><b>Xử lý →</b>
    </button>`).join('')}
    <div class="rs-stages">${stageHtml(1)}${stageHtml(2)}</div>
    ${readyTrips.length >= 2 ? `<button type="button" class="rs-btn-gold" style="align-self:flex-end" data-rs-collect-all ${rsState.busy ? 'disabled' : ''}>Nhận hết (${readyTrips.length})</button>` : ''}
    ${galleryHtml}
    <section class="rs-craft-box">
      <div class="rs-craft-head">
        <img class="rs-crystal-ico" src="${RS_CRYSTAL_IMG}" alt="">
        <b>Ghép Tinh Thể → Kẹo EXP</b>
      </div>
      <div class="rs-craft-list">
        ${recipes.map((rec) => {
          const qty = Math.max(1, Math.min(99, Math.floor(Number(rsState.craftQty[rec.key]) || 1)));
          const cost = rec.cent * qty;
          const can = n0(st.sampleCent) >= cost && !rsState.busy;
          return `<div class="rs-craft-row">
            <div class="rs-craft-item">
              <div class="rs-candy-img">
                <img src="${esc(RS_CANDY_IMG[rec.key] || RS_CANDY_IMG.exp_candy_1)}" alt="">
                <i>${RS_CANDY_BADGE[rec.key] || ''}</i>
              </div>
              <div class="rs-craft-name">
                <b>${esc(rec.name)}</b>
                <small>+${fmtNum(rec.exp)} EXP</small>
              </div>
            </div>
            <span class="rs-craft-cost tnum"><img class="rs-crystal-ico" src="${RS_CRYSTAL_IMG}" alt=""> ${fmtSamples(cost)}</span>
            <div class="rs-craft-act">
              <input class="rs-qty" type="number" min="1" max="99" value="${qty}" data-rs-qty="${esc(rec.key)}" aria-label="${esc(rec.name)}">
              <button type="button" class="rs-btn-teal" data-rs-craft="${esc(rec.key)}" ${can ? '' : 'disabled'}>Ghép</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>
    ${renderRsDrawers(st)}`;
}

// ---- Hình của câu hỏi Thức tỉnh. Mã hình do live-bridge/research-quiz.mjs sinh ra (giải thích ở đầu file đó).
const RS_STAT_PIC = [['❤️', 'Máu'], ['⚔️', 'Tấn công'], ['🛡️', 'Phòng thủ'], ['🔮', 'Công ĐB'], ['🌀', 'Thủ ĐB'], ['💨', 'Tốc độ']];
const RS_STAT_COLOR = ['#4ade80', '#fb923c', '#facc15', '#60a5fa', '#a78bfa', '#f472b6'];
const rsPicIsArt = (code) => /^[msg]:/.test(String(code || ''));
function rsQuizPic(code, reveal = false) {
  const c = String(code || '');
  const body = c.slice(2);
  if (c.startsWith('m:') || c.startsWith('s:')) {
    const [, dex, form, shiny, hue] = body.match(/^(\d+)(?::([a-z0-9_-]+))?(\*)?(?:~(\d+))?$/i) || [];
    if (!dex) return '';
    const art = form ? megaFormArtAttr(Number(dex), `${dex}:${form}`, Boolean(shiny)) : monArt({ dexId: Number(dex), formKey: null, isShiny: Boolean(shiny) });
    const shadow = c.startsWith('s:') && !reveal;
    return `<img class="rs-qp-mon ${shadow ? 'is-shadow' : ''}" ${art} alt="" draggable="false"${hue ? ` style="filter:hue-rotate(${n0(hue)}deg)"` : ''}>`;
  }
  if (c.startsWith('t:')) return `<span class="rs-qp-types">${body.split('+').map((t) => typeIcon(t)).join('')}</span>`;
  if (c.startsWith('c:')) {
    const [type, kind] = body.split(':');
    return `<span class="rs-qp-types">${typeIcon(type)}<em>${kind === 'physical' ? '⚔️' : '🔮'}</em></span>`;
  }
  if (c.startsWith('x:')) return `<span class="rs-qp-stats">${body.split('>').map((i) => RS_STAT_PIC[n0(i)]?.[0] || '').join('')}</span>`;
  if (c.startsWith('b:')) return `<img class="rs-qp-bikip" src="${bikipIcon(body)}" alt="" draggable="false">`;
  if (c.startsWith('g:')) {
    const vals = body.split(',').map(n0);
    return `<span class="rs-qp-chart">${vals.map((v, i) => `<span><small>${['Máu', 'Công', 'Thủ', 'C.ĐB', 'T.ĐB', 'Tốc'][i]}</small><i style="width:${Math.min(100, Math.round(v / 1.8))}%;background:${RS_STAT_COLOR[i]}"></i></span>`).join('')}</span>`;
  }
  return '';
}
// Khung hình riêng đầu câu: chỉ khi có 2 con (đối đầu / biến đổi) hoặc bóng đen cần đoán; câu khác thì ảnh nằm cạnh chữ.
const rsQuizHasScene = (q) => Array.isArray(q?.hero) && (q.hero.length > 1 || String(q.hero[0] || '').startsWith('s:'));
function rsQuizScene(q, reveal = false) {
  if (!rsQuizHasScene(q)) return '';
  const sameMon = q.hero.length > 1 && new Set(q.hero.map((h) => h.split(':')[1])).size === 1;
  return `<div class="rs-quiz-scene">${q.hero.map((h) => rsQuizPic(h, reveal)).join(`<b class="rs-qp-vs">${sameMon ? '➜' : 'VS'}</b>`)}</div>`;
}
const rsQuizGridCls = (q) => (rsPicIsArt(q?.pics?.[0]) ? 'is-art' : ((q?.choices || []).some((c) => String(c).length > 40) ? 'is-long' : ''));
const rsQuizOptInner = (q, i, prefix = '', reveal = false) => {
  const pic = q?.pics?.[i] ? rsQuizPic(q.pics[i], reveal) : '';
  return `${pic}<span class="rs-quiz-txt">${prefix}${esc(q?.choices?.[i])}</span>`;
};

// Bảng câu hỏi đè lên màn hình: đã mở lượt thì phải trả lời cho xong. Thoát hoặc nghỉ quá hạn = tính là sai (máy chủ chấm, tải lại trang cũng hiện lại bảng).
function renderRsQuizModal(st) {
  const qp = st?.activeQuest || null;
  const fb = rsState.quizFeedback;
  const q = fb || qp?.nextQuiz;
  if (!q) { rsState.quizShown = false; return ''; }
  const meta = (st.megaCatalog || []).find((x) => x.formKey === st.activeTopic) || null;
  const enter = rsState.quizShown ? '' : 'is-enter';
  rsState.quizShown = true;
  const req = n0(fb ? fb.quizReq : qp.quizReq);
  const done = n0(fb ? fb.quizDone : qp.quizDone);
  const running = Boolean(qp?.nextQuiz); // lượt còn mở → thoát là tính sai
  const reveal = Boolean(fb?.correct);
  const heroHtml = rsQuizHasScene(q) ? '' : (q.hero?.[0] ? rsQuizPic(q.hero[0], reveal) : (meta ? `<img class="rs-qp-mon" ${megaFormArtAttr(meta.dexId, meta.formKey, false)} alt="">` : ''));
  const dots = Array.from({ length: req }, (_, i) => `<i class="${fb && !fb.correct ? 'is-lost' : (i < done ? 'is-done' : (!fb && i === done ? 'is-now' : ''))}"></i>`).join('');
  const options = (q.choices || []).map((_, i) => {
    if (!fb) return `<button type="button" class="rs-quiz-opt" data-rs-quiz-idx="${n0(q.idx)}" data-rs-quiz-choice="${i}" ${rsState.busy ? 'disabled' : ''}>${rsQuizOptInner(q, i)}</button>`;
    const picked = i === fb.pickedIdx;
    return `<button type="button" class="rs-quiz-opt ${picked ? (fb.correct ? 'is-correct' : 'is-wrong') : 'is-dim'}" disabled>${rsQuizOptInner(q, i, picked ? (fb.correct ? '✓ ' : '✕ ') : '', reveal)}</button>`;
  }).join('');
  const foot = rsState.quizQuitAsk && running
    ? `<div class="rs-quiz-ask" role="alert"><span>Thoát bây giờ <b>tính là sai</b>, phải chờ 1 giờ và làm lại từ đầu.</span>
        <div><button type="button" class="rs-btn-ghost" data-rs-quiz-quit ${rsState.busy ? 'disabled' : ''}>Thoát</button><button type="button" class="rs-btn-gold" data-rs-quiz-stay>Làm tiếp</button></div></div>`
    : (fb
      ? `<div class="rs-quiz-end"><div class="rs-quiz-result ${fb.correct ? 'ok' : 'err'}" role="status">${fb.doneAll
        ? `💞 Hoàn thành ${req}/${req} câu!`
        : (fb.correct ? `✓ Chính xác! ${done}/${req}` : '✕ Sai rồi! Chờ 1 giờ, lượt sau sẽ ra bộ câu khác.')}</div>
        ${running && !fb.doneAll ? '<button type="button" class="rs-btn-gold" data-rs-quiz-next>Câu tiếp →</button>' : '<button type="button" class="rs-btn-gold" data-rs-quiz-close>Đóng</button>'}</div>`
      : `<div class="rs-quiz-note">${rsState.msg && rsState.tone === 'err' ? `<b>${esc(rsState.msg)}</b>` : 'Sai, thoát hoặc hết giờ: chờ 1 giờ, làm lại từ đầu'}</div>`);
  return `<div class="rs-reward-backdrop rs-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Câu hỏi Thức tỉnh">
    <section class="rs-quiz-box ${enter} ${fb ? (fb.correct ? 'is-correct' : 'is-wrong') : ''}">
      <div class="rs-quiz-top">
        <span class="rs-pill is-gold">Câu ${Math.min(req, fb ? fb.no : done + 1)}/${req}${q.branchLabel ? ` · ${esc(q.branchLabel)}` : ''}</span>
        <span class="rs-quiz-dots" aria-hidden="true">${dots}</span>
        ${running && n0(qp.quizEndsAt) ? `<span class="rs-quiz-clock tnum">⏱ <span data-rs-end="${n0(qp.quizEndsAt)}">${fmtCountdown(Math.max(0, n0(qp.quizEndsAt) - rsNow()))}</span></span>` : ''}
        <button type="button" class="rs-btn-ghost rs-quiz-x" data-rs-quiz-x aria-label="Thoát">✕</button>
      </div>
      <div class="rs-quiz-ask-row">${heroHtml}<b>${esc(q.prompt)}</b></div>
      ${rsQuizScene(q, reveal)}
      <div class="rs-quiz-grid ${rsQuizGridCls(q)}">${options}</div>
      ${foot}
    </section>
  </div>`;
}

function renderResearchMega(st) {
  const cfg = st.cfg || {};
  const catalog = Array.isArray(st.megaCatalog) ? st.megaCatalog : [];
  const activeKey = st.activeTopic || '';
  const activeMeta = catalog.find((x) => x.formKey === activeKey) || null;
  const qp = st.activeQuest || null;
  const teamMons = (lastProfile?.team || []).filter(Boolean);
  const eligibleTrialMons = activeMeta ? teamMons.filter((m) => n0(m.dexId) === activeMeta.dexId && String(m.formKey || '').toLowerCase() === (MEGA_FORMS[activeMeta.formKey]?.from || '')) : [];
  const armed = (st.topics || []).find((t) => Boolean(t.trialArmed))?.trialArmed || null;
  if (eligibleTrialMons.length && !eligibleTrialMons.some((m) => m.uid === rsState.trialMonUid)) {
    rsState.trialMonUid = eligibleTrialMons[0].uid;
  }

  const now = rsNow();
  const fmtDmgShort = (v) => (n0(v) >= 1000 ? `${(n0(v) / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}k` : String(n0(v)));
  const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

  const q = normSearch(rsState.topicSearch);
  const filteredCatalog = catalog.filter((t) => {
    if (rsState.topicGroup === 'mega' && (t.group || 'mega') !== 'mega') return false;
    if (rsState.topicGroup === 'special' && (t.group || 'mega') === 'mega') return false;
    if (rsState.topicOwnedOnly && !t.owned) return false;
    if (rsState.topicAwakenedOnly && !t.awakened) return false;
    if (q && !normSearch(`${t.name} ${t.baseName} ${t.dexId} ${t.groupLabel || ''} ${t.chatCmd || ''}`).includes(q)) return false;
    return true;
  });

  const heroHtml = activeMeta && qp ? `<section class="rs-mega-stage rs-tier-${qp.tier} ${qp.awakened ? 'is-awakened' : ''}">
    <div class="rs-mega-hero">
      <div class="rs-mega-art">
        <img ${megaFormArtAttr(activeMeta.dexId, activeMeta.formKey, false)} alt="${esc(activeMeta.name)}">
        <span class="rs-stone-badge ${qp.awakened ? 'on' : ''}" title="Đá Mega">
          <img src="${RS_MEGA_STONE_IMG}" alt="">
        </span>
      </div>
      <div class="rs-mega-meta">
        <div class="rs-mega-head">
          <h3>${esc(activeMeta.name)}</h3>
          <span class="rs-type-icons">${(activeMeta.types || []).map((t) => typeIcon(t)).join('')}</span>
        </div>
        <div class="rs-mega-badges">
          <span class="rs-tier-badge is-t${qp.tier}">${esc(qp.tierLabel)}</span>
          ${qp.group && qp.group !== 'mega' ? `<span class="rs-pill is-form">✧ ${esc(qp.groupLabel || 'Biến hình')}</span>` : ''}
          <span class="rs-pill">${qp.roleIcon} ${esc(qp.roleLabel)}</span>
          ${qp.awakened
            ? `<span class="rs-pill is-gold">✦ ${esc(qp.group === 'mega' ? 'Đá Mega' : (qp.relicName || 'Cổ vật'))}</span>`
            : `<span class="rs-pill is-teal tnum">${qp.doneTasks}/${qp.totalTasks}</span>`}
        </div>
        ${qp.readyToAwaken ? `<div class="rs-aw-cta">
          <button type="button" class="rs-btn-gold rs-aw-glow" data-rs-awaken-claim ${rsState.busy || !qp.canAffordStone ? 'disabled' : ''}>
            <img src="${RS_MEGA_STONE_IMG}" alt=""> Nhận ${qp.group === 'mega' ? 'Đá' : 'Cổ vật'} · ${fmtSamples(qp.stoneCostCent)} Tinh thể
          </button>
        </div>` : (!qp.awakened ? `<div class="rs-stone-cost-hint"><span>Kết tinh:</span> <img class="rs-crystal-ico" src="${RS_CRYSTAL_IMG}" alt=""> <b class="tnum">${fmtSamples(qp.stoneCostCent)} Tinh thể</b></div>` : '')}
      </div>
    </div>
    <div class="rs-awaken-tasks rs-cols-${qp.tasks.length >= 5 ? 3 : 2} ${qp.tasks.length % 2 === 1 ? 'is-odd' : ''}">
      ${qp.tasks.map((tk) => {
        const curTxt = tk.fmt === 'k' ? fmtDmgShort(tk.cur) : String(n0(tk.cur));
        const reqTxt = tk.fmt === 'k' ? fmtDmgShort(tk.req) : String(n0(tk.req));
        let pct = Math.min(100, (n0(tk.cur) / Math.max(1, n0(tk.req))) * 100);
        if (!tk.ok && pct >= 100) pct = 85;
        // Nhiệm vụ PvP có 2 vế (chuỗi thắng + KO / >50% HP): thanh chạy theo cả hai để không trông như đã xong.
        const streakLeft = tk.id === 'pvp' && !tk.ok && n0(tk.streakReq) > 0;
        if (streakLeft) pct = 50 * (Math.min(1, n0(tk.cur) / Math.max(1, n0(tk.req))) + Math.min(1, n0(tk.streakCur) / n0(tk.streakReq)));
        let rightHtml = `<b class="tnum">${curTxt}/${reqTxt}</b>`;
        if (tk.id === 'quiz') {
          if (tk.ok) rightHtml = `<b class="rs-aw-ok">✓ ${tk.req}/${tk.req}</b>`;
          else if (n0(tk.cooldownUntil) > now) rightHtml = `<span class="rs-pill is-gold tnum" data-rs-end="${n0(tk.cooldownUntil)}">${fmtCountdown(n0(tk.cooldownUntil) - now)}</span>`;
          else rightHtml = `<button type="button" class="rs-btn-gold rs-btn-xs" data-rs-quiz-open>Hỏi ${tk.cur}/${tk.req}</button>`;
        } else if (tk.ok) {
          rightHtml = `<b class="rs-aw-ok">✓</b>`;
        } else if (streakLeft) {
          // Hiện đủ 2 vế theo đúng thứ tự trên nhãn (chuỗi thắng · KO), vế chưa đủ tô vàng: trước đây chỉ hiện 1 vế nên "Chuỗi 3" đứng cạnh "Chuỗi 1/3" trông như 2 chuỗi khác nhau.
          const part = (cur, req) => `<span class="${cur >= req ? '' : 'rs-aw-warn'}">${Math.min(cur, req)}/${req}</span>`;
          rightHtml = `<b class="tnum">${part(n0(tk.streakCur), n0(tk.streakReq))} · ${part(n0(tk.cur), n0(tk.req))}</b>`;
        } else if (tk.id === 'train' && n0(tk.cur) >= n0(tk.req) && n0(tk.starsReq) > 0) {
          rightHtml = `<b class="tnum">${n0(tk.starsCur)}/${n0(tk.starsReq)}★</b>`;
        } else if (tk.id === 'lore' && n0(tk.cur) >= n0(tk.req) && !tk.bkOk) {
          rightHtml = `<b class="rs-aw-warn">Bí kíp</b>`;
        } else if (tk.id === 'boss' && n0(tk.cur) >= n0(tk.req) && n0(tk.dmgReq) > 0) {
          rightHtml = `<b class="tnum">${fmtDmgShort(tk.dmgCur)}/${fmtDmgShort(tk.dmgReq)}</b>`;
        }
        const isSel = rsState.activeTaskHint === tk.id;
        return `<div class="rs-aw-task ${tk.ok ? 'done' : ''} ${isSel ? 'is-selected' : ''}" role="button" tabindex="0" data-rs-task-hint="${esc(tk.id)}" aria-expanded="${isSel ? 'true' : 'false'}">
          <div class="rs-aw-top">
            <span>${tk.icon} ${esc(streakLeft ? String(tk.label).replace(/^Chuỗi \d+/, 'Chuỗi').replace('>50% HP', '>50%') : tk.label)}</span>
            ${rightHtml}
          </div>
          <div class="rs-bar ${tk.id === 'quiz' ? 'is-gold' : ''}"><i style="width:${pct}%"></i></div>
        </div>`;
      }).join('')}
    </div>
    ${(() => {
      const sel = qp.tasks.find((t) => t.id === rsState.activeTaskHint);
      if (!sel) return '';
      let actionBtn = '';
      if (!sel.ok) {
        if (sel.id === 'home' && sel.area) {
          actionBtn = `<button type="button" class="rs-btn-teal rs-btn-xs" data-rs-go-home-survey="${esc(sel.area)}">Đi thám hiểm 8g ↗</button>`;
        } else if (sel.id === 'quiz' && !(n0(sel.cooldownUntil) > now)) {
          actionBtn = `<button type="button" class="rs-btn-gold rs-btn-xs" data-rs-quiz-open>Trả lời ngay</button>`;
        }
      }
      return `<div class="rs-task-note ${sel.ok ? 'is-done' : ''}" role="note">
        <div class="rs-task-note-head">
          <span>${sel.icon} <b>${esc(sel.label)}</b></span>
          <span class="rs-pill ${sel.ok ? 'is-teal' : ''}">${sel.ok ? '✓ Hoàn thành' : 'Chưa xong'}</span>
          <button type="button" class="rs-btn-ghost rs-task-note-close" data-rs-task-note-close aria-label="Đóng ghi chú">✕</button>
        </div>
        <p>${esc(sel.hint || '')}</p>
        ${actionBtn ? `<div class="rs-task-note-foot">${actionBtn}</div>` : ''}
      </div>`;
    })()}
  </section>` : '<div class="rs-empty">Chọn một Pokémon Mega bên dưới để thức tỉnh</div>';

  const hasMultiMega = activeMeta
    ? (activeMeta.group || 'mega') === 'mega' && catalog.filter((x) => x.dexId === activeMeta.dexId && (x.group || 'mega') === 'mega' && x.enabled).length > 1
    : false;
  const activeCmd = qp?.chatCmd || activeMeta?.chatCmd || 'mega';
  const activeAlts = Array.isArray(qp?.chatAlts) ? qp.chatAlts : (Array.isArray(activeMeta?.chatAlts) ? activeMeta.chatAlts : []);
  const activeRelic = qp?.relicName || activeMeta?.relicName || (activeMeta ? `Đá ${activeMeta.name}` : 'Đá Mega');
  const activeAltTxt = activeAlts.length ? ` (hoặc ${activeAlts.map((c) => `<code>${esc(c)}</code>`).join(' / ')})` : '';

  return `
    ${heroHtml}

    ${activeMeta && qp && qp.awakened ? `<div class="rs-mega-guide">
      <img class="rs-mega-guide-ico" src="${RS_MEGA_STONE_IMG}" alt="">
      <div class="rs-mega-guide-txt">
        <b>Đã sở hữu ${esc(activeRelic)}</b>
        <span>${qp.switchable
          ? `Đưa <b>${esc(activeMeta.baseName)}</b> vào trận <b>PvP</b> hoặc <b>Boss</b> trên live rồi chat <code>${esc(activeCmd)}</code>${activeAltTxt} để chuyển sang <b>${esc(activeMeta.name)}</b> (chuyển đổi linh hoạt giữa các dạng đã mở)!`
          : `Đưa <b>${esc(activeMeta.baseName)}</b> vào trận <b>PvP</b> hoặc <b>Boss</b> trên live rồi chat <code>${esc(activeCmd)}</code>${activeAltTxt} để biến hình thành <b>${esc(activeMeta.name)}</b>!${hasMultiMega ? ' (Chọn dạng ưu tiên ở chi tiết PKM trong Túi)' : ''}`}</span>
      </div>
    </div>` : ''}

    <div class="rs-topic-tools">
      <input class="rs-topic-search" id="rsTopicSearch" type="search" placeholder="Tìm Mega / Biến hình…" value="${esc(rsState.topicSearch)}">
      <button type="button" class="rs-btn-ghost" data-rs-group="mega" style="${rsState.topicGroup === 'mega' ? 'border-color:var(--rs-teal-line);color:#5eead4;background:var(--rs-teal-dim)' : ''}">✦ Mega</button>
      <button type="button" class="rs-btn-ghost" data-rs-group="special" style="${rsState.topicGroup === 'special' ? 'border-color:rgba(192,132,252,.65);color:#f3e8ff;background:rgba(126,34,206,.26)' : ''}">✧ Biến hình</button>
      <button type="button" class="rs-btn-ghost" data-rs-toggle-owned style="${rsState.topicOwnedOnly ? 'border-color:var(--rs-teal-line);color:#5eead4' : ''}">${rsState.topicOwnedOnly ? '✓ Đang có' : 'Tất cả'}</button>
      <button type="button" class="rs-btn-ghost" data-rs-toggle-awakened style="${rsState.topicAwakenedOnly ? 'border-color:var(--rs-gold-line);color:#fde68a;background:var(--rs-gold-dim)' : ''}">✦ Đã có</button>
    </div>

    ${filteredCatalog.length
      ? `<div class="rs-topic-grid">
        ${filteredCatalog.map((t) => {
          const active = t.formKey === activeKey;
          const canPick = t.enabled && t.owned && !rsState.busy;
          const tot = Math.max(1, n0(t.totalTasks || 4));
          const isSpecial = (t.group || 'mega') !== 'mega';
          const tagHtml = !t.enabled
            ? '<span class="rs-tag">🔒</span>'
            : (t.awakened
              ? `<span class="rs-tag is-stone"><img src="${RS_MEGA_STONE_IMG}" alt=""></span>`
              : (t.readyToAwaken
                ? '<span class="rs-tag is-ready">✦</span>'
                : (t.doneTasks > 0 ? `<span class="rs-tag">${t.doneTasks}/${tot}</span>` : '')));
          return `<button type="button" class="rs-topic-tile rs-tile-t${t.tier || 1} ${isSpecial ? 'rs-tile-special' : ''} ${active ? 'active' : ''} ${t.awakened ? 'is-awakened' : ''}" data-rs-pick-topic="${esc(t.formKey)}" ${canPick ? '' : 'disabled'} title="${esc(t.name)}">
            <span class="rs-tag-tier is-t${t.tier || 1}">${ROMAN[t.tier || 1] || 'I'}</span>
            ${tagHtml}
            <img ${megaFormArtAttr(t.dexId, t.formKey, false)} alt="" loading="lazy">
            <b>${esc(isSpecial ? t.name : t.name.replace(/^Mega\s+/i, ''))}</b>
            ${t.enabled && !t.awakened && t.doneTasks > 0 ? `<div class="rs-bar"><i style="width:${(t.doneTasks / tot) * 100}%"></i></div>` : ''}
          </button>`;
        }).join('')}
      </div>`
      : '<div class="rs-empty">Trống</div>'}
    ${renderRsDrawers(st)}`;
}

function renderRsRewardModal(st) {
  const m = rsState.rewardModal;
  if (!m) return '';
  const mons = Array.isArray(m.mons) ? m.mons : [];
  return `<div class="rs-reward-backdrop" data-rs-reward-backdrop role="dialog" aria-modal="true" aria-label="Phần thưởng Thám hiểm">
    <div class="rs-reward-modal">
      <div class="rs-reward-head" style="background-image:url('${rsAreaBg(st?.cfg, m.area)}')">
        <div>
          <span class="rs-reward-eyebrow">✦ THÁM HIỂM HOÀN TẤT</span>
          <h3>${esc(m.title)}</h3>
          ${m.sub ? `<small>${esc(m.sub)}</small>` : ''}
        </div>
        <button type="button" class="rs-btn-ghost rs-reward-x" data-rs-reward-close aria-label="Đóng">✕</button>
      </div>
      <div class="rs-reward-summary">
        <div class="rs-reward-stat is-crystal">
          <img class="rs-crystal-ico" src="${RS_CRYSTAL_IMG}" alt="">
          <div>
            <b class="tnum">+${fmtSamples(m.crystalsCent)} Tinh thể</b>
            ${m.cappedByDay ? '<small class="rs-reward-cap">Chạm trần ngày</small>' : '<small>Đã cộng vào kho</small>'}
          </div>
        </div>
        <div class="rs-reward-stat is-exp">
          <span class="rs-reward-xp-ico" aria-hidden="true">⚡</span>
          <div>
            <b class="tnum">+${fmtNum(m.totalExp)} EXP</b>
            <small>${m.totalLevels > 0 ? `+${m.totalLevels} cấp toàn đội` : 'Tích lũy kinh nghiệm'}</small>
          </div>
        </div>
      </div>
      ${m.unlockedTeam2 ? '<div class="rs-reward-unlock">🎉 Đã mở khóa <b>Đội Thám hiểm 2</b>!</div>' : ''}
      ${rsIncItemList(m.items).length ? `<div class="rs-reward-items">
        <span class="rs-reward-items-head">✦ Nhặt được trên đường</span>
        <div class="rs-reward-items-row">${rsIncItemList(m.items).map((it) => `<div class="rs-reward-item">
          <img src="${esc(it.img)}" alt=""><b>${esc(it.name)}</b><span class="tnum">×${it.qty}</span>
        </div>`).join('')}</div>
      </div>` : ''}
      ${mons.length ? `<div class="rs-reward-mons">
        ${mons.map((pm) => {
          const evo = pm.evolved && pm.prevName && pm.prevName !== pm.name;
          const up = n0(pm.levels) > 0;
          return `<div class="rs-reward-mon">
            <img ${monArt(pm)} alt="${esc(pm.name)}">
            <div class="rs-reward-mon-info">
              <div class="rs-reward-mon-name">
                <b>${evo ? `${esc(pm.prevName)} → ${esc(pm.name)}` : esc(pm.name)}</b>
                ${evo ? '<span class="rs-pill is-gold">✦ Tiến hóa</span>' : ''}
              </div>
              <span class="rs-reward-lv ${up ? 'is-up' : ''}">
                ${up ? `Lv.${n0(pm.levelBefore)} → Lv.${n0(pm.levelAfter)} <em>(+${n0(pm.levels)})</em>` : `Lv.${n0(pm.levelAfter)}`}
              </span>
            </div>
            <b class="rs-reward-xp tnum">+${fmtNum(pm.exp)} EXP</b>
          </div>`;
        }).join('')}
      </div>` : ''}
      <div class="rs-reward-foot">
        <button type="button" class="rs-btn-gold rs-reward-ok" data-rs-reward-close>Tuyệt vời!</button>
      </div>
    </div>
  </div>`;
}

// Hộp xử lý sự cố thám hiểm. Chỉ có lời kể + nút bấm; điểm, cờ, kết quả từng nút nằm ở máy chủ.
function renderRsIncidentModal(st) {
  const inc = rsState.inc;
  if (!inc?.view) return '';
  const trip = (st?.trips || []).find((t) => t.id === inc.tripId);
  const v = inc.view;
  const cfg = st?.cfg || {};
  const area = trip?.area || inc.area || '';
  const teamNo = trip?.teamNo || inc.teamNo || 1;
  const mons = trip?.mons || inc.mons || [];
  const story = Array.isArray(v.story) ? v.story : [];
  const doing = v.step && !inc.say ? 1 : 0;
  const total = v.step ? n0(v.step.total) : story.length;
  const done = inc.say ? story.length : (v.step ? n0(v.step.no) - 1 : story.length);
  const past = (inc.say ? story.slice(0, -1) : story).map((x, i) => `<div class="rs-inc-past">
      <span class="rs-inc-past-q">Bước ${i + 1}: ${esc(x.q)}</span>
      <span class="rs-inc-past-a">→ ${esc(x.a)}</span>
    </div>`).join('');
  let body = '';
  if (inc.say) {
    const last = story[story.length - 1];
    body = `${last ? `<div class="rs-inc-past is-now"><span class="rs-inc-past-q">Bước ${story.length}: ${esc(last.q)}</span><span class="rs-inc-past-a">→ ${esc(last.a)}</span></div>` : ''}
      <div class="rs-inc-say">${esc(inc.say)}</div>
      <div class="rs-inc-actions"><button type="button" class="rs-btn-teal" data-rs-inc-cont>Tiếp tục →</button></div>`;
  } else if (v.final) {
    const abort = Boolean(v.final.abort);
    body = `<div class="rs-inc-say ${abort ? 'is-abort' : ''}">${esc(v.final.text)}</div>
      ${v.final.epilogue ? `<div class="rs-inc-epi">${esc(v.final.epilogue)}</div>` : ''}
      <div class="rs-inc-actions">${abort
        ? `<button type="button" class="rs-btn-ghost rs-btn-danger" data-rs-collect="${esc(inc.tripId)}" data-rs-inc-close ${rsState.busy ? 'disabled' : ''}>Đưa đội về</button>`
        : '<button type="button" class="rs-btn-teal" data-rs-inc-close>Đội đi tiếp →</button>'}</div>`;
  } else if (v.step) {
    body = `<div class="rs-inc-q">${esc(v.step.text)}</div>
      <div class="rs-inc-choices">${(v.step.choices || []).map((c) => `<button type="button" class="rs-inc-choice ${c.helper ? 'is-type' : ''}" data-rs-inc-choose="${n0(c.i)}" ${rsState.busy ? 'disabled' : ''}>
        ${c.helper ? `<img class="rs-inc-mini" ${monArt(c.helper)} alt="">` : '<span class="rs-inc-dot">▸</span>'}
        <span>${esc(c.label)}${c.helper ? ` <span class="rs-inc-types">${(c.helper.types || []).map((t) => typeIcon(t)).join('')}</span>` : ''}</span>
      </button>`).join('')}</div>`;
  }
  return `<div class="rs-reward-backdrop" data-rs-inc-backdrop role="dialog" aria-modal="true" aria-label="Sự cố thám hiểm">
    <div class="rs-reward-modal rs-inc-modal ${v.hard ? 'is-hard' : ''}">
      <div class="rs-reward-head rs-inc-head" style="background-image:url('${rsAreaBg(cfg, area)}')">
        <img class="rs-inc-enemy ${v.enemy?.shadow ? 'is-shadow' : ''}" ${rsIncArt(v.enemy?.img)} alt="">
        <div class="rs-inc-head-txt">
          <span class="rs-reward-eyebrow rs-inc-kicker">⚠ ${v.hard ? 'Sự cố khó' : 'Sự cố'} · ${esc(rsAreaShort(cfg, area))} · Đội ${n0(teamNo)}</span>
          <h3>${esc(v.title)}</h3>
          <small>${v.final ? (v.final.abort ? 'Chuyến phải huỷ' : 'Đã xử lý xong') : 'Chuyến đang tạm dừng tới khi xử lý xong'}</small>
        </div>
        <button type="button" class="rs-btn-ghost rs-reward-x" data-rs-inc-close aria-label="Để sau">✕</button>
      </div>
      <div class="rs-inc-body">
        <p class="rs-inc-intro">${esc(v.intro)}</p>
        <div class="rs-inc-team">${mons.map((m) => `<span><img ${monArt(m)} alt="">${esc(m.name)} ${(m.types || []).map((t) => typeIcon(String(t).toLowerCase())).join('')}</span>`).join('')}</div>
        ${past}
        ${total > 0 ? `<div class="rs-inc-progress">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''} ${i === done && doing ? 'cur' : ''}"></i>`).join('')}<span class="tnum">Bước ${Math.min(done + doing, total)}/${total}</span></div>` : ''}
        ${body}
      </div>
    </div>
  </div>`;
}

function renderRsAwakenModal() {
  const m = rsState.awakenModal;
  if (!m) return '';
  const baseTxt = m.baseName ? `<b>${esc(m.baseName)}</b>` : 'Pokémon này';
  const megaTxt = m.name ? `<b>${esc(m.name)}</b>` : 'dạng thức tỉnh';
  const cmd = m.chatCmd || 'mega';
  const alts = Array.isArray(m.chatAlts) ? m.chatAlts : [];
  const altTxt = alts.length ? ` (hoặc ${alts.map((c) => `<code>${esc(c)}</code>`).join(' / ')})` : '';
  const isSpecial = (m.group || 'mega') !== 'mega';
  const eyebrow = isSpecial ? `✦ THỨC TỈNH ${(m.groupLabel || 'BIẾN HÌNH').toUpperCase()} THÀNH CÔNG` : '✦ THỨC TỈNH MEGA THÀNH CÔNG';
  return `<div class="rs-reward-backdrop" data-rs-awaken-backdrop role="dialog" aria-modal="true" aria-label="Thức tỉnh thành công">
    <div class="rs-reward-modal is-mega-awaken">
      <div class="rs-reward-head">
        <div>
          <span class="rs-reward-eyebrow">${esc(eyebrow)}</span>
          <h3>${esc(m.stoneName)}</h3>
        </div>
        <button type="button" class="rs-btn-ghost rs-reward-x" data-rs-awaken-close aria-label="Đóng">✕</button>
      </div>
      <div class="rs-awaken-visual">
        <div class="rs-awaken-halo">
          <img class="rs-awaken-stone" src="${RS_MEGA_STONE_IMG}" alt="${esc(m.stoneName)}">
        </div>
      </div>
      <div class="rs-awaken-guide-box">
        <b>Cách dùng trên live:</b>
        <p>${m.switchable
          ? `Khi đưa ${baseTxt} vào trận <b>PvP</b> hoặc đánh <b>Boss</b>, chat <code>${esc(cmd)}</code>${altTxt} để chuyển sang ${megaTxt} — có thể đổi qua lại các dạng đã mở!`
          : `Khi đưa ${baseTxt} vào trận <b>PvP</b> hoặc đánh <b>Boss</b>, bạn chỉ cần chat <code>${esc(cmd)}</code>${altTxt} để hóa ${megaTxt}!`}</p>
        ${m.hasMultiMega ? '<small>Loài này có nhiều dạng Mega — vào chi tiết Pokémon trong Túi để chọn dạng ưu tiên khi chat <code>mega</code>.</small>' : ''}
      </div>
      <div class="rs-reward-foot">
        <button type="button" class="rs-btn-gold rs-reward-ok" data-rs-awaken-close>Đã hiểu!</button>
      </div>
    </div>
  </div>`;
}

function renderRsTopicConfirm(st) {
  const key = rsState.topicConfirmKey;
  if (!key) return '';
  const next = (st?.megaCatalog || []).find((x) => x.formKey === key);
  const current = (st?.megaCatalog || []).find((x) => x.formKey === st?.activeTopic);
  if (!next || !st?.activeTopic || next.formKey === st.activeTopic) return '';
  return `<div class="rs-topic-confirm-backdrop" role="dialog" aria-modal="true" aria-label="Xác nhận đổi mục tiêu">
    <section class="rs-topic-confirm-modal">
      <div class="rs-topic-confirm-icon">↔</div>
      <h3>Đổi mục tiêu nhiệm vụ?</h3>
      <p>Nhiệm vụ hiện đang tính cho <strong>${esc(current?.name || 'Pokémon hiện tại')}</strong>.</p>
      <p>Đổi sang <strong>${esc(next.name)}</strong> thì các nhiệm vụ tiếp theo sẽ tính cho con mới.</p>
      <div class="rs-topic-confirm-actions"><button type="button" class="rs-btn-ghost" data-rs-topic-cancel>Giữ mục tiêu hiện tại</button><button type="button" class="rs-btn-gold" data-rs-topic-confirm="${esc(next.formKey)}">Xác nhận đổi</button></div>
    </section>
  </div>`;
}

function renderResearch() {
  const host = $('tabResearch');
  if (!host || host.hidden) return;
  const st = rsState.data;
  const bodyHtml = rsState.loading && !st
    ? '<div class="rs-empty">Đang tải…</div>'
    : (st ? (rsState.sub === 'mega' ? renderResearchMega(st) : renderResearchSurvey(st)) : '<div class="rs-empty">Lỗi tải dữ liệu</div>');

  const chipsHtml = st ? `<div class="rs-chips">
    <span class="rs-chip is-crystal tnum"><img class="rs-crystal-ico" src="${RS_CRYSTAL_IMG}" alt=""> ${fmtSamples(st.sampleCent)} <small>Tinh thể</small></span>
    <span class="rs-chip is-gold tnum">Hôm nay ${fmtSamples(st.dailySampleCent)} <small>/ ${fmtSamples(st.dailyCapCent)}</small></span>
    <span class="rs-chip tnum">${n0(st.tripsDone)} <small>chuyến</small></span>
    <div class="rs-chips-right">
      <button type="button" class="rs-chip rs-chip-btn ${rsState.showLogs ? 'on' : ''}" data-rs-toggle-logs title="Nhật ký">🕒</button>
      <button type="button" class="rs-chip rs-chip-btn" data-rs-go-bag>Túi ↗</button>
    </div>
  </div>` : '';

  host.innerHTML = `
    <div class="rs-topbar">
      <button type="button" class="rs-back" data-rs-home aria-label="Trang chủ">
        <svg viewBox="0 0 16 16" width="14" height="14"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <h2 class="rs-title"><span class="rs-title-dot"></span>Nghiên cứu</h2>
      ${window.PKM_RESEARCH_TEST_MODE ? '<span class="rs-test-dot">Bản thử</span>' : ''}
      <div class="rs-mode-switch" role="tablist">
        <button type="button" class="${rsState.sub === 'survey' ? 'on' : ''}" data-rs-sub="survey" role="tab" aria-selected="${rsState.sub === 'survey' ? 'true' : 'false'}">Thám hiểm</button>
        <button type="button" class="${rsState.sub === 'mega' ? 'on' : ''}" data-rs-sub="mega" role="tab" aria-selected="${rsState.sub === 'mega' ? 'true' : 'false'}">Thức tỉnh</button>
      </div>
      <button type="button" class="rs-btn-ghost" data-rs-refresh ${rsState.loading || rsState.busy ? 'disabled' : ''}>${rsState.loading ? 'Đang tải…' : 'Làm mới'}</button>
    </div>
    ${chipsHtml}
    ${rsState.msg ? `<div class="rs-toast ${esc(rsState.tone)}" role="status">${esc(rsState.msg)}</div>` : ''}
    ${bodyHtml}
    ${renderRsTopicConfirm(st)}
    ${renderRsQuizModal(st)}
    ${renderRsRewardModal(st)}
    ${renderRsIncidentModal(st)}
    ${renderRsAwakenModal()}`;
}

function bindResearchEvents() {
  if (rsState.eventsBound) return;
  const host = $('tabResearch');
  if (!host) return;
  rsState.eventsBound = true;

  host.addEventListener('change', (e) => {
    if (e.target.dataset?.rsQty) {
      const k = e.target.dataset.rsQty;
      rsState.craftQty[k] = Math.max(1, Math.min(99, Math.floor(Number(e.target.value) || 1)));
      renderResearch();
    }
  });

  host.addEventListener('input', (e) => {
    if (e.target.id === 'rsTopicSearch') {
      rsState.topicSearch = String(e.target.value || '');
      const pos = e.target.selectionStart || rsState.topicSearch.length;
      renderResearch();
      const inp = $('rsTopicSearch');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
    }
  });

  host.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const taskHintEl = e.target.closest?.('[data-rs-task-hint]');
    if (!taskHintEl || e.target !== taskHintEl) return;
    e.preventDefault();
    const tid = taskHintEl.dataset.rsTaskHint || '';
    rsState.activeTaskHint = rsState.activeTaskHint === tid ? '' : tid;
    renderResearch();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('#tabResearch:not([hidden]) .rs-quiz-backdrop')) { askQuitQuiz(); return; }
    if (e.key === 'Escape' && (rsState.rewardModal || rsState.awakenModal || rsState.inc)) {
      rsState.rewardModal = null;
      rsState.awakenModal = null;
      rsState.inc = null;
      renderResearch();
    }
  });

  host.addEventListener('click', (e) => {
    if (e.target.closest('[data-rs-refresh]')) { void loadResearchStatus({ force: true }); return; }
    if (e.target.closest('[data-rs-awaken-close]') || e.target.matches?.('[data-rs-awaken-backdrop]')) {
      rsState.awakenModal = null;
      renderResearch();
      return;
    }
    if (e.target.closest('[data-rs-reward-close]') || e.target.matches?.('[data-rs-reward-backdrop]')) {
      rsState.rewardModal = null;
      renderResearch();
      return;
    }
    // ---- Sự cố thám hiểm
    const incOpen = e.target.closest('[data-rs-inc-open]');
    if (incOpen) {
      const trip = (rsState.data?.trips || []).find((t) => t.id === incOpen.dataset.rsIncOpen);
      if (trip?.incident) rsState.inc = { tripId: trip.id, teamNo: trip.teamNo, area: trip.area, mons: trip.mons, view: trip.incident, say: '' };
      renderResearch();
      return;
    }
    const incChoose = e.target.closest('[data-rs-inc-choose]');
    if (incChoose && rsState.inc) {
      const inc = rsState.inc;
      void rsCall('research_incident_choose', { p_trip: inc.tripId, p_choice: Number(incChoose.dataset.rsIncChoose) || 0 }, (d) => {
        if (rsState.inc === inc && d?.incident) {
          inc.view = d.incident;
          inc.say = d.say || '';
        }
        return '';
      });
      return;
    }
    if (e.target.closest('[data-rs-inc-cont]') && rsState.inc) { rsState.inc.say = ''; renderResearch(); return; }
    if (e.target.matches?.('[data-rs-inc-backdrop]') || (e.target.closest('[data-rs-inc-close]') && !e.target.closest('[data-rs-collect]'))) {
      rsState.inc = null;
      renderResearch();
      return;
    }
    if (e.target.closest('[data-rs-home]')) { switchProfileTab('home'); return; }
    if (e.target.closest('[data-rs-go-bag]')) { switchProfileTab('bag'); return; }
    if (e.target.closest('[data-rs-toggle-passes]')) { rsState.showPasses = !rsState.showPasses; renderResearch(); return; }
    if (e.target.closest('[data-rs-toggle-logs]')) { rsState.showLogs = !rsState.showLogs; renderResearch(); return; }
    if (e.target.closest('[data-rs-toggle-match]')) { rsState.onlyMatch = !rsState.onlyMatch; renderResearch(); return; }
    const grpBtn = e.target.closest('[data-rs-group]');
    if (grpBtn) {
      const g = grpBtn.dataset.rsGroup || 'all';
      rsState.topicGroup = rsState.topicGroup === g ? 'all' : g;
      renderResearch();
      return;
    }
    if (e.target.closest('[data-rs-toggle-owned]')) { rsState.topicOwnedOnly = !rsState.topicOwnedOnly; renderResearch(); return; }
    if (e.target.closest('[data-rs-toggle-awakened]')) { rsState.topicAwakenedOnly = !rsState.topicAwakenedOnly; renderResearch(); return; }
    if (e.target.closest('[data-rs-quiz-open]')) {
      rsState.quizFeedback = null;
      rsState.quizQuitAsk = false;
      rsState.activeTaskHint = '';
      void rsCall('research_quiz_start', { p_form_key: rsState.data?.activeTopic || '' }, (d) => (d?.status?.activeQuest?.nextQuiz ? '' : 'Đang khóa 1 giờ vì lượt trước tính là sai.'));
      return;
    }
    if (e.target.closest('[data-rs-quiz-x]')) { askQuitQuiz(); return; }
    if (e.target.closest('[data-rs-quiz-stay]')) { rsState.quizQuitAsk = false; renderResearch(); return; }
    if (e.target.closest('[data-rs-quiz-quit]')) {
      if (rsState.busy) return;
      rsState.quizFeedback = null;
      void rsCall('research_quiz_quit', { p_form_key: rsState.data?.activeTopic || '' }, () => { rsState.quizQuitAsk = false; return 'Đã thoát: tính là sai, chờ 1 giờ rồi làm lại.'; });
      return;
    }
    if (e.target.closest('[data-rs-quiz-close]')) { closeQuizResult(); return; }
    if (e.target.closest('[data-rs-quiz-next]')) { rsState.quizFeedback = null; setRsMsg(''); renderResearch(); return; }
    if (e.target.closest('[data-rs-task-note-close]')) { rsState.activeTaskHint = ''; renderResearch(); return; }
    const goSurvey = e.target.closest('[data-rs-go-home-survey]');
    if (goSurvey) {
      const trips = Array.isArray(rsState.data?.trips) ? rsState.data.trips : [];
      const freeTeam = !trips.some((t) => t.teamNo === 1) ? 1 : (rsState.data?.team2Unlocked && !trips.some((t) => t.teamNo === 2) ? 2 : 1);
      rsState.sub = 'survey';
      rsState.area = goSurvey.dataset.rsGoHomeSurvey || 'forest';
      rsState.hours = 8;
      rsState.builderTeam = freeTeam;
      rsState.builderOpen = true;
      rsState.uids = [];
      rsState.activeTaskHint = '';
      rsState.quizFeedback = null;
      setRsMsg('');
      renderResearch();
      return;
    }
    const taskHintBtn = e.target.closest('[data-rs-task-hint]');
    if (taskHintBtn) {
      const tid = taskHintBtn.dataset.rsTaskHint || '';
      rsState.activeTaskHint = rsState.activeTaskHint === tid ? '' : tid;
      renderResearch();
      return;
    }
    const quizOpt = e.target.closest('[data-rs-quiz-choice]');
    if (quizOpt) {
      const qIdx = Number(quizOpt.dataset.rsQuizIdx);
      const choice = Number(quizOpt.dataset.rsQuizChoice);
      const prevQ = rsState.data?.activeQuest?.nextQuiz;
      const prevDone = rsState.data?.activeQuest?.quizDone;
      void (async () => {
        if (rsState.busy) return;
        const account = myId;
        const session = rsState.session;
        let staleQuiz = false; // câu đang mở đã đổi trên máy chủ → tải lại để hiện câu mới
        rsState.revision++;
        rsState.busy = true;
        renderResearch();
        try {
          const { data, error } = await sb.rpc('research_quiz_answer', {
            p_form_key: rsState.data?.activeTopic || '',
            p_q_idx: qIdx,
            p_choice: choice,
          });
          if (myId !== account || rsState.session !== session) return;
          if (error) {
            staleQuiz = /quiz_(invalid|done|cooldown|not_started)/.test(String(error.message || ''));
            setRsMsg(errText(error), 'err');
            return;
          }
          if (data?.status) { rsState.data = data.status; rsState.loadedAt = Date.now(); }
          const ok = Boolean(data?.correct);
          const qDone = n0(data?.quizDone);
          const qReq = n0(data?.quizReq);
          rsState.quizFeedback = {
            prompt: prevQ?.prompt || '',
            branchLabel: prevQ?.branchLabel || '',
            choices: Array.isArray(prevQ?.choices) ? [...prevQ.choices] : [],
            hero: prevQ?.hero || null,
            pics: prevQ?.pics || null,
            pickedIdx: choice,
            no: n0(prevDone) + 1,
            correct: ok,
            quizDone: qDone,
            quizReq: qReq,
            doneAll: ok && qDone >= qReq,
          };
          if (ok) {
            if (qDone >= qReq) setRsMsg(`💞 Đủ ${qReq}/${qReq} liên kết!`, 'ok');
            else setRsMsg(`Đúng! (${qDone}/${qReq})`, 'ok');
          } else {
            setRsMsg('Sai! Đặt lại chuỗi · hồi chiêu 1g', 'warn');
          }
        } catch (err) {
          if (myId === account && rsState.session === session) setRsMsg(errText(err), 'err');
        } finally {
          if (myId === account && rsState.session === session) {
            rsState.busy = false;
            renderResearch();
            if (staleQuiz) void loadResearchStatus({ silent: true, force: true });
          }
        }
      })();
      return;
    }
    if (e.target.closest('[data-rs-awaken-claim]')) {
      void rsCall('research_awaken_claim', { p_form_key: rsState.data?.activeTopic || '' }, (d) => {
        const fk = d?.formKey || rsState.data?.activeTopic || '';
        const cat = Array.isArray(rsState.data?.megaCatalog) ? rsState.data.megaCatalog : [];
        const meta = cat.find((x) => x.formKey === fk);
        const group = d?.group || meta?.group || 'mega';
        const groupLabel = d?.groupLabel || meta?.groupLabel || 'Mega';
        const chatCmd = d?.chatCmd || meta?.chatCmd || 'mega';
        const chatAlts = Array.isArray(d?.chatAlts) ? d.chatAlts : (Array.isArray(meta?.chatAlts) ? meta.chatAlts : []);
        const switchable = Boolean(d?.switchable ?? meta?.switchable);
        const multi = group === 'mega' && meta ? cat.filter((x) => x.dexId === meta.dexId && (x.group || 'mega') === 'mega' && x.enabled).length > 1 : false;
        const stoneName = d?.stoneName || d?.relicName || meta?.relicName || (meta ? `Đá ${meta.name}` : 'Đá Mega');
        rsState.awakenModal = {
          stoneName,
          group,
          groupLabel,
          chatCmd,
          chatAlts,
          switchable,
          name: d?.name || meta?.name || '',
          baseName: d?.baseName || meta?.baseName || '',
          dexId: n0(d?.dexId || meta?.dexId),
          formKey: fk,
          hasMultiMega: d?.hasMultiMega ?? multi,
        };
        return `✦ Đã thức tỉnh ${stoneName}! Vào PvP/Boss chat "${chatCmd}" để dùng.`;
      });
      return;
    }
    const subBtn = e.target.closest('[data-rs-sub]');
    if (subBtn) { rsState.sub = subBtn.dataset.rsSub; setRsMsg(''); renderResearch(); return; }
    const openB = e.target.closest('[data-rs-open-builder]');
    if (openB) { rsState.builderOpen = true; rsState.builderTeam = Number(openB.dataset.rsOpenBuilder) || 1; rsState.uids = []; setRsMsg(''); renderResearch(); return; }
    if (e.target.closest('[data-rs-close-builder]')) { rsState.builderOpen = false; renderResearch(); return; }
    if (e.target.closest('[data-rs-autopick]')) {
      const areaDef = rsState.data?.cfg?.areas?.[rsState.area];
      const areaSet = new Set(areaDef?.types || []);
      const cands = [...(lastProfile?.box || []).filter(Boolean)].sort((a, b) => {
        const am = Number((a.types || []).some((t) => areaSet.has(String(t).toLowerCase())));
        const bm = Number((b.types || []).some((t) => areaSet.has(String(t).toLowerCase())));
        if (bm !== am) return bm - am;
        return n0(b.level) - n0(a.level);
      });
      rsState.uids = cands.slice(0, 3).map((m) => m.uid);
      setRsMsg('');
      renderResearch();
      return;
    }
    if (e.target.closest('[data-rs-clear-picks]')) { rsState.uids = []; renderResearch(); return; }
    const unpick = e.target.closest('[data-rs-unpick-uid]');
    if (unpick) {
      const uid = unpick.dataset.rsUnpickUid;
      rsState.uids = rsState.uids.filter((u) => u !== uid);
      renderResearch();
      return;
    }
    const areaBtn = e.target.closest('[data-rs-area]');
    if (areaBtn) { rsState.area = areaBtn.dataset.rsArea; renderResearch(); return; }
    const hrsBtn = e.target.closest('[data-rs-hours]');
    if (hrsBtn) { rsState.hours = Number(hrsBtn.dataset.rsHours) || 2; renderResearch(); return; }
    const pickMon = e.target.closest('[data-rs-pick-uid]');
    if (pickMon) {
      const uid = pickMon.dataset.rsPickUid;
      const idx = rsState.uids.indexOf(uid);
      if (idx >= 0) rsState.uids.splice(idx, 1);
      else if (rsState.uids.length < 3) rsState.uids.push(uid);
      else setRsMsg('Tối đa 3 PKM', 'warn');
      renderResearch();
      return;
    }
    if (e.target.closest('[data-rs-send]')) {
      const payload = { p_team_no: rsState.builderTeam, p_area: rsState.area, p_hours: rsState.hours, p_uids: [...rsState.uids] };
      void rsCall('research_send', payload, () => {
        rsState.builderOpen = false;
        rsState.uids = [];
        return `Đội ${payload.p_team_no} đã xuất phát!`;
      });
      return;
    }
    const collectBtn = e.target.closest('[data-rs-collect]');
    if (collectBtn) {
      if (rsState.inc?.tripId === collectBtn.dataset.rsCollect) rsState.inc = null;
      void rsCall('research_collect', { p_trip: collectBtn.dataset.rsCollect }, (d) => {
        if (d?.aborted) return `Đội ${d?.teamNo || 1} đã về Box (chuyến bị huỷ vì sự cố).`;
        const extra = [];
        if (d?.unlockedTeam2) extra.push('Mở Đội 2!');
        if (d?.ptsAdded) extra.push(`+${d.ptsAdded}đ`);
        if (d?.assistAdded) extra.push(`+${d.assistAdded}đ Trợ lý`);
        const expTxt = d?.totalExpGained ? ` · +${fmtNum(d.totalExpGained)} EXP` : '';
        const lvTxt = d?.totalLevelsGained ? ` (+${d.totalLevelsGained} cấp)` : '';
        rsState.rewardModal = {
          title: `Đội ${d?.teamNo || 1} hoàn thành!`,
          sub: `${d?.areaName || ''} · ${d?.hours || 0} giờ`,
          area: d?.area || '',
          crystalsCent: n0(d?.grantedCent),
          cappedByDay: Boolean(d?.cappedByDay),
          totalExp: n0(d?.totalExpGained),
          totalLevels: n0(d?.totalLevelsGained),
          unlockedTeam2: Boolean(d?.unlockedTeam2),
          items: d?.incidentItems || null,
          mons: Array.isArray(d?.expGrants) ? d.expGrants : [],
        };
        return `+${fmtSamples(d?.grantedCent)} Tinh thể${expTxt}${lvTxt}${d?.cappedByDay ? ' (trần ngày)' : ''}${extra.length ? ' · ' + extra.join(' · ') : ''}`;
      });
      return;
    }
    if (e.target.closest('[data-rs-collect-all]')) {
      void rsCall('research_collect_all', {}, (d) => {
        if (n0(d?.collected) > n0(d?.abortedTrips)) {
          rsState.rewardModal = {
            title: `Hoàn thành ${n0(d?.collected)} chuyến!`,
            sub: (d?.tripsSummary || []).map((x) => `Đội ${x.teamNo} · ${x.areaName} (${x.hours}g)`).join(' / '),
            area: d?.tripsSummary?.[0]?.area || '',
            crystalsCent: n0(d?.totalCent),
            cappedByDay: Boolean(d?.cappedByDay),
            totalExp: n0(d?.totalExpGained),
            totalLevels: n0(d?.totalLevelsGained),
            unlockedTeam2: Boolean(d?.unlockedTeam2),
            items: d?.incidentItems || null,
            mons: Array.isArray(d?.expGrants) ? d.expGrants : [],
          };
        }
        return `Nhận ${n0(d?.collected)} chuyến · +${fmtSamples(d?.totalCent)} Tinh thể${d?.totalExpGained ? ` · +${fmtNum(d.totalExpGained)} EXP` : ''}`;
      });
      return;
    }
    const speedBtn = e.target.closest('[data-rs-speedup]');
    if (speedBtn) { rsState.speedupConfirmId = speedBtn.dataset.rsSpeedup; rsState.cancelConfirmId = ''; renderResearch(); return; }
    if (e.target.closest('[data-rs-speedup-no]')) { rsState.speedupConfirmId = ''; renderResearch(); return; }
    const speedYes = e.target.closest('[data-rs-speedup-yes]');
    if (speedYes) {
      rsState.speedupConfirmId = '';
      const speedTrip = speedYes.dataset.rsSpeedupYes;
      void rsCall('research_speedup', { p_trip: speedTrip }, (d) => {
        if (d?.incident) {
          // Tăng tốc tới giữa đường thì gặp sự cố: mở luôn hộp xử lý.
          const trip = (d.status?.trips || []).find((t) => t.id === speedTrip);
          if (trip?.incident) rsState.inc = { tripId: trip.id, teamNo: trip.teamNo, area: trip.area, mons: trip.mons, view: trip.incident, say: '' };
          return `⚡ −${n0(d?.spentCoins)} xu · Đội ${d?.teamNo || 1} gặp sự cố giữa đường!`;
        }
        rsState.rewardModal = {
          title: `Đội ${d?.teamNo || 1} hoàn thành!`,
          sub: `${d?.areaName || ''} · ${d?.hours || 0} giờ · Tăng tốc −${n0(d?.spentCoins)} xu`,
          area: d?.area || '',
          crystalsCent: n0(d?.grantedCent),
          cappedByDay: Boolean(d?.cappedByDay),
          totalExp: n0(d?.totalExpGained),
          totalLevels: n0(d?.totalLevelsGained),
          unlockedTeam2: Boolean(d?.unlockedTeam2),
          items: d?.incidentItems || null,
          mons: Array.isArray(d?.expGrants) ? d.expGrants : [],
        };
        return `⚡ Xong nhanh (−${n0(d?.spentCoins)} xu) · +${fmtSamples(d?.grantedCent)} Tinh thể${d?.totalExpGained ? ` · +${fmtNum(d.totalExpGained)} EXP` : ''}`;
      });
      return;
    }
    const cancelBtn = e.target.closest('[data-rs-cancel]');
    if (cancelBtn) { rsState.cancelConfirmId = cancelBtn.dataset.rsCancel; rsState.speedupConfirmId = ''; renderResearch(); return; }
    if (e.target.closest('[data-rs-cancel-no]')) { rsState.cancelConfirmId = ''; renderResearch(); return; }
    const cancelYes = e.target.closest('[data-rs-cancel-yes]');
    if (cancelYes) {
      rsState.cancelConfirmId = '';
      void rsCall('research_cancel', { p_trip: cancelYes.dataset.rsCancelYes }, 'Đã hủy chuyến');
      return;
    }
    const craftBtn = e.target.closest('[data-rs-craft]');
    if (craftBtn) {
      const k = craftBtn.dataset.rsCraft;
      const q = Math.max(1, Math.min(99, Math.floor(Number(rsState.craftQty[k]) || 1)));
      const recName = rsState.data?.cfg?.recipes?.[k]?.name || 'Kẹo EXP';
      void rsCall('research_craft', { p_recipe: k, p_qty: q }, `Ghép +${q} ${recName}`);
      return;
    }
    const passBtn = e.target.closest('[data-rs-buy-pass]');
    if (passBtn) {
      void rsCall('research_buy_pass', { p_item: passBtn.dataset.rsBuyPass }, '+7 ngày');
      return;
    }
    const pickTopic = e.target.closest('[data-rs-pick-topic]');
    if (pickTopic) {
      const nextKey = pickTopic.dataset.rsPickTopic || '';
      const currentKey = rsState.data?.activeTopic || '';
      if (currentKey && nextKey && nextKey !== currentKey) {
        rsState.topicConfirmKey = nextKey;
        renderResearch();
        return;
      }
      rsState.quizFeedback = null;
      rsState.quizQuitAsk = false;
      rsState.activeTaskHint = '';
      void rsCall('research_pick_topic', { p_form_key: pickTopic.dataset.rsPickTopic }, 'Đã chọn Pokémon');
      return;
    }
    const topicCancel = e.target.closest('[data-rs-topic-cancel]');
    if (topicCancel) {
      rsState.topicConfirmKey = '';
      renderResearch();
      return;
    }
    const topicConfirmBtn = e.target.closest('[data-rs-topic-confirm]');
    if (topicConfirmBtn) {
      const nextKey = topicConfirmBtn.dataset.rsTopicConfirm || '';
      rsState.topicConfirmKey = '';
      rsState.quizFeedback = null;
      rsState.quizQuitAsk = false;
      rsState.activeTaskHint = '';
      void rsCall('research_pick_topic', { p_form_key: nextKey }, 'Đã đổi mục tiêu nhiệm vụ');
      return;
    }
    const trialPick = e.target.closest('[data-rs-trial-pick]');
    if (trialPick) { rsState.trialMonUid = trialPick.dataset.rsTrialPick; renderResearch(); return; }
    if (e.target.closest('[data-rs-analysis-start]')) {
      void rsCall('research_analysis_start', { p_form_key: rsState.data?.activeTopic || '' }, 'Đang chạy 8g');
      return;
    }
    if (e.target.closest('[data-rs-analysis-claim]')) {
      void rsCall('research_analysis_claim', {}, (d) => `+${n0(d?.added)}đ${d?.assistAdded ? ' +1đ Trợ lý' : ''}`);
      return;
    }
    if (e.target.closest('[data-rs-trial-arm]')) {
      void rsCall('research_trial_arm', { p_form_key: rsState.data?.activeTopic || '', p_mon_uid: rsState.trialMonUid }, 'Đã lên đạn Boss');
      return;
    }
    if (e.target.closest('[data-rs-weekly-claim]')) {
      void rsCall('research_weekly_claim', { p_form_key: rsState.data?.activeTopic || '' }, '+1 lượt tuần');
    }
  });
}

route();
