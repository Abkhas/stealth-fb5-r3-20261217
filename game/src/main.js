// Browser entry: boots the canvas, routes screens, runs the live loop and saves progress.
import { VIEW, LAYOUT, COUNTS } from './config.js';
import { getLevel } from './levels/levelGenerator.js';
import { createRun, updateRun, runAction, drainEvents } from './sim/simulation.js';
import { renderGame } from './render/renderer.js';
import { createShotView } from './shots/stageShots.js';
import { loadSave, resetSave, recordRun, totalMedalsInSave, isUnlocked } from './systems/save.js';
import { Input } from './systems/input.js';
import { Sound } from './systems/sound.js';
import { hitTest } from './ui/hitRegions.js';

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  const params = new URLSearchParams(window.location.search);
  const screenName = params.get('screen');
  if (screenName === 'title' || screenName === 'howto') {
    const s = loadSave();
    const preview = { screen: screenName, state: null, save: s, totalMedals: totalMedalsInSave(s), almanacPage: 0, selectedLevel: 1, paused: false, result: null, hits: [] };
    preview.hits = renderGame(ctx, preview);
    document.title = `THE THIRD BELL — ${screenName}`;
    return;
  }
  const shotName = params.get('shot');
  if (shotName) {
    const shotView = createShotView(shotName);
    if (shotView) {
      shotView.hits = renderGame(ctx, shotView);
      document.title = `THE THIRD BELL — ${shotName}`;
      return;
    }
  }

  const input = new Input();
  input.attach(canvas);
  const sound = new Sound();

  let save = loadSave();
  let paused = false;
  let recorded = false;
  let moveTarget = null;
  let hits = [];
  let last = performance.now();

  const view = {
    screen: 'title',
    state: null,
    save,
    totalMedals: totalMedalsInSave(save),
    almanacPage: 0,
    selectedLevel: 1,
    paused: false,
    result: null,
    hits: [],
  };

  function refreshView() {
    view.save = save;
    view.totalMedals = totalMedalsInSave(save);
    view.paused = paused;
    view.result = view.state ? view.state.result : null;
  }

  function startLevel(id) {
    const levelId = Math.max(1, Math.min(COUNTS.levels, id));
    if (!isUnlocked(save, levelId)) return;
    const state = createRun(getLevel(levelId));
    view.screen = 'play';
    view.state = state;
    view.selectedLevel = levelId;
    paused = false;
    recorded = false;
    moveTarget = null;
    refreshView();
    sound.unlock();
  }

  function goTitle() {
    view.screen = 'title';
    view.state = null;
    paused = false;
    moveTarget = null;
    refreshView();
  }

  function goHowTo() {
    view.screen = 'howto';
    view.state = null;
    paused = false;
    refreshView();
  }

  function goAlmanac() {
    view.screen = 'almanac';
    view.state = null;
    paused = false;
    if (view.selectedLevel == null) view.selectedLevel = Math.min(save.unlocked, COUNTS.levels);
    refreshView();
  }

  function retry() {
    if (!view.state) return;
    startLevel(view.state.level.id);
  }

  function nextLevel() {
    if (!view.state) return;
    const next = view.state.level.id + 1;
    if (next <= COUNTS.levels && isUnlocked(save, next)) startLevel(next);
    else goAlmanac();
  }

  function handleHit(hit) {
    sound.play('click');
    if (hit.id === 'play') {
      startLevel(Math.min(save.unlocked, COUNTS.levels));
    } else if (hit.id === 'howto') {
      goHowTo();
    } else if (hit.id === 'almanac') {
      goAlmanac();
    } else if (hit.id === 'reset') {
      if (window.confirm('Reset all medals and unlocked levels?')) {
        save = resetSave();
        refreshView();
      }
    } else if (hit.id === 'back') {
      goTitle();
    } else if (hit.id === 'prevPage') {
      view.almanacPage = Math.max(0, (view.almanacPage || 0) - 1);
    } else if (hit.id === 'nextPage') {
      view.almanacPage = Math.min(5, (view.almanacPage || 0) + 1);
    } else if (hit.id === 'cell') {
      view.selectedLevel = hit.payload;
      if (isUnlocked(save, hit.payload)) startLevel(hit.payload);
    } else if (hit.id === 'playSelected') {
      startLevel(hit.payload ?? view.selectedLevel);
    } else if (hit.id === 'resume') {
      paused = false;
      refreshView();
    } else if (hit.id === 'retry') {
      retry();
    } else if (hit.id === 'title') {
      goTitle();
    } else if (hit.id === 'next') {
      nextLevel();
    }
  }

  function handleClick(click) {
    const hit = hitTest(hits, click.x, click.y);
    if (hit) {
      handleHit(hit);
      return true;
    }
    if (view.screen === 'play' && view.state && view.state.status === 'playing' && !paused) {
      const lx = click.x;
      const ly = click.y - LAYOUT.playfield.y;
      if (lx >= 0 && lx <= LAYOUT.playfield.w && ly >= 0 && ly <= LAYOUT.playfield.h) {
        moveTarget = { x: lx, y: ly };
        return true;
      }
    }
    return false;
  }

  function moveVectorFor(state) {
    const kb = input.moveVector();
    if (kb.x !== 0 || kb.y !== 0) {
      moveTarget = null;
      return kb;
    }
    if (moveTarget) {
      const dx = moveTarget.x - state.player.x;
      const dy = moveTarget.y - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 5) {
        moveTarget = null;
        return { x: 0, y: 0 };
      }
      return { x: dx / dist, y: dy / dist };
    }
    return { x: 0, y: 0 };
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    const click = input.consumeClick();
    if (click) handleClick(click);

    if (view.screen === 'title') {
      if (input.wasPressed('Enter') || input.wasPressed('Space')) startLevel(Math.min(save.unlocked, COUNTS.levels));
      if (input.wasPressed('KeyH')) goHowTo();
      if (input.wasPressed('KeyA')) goAlmanac();
    } else if (view.screen === 'howto') {
      if (input.wasPressed('Escape') || input.wasPressed('Enter') || input.wasPressed('Space')) goTitle();
    } else if (view.screen === 'almanac') {
      if (input.wasPressed('Escape')) goTitle();
      if (input.wasPressed('ArrowLeft') || input.wasPressed('PageUp')) view.almanacPage = Math.max(0, (view.almanacPage || 0) - 1);
      if (input.wasPressed('ArrowRight') || input.wasPressed('PageDown')) view.almanacPage = Math.min(5, (view.almanacPage || 0) + 1);
    } else if (view.screen === 'play' && view.state) {
      const state = view.state;
      if (state.status === 'playing') {
        if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
          paused = !paused;
          refreshView();
        }
        if (!paused) {
          if (input.wasPressed('KeyR')) {
            retry();
          } else {
            const mv = moveVectorFor(state);
            if (input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) {
              runAction(state, 'dash', mv);
            }
            if (input.wasPressed('Space')) {
              runAction(state, 'wait', mv);
              moveTarget = null;
            }
            if (input.wasPressed('KeyQ')) runAction(state, 'lure', mv);
            if (input.wasPressed('KeyF')) runAction(state, 'cart', mv);
            if (input.wasPressed('KeyB')) runAction(state, 'curtain', mv);
            updateRun(state, dt, mv);
            for (const ev of drainEvents(state)) {
              if (ev.type === 'cue' && ev.cue) sound.play(ev.cue.kind);
              else if (ev.type === 'caught') sound.play('caught');
            }
            if (state.status !== 'playing' && !recorded) {
              recorded = true;
              moveTarget = null;
              if (state.result) recordRun(save, state.level.id, state.result);
              refreshView();
            }
          }
        }
      } else {
        if (input.wasPressed('Enter') || input.wasPressed('Space')) {
          if (state.status === 'won') nextLevel();
          else retry();
        }
        if (input.wasPressed('KeyR')) retry();
        if (input.wasPressed('Escape')) goAlmanac();
      }
    }

    refreshView();
    view.hits = renderGame(ctx, view);
    hits = view.hits;
    input.clearFrame();
    requestAnimationFrame(frame);
  }

  refreshView();
  requestAnimationFrame(frame);
}

boot();
