// Gym: 8 Gym trên bản đồ Việt Nam (supabase/portal-gym.sql). Chỉ tải khi người chơi mở (loadGym trong app.js).
// Luật nằm ở máy chủ: mỗi Gym 1 hệ, đội 6 con đều phải mang hệ đó, khác loài, ai đăng ký trước đánh trước; thắng thì 6 con đó rời Túi / Box
// vào giữ Gym (profile.gym.mons), bị đánh bại thì trở về; giữ đủ mỗi 24 giờ có quà.
// Nền bản đồ và đường viền vùng do tools/portal/gym-map/chup-ban-do.mjs chụp từ bản đồ 3D trên live.

// tint / base / deep: màu sáng, vừa, đậm theo hệ của Gym · at: chỗ đặt thẻ trên bản đồ (% ngang, % cao của ảnh), không che Hoàng Sa, Trường Sa
// badge: ảnh huy hiệu lớn (bản nhỏ nằm chung trong huy-hieu/nho.webp, theo đúng thứ tự 1-8), dựng bằng tools/portal/gym-badges · scene: nền sân đấu trong assets/journey-bg
export const GYM_PLATES = {
  1: { tint: '#7fdcf2', base: '#1583ad', deep: '#0a3d5e', at: [1.5, 0.9], badge: 'bang', scene: 'ice-cave' },
  2: { tint: '#5fb0ff', base: '#1f66cf', deep: '#0b2f73', at: [47, 14.3], badge: 'nuoc', scene: 'great-falls' },
  3: { tint: '#9fa8ff', base: '#4a52cf', deep: '#1f2173', at: [51.5, 23.4], badge: 'rong', scene: 'moon-observatory' },
  4: { tint: '#c39cf7', base: '#6f3fbd', deep: '#2d1558', at: [1.5, 40.2], badge: 'ma', scene: 'crystal-cave-ruins' },
  5: { tint: '#ff8ba0', base: '#c62c48', deep: '#5f0f24', at: [61, 54.4], badge: 'giac-dau', scene: 'dojo-hall' },
  6: { tint: '#ff9355', base: '#d94e16', deep: '#6e1d08', at: [1.5, 50.6], badge: 'lua', scene: 'lava-field' },
  7: { tint: '#ffd93b', base: '#b57f00', deep: '#553a00', at: [33, 78.8], badge: 'dien', scene: 'lightning-plains' },
  8: { tint: '#7ed348', base: '#358a27', deep: '#123f17', at: [1.5, 89.4], badge: 'co', scene: 'greenhouse-jungle' },
};
export const badgeSrc = (id) => `assets/gym/huy-hieu/${GYM_PLATES[id].badge}.webp`;
export const GYM_ARENA_VI = {
  gym_ice: 'Hồ Băng Fansipan', gym_water: 'Bãi Triều Hạ Long', gym_dragon: 'Thăng Long Hoá Rồng', gym_ghost: 'Lăng Cổ Sương Tím',
  gym_fighting: 'Bãi Võ Gành Đá Đĩa', gym_fire: 'Lòng Chảo Chư Đăng Ya', gym_electric: 'Trạm Sét Hồ Dầu Tiếng', gym_grass: 'Cồn Sen Trà Sư',
};
const LIGHT = { 'assets/shop/exp-candy-l.webp': 'assets/gym/keo-exp-lon.webp' }; // ô quà chỉ rộng 36px: dùng bản 7 KB thay cho bản 37 KB
const SIZE = 6;
const POLL_MS = 20000;

// ctx: phần dùng chung của app.js (loadGym) + map: gym-map.js + first: lần hỏi gym_status đầu tiên, gửi sẵn trong lúc tải.
export function createGym(ctx) {
  const { dialog, map, rpc, warm, esc, n0, monArt, typeIcon, avatarHtml, askConfirm, errText, giftItems, TYPE_VI } = ctx;
  let { first } = ctx;
  const blank = () => ({ data: null, at: 0, sel: 0, tab: 'gym', pick: null, busy: false, msg: '', ok: false });
  const st = { id: '', ...blank() };
  let timer = 0;
  let gone = ''; // con đang thiếu trong đội đã đăng ký, theo lần vẽ gần nhất
  let behind = []; // hoạt cảnh lặp mãi của trang phía sau, dừng lại trong lúc xem Gym

  const gymOf = (id) => st.data?.gyms.find((g) => g.id === id) || null;
  const typeVi = (g) => TYPE_VI[g?.type] || '';
  const title = (id) => `Gym ${typeVi(gymOf(id))}`; // Gym Băng, Gym Rồng...
  const isMe = (p) => Boolean(p && p.id === st.data?.me);
  const ago = (at) => {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(at)) / 60000));
    return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút` : m < 1440 ? `${Math.floor(m / 60)} giờ` : `${Math.floor(m / 1440)} ngày`;
  };
  const left = (at) => {
    const m = Math.max(1, Math.ceil((Date.parse(at) - Date.now()) / 60000));
    const h = Math.floor(m / 60);
    return h > 24 ? `${Math.floor(h / 24)} ngày${h % 24 ? ` ${h % 24} giờ` : ''}` : h ? `${h} giờ` : `${m} phút`;
  };
  const face = (g) => (g.leader ? avatarHtml(g.leader.name, g.leader.avatar) : `<span class="av is-mon"><img ${monArt(g.squad.at(-1) || {})} alt=""></span>`);
  const leaderName = (g) => (g.leader ? g.leader.name : 'Chưa có chủ');
  const tone = (id) => { const p = GYM_PLATES[id]; return `--tint:${p.tint};--base:${p.base};--deep:${p.deep}`; };
  const badgeImg = (id, cls = '', alt = '') => `<img class="${cls}" src="${badgeSrc(id)}" width="256" height="256" alt="${alt}">`;
  const seal = (id, label, cls = '') => `<i class="gy-seal ${cls}" style="--i:${id - 1}" role="img" aria-label="${label}"></i>`;

  // Cập nhật tại chỗ: chỉ đụng phần tử có đổi, nên ảnh không nháy, giữ nguyên chỗ đang cuộn và nút đang chọn.
  function morph(a, b) {
    if (a.isEqualNode(b)) return;
    if (a.nodeName !== b.nodeName || a.nodeType !== 1 || (a.nodeName === 'IMG' && a.getAttribute('src') !== b.getAttribute('src'))) { a.replaceWith(b); return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    morphKids(a, b);
  }
  function morphKids(a, b) {
    const [old, next] = [[...a.childNodes], [...b.childNodes]];
    next.forEach((n, i) => { if (old[i]) morph(old[i], n); else a.append(n); });
    old.slice(next.length).forEach((n) => n.remove());
  }
  function fill(el, html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    morphKids(el, t.content);
  }

  // ---- Khung cố định: bản đồ không vẽ lại mỗi lần đổi dữ liệu
  const vb = map.viewBox.split(' ').map(Number);
  const lines = Object.entries(GYM_PLATES).map(([id, p]) => {
    const [x, y] = map.spots[id];
    const [w, h] = [36.5, 8.1];
    const cx = Math.max(p.at[0] + 3, Math.min(p.at[0] + w - 3, x)); // điểm gần vùng nhất trên thẻ
    const cy = Math.max(p.at[1] + 1.5, Math.min(p.at[1] + h - 1.5, y));
    return `<g data-line="${id}"><path d="M${cx * 10} ${cy * vb[3] / 100}L${x * 10} ${y * vb[3] / 100}"/><circle cx="${x * 10}" cy="${y * vb[3] / 100}" r="11"/></g>`;
  }).join('');
  dialog.innerHTML = `<div class="gy">
    <button type="button" class="ghost btn-sm gy-close" data-gy-close aria-label="Đóng">✕</button>
    <div class="gy-map">
      <img fetchpriority="high" srcset="${map.srcset}" sizes="(max-width: 860px) min(520px, calc(100vw - 14px)), 608px" src="${map.img}" width="${map.w}" height="${map.h}" alt="Bản đồ Việt Nam với 8 Gym" decoding="async">
      <svg viewBox="${map.viewBox}" aria-hidden="true">${Object.entries(map.regions).map(([id, d]) => `<path class="gy-region" data-gy-sel="${id}" d="${d}" style="--tint:${GYM_PLATES[id].tint}"/>`).join('')}${lines}</svg>
      ${[['Hoàng Sa', map.seas.hoangSa], ['Trường Sa', map.seas.truongSa]].map(([n, [x, y]]) => `<span class="gy-sea" style="left:${x}%;top:${y}%">Quần đảo<br>${n}</span>`).join('')}
      <div class="gy-title"><h2>Hội Quán</h2><p data-gy-badges></p><div class="gy-set" data-gy-set></div></div>
      <div data-gy-plates></div>
    </div>
    <div class="gy-side"></div>
  </div>`;
  const root = dialog.querySelector('.gy');
  const side = root.querySelector('.gy-side');

  new Image().src = 'assets/gym/huy-hieu/nho.webp'; // dải 8 huy hiệu nhỏ (nền CSS) có sẵn trước khi vẽ
  let [toned, drawn] = [0, null]; // Gym đang tô màu, dữ liệu đã vẽ lên bản đồ: không đổi thì không vẽ lại
  function renderMap() {
    const d = st.data;
    if (toned !== (st.sel || 1)) {
      toned = st.sel || 1;
      root.style.cssText = `${tone(toned)};--scene:url("${new URL(`assets/journey-bg/scene-${GYM_PLATES[toned].scene}.webp`, document.baseURI).href}")`;
    }
    if (drawn !== d) {
      drawn = d;
      root.querySelector('[data-gy-badges]').textContent = d ? `Huy hiệu ${d.badges.length}/8` : '';
      fill(root.querySelector('[data-gy-set]'), (d?.gyms || []).map((g) => {
        const got = d.badges.includes(g.id);
        return seal(g.id, `Huy hiệu ${esc(title(g.id))}${got ? '' : ' (chưa có)'}`, got ? '' : 'is-off');
      }).join(''));
      fill(root.querySelector('[data-gy-plates]'), (d?.gyms || []).map((g) => {
        const p = GYM_PLATES[g.id];
        return `<button type="button" class="gy-plate${isMe(g.leader) ? ' is-mine' : ''}" data-gy-sel="${g.id}"
          style="left:${p.at[0]}%;top:${p.at[1]}%;--tint:${p.tint}" aria-label="${esc(title(g.id))} ở ${esc(g.name)}, ${g.leader ? `chủ Gym ${esc(g.leader.name)}` : 'chưa có chủ'}">
          ${face(g)}<span class="gy-plate-t"><b>${esc(title(g.id))}</b><small>${d.badges.includes(g.id) ? seal(g.id, 'Bạn đã có huy hiệu Gym này') : ''}<span>${esc(leaderName(g))}</span></small></span>
          <span class="gy-plate-type">${typeIcon(g.type)}</span></button>`;
      }).join(''));
    }
    root.querySelectorAll('.gy-map [data-gy-sel], .gy-map [data-line]').forEach((el) => {
      const on = Number(el.dataset.gySel || el.dataset.line) === st.sel;
      el.classList.toggle('is-on', on);
      if (el.matches('button')) el.setAttribute('aria-pressed', on);
    });
  }

  const guard = (m, i) => `<li style="--i:${i}"><div class="gy-stand">${n0(m.stars) || m.isShiny ? `<strong>${n0(m.stars) ? `<span title="Trùng sinh ${n0(m.stars)} lần">★${n0(m.stars)}</span>` : ''}${m.isShiny ? '<span title="Shiny">✦</span>' : ''}</strong>` : ''}${m.mega ? '<em title="Có thể tiến hóa Mega trong trận">Mega</em>' : ''}<img ${monArt(m)} alt="" loading="lazy"></div>
    <div class="gy-tag"><i class="tnum">${i + 1}</i><div><b>${esc(m.name)}</b><span><small class="tnum">Lv.${n0(m.level)}</small>${(m.types || []).map(typeIcon).join('')}</span></div></div></li>`;
  const msg = () => (st.msg ? `<p class="ck-msg${st.ok ? ' is-ok' : ''}" role="status">${esc(st.msg)}</p>` : '');

  // Con đã đăng ký mà không còn trong Túi / Box: lên live chat vao sẽ không được nhận. Chưa có hồ sơ thì chưa kết luận.
  function goneText() {
    const m = st.data?.mine;
    const p = ctx.profile();
    if (!p || m?.status !== 'waiting') return '';
    const has = (list, uid) => (list || []).some((x) => x?.uid === uid);
    return (m.uids || []).flatMap((uid, i) => (has(pool(), uid) ? [] : [`${m.squad?.[i]?.name || 'Pokémon'} (${
      has(p.research?.mons, uid) ? 'đang khảo sát' : has(p.cup?.mons, uid) ? 'ở giải Champions' : 'đã bán, thả hoặc trên chợ'})`])).join(', ');
  }
  function mineStrip() {
    const m = st.data?.mine;
    if (!m) return '';
    if (m.status === 'live') return `<p class="gy-mine is-live">Trận ${esc(title(m.gym))} của bạn đang diễn ra trên live!</p>`;
    return `<div class="gy-mine${gone ? ' is-short' : ''}"><b class="tnum">${n0(m.place)}</b><p>${gone
      ? `<strong>Đội thiếu ${esc(gone)}</strong><br>Lên live chat "vao" sẽ không được nhận. Gọi về Túi / Box, hoặc Rút rồi đăng ký đội khác.`
      : `Lượt của bạn trong hàng chờ<br><strong>Thách đấu ${esc(title(m.gym))}</strong>`}</p>
      <button type="button" class="ghost btn-sm" data-gy-leave="${n0(m.id)}"${st.busy ? ' disabled' : ''}>Rút</button></div>`;
  }

  // Quà giữ Gym: Gym của mình thì có thanh đếm tới phần kế tiếp, Gym khác thì cho thấy trước phần thưởng.
  function giftStrip(g) {
    const d = st.data;
    const mine = isMe(g.leader);
    const pct = Math.max(3, Math.min(100, 100 - (Date.parse(g.giftAt) - Date.now()) / (n0(d.giftHours) * 36000)));
    return `<div class="gy-gift"><div><b>Quà giữ Gym</b>${mine
      ? `<span class="gy-hp" role="img" aria-label="Đã giữ được ${Math.floor(pct)}% của ${n0(d.giftHours)} giờ"><i style="width:${pct}%"></i></span><small>Còn ${left(g.giftAt)}${n0(g.gifts) ? `, đã nhận ${n0(g.gifts)} lần` : ''}</small>`
      : `<small>Mỗi ${n0(d.giftHours)} giờ giữ được Gym</small>`}</div>
      <ul>${giftItems(d.giftItems).map((it) => `<li><img src="${LIGHT[it.img] || it.img}" alt="${esc(it.name)}" title="${esc(it.name)}"><b class="tnum">×${it.qty}</b></li>`).join('')}</ul></div>`;
  }

  function gymTab() {
    const g = gymOf(st.sel);
    if (!g) return '';
    const lead = g.leader;
    const back = n0(st.data.back);
    const fresh = Date.now() - Date.parse(g.since) < 60000;
    return `<header class="gy-band">${badgeImg(g.id, 'gy-ghost')}${badgeImg(g.id, 'gy-badge', `Huy hiệu ${esc(title(g.id))}`)}
        <div><small>${esc(g.name)}</small><h3${typeVi(g).length > 5 ? ' class="is-long"' : ''}>${esc(title(g.id))}</h3><p>Chỉ dùng hệ ${typeIcon(g.type)} ${esc(typeVi(g))}</p></div></header>
      <div class="gy-lead${isMe(lead) ? ' is-mine' : ''}">${face(g)}<div><small>Chủ Gym</small><b>${esc(leaderName(g))}${isMe(lead) ? ' (bạn)' : ''}</b>
        <span>${lead ? (n0(g.defenses) ? `Đã hạ ${n0(g.defenses)} đối thủ` : 'Chưa có trận thủ nào') : 'Thắng đội ban đầu để làm chủ'}</span></div>
        ${lead ? `<p><b class="tnum">${fresh ? 'Mới' : ago(g.since)}</b><small>${fresh ? 'làm chủ' : 'giữ Gym'}</small></p>` : ''}</div>
      <section class="gy-stage"><p><b>6 Pokémon giữ Gym</b><span>Sân ${esc(GYM_ARENA_VI[g.arena] || g.arena)}</span></p><ol>${g.squad.map(guard).join('')}</ol></section>
      ${back ? `<p class="ck-msg">${back} Pokémon giữ Gym xong việc nhưng chưa về được vì Túi và Box đã đầy. Dọn ô trống là chúng tự trở về.</p>` : ''}${msg()}
      ${giftStrip(g)}`;
  }

  function gymAction() {
    const g = gymOf(st.sel);
    const d = st.data;
    if (!g) return '';
    const line = n0(g.waiting) ? `${n0(g.waiting)} người đang chờ đánh Gym này` : 'Chưa ai đăng ký Gym này';
    const bar = (text, sub = '', attr = 'disabled') => `<button type="button" class="gy-btn" ${attr}><img src="assets/shop/poke-ball.svg" alt=""><span>${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
    if (isMe(g.leader)) return `<p class="gy-btn is-own">${badgeImg(g.id)}<span>Bạn đang giữ Gym này<small>${line}</small></span></p>`;
    if (d.mine) return bar(d.mine.gym === g.id ? 'Bạn đã đăng ký Gym này' : `Bạn đang chờ đánh ${title(d.mine.gym)}`);
    if (d.wait[g.id] && Date.parse(d.wait[g.id]) > Date.now()) return bar('Chưa thách đấu lại được', `Chờ ${left(d.wait[g.id])} nữa`);
    return bar('Đăng ký thách đấu', line, `data-gy-pick="${g.id}"`);
  }

  const mini = (squad) => `<span class="gy-mini">${squad.map((m) => `<img ${monArt(m)} alt="${esc(m.name)}" title="${esc(m.name)}" loading="lazy">`).join('')}</span>`;
  function queueTab() {
    const { queue, queueTotal } = st.data;
    if (!queue.length) return '<p class="cp-empty">Chưa ai đăng ký. Bạn đăng ký bây giờ sẽ được đánh đầu tiên!</p>';
    return `<ol class="gy-queue">${queue.map((q, i) => `<li class="${isMe(q.who) ? 'is-me' : ''}${q.status === 'live' ? ' is-live' : ''}" style="${tone(q.gym)}"><i class="tnum">${i + 1}</i>${avatarHtml(q.who.name, q.who.avatar)}
        <div><b>${esc(q.who.name)}${isMe(q.who) ? ' (bạn)' : ''}</b>${mini(q.squad)}</div>
        <p>${badgeImg(q.gym)}<small>${q.status === 'live' ? 'Đang đánh' : esc(title(q.gym))}</small></p></li>`).join('')}</ol>
      ${queueTotal > queue.length ? `<p class="gy-hint">và ${n0(queueTotal - queue.length)} người nữa</p>` : ''}`;
  }

  function resultTab() {
    const list = st.data.recent;
    if (!list.length) return '<p class="cp-empty">Chưa có trận Gym nào.</p>';
    return `<ol class="gy-results">${list.map((r) => {
      const [win, lose] = r.won ? [r.who.name, r.foe?.name || 'đội ban đầu'] : [r.foe?.name || 'Đội ban đầu', r.who.name];
      return `<li style="${tone(r.gym)}">${badgeImg(r.gym)}<div><b>${esc(win)}</b><span>thắng ${esc(lose)}</span><small>${esc(title(r.gym))}</small></div>
        <p class="${r.won ? 'is-new' : ''}"><b>${r.won ? 'Chủ mới' : 'Giữ Gym'}</b><time>${ago(r.at)}</time></p></li>`;
    }).join('')}</ol>`;
  }

  function rulesTab() {
    const d = st.data;
    const icon = (src) => `<img src="${src}" alt="">`;
    return `<div class="gy-rules">${[
      [icon('assets/shop/poke-ball.svg'), 'Đội hình', [
        'Đủ 6 con khác loài, con nào cũng phải mang <b>hệ của Gym</b> (hệ thứ nhất hay thứ hai đều được).',
        `Tối đa ${n0(d.legendCap)} huyền thoại hoặc huyền ảo.`,
        `Ngoài 6 con này, bạn phải còn ít nhất ${n0(d.keep)} Pokémon khác để chơi live.`]],
      [typeIcon('fighting'), 'Trận đấu', [
        'Đấu <b>6 đấu 6</b> bằng <b>cấp hiện tại</b>, không giới hạn cấp.',
        'Trong trận, chat <b>doi 2</b> để đổi sang Pokémon số 2, chat <b>mega</b> để con đang đánh tiến hóa Mega. Máy không tự Mega, kể cả khi chủ Gym vắng mặt.',
        'Tặng quà để tiến hóa không có tác dụng ở trận Gym.',
        'Đi đánh Gym được <b>cộng kinh nghiệm theo từng đòn</b>, đủ thì <b>lên cấp và tiến hóa ngay trong trận</b>. Thắng hay thua đều được giữ.',
        'Trên live, khi khán giả chọn mục <b>Thách đấu Hội Quán</b>, bạn chat <b>vao</b> trong 60 giây thì mới được đánh. Vắng mặt vẫn giữ nguyên chỗ cho lần sau.',
        '<b>Ai đăng ký trước đánh trước</b>, mỗi người chờ 1 lượt. Rút rồi đăng ký lại thì xuống cuối hàng.',
        'Hòa hoặc hết giờ chưa phân thắng bại thì chủ Gym giữ Gym.']],
      [badgeImg(st.sel), 'Làm chủ Gym', [
        'Thắng thì đúng 6 con vừa đánh <b>thay toàn bộ đội giữ Gym</b>, bạn thành chủ Gym và nhận huy hiệu.',
        '6 con đó <b>rời Túi và Box</b>, tự đánh cả khi bạn vắng mặt. <b>Bị đánh bại thì chúng trở về.</b> Túi và Box đang đầy thì chúng chờ tới khi bạn có ô trống.',
        'Mỗi người giữ <b>1 Gym</b>. Thắng Gym khác thì 6 con cũ trở về, Gym cũ có lại đội ban đầu.',
        `Thua Gym nào thì chờ ${n0(d.retryHours)} giờ mới thách đấu lại Gym đó, Gym khác đăng ký ngay được.`]],
      [icon('assets/shop/premier-ball.svg'), 'Quà giữ Gym', [
        `Cứ giữ Gym đủ <b>${n0(d.giftHours)} giờ</b> không bị đánh bại, bạn được <b>${esc(d.gift)}</b> vào túi.`]],
    ].map(([art, name, lines]) => `<section><h4>${art}${name}</h4><ul>${lines.map((x) => `<li>${x}</li>`).join('')}</ul></section>`).join('')}</div>`;
  }

  // ---- Chọn đội
  const pool = () => [...(ctx.profile()?.team || []), ...(ctx.profile()?.box || [])].filter(Boolean);
  const short = () => Math.max(0, SIZE + n0(st.data.keep) - pool().length); // còn thiếu mấy con mới đủ 6 đi đánh + phần ở lại
  const fits = (g) => pool().filter((m) => (m.types || []).includes(g.type));
  function blockOf(m, picked) {
    if (picked.some((x) => n0(x.dexId) === n0(m.dexId))) return 'Trùng loài';
    const legends = st.data.legends;
    if (legends.includes(n0(m.dexId)) && picked.filter((x) => legends.includes(n0(x.dexId))).length >= n0(st.data.legendCap)) return 'Đủ huyền thoại';
    return picked.length >= SIZE ? 'Đã đủ 6 con' : '';
  }
  function pickView() {
    const g = gymOf(st.sel);
    const list = fits(g);
    const byUid = new Map(list.map((m) => [m.uid, m]));
    st.pick = st.pick.filter((u) => byUid.has(u));
    const picked = st.pick.map((u) => byUid.get(u));
    const bag = new Set((ctx.profile()?.team || []).filter(Boolean).map((m) => m.uid));
    const species = new Set(list.map((m) => n0(m.dexId))).size;
    const name = esc(typeVi(g));
    const slots = Array.from({ length: SIZE }, (_, i) => (picked[i]
      ? `<button type="button" class="gy-slot" data-gy-mon="${esc(picked[i].uid)}" aria-label="Bỏ ${esc(picked[i].name)}"><img ${monArt(picked[i])} alt=""><i class="tnum">${i + 1}</i></button>`
      : `<span class="gy-slot"><i class="tnum">${i + 1}</i></span>`)).join('');
    const cells = list.map((m) => {
      const at = st.pick.indexOf(m.uid);
      const why = at >= 0 ? '' : blockOf(m, picked);
      return `<button type="button" class="mkt-cell cp-cell${at >= 0 ? ' is-on' : ''}" data-gy-mon="${esc(m.uid)}" aria-pressed="${at >= 0}"${why || st.busy ? ' disabled' : ''}>
        ${at >= 0 ? `<i class="tnum">${at + 1}</i>` : `<em class="cp-loc">${bag.has(m.uid) ? 'Túi' : 'Box'}</em>`}<img ${monArt(m)} alt="" loading="lazy"><b>${esc(m.name)}</b><span class="mkt-cell-sub">${why || `Lv.${n0(m.level)}${m.stars ? ` ★${n0(m.stars)}` : ''}${m.megaForms?.length ? ' <strong>Mega</strong>' : ''}`}</span></button>`;
    }).join('');
    return `<header class="gy-band is-pick"><button type="button" class="ghost btn-sm" data-gy-back aria-label="Quay lại">←</button>${badgeImg(g.id, 'gy-ghost')}${badgeImg(g.id, 'gy-badge')}<div><small>Chọn đội đánh</small><h3>${esc(title(g.id))}</h3></div></header>
      <div class="gy-slots">${slots}</div>
      <p class="gy-hint">${species < SIZE ? `<b>Bạn mới có ${species}/6 loài hệ ${name}.</b> Bắt thêm trên live hoặc mua ở Chợ để đủ đội.`
        : short() ? `<b>Bạn cần thêm ${short()} Pokémon.</b> Ngoài 6 con đi đánh Gym phải còn ít nhất ${n0(st.data.keep)} con để chơi live.`
        : `Pokémon hệ ${name} trong Túi và Box. Thứ tự chọn là thứ tự ra sân.`}</p>
      <div class="cp-grid gy-grid">${cells || '<p class="cp-empty">Bạn chưa có Pokémon nào thuộc hệ của Gym này.</p>'}</div>${msg()}`;
  }

  function show(key, html) { // cùng một màn thì cập nhật tại chỗ, sang màn khác thì dựng mới (có hoạt cảnh vào)
    if (side.dataset.key === key) { fill(side, html); return; }
    side.dataset.key = key;
    side.innerHTML = html;
  }
  function render() {
    gone = goneText();
    renderMap();
    root.classList.toggle('is-pick', Boolean(st.pick));
    if (!st.data) { show('', `<div class="gy-body"><p class="cp-empty${st.msg ? '' : ' gy-wait'}">${esc(st.msg || 'Đang tải…')}</p></div>`); return; }
    if (st.pick) {
      const need = SIZE - st.pick.length;
      show(`pick${st.sel}`, `<div class="gy-body">${pickView()}</div><div class="gy-act"><button type="button" class="gy-btn" data-gy-join${need || short() || st.busy ? ' disabled' : ''}><img src="assets/shop/poke-ball.svg" alt=""><span>${st.busy ? 'Đang gửi…' : need ? `Chọn thêm ${need} Pokémon` : 'Đăng ký thách đấu'}</span></button></div>`);
      return;
    }
    const tabs = [['gym', 'Gym'], ['queue', 'Hàng chờ', n0(st.data.queueTotal)], ['result', 'Kết quả'], ['rules', 'Luật']];
    const body = { gym: gymTab, queue: queueTab, result: resultTab, rules: rulesTab }[st.tab]();
    show(`${st.tab}${st.sel}`, `${mineStrip()}<div class="gy-tabs" role="tablist">${tabs.map(([id, name, n]) => `<button type="button" role="tab" data-gy-tab="${id}" aria-selected="${id === st.tab}">${name}${n ? `<i class="tnum">${n}</i>` : ''}</button>`).join('')}</div>
        <div class="gy-body${st.tab === 'gym' ? ' is-hall' : ''}">${body}</div>${st.tab === 'gym' ? `<div class="gy-act">${gymAction()}</div>` : ''}`);
  }

  function apply(data) {
    if (!data || data.same) return false;
    st.data = data;
    if (!st.sel) st.sel = data.mine?.gym || data.gyms.find((g) => isMe(g.leader))?.id || 1;
    if (st.pick && data.mine) st.pick = null;
    return true;
  }

  let loading = null;
  const load = () => (loading ||= fetchStatus().finally(() => { loading = null; }));
  async function fetchStatus() {
    const id = ctx.myId();
    if (!id || st.busy) return;
    if (st.id !== id) Object.assign(st, blank(), { id });
    const ask = first || rpc('gym_status', { p_rev: st.data?.rev || null });
    first = null;
    const { data, error } = await ask;
    if (id !== ctx.myId() || st.busy) return;
    if (!error) st.at = Date.now();
    if (error) {
      if (st.data) return; // mất mạng một nhịp: giữ nguyên màn hình đang xem
      st.msg = error.code === 'PGRST202' || /gym_status/.test(error.message || '') ? 'Gym chưa mở trên máy chủ.' : errText(error);
      render();
    } else if (apply(data) || !side.dataset.key || goneText() !== gone) render();
  }

  async function call(fn, args, { confirm, done, after }) {
    if (st.busy || !(await askConfirm(confirm))) return;
    const id = ctx.myId();
    Object.assign(st, { busy: true, msg: '', ok: false });
    render();
    let res;
    try { res = await rpc(fn, args); } catch (error) { res = { error }; }
    st.busy = false;
    if (id !== ctx.myId()) return;
    if (res.error) Object.assign(st, { ok: false, msg: errText(res.error) || 'Không làm được, hãy thử lại.' });
    else { after?.(); apply(res.data); Object.assign(st, { ok: true, msg: done }); }
    render();
    side.querySelector('.ck-msg')?.scrollIntoView({ block: 'nearest' });
  }

  const reveal = () => { // điện thoại: kéo phần chi tiết vào tầm nhìn khi bấm Gym trên bản đồ
    if (root.scrollHeight > root.clientHeight + 8) root.scrollTo({ top: Math.min(side.offsetTop, root.scrollHeight), behavior: ctx.still ? 'auto' : 'smooth' });
  };
  dialog.addEventListener('close', () => {
    clearInterval(timer);
    behind.forEach((a) => { if (a.playState === 'paused') a.play(); });
    behind = [];
  });
  dialog.addEventListener('click', (e) => {
    const q = (sel) => e.target.closest(sel);
    if (e.target === dialog || q('[data-gy-close]')) { dialog.close(); return; }
    if (!st.data) return;
    if (q('[data-gy-sel]')) {
      const id = Number(q('[data-gy-sel]').dataset.gySel);
      Object.assign(st, { sel: id, tab: 'gym', msg: '', pick: null });
      render(); reveal();
      return;
    }
    if (q('[data-gy-tab]')) { Object.assign(st, { tab: q('[data-gy-tab]').dataset.gyTab, msg: '' }); render(); return; }
    if (q('[data-gy-pick]')) { Object.assign(st, { pick: [], msg: '' }); render(); root.scrollTo({ top: 0 }); return; }
    if (q('[data-gy-back]')) { Object.assign(st, { pick: null, msg: '' }); render(); reveal(); return; }
    if (q('[data-gy-mon]')) {
      const uid = q('[data-gy-mon]').dataset.gyMon;
      const at = st.pick.indexOf(uid);
      if (at >= 0) st.pick.splice(at, 1); else if (st.pick.length < SIZE) st.pick.push(uid);
      st.msg = '';
      render();
      return;
    }
    if (q('[data-gy-join]')) {
      const g = gymOf(st.sel);
      const held = st.data.gyms.find((x) => isMe(x.leader));
      void call('gym_join', { p_gym: g.id, p_uids: [...st.pick] }, {
        confirm: { title: `Đăng ký thách đấu ${title(g.id)}?`, rows: [['Chủ Gym', leaderName(g)], ['Đang chờ trước bạn', `${n0(st.data.queueTotal)} trận`]],
          note: `Nếu thắng, 6 Pokémon này rời Túi và Box vào giữ Gym, bị đánh bại thì trở về.${held ? ` Bạn cũng thôi giữ ${title(held.id)}, 6 con ở đó trở về với bạn.` : ''}`, ok: 'Đăng ký' },
        done: 'Đã đăng ký! Lên live, khi mở Thách đấu Hội Quán thì chat vao để vào đánh.', after: () => { st.pick = null; st.tab = 'gym'; },
      });
      return;
    }
    if (q('[data-gy-leave]')) {
      void call('gym_leave', { p_id: Number(q('[data-gy-leave]').dataset.gyLeave) }, {
        confirm: { title: 'Rút khỏi hàng chờ?', note: 'Đăng ký lại thì bạn sẽ xếp cuối hàng.', ok: 'Rút', danger: true }, done: 'Đã rút khỏi hàng chờ.',
      });
    }
  });

  return {
    async prepare(ask = true) { // vẽ trước dưới trang chủ, chưa hiện ra. Lúc máy rảnh: khung và bản đồ; lúc đặt tay lên nút: hỏi dữ liệu rồi vẽ đủ
      if (dialog.open || (st.data && st.id === ctx.myId())) return;
      if (ask) await load(); else render();
      if (!dialog.open) await warm(dialog);
    },
    open() {
      if (st.id !== ctx.myId()) Object.assign(st, blank(), { id: ctx.myId() }); // đổi tài khoản: không hiện dữ liệu của người trước
      Object.assign(st, { msg: '', pick: null, tab: 'gym' });
      if (!dialog.open) {
        behind = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity); // chuông rung, chấm nhấp nháy...: bị che mà máy vẫn phải vẽ
        behind.forEach((a) => a.pause());
        dialog.showModal();
      }
      render();
      root.scrollTo({ top: 0 });
      if (Date.now() - st.at > 5000) void load(); // vừa hỏi lúc chuẩn bị thì thôi
      clearInterval(timer);
      timer = setInterval(() => { if (!document.hidden && !st.pick) void load(); }, POLL_MS);
    },
  };
}
