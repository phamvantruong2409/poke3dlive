// =============================================================================
// PKM_ROCKET_SHADOW — Danh mục dùng chung cho sự kiện Đội Rocket (Project RX).
// Dùng chung cho trình duyệt (game chính & Web Portal) và Node (live-bridge).
// =============================================================================
(function (global) {
  'use strict';

  const FORM_SUFFIX = 'rocket_shadow';
  const DEFAULT_RADAR_THRESHOLD = 10000;
  const SERUMS_PER_MACHINE = 10;
  const INTRO_DURATION_MS = 5000;
  const RAID_DURATION_MS = 4 * 60 * 1000; // 4 phút
  const RESULT_WIN_MS = 6500;
  const RESULT_LOSS_MS = 5000;
  const DEFAULT_BOSS_HP = 200000; // HP cố định của Boss Rocket (riêng từng con cấu hình tại bossHp)
  const BOSS_DMG_MUL = 1.25;   // Sát thương tăng 25% so với boss thường
  const BOSS_SIZE_MUL = 2.0;   // Kích cỡ Boss Rocket to thêm 100% (×2 so với Boss thường)
  // Cơ chế Cuồng loạn (chỉ kích hoạt trong PvP khi tung đòn gây sát thương):
  // - Đánh đơn (không có đồng đội còn sống): 20% tự đánh bản thân, 80% đánh địch.
  // - Đánh đồng đội (có đồng đội còn sống): 20% đánh đồng đội, 20% tự đánh bản thân, 60% đánh địch.
  const BERSERK_SOLO_SELF_CHANCE = 0.20;
  const BERSERK_TEAM_ALLY_CHANCE = 0.20;
  const BERSERK_TEAM_SELF_CHANCE = 0.20;
  const BERSERK_BASIC_HP_PCT = 0.10; // 10% HP tối đa mục tiêu khi cuồng loạn đòn thường
  const BERSERK_ULT_HP_PCT = 0.15;   // 15% HP tối đa mục tiêu khi cuồng loạn tuyệt kỹ

  const ITEMS = [
    {
      dexId: 94,
      code: 'RX-94',
      slug: 'gengar',
      formKey: '94:rocket_shadow',
      baseName: 'Gengar',
      nameVi: 'Gengar Rocket',
      codename: 'PHANTOM MIASMA',
      serumId: '94',
      serumName: 'Huyết thanh Miasma-X',
      machineName: 'Cỗ máy Miasma-X',
      accent: '#a855f7',
      trainerName: 'Jessie',
      trainerTitle: 'Biệt đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Chướng khí Miasma-X đã rò rỉ… Gengar, nuốt chửng chúng!',
      cutin: 'assets/rocket-shadow/cutin-94-gengar.jpg',
      thumb: 'assets/rocket-shadow/thumb-94.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/094_rocket_shadow_gengar.glb',
      bossHp: 200000,
      baseStats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 },
      stats: { hp: 77, atk: 81, def: 72, spa: 163, spd: 90, spe: 123 },
    },
    {
      dexId: 68,
      code: 'RX-68',
      slug: 'machamp',
      formKey: '68:rocket_shadow',
      baseName: 'Machamp',
      nameVi: 'Machamp Rocket',
      codename: 'VENOM TITAN',
      serumId: '68',
      serumName: 'Huyết thanh Fury-R4',
      machineName: 'Cỗ máy Fury-R4',
      accent: '#f43f5e',
      trainerName: 'Butch',
      trainerTitle: 'Đặc vụ Rocket',
      arenaId: 'rocket_hq',
      line: 'Bơm tối đa Fury-R4! Machamp, nghiền nát cả đấu trường!',
      cutin: 'assets/rocket-shadow/cutin-68-machamp.jpg',
      thumb: 'assets/rocket-shadow/thumb-68.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/068_rocket_shadow_machamp.glb',
      bossHp: 200000,
      baseStats: { hp: 90, atk: 130, def: 80, spa: 65, spd: 85, spe: 55 },
      stats: { hp: 115, atk: 163, def: 96, spa: 81, spd: 102, spe: 62 },
    },
    {
      dexId: 9,
      code: 'RX-09',
      slug: 'blastoise',
      formKey: '9:rocket_shadow',
      baseName: 'Blastoise',
      nameVi: 'Blastoise Rocket',
      codename: 'BLIGHT CANNON',
      serumId: '9',
      serumName: 'Huyết thanh Blight-IX',
      machineName: 'Cỗ máy Blight-IX',
      accent: '#c026d3',
      trainerName: 'Cassidy',
      trainerTitle: 'Đặc vụ Rocket',
      arenaId: 'rocket_hq',
      line: 'Mục tiêu đã khóa. Blastoise, khai hỏa pháo ăn mòn!',
      cutin: 'assets/rocket-shadow/cutin-9-blastoise.jpg',
      thumb: 'assets/rocket-shadow/thumb-9.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/009_rocket_shadow_blastoise.glb',
      bossHp: 200000,
      baseStats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 },
      stats: { hp: 101, atk: 104, def: 120, spa: 106, spd: 126, spe: 87 },
    },
    {
      dexId: 6,
      code: 'RX-06',
      slug: 'charizard',
      formKey: '6:rocket_shadow',
      baseName: 'Charizard',
      nameVi: 'Charizard Rocket',
      codename: 'INFERNO TOXIN',
      serumId: '6',
      serumName: 'Huyết thanh Pyre-V',
      machineName: 'Cỗ máy Pyre-V',
      accent: '#e11d48',
      trainerName: 'James',
      trainerTitle: 'Biệt đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Đẩy lò Pyre-V quá tải! Charizard, thiêu rụi mọi thứ!',
      cutin: 'assets/rocket-shadow/cutin-6-charizard.jpg',
      thumb: 'assets/rocket-shadow/thumb-6.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/006_rocket_shadow_charizard.glb',
      bossHp: 200000,
      baseStats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 },
      stats: { hp: 100, atk: 105, def: 94, spa: 136, spd: 102, spe: 112 },
    },
    {
      dexId: 248,
      code: 'RX-248',
      slug: 'tyranitar',
      formKey: '248:rocket_shadow',
      baseName: 'Tyranitar',
      nameVi: 'Tyranitar Rocket',
      codename: 'APEX MUTAGEN',
      serumId: '248',
      serumName: 'Huyết thanh Apex-Ω',
      machineName: 'Cỗ máy Apex-Ω',
      accent: '#dc2626',
      trainerName: 'Giovanni',
      trainerTitle: 'Ông trùm Đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Mẫu vật tối thượng… Tyranitar, kết liễu lũ nghiệp dư!',
      cutin: 'assets/rocket-shadow/cutin-248-tyranitar.jpg',
      thumb: 'assets/rocket-shadow/thumb-248.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/248_rocket_shadow_tyranitar.glb',
      bossHp: 300000,
      baseStats: { hp: 100, atk: 134, def: 110, spa: 95, spd: 100, spe: 61 },
      stats: { hp: 128, atk: 168, def: 132, spa: 119, spd: 120, spe: 68 },
    },
    {
      dexId: 3,
      code: 'RX-03',
      slug: 'venusaur',
      formKey: '3:rocket_shadow',
      baseName: 'Venusaur',
      nameVi: 'Venusaur Rocket',
      codename: 'TOXIC BLOOM',
      serumId: '3',
      serumName: 'Huyết thanh Blight-Pollen',
      machineName: 'Cỗ máy Blight-Pollen',
      accent: '#db2777',
      trainerName: 'Ariana',
      trainerTitle: 'Quản trị Đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Đóa hoa độc đã nở rộ… Venusaur, rải phấn Blight-Pollen!',
      cutin: 'assets/rocket-shadow/cutin-3-venusaur.jpg',
      thumb: 'assets/rocket-shadow/thumb-3.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/003_rocket_shadow_venusaur.glb',
      bossHp: 200000,
      baseStats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 },
      stats: { hp: 102, atk: 103, def: 100, spa: 125, spd: 120, spe: 90 },
    },
    {
      dexId: 306,
      code: 'RX-306',
      slug: 'aggron',
      formKey: '306:rocket_shadow',
      baseName: 'Aggron',
      nameVi: 'Aggron Rocket',
      codename: 'IRON BLIGHT',
      serumId: '306',
      serumName: 'Huyết thanh Ferrous-V',
      machineName: 'Cỗ máy Ferrous-V',
      accent: '#9333ea',
      trainerName: 'Archer',
      trainerTitle: 'Phó chỉ huy Đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Không gì xuyên nổi hắc titan. Aggron, nghiền ép chúng!',
      cutin: 'assets/rocket-shadow/cutin-306-aggron.jpg',
      thumb: 'assets/rocket-shadow/thumb-306.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/306_rocket_shadow_aggron.glb',
      bossHp: 200000,
      baseStats: { hp: 70, atk: 110, def: 180, spa: 60, spd: 60, spe: 50 },
      stats: { hp: 90, atk: 138, def: 216, spa: 75, spd: 72, spe: 56 },
    },
    {
      dexId: 445,
      code: 'RX-445',
      slug: 'garchomp',
      formKey: '445:rocket_shadow',
      baseName: 'Garchomp',
      nameVi: 'Garchomp Rocket',
      codename: 'APEX RIPPER',
      serumId: '445',
      serumName: 'Huyết thanh Jet-Crimson',
      machineName: 'Cỗ máy Jet-Crimson',
      accent: '#f43f5e',
      trainerName: 'Proton',
      trainerTitle: 'Quản trị Đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Quá chậm chạp! Garchomp, kích hoạt Jet-Crimson và xé toạc!',
      cutin: 'assets/rocket-shadow/cutin-445-garchomp.jpg',
      thumb: 'assets/rocket-shadow/thumb-445.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/445_rocket_shadow_garchomp.glb',
      bossHp: 200000,
      baseStats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 },
      stats: { hp: 138, atk: 163, def: 114, spa: 100, spd: 102, spe: 114 },
    },
    {
      dexId: 464,
      code: 'RX-464',
      slug: 'rhyperior',
      formKey: '464:rocket_shadow',
      baseName: 'Rhyperior',
      nameVi: 'Rhyperior Rocket',
      codename: 'SIEGE REACTOR',
      serumId: '464',
      serumName: 'Huyết thanh Tecton-R',
      machineName: 'Cỗ máy Tecton-R',
      accent: '#b91c1c',
      trainerName: 'Petrel',
      trainerTitle: 'Quản trị Đội Rocket',
      arenaId: 'rocket_hq',
      line: 'Nạp đầy lõi Tecton-R! Rhyperior, san phẳng nơi này!',
      cutin: 'assets/rocket-shadow/cutin-464-rhyperior.jpg',
      thumb: 'assets/rocket-shadow/thumb-464.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/464_rocket_shadow_rhyperior.glb',
      bossHp: 200000,
      baseStats: { hp: 115, atk: 140, def: 130, spa: 55, spd: 55, spe: 40 },
      stats: { hp: 147, atk: 175, def: 156, spa: 69, spd: 66, spe: 45 },
    },
    {
      dexId: 553,
      code: 'RX-553',
      slug: 'krookodile',
      formKey: '553:rocket_shadow',
      baseName: 'Krookodile',
      nameVi: 'Krookodile Rocket',
      codename: 'DUNE VIPER',
      serumId: '553',
      serumName: 'Huyết thanh Viper-K',
      machineName: 'Cỗ máy Viper-K',
      accent: '#be123c',
      trainerName: 'Domino',
      trainerTitle: 'Đặc vụ 009 · Rocket',
      arenaId: 'rocket_hq',
      line: 'Con mồi đã sa lưới. Krookodile, giải phóng Viper-K!',
      cutin: 'assets/rocket-shadow/cutin-553-krookodile.jpg',
      thumb: 'assets/rocket-shadow/thumb-553.png',
      serumIcon: 'assets/rocket-shadow/serum-vial.png',
      machineIcon: 'assets/rocket-shadow/serum-machine.png',
      modelUrl: '3D/imports/rocket-shadow/553_rocket_shadow_krookodile.glb',
      bossHp: 200000,
      baseStats: { hp: 95, atk: 117, def: 80, spa: 65, spd: 70, spe: 92 },
      stats: { hp: 122, atk: 146, def: 96, spa: 81, spd: 84, spe: 103 },
    },
  ];

  const BY_DEX = Object.create(null);
  const BY_FORM = Object.create(null);
  const BY_SLUG = Object.create(null);
  for (const it of ITEMS) {
    Object.freeze(it.baseStats);
    Object.freeze(it.stats);
    Object.freeze(it);
    BY_DEX[String(it.dexId)] = it;
    BY_FORM[it.formKey] = it;
    BY_SLUG[it.slug] = it;
  }

  function normFormKey(fk) {
    return typeof fk === 'string' ? fk.trim().toLowerCase() : '';
  }

  function isRocketFormKey(fk) {
    const k = normFormKey(fk);
    return Boolean(k && (BY_FORM[k] || k.endsWith(`:${FORM_SUFFIX}`)));
  }

  function getByDex(dexId) {
    const n = Number(dexId);
    return Number.isFinite(n) && n > 0 ? (BY_DEX[String(Math.floor(n))] || null) : null;
  }

  function getByForm(formKey) {
    const k = normFormKey(formKey);
    return k ? (BY_FORM[k] || null) : null;
  }

  function getByRef(ref) {
    const raw = String(ref || '').trim().toLowerCase();
    if (!raw) return null;
    if (BY_DEX[raw]) return BY_DEX[raw];
    if (BY_SLUG[raw]) return BY_SLUG[raw];
    if (BY_FORM[raw]) return BY_FORM[raw];
    const m = raw.match(/^(?:rx[-_]?)?0*(\d+)$/);
    if (m && BY_DEX[m[1]]) return BY_DEX[m[1]];
    return null;
  }

  // Quay tỉ lệ Cuồng loạn trong PvP: trả về 'ally' | 'self' | 'none'.
  function rollPvpBerserk(hasLivingAlly, randomFn) {
    const r = typeof randomFn === 'function' ? randomFn() : Math.random();
    if (hasLivingAlly) {
      if (r < BERSERK_TEAM_ALLY_CHANCE) return 'ally';
      if (r < BERSERK_TEAM_ALLY_CHANCE + BERSERK_TEAM_SELF_CHANCE) return 'self';
      return 'none';
    }
    return r < BERSERK_SOLO_SELF_CHANCE ? 'self' : 'none';
  }

  // Giữ lại hàm tương thích cũ: trả về nguyên bộ chỉ số cường hóa Rocket Shadow.
  function getPvpRankBalancedStats(dexOrForm) {
    const it = typeof dexOrForm === 'string' && dexOrForm.includes(':')
      ? getByForm(dexOrForm)
      : getByDex(dexOrForm);
    return it ? { ...it.stats } : null;
  }

  function getBossHp(dexOrRef) {
    const it = typeof dexOrRef === 'number' ? getByDex(dexOrRef) : getByRef(dexOrRef);
    const hp = Number(it?.bossHp);
    return Number.isFinite(hp) && hp > 0 ? Math.round(hp) : DEFAULT_BOSS_HP;
  }

  function pickRandom(randomFn) {
    const r = typeof randomFn === 'function' ? randomFn() : Math.random();
    const idx = Math.max(0, Math.min(ITEMS.length - 1, Math.floor(r * ITEMS.length)));
    return ITEMS[idx];
  }

  global.PKM_ROCKET_SHADOW = Object.freeze({
    FORM_SUFFIX,
    DEFAULT_RADAR_THRESHOLD,
    SERUMS_PER_MACHINE,
    INTRO_DURATION_MS,
    RAID_DURATION_MS,
    RESULT_WIN_MS,
    RESULT_LOSS_MS,
    DEFAULT_BOSS_HP,
    BOSS_DMG_MUL,
    BOSS_SIZE_MUL,
    BERSERK_SOLO_SELF_CHANCE,
    BERSERK_TEAM_ALLY_CHANCE,
    BERSERK_TEAM_SELF_CHANCE,
    BERSERK_BASIC_HP_PCT,
    BERSERK_ULT_HP_PCT,
    ITEMS: Object.freeze(ITEMS),
    DEX_IDS: Object.freeze(ITEMS.map((x) => x.dexId)),
    isRocketFormKey,
    getByDex,
    getByForm,
    getByRef,
    rollPvpBerserk,
    getPvpRankBalancedStats,
    getBossHp,
    pickRandom,
  });
})(typeof window !== 'undefined' ? window : globalThis);
