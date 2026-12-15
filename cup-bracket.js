/* GIẢI POKÉMON CHAMPIONS — nhánh đấu loại trực tiếp. Dùng chung cho màn live và cổng web
 * (portal/cup-bracket.js là bản chép, tạo bằng npm run sync:portal).
 *
 *   CupBracket.live(host, { iconHtml, clock })  → { sync(view | null, startedAt, endsAt) } : màn live, có máy quay + người thắng chạy vào nhánh
 *   CupBracket.html(view, { known, width })     → chuỗi HTML tĩnh cho web (known = Set nút đã vẽ lần trước; nút mới thắng sẽ chạy nét vàng)
 *
 * view = cupView() trong live-bridge/cup.mjs. Nửa trên chảy xuống, nửa dưới chảy lên, nhà vô địch ở giữa.
 * Mọi mốc thời gian tính từ startedAt nên tải lại trang giữa chừng vẫn đúng nhịp.
 */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
  const initial = (name) => (Array.from(String(name || '?').trim())[0] || '?').toUpperCase();
  const PRIZES = {
    1: '1 Master Ball · 5 Đá Đổi Tính Cách · 2 Kẹo EXP Lớn',
    2: '1 Premier Ball · 3 Đá Đổi Tính Cách · 1 Kẹo EXP Lớn',
    3: '1 Ultra Ball · 2 Đá Đổi Tính Cách · 1 Kẹo EXP Vừa',
  };

  // ---- Vị trí từng ô tròn. seat = { key, p (người), x, y, r, kind: leaf | exit | champ, top }
  function layout(view, W, H, padY = 46) {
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
    const slot = (W - 12) / most;
    const r0 = Math.min(25, slot * 0.43);
    const gap = (H / 2 - padY - r0) / rounds;
    const rowY = (row, top) => (top ? padY + r0 + row * gap : H - padY - r0 - row * gap);
    const radius = (round) => Math.min(30, gap * 0.36, r0 + round * 3.5);
    const seats = new Map();
    const entry = new Map(); // `${node}:${seat}` → key ô đứng trước trận đó
    const put = (key, s) => { seats.set(key, { key, ...s }); return key; };
    for (const [list, top] of [[A, true], [B, false]]) {
      const w = (W - 12) / list.length;
      list.forEach((l, k) => {
        entry.set(`${l.node}:${l.seat}`, put(`L${l.node}:${l.seat}`, { p: l.p, x: 6 + w * (k + 0.5), y: rowY(0, top), r: r0, w, kind: 'leaf', top }));
      });
    }
    const topIds = new Set();
    const mark = (id) => { topIds.add(id); nodes[id].kids.forEach(mark); };
    if (root.kids.length) mark(root.kids[0]);
    const exitOf = new Map();
    const links = [];
    for (const n of nodes) {
      if (n.kids.length === 1) { // miễn đấu: đi thẳng, không vẽ thêm ô
        exitOf.set(n.id, exitOf.get(n.kids[0]));
        continue;
      }
      n.kids.forEach((k, i) => entry.set(`${n.id}:${i}`, exitOf.get(k)));
      const from = [0, 1].map((i) => seats.get(entry.get(`${n.id}:${i}`)));
      const isRoot = n.id === root.id;
      const top = topIds.has(n.id);
      const x = isRoot || root.kids.includes(n.id) ? W / 2 : (from[0].x + from[1].x) / 2; // 2 nhánh chung kết luôn thẳng hàng với cúp
      const y = isRoot ? H / 2 : rowY(n.round, top);
      const key = put(`N${n.id}`, { p: n.w, x, y, r: isRoot ? Math.min(44, gap * 0.5, W * 0.12) : radius(n.round), w: slot * 2 ** n.round, kind: isRoot ? 'champ' : 'exit', top, node: n.id });
      exitOf.set(n.id, key);
      from.forEach((f, i) => {
        const to = seats.get(key);
        const dir = to.y > f.y ? 1 : -1;
        const my = isRoot ? (f.y + to.y) / 2 : to.y - dir * Math.max(gap * 0.5, to.r + 4);
        const dx = to.x - f.x;
        const rr = Math.min(7, Math.abs(dx) / 2, Math.abs(my - f.y));
        const sx = Math.sign(dx);
        const y1 = f.y + dir * f.r;
        const d = Math.abs(dx) < 0.5
          ? `M${f.x} ${y1}L${to.x} ${to.y - dir * to.r}`
          : `M${f.x} ${y1}L${f.x} ${my - dir * rr}Q${f.x} ${my} ${f.x + sx * rr} ${my}L${to.x - sx * rr} ${my}Q${to.x} ${my} ${to.x} ${my + dir * rr}L${to.x} ${to.y - dir * to.r}`;
        links.push({ id: `K${n.id}:${i}`, node: n.id, seat: i, d, won: n.w !== null && n.p[i] === n.w, from: f.key, to: key });
      });
    }
    return { W, H, seats, links, entry, exitOf, root: root.id };
  }

  function seatSvg(view, s, { lost = false, hide = false, cls = '' } = {}) {
    const pl = s.p === null || s.p === undefined ? null : view.players[s.p];
    const shown = pl && !hide;
    const fs = Math.max(5, Math.min(10.5, s.w / 5.2));
    const max = Math.max(3, Math.floor((s.w - 2) / (fs * 0.56)));
    const chars = Array.from(String(pl?.name || ''));
    const label = chars.length > max ? chars.slice(0, max - 1).join('') + '…' : chars.join('');
    const ny = s.top ? -s.r - fs * 0.55 : s.r + fs * 1.15;
    return `<g class="cbk-seat is-${s.kind}${shown ? '' : ' is-empty'}${lost ? ' is-lost' : ''}${cls ? ` ${cls}` : ''}" data-seat="${s.key}"${shown ? ` data-p="${s.p}"` : ''} transform="translate(${s.x} ${s.y})">
      <circle class="cbk-ring" r="${s.r}"/>
      ${shown ? `<g class="cbk-face">${faceSvg(pl, s.r - 1.6, `${s.key}`)}</g>` : s.kind === 'champ' ? cupSvg(s.r) : ''}
      ${shown && s.kind === 'leaf' ? `<text class="cbk-name" y="${ny}" font-size="${fs}">${esc(label)}</text>` : ''}
    </g>`;
  }
  let uidSeq = 0;
  function faceSvg(pl, r, key) {
    const id = `cbkc${++uidSeq}_${key.replace(/\W/g, '_')}`;
    return `<circle class="cbk-face-bg" r="${r}"/><text class="cbk-init" y="${r * 0.36}" font-size="${r}">${esc(initial(pl.name))}</text>${pl.avatar
      ? `<clipPath id="${id}"><circle r="${r}"/></clipPath><image href="${esc(pl.avatar)}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" onerror="this.remove()"/>` : ''}`;
  }
  // Cúp vàng ở giữa khi chưa có nhà vô địch.
  const cupSvg = (r) => `<g class="cbk-cup" transform="scale(${(r * 1.25) / 24}) translate(-12 -12)"><path d="M7 3h10v2h3v3a4 4 0 0 1-3.6 4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 7.6 12 4 4 0 0 1 4 8V5h3V3Zm0 4H6v1a2 2 0 0 0 1 1.7V7Zm10 0v2.7A2 2 0 0 0 18 8V7h-1Z"/></g>`;

  // hidden: các nút chưa công bố kết quả; hideSeats: các ô lá chưa bốc thăm; known: nút đã vẽ trước đó.
  function svg(view, L, { hidden = new Set(), hideSeats = new Set(), known = null } = {}) {
    const live = view.status === 'running' && view.cur !== null && view.cur !== undefined ? view.nodes[view.cur] : null;
    const curKeys = new Set(live ? [0, 1].map((i) => L.entry.get(`${live.id}:${i}`)) : []);
    const lostAt = new Set(); // ô của người thua trận ngay sau ô đó
    for (const n of view.nodes) {
      if (n.kids.length === 1 || n.w === null || hidden.has(n.id)) continue;
      [0, 1].forEach((i) => { if (n.p[i] !== n.w) lostAt.add(L.entry.get(`${n.id}:${i}`)); });
    }
    const link = (k, won) => `<path class="cbk-link${won ? ' is-won' : ''}${won && known && !known.has(k.node) ? ' is-new' : ''}" data-link="${k.id}" d="${k.d}" pathLength="100"/>`;
    const won = L.links.filter((k) => k.won && !hidden.has(k.node));
    return `<svg class="cbk-svg" viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Nhánh đấu Pokémon Champions">
      <g>${L.links.map((k) => link(k, false)).join('')}</g><g class="cbk-won">${won.map((k) => link(k, true)).join('')}</g>
      <g>${[...L.seats.values()].map((s) => seatSvg(view, s, { lost: lostAt.has(s.key), hide: hideSeats.has(s.key) || (s.node !== undefined && hidden.has(s.node)), cls: curKeys.has(s.key) ? 'is-cur' : '' })).join('')}</g>
      <g class="cbk-fly"></g></svg>`;
  }

  // ---- Web: nhánh tĩnh, rộng hơn màn hình thì cuộn ngang.
  function html(view, { known = null, width = 360 } = {}) {
    const root = view.nodes[view.nodes.length - 1];
    const countLeaves = (id) => {
      const n = view.nodes[id];
      return n.kids.length ? n.kids.reduce((s, k) => s + countLeaves(k), 0) : n.p.length;
    };
    const most = root.kids.length ? Math.max(...root.kids.map(countLeaves)) : Math.ceil(view.players.length / 2);
    const W = Math.max(width, most * 44 + 12);
    const L = layout(view, W, Math.max(340, view.rounds * 2 * 62 + 90), 26);
    return `<div class="cbk-scroll"><div class="cbk-still" style="width:${W}px">${svg(view, L, { known })}</div></div>`;
  }

  // ---- Live
  const prize = (place) => PRIZES[place] || '';
  function live(host, { iconHtml = () => '', clock = () => Date.now(), onCue = () => {} } = {}) {
    const root = document.createElement('section');
    root.className = 'cbk cbk-live';
    root.hidden = true;
    root.setAttribute('aria-live', 'polite');
    root.innerHTML = `<div class="cbk-map"></div>
      <header class="cbk-head"><b>POKÉMON CHAMPIONS</b><span class="cbk-round"></span></header>
      <div class="cbk-cd" hidden></div>
      <div class="cbk-splash"><small>GIẢI ĐẤU</small><b>POKÉMON<br>CHAMPIONS</b><span></span></div>
      <div class="cbk-stamp"></div>
      <div class="cbk-call"></div><div class="cbk-card"></div><div class="cbk-conf" aria-hidden="true"></div>`;
    host.appendChild(root);
    const q = (c) => root.querySelector(c);
    const map = q('.cbk-map');
    const el = { round: q('.cbk-round'), cd: q('.cbk-cd'), splash: q('.cbk-splash'), stamp: q('.cbk-stamp'), call: q('.cbk-call'), card: q('.cbk-card'), conf: q('.cbk-conf') };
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
    // Khung nhìn ôm các ô; ay = vị trí dọc của tâm ô trên màn hình (0.5 = giữa; có thẻ bên dưới thì đẩy lên).
    function around(keys, ay = 0.5, minW = 0, exactW = 0) {
      const s = keys.map((k) => L.seats.get(k)).filter(Boolean);
      const xs = s.map((v) => v.x);
      const ys = s.map((v) => v.y);
      const ratio = L.H / L.W;
      const w = exactW || Math.min(L.W, Math.max(minW || L.W * 0.34, Math.max(...xs) - Math.min(...xs) + 90, (Math.max(...ys) - Math.min(...ys) + 100) / (ratio * 0.42)));
      return { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 + (0.5 - ay) * w * ratio, w };
    }
    const seatsOf = (n) => [L.entry.get(`${n.id}:0`), L.entry.get(`${n.id}:1`), L.exitOf.get(n.id)];

    function squad(i, picks, seatIdx = -1, pickMode = false) {
      const p = view.players[i];
      const pickState = view.pick;
      const chosen = seatIdx >= 0 && Array.isArray(pickState?.slots?.[seatIdx]) ? pickState.slots[seatIdx] : null;
      const ready = Boolean(seatIdx >= 0 && pickState?.ready?.[seatIdx]);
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
        return `<div class="cbk-side is-pick-side"><div class="cbk-ava">${esc(initial(p.name))}${p.avatar ? `<img src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>
          <b>${esc(p.name)}</b><em class="cbk-pick-st${ready ? ' is-ok' : ''}">${ready ? '✓ Đã chốt' : 'Đang chọn…'}</em>
          <div class="cbk-mons is-pick-grid">${items}</div></div>`;
      }
      const order = chosen && chosen.length === picks ? chosen : Array.from({ length: picks }, (_, k) => k + 1);
      return `<div class="cbk-side"><div class="cbk-ava">${esc(initial(p.name))}${p.avatar ? `<img src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>
        <b>${esc(p.name)}</b><div class="cbk-mons n${picks}">${order.map((sn) => `<span>${iconHtml(p.mons[sn - 1] || p.mons[0])}</span>`).join('')}</div></div>`;
    }
    function nextCard(n) {
      const played = view.nodes.filter((x) => x.kids.length !== 1 && x.w !== null).length;
      const total = view.nodes.filter((x) => x.kids.length !== 1).length;
      const picks = n.round === 1 ? 3 : 6;
      const isPick = view.step === 'pick';
      const tip = isPick
        ? (picks === 3
          ? 'Chat <b>chon 2 3 1</b> chọn 3 PKM (ô đầu ra trước) · <b>dau 2</b> chọn ra đầu'
          : 'Chat <b>dau 3</b> chọn PKM ra đầu · <b>chon 3 1 2...</b> xếp thứ tự')
        : (picks === 3
          ? 'Sắp tới vòng chọn 3 PKM ra sân (chat <b>chon 2 3 1</b>)'
          : 'Sắp tới vòng chọn PKM ra đầu (chat <b>dau 3</b>)');
      return `<div class="cbk-card-head"><span>Trận ${played + 1}/${total}</span><b>${isPick ? `CHỌN ĐỘI · ${esc(nodeName(n))}` : esc(nodeName(n))}</b><span class="cbk-sec"></span></div>
        <div class="cbk-vs">${squad(n.p[0], picks, 0, isPick)}<i>VS</i>${squad(n.p[1], picks, 1, isPick)}</div>
        <p>${tip}</p>`;
    }
    function podium() {
      const rows = view.players.map((p, i) => ({ p, i })).filter((x) => x.p.place).sort((a, b) => a.p.place - b.p.place);
      return `<div class="cbk-podium">${rows.map(({ p }) => `<div class="cbk-pod p${p.place}"><em>${p.place === 3 ? 'Top 3, 4' : `Top ${p.place}`}</em>
        <div class="cbk-ava">${esc(initial(p.name))}${p.avatar ? `<img src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>
        <span><b>${esc(p.name)}</b><small>${esc(prize(p.place))}</small></span></div>`).join('')}</div>`;
    }

    function countdownHtml() {
      const total = view.nodes.filter((x) => x.kids.length !== 1).length;
      const shown = view.players.slice(0, 12);
      const more = Math.max(0, view.players.length - shown.length);
      const sparks = Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 4.3 + (i % 3) * 1.7) % 100}%;animation-delay:${((i * 0.27) % 3.2).toFixed(2)}s;animation-duration:${(2.4 + (i % 4) * 0.65).toFixed(2)}s"></i>`).join('');
      const roster = shown.map((p) => `<div class="cbk-cd-pl"><div class="cbk-ava">${esc(initial(p.name))}${p.avatar ? `<img src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div><span>${esc(p.name)}</span></div>`).join('')
        + (more ? `<div class="cbk-cd-pl is-more"><div class="cbk-ava">+${more}</div><span>HLV khác</span></div>` : '');
      return `
        <div class="cbk-cd-rays" aria-hidden="true"></div>
        <div class="cbk-cd-sparks" aria-hidden="true">${sparks}</div>
        <div class="cbk-cd-wrap">
          <div class="cbk-cd-badge">${view.test ? '🧪 CHẠY THỬ GIẢI ĐẤU' : '🏆 GIẢI ĐẤU CHÍNH THỨC'}</div>
          <div class="cbk-cd-crest" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-3.6 4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 7.6 12 4 4 0 0 1 4 8V5h3V3Zm0 4H6v1a2 2 0 0 0 1 1.7V7Zm10 0v2.7A2 2 0 0 0 18 8V7h-1Z"/></svg></div>
          <h1 class="cbk-cd-title"><small>GIẢI ĐẤU</small>POKÉMON CHAMPIONS</h1>
          <p class="cbk-cd-sub">${view.players.length} HLV · ${total} trận loại trực tiếp · Đồng cấp Lv.50</p>
          <div class="cbk-cd-dial">
            <svg viewBox="0 0 120 120"><circle class="cbk-cd-track" cx="60" cy="60" r="52"/><circle class="cbk-cd-ring" cx="60" cy="60" r="52" pathLength="100"/></svg>
            <div class="cbk-cd-shock" aria-hidden="true"></div>
            <b class="cbk-cd-num tnum">--</b>
            <small class="cbk-cd-unit">GIÂY NỮA CHIA NHÁNH</small>
          </div>
          <div class="cbk-cd-roster">${roster}</div>
          ${view.dropped ? `<p class="cbk-cd-drop">Số người lẻ: <b>${esc(view.dropped.name)}</b> (đăng ký cuối) không có cặp.</p>` : ''}
          <div class="cbk-cd-prizes"><span>🥇 1 Master Ball · 5 Đá · 2 Kẹo Lớn</span><span>🥈 1 Premier Ball · 3 Đá</span><span>🥉 1 Ultra Ball · 2 Đá</span></div>
        </div>`;
    }

    // Kịch bản theo bước; cam: [mốc bắt đầu, thời gian lia, khung nhìn].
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
        const r1 = view.nodes.filter((n) => n.round === 1);
        const dur = Math.max(10000, (t1 - t0) || 16000);
        const startAt = 1300;
        const tailMs = 4200;
        const per = Math.max(950, Math.min(2000, Math.floor((dur - startAt - tailMs) / Math.max(1, r1.length))));
        const cams = [[0, 0, full()]];
        const drawPairs = r1.map((n, idx) => {
          const at = startAt + idx * per;
          const parent = view.nodes.find((u) => u.kids.includes(n.id));
          const bye = Boolean(parent && parent.kids.length === 1);
          const keys = [L.entry.get(`${n.id}:0`), L.entry.get(`${n.id}:1`)];
          cams.push([at, Math.min(620, Math.floor(per * 0.42)), around(seatsOf(n), 0.44, L.W * 0.46)]);
          return { idx, total: r1.length, node: n, keys, at, revealAt: at + Math.min(340, Math.floor(per * 0.24)), bye };
        });
        const lockAt = startAt + r1.length * per + 260;
        const cardAt = Math.max(lockAt + 1750, dur - 2400);
        cams.push([lockAt, 850, full()], [cardAt - 450, 850, toNext]);
        return { draw: true, drawPairs, lockAt, splash: 1150, cams, card: cardAt, next };
      }
      if (view.step === 'intro') {
        // Lia qua mọi tuyển thủ: ít người thì nửa trên rồi nửa dưới; đông thì từng góc cho đọc được tên.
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
          cams: [[0, 0, around(seatsOf(from), last ? 0.5 : 0.45)], [4200, 1300, last ? around([L.exitOf.get(from.id)], 0.24, L.W * 0.62) : full()], ...(last ? [] : [[6600, 1300, toNext]])],
          card: last ? 5200 : 7200,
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
      L = layout(view, 400, Math.max(520, Math.min(900, (400 * h) / w)), 84);
      T = plan();
      done = new Set();
      lastCdSec = -1;
      const hideSeats = new Set(T.draw ? T.drawPairs.flatMap((dp) => dp.keys) : []);
      map.innerHTML = svg({ ...view, cur: null }, L, { hidden: new Set(T.from ? [T.from.id] : []), hideSeats });
      map.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      el.cd.hidden = !T.countdown;
      el.cd.innerHTML = T.countdown ? countdownHtml() : '';
      root.classList.toggle('is-countdown', Boolean(T.countdown));
      el.round.textContent = T.draw ? '🎲 BỐC THĂM CHIA NHÁNH ĐẤU' : T.countdown ? 'KHAI MẠC GIẢI ĐẤU' : nodeName(T.from || T.next);
      el.splash.querySelector('small').textContent = T.draw ? 'BỐC THĂM' : 'GIẢI ĐẤU';
      el.splash.querySelector('b').innerHTML = T.draw ? 'CHIA NHÁNH<br>ĐẤU' : 'POKÉMON<br>CHAMPIONS';
      el.splash.querySelector('span').textContent = `${view.players.length} HLV · loại trực tiếp`;
      el.stamp.className = 'cbk-stamp';
      el.stamp.innerHTML = '';
      el.card.className = `cbk-card${view.step === 'pick' ? ' is-pick-card' : ''}`;
      el.card.innerHTML = T.last ? podium() : T.next && !T.countdown ? nextCard(T.next) : '';
      pickSig = JSON.stringify(view.pick || null);
      el.call.className = 'cbk-call';
      el.call.textContent = '';
      el.conf.innerHTML = '';
      if (T.from) {
        const s = T.from.p[0] === T.from.w ? 0 : 1;
        T.link = L.links.find((k) => k.node === T.from.id && k.seat === s);
        T.loser = L.entry.get(`${T.from.id}:${1 - s}`);
        T.seat = L.seats.get(T.link.from);
        T.to = L.seats.get(T.link.to);
        const won = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        won.setAttribute('class', 'cbk-link is-won');
        won.setAttribute('d', T.link.d);
        map.querySelector('.cbk-won').appendChild(won);
        T.won = won;
        T.len = won.getTotalLength();
        won.style.strokeDasharray = `${T.len} ${T.len}`;
        won.style.strokeDashoffset = T.len;
        map.querySelector('.cbk-fly').innerHTML = `<g class="cbk-token"><circle class="cbk-ring" r="${T.seat.r}"/>${faceSvg(view.players[T.from.w], T.seat.r - 1.6, 'fly')}</g>`;
        T.token = map.querySelector('.cbk-token');
        T.token.setAttribute('transform', `translate(${T.seat.x} ${T.seat.y})`);
      }
    }
    // Chạy đúng 1 lần mỗi mốc (tải lại giữa chừng thì chạy bù ngay, không phát tiếng).
    const once = (name, at, t, fn) => {
      if (t < at || done.has(name)) return;
      done.add(name);
      fn(t - at < 900);
    };
    function confetti() {
      const colors = ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#fb923c'];
      el.conf.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${(Math.random() * 2.6).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2.2).toFixed(2)}s"></i>`).join('');
    }

    function frame() {
      raf = 0;
      if (!view) return;
      const now = clock();
      const t = now - t0;
      // Máy quay
      let cam = T.cams[0][2];
      for (const [at, ms, target] of T.cams) {
        if (t < at) break;
        const k = ms ? ease(clamp01((t - at) / ms)) : 1;
        cam = { x: cam.x + (target.x - cam.x) * k, y: cam.y + (target.y - cam.y) * k, w: cam.w + (target.w - cam.w) * k };
      }
      const h = (cam.w * L.H) / L.W;
      map.firstElementChild.setAttribute('viewBox', `${cam.x - cam.w / 2} ${cam.y - h / 2} ${cam.w} ${h}`);
      el.splash.classList.toggle('is-on', Boolean(T.splash) && t < T.splash);
      // Màn đếm ngược khai mạc giải đấu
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
      // Animation bốc thăm chia nhánh từng cặp
      if (T.draw) {
        for (const dp of T.drawPairs) {
          once(`dp_${dp.idx}`, dp.revealAt, t, (fresh) => {
            dp.keys.forEach((k) => {
              const s = L.seats.get(k);
              const dom = map.querySelector(`[data-seat="${k}"]`);
              if (s && dom) dom.outerHTML = seatSvg(view, s, { cls: 'is-land is-draw-pop' });
            });
            [0, 1].forEach((si) => map.querySelector(`[data-link="K${dp.node.id}:${si}"]`)?.classList.add('is-draw-lit'));
            const p0 = view.players[dp.node.p[0]];
            const p1 = view.players[dp.node.p[1]];
            el.call.innerHTML = `<small>CẶP ${dp.idx + 1}/${dp.total}${dp.bye ? ' · ★ MIỄN VÒNG 2' : ''}</small><b class="cbk-draw-vs">${esc(p0.name)} <i>VS</i> ${esc(p1.name)}</b>`;
            el.call.classList.add('is-on');
            if (fresh) onCue('draw_pair', dp.node);
          });
        }
        once('drawLock', T.lockAt, t, (fresh) => {
          el.call.classList.remove('is-on');
          el.round.textContent = '🏆 NHÁNH ĐẤU ĐÃ CHỐT!';
          el.stamp.innerHTML = `<span>🏆 NHÁNH ĐẤU ĐÃ CHỐT!</span><small>${view.players.length} HLV · ${view.nodes.filter((x) => x.kids.length !== 1).length} trận loại trực tiếp</small>`;
          el.stamp.classList.add('is-on');
          if (fresh) onCue('draw_done');
        });
        once('drawStampOff', T.card - 550, t, () => el.stamp.classList.remove('is-on'));
      }
      // Người thắng chạy theo nhánh
      if (T.from) {
        once('out', 350, t, () => map.querySelector(`[data-seat="${T.loser}"]`)?.classList.add('is-lost'));
        const k = ease(clamp01((t - T.path.at) / T.path.ms));
        T.won.style.strokeDashoffset = T.len * (1 - k);
        if (k > 0 && k < 1) {
          const pt = T.won.getPointAtLength(T.len * k);
          const u = (a, b, f) => a + (b - a) * f;
          // Rời ô cũ và vào ô mới cho mềm (nét vẽ bắt đầu ở mép ô).
          const a = clamp01(k / 0.12);
          const b = clamp01((k - 0.88) / 0.12);
          T.token.setAttribute('transform', `translate(${u(u(T.seat.x, pt.x, a), T.to.x, b)} ${u(u(T.seat.y, pt.y, a), T.to.y, b)}) scale(${u(1, T.to.r / T.seat.r, k)})`);
        }
        once('land', T.path.at + T.path.ms, t, (fresh) => {
          T.token.remove();
          const node = map.querySelector(`[data-seat="${T.to.key}"]`);
          if (node) node.outerHTML = seatSvg(view, T.to, { cls: 'is-land' });
          el.call.innerHTML = T.last ? '<small>NHÀ VÔ ĐỊCH</small><b></b>' : '<small>ĐI TIẾP</small><b></b>';
          el.call.querySelector('b').textContent = view.players[T.from.w].name;
          el.call.classList.add('is-on');
          if (T.last) confetti();
          if (fresh) onCue(T.last ? 'champion' : 'advance', view.players[T.from.w]);
        });
        if (!T.last) once('callOff', T.path.at + T.path.ms + 1700, t, () => el.call.classList.remove('is-on'));
      }
      if (T.next) {
        once('next', T.card - 500, t, () => {
          el.round.textContent = nodeName(T.next);
          seatsOf(T.next).slice(0, 2).forEach((k) => map.querySelector(`[data-seat="${k}"]`)?.classList.add('is-cur'));
        });
        const sec = el.card.querySelector('.cbk-sec');
        const left = Math.max(0, Math.ceil((t1 - now) / 1000));
        if (sec && sec.textContent !== `${left}s`) sec.textContent = `${left}s`;
      }
      once('card', T.card, t, (fresh) => {
        el.card.classList.add('is-on');
        if (T.last) el.call.classList.add('is-up');
        if (fresh && T.next) onCue('next', T.next);
      });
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
          map.innerHTML = '';
          el.conf.innerHTML = '';
          return;
        }
        t1 = endsAt;
        const k = `${startedAt}|${v.step}|${v.players.length}`;
        const nextPickSig = JSON.stringify(v.pick || null);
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
