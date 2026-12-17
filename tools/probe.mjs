import { allLevels, coverKindUsage } from '../game/src/levels/levelGenerator.js';
import { solveAndSimulate } from '../game/src/bot/botSolver.js';

const levels = allLevels();
console.log('levels', levels.length, 'cover kinds', coverKindUsage().length, 'kinds', coverKindUsage().join(','));
const limit = Number(process.argv[2] || 24);
const start = Number(process.argv[3] || 1);
let solved = 0;
let worst = 0;
for (const level of levels.slice(start - 1, start - 1 + limit)) {
  const t0 = Date.now();
  const res = solveAndSimulate(level);
  if (res.solved) solved++;
  worst = Math.max(worst, res.peakSeen);
  console.log(level.id, level.template, res.solved ? 'OK' : 'FAIL', 'time', res.time?.toFixed(1), 'peak', res.peakSeen?.toFixed(3), 'ms', Date.now() - t0, res.reason || '');
}
console.log('solved', solved, '/', limit, 'worst', worst);
