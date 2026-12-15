// Lantern Row — prop painters.
// Every visible thing in the four scenes is painted here with plain canvas
// paths: no images, no fonts, no network. Each painter draws one prop centred
// on (x, y) at scale s, in colour c with accent c2 and variant v, so a scene
// is just a list of prop records and a difference is one record changed.

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function glow(g, x, y, r, colour, alpha) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, colour);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

export const paintProp = {
  lantern(g, o) {
    const { x, y, s, c, c2 } = o;
    glow(g, x, y, 34 * s, c, 0.55);
    g.strokeStyle = 'rgba(20,12,30,0.8)';
    g.lineWidth = 1.6 * s;
    g.beginPath(); g.moveTo(x, y - 30 * s); g.lineTo(x, y - 15 * s); g.stroke();
    const body = g.createRadialGradient(x - 4 * s, y - 5 * s, 2, x, y, 17 * s);
    body.addColorStop(0, '#fff6d8');
    body.addColorStop(0.45, c);
    body.addColorStop(1, shade(c, 0.62));
    g.fillStyle = body;
    g.beginPath(); g.ellipse(x, y, 13.5 * s, 15.5 * s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(90,30,10,0.45)';
    g.lineWidth = 1 * s;
    for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
      g.beginPath();
      g.ellipse(x, y, Math.abs(t) * 20 * s + 1.5 * s, 15.5 * s, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = c2;
    rr(g, x - 6 * s, y - 19 * s, 12 * s, 4.5 * s, 2 * s); g.fill();
    rr(g, x - 6 * s, y + 14.5 * s, 12 * s, 4.5 * s, 2 * s); g.fill();
    g.strokeStyle = c2;
    g.lineWidth = 1.4 * s;
    for (const dx of [-3.4, 0, 3.4]) {
      g.beginPath();
      g.moveTo(x + dx * s, y + 19 * s);
      g.quadraticCurveTo(x + dx * 1.5 * s, y + 25 * s, x + dx * s, y + 29 * s);
      g.stroke();
    }
    g.fillStyle = 'rgba(120,20,10,0.85)';
    g.font = `bold ${11 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.glyph || '福', x, y + 0.5 * s);
  },

  stringLights(g, o) {
    const { x, y, s, c } = o;
    const w = 150 * s, sag = 20 * s;
    g.strokeStyle = 'rgba(15,10,25,0.85)';
    g.lineWidth = 1.6 * s;
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.quadraticCurveTo(x, y + sag * 2, x + w / 2, y);
    g.stroke();
    const cols = [c, '#ffd166', '#ff6b9d', '#4ecdc4', '#f7f06d', '#ff8c42'];
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const bx = x - w / 2 + w * t;
      const by = y + 2 * sag * 2 * t * (1 - t) + 3 * s;
      const col = cols[(i + (o.v || 0)) % cols.length];
      glow(g, bx, by + 4 * s, 13 * s, col, 0.6);
      g.fillStyle = col;
      g.beginPath(); g.arc(bx, by + 4.5 * s, 3.4 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(bx - 1.1 * s, by + 3.2 * s, 1.1 * s, 0, Math.PI * 2); g.fill();
    }
  },

  stall(g, o) {
    const { x, y, s, c, c2 } = o;
    const w = 118 * s, h = 86 * s;
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.beginPath(); g.ellipse(x, y + h / 2 + 4 * s, w * 0.56, 7 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = shade(c2, 0.72);
    rr(g, x - w / 2, y - 6 * s, w, h / 2 + 8 * s, 3 * s); g.fill();
    g.fillStyle = shade(c2, 0.5);
    for (let i = 0; i < 6; i++) g.fillRect(x - w / 2 + 4 * s + i * (w / 6), y - 2 * s, 2 * s, h / 2);
    g.fillStyle = '#5a3a22';
    g.fillRect(x - w / 2 - 3 * s, y - 12 * s, w + 6 * s, 7 * s);
    for (const dx of [-w / 2 + 4 * s, w / 2 - 8 * s]) {
      g.fillStyle = '#4a2e1a';
      g.fillRect(x + dx, y - h / 2 + 8 * s, 4.5 * s, h - 12 * s);
    }
    // striped awning with scalloped edge
    const aw = w + 16 * s, ay = y - h / 2;
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 2 ? '#fff3e0' : c;
      const sx = x - aw / 2 + (aw / 9) * i;
      g.beginPath();
      g.moveTo(sx, ay + 16 * s);
      g.lineTo(sx + aw / 18, ay);
      g.lineTo(sx + aw / 9 + aw / 18, ay);
      g.lineTo(sx + aw / 9, ay + 16 * s);
      g.closePath(); g.fill();
      g.beginPath();
      g.arc(sx + aw / 18, ay + 16 * s, aw / 18, 0, Math.PI);
      g.fill();
    }
    g.fillStyle = shade(c, 0.7);
    g.fillRect(x - aw / 2, ay + 15 * s, aw, 2.4 * s);
    // hanging sign
    g.fillStyle = '#2b1c3f';
    rr(g, x - 26 * s, ay + 19 * s, 52 * s, 15 * s, 3 * s); g.fill();
    g.strokeStyle = '#ffd166'; g.lineWidth = 1.2 * s;
    rr(g, x - 26 * s, ay + 19 * s, 52 * s, 15 * s, 3 * s); g.stroke();
    g.fillStyle = '#ffe9a8';
    g.font = `bold ${10.5 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.label || 'NOODLES', x, ay + 27 * s);
  },

  crate(g, o) {
    const { x, y, s, c } = o;
    const w = 40 * s, h = 30 * s;
    g.fillStyle = c;
    rr(g, x - w / 2, y - h / 2, w, h, 2 * s); g.fill();
    g.strokeStyle = shade(c, 0.55);
    g.lineWidth = 2 * s;
    rr(g, x - w / 2 + 2 * s, y - h / 2 + 2 * s, w - 4 * s, h - 4 * s, 2 * s); g.stroke();
    g.beginPath();
    g.moveTo(x - w / 2, y - h / 2); g.lineTo(x + w / 2, y + h / 2);
    g.moveTo(x + w / 2, y - h / 2); g.lineTo(x - w / 2, y + h / 2);
    g.stroke();
  },

  fruitPile(g, o) {
    const { x, y, s, c, c2 } = o;
    g.fillStyle = '#7a4a26';
    g.beginPath();
    g.moveTo(x - 30 * s, y + 4 * s); g.lineTo(x + 30 * s, y + 4 * s);
    g.lineTo(x + 22 * s, y + 18 * s); g.lineTo(x - 22 * s, y + 18 * s);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.4 * s;
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(x + i * 11 * s, y + 5 * s); g.lineTo(x + i * 8.5 * s, y + 17 * s); g.stroke();
    }
    const rows = [[-20, -2], [-7, -4], [7, -4], [20, -2], [-13, -13], [0, -15], [13, -13], [0, -24]];
    rows.forEach(([dx, dy], i) => {
      const col = i % 3 === 2 ? c2 : c;
      const grad = g.createRadialGradient(x + (dx - 3) * s, y + (dy - 3) * s, 1, x + dx * s, y + dy * s, 9 * s);
      grad.addColorStop(0, shade(col, 1.45));
      grad.addColorStop(1, shade(col, 0.7));
      g.fillStyle = grad;
      g.beginPath(); g.arc(x + dx * s, y + dy * s, 8.4 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3f7d3a';
      g.beginPath(); g.ellipse(x + (dx + 3) * s, y + (dy - 8) * s, 4 * s, 2 * s, -0.6, 0, Math.PI * 2); g.fill();
    });
  },

  jar(g, o) {
    const { x, y, s, c, c2 } = o;
    const grad = g.createLinearGradient(x - 12 * s, y, x + 12 * s, y);
    grad.addColorStop(0, shade(c, 0.55));
    grad.addColorStop(0.35, shade(c, 1.25));
    grad.addColorStop(1, shade(c, 0.6));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(x - 7 * s, y - 18 * s);
    g.quadraticCurveTo(x - 15 * s, y - 8 * s, x - 13 * s, y + 6 * s);
    g.quadraticCurveTo(x - 11 * s, y + 18 * s, x, y + 18 * s);
    g.quadraticCurveTo(x + 11 * s, y + 18 * s, x + 13 * s, y + 6 * s);
    g.quadraticCurveTo(x + 15 * s, y - 8 * s, x + 7 * s, y - 18 * s);
    g.closePath(); g.fill();
    g.fillStyle = c2;
    rr(g, x - 8.5 * s, y - 22 * s, 17 * s, 6 * s, 2 * s); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2 * s;
    g.beginPath();
    g.moveTo(x - 8 * s, y - 10 * s);
    g.quadraticCurveTo(x - 11 * s, y + 2 * s, x - 7 * s, y + 12 * s);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.font = `bold ${10 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.glyph || '茶', x + 2 * s, y + 1 * s);
  },

  cat(g, o) {
    const { x, y, s, c, c2 } = o;
    const f = o.flip ? -1 : 1;
    g.save();
    g.translate(x, y); g.scale(f * s, s);
    g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-13, 12);
    g.quadraticCurveTo(-26, 10, -24, -6);
    g.stroke();
    g.fillStyle = c;
    g.beginPath(); g.ellipse(0, 6, 15, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(9, -8, 10, 0, Math.PI * 2); g.fill();
    for (const dx of [2, 15]) {
      g.beginPath();
      g.moveTo(dx - 4, -15); g.lineTo(dx, -24); g.lineTo(dx + 5, -14);
      g.closePath(); g.fill();
      g.fillStyle = '#ffb3c6';
      g.beginPath();
      g.moveTo(dx - 1.6, -15.5); g.lineTo(dx, -20.5); g.lineTo(dx + 2.6, -15);
      g.closePath(); g.fill();
      g.fillStyle = c;
    }
    g.fillStyle = c2;
    g.beginPath(); g.ellipse(4, 10, 8, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1d1428';
    g.beginPath(); g.arc(6, -9, 1.7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(13, -9, 1.7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff8fab';
    g.beginPath(); g.arc(9.5, -5.4, 1.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(29,20,40,0.65)'; g.lineWidth = 0.9;
    for (const dy of [-6, -4]) {
      g.beginPath(); g.moveTo(14, dy); g.lineTo(21, dy - 1); g.stroke();
      g.beginPath(); g.moveTo(5, dy); g.lineTo(-2, dy - 1); g.stroke();
    }
    g.fillStyle = '#e63946';
    g.fillRect(1, -1.5, 15, 3.4);
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(9, 2.6, 2.6, 0, Math.PI * 2); g.fill();
    g.restore();
  },

  person(g, o) {
    const { x, y, s, c, c2 } = o;
    const f = o.flip ? -1 : 1;
    g.save();
    g.translate(x, y); g.scale(f * s, s);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(0, 34, 13, 3.6, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(c2, 0.8); g.lineWidth = 6.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-3, 12); g.lineTo(-6, 32); g.stroke();
    g.beginPath(); g.moveTo(4, 12); g.lineTo(8, 32); g.stroke();
    g.fillStyle = c;
    rr(g, -9, -12, 18, 27, 7); g.fill();
    g.fillStyle = shade(c, 0.72);
    g.fillRect(-9, 6, 18, 3);
    g.strokeStyle = c; g.lineWidth = 5.6;
    g.beginPath(); g.moveTo(-8, -7); g.quadraticCurveTo(-16, 2, -13, 11); g.stroke();
    g.beginPath(); g.moveTo(8, -7); g.quadraticCurveTo(16, -1, 14, -11); g.stroke();
    g.fillStyle = '#f2c49b';
    g.beginPath(); g.arc(0, -21, 8.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.hair || '#2b1c3f';
    g.beginPath(); g.arc(0, -23.5, 8.8, Math.PI * 0.95, Math.PI * 2.05); g.fill();
    if (o.v === 1) { g.beginPath(); g.arc(8, -27, 4.2, 0, Math.PI * 2); g.fill(); }
    if (o.v === 2) {
      g.fillStyle = c2;
      g.beginPath(); g.ellipse(0, -27, 13, 3.6, 0, 0, Math.PI * 2); g.fill();
      rr(g, -7, -35, 14, 8, 3); g.fill();
    }
    g.fillStyle = '#1d1428';
    g.beginPath(); g.arc(3, -21, 1.15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b5654d'; g.lineWidth = 1.1;
    g.beginPath(); g.arc(2.4, -17.6, 2.6, 0.15, Math.PI * 0.75); g.stroke();
    g.restore();
  },

  building(g, o) {
    const { x, y, s, c, c2 } = o;
    const w = 86 * s, h = 150 * s;
    g.fillStyle = c;
    g.fillRect(x - w / 2, y - h / 2, w, h);
    g.fillStyle = shade(c, 0.72);
    g.beginPath();
    g.moveTo(x - w / 2 - 7 * s, y - h / 2);
    g.lineTo(x, y - h / 2 - 24 * s);
    g.lineTo(x + w / 2 + 7 * s, y - h / 2);
    g.closePath(); g.fill();
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const wx = x - w / 2 + 11 * s + col * 27 * s;
        const wy = y - h / 2 + 16 * s + row * 34 * s;
        const lit = ((row * 3 + col + (o.v || 0)) % 4) !== 0;
        g.fillStyle = lit ? c2 : shade(c, 0.55);
        rr(g, wx, wy, 16 * s, 21 * s, 2 * s); g.fill();
        g.strokeStyle = 'rgba(10,6,20,0.55)'; g.lineWidth = 1.3 * s;
        rr(g, wx, wy, 16 * s, 21 * s, 2 * s); g.stroke();
        g.beginPath();
        g.moveTo(wx + 8 * s, wy); g.lineTo(wx + 8 * s, wy + 21 * s);
        g.moveTo(wx, wy + 10.5 * s); g.lineTo(wx + 16 * s, wy + 10.5 * s);
        g.stroke();
      }
    }
  },

  moon(g, o) {
    const { x, y, s } = o;
    glow(g, x, y, 52 * s, '#ffe9a8', 0.5);
    g.fillStyle = '#fdf3c9';
    g.beginPath(); g.arc(x, y, 21 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(214,188,120,0.55)';
    for (const [dx, dy, r] of [[-7, -5, 4.4], [6, 4, 3.4], [-2, 10, 2.6], [10, -9, 2.4]]) {
      g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill();
    }
    if (o.v === 1) {
      // crescent: bite a sky-coloured disc out of the moon (c2 carries the sky)
      g.fillStyle = o.c2;
      g.beginPath(); g.arc(x + 11 * s, y - 5 * s, 18 * s, 0, Math.PI * 2); g.fill();
    }
  },

  star(g, o) {
    const { x, y, s, c } = o;
    g.save();
    g.globalAlpha = 0.55 + (o.v % 4) * 0.13;
    g.fillStyle = c || '#fff7d6';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = (i % 2 ? 1.6 : 4.6) * s;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
    g.restore();
  },

  umbrella(g, o) {
    const { x, y, s, c, c2 } = o;
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 3 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 4 * s); g.lineTo(x, y + 44 * s); g.stroke();
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? c2 : c;
      const a0 = Math.PI + (i / 8) * Math.PI;
      const a1 = Math.PI + ((i + 1) / 8) * Math.PI;
      g.beginPath();
      g.moveTo(x, y - 26 * s);
      g.arc(x, y, 46 * s, a0, a1);
      g.closePath(); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.2 * s;
    g.beginPath(); g.arc(x, y, 46 * s, Math.PI, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(x, y - 29 * s, 3.4 * s, 0, Math.PI * 2); g.fill();
  },

  signPost(g, o) {
    const { x, y, s, c, c2 } = o;
    g.fillStyle = '#4a2e1a';
    g.fillRect(x - 3 * s, y - 44 * s, 6 * s, 88 * s);
    const boards = [[-46, c, o.label || 'MARKET'], [-24, c2, o.label2 || 'TEA →']];
    boards.forEach(([dy, col, text], i) => {
      const dir = i ? -1 : 1;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - 34 * s, y + dy * s);
      g.lineTo(x + 26 * s, y + dy * s);
      g.lineTo(x + (26 + 10 * dir) * s, y + (dy + 8) * s);
      g.lineTo(x + 26 * s, y + (dy + 16) * s);
      g.lineTo(x - 34 * s, y + (dy + 16) * s);
      g.closePath(); g.fill();
      g.fillStyle = '#fff8e7';
      g.font = `bold ${10 * s}px Georgia, serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, x - 3 * s, y + (dy + 8.5) * s);
    });
  },

  bicycle(g, o) {
    const { x, y, s, c } = o;
    g.strokeStyle = '#221631'; g.lineWidth = 3 * s;
    for (const dx of [-26, 26]) {
      g.beginPath(); g.arc(x + dx * s, y + 14 * s, 15 * s, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 1 * s;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.beginPath();
        g.moveTo(x + dx * s, y + 14 * s);
        g.lineTo(x + (dx + Math.cos(a) * 15) * s, y + (14 + Math.sin(a) * 15) * s);
        g.stroke();
      }
      g.lineWidth = 3 * s;
    }
    g.strokeStyle = c; g.lineWidth = 3.6 * s; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 26 * s, y + 14 * s); g.lineTo(x - 6 * s, y - 8 * s);
    g.lineTo(x + 18 * s, y - 8 * s); g.lineTo(x + 26 * s, y + 14 * s);
    g.moveTo(x - 6 * s, y - 8 * s); g.lineTo(x + 2 * s, y + 14 * s);
    g.lineTo(x + 18 * s, y - 8 * s);
    g.moveTo(x + 2 * s, y + 14 * s); g.lineTo(x - 26 * s, y + 14 * s);
    g.stroke();
    g.strokeStyle = '#221631'; g.lineWidth = 3 * s;
    g.beginPath(); g.moveTo(x - 13 * s, y - 13 * s); g.lineTo(x - 1 * s, y - 13 * s); g.stroke();
    g.beginPath();
    g.moveTo(x + 18 * s, y - 8 * s); g.lineTo(x + 21 * s, y - 17 * s);
    g.moveTo(x + 15 * s, y - 17 * s); g.lineTo(x + 27 * s, y - 17 * s);
    g.stroke();
    g.fillStyle = '#8a5a2b';
    rr(g, x + 24 * s, y - 12 * s, 17 * s, 13 * s, 2 * s); g.fill();
    g.fillStyle = '#ff6b9d';
    for (const dx of [28, 33, 38]) {
      g.beginPath(); g.arc(x + dx * s, y - 13 * s, 3.2 * s, 0, Math.PI * 2); g.fill();
    }
  },

  train(g, o) {
    const { x, y, s, c, c2 } = o;
    const w = 300 * s, h = 74 * s;
    g.fillStyle = 'rgba(0,0,0,0.3)';
    g.beginPath(); g.ellipse(x, y + h / 2 + 12 * s, w * 0.52, 8 * s, 0, 0, Math.PI * 2); g.fill();
    const bodyGrad = g.createLinearGradient(x, y - h / 2, x, y + h / 2);
    bodyGrad.addColorStop(0, shade(c, 1.3));
    bodyGrad.addColorStop(0.55, c);
    bodyGrad.addColorStop(1, shade(c, 0.6));
    g.fillStyle = bodyGrad;
    rr(g, x - w / 2, y - h / 2, w, h, 14 * s); g.fill();
    g.fillStyle = c2;
    g.fillRect(x - w / 2, y + h / 2 - 16 * s, w, 9 * s);
    g.fillStyle = shade(c, 0.55);
    rr(g, x - w / 2 - 4 * s, y - h / 2 - 9 * s, w + 8 * s, 13 * s, 6 * s); g.fill();
    for (let i = 0; i < 7; i++) {
      const wx = x - w / 2 + 18 * s + i * 40 * s;
      const lit = (i + (o.v || 0)) % 5 !== 3;
      g.fillStyle = lit ? '#ffe9a8' : '#33506b';
      rr(g, wx, y - h / 2 + 14 * s, 28 * s, 30 * s, 5 * s); g.fill();
      g.strokeStyle = 'rgba(10,20,35,0.6)'; g.lineWidth = 2 * s;
      rr(g, wx, y - h / 2 + 14 * s, 28 * s, 30 * s, 5 * s); g.stroke();
      if (lit && i % 2 === 0) {
        g.fillStyle = 'rgba(90,50,30,0.85)';
        g.beginPath(); g.arc(wx + 14 * s, y - h / 2 + 30 * s, 6.5 * s, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(wx + 14 * s, y - h / 2 + 43 * s, 8 * s, 5 * s, 0, Math.PI, 0); g.fill();
      }
    }
    g.fillStyle = '#fff8e7';
    g.font = `bold ${13 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.label || 'NIGHT OWL EXPRESS', x, y + h / 2 - 26 * s);
    for (const dx of [-118, -78, 78, 118]) {
      g.fillStyle = '#1b2432';
      g.beginPath(); g.arc(x + dx * s, y + h / 2 + 6 * s, 13 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8fa3b8';
      g.beginPath(); g.arc(x + dx * s, y + h / 2 + 6 * s, 5.5 * s, 0, Math.PI * 2); g.fill();
    }
    glow(g, x + w / 2 + 6 * s, y + 8 * s, 30 * s, '#ffe9a8', 0.75);
    g.fillStyle = '#fff3c4';
    g.beginPath(); g.arc(x + w / 2 - 2 * s, y + 8 * s, 7 * s, 0, Math.PI * 2); g.fill();
  },

  clockTower(g, o) {
    const { x, y, s, c, c2 } = o;
    g.fillStyle = c;
    g.fillRect(x - 26 * s, y - 40 * s, 52 * s, 130 * s);
    g.fillStyle = shade(c, 0.75);
    for (let i = 0; i < 6; i++) g.fillRect(x - 26 * s, y - 20 * s + i * 20 * s, 52 * s, 2 * s);
    g.fillStyle = c2;
    g.beginPath();
    g.moveTo(x - 34 * s, y - 40 * s);
    g.lineTo(x, y - 86 * s);
    g.lineTo(x + 34 * s, y - 40 * s);
    g.closePath(); g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(x, y - 90 * s, 4.5 * s, 0, Math.PI * 2); g.fill();
    glow(g, x, y - 12 * s, 40 * s, '#ffe9a8', 0.45);
    g.fillStyle = '#fff6d8';
    g.beginPath(); g.arc(x, y - 12 * s, 21 * s, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 3 * s;
    g.beginPath(); g.arc(x, y - 12 * s, 21 * s, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.6 * s;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 16.5 * s, y - 12 * s + Math.sin(a) * 16.5 * s);
      g.lineTo(x + Math.cos(a) * 19.5 * s, y - 12 * s + Math.sin(a) * 19.5 * s);
      g.stroke();
    }
    const hourA = ((o.hour ?? 9) / 12) * Math.PI * 2 - Math.PI / 2;
    const minA = ((o.minute ?? 25) / 60) * Math.PI * 2 - Math.PI / 2;
    g.lineWidth = 3.4 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 12 * s);
    g.lineTo(x + Math.cos(hourA) * 11 * s, y - 12 * s + Math.sin(hourA) * 11 * s); g.stroke();
    g.lineWidth = 2.2 * s;
    g.beginPath(); g.moveTo(x, y - 12 * s);
    g.lineTo(x + Math.cos(minA) * 16 * s, y - 12 * s + Math.sin(minA) * 16 * s); g.stroke();
    g.fillStyle = '#3a2a1a';
    rr(g, x - 11 * s, y + 52 * s, 22 * s, 38 * s, 10 * s); g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(x + 6 * s, y + 72 * s, 2.2 * s, 0, Math.PI * 2); g.fill();
  },

  lampPost(g, o) {
    const { x, y, s, c } = o;
    glow(g, x, y - 62 * s, 44 * s, c, 0.65);
    g.strokeStyle = '#1e2a38'; g.lineWidth = 4.4 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y + 46 * s); g.lineTo(x, y - 52 * s); g.stroke();
    g.fillStyle = '#1e2a38';
    g.beginPath();
    g.moveTo(x - 13 * s, y - 52 * s); g.lineTo(x, y - 74 * s); g.lineTo(x + 13 * s, y - 52 * s);
    g.closePath(); g.fill();
    const grad = g.createRadialGradient(x, y - 58 * s, 1, x, y - 58 * s, 11 * s);
    grad.addColorStop(0, '#fffbe8');
    grad.addColorStop(1, c);
    g.fillStyle = grad;
    rr(g, x - 8.5 * s, y - 66 * s, 17 * s, 17 * s, 4 * s); g.fill();
    g.fillStyle = '#1e2a38';
    rr(g, x - 10 * s, y + 42 * s, 20 * s, 6 * s, 2 * s); g.fill();
  },

  suitcase(g, o) {
    const { x, y, s, c, c2 } = o;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(x, y + 24 * s, 30 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
    const grad = g.createLinearGradient(x, y - 20 * s, x, y + 22 * s);
    grad.addColorStop(0, shade(c, 1.25));
    grad.addColorStop(1, shade(c, 0.68));
    g.fillStyle = grad;
    rr(g, x - 30 * s, y - 18 * s, 60 * s, 40 * s, 7 * s); g.fill();
    g.strokeStyle = shade(c, 0.45); g.lineWidth = 2 * s;
    rr(g, x - 30 * s, y - 18 * s, 60 * s, 40 * s, 7 * s); g.stroke();
    g.fillStyle = c2;
    g.fillRect(x - 30 * s, y - 3 * s, 60 * s, 5 * s);
    for (const dx of [-17, 13]) g.fillRect(x + dx * s, y - 18 * s, 5 * s, 40 * s);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 3.4 * s;
    rr(g, x - 11 * s, y - 27 * s, 22 * s, 10 * s, 4 * s); g.stroke();
    g.fillStyle = '#fff8e7';
    rr(g, x + 4 * s, y + 7 * s, 15 * s, 10 * s, 1.5 * s); g.fill();
    g.fillStyle = '#e63946';
    g.font = `bold ${6.5 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.label || 'PARIS', x + 11.5 * s, y + 12.4 * s);
  },

  bench(g, o) {
    const { x, y, s, c } = o;
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(x, y + 26 * s, 52 * s, 6 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = c;
    for (const dy of [-22, -12]) rr(g, x - 50 * s, y + dy * s, 100 * s, 7 * s, 3 * s), g.fill();
    rr(g, x - 52 * s, y + 2 * s, 104 * s, 8 * s, 3 * s); g.fill();
    g.fillStyle = shade(c, 0.6);
    for (const dx of [-44, 38]) {
      g.fillRect(x + dx * s, y - 24 * s, 6 * s, 34 * s);
      g.fillRect(x + dx * s, y + 10 * s, 6 * s, 15 * s);
    }
  },

  fish(g, o) {
    const { x, y, s, c, c2 } = o;
    const f = o.flip ? -1 : 1;
    g.save();
    g.translate(x, y); g.scale(f * s, s);
    g.fillStyle = shade(c, 0.8);
    g.beginPath();
    g.moveTo(-16, 0); g.lineTo(-30, -13); g.quadraticCurveTo(-25, 0, -30, 13);
    g.closePath(); g.fill();
    const grad = g.createLinearGradient(0, -14, 0, 14);
    grad.addColorStop(0, shade(c, 1.35));
    grad.addColorStop(0.6, c);
    grad.addColorStop(1, shade(c, 0.65));
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = c2;
    for (const dx of [-8, 1, 9]) {
      g.beginPath(); g.ellipse(dx, 0, 3.4, 11.5 - Math.abs(dx) * 0.35, 0.12, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = shade(c, 0.85);
    g.beginPath();
    g.moveTo(-4, -11); g.quadraticCurveTo(4, -20, 10, -11);
    g.closePath(); g.fill();
    g.beginPath(); g.ellipse(2, 7, 7, 3.6, 0.7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(14, -3.4, 3.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#10222e';
    g.beginPath(); g.arc(15, -3.4, 1.9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(16,34,46,0.7)'; g.lineWidth = 1.3;
    g.beginPath(); g.arc(19.5, 2.4, 2.8, -0.6, 1.1); g.stroke();
    g.restore();
  },

  turtle(g, o) {
    const { x, y, s, c, c2 } = o;
    const f = o.flip ? -1 : 1;
    g.save();
    g.translate(x, y); g.scale(f * s, s);
    g.fillStyle = shade(c, 0.75);
    for (const [dx, dy, a] of [[-16, 12, 0.7], [14, 13, -0.6], [-18, -9, -0.5]]) {
      g.beginPath(); g.ellipse(dx, dy, 10, 4.6, a, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = shade(c, 0.9);
    g.beginPath(); g.arc(30, -3, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#10222e';
    g.beginPath(); g.arc(33, -5.4, 1.7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(16,34,46,0.7)'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(34.5, 0.6, 2.6, -0.4, 1.2); g.stroke();
    const grad = g.createRadialGradient(-6, -12, 4, 0, 0, 34);
    grad.addColorStop(0, shade(c, 1.4));
    grad.addColorStop(1, shade(c, 0.6));
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(0, 0, 30, 20, 0, Math.PI, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0, 1, 30, 6, 0, 0, Math.PI); g.fill();
    g.strokeStyle = c2; g.lineWidth = 2;
    for (const dx of [-18, -6, 6, 18]) {
      g.beginPath();
      g.moveTo(dx, -2);
      g.quadraticCurveTo(dx * 0.8, -15, dx * 0.45, -19 + Math.abs(dx) * 0.28);
      g.stroke();
    }
    g.beginPath(); g.ellipse(0, -11, 13, 8.5, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  },

  jellyfish(g, o) {
    const { x, y, s, c, c2 } = o;
    glow(g, x, y, 36 * s, c, 0.5);
    g.strokeStyle = c2; g.lineWidth = 2.4 * s; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(x + i * 7 * s, y + 6 * s);
      g.bezierCurveTo(
        x + (i * 9 - 5) * s, y + 20 * s,
        x + (i * 9 + 5) * s, y + 30 * s,
        x + i * 10 * s, y + 44 * s,
      );
      g.stroke();
    }
    const grad = g.createRadialGradient(x - 6 * s, y - 12 * s, 2, x, y, 24 * s);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.4, c);
    grad.addColorStop(1, shade(c, 0.65));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y + 4 * s, 21 * s, Math.PI, Math.PI * 2);
    g.quadraticCurveTo(x + 12 * s, y + 12 * s, x + 6 * s, y + 7 * s);
    g.quadraticCurveTo(x, y + 13 * s, x - 6 * s, y + 7 * s);
    g.quadraticCurveTo(x - 12 * s, y + 12 * s, x - 21 * s, y + 4 * s);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [dx, dy, r] of [[-9, -9, 2.6], [4, -14, 2], [11, -5, 1.7]]) {
      g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill();
    }
  },

  coral(g, o) {
    const { x, y, s, c, c2 } = o;
    g.strokeStyle = c; g.lineCap = 'round';
    const branch = (bx, by, ang, len, wid, depth) => {
      if (depth === 0 || len < 4) {
        g.fillStyle = c2;
        g.beginPath(); g.arc(bx, by, wid * 0.9, 0, Math.PI * 2); g.fill();
        return;
      }
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      g.lineWidth = wid;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
      branch(ex, ey, ang - 0.42, len * 0.74, wid * 0.72, depth - 1);
      branch(ex, ey, ang + 0.36, len * 0.7, wid * 0.7, depth - 1);
      if (depth > 2) branch(ex, ey, ang + 0.02, len * 0.78, wid * 0.75, depth - 1);
    };
    branch(x, y + 26 * s, -Math.PI / 2, 26 * s, 7 * s, 4);
  },

  seaweed(g, o) {
    const { x, y, s, c } = o;
    for (let i = -2; i <= 2; i++) {
      g.strokeStyle = shade(c, 0.75 + (i + 2) * 0.14);
      g.lineWidth = 4.6 * s; g.lineCap = 'round';
      const h = (58 - Math.abs(i) * 9) * s;
      g.beginPath();
      g.moveTo(x + i * 7 * s, y + 30 * s);
      g.bezierCurveTo(
        x + (i * 7 - 11) * s, y + 30 * s - h * 0.35,
        x + (i * 7 + 11) * s, y + 30 * s - h * 0.7,
        x + (i * 7 - 4) * s, y + 30 * s - h,
      );
      g.stroke();
    }
  },

  treasureChest(g, o) {
    const { x, y, s, c, c2 } = o;
    glow(g, x, y - 16 * s, 40 * s, '#ffd166', 0.55);
    g.fillStyle = c;
    rr(g, x - 34 * s, y - 6 * s, 68 * s, 32 * s, 4 * s); g.fill();
    g.beginPath();
    g.arc(x, y - 6 * s, 34 * s, Math.PI, Math.PI * 2);
    g.closePath(); g.fill();
    g.fillStyle = shade(c, 0.62);
    for (const dx of [-24, -8, 8, 24]) g.fillRect(x + dx * s - 2 * s, y - 34 * s, 4 * s, 60 * s);
    g.fillStyle = c2;
    g.fillRect(x - 34 * s, y - 9 * s, 68 * s, 6 * s);
    for (let i = 0; i < 9; i++) {
      const gx = x + (-26 + i * 6.5) * s;
      const gy = y - (30 + ((i * 7) % 9)) * s;
      g.fillStyle = i % 3 ? '#ffd166' : '#fff0b3';
      g.beginPath(); g.arc(gx, gy, 4.6 * s, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c9930a'; g.lineWidth = 1 * s;
      g.beginPath(); g.arc(gx, gy, 4.6 * s, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = '#e63946';
    g.beginPath();
    g.moveTo(x - 12 * s, y - 40 * s); g.lineTo(x - 5 * s, y - 47 * s);
    g.lineTo(x + 1 * s, y - 40 * s); g.lineTo(x - 5 * s, y - 34 * s);
    g.closePath(); g.fill();
    g.fillStyle = c2;
    rr(g, x - 7 * s, y - 12 * s, 14 * s, 17 * s, 3 * s); g.fill();
    g.fillStyle = '#5a3a00';
    g.beginPath(); g.arc(x, y - 5 * s, 3 * s, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 1.4 * s, y - 5 * s, 2.8 * s, 6 * s);
  },

  bubble(g, o) {
    const { x, y, s } = o;
    g.strokeStyle = 'rgba(200,240,255,0.85)';
    g.lineWidth = 1.4 * s;
    g.beginPath(); g.arc(x, y, 6.5 * s, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(220,248,255,0.28)';
    g.beginPath(); g.arc(x, y, 6.5 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath(); g.arc(x - 2.2 * s, y - 2.4 * s, 1.7 * s, 0, Math.PI * 2); g.fill();
  },

  plantPot(g, o) {
    const { x, y, s, c, c2 } = o;
    g.strokeStyle = '#2e7d46'; g.lineWidth = 3 * s; g.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(x, y - 8 * s);
      g.quadraticCurveTo(x + i * 9 * s, y - 30 * s, x + i * 13 * s, y - (34 - Math.abs(i) * 4) * s);
      g.stroke();
      g.fillStyle = i % 2 ? '#43aa5e' : '#2e7d46';
      g.beginPath();
      g.ellipse(x + i * 13 * s, y - (36 - Math.abs(i) * 4) * s, 7 * s, 3.6 * s, i * 0.42, 0, Math.PI * 2);
      g.fill();
    }
    if (o.v === 1) {
      for (const [dx, dy] of [[-16, -38], [2, -46], [18, -36]]) {
        g.fillStyle = c2;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          g.beginPath();
          g.arc(x + dx * s + Math.cos(a) * 4.4 * s, y + dy * s + Math.sin(a) * 4.4 * s, 3.6 * s, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#ffd166';
        g.beginPath(); g.arc(x + dx * s, y + dy * s, 3 * s, 0, Math.PI * 2); g.fill();
      }
    }
    const grad = g.createLinearGradient(x - 20 * s, y, x + 20 * s, y);
    grad.addColorStop(0, shade(c, 0.62));
    grad.addColorStop(0.4, shade(c, 1.2));
    grad.addColorStop(1, shade(c, 0.66));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(x - 21 * s, y - 8 * s); g.lineTo(x + 21 * s, y - 8 * s);
    g.lineTo(x + 15 * s, y + 24 * s); g.lineTo(x - 15 * s, y + 24 * s);
    g.closePath(); g.fill();
    g.fillStyle = shade(c, 0.8);
    rr(g, x - 23 * s, y - 14 * s, 46 * s, 8 * s, 2.5 * s); g.fill();
  },

  bird(g, o) {
    const { x, y, s, c, c2 } = o;
    const f = o.flip ? -1 : 1;
    g.save();
    g.translate(x, y); g.scale(f * s, s);
    g.fillStyle = shade(c, 0.78);
    g.beginPath();
    g.moveTo(-13, 2); g.lineTo(-27, -5); g.lineTo(-24, 6); g.lineTo(-13, 8);
    g.closePath(); g.fill();
    const grad = g.createLinearGradient(0, -12, 0, 13);
    grad.addColorStop(0, shade(c, 1.3));
    grad.addColorStop(1, shade(c, 0.7));
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(0, 0, 17, 12, -0.18, 0, Math.PI * 2); g.fill();
    g.fillStyle = c2;
    g.beginPath(); g.ellipse(4, 5, 10, 7, -0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = shade(c, 0.85);
    g.beginPath(); g.ellipse(-3, -2, 10, 5.4, -0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = c;
    g.beginPath(); g.arc(14, -9, 8.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = c2;
    g.beginPath(); g.arc(14, -13.5, 5.4, Math.PI, Math.PI * 2); g.fill();
    g.fillStyle = '#ff9f1c';
    g.beginPath();
    g.moveTo(21, -10); g.lineTo(29, -7.4); g.lineTo(21, -5);
    g.closePath(); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(16, -10, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#14202b';
    g.beginPath(); g.arc(16.8, -10, 1.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 1.8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-2, 11); g.lineTo(-2, 17); g.stroke();
    g.beginPath(); g.moveTo(5, 11); g.lineTo(5, 17); g.stroke();
    g.restore();
  },

  kite(g, o) {
    const { x, y, s, c, c2 } = o;
    g.strokeStyle = 'rgba(30,40,60,0.55)'; g.lineWidth = 1.2 * s;
    g.beginPath();
    g.moveTo(x, y + 26 * s);
    g.bezierCurveTo(x - 14 * s, y + 52 * s, x + 12 * s, y + 74 * s, x - 4 * s, y + 104 * s);
    g.stroke();
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const bx = x + Math.sin(t * 5.2) * 10 * s - 2 * s;
      const by = y + (40 + t * 56) * s;
      g.fillStyle = i % 2 ? c2 : c;
      g.beginPath();
      g.moveTo(bx, by); g.lineTo(bx - 7 * s, by - 4 * s); g.lineTo(bx - 7 * s, by + 4 * s);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(bx, by); g.lineTo(bx + 7 * s, by - 4 * s); g.lineTo(bx + 7 * s, by + 4 * s);
      g.closePath(); g.fill();
    }
    const quads = [
      [c, [[0, -30], [20, 0], [0, 0]]],
      [c2, [[0, -30], [0, 0], [-20, 0]]],
      [shade(c, 0.7), [[0, 28], [20, 0], [0, 0]]],
      [shade(c2, 0.78), [[0, 28], [0, 0], [-20, 0]]],
    ];
    for (const [col, pts] of quads) {
      g.fillStyle = col;
      g.beginPath();
      pts.forEach(([dx, dy], i) => (i ? g.lineTo(x + dx * s, y + dy * s) : g.moveTo(x + dx * s, y + dy * s)));
      g.closePath(); g.fill();
    }
    g.strokeStyle = 'rgba(20,30,50,0.5)'; g.lineWidth = 1.4 * s;
    g.beginPath();
    g.moveTo(x, y - 30 * s); g.lineTo(x + 20 * s, y); g.lineTo(x, y + 28 * s); g.lineTo(x - 20 * s, y);
    g.closePath(); g.stroke();
  },

  wateringCan(g, o) {
    const { x, y, s, c, c2 } = o;
    g.strokeStyle = shade(c, 0.7); g.lineWidth = 4.6 * s; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + 14 * s, y - 8 * s);
    g.quadraticCurveTo(x + 34 * s, y - 22 * s, x + 38 * s, y - 2 * s);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 16 * s, y - 2 * s); g.lineTo(x - 36 * s, y - 18 * s);
    g.stroke();
    g.fillStyle = c2;
    g.beginPath(); g.ellipse(x - 39 * s, y - 20 * s, 7 * s, 4.6 * s, -0.7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(120,200,255,0.85)'; g.lineWidth = 1.7 * s;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(x - (42 + i * 2) * s, y - (14 - i * 1.6) * s);
      g.lineTo(x - (48 + i * 3) * s, y + (2 + i * 3) * s);
      g.stroke();
    }
    const grad = g.createLinearGradient(x - 20 * s, y, x + 20 * s, y);
    grad.addColorStop(0, shade(c, 0.6));
    grad.addColorStop(0.4, shade(c, 1.25));
    grad.addColorStop(1, shade(c, 0.66));
    g.fillStyle = grad;
    rr(g, x - 20 * s, y - 16 * s, 40 * s, 34 * s, 6 * s); g.fill();
    g.fillStyle = shade(c, 0.55);
    g.beginPath(); g.ellipse(x, y - 16 * s, 13 * s, 4 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.font = `bold ${11 * s}px Georgia, serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('✿', x, y + 2 * s);
  },

  sun(g, o) {
    const { x, y, s, c } = o;
    glow(g, x, y, 64 * s, c, 0.65);
    g.strokeStyle = c; g.lineWidth = 4 * s; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (o.v || 0) * 0.13;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * 30 * s, y + Math.sin(a) * 30 * s);
      g.lineTo(x + Math.cos(a) * 40 * s, y + Math.sin(a) * 40 * s);
      g.stroke();
    }
    const grad = g.createRadialGradient(x - 7 * s, y - 7 * s, 2, x, y, 28 * s);
    grad.addColorStop(0, '#fffbe8');
    grad.addColorStop(0.55, c);
    grad.addColorStop(1, shade(c, 0.78));
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, 27 * s, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a5a00'; g.lineWidth = 2.6 * s; g.lineCap = 'round';
    if (o.v === 3) {
      // sleepy sun: closed eyes, small round mouth — the garden difference
      for (const dx of [-8, 8]) {
        g.beginPath();
        g.arc(x + dx * s, y - 4 * s, 3.6 * s, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
      }
      g.beginPath(); g.arc(x, y + 8 * s, 3.4 * s, 0, Math.PI * 2); g.stroke();
    } else {
      g.fillStyle = '#8a5a00';
      g.beginPath(); g.arc(x - 8 * s, y - 3 * s, 2.6 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + 8 * s, y - 3 * s, 2.6 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x, y + 3 * s, 11 * s, 0.25, Math.PI - 0.25); g.stroke();
    }
    g.fillStyle = 'rgba(255,120,90,0.55)';
    g.beginPath(); g.arc(x - 15 * s, y + 6 * s, 4.6 * s, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 15 * s, y + 6 * s, 4.6 * s, 0, Math.PI * 2); g.fill();
  },

  cloud(g, o) {
    const { x, y, s, c } = o;
    g.fillStyle = c;
    for (const [dx, dy, r] of [[-26, 4, 16], [-8, -6, 21], [13, -4, 18], [28, 5, 13], [0, 7, 19]]) {
      g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(120,150,190,0.28)';
    g.beginPath(); g.ellipse(x, y + 13 * s, 34 * s, 7 * s, 0, 0, Math.PI * 2); g.fill();
  },

  butterfly(g, o) {
    const { x, y, s, c, c2 } = o;
    const flap = 0.72 + Math.sin((o.v || 0) * 1.7) * 0.24;
    g.save();
    g.translate(x, y); g.scale(s, s);
    for (const dir of [-1, 1]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(dir * 11 * flap, -7, 12 * flap, 8, dir * -0.55, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = c2;
      g.beginPath();
      g.ellipse(dir * 9 * flap, 6, 9.5 * flap, 6.4, dir * 0.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath(); g.arc(dir * 13 * flap, -8, 2.6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(dir * 8 * flap, 6, 1.9, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#2b1c3f';
    g.beginPath(); g.ellipse(0, 0, 3, 11, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b1c3f'; g.lineWidth = 1.3; g.lineCap = 'round';
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, -10);
      g.quadraticCurveTo(dir * 6, -18, dir * 10, -17);
      g.stroke();
      g.fillStyle = c;
      g.beginPath(); g.arc(dir * 10, -17, 2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
};
