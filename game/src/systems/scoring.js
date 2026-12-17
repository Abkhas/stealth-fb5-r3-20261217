// Medals, grades and payout arithmetic. Three medals per level, 1,152 across the season.
export const MEDALS = [
  { key: 'ghost', name: 'Ghost', blurb: 'Never seen: peak awareness 0%.' },
  { key: 'swift', name: 'Swift', blurb: 'Finish at or under par time.' },
  { key: 'profit', name: 'Profit', blurb: 'Spend no more than 30% of the crown value.' },
];

export function gradeFor(medalCount) {
  if (medalCount >= 3) return 'S';
  if (medalCount === 2) return 'A';
  if (medalCount === 1) return 'B';
  return 'C';
}

export function evaluateRun(level, run) {
  const ghost = (run.peakSeen ?? 0) <= 0.0001;
  const swift = (run.time ?? Infinity) <= level.par + 1e-6;
  const profit = (run.spent ?? 0) <= level.budget;
  const medals = [ghost, swift, profit];
  const medalCount = medals.filter(Boolean).length;
  const payout = Math.max(0, level.crownValue - (run.spent ?? 0));
  const grade = gradeFor(medalCount);
  const score = payout + medalCount * 150 + (ghost ? 100 : 0);
  return {
    ghost,
    swift,
    profit,
    medals,
    medalCount,
    grade,
    payout,
    score,
    peakSeen: run.peakSeen ?? 0,
    time: run.time ?? 0,
    spent: run.spent ?? 0,
    escaped: !!run.escaped,
  };
}

export function totalMedalsEarned(save) {
  if (!save || !save.levels) return 0;
  let total = 0;
  for (const key of Object.keys(save.levels)) {
    const rec = save.levels[key];
    if (rec && rec.medals) total += rec.medals.filter(Boolean).length;
  }
  return total;
}
