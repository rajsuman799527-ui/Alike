export const BADGE_DAYS = [3, 7, 14, 30, 60, 100]; // tiers 0..5
export const istDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
const dayNum = (s: string) => Math.floor(Date.parse(s + 'T00:00:00Z') / 864e5);

// Returns the new streak if today is a new active day; same day = unchanged; missed a day = back to 1.
export function advance(last: string | null, today: string, streak: number) {
  if (last === today) return { streak, changed: false };
  const gap = last ? dayNum(today) - dayNum(last) : Infinity;
  return { streak: gap === 1 ? streak + 1 : 1, changed: true };
}
export const earnedTiers = (best: number) => BADGE_DAYS.map((d, i) => (best >= d ? i : -1)).filter((i) => i >= 0);
