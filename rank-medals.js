/* PKM LIVE — Bậc điểm, Huy chương SVG & Khung Avatar Rank tuần
 * Chỉ dùng để hiển thị trên màn ghép cặp (pvp_pairing) và màn cut-in trước trận (rank-cutin)
 * khi ở chế độ Rank 3v3 Lv.50. Khung avatar dùng ảnh WebP 384px nhẹ, preload sớm tránh giật lag.
 */
(function (root) {
  'use strict';

  const FRAME_VER = '20261202rf1';

  const TIERS = Object.freeze([
    Object.freeze({
      id: 'novice',
      name: 'Tập Sự',
      minPoints: 0,
      frame: 'assets/rank-frames/01-tap-su.webp',
      cx: 49.3,
      cy: 44.0,
      diam: 54.5,
      c1: '#9a3412',
      c2: '#f59e0b',
      c3: '#fed7aa',
      bg: 'rgba(154, 52, 18, 0.30)',
      bd: 'rgba(245, 158, 11, 0.62)',
      glow: 'rgba(245, 158, 11, 0.42)',
    }),
    Object.freeze({
      id: 'warrior',
      name: 'Chiến Binh',
      minPoints: 10,
      frame: 'assets/rank-frames/02-chien-binh.webp',
      cx: 49.6,
      cy: 43.8,
      diam: 54.5,
      c1: '#475569',
      c2: '#cbd5e1',
      c3: '#f8fafc',
      bg: 'rgba(71, 85, 105, 0.34)',
      bd: 'rgba(203, 213, 225, 0.66)',
      glow: 'rgba(226, 232, 240, 0.40)',
    }),
    Object.freeze({
      id: 'elite',
      name: 'Tinh Anh',
      minPoints: 30,
      frame: 'assets/rank-frames/03-tinh-anh.webp',
      cx: 49.7,
      cy: 43.5,
      diam: 53.5,
      c1: '#a16207',
      c2: '#facc15',
      c3: '#fef9c3',
      bg: 'rgba(161, 98, 7, 0.30)',
      bd: 'rgba(250, 204, 21, 0.72)',
      glow: 'rgba(250, 204, 21, 0.48)',
    }),
    Object.freeze({
      id: 'master',
      name: 'Bậc Thầy',
      minPoints: 60,
      frame: 'assets/rank-frames/04-bac-thay.webp',
      cx: 49.8,
      cy: 43.6,
      diam: 55.0,
      c1: '#0369a1',
      c2: '#38bdf8',
      c3: '#e0f2fe',
      bg: 'rgba(3, 105, 161, 0.32)',
      bd: 'rgba(56, 189, 248, 0.72)',
      glow: 'rgba(56, 189, 248, 0.50)',
    }),
    Object.freeze({
      id: 'warlord',
      name: 'Chiến Thần',
      minPoints: 100,
      frame: 'assets/rank-frames/05-chien-than.webp',
      cx: 49.6,
      cy: 44.3,
      diam: 55.5,
      c1: '#6d28d9',
      c2: '#c084fc',
      c3: '#fae8ff',
      bg: 'rgba(109, 40, 217, 0.34)',
      bd: 'rgba(192, 132, 252, 0.76)',
      glow: 'rgba(192, 132, 252, 0.56)',
    }),
    Object.freeze({
      id: 'overlord',
      name: 'Bá Chủ',
      minPoints: 300,
      frame: 'assets/rank-frames/06-ba-chu.webp',
      cx: 49.7,
      cy: 44.3,
      diam: 51.5,
      c1: '#9f1239',
      c2: '#fb7185',
      c3: '#fde047',
      bg: 'rgba(159, 18, 57, 0.38)',
      bd: 'rgba(253, 224, 71, 0.80)',
      glow: 'rgba(251, 113, 133, 0.62)',
    }),
  ]);

  let svgSeq = 0;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[c]));

  function safeUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s) || s.startsWith('/') || s.startsWith('assets/')) return s;
    return '';
  }

  function frameSrcOf(tier, basePrefix) {
    const prefix = basePrefix ? String(basePrefix) : '';
    return `${prefix}${tier.frame}?v=${FRAME_VER}`;
  }

  function getTier(points) {
    const pts = Math.max(0, Math.floor(Number(points) || 0));
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (pts >= TIERS[i].minPoints) return TIERS[i];
    }
    return TIERS[0];
  }

  function resolveTier(recordOrPoints) {
    if (recordOrPoints && typeof recordOrPoints === 'object') {
      const pts = Math.max(0, Math.floor(Number(recordOrPoints.points) || 0));
      return { points: pts, tier: getTier(pts) };
    }
    const pts = Math.max(0, Math.floor(Number(recordOrPoints) || 0));
    return { points: pts, tier: getTier(pts) };
  }

  function medalSvg(tierId, cls) {
    const t = TIERS.find((item) => item.id === tierId) || TIERS[0];
    const u = 'rkm' + (++svgSeq);
    const classAttr = cls ? ` class="${esc(cls)}"` : ' class="rank-medal-svg"';
    let body = '';

    if (t.id === 'novice') {
      body = `
        <polygon points="24,4 40,12 37,33 24,44 11,33 8,12" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,9 35,15 33,31 24,39 15,31 13,15" fill="url(#${u}b)" opacity="0.9"/>
        <polygon points="24,14 26.8,20.2 33.5,20.9 28.4,25.3 29.8,31.8 24,28.4 18.2,31.8 19.6,25.3 14.5,20.9 21.2,20.2" fill="${t.c3}"/>`;
    } else if (t.id === 'warrior') {
      body = `
        <path d="M5 17 L13 12 L12 28 L6 25 Z M43 17 L35 12 L36 28 L42 25 Z" fill="url(#${u}a)" opacity="0.92"/>
        <polygon points="24,4 39,12 36,33 24,44 12,33 9,12" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,9 34,15 32,30 24,38 16,30 14,15" fill="url(#${u}b)"/>
        <path d="M16 20 L24 26 L32 20 M17 26 L24 31.5 L31 26" fill="none" stroke="${t.c3}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="24,12 27.5,16.5 24,21 20.5,16.5" fill="${t.c3}"/>`;
    } else if (t.id === 'elite') {
      body = `
        <path d="M4 15 L13 10 L13 31 L5 24 Z M44 15 L35 10 L35 31 L43 24 Z" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="24,3 39,11 36,33 24,45 12,33 9,11" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2.1" stroke-linejoin="round"/>
        <polygon points="24,8 34,14 32,31 24,39 16,31 14,14" fill="url(#${u}b)"/>
        <polygon points="24,11 27.2,19 35.5,19.6 29.1,24.8 31,33 24,28.5 17,33 18.9,24.8 12.5,19.6 20.8,19" fill="${t.c3}"/>
        <circle cx="24" cy="23.5" r="2.8" fill="${t.c1}"/>`;
    } else if (t.id === 'master') {
      body = `
        <path d="M2 14 L13 8 L13 21 L4 21 Z M46 14 L35 8 L35 21 L44 21 Z" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M5 24 L13 22 L14 33 L8 31 Z M43 24 L35 22 L34 33 L40 31 Z" fill="${t.c2}" opacity="0.88"/>
        <polygon points="24,2 38,11 35,34 24,46 13,34 10,11" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,7 33,13.5 31,31 24,40 17,31 15,13.5" fill="url(#${u}b)"/>
        <polygon points="24,11 32,23 24,35 16,23" fill="${t.c3}"/>
        <polygon points="24,15 28.5,23 24,31 19.5,23" fill="${t.c2}"/>`;
    } else if (t.id === 'warlord') {
      body = `
        <path d="M2 15 L12 7 L14 20 L5 23 Z M46 15 L36 7 L34 20 L43 23 Z" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M6 26 L14 23 L16 35 L9 34 Z M42 26 L34 23 L32 35 L39 34 Z" fill="${t.c2}" opacity="0.9"/>
        <polygon points="24,2 39,13 35,35 24,46 13,35 9,13" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,7 34,15 31,32 24,40 17,32 14,15" fill="url(#${u}b)"/>
        <polygon points="24,10 33,22 24,36 15,22" fill="${t.c3}"/>
        <polygon points="24,10 29,22 24,36 19,22" fill="${t.c2}" opacity="0.72"/>
        <polygon points="24,16 28,22 24,28 20,22" fill="#ffffff"/>`;
    } else {
      body = `
        <path d="M2 17 L12 10 L13 24 L4 26 Z M46 17 L36 10 L35 24 L44 26 Z" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M6 28 L14 26 L16 37 L9 36 Z M42 28 L34 26 L32 37 L39 36 Z" fill="${t.c3}" opacity="0.9"/>
        <polygon points="14,11 18,4 24,9 30,4 34,11" fill="${t.c3}" stroke="#fff7cc" stroke-width="1.2" stroke-linejoin="round"/>
        <polygon points="24,8 39,15 36,36 24,46 12,36 9,15" fill="url(#${u}a)" stroke="${t.c3}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="24,13 34,18 32,33 24,41 16,33 14,18" fill="url(#${u}b)"/>
        <polygon points="24,15 27.2,22.2 34.8,22.8 29,27.6 30.8,35 24,30.8 17.2,35 19,27.6 13.2,22.8 20.8,22.2" fill="${t.c3}"/>
        <polygon points="24,20 26.8,25 24,30 21.2,25" fill="#ffffff"/>`;
    }

    return `<svg${classAttr} viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">`
      + `<defs>`
      + `<linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${t.c3}"/><stop offset="48%" stop-color="${t.c2}"/><stop offset="100%" stop-color="${t.c1}"/></linearGradient>`
      + `<linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${t.c1}"/><stop offset="100%" stop-color="#090f1d"/></linearGradient>`
      + `</defs>${body}</svg>`;
  }

  function avatarFrameHtml(record, opts) {
    const { tier } = resolveTier(record);
    const variant = opts?.variant || 'cutin';
    const opponent = Boolean(opts?.opponent);
    const name = String(opts?.name || 'HLV').trim() || 'HLV';
    const initial = esc(name.slice(0, 1).toUpperCase());
    const avatar = safeUrl(opts?.avatarUrl);
    const frameSrc = esc(frameSrcOf(tier, opts?.basePrefix));
    const style = `--rf-cx:${tier.cx}%;--rf-cy:${tier.cy}%;--rf-d:${tier.diam}%;--rk-c1:${tier.c1};--rk-c2:${tier.c2};--rk-c3:${tier.c3};--rk-glow:${tier.glow}`;
    const cls = [
      'rank-avatar-wrap',
      `is-${variant}`,
      `tier-${tier.id}`,
      opponent ? 'is-opponent' : '',
    ].filter(Boolean).join(' ');
    const coreInner = avatar
      ? `<img class="rank-avatar-photo" src="${esc(avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()"><span class="rank-avatar-initial">${initial}</span>`
      : `<span class="rank-avatar-initial">${initial}</span>`;
    return `<div class="${cls}" style="${style}">`
      + `<div class="rank-avatar-core">${coreInner}</div>`
      + `<img class="rank-avatar-frame-img" src="${frameSrc}" alt="" decoding="async">`
      + `</div>`;
  }

  function badgeHtml(record, opts) {
    const { points, tier } = resolveTier(record);
    const variant = opts?.variant || 'slot';
    const alignRight = Boolean(opts?.alignRight);
    const style = `--rk-c1:${tier.c1};--rk-c2:${tier.c2};--rk-c3:${tier.c3};--rk-bg:${tier.bg};--rk-bd:${tier.bd};--rk-glow:${tier.glow}`;
    const cls = [
      'rank-medal-badge',
      `is-${variant}`,
      `tier-${tier.id}`,
      alignRight ? 'is-right' : '',
    ].filter(Boolean).join(' ');

    if (variant === 'cutin') {
      return `<div class="${cls}" style="${style}">`
        + medalSvg(tier.id, 'rank-medal-svg')
        + `<b class="rank-medal-pts">${points} điểm</b>`
        + `</div>`;
    }

    return `<span class="${cls}" style="${style}">`
      + medalSvg(tier.id, 'rank-medal-svg')
      + `<span class="rank-medal-tier">${esc(tier.name)}</span>`
      + `<b class="rank-medal-pts">${points}đ</b>`
      + `</span>`;
  }

  function statsHtml(record, opts) {
    const wins = Math.max(0, Math.floor(Number(record?.wins) || 0));
    const losses = Math.max(0, Math.floor(Number(record?.losses) || 0));
    const draws = Math.max(0, Math.floor(Number(record?.draws) || 0));
    const variant = opts?.variant || 'slot';
    const alignRight = Boolean(opts?.alignRight);
    const cls = [
      'rank-wld-stat',
      `is-${variant}`,
      alignRight ? 'is-right' : '',
    ].filter(Boolean).join(' ');
    const drawPart = draws > 0 ? ` · <b class="is-draw">${draws} hòa</b>` : '';
    return `<span class="${cls}"><b class="is-win">${wins} thắng</b> · <b class="is-loss">${losses} thua</b>${drawPart}</span>`;
  }

  function preloadFrames(basePrefix) {
    if (typeof Image === 'undefined') return;
    TIERS.forEach((t) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = frameSrcOf(t, basePrefix);
    });
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const startPreload = () => {
      const inTools = /\/tools\//.test(window.location?.pathname || '');
      preloadFrames(inTools ? '../' : '');
    };
    if (document.readyState === 'complete') startPreload();
    else window.addEventListener('load', startPreload, { once: true });
  }

  root.PkmRankMedal = Object.freeze({
    TIERS,
    getTier,
    medalSvg,
    avatarFrameHtml,
    badgeHtml,
    statsHtml,
    preloadFrames,
  });
})(typeof window !== 'undefined' ? window : globalThis);
