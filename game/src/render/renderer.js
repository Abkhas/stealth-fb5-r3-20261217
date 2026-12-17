// Top-level renderer: routes the current screen to the right draw functions and returns click regions.
import { VIEW } from '../config.js';
import { drawPlayfield } from './drawWorld.js';
import { drawHud } from './drawHud.js';
import { drawTitle, drawHowTo, drawAlmanac, drawPause, drawGradeOverlay } from './drawScreens.js';

export function renderGame(ctx, view) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  let hits = [];
  if (view.screen === 'title') {
    hits = drawTitle(ctx, view);
  } else if (view.screen === 'howto') {
    hits = drawHowTo(ctx, view);
  } else if (view.screen === 'almanac') {
    hits = drawAlmanac(ctx, view);
  } else {
    drawPlayfield(ctx, view.state);
    drawHud(ctx, view.state, view);
    if (view.paused) {
      hits = drawPause(ctx, view);
    } else if (view.state.status === 'won' || view.state.status === 'caught') {
      hits = drawGradeOverlay(ctx, view);
    }
  }
  ctx.restore();
  return hits;
}
