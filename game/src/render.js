// Lantern Row — renderer: twin panels, HUD, markers and overlays.
// The whole game is one 1280x480 canvas. The header carries the title,
// found-counter, timer, score and hint button; below it the two near-
// identical pictures sit side by side with a VS medallion between them.
// Found differences get a glowing ring on BOTH panels, wrong clicks flash
// a red cross, and hints pulse a dashed ring around a remaining target.

import { paintProp, shade } from './props.js';
import { PANEL_W, PANEL_H, panelObjects } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const PANEL_Y = 70;
export const PANEL_X = [14, 654];
export const HEADER_H = 60;

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

export function drawBackdrop(g, time) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#160f2e');
  grad.addColorStop(0.55, '#241543');
  grad.addColorStop(1, '#33195c');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 197.3) % VIEW_W;
    const y = (i * 89.7) % VIEW_H;
    const tw = 0.35 + 0.3 * Math.sin(time / 700 + i * 1.7);
    g.save();
    g.globalAlpha = Math.max(0.08, tw);
    g.fillStyle = '#ffe9a8';
    g.beginPath();
    g.arc(x, y, i % 5 === 0 ? 1.9 : 1.1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

function drawPanelScene(g, scene, altered, ox, time, shake) {
  g.save();
  roundRectPath(g, ox, PANEL_Y, PANEL_W, PANEL_H, 16);
  g.clip();
  if (shake > 0) {
    g.translate(Math.sin(time / 18) * shake, 0);
  }
  const sky = g.createLinearGradient(0, PANEL_Y, 0, PANEL_Y + PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.55, scene.sky[1]);
  sky.addColorStop(1, scene.sky[2]);
  g.fillStyle = sky;
  g.fillRect(ox - 8, PANEL_Y, PANEL_W + 16, PANEL_H);
  // light rays / water shimmer bands
  g.save();
  g.globalAlpha = 0.07;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    const rx = ox + 60 + i * 128 + Math.sin(time / 2400 + i) * 9;
    g.moveTo(rx, PANEL_Y);
    g.lineTo(rx + 44, PANEL_Y);
    g.lineTo(rx + 96, PANEL_Y + PANEL_H);
    g.lineTo(rx + 20, PANEL_Y + PANEL_H);
    g.closePath();
    g.fill();
  }
  g.restore();
  // ground strip with cobble / sand speckle
  g.fillStyle = scene.ground;
  g.fillRect(ox - 8, PANEL_Y + PANEL_H - 58, PANEL_W + 16, 58);
  g.fillStyle = scene.groundLine;
  g.fillRect(ox - 8, PANEL_Y + PANEL_H - 58, PANEL_W + 16, 3);
  g.save();
  g.globalAlpha = 0.16;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 46; i++) {
    const gx = ox + ((i * 83.7) % PANEL_W);
    const gy = PANEL_Y + PANEL_H - 50 + ((i * 29.3) % 42);
    g.beginPath();
    g.ellipse(gx, gy, 9, 2.6, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  for (const object of panelObjects(scene, altered)) {
    const painter = paintProp[object.kind];
    if (painter) {
      painter(g, { ...object, x: object.x + ox, y: object.y + PANEL_Y });
    }
  }
  // vignette
  const vig = g.createRadialGradient(
    ox + PANEL_W / 2, PANEL_Y + PANEL_H / 2, PANEL_H * 0.42,
    ox + PANEL_W / 2, PANEL_Y + PANEL_H / 2, PANEL_W * 0.72,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8,4,20,0.34)');
  g.fillStyle = vig;
  g.fillRect(ox, PANEL_Y, PANEL_W, PANEL_H);
  g.restore();
  // frame
  g.strokeStyle = altered ? '#ff8fab' : '#ffd166';
  g.lineWidth = 3;
  roundRectPath(g, ox, PANEL_Y, PANEL_W, PANEL_H, 16);
  g.stroke();
  g.fillStyle = altered ? '#ff8fab' : '#ffd166';
  roundRectPath(g, ox + 14, PANEL_Y - 11, 118, 22, 11);
  g.fill();
  g.fillStyle = '#241543';
  g.font = 'bold 12.5px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(altered ? '✦ THE TWIN' : '✦ ORIGINAL', ox + 73, PANEL_Y + 0.5);
}

function drawFoundMarker(g, cx, cy, r, time, fresh) {
  const pulse = fresh ? 1 + Math.sin(time / 90) * 0.1 : 1;
  g.save();
  g.shadowColor = '#7bf1a8';
  g.shadowBlur = 14;
  g.strokeStyle = '#2ee66b';
  g.lineWidth = 3.6;
  g.beginPath();
  g.arc(cx, cy, r * pulse, 0, Math.PI * 2);
  g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = 'rgba(255,255,255,0.92)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(cx, cy, r * pulse - 4.5, 0, Math.PI * 2);
  g.stroke();
  // check badge
  const bx = cx + r * 0.74, by = cy - r * 0.74;
  g.fillStyle = '#2ee66b';
  g.beginPath();
  g.arc(bx, by, 10.5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(bx - 4.6, by + 0.4);
  g.lineTo(bx - 1.2, by + 3.8);
  g.lineTo(bx + 5, by - 3.6);
  g.stroke();
  g.restore();
}

function drawWrongMark(g, cx, cy, age) {
  const alpha = Math.max(0, 1 - age / 650);
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = '#ff4757';
  g.lineWidth = 4.4;
  g.lineCap = 'round';
  const r = 13;
  g.beginPath();
  g.moveTo(cx - r, cy - r); g.lineTo(cx + r, cy + r);
  g.moveTo(cx + r, cy - r); g.lineTo(cx - r, cy + r);
  g.stroke();
  g.restore();
}

function drawHintRing(g, cx, cy, r, time) {
  g.save();
  g.strokeStyle = '#ffd166';
  g.lineWidth = 3.2;
  g.setLineDash([9, 7]);
  g.lineDashOffset = -time / 40;
  g.shadowColor = '#ffd166';
  g.shadowBlur = 12;
  g.beginPath();
  g.arc(cx, cy, r + 9 + Math.sin(time / 160) * 3.5, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function pill(g, x, y, w, h, fill, stroke) {
  g.fillStyle = fill;
  roundRectPath(g, x, y, w, h, h / 2);
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.6;
    roundRectPath(g, x, y, w, h, h / 2);
    g.stroke();
  }
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawHeader(g, state, time) {
  const { scene, found, total, secondsLeft, score, combo, hints, levelIndex, levelCount, mode } = state;
  // title block
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  const titleGrad = g.createLinearGradient(16, 0, 330, 0);
  titleGrad.addColorStop(0, '#ffd166');
  titleGrad.addColorStop(0.55, '#ff8fab');
  titleGrad.addColorStop(1, '#4ecdc4');
  g.fillStyle = titleGrad;
  g.font = 'bold 27px Georgia, serif';
  g.fillText('🏮 Lantern Row', 16, 24);
  g.fillStyle = 'rgba(255,243,224,0.88)';
  g.font = 'italic 13.5px Georgia, serif';
  g.fillText(`${scene.name} — spot ${total} differences`, 18, 48);
  // found counter with pips
  const remaining = total - found;
  pill(g, 392, 10, 252, 42, 'rgba(20,12,44,0.78)', '#ffd166');
  g.fillStyle = '#fff3e0';
  g.font = 'bold 17px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(`Found ${found} / ${total}`, 518, 25);
  g.font = '12.5px Georgia, serif';
  g.fillStyle = remaining ? '#ffd166' : '#7bf1a8';
  g.fillText(remaining ? `${remaining} still hiding…` : 'all found!', 518, 43);
  for (let i = 0; i < total; i++) {
    g.fillStyle = i < found ? '#2ee66b' : 'rgba(255,255,255,0.22)';
    g.beginPath();
    g.arc(660 + i * 17, 31, 6, 0, Math.PI * 2);
    g.fill();
    if (i < found) {
      g.strokeStyle = '#0c3d1e';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(657.4, 31.4); g.lineTo(659.4, 33.6); g.lineTo(663, 28.6);
      g.stroke();
    }
  }
  // timer
  const urgent = secondsLeft <= 30 && mode === 'playing';
  pill(g, 812, 10, 112, 42, urgent ? 'rgba(120,16,32,0.88)' : 'rgba(20,12,44,0.78)', urgent ? '#ff4757' : '#4ecdc4');
  g.fillStyle = '#fff3e0';
  g.font = 'bold 19px Georgia, serif';
  g.fillText(`⏱ ${formatClock(Math.max(0, secondsLeft))}`, 868, 32);
  // score + combo
  pill(g, 936, 10, 150, 42, 'rgba(20,12,44,0.78)', '#ff8fab');
  g.fillStyle = '#fff3e0';
  g.font = 'bold 17px Georgia, serif';
  g.fillText(`★ ${score}`, 1011, 25);
  g.font = '12px Georgia, serif';
  g.fillStyle = combo > 1 ? '#ffd166' : 'rgba(255,243,224,0.65)';
  g.fillText(combo > 1 ? `combo ×${combo}!` : `level ${levelIndex + 1} of ${levelCount}`, 1011, 43);
  // hint button
  const hintPulse = 0.5 + 0.5 * Math.sin(time / 420);
  pill(g, 1098, 10, 166, 42, hints > 0 ? shade('#e9a13b', 0.92 + hintPulse * 0.14) : 'rgba(70,58,96,0.8)', '#fff3e0');
  g.fillStyle = hints > 0 ? '#33195c' : 'rgba(255,243,224,0.6)';
  g.font = 'bold 16.5px Georgia, serif';
  g.fillText(`💡 Hint ×${hints}  [H]`, 1181, 32);
  // progress bar under header
  g.fillStyle = 'rgba(255,255,255,0.14)';
  roundRectPath(g, 14, HEADER_H - 4, VIEW_W - 28, 5, 2.5);
  g.fill();
  const progGrad = g.createLinearGradient(14, 0, VIEW_W - 14, 0);
  progGrad.addColorStop(0, '#2ee66b');
  progGrad.addColorStop(1, '#4ecdc4');
  g.fillStyle = progGrad;
  if (found > 0) {
    roundRectPath(g, 14, HEADER_H - 4, (VIEW_W - 28) * (found / total), 5, 2.5);
    g.fill();
  }
}

export function drawPlayfield(g, state, time) {
  const { scene, foundIds, wrongMarks, hintTarget, shake, lastFoundAt, lastFoundId } = state;
  drawPanelScene(g, scene, false, PANEL_X[0], time, shake);
  drawPanelScene(g, scene, true, PANEL_X[1], time, shake);
  // VS medallion in the gutter
  const mx = VIEW_W / 2, my = PANEL_Y + PANEL_H / 2;
  const medGrad = g.createRadialGradient(mx - 5, my - 7, 2, mx, my, 24);
  medGrad.addColorStop(0, '#ffe9a8');
  medGrad.addColorStop(1, '#e9a13b');
  g.fillStyle = medGrad;
  g.beginPath();
  g.arc(mx, my, 21, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#fff3e0';
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(mx, my, 21, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#33195c';
  g.font = 'bold 14px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('VS', mx, my + 0.5);
  for (const difference of scene.differences) {
    if (!foundIds.has(difference.id)) continue;
    const fresh = difference.id === lastFoundId && time - lastFoundAt < 900;
    for (const ox of PANEL_X) {
      drawFoundMarker(g, ox + difference.x, PANEL_Y + difference.y, difference.r, time, fresh);
    }
  }
  if (hintTarget && !foundIds.has(hintTarget.id)) {
    for (const ox of PANEL_X) {
      drawHintRing(g, ox + hintTarget.x, PANEL_Y + hintTarget.y, hintTarget.r, time);
    }
  }
  for (const mark of wrongMarks) {
    drawWrongMark(g, mark.x, mark.y, time - mark.at);
  }
  // footer strip
  g.fillStyle = 'rgba(255,243,224,0.82)';
  g.font = '13px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(
    'Click either picture where they differ · wrong click −5s · H hint · R restart · 1–4 level · M mute',
    VIEW_W / 2, VIEW_H - 8,
  );
}

export function drawToast(g, toast, time) {
  if (!toast || time - toast.at > 2600) return;
  const age = time - toast.at;
  const alpha = age < 220 ? age / 220 : age > 2100 ? 1 - (age - 2100) / 500 : 1;
  g.save();
  g.globalAlpha = Math.max(0, alpha);
  g.font = 'bold 17px Georgia, serif';
  const w = g.measureText(toast.text).width + 44;
  pill(g, VIEW_W / 2 - w / 2, PANEL_Y + PANEL_H - 46, w, 36, 'rgba(20,12,44,0.92)', '#2ee66b');
  g.fillStyle = '#d9ffe4';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(toast.text, VIEW_W / 2, PANEL_Y + PANEL_H - 27);
  g.restore();
}

function overlayCard(g, w, h) {
  const x = VIEW_W / 2 - w / 2, y = VIEW_H / 2 - h / 2;
  g.fillStyle = 'rgba(10,5,26,0.62)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#2c1a52');
  grad.addColorStop(1, '#1c1138');
  g.fillStyle = grad;
  roundRectPath(g, x, y, w, h, 22);
  g.fill();
  g.strokeStyle = '#ffd166';
  g.lineWidth = 2.6;
  roundRectPath(g, x, y, w, h, 22);
  g.stroke();
  return { x, y };
}

export function drawMenu(g, state, time) {
  drawPlayfield(g, state, time);
  const { x, y } = overlayCard(g, 640, 342);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const grad = g.createLinearGradient(x + 60, 0, x + 580, 0);
  grad.addColorStop(0, '#ffd166');
  grad.addColorStop(0.5, '#ff8fab');
  grad.addColorStop(1, '#4ecdc4');
  g.fillStyle = grad;
  g.font = 'bold 52px Georgia, serif';
  g.fillText('🏮 Lantern Row', VIEW_W / 2, y + 58);
  g.fillStyle = '#fff3e0';
  g.font = 'italic 17px Georgia, serif';
  g.fillText('Four twin pictures. Eight sneaky differences in each.', VIEW_W / 2, y + 102);
  g.font = '15.5px Georgia, serif';
  g.fillStyle = 'rgba(255,243,224,0.9)';
  g.fillText('Night market · steam station · coral aquarium · rooftop garden', VIEW_W / 2, y + 132);
  g.fillText('Click a difference on either picture. Wrong clicks cost 5 seconds.', VIEW_W / 2, y + 158);
  // difficulty buttons
  const buttons = [
    { label: '🌙  Stroll — 4:00 a level', dx: -248 },
    { label: '🔥  Dash — 2:00 a level', dx: 24 },
  ];
  state.menuButtons = [];
  for (const button of buttons) {
    const bx = VIEW_W / 2 + button.dx, by = y + 196;
    pill(g, bx, by, 224, 48, '#e63946', '#fff3e0');
    g.fillStyle = '#ffffff';
    g.font = 'bold 16.5px Georgia, serif';
    g.fillText(button.label, bx + 112, by + 25);
    state.menuButtons.push({ x: bx, y: by, w: 224, h: 48 });
  }
  g.fillStyle = 'rgba(255,243,224,0.75)';
  g.font = '13.5px Georgia, serif';
  g.fillText('or press 1 for Stroll · 2 for Dash · best score is kept on this device', VIEW_W / 2, y + 282);
  if (state.bestScore > 0) {
    g.fillStyle = '#ffd166';
    g.font = 'bold 15px Georgia, serif';
    g.fillText(`★ Best score so far: ${state.bestScore}`, VIEW_W / 2, y + 310);
  }
}

export function drawLevelComplete(g, state, time) {
  drawPlayfield(g, state, time);
  const { y } = overlayCard(g, 560, 268);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#7bf1a8';
  g.font = 'bold 40px Georgia, serif';
  g.fillText('🎉 Picture solved!', VIEW_W / 2, y + 56);
  g.fillStyle = '#fff3e0';
  g.font = '17px Georgia, serif';
  g.fillText(
    `${state.scene.name} · ${formatClock(state.levelElapsed)} · ${state.wrongClicks} wrong clicks`,
    VIEW_W / 2, y + 102,
  );
  g.font = 'bold 20px Georgia, serif';
  g.fillStyle = '#ffd166';
  g.fillText(`★ Score ${state.score}   ·   time bonus +${state.lastBonus}`, VIEW_W / 2, y + 138);
  pill(g, VIEW_W / 2 - 130, y + 172, 260, 48, '#2a9d8f', '#fff3e0');
  g.fillStyle = '#ffffff';
  g.font = 'bold 17px Georgia, serif';
  g.fillText(state.levelIndex + 1 < state.levelCount ? 'Next picture  →  [Space]' : 'See your trophy  →', VIEW_W / 2, y + 197);
  state.primaryButton = { x: VIEW_W / 2 - 130, y: y + 172, w: 260, h: 48 };
}

export function drawWin(g, state, time) {
  drawPlayfield(g, state, time);
  // confetti
  for (let i = 0; i < 90; i++) {
    const cx = (i * 149.3) % VIEW_W;
    const cy = ((i * 67.7 + time / 9) % (VIEW_H + 30)) - 15;
    g.save();
    g.translate(cx, cy);
    g.rotate(time / 500 + i);
    g.fillStyle = ['#ffd166', '#ff8fab', '#4ecdc4', '#7bf1a8', '#ff6b9d'][i % 5];
    g.fillRect(-4, -2.4, 8, 4.8);
    g.restore();
  }
  const { y } = overlayCard(g, 600, 300);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '54px Georgia, serif';
  g.fillText('🏆', VIEW_W / 2, y + 58);
  const grad = g.createLinearGradient(VIEW_W / 2 - 240, 0, VIEW_W / 2 + 240, 0);
  grad.addColorStop(0, '#ffd166');
  grad.addColorStop(1, '#ff8fab');
  g.fillStyle = grad;
  g.font = 'bold 42px Georgia, serif';
  g.fillText('Lantern Row Champion!', VIEW_W / 2, y + 118);
  g.fillStyle = '#fff3e0';
  g.font = '17.5px Georgia, serif';
  g.fillText('All four twin pictures solved — 32 differences spotted.', VIEW_W / 2, y + 158);
  g.font = 'bold 23px Georgia, serif';
  g.fillStyle = '#ffd166';
  g.fillText(`★ Final score ${state.score}${state.score >= state.bestScore ? '  ·  new best!' : `  ·  best ${state.bestScore}`}`, VIEW_W / 2, y + 196);
  pill(g, VIEW_W / 2 - 130, y + 226, 260, 48, '#e63946', '#fff3e0');
  g.fillStyle = '#ffffff';
  g.font = 'bold 17px Georgia, serif';
  g.fillText('Play again  [Space]', VIEW_W / 2, y + 251);
  state.primaryButton = { x: VIEW_W / 2 - 130, y: y + 226, w: 260, h: 48 };
}

export function drawTimeUp(g, state, time) {
  drawPlayfield(g, state, time);
  const { y } = overlayCard(g, 560, 268);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ff8fab';
  g.font = 'bold 40px Georgia, serif';
  g.fillText('⏰ Time up!', VIEW_W / 2, y + 56);
  g.fillStyle = '#fff3e0';
  g.font = '17px Georgia, serif';
  const left = state.scene.differences.length - state.foundIds.size;
  g.fillText(`${left} difference${left === 1 ? '' : 's'} still hiding in ${state.scene.name}.`, VIEW_W / 2, y + 102);
  g.font = 'bold 20px Georgia, serif';
  g.fillStyle = '#ffd166';
  g.fillText(`★ Score ${state.score}`, VIEW_W / 2, y + 138);
  pill(g, VIEW_W / 2 - 130, y + 172, 260, 48, '#e63946', '#fff3e0');
  g.fillStyle = '#ffffff';
  g.font = 'bold 17px Georgia, serif';
  g.fillText('Try this picture again  [R]', VIEW_W / 2, y + 197);
  state.primaryButton = { x: VIEW_W / 2 - 130, y: y + 172, w: 260, h: 48 };
}
