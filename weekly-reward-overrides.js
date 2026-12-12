// One-week prize choices shared by the web display and the reward issuer.
const OVERRIDES = Object.freeze({
  '2026-12-13': Object.freeze({ 1: 'geomancy' }),
});

export function weeklyRewardOverride(week, place) {
  return OVERRIDES[String(week)]?.[Number(place)] || '';
}

export function applyWeeklyRewardOverrides(board, catalog = {}) {
  if (!board) return board;
  return { ...board, prizes: (board.prizes || []).map(prize => {
    const move = weeklyRewardOverride(board.week, prize.place);
    if (!move) return prize;
    const meta = catalog[move];
    return { ...prize, move, name: meta?.n || 'Geomancy', type: meta?.t || 'fairy' };
  }) };
}
