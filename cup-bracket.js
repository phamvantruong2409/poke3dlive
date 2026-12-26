/* GIẢI POKÉMON CHAMPIONS — nhánh đấu loại trực tiếp (World Championship 2026 UI).
 * Dùng chung cho màn live và cổng web (portal/cup-bracket.js là bản chép, tạo bằng npm run sync:portal).
 *
 *   CupBracket.live(host, { iconHtml, clock, onCue }) → { root, sync(view | null, startedAt, endsAt) }
 *   CupBracket.html(view, { known, width })           → chuỗi HTML tĩnh cho web (không gọi DOM)
 *
 * view = cupView() trong live-bridge/cup.mjs. Nửa trên chảy xuống, nửa dưới chảy lên, nhà vô địch ở giữa.
 * Mọi mốc thời gian tính từ startedAt nên tải lại trang giữa chừng vẫn đúng nhịp.
 */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
  const BOT_TAG_RE = /\s*\(Máy\)\s*$/i;
  const isBotPlayer = (pl) => Boolean(pl && BOT_TAG_RE.test(String(pl.name || '')));
  const cleanName = (raw) => String(raw || '').replace(BOT_TAG_RE, '').trim();
  const initial = (name) => {
    const s = cleanName(name).replace(/^[^\p{L}\p{N}]+/gu, '') || cleanName(name);
    return (Array.from(s || '?')[0] || '?').toUpperCase();
  };
  const PRIZES = {
    1: '1 Master Ball · 1 Premier Ball · 5 Đá Đổi Tính Cách · 2 Kẹo EXP Lớn',
    2: '2 Premier Ball · 3 Đá Đổi Tính Cách · 1 Kẹo EXP Lớn',
    3: '1 Premier Ball · 1 Ultra Ball · 2 Đá Đổi Tính Cách · 1 Kẹo EXP Vừa',
  };

  // Bảng màu nền avatar cho người chơi chưa có ảnh (tông ngọc rực cho người thật, tông thép xanh dịu cho máy).
  const REAL_PALETTES = [
    ['#2563eb', '#0f172a'], ['#e11d48', '#2a0814'], ['#059669', '#05241b'], ['#9333ea', '#1e0836'],
    ['#d97706', '#2a1503'], ['#0891b2', '#06202b'], ['#db2777', '#2b091a'], ['#4f46e5', '#131138'],
  ];
  const BOT_PALETTES = [
    ['#334155', '#0f172a'], ['#3b4c6b', '#101827'], ['#2e4756', '#0d1921'], ['#475569', '#111827'],
  ];
  function hashStr(s) {
    let h = 2166136261;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function paletteOf(pl) {
    const list = isBotPlayer(pl) ? BOT_PALETTES : REAL_PALETTES;
    return list[hashStr(pl?.tid || pl?.name || '') % list.length];
  }
  function avaStyle(pl) {
    const [c1, c2] = paletteOf(pl);
    return `background:radial-gradient(circle at 30% 25%,${c1},${c2} 85%)`;
  }
  function charUnit(ch) {
    if ("iljtIf!|.,:;·' ".includes(ch)) return 0.50;
    if ((ch.codePointAt(0) || 0) > 0x2000) return 1.38;
    if (/[MWmwĐÔƠƯÂÊ@#%&]/.test(ch)) return 1.22;
    if (/[A-ZÀ-Ỹ]/.test(ch)) return 1.08;
    return 0.90;
  }
  function labelUnits(s) {
    let u = 0;
    for (const ch of Array.from(String(s || ''))) u += charUnit(ch);
    return u;
  }
  function truncLabel(raw, maxUnits) {
    const chars = Array.from(cleanName(raw));
    if (labelUnits(chars.join('')) <= maxUnits) return chars.join('');
    let out = '';
    let u = 0;
    const limit = Math.max(1.2, maxUnits - 0.85);
    for (const ch of chars) {
      const cu = charUnit(ch);
      if (out && u + cu > limit) break;
      out += ch;
      u += cu;
    }
    return out.replace(/\s+$/, '') + '…';
  }
  const isBye = (n) => Boolean(n && (n.kids.length === 1 || (n.kids.length === 0 && n.p.length === 1)));
  function roundShort(rounds, r, playIn = false) {
    const back = rounds - r;
    if (back === 0) return 'CHUNG KẾT';
    if (back === 1) return 'BÁN KẾT';
    if (back === 2) return 'TỨ KẾT';
    if (playIn) {
      if (back === 3) return 'VÒNG 16';
      if (back === 4) return 'SƠ LOẠI';
    }
    return `VÒNG ${r}`;
  }

  // ---- Vị trí từng ô tròn. seat = { key, p (người), x, y, r, kind: leaf | exit | champ, top }
  function layout(view, W, H, padY = 58) {
    const { nodes, rounds } = view;
    const root = nodes[nodes.length - 1];
    const half = (topHalf) => {
      const leaves = [];
      const walk = (id) => {
        const n = nodes[id];
        if (n.kids.length) n.kids.forEach(walk);
        else n.p.forEach((p, seat) => leaves.push({ node: n.id, seat, p }));
      };
      if (!root.kids.length) leaves.push({ node: root.id, seat: topHalf ? 0 : 1, p: root.p[topHalf ? 0 : 1] });
      else walk(root.kids[topHalf ? 0 : 1]);
      return leaves;
    };
    const A = half(true);
    const B = half(false);
    const most = Math.max(A.length, B.length);
    const padX = most >= 8 ? 10 : 14;
    const slot = (W - padX * 2) / most;
    const r0 = Math.min(24, slot * 0.40);
    const gap = (H / 2 - padY - r0) / rounds;
    const rowY = (row, top) => (top ? padY + r0 + row * gap : H - padY - r0 - row * gap);
    const radius = (round) => Math.min(25, gap * 0.32, r0 + round * 1.8);
    const seats = new Map();
    const entry = new Map(); // `${node}:${seat}` → key ô đứng trước trận đó
    const put = (key, s) => { seats.set(key, { key, ...s }); return key; };
    for (const [list, top] of [[A, true], [B, false]]) {
      const w = (W - padX * 2) / list.length;
      list.forEach((l, k) => {
        entry.set(`${l.node}:${l.seat}`, put(`L${l.node}:${l.seat}`, { p: l.p, x: padX + w * (k + 0.5), y: rowY(0, top), r: r0, w, kind: 'leaf', top, round: 0 }));
      });
    }
    const topIds = new Set();
    const mark = (id) => { topIds.add(id); nodes[id].kids.forEach(mark); };
    if (root.kids.length) mark(root.kids[0]);
    const exitOf = new Map();
    const links = [];
    for (const n of nodes) {
      if (n.kids.length === 0 && n.p.length === 1) { // vào thẳng (miễn vòng sơ loại)
        exitOf.set(n.id, entry.get(`${n.id}:0`));
        continue;
      }
      if (n.kids.length === 1) { // miễn đấu: đi thẳng, không vẽ thêm ô
        exitOf.set(n.id, exitOf.get(n.kids[0]));
        continue;
      }
      n.kids.forEach((k, i) => entry.set(`${n.id}:${i}`, exitOf.get(k)));
      const from = [0, 1].map((i) => seats.get(entry.get(`${n.id}:${i}`)));
      const isRoot = n.id === root.id;
      const top = topIds.has(n.id);
      const x = isRoot || root.kids.includes(n.id) ? W / 2 : (from[0].x + from[1].x) / 2;
      const y = isRoot ? H / 2 : rowY(n.round, top);
      const rChamp = Math.min(40, Math.max(26, gap * 0.45), W * 0.105);
      const key = put(`N${n.id}`, { p: n.w, x, y, r: isRoot ? rChamp : radius(n.round), w: slot * 2 ** n.round, kind: isRoot ? 'champ' : 'exit', top, node: n.id, round: n.round });
      exitOf.set(n.id, key);
      from.forEach((f, i) => {
        const to = seats.get(key);
        const dir = to.y > f.y ? 1 : -1;
        const my = isRoot ? (f.y + to.y) / 2 : to.y - dir * Math.max(gap * 0.5, to.r + 5);
        const dx = to.x - f.x;
        const rr = Math.min(8, Math.abs(dx) / 2, Math.abs(my - f.y));
        const sx = Math.sign(dx);
        const y1 = f.y + dir * f.r;
        const y2 = to.y - dir * to.r;
        const d = Math.abs(dx) < 0.5
          ? `M${f.x} ${y1}L${to.x} ${y2}`
          : `M${f.x} ${y1}L${f.x} ${my - dir * rr}Q${f.x} ${my} ${f.x + sx * rr} ${my}L${to.x - sx * rr} ${my}Q${to.x} ${my} ${to.x} ${my + dir * rr}L${to.x} ${y2}`;
        links.push({ id: `K${n.id}:${i}`, node: n.id, seat: i, d, won: n.w !== null && n.p[i] === n.w, from: f.key, to: key, isFinal: isRoot });
      });
    }
    const tiers = [];
    for (let r = most >= 8 && !view.playIn ? 2 : 1; r < rounds; r++) {
      const label = roundShort(rounds, r, Boolean(view.playIn));
      tiers.push({ r, label, yTop: rowY(r, true), yBot: rowY(r, false) });
    }
    return { W, H, seats, links, entry, exitOf, root: root.id, tiers, gap, r0, most };
  }

  let uidSeq = 0;

  // Cúp vô địch tinh xảo (2 lớp bóng + quai + sao).
  const cupSvg = (r) => `<g class="cbk-cup" transform="scale(${(r * 1.18) / 24}) translate(-12 -12)">
    <path d="M6.5 2.5h11v2.2h3.2v3.1a4.4 4.4 0 0 1-3.9 4.4 5.4 5.4 0 0 1-3.5 3.1V18h3.4v3.2H7.3V18h3.4v-2.7a5.4 5.4 0 0 1-3.5-3.1 4.4 4.4 0 0 1-3.9-4.4V4.7h3.2V2.5Zm0 4H5.2v1.3a2.4 2.4 0 0 0 1.3 2.1V6.5Zm11 0v3.4a2.4 2.4 0 0 0 1.3-2.1V6.5h-1.3Z"/>
    <path class="cbk-cup-hi" d="M8.5 4.4h2.2v6.2a3.2 3.2 0 0 1-.8 2.1 3.6 3.6 0 0 1-1.4-2.8V4.4Z"/>
    <polygon class="cbk-cup-star" points="12,5.6 12.6,7.1 14.2,7.2 13,8.2 13.4,9.8 12,8.9 10.6,9.8 11,8.2 9.8,7.2 11.4,7.1"/>
  </g>`;

  // Vương miện nhỏ đặt trên đỉnh ô vô địch khi đã có người đăng quang.
  const crownSvg = (r) => `<g class="cbk-crown" transform="translate(0 ${-r - 5}) scale(${Math.max(0.55, r / 36)})">
    <path d="M-14 6L-18 -8L-7 -1L0 -13L7 -1L18 -8L14 6Z"/>
    <circle cx="-18" cy="-9" r="2.2"/><circle cx="0" cy="-14.5" r="2.6"/><circle cx="18" cy="-9" r="2.2"/>
  </g>`;

  // Biểu tượng Pokéball chìm trong ô trống.
  const emptyCrestSvg = (r) => {
    const k = r * 0.48;
    return `<g class="cbk-empty-crest">
      <circle r="${k.toFixed(1)}"/><line x1="${(-k).toFixed(1)}" y1="0" x2="${k.toFixed(1)}" y2="0"/>
      <circle class="cbk-empty-dot" r="${(k * 0.34).toFixed(1)}"/>
    </g>`;
  };

  function faceSvg(pl, r, key) {
    const id = `cbkc${++uidSeq}_${key.replace(/\W/g, '_')}`;
    const [c1, c2] = paletteOf(pl);
    const gid = `${id}_g`;
    return `<defs><radialGradient id="${gid}" cx="30%" cy="25%" r="80%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient></defs>
      <circle class="cbk-face-bg" r="${r.toFixed(1)}" fill="url(#${gid})"/>
      <text class="cbk-init" y="${(r * 0.35).toFixed(1)}" font-size="${(r * 0.96).toFixed(1)}">${esc(initial(pl.name))}</text>
      ${pl.avatar ? `<clipPath id="${id}"><circle r="${r.toFixed(1)}"/></clipPath><image href="${esc(pl.avatar)}" x="${(-r).toFixed(1)}" y="${(-r).toFixed(1)}" width="${(2 * r).toFixed(1)}" height="${(2 * r).toFixed(1)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" onerror="this.remove()"/>` : ''}
      <ellipse class="cbk-gloss" cx="0" cy="${(-r * 0.38).toFixed(1)}" rx="${(r * 0.62).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}"/>`;
  }

  function seatSvg(view, s, { lost = false, hide = false, cls = '' } = {}) {
    const pl = s.p === null || s.p === undefined ? null : view.players[s.p];
    const shown = Boolean(pl && !hide);
    const bot = shown && isBotPlayer(pl);
    const fs = Math.max(5.4, Math.min(9.6, s.w / 6.3));
    const unitPx = fs * 0.66;
    const maxUnits = Math.max(2.6, (s.w - 10.5) / unitPx);
    const label = shown ? truncLabel(pl.name, maxUnits) : '';
    const ny = s.top ? -s.r - fs * 0.62 : s.r + fs * 1.18;
    const isChamp = s.kind === 'champ';
    const outerR = s.r + (isChamp ? 5.5 : 2.6);
    const pillW = Math.min(s.w - 4.5, Math.max(labelUnits(label) * unitPx + 5.5, s.r * 0.92));
    const pillH = fs * 1.38;
    const pillY = s.top ? ny - fs * 1.02 : ny - fs * 1.02;
    const botDotY = s.top ? s.r - 1 : -s.r + 1;
    return `<g class="cbk-seat is-${s.kind}${shown ? '' : ' is-empty'}${bot ? ' is-bot' : ''}${lost ? ' is-lost' : ''}${cls ? ` ${cls}` : ''}" data-seat="${s.key}"${shown ? ` data-p="${s.p}"` : ''} transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})">
      ${isChamp ? `<circle class="cbk-champ-halo" r="${(s.r + 18).toFixed(1)}"/><circle class="cbk-champ-ticks" r="${(s.r + 10.5).toFixed(1)}"/>` : ''}
      <circle class="cbk-aura" r="${outerR.toFixed(1)}"/>
      <circle class="cbk-ring" r="${s.r.toFixed(1)}"/>
      <circle class="cbk-rim" r="${(s.r - 1.2).toFixed(1)}"/>
      ${shown ? `<g class="cbk-face">${faceSvg(pl, s.r - 2.0, s.key)}</g>` : isChamp ? cupSvg(s.r) : emptyCrestSvg(s.r)}
      ${isChamp && shown ? crownSvg(s.r) : ''}
      ${shown && s.kind === 'leaf' ? `<rect class="cbk-name-bg" x="${(-pillW / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH.toFixed(1)}" rx="${(pillH / 2).toFixed(1)}"/><text class="cbk-name" y="${ny.toFixed(1)}" font-size="${fs.toFixed(1)}">${esc(label)}</text>` : ''}
      ${bot && s.kind === 'leaf' ? `<g class="cbk-bot-pip" transform="translate(0 ${botDotY.toFixed(1)})"><rect x="-8.5" y="-3.6" width="17" height="7.2" rx="3.6"/><text y="1.7" font-size="4.4">MÁY</text></g>` : ''}
    </g>`;
  }

  // Biểu tượng đấu trường chìm ở nền SVG (Pokéball + vòng tia + nhãn vòng đấu).
  function backdropSvg(L, gid) {
    const cx = (L.W / 2).toFixed(1);
    const cy = (L.H / 2).toFixed(1);
    const br = Math.min(L.W * 0.42, L.H * 0.24);
    const tiersHtml = L.W >= 300 ? L.tiers.map((t) => {
      const y1 = t.yTop.toFixed(1);
      const y2 = t.yBot.toFixed(1);
      return `<line class="cbk-tier-line" x1="12" y1="${y1}" x2="${L.W - 12}" y2="${y1}"/>
        <line class="cbk-tier-line" x1="12" y1="${y2}" x2="${L.W - 12}" y2="${y2}"/>
        <text class="cbk-tier-lbl" x="10" y="${(t.yTop - 3).toFixed(1)}">${esc(t.label)}</text>
        <text class="cbk-tier-lbl is-r" x="${L.W - 10}" y="${(t.yBot + 8.5).toFixed(1)}">${esc(t.label)}</text>`;
    }).join('') : '';
    const lineX1 = (L.W * 0.04).toFixed(1);
    const lineX2 = (L.W * 0.96).toFixed(1);
    return `<defs>
      <radialGradient id="${gid}_core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.28"/>
        <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${gid}_gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="48%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
    </defs>
    <g class="cbk-bg-art" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="${(br * 1.45).toFixed(1)}" fill="url(#${gid}_core)"/>
      <line class="cbk-mid-axis" x1="${lineX1}" y1="${cy}" x2="${lineX2}" y2="${cy}"/>
      <g transform="translate(${cx} ${cy})" class="cbk-wm">
        <circle r="${br.toFixed(1)}" class="cbk-wm-ring"/>
        <circle r="${(br * 0.84).toFixed(1)}" class="cbk-wm-dash"/>
        <circle r="${(br * 0.54).toFixed(1)}" class="cbk-wm-ring"/>
        <line x1="${(-br).toFixed(1)}" y1="0" x2="${br.toFixed(1)}" y2="0" class="cbk-wm-ring"/>
      </g>
      <text class="cbk-mid-tag" x="14" y="${(L.H / 2 - 4).toFixed(1)}">CHUNG KẾT</text>
      <text class="cbk-mid-tag is-r" x="${L.W - 14}" y="${(L.H / 2 - 4).toFixed(1)}">CHAMPIONS</text>
      ${tiersHtml}
    </g>`;
  }

  // hidden: các nút chưa công bố kết quả; hideSeats: các ô lá chưa bốc thăm; known: nút đã vẽ trước đó.
  function svg(view, L, { hidden = new Set(), hideSeats = new Set(), known = null } = {}) {
    const gid = `cbkd${++uidSeq}`;
    const live = view.status === 'running' && view.cur !== null && view.cur !== undefined ? view.nodes[view.cur] : null;
    const curKeys = new Set(live ? [0, 1].map((i) => L.entry.get(`${live.id}:${i}`)) : []);
    const lostAt = new Set();
    for (const n of view.nodes) {
      if (isBye(n) || n.w === null || hidden.has(n.id)) continue;
      [0, 1].forEach((i) => { if (n.p[i] !== n.w) lostAt.add(L.entry.get(`${n.id}:${i}`)); });
    }
    const baseLink = (k) => `<path class="cbk-link-under" d="${k.d}"/><path class="cbk-link${k.isFinal ? ' is-final' : ''}" data-link="${k.id}" d="${k.d}" pathLength="100"/>`;
    const wonLink = (k) => {
      const isNew = known && !known.has(k.node) ? ' is-new' : '';
      return `<path class="cbk-link-glow${isNew}" d="${k.d}" pathLength="100"/><path class="cbk-link is-won${isNew}" stroke="url(#${gid}_gold)" data-link="${k.id}" d="${k.d}" pathLength="100"/>`;
    };
    const won = L.links.filter((k) => k.won && !hidden.has(k.node));
    return `<svg class="cbk-svg" viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Nhánh đấu Pokémon Champions">
      ${backdropSvg(L, gid)}
      <g class="cbk-links-base">${L.links.map(baseLink).join('')}</g>
      <g class="cbk-won">${won.map(wonLink).join('')}</g>
      <g class="cbk-seats">${[...L.seats.values()].map((s) => seatSvg(view, s, { lost: lostAt.has(s.key), hide: hideSeats.has(s.key) || (s.node !== undefined && hidden.has(s.node)), cls: curKeys.has(s.key) ? 'is-cur' : '' })).join('')}</g>
      <g class="cbk-fly"></g>
    </svg>`;
  }

  // ---- Web: nhánh tĩnh, rộng hơn màn hình thì cuộn ngang.
  function html(view, { known = null, width = 360 } = {}) {
    const root = view.nodes[view.nodes.length - 1];
    const countLeaves = (id) => {
      const n = view.nodes[id];
      return n.kids.length ? n.kids.reduce((s, k) => s + countLeaves(k), 0) : n.p.length;
    };
    const most = root.kids.length ? Math.max(...root.kids.map(countLeaves)) : Math.ceil(view.players.length / 2);
    const W = Math.max(width, most * 48 + 20);
    const L = layout(view, W, Math.max(380, view.rounds * 2 * 64 + 108), 32);
    return `<div class="cbk-scroll"><div class="cbk-still" style="width:${W}px">${svg(view, L, { known })}</div></div>`;
  }

  // ---- Live
  const prize = (place) => PRIZES[place] || '';
  const CROWN_HTML = '<svg class="cbk-crown-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.5-10-4.8 4L12 5l-2.7 7-4.8-4L3 18zm1 2h16v1.5H4V20z"/></svg>';
  const ROYAL_CROWN_HTML = `<svg class="cbk-royal-crown" viewBox="0 0 120 72" aria-hidden="true">
    <defs>
      <linearGradient id="cbkCrG" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fffbeb"/><stop offset="38%" stop-color="#fde047"/>
        <stop offset="78%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>
    <path d="M18 56L8 20L36 37L60 11L84 37L112 20L102 56Z" fill="url(#cbkCrG)" stroke="#fef08a" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 56H98V63C98 65.5 96 67 93 67H27C24 67 22 65.5 22 63Z" fill="url(#cbkCrG)" stroke="#78350f" stroke-width="1.6"/>
    <circle cx="8" cy="18" r="5" fill="#fef08a" stroke="#b45309" stroke-width="1.4"/>
    <circle cx="60" cy="8.5" r="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
    <circle cx="112" cy="18" r="5" fill="#fef08a" stroke="#b45309" stroke-width="1.4"/>
    <polygon points="60,34 65.5,43 60,51 54.5,43" fill="#f43f5e" stroke="#fecdd3" stroke-width="1"/>
    <circle cx="38" cy="45" r="3.6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.9"/>
    <circle cx="82" cy="45" r="3.6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.9"/>
  </svg>`;
  const LAUREL_SVG = `<svg class="cbk-laurel" viewBox="0 0 220 140" aria-hidden="true">
    <defs><linearGradient id="cbkLrG" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/>
    </linearGradient></defs>
    <g fill="url(#cbkLrG)">
      <path d="M100 124C58 118 28 88 26 44C26 31 30 19 36 10" fill="none" stroke="url(#cbkLrG)" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="24" rx="5" ry="10" transform="rotate(-24 32 24)"/>
      <ellipse cx="22" cy="39" rx="5.2" ry="10.5" transform="rotate(-46 22 39)"/>
      <ellipse cx="20" cy="57" rx="5.4" ry="11" transform="rotate(-64 20 57)"/>
      <ellipse cx="26" cy="76" rx="5.5" ry="11" transform="rotate(-78 26 76)"/>
      <ellipse cx="38" cy="94" rx="5.4" ry="11" transform="rotate(-42 38 94)"/>
      <ellipse cx="55" cy="109" rx="5.2" ry="10.5" transform="rotate(-26 55 109)"/>
      <ellipse cx="76" cy="119" rx="5" ry="10" transform="rotate(-12 76 119)"/>
      <ellipse cx="42" cy="37" rx="4.2" ry="8.5" transform="rotate(14 42 37)"/>
      <ellipse cx="39" cy="56" rx="4.4" ry="9" transform="rotate(6 39 56)"/>
      <ellipse cx="44" cy="74" rx="4.4" ry="9" transform="rotate(-14 44 74)"/>
      <ellipse cx="57" cy="91" rx="4.4" ry="9" transform="rotate(24 57 91)"/>
      <ellipse cx="74" cy="105" rx="4.2" ry="8.5" transform="rotate(42 74 105)"/>
    </g>
    <g fill="url(#cbkLrG)" transform="translate(220 0) scale(-1 1)">
      <path d="M100 124C58 118 28 88 26 44C26 31 30 19 36 10" fill="none" stroke="url(#cbkLrG)" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="24" rx="5" ry="10" transform="rotate(-24 32 24)"/>
      <ellipse cx="22" cy="39" rx="5.2" ry="10.5" transform="rotate(-46 22 39)"/>
      <ellipse cx="20" cy="57" rx="5.4" ry="11" transform="rotate(-64 20 57)"/>
      <ellipse cx="26" cy="76" rx="5.5" ry="11" transform="rotate(-78 26 76)"/>
      <ellipse cx="38" cy="94" rx="5.4" ry="11" transform="rotate(-42 38 94)"/>
      <ellipse cx="55" cy="109" rx="5.2" ry="10.5" transform="rotate(-26 55 109)"/>
      <ellipse cx="76" cy="119" rx="5" ry="10" transform="rotate(-12 76 119)"/>
      <ellipse cx="42" cy="37" rx="4.2" ry="8.5" transform="rotate(14 42 37)"/>
      <ellipse cx="39" cy="56" rx="4.4" ry="9" transform="rotate(6 39 56)"/>
      <ellipse cx="44" cy="74" rx="4.4" ry="9" transform="rotate(-14 44 74)"/>
      <ellipse cx="57" cy="91" rx="4.4" ry="9" transform="rotate(24 57 91)"/>
      <ellipse cx="74" cy="105" rx="4.2" ry="8.5" transform="rotate(42 74 105)"/>
    </g>
    <polygon points="110,115 113,122 120,122 114.5,126.5 116.5,133 110,129 103.5,133 105.5,126.5 100,122 107,122" fill="#fef08a"/>
  </svg>`;

  function live(host, { iconHtml = () => '', clock = () => Date.now(), onCue = () => {} } = {}) {
    const root = document.createElement('section');
    root.className = 'cbk cbk-live';
    root.hidden = true;
    root.setAttribute('aria-live', 'polite');
    root.innerHTML = `<div class="cbk-stage-fx" aria-hidden="true"><i class="cbk-beam b1"></i><i class="cbk-beam b2"></i><i class="cbk-grid-fx"></i></div>
      <div class="cbk-map"></div>
      <div class="cbk-godrays" aria-hidden="true"></div>
      <div class="cbk-embers" aria-hidden="true"></div>
      <canvas class="cbk-fw" aria-hidden="true"></canvas>
      <div class="cbk-shock-wrap" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="cbk-conf" aria-hidden="true"></div>
      <div class="cbk-coron"></div>
      <header class="cbk-head">
        <div class="cbk-eyebrow"><i></i><span>WORLD CHAMPIONSHIP</span><i></i></div>
        <b>POKÉMON CHAMPIONS</b>
        <span class="cbk-round"></span>
      </header>
      <div class="cbk-cd" hidden></div>
      <div class="cbk-splash"><div class="cbk-splash-burst" aria-hidden="true"></div><small>GIẢI ĐẤU</small><b>POKÉMON<br>CHAMPIONS</b><span></span></div>
      <div class="cbk-stamp"></div>
      <div class="cbk-call"></div><div class="cbk-card"></div>
      <div class="cbk-flash" aria-hidden="true"></div>`;
    host.appendChild(root);
    const q = (c) => root.querySelector(c);
    const map = q('.cbk-map');
    const el = {
      round: q('.cbk-round'), cd: q('.cbk-cd'), splash: q('.cbk-splash'), stamp: q('.cbk-stamp'),
      call: q('.cbk-call'), card: q('.cbk-card'), conf: q('.cbk-conf'), fw: q('.cbk-fw'),
      coron: q('.cbk-coron'), flash: q('.cbk-flash'), shock: q('.cbk-shock-wrap'), embers: q('.cbk-embers'),
    };
    const reducedMotion = () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const FW_PALETTES = [
      ['#fffbeb', '#fef08a', '#fbbf24', '#f59e0b'],
      ['#ffffff', '#bae6fd', '#38bdf8', '#818cf8'],
      ['#fff1f2', '#fda4af', '#fb7185', '#fbbf24'],
      ['#ecfdf5', '#86efac', '#34d399', '#fde047'],
    ];
    const fw = { active: false, ctx: null, w: 0, h: 0, rockets: [], parts: [], lastMs: 0, nextAt: 0, salvoAt: 0 };
    function fwReset() {
      fw.active = false;
      fw.rockets = [];
      fw.parts = [];
      if (fw.ctx) fw.ctx.clearRect(0, 0, fw.w, fw.h);
    }
    function fwResize() {
      const cw = root.clientWidth || 405;
      const ch = root.clientHeight || 720;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(160, Math.min(720, Math.round(cw * dpr)));
      const h = Math.max(240, Math.min(1280, Math.round(ch * dpr)));
      if (el.fw.width !== w || el.fw.height !== h) {
        el.fw.width = w;
        el.fw.height = h;
      }
      fw.w = w;
      fw.h = h;
      fw.ctx = fw.ctx || el.fw.getContext('2d');
    }
    function fwBurst(x, y, palIdx = -1, style = '') {
      const pal = FW_PALETTES[palIdx >= 0 ? palIdx % FW_PALETTES.length : Math.floor(Math.random() * FW_PALETTES.length)];
      const kind = style || ['chrys', 'ring', 'willow'][Math.floor(Math.random() * 3)];
      const scale = Math.min(fw.w, fw.h) / 420;
      const count = kind === 'willow' ? 38 : kind === 'ring' ? 30 : 34;
      for (let i = 0; i < count; i++) {
        if (fw.parts.length >= 280) fw.parts.shift();
        const ang = (Math.PI * 2 * i) / count + (kind === 'ring' ? 0 : (Math.random() - 0.5) * 0.14);
        const spd = (kind === 'ring' ? 2.8 + (i % 2) * 1.35 : kind === 'willow' ? 1.4 + Math.random() * 2.5 : 1.7 + Math.random() * 2.9) * scale * 60;
        fw.parts.push({
          x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          life: 0, max: kind === 'willow' ? 1.45 + Math.random() * 0.55 : 0.9 + Math.random() * 0.45,
          drag: kind === 'willow' ? 0.96 : 0.945, grav: (kind === 'willow' ? 88 : 64) * scale,
          color: pal[i % pal.length], size: (kind === 'ring' ? 2.1 : 1.8 + Math.random() * 1.4) * scale,
          twinkle: kind !== 'ring' && i % 3 === 0,
        });
      }
      // Tia lõi sáng bùng nổ
      fw.parts.push({ x, y, vx: 0, vy: 0, life: 0, max: 0.22, drag: 1, grav: 0, color: '#fffbeb', size: 11 * scale, flash: true });
    }
    function fwLaunch(nx, ny, palIdx = -1, style = '') {
      const scale = fw.h / 720;
      fw.rockets.push({
        x: nx * fw.w + (Math.random() - 0.5) * fw.w * 0.14, y: fw.h * 0.92,
        tx: nx * fw.w, ty: ny * fw.h,
        vy: -(520 + Math.random() * 160) * scale,
        palIdx, style,
      });
    }
    function fwStart(instantBurst) {
      if (reducedMotion()) return;
      fwReset();
      fwResize();
      if (!fw.ctx) return;
      fw.active = true;
      const nowMs = performance.now ? performance.now() : Date.now();
      fw.lastMs = nowMs;
      fw.nextAt = nowMs + 750;
      fw.salvoAt = nowMs + 7200;
      if (instantBurst) {
        fwBurst(fw.w * 0.50, fw.h * 0.28, 0, 'chrys');
        fwBurst(fw.w * 0.20, fw.h * 0.20, 1, 'ring');
        fwBurst(fw.w * 0.80, fw.h * 0.22, 2, 'willow');
      }
      fwLaunch(0.28, 0.16, 0, 'willow');
      fwLaunch(0.72, 0.18, 0, 'ring');
      fwLaunch(0.50, 0.13, 3, 'chrys');
    }
    function fwTick() {
      if (!fw.active || !fw.ctx) return;
      const nowMs = performance.now ? performance.now() : Date.now();
      const dt = Math.min(0.05, Math.max(0.008, (nowMs - fw.lastMs) / 1000));
      fw.lastMs = nowMs;
      if (nowMs >= fw.nextAt) {
        fw.nextAt = nowMs + 850 + Math.random() * 600;
        fwLaunch(0.14 + Math.random() * 0.72, 0.11 + Math.random() * 0.34);
        if (Math.random() < 0.42) fwLaunch(0.14 + Math.random() * 0.72, 0.13 + Math.random() * 0.32);
      }
      if (nowMs >= fw.salvoAt) {
        fw.salvoAt = nowMs + 7500;
        fwLaunch(0.20, 0.18, 0, 'chrys');
        fwLaunch(0.50, 0.13, 2, 'willow');
        fwLaunch(0.80, 0.18, 1, 'ring');
      }
      const ctx = fw.ctx;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.38, dt * 11)})`;
      ctx.fillRect(0, 0, fw.w, fw.h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = fw.rockets.length - 1; i >= 0; i--) {
        const rk = fw.rockets[i];
        const prevY = rk.y;
        const prevX = rk.x;
        rk.y += rk.vy * dt;
        rk.x += (rk.tx - rk.x) * Math.min(1, dt * 2.6);
        rk.vy += 190 * (fw.h / 720) * dt;
        ctx.strokeStyle = 'rgba(254,240,138,0.88)';
        ctx.lineWidth = Math.max(1.5, fw.w / 220);
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(rk.x, rk.y);
        ctx.stroke();
        if (rk.y <= rk.ty || rk.vy >= -40) {
          fwBurst(rk.x, rk.y, rk.palIdx, rk.style);
          fw.rockets.splice(i, 1);
        }
      }
      for (let i = fw.parts.length - 1; i >= 0; i--) {
        const pt = fw.parts[i];
        pt.life += dt;
        if (pt.life >= pt.max) { fw.parts.splice(i, 1); continue; }
        const k = pt.life / pt.max;
        const prevX = pt.x;
        const prevY = pt.y;
        const drag = Math.pow(pt.drag, dt * 60);
        pt.vx *= drag;
        pt.vy = pt.vy * drag + pt.grav * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.flash) {
          ctx.globalAlpha = (1 - k) * 0.72;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (0.6 + k * 1.9), 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const tw = pt.twinkle ? (0.45 + 0.55 * Math.sin(pt.life * 42 + i)) : 1;
        ctx.globalAlpha = Math.max(0, (1 - k * k) * tw);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = pt.size * (1 - k * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    let view = null;
    let L = null;
    let T = null;
    let t0 = 0;
    let t1 = 0;
    let raf = 0;
    let key = '';
    let pickSig = '';
    let lastCdSec = -1;
    let done = new Set();

    const nodeName = (n) => (n ? n.name : '');
    const full = () => ({ x: L.W / 2, y: L.H / 2, w: L.W });
    function around(keys, ay = 0.5, minW = 0, exactW = 0) {
      const s = keys.map((k) => L.seats.get(k)).filter(Boolean);
      const xs = s.map((v) => v.x);
      const ys = s.map((v) => v.y);
      const ratio = L.H / L.W;
      const w = exactW || Math.min(L.W, Math.max(minW || L.W * 0.34, Math.max(...xs) - Math.min(...xs) + 96, (Math.max(...ys) - Math.min(...ys) + 104) / (ratio * 0.42)));
      return { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 + (0.5 - ay) * w * ratio, w };
    }
    const seatsOf = (n) => [L.entry.get(`${n.id}:0`), L.entry.get(`${n.id}:1`), L.exitOf.get(n.id)];

    function avaHtml(pl, extraCls = '') {
      const bot = isBotPlayer(pl);
      return `<div class="cbk-ava${bot ? ' is-bot' : ''}${extraCls ? ` ${extraCls}` : ''}" style="${avaStyle(pl)}"><span>${esc(initial(pl.name))}</span>${pl.avatar ? `<img src="${esc(pl.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`;
    }

    function squad(i, picks, seatIdx = -1, pickMode = false) {
      const p = view.players[i];
      const bot = isBotPlayer(p);
      const dispName = cleanName(p.name) || p.name;
      const sideCls = seatIdx === 0 ? ' is-p1' : seatIdx === 1 ? ' is-p2' : '';
      const pickState = view.pick;
      const chosen = seatIdx >= 0 && Array.isArray(pickState?.slots?.[seatIdx]) ? pickState.slots[seatIdx] : null;
      const ready = Boolean(seatIdx >= 0 && pickState?.ready?.[seatIdx]);
      const nameRow = `<b title="${esc(p.name)}"><span class="cbk-nm">${esc(dispName)}</span>${bot ? '<em class="cbk-bot-tag">MÁY</em>' : ''}</b>`;
      const voteBadge = (seatIdx === 0 || seatIdx === 1) && view.predict
        ? `<em class="cbk-vote-num">${seatIdx + 1}</em>`
        : '';
      if (pickMode) {
        const active = chosen || Array.from({ length: picks }, (_, k) => k + 1);
        const items = p.mons.map((m, idx) => {
          const slotNum = idx + 1;
          const ord = active.indexOf(slotNum);
          const isPicked = ord >= 0;
          const isLead = ord === 0;
          const badge = isLead ? '<em class="cbk-lead">ĐẦU</em>' : isPicked ? `<em class="cbk-ord">#${ord + 1}</em>` : '';
          return `<span class="cbk-pick-mon${isPicked ? ' is-pick' : ' is-off'}${isLead ? ' is-lead' : ''}"><i>${slotNum}</i>${badge}${iconHtml(m)}</span>`;
        }).join('');
        return `<div class="cbk-side is-pick-side${sideCls}${bot ? ' is-bot' : ''}">${voteBadge}${avaHtml(p)}${nameRow}
          <em class="cbk-pick-st${ready ? ' is-ok' : ''}">${ready ? '✓ ĐÃ CHỐT' : bot ? 'Đội mặc định' : 'Đang chọn…'}</em>
          <div class="cbk-mons is-pick-grid">${items}</div></div>`;
      }
      const order = chosen && chosen.length === picks ? chosen : Array.from({ length: picks }, (_, k) => k + 1);
      return `<div class="cbk-side${sideCls}${bot ? ' is-bot' : ''}">${voteBadge}${avaHtml(p)}${nameRow}
        <div class="cbk-mons n${picks}">${order.map((sn) => `<span>${iconHtml(p.mons[sn - 1] || p.mons[0])}</span>`).join('')}</div></div>`;
    }

    function nextCard(n) {
      const played = view.nodes.filter((x) => !isBye(x) && x.w !== null).length;
      const total = view.nodes.filter((x) => !isBye(x)).length;
      const picks = Number(n.picks) || (n.round === 1 ? 3 : 6);
      const isPick = view.step === 'pick';
      const isFinal = n.round === view.rounds;
      const fmt = picks === 3 ? '3v3' : '6v6';
      const titleText = isPick ? `CHỌN ĐỘI · ${nodeName(n)}` : isFinal ? `✦ ${nodeName(n)} ✦` : nodeName(n);
      const tip = isPick
        ? (picks === 3
          ? 'Chat <b>chon 2 3 1</b> chọn 3 PKM · <b>dau 2</b> chọn ra đầu'
          : 'Chat <b>dau 3</b> chọn PKM ra đầu · <b>chon 3 1 2...</b> xếp thứ tự')
        : (picks === 3
          ? 'Sắp tới vòng chọn 3 PKM ra sân (chat <b>chon 2 3 1</b>)'
          : 'Sắp tới vòng chọn PKM ra đầu (chat <b>dau 3</b>)');
      let predictHtml = '';
      if (view.predict) {
        const pr = view.predict;
        const c0 = Number(pr.counts?.[0]) || 0;
        const c1 = Number(pr.counts?.[1]) || 0;
        const pct0 = Number(pr.pct?.[0] ?? 50);
        const pct1 = Number(pr.pct?.[1] ?? 50);
        const disp0 = cleanName(view.players[n.p[0]]?.name) || 'P1';
        const disp1 = cleanName(view.players[n.p[1]]?.name) || 'P2';
        const renderMiniVoters = (list, totalSide) => {
          const shown = Array.isArray(list) ? list : [];
          if (!shown.length && !totalSide) return '';
          const more = Math.max(0, totalSide - shown.length);
          const avas = shown.map((v) => {
            const nm = String(v?.name || '').trim() || '?';
            const av = String(v?.avatar || '').trim();
            return `<span class="cbk-pred-ava" style="${avaStyle({ name: nm })}" title="${esc(nm)}"><i>${esc(initial(nm))}</i>${av ? `<img src="${esc(av)}" alt="${esc(nm)}" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
          }).join('');
          return `${avas}${more > 0 ? `<span class="cbk-pred-more">+${more}</span>` : ''}`;
        };
        const votersHtml = pr.total > 0 && Array.isArray(pr.voters)
          ? `<div class="cbk-pred-voters">
              <div class="cbk-pred-avagroup is-p1">${renderMiniVoters(pr.voters[0], c0)}</div>
              <div class="cbk-pred-avagroup is-p2">${renderMiniVoters(pr.voters[1], c1)}</div>
            </div>`
          : '';
        predictHtml = `<div class="cbk-predict">
          <div class="cbk-pred-head"><span>🔮 KHÁN GIẢ DỰ ĐOÁN AI THẮNG</span><em class="cbk-pred-gift">🎁 ${esc(pr.rewardLabel || '+1 Kẹo Nhỏ')}</em></div>
          <div class="cbk-pred-bar"><i class="is-p1" style="width:${pct0}%"></i><i class="is-p2" style="width:${pct1}%"></i></div>
          <div class="cbk-pred-stats">
            <span class="is-p1"><b>1</b><span class="cbk-nm">${esc(disp0)}</span><em>${pct0}% (${c0})</em></span>
            <span class="is-p2"><em>(${c1}) ${pct1}%</em><span class="cbk-nm">${esc(disp1)}</span><b>2</b></span>
          </div>
          ${votersHtml}
          <div class="cbk-pred-tip">Người chơi khác chat <b>1</b> hoặc <b>2</b> bình chọn · Đoán đúng +1 Kẹo Nhỏ ngay khi hết trận!</div>
        </div>`;
      }
      return `<div class="cbk-card-head"><span class="cbk-match-pill">Trận ${played + 1}/${total} · ${fmt}</span><b>${esc(titleText)}</b><span class="cbk-sec"></span></div>
        <div class="cbk-vs">${squad(n.p[0], picks, 0, isPick)}<div class="cbk-vs-badge" aria-hidden="true"><i>VS</i></div>${squad(n.p[1], picks, 1, isPick)}</div>
        ${predictHtml}
        <p>${tip}</p>`;
    }

    function podium() {
      const rows = view.players.map((p, i) => ({ p, i })).filter((x) => x.p.place).sort((a, b) => a.p.place - b.p.place);
      const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
      return `<div class="cbk-podium-head"><i class="cbk-pod-sp"></i><span class="cbk-pod-title">${CROWN_HTML}<span>BẢNG VÀNG CHAMPIONS</span>${CROWN_HTML}</span><span class="cbk-sec is-pod-sec"></span></div>
        <div class="cbk-podium">${rows.map(({ p }) => `<div class="cbk-pod p${p.place}">
        <em class="cbk-pod-rank">${medals[p.place] || '🏅'} ${p.place === 3 ? 'Top 3–4' : `Top ${p.place}`}</em>
        ${avaHtml(p, 'is-pod')}
        <span><b><span class="cbk-nm">${esc(cleanName(p.name) || p.name)}</span>${isBotPlayer(p) ? '<i class="cbk-bot-tag">MÁY</i>' : ''}</b><small>${esc(prize(p.place))}</small></span></div>`).join('')}</div>
        <p class="cbk-pod-note">🎁 <b>Quà Top 1–4 và 1 Premier Ball cho các tuyển thủ tham gia còn lại đã được tự động cộng!</b></p>`;
    }

    function coronationHtml(wp, runnerUp) {
      if (!wp) return '';
      const disp = cleanName(wp.name) || wp.name;
      const bot = isBotPlayer(wp);
      const total = view.nodes.filter((x) => !isBye(x)).length;
      const sub = runnerUp
        ? `Thắng ${esc(cleanName(runnerUp.name) || runnerUp.name)} ở Chung kết · ${view.players.length} HLV`
        : `${view.players.length} HLV · ${total} trận loại trực tiếp`;
      const mons = Array.isArray(wp.mons) ? wp.mons.slice(0, 6) : [];
      const squadHtml = mons.map((m, i) => `<span class="cbk-coron-mon" style="animation-delay:${(i * 0.08 + 0.25).toFixed(2)}s">${iconHtml(m)}</span>`).join('');
      const stars = '<i class="cbk-star s1"></i><i class="cbk-star s2"></i><i class="cbk-star s3"></i><i class="cbk-star s4"></i>';
      return `<div class="cbk-coron-emblem">
          <div class="cbk-coron-glow"></div>
          <div class="cbk-coron-r1"></div>
          <div class="cbk-coron-r2"></div>
          ${LAUREL_SVG}
          ${stars}
          ${ROYAL_CROWN_HTML}
          <div class="cbk-ava is-coron" style="${avaStyle(wp)}"><span>${esc(initial(wp.name))}</span>${wp.avatar ? `<img src="${esc(wp.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>
        </div>
        <div class="cbk-coron-tag"><i></i><span>★ NHÀ VÔ ĐỊCH 2026 ★</span><i></i></div>
        <h2 class="cbk-coron-name" title="${esc(wp.name)}"><span class="cbk-nm">${esc(disp)}</span>${bot ? '<em class="cbk-bot-tag">MÁY</em>' : ''}</h2>
        <p class="cbk-coron-sub">${sub}</p>
        ${view.predictResult && view.predictResult.total > 0 ? `<div class="cbk-pred-win is-coron">🍬 ${view.predictResult.winners}/${view.predictResult.total} người đoán đúng${view.predictResult.isTest ? ' (chạy thử)' : ' · +1 Kẹo Nhỏ vào túi!'}</div>` : ''}
        ${squadHtml ? `<div class="cbk-coron-squad">${squadHtml}</div>` : ''}`;
    }

    function countdownHtml() {
      const total = view.nodes.filter((x) => !isBye(x)).length;
      const fillBots = Number(view.fillBots) || 0;
      const realCount = Number(view.realCount) || 0;
      const playIn = Number(view.playIn) || 0;
      const countTxt = fillBots > 0 && realCount > 0
        ? `${view.players.length} HLV (${realCount} người + ${fillBots} máy)`
        : playIn > 0
          ? `${view.players.length} HLV (${playIn} trận sơ loại)`
          : `${view.players.length} HLV`;
      const maxShown = view.players.length > 16 ? 15 : 16;
      const shown = view.players.slice(0, maxShown);
      const more = Math.max(0, view.players.length - shown.length);
      const compactCls = shown.length > 12 ? ' is-compact' : '';
      const sparks = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 3.7 + (i % 4) * 1.3) % 100}%;animation-delay:${((i * 0.23) % 3.4).toFixed(2)}s;animation-duration:${(2.2 + (i % 4) * 0.65).toFixed(2)}s;width:${(0.9 + (i % 3) * 0.45).toFixed(2)}cqw;height:${(0.9 + (i % 3) * 0.45).toFixed(2)}cqw"></i>`).join('');
      const ticks = Array.from({ length: 24 }, (_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 44 : 46;
        return `<line x1="${(60 + Math.cos(a) * r1).toFixed(1)}" y1="${(60 + Math.sin(a) * r1).toFixed(1)}" x2="${(60 + Math.cos(a) * 48).toFixed(1)}" y2="${(60 + Math.sin(a) * 48).toFixed(1)}" class="cbk-cd-tick${i % 3 === 0 ? ' is-maj' : ''}"/>`;
      }).join('');
      const roster = shown.map((p) => {
        const bot = isBotPlayer(p);
        return `<div class="cbk-cd-pl${bot ? ' is-bot' : ''}">${avaHtml(p)}<span>${esc(cleanName(p.name) || p.name)}</span></div>`;
      }).join('') + (more ? `<div class="cbk-cd-pl is-more"><div class="cbk-ava">+${more}</div><span>HLV khác</span></div>` : '');
      return `
        <div class="cbk-cd-rays" aria-hidden="true"></div>
        <div class="cbk-cd-wm" aria-hidden="true"></div>
        <div class="cbk-cd-sparks" aria-hidden="true">${sparks}</div>
        <div class="cbk-cd-wrap">
          <div class="cbk-cd-badge">${view.test ? '🧪 CHẠY THỬ GIẢI ĐẤU' : '🏆 GIẢI ĐẤU CHÍNH THỨC'}</div>
          <div class="cbk-cd-crest" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 2.5h11v2.2h3.2v3.1a4.4 4.4 0 0 1-3.9 4.4 5.4 5.4 0 0 1-3.5 3.1V18h3.4v3.2H7.3V18h3.4v-2.7a5.4 5.4 0 0 1-3.5-3.1 4.4 4.4 0 0 1-3.9-4.4V4.7h3.2V2.5Zm0 4H5.2v1.3a2.4 2.4 0 0 0 1.3 2.1V6.5Zm11 0v3.4a2.4 2.4 0 0 0 1.3-2.1V6.5h-1.3Z"/></svg></div>
          <h1 class="cbk-cd-title"><small>GIẢI ĐẤU</small>POKÉMON CHAMPIONS</h1>
          <p class="cbk-cd-sub">${esc(countTxt)} · ${total} trận · Đồng cấp Lv.50</p>
          <div class="cbk-cd-dial">
            <svg viewBox="0 0 120 120">
              <defs><linearGradient id="cbkCdG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
              <circle class="cbk-cd-outer" cx="60" cy="60" r="57"/>
              <circle class="cbk-cd-track" cx="60" cy="60" r="52"/>
              <g>${ticks}</g>
              <circle class="cbk-cd-ring" cx="60" cy="60" r="52" pathLength="100"/>
            </svg>
            <div class="cbk-cd-shock" aria-hidden="true"></div>
            <b class="cbk-cd-num tnum">--</b>
            <small class="cbk-cd-unit">GIÂY NỮA CHIA NHÁNH</small>
          </div>
          <div class="cbk-cd-roster${compactCls}">${roster}</div>
          ${view.dropped ? `<p class="cbk-cd-drop">Số người lẻ: <b>${esc(view.dropped.name)}</b> (đăng ký cuối) không có cặp.</p>` : ''}
          <div class="cbk-cd-prizes"><span>🥇 1 Master + 1 Premier · 5 Đá · 2 Kẹo Lớn</span><span>🥈 2 Premier · 3 Đá · 1 Kẹo Lớn</span><span>🥉 1 Premier + 1 Ultra · 2 Đá · 1 Kẹo Vừa</span><span>🎁 Lọt vòng 8 đội: +1 Đá Đổi Tính Cách (cộng thêm)</span><span>🎁 Tham gia: 1 Premier Ball</span></div>
        </div>`;
    }

    function plan() {
      const next = view.next !== null && view.next !== undefined ? view.nodes[view.next] : null;
      const from = view.from !== undefined && view.from !== null ? view.nodes[view.from] : null;
      const toNext = next ? around(seatsOf(next), 0.34) : full();
      const leaves = (top) => [...L.seats.values()].filter((s) => s.kind === 'leaf' && s.top === top).map((s) => s.key);
      const A = leaves(true);
      const B = leaves(false);
      const many = view.players.length > 12;
      if (view.step === 'countdown') {
        return { countdown: true, cams: [[0, 0, full()]], card: 1e12, next };
      }
      if (view.step === 'draw') {
        const initNodes = view.nodes.filter((n) => !isBye(n) && (n.round === 1 || (view.playIn && n.round === 2 && n.p[0] !== null && n.p[1] !== null)));
        const dur = Math.max(10000, (t1 - t0) || 16000);
        const startAt = 1300;
        const tailMs = 4200;
        const per = Math.max(950, Math.min(2000, Math.floor((dur - startAt - tailMs) / Math.max(1, initNodes.length))));
        const cams = [[0, 0, full()]];
        const drawPairs = initNodes.map((n, idx) => {
          const at = startAt + idx * per;
          const parent = view.nodes.find((u) => u.kids.includes(n.id));
          const bye = Boolean(parent && parent.kids.length === 1);
          const keys = [L.entry.get(`${n.id}:0`), L.entry.get(`${n.id}:1`)];
          const extraKeys = [];
          let tag = bye ? ' · ★ MIỄN VÒNG 2' : '';
          if (view.playIn && n.round === 1) {
            const sibId = parent?.kids.find((kid) => kid !== n.id);
            const sib = sibId !== undefined ? view.nodes[sibId] : null;
            if (sib && isBye(sib) && sib.p[0] !== null && sib.p[0] !== undefined) {
              const sk = L.entry.get(`${sib.id}:0`);
              if (sk) extraKeys.push(sk);
              const waitPl = view.players[sib.p[0]];
              const waitNm = waitPl ? (cleanName(waitPl.name) || waitPl.name) : '';
              tag = ` · SƠ LOẠI${waitNm ? ` · THẮNG GẶP ${waitNm.toUpperCase()}` : ''}`;
            } else {
              tag = ' · SƠ LOẠI';
            }
          }
          cams.push([at, Math.min(620, Math.floor(per * 0.42)), around(seatsOf(n), 0.44, L.W * 0.46)]);
          return { idx, total: initNodes.length, node: n, keys, extraKeys, at, revealAt: at + Math.min(340, Math.floor(per * 0.24)), bye, tag };
        });
        const lockAt = startAt + initNodes.length * per + 260;
        const cardAt = Math.max(lockAt + 1750, dur - 2400);
        cams.push([lockAt, 850, full()], [cardAt - 450, 850, toNext]);
        return { draw: true, drawPairs, lockAt, splash: 1150, cams, card: cardAt, next };
      }
      if (view.step === 'intro') {
        const cut = (list, i) => list.slice(i ? Math.floor(list.length / 2) : 0, i ? list.length : Math.ceil(list.length / 2));
        const pan = many
          ? [[2400, 900, cut(A, 0), 0.4], [4500, 1000, cut(A, 1), 0.4], [6600, 1100, cut(B, 1), 0.66], [8700, 1000, cut(B, 0), 0.66]].map(([at, ms, k, ay]) => [at, ms, around(k, ay, 0, L.W * 0.56)])
          : [[2600, 1300, around(A, 0.3, 0, L.W * 0.96)], [6400, 1500, around(B, 0.72, 0, L.W * 0.96)]];
        return { cams: [[0, 0, full()], ...pan, [10500, 1100, full()], [12000, 1300, toNext]], splash: 2600, card: 12600, next };
      }
      if (from && (view.step === 'advance' || view.step === 'finish')) {
        const last = view.step === 'finish';
        const path = { at: 1100, ms: 1900 };
        return {
          from, path, next, last,
          cams: [[0, 0, around(seatsOf(from), last ? 0.5 : 0.45)], [4200, 1300, last ? around([L.exitOf.get(from.id)], 0.30, L.W * 0.62) : full()], ...(last ? [] : [[6600, 1300, toNext]])],
          card: last ? 8000 : 7200,
        };
      }
      if (view.step === 'pick') {
        return { cams: [[0, 0, toNext]], card: 0, next };
      }
      return { cams: [[0, 0, full()], [1800, 1300, toNext]], card: 2500, next };
    }

    function build() {
      const w = host.clientWidth || 405;
      const h = host.clientHeight || 720;
      L = layout(view, 400, Math.max(640, Math.min(900, (400 * h) / w)), 114);
      T = plan();
      done = new Set();
      lastCdSec = -1;
      const hideSeats = new Set(T.draw ? T.drawPairs.flatMap((dp) => [...dp.keys, ...(dp.extraKeys || [])]) : []);
      map.innerHTML = svg({ ...view, cur: null }, L, { hidden: new Set(T.from ? [T.from.id] : []), hideSeats });
      map.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      el.cd.hidden = !T.countdown;
      el.cd.innerHTML = T.countdown ? countdownHtml() : '';
      root.classList.toggle('is-countdown', Boolean(T.countdown));
      root.classList.toggle('is-finish', Boolean(T.last));
      root.classList.remove('is-crowned', 'is-shake');
      fwReset();
      el.coron.className = 'cbk-coron';
      el.coron.innerHTML = '';
      el.embers.innerHTML = '';
      el.flash.classList.remove('is-go');
      el.shock.classList.remove('is-go');
      const played = view.nodes.filter((x) => !isBye(x) && x.w !== null).length;
      const total = view.nodes.filter((x) => !isBye(x)).length;
      el.round.textContent = T.draw
        ? 'BỐC THĂM CHIA NHÁNH ĐẤU'
        : T.countdown
          ? 'KHAI MẠC GIẢI ĐẤU'
          : T.last
            ? '🏆 VINH DANH NHÀ VÔ ĐỊCH'
            : `${nodeName(T.from || T.next).toUpperCase()} · ${Math.min(total, played + (T.from ? 0 : 1))}/${total}`;
      el.splash.querySelector('small').textContent = T.draw ? 'BỐC THĂM' : 'GIẢI ĐẤU';
      el.splash.querySelector('b').innerHTML = T.draw ? 'CHIA NHÁNH<br>ĐẤU' : 'POKÉMON<br>CHAMPIONS';
      el.splash.querySelector('span').textContent = `${view.players.length} HLV · loại trực tiếp`;
      el.stamp.className = 'cbk-stamp';
      el.stamp.innerHTML = '';
      const isFinalCard = Boolean(T.next && T.next.round === view.rounds);
      el.card.className = `cbk-card${view.step === 'pick' ? ' is-pick-card' : ''}${isFinalCard ? ' is-final' : ''}${T.last ? ' is-podium-card' : ''}`;
      el.card.innerHTML = T.last ? podium() : T.next && !T.countdown ? nextCard(T.next) : '';
      pickSig = JSON.stringify([view.pick || null, view.predict || null]);
      el.call.className = 'cbk-call';
      el.call.textContent = '';
      el.conf.innerHTML = '';
      if (T.from) {
        const s = T.from.p[0] === T.from.w ? 0 : 1;
        T.link = L.links.find((k) => k.node === T.from.id && k.seat === s);
        T.loser = L.entry.get(`${T.from.id}:${1 - s}`);
        T.seat = L.seats.get(T.link.from);
        T.to = L.seats.get(T.link.to);
        const wonGrp = map.querySelector('.cbk-won');
        const glow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        glow.setAttribute('class', 'cbk-link-glow');
        glow.setAttribute('d', T.link.d);
        const won = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        won.setAttribute('class', 'cbk-link is-won');
        won.setAttribute('d', T.link.d);
        wonGrp.appendChild(glow);
        wonGrp.appendChild(won);
        T.glow = glow;
        T.won = won;
        T.len = won.getTotalLength();
        glow.style.strokeDasharray = `${T.len} ${T.len}`;
        glow.style.strokeDashoffset = T.len;
        won.style.strokeDasharray = `${T.len} ${T.len}`;
        won.style.strokeDashoffset = T.len;
        map.querySelector('.cbk-fly').innerHTML = `<g class="cbk-token"><circle class="cbk-token-halo" r="${(T.seat.r + 5).toFixed(1)}"/><circle class="cbk-ring" r="${T.seat.r.toFixed(1)}"/>${faceSvg(view.players[T.from.w], T.seat.r - 1.8, 'fly')}</g>`;
        T.token = map.querySelector('.cbk-token');
        T.token.setAttribute('transform', `translate(${T.seat.x} ${T.seat.y})`);
      }
    }

    const once = (name, at, t, fn) => {
      if (t < at || done.has(name)) return;
      done.add(name);
      fn(t - at < 900);
    };
    function confetti(vip = false) {
      const colors = vip
        ? ['#fef08a', '#fde047', '#f59e0b', '#ffffff', '#38bdf8', '#fb7185', '#fbbf24', '#4ade80']
        : ['#fde047', '#fef08a', '#38bdf8', '#fb7185', '#4ade80', '#f59e0b'];
      const n = vip ? 96 : 84;
      el.conf.innerHTML = Array.from({ length: n }, (_, i) => {
        const ribbon = vip && i % 5 === 0;
        const w = (ribbon ? 0.75 + Math.random() * 0.55 : 1.0 + Math.random() * 1.4).toFixed(2);
        const h = (ribbon ? 4.2 + Math.random() * 3.0 : 1.5 + Math.random() * 1.9).toFixed(2);
        const drift = ((Math.random() - 0.5) * 18).toFixed(1);
        return `<i${ribbon ? ' class="is-rib"' : ''} style="left:${(Math.random() * 100).toFixed(2)}%;width:${w}cqw;height:${h}cqw;background:${colors[i % colors.length]};--dx:${drift}cqw;animation-delay:${(Math.random() * 3.2).toFixed(2)}s;animation-duration:${(2.8 + Math.random() * 2.6).toFixed(2)}s"></i>`;
      }).join('');
    }
    function spawnEmbers() {
      el.embers.innerHTML = Array.from({ length: 30 }, (_, i) => {
        const sz = (0.7 + (i % 4) * 0.42).toFixed(2);
        return `<i style="left:${((i * 3.4 + (i % 5) * 1.7) % 100).toFixed(1)}%;width:${sz}cqw;height:${sz}cqw;animation-delay:${((i * 0.27) % 4.2).toFixed(2)}s;animation-duration:${(3.0 + (i % 4) * 0.9).toFixed(2)}s"></i>`;
      }).join('');
    }

    function frame() {
      raf = 0;
      if (!view) return;
      const now = clock();
      const t = now - t0;
      let cam = T.cams[0][2];
      for (const [at, ms, target] of T.cams) {
        if (t < at) break;
        const k = ms ? ease(clamp01((t - at) / ms)) : 1;
        cam = { x: cam.x + (target.x - cam.x) * k, y: cam.y + (target.y - cam.y) * k, w: cam.w + (target.w - cam.w) * k };
      }
      const h = (cam.w * L.H) / L.W;
      map.firstElementChild.setAttribute('viewBox', `${cam.x - cam.w / 2} ${cam.y - h / 2} ${cam.w} ${h}`);
      el.splash.classList.toggle('is-on', Boolean(T.splash) && t < T.splash);

      if (T.countdown) {
        const dur = Math.max(1000, t1 - t0);
        const remMs = Math.max(0, t1 - now);
        const sec = Math.max(0, Math.ceil(remMs / 1000));
        const ratio = clamp01(remMs / dur);
        const ring = el.cd.querySelector('.cbk-cd-ring');
        if (ring) ring.style.strokeDashoffset = `${(100 * (1 - ratio)).toFixed(2)}`;
        if (sec !== lastCdSec) {
          lastCdSec = sec;
          const numEl = el.cd.querySelector('.cbk-cd-num');
          const dial = el.cd.querySelector('.cbk-cd-dial');
          if (numEl) {
            numEl.textContent = sec > 0 ? String(sec) : 'GO!';
            numEl.classList.remove('is-pop');
            void numEl.offsetWidth;
            numEl.classList.add('is-pop');
          }
          if (dial) {
            dial.classList.toggle('is-final', sec <= 5);
            const shock = dial.querySelector('.cbk-cd-shock');
            if (shock && sec <= 5 && sec > 0) {
              shock.classList.remove('is-wave');
              void shock.offsetWidth;
              shock.classList.add('is-wave');
            }
          }
          if (sec > 0 && sec <= 5 && t >= 0) onCue('cd_tick', sec);
        }
        raf = requestAnimationFrame(frame);
        return;
      }

      if (T.draw) {
        for (const dp of T.drawPairs) {
          once(`dp_${dp.idx}`, dp.revealAt, t, (fresh) => {
            [...dp.keys, ...(dp.extraKeys || [])].forEach((k) => {
              const s = L.seats.get(k);
              const dom = map.querySelector(`[data-seat="${k}"]`);
              if (s && dom) dom.outerHTML = seatSvg(view, s, { cls: 'is-land is-draw-pop' });
            });
            [0, 1].forEach((si) => map.querySelector(`[data-link="K${dp.node.id}:${si}"]`)?.classList.add('is-draw-lit'));
            const p0 = view.players[dp.node.p[0]];
            const p1 = view.players[dp.node.p[1]];
            el.call.className = 'cbk-call is-draw-call is-on';
            el.call.innerHTML = `<small>CẶP ${dp.idx + 1}/${dp.total}${esc(dp.tag || '')}</small><b class="cbk-draw-vs">${esc(cleanName(p0.name) || p0.name)} <i>VS</i> ${esc(cleanName(p1.name) || p1.name)}</b>`;
            if (fresh) onCue('draw_pair', dp.node);
          });
        }
        once('drawLock', T.lockAt, t, (fresh) => {
          el.call.classList.remove('is-on');
          el.round.textContent = 'NHÁNH ĐẤU ĐÃ CHỐT!';
          const tot = view.nodes.filter((x) => !isBye(x)).length;
          el.stamp.innerHTML = `<div class="cbk-stamp-in"><em>✦ POKÉMON CHAMPIONS ✦</em><span>🏆 NHÁNH ĐẤU ĐÃ CHỐT!</span><small>${view.players.length} HLV · ${tot} trận loại trực tiếp</small></div>`;
          el.stamp.classList.add('is-on');
          if (fresh) onCue('draw_done');
        });
        once('drawStampOff', T.card - 550, t, () => el.stamp.classList.remove('is-on'));
      }

      if (T.from) {
        once('out', 350, t, () => map.querySelector(`[data-seat="${T.loser}"]`)?.classList.add('is-lost'));
        const k = ease(clamp01((t - T.path.at) / T.path.ms));
        const off = T.len * (1 - k);
        T.won.style.strokeDashoffset = off;
        if (T.glow) T.glow.style.strokeDashoffset = off;
        if (k > 0 && k < 1) {
          const pt = T.won.getPointAtLength(T.len * k);
          const u = (a, b, f) => a + (b - a) * f;
          const a = clamp01(k / 0.12);
          const b = clamp01((k - 0.88) / 0.12);
          T.token.setAttribute('transform', `translate(${u(u(T.seat.x, pt.x, a), T.to.x, b)} ${u(u(T.seat.y, pt.y, a), T.to.y, b)}) scale(${u(1, T.to.r / T.seat.r, k)})`);
        }
        once('land', T.path.at + T.path.ms, t, (fresh) => {
          T.token.remove();
          const node = map.querySelector(`[data-seat="${T.to.key}"]`);
          if (node) node.outerHTML = seatSvg(view, T.to, { cls: 'is-land is-burst' });
          const wp = view.players[T.from.w];
          if (T.last) {
            const loseIdx = T.from.p[0] === T.from.w ? T.from.p[1] : T.from.p[0];
            const runnerUp = loseIdx !== null && loseIdx !== undefined ? view.players[loseIdx] : null;
            root.classList.add('is-crowned');
            el.coron.innerHTML = coronationHtml(wp, runnerUp);
            void el.coron.offsetWidth;
            el.coron.classList.add('is-on');
            spawnEmbers();
            confetti(true);
            fwStart(fresh);
            if (fresh && !reducedMotion()) {
              el.flash.classList.remove('is-go');
              el.shock.classList.remove('is-go');
              root.classList.remove('is-shake');
              void el.flash.offsetWidth;
              el.flash.classList.add('is-go');
              el.shock.classList.add('is-go');
              root.classList.add('is-shake');
            }
          } else {
            el.call.className = 'cbk-call is-win-call is-on';
            const pr = view.predictResult;
            const prHtml = pr && pr.total > 0
              ? `<span class="cbk-pred-win">🍬 ${pr.winners}/${pr.total} người đoán đúng${pr.isTest ? ' (chạy thử)' : ' · +1 Kẹo Nhỏ vào túi!'}</span>`
              : '';
            el.call.innerHTML = `<small>✦ GIÀNH VÉ ĐI TIẾP ✦</small><b>${esc(cleanName(wp.name) || wp.name)}</b>${prHtml}`;
          }
          if (fresh) onCue(T.last ? 'champion' : 'advance', wp);
        });
        if (!T.last) once('callOff', T.path.at + T.path.ms + 1700, t, () => el.call.classList.remove('is-on'));
      }

      if (T.next) {
        once('next', T.card - 500, t, () => {
          const played = view.nodes.filter((x) => !isBye(x) && x.w !== null).length;
          const total = view.nodes.filter((x) => !isBye(x)).length;
          el.round.textContent = `${nodeName(T.next).toUpperCase()} · ${Math.min(total, played + 1)}/${total}`;
          seatsOf(T.next).slice(0, 2).forEach((k) => map.querySelector(`[data-seat="${k}"]`)?.classList.add('is-cur'));
        });
        const sec = el.card.querySelector('.cbk-sec');
        const left = Math.max(0, Math.ceil((t1 - now) / 1000));
        if (sec) {
          if (sec.textContent !== `${left}s`) sec.textContent = `${left}s`;
          sec.classList.toggle('is-low', left > 0 && left <= 5);
        }
      }
      if (T.last) {
        const sec = el.card.querySelector('.cbk-sec');
        const left = Math.max(0, Math.ceil((t1 - now) / 1000));
        if (sec && sec.textContent !== `${left}s`) sec.textContent = `${left}s`;
      }
      once('card', T.card, t, (fresh) => {
        el.card.classList.add('is-on');
        if (T.last) {
          el.call.classList.add('is-up');
          el.coron.classList.add('is-docked');
        }
        if (fresh && T.next) onCue('next', T.next);
      });
      if (fw.active) fwTick();
      raf = requestAnimationFrame(frame);
    }

    return {
      root,
      sync(v, startedAt, endsAt) {
        if (!v) {
          if (!view) return;
          view = null;
          key = '';
          cancelAnimationFrame(raf);
          raf = 0;
          root.hidden = true;
          root.classList.remove('is-crowned', 'is-shake', 'is-finish', 'is-countdown');
          fwReset();
          map.innerHTML = '';
          el.conf.innerHTML = '';
          el.coron.innerHTML = '';
          el.embers.innerHTML = '';
          return;
        }
        t1 = endsAt;
        const k = `${startedAt}|${v.step}|${v.players.length}|${v.next ?? ''}|${v.from ?? ''}`;
        const nextPickSig = JSON.stringify([v.pick || null, v.predict || null]);
        if (k !== key) {
          key = k;
          view = v;
          t0 = startedAt;
          root.hidden = false;
          build();
        } else if (nextPickSig !== pickSig) {
          view = v;
          pickSig = nextPickSig;
          if (T?.next && !T.last) {
            el.card.innerHTML = nextCard(T.next);
          }
        }
        if (!raf) raf = requestAnimationFrame(frame);
      },
    };
  }

  window.CupBracket = { live, html, layout, PRIZES };
})();
