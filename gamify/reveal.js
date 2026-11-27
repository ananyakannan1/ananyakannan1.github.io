/* The reveal: every hook this essay used on the reader, which ones they fell
   for, and a card to share. It re-renders whenever progress changes, so it is
   always current when the reader arrives. */

(function () {
  const G = window.G, S = G.S;
  const $ = s => document.querySelector(s);

  // Hooks that work on every reader, same text for all.
  const CORE = [
    ['Endowed progress', 'Your progress bar starts at 10% automatically, encouraging you to make more progress and finish.'],
    ['XP + Levels', 'Earning points for your reading helps you finish the piece, and getting a title feels fun, even if it doesn’t mean anything.'],
    ['Quest Map', 'Employs the Zeigarnik effect, where people recall unfinished tasks more than finished ones, increasing retention and drive to finish the essay.'],
    ['Save Files', 'The essay saved your progress— sunk cost fallacy encourages people to come back to the essay if they haven’t finished it.'],
    ['Easter Eggs', 'Showing how many easter eggs you collected vs. didn’t collect nudges you to go through the essay again to find them all.']
  ];
  // Hooks that depend on what the reader did. `you` is the reader's own line (or '').
  function others() {
    const nBadges = Object.keys(S.badges).length, nest = S.games.nest;
    return [
      { name: 'Notifications', hit: nBadges > 0, txt: `You clicked <b>${nBadges}</b> out of ${G.BADGE_TOTAL}. Most of them were not relevant to the text, but 2 of them were easter eggs; opening a secret room or unlocking cheat codes. This is an example of a variable-reward schedule— the unpredictability of what you get in a notification makes you more likely to click on every single one.`, you: '' },
      { name: 'Mystery rewards', hit: nBadges > 0, txt: 'Each notification pays random amounts of XP, further enhancing the variable rewards.', you: '' },
      { name: 'Supernormal stimuli game', hit: !!nest, txt: 'The game encourages you to play again and go back to your own egg, to unlock the little birds that fly along with you in the game.',
        you: nest ? (nest.lastHatched ? `You tapped <b>${nest.fake}</b> shiny eggs and went back to your own egg <b>${nest.real}</b> times, unlocking the little family!` : `You tapped <b>${nest.fake}</b> shiny eggs and went back to your own egg <b>${nest.real}</b> times. The egg went cold, and you didn’t make any bird friends :(`) : 'You skipped the nest completely, and didn’t make any bird friends :(' },
      { name: 'Word Hunt', hit: S.hunt > 0, txt: 'Doing the word hunt makes you look for key words throughout the essay, increasing your retention. Entering Goodhart into the game nukes it, further illustrating the point made in the essay!',
        you: S.hunt ? `You found <b>${S.hunt}</b> of 5 hidden keys.` : 'You didn’t start the word hunt.' },
      { name: 'Grey Dot', hit: !!S.eggs.dot, txt: 'A pixel in the first paragraph opens a secret room with a mini-game.', you: S.eggs.dot ? 'You found the secret room!' : '' },
      { name: 'The Cheat Code', hit: !!S.eggs.konami, txt: 'There’s a little Konami code easter egg on the classroom which unlocks an Arcade mode, hidden in one of the notifications.', you: '' }
    ];
  }
  // "Fell for" = the five core hooks plus every other hook the reader engaged with.
  function counts(os) {
    return { total: CORE.length + os.length, found: G.eggCount(), fell: CORE.length + os.filter(o => o.hit).length };
  }
  // The most XP the essay can pay, counted from the page and this reader's notification prizes.
  function maxXp() {
    const flags = document.querySelectorAll('.ch:not(#reveal):not([data-ch="0"])').length;
    const terms = new Set([...document.querySelectorAll('#essay .term[data-term]')].map(t => t.dataset.term)).size;
    const games = document.querySelectorAll('[data-game]').length;
    const read = 10 + 20 * flags + 50;
    const play = 3 * terms + 5 * document.querySelectorAll('.fnref').length + (S.noteAmt || []).reduce((a, b) => a + b, 0) + 40 * games + 50 * 4 + 75;
    return read + play;
  }

  function render() {
    const body = $('#revealBody'); if (!body) return;
    const os = others(), c = counts(os);
    const card = (name, txt, you) => `<div class="hook" style="border-left:5px solid var(--l-gold)"><span class="hook-name">${name}</span>${txt}${you ? `<span class="hook-you">${you}</span>` : ''}</div>`;

    body.innerHTML = `
      <h2 style="border-top:0;margin-top:10px">This essay used ${c.total} hooks on you!</h2>
      <p>Here’s a list, see if some, most or all of them worked on you!</p>
      <div class="hooks">
        <div class="hgroup">${CORE.map(([n, t]) => card(n, t)).join('')}</div>
        <div class="hgroup"><h4 style="color:var(--l-gold)">Other hooks</h4>${os.map(o => card(o.name, o.txt, o.you)).join('')}</div>
      </div>

      <h2>XP Breakdown: Where your earnings came from</h2>
      <p>You earned <b style="color:var(--l-gold)">${S.xp} XP</b>. You could have gotten <b>${maxXp()}</b> total! <b style="color:var(--l-gold)">${S.xpRead} XP</b> came from reading the essay, while <b style="color:var(--l-red)">${S.xp - S.xpRead} XP</b> came from the games, notifications and secrets. Like most games do, this essay rewards you more for farming XP than actually understanding the essay.</p>

      <h2>Your card</h2>
      <div class="card-holo"><canvas id="endCard" width="1080" height="1920" role="img" aria-label="Your Gamified player card"></canvas></div>
      <div class="btn-row" style="justify-content:center">
        <a class="btn pink" id="shareX" target="_blank" rel="noopener">Share on X</a>
        <button class="btn alt" id="saveCard">Save image</button>
      </div>`;

    $('#saveCard').onclick = () => {
      const a = document.createElement('a');
      a.download = 'gamified-card.png';
      a.href = $('#endCard').toDataURL('image/png');
      a.click();
    };
    const text = `woah i fell for ${c.fell} hooks`;
    $('#shareX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent('https://ananya.ink/gamify');
    drawCard(c);
  }

  /* ===== The share card: drawn on a 1080x1920 canvas so Save image matches the page ===== */
  // foil colours follow the reader's time of day, taken from Pixel Classroom's skies
  const FOIL = {
    sunrise: [['#f9b9c2', '#dc86b0', '#a566ac', '#ffd4c4', '#6b5294'], '#1e1838'],
    morning: [['#7fb3f2', '#dcf0f5', '#6fd3e8', '#ffffff', '#3d8ed6'], '#0f1a3a'],
    day: [['#77b5e8', '#fffce8', '#a6d3f0', '#ffffff', '#2d7ed2'], '#0f1a3a'],
    afternoon: [['#ffcb8c', '#f29a6c', '#c06c95', '#ffe6a8', '#7a56a0'], '#1d1236'],
    dusk: [['#ee8ca6', '#c56a94', '#8e4c88', '#f4accb', '#5d3a86'], '#160f33'],
    night: [['#4f60ae', '#30418c', '#fdf8e4', '#8fd4a8', '#253274'], '#0c1134'],
    space: [['#7a2f8e', '#b03a78', '#2d2f8a', '#efe6ff', '#8a2f6e'], '#0b0820']
  };
  const EGG_NAMES = { nest: 'Nest', teacher: 'Teacher', hijack: 'Hijack', spellbook: 'Spells', dot: 'Secret room', konami: 'Cheat code', goodhart: 'Exploiter' };
  // where every point came from; notifications take the remainder so the parts always sum to the total
  function xpSources() {
    const g = S.got, ks = Object.keys(g), n = p => ks.filter(k => k.startsWith(p)).length;
    const read = S.xpRead, games = 40 * n('game:'), gloss = 3 * n('term:') + 5 * n('fn:'), keys = 10 * n('hunt:');
    const secrets = (g['egg:dot'] ? 50 : 0) + (g['egg:konami'] ? 50 : 0) + (g['egg:goodhart'] ? 75 : 0) + (g.lock ? 50 : 0);
    const notes = Math.max(0, S.xp - read - games - gloss - keys - secrets);
    return [['Reading', read, '#f2c14e'], ['Mini games', games, '#ff6ba3'], ['Secrets', secrets, '#6fd3e8'], ['Keys', keys, '#8fd4a8'], ['Notifications', notes, '#c78ff2'], ['Glossary', gloss, '#7fb3f2']];
  }
  const imgCache = {};
  function loadImg(src) {
    if (!imgCache[src]) imgCache[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    return imgCache[src];
  }

  function drawCard(c) {
    const cv = $('#endCard'); if (!cv) return;
    const x = cv.getContext('2d'), W = 1080, H = 1920;
    const time = S.look.place === 'space' ? 'space' : S.look.time, [foil, inner] = FOIL[time] || FOIL.dusk;
    const holo = cv.parentElement; foil.forEach((col, i) => holo.style.setProperty('--h' + (i + 1), col));
    const fonts = ['20px Silkscreen', 'bold 20px Silkscreen', '20px "Jersey 10"'].map(f => document.fonts ? document.fonts.load(f) : 0);
    Promise.all([loadImg(G.sceneUrl()), ...fonts]).then(([bg]) => paint(bg), () => paint(null));

    function paint(bg) {
      x.imageSmoothingEnabled = false;
      x.clearRect(0, 0, W, H);
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
      const box = (X, Y, w, h, f) => { x.fillStyle = f; x.fillRect(X, Y, w, h); };
      const txt = (t, X, Y, font, col, align = 'left') => { x.font = font; x.fillStyle = col; x.textAlign = align; x.fillText(t, X, Y); };
      const sprite = (name, X, Y, sc, sil) => (ART[name] || []).forEach((row, r) => [...row].forEach((ch, k) => { if (PAL[ch]) box(X + k * sc, Y + r * sc, sc, sc, sil || PAL[ch]); }));
      const spriteW = name => ART[name][0].length;
      const PX = '"Silkscreen", monospace', NUM = '"Jersey 10", monospace';

      // foil frame and inner panel
      const fg = x.createConicGradient ? x.createConicGradient(0, W / 2, H / 2) : null;
      if (fg) { [...foil, foil[0]].forEach((col, i, a) => fg.addColorStop(i / (a.length - 1), col)); }
      rr(0, 0, W, H, 43); x.fillStyle = fg || foil[0]; x.fill();
      rr(26, 26, W - 52, H - 52, 30); x.fillStyle = inner; x.fill();

      const L = 66, R = W - 66, CW = R - L;
      const lvls = G.TITLES, title = G.titleFor();
      let cur = 0; lvls.forEach(([min], i) => { if (S.xp >= min) cur = i; });

      // name
      txt(title.toUpperCase(), L, 132, `bold 60px ${PX}`, '#ffe08a');

      // scene: background, rays, sparkles, the reader, and the bird family if hatched
      const SY = 168, SH = 440;
      x.save(); rr(L, SY, CW, SH, 22); x.clip();
      if (bg) { const sc = SH / bg.height, w = bg.width * sc; x.drawImage(bg, L + (CW - w) / 2, SY, w, SH); } else box(L, SY, CW, SH, '#3d2a6c');
      const ax = L + CW / 2, ay = SY + SH * .9;
      x.globalAlpha = .16; x.fillStyle = '#fff0c8';
      for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = a0 + .12; x.beginPath(); x.moveTo(ax, ay - 70); x.lineTo(ax + Math.cos(a0) * 900, ay - 70 + Math.sin(a0) * 900); x.lineTo(ax + Math.cos(a1) * 900, ay - 70 + Math.sin(a1) * 900); x.fill(); }
      x.globalAlpha = 1;
      const glow = x.createRadialGradient(ax, ay - 70, 10, ax, ay - 70, 150); glow.addColorStop(0, 'rgba(255,240,200,.75)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
      x.fillStyle = glow; x.fillRect(ax - 160, ay - 230, 320, 320);
      const star = (sx, sy, s) => { x.fillStyle = '#fff6dc'; x.beginPath(); x.moveTo(sx, sy - s); x.lineTo(sx + s * .25, sy - s * .25); x.lineTo(sx + s, sy); x.lineTo(sx + s * .25, sy + s * .25); x.lineTo(sx, sy + s); x.lineTo(sx - s * .25, sy + s * .25); x.lineTo(sx - s, sy); x.lineTo(sx - s * .25, sy - s * .25); x.fill(); };
      [[.12, .2], [.3, .1], [.7, .14], [.88, .3], [.2, .5], [.8, .55]].forEach(([fx, fy], i) => star(L + CW * fx, SY + SH * fy, 9 + (i % 3) * 4));
      const aS = 22; sprite('avatar', ax - spriteW('avatar') * aS / 2, ay - ART.avatar.length * aS, aS);
      const nest = S.games.nest;
      if (nest && nest.hatched) {
        sprite('bird', L + CW * .08, SY + SH * .14, 9);
        sprite('mate', L + CW * .78, SY + SH * .22, 9);
        sprite('chick', ax + 110, ay - ART.chick.length * 8, 8);
      }
      x.restore();
      rr(L, SY, CW, SH, 22); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke();

      // level arrows, left to right
      const AY = 638, AH = 96, gap = 6, aw = (CW - gap * 4) / 5;
      lvls.forEach(([min, name], i) => {
        const X = L + i * (aw + gap), n = aw * .12;
        x.beginPath(); x.moveTo(X, AY); x.lineTo(X + aw - n, AY); x.lineTo(X + aw, AY + AH / 2); x.lineTo(X + aw - n, AY + AH); x.lineTo(X, AY + AH); x.lineTo(X + n, AY + AH / 2); x.closePath();
        if (i === cur) { const gg = x.createLinearGradient(0, AY, 0, AY + AH); gg.addColorStop(0, '#ffe08a'); gg.addColorStop(1, '#f2c14e'); x.fillStyle = gg; }
        else x.fillStyle = i < cur ? '#2a2259' : '#120c2c';
        x.fill();
        const col = i === cur ? '#2a1d3a' : i < cur ? '#cfc3e8' : '#6c62a0';
        const label = name.toUpperCase(), fs = label.length > 9 ? 15 : 18;
        txt(label, X + aw / 2, AY + 42, `${fs}px ${PX}`, col, 'center');
        txt(String(min), X + aw / 2, AY + 78, `34px ${NUM}`, col, 'center');
      });

      // XP panel: total, bar and breakdown in one box, sharing colours
      const src = xpSources(), MAX = maxXp(), next = lvls[cur + 1];
      const PY = 776, PH = 400;
      x.lineWidth = 5; x.strokeStyle = '#3a2f7a'; x.strokeRect(L, PY, CW, PH); box(L + 2, PY + 2, CW - 4, PH - 4, '#110b29');
      box(L + 22, PY - 14, 56, 28, inner); txt('XP', L + 50, PY + 9, `20px ${PX}`, '#ffe08a', 'center');
      txt(String(S.xp), L + 28, PY + 112, `120px ${NUM}`, '#ffe08a');
      x.font = `120px ${NUM}`; const nw = x.measureText(String(S.xp)).width;
      txt('XP EARNED', L + 48 + nw, PY + 70, `21px ${PX}`, '#958ab8');
      txt(`OF ${MAX} POSSIBLE`, L + 48 + nw, PY + 100, `21px ${PX}`, '#958ab8');
      const BY = PY + 140, BH = 46, BW = CW - 56, BX = L + 28;
      box(BX, BY, BW, BH, '#1d1645');
      x.save(); x.beginPath(); x.rect(BX, BY, BW, BH); x.clip(); x.strokeStyle = '#120d2e'; x.lineWidth = 10;
      for (let i = -BH; i < BW; i += 22) { x.beginPath(); x.moveTo(BX + i, BY + BH); x.lineTo(BX + i + BH, BY); x.stroke(); }
      x.restore();
      let bx = BX; src.forEach(([, v, col]) => { const w = BW * v / MAX; box(bx, BY, w, BH, col); box(bx, BY, w, 9, 'rgba(255,255,255,.35)'); bx += w; });
      x.lineWidth = 5; x.strokeStyle = '#3a2f7a'; x.strokeRect(BX, BY, BW, BH);
      txt(`${MAX - S.xp} LEFT ON THE TABLE`, BX, BY + 80, `19px ${PX}`, '#958ab8');
      txt(next ? `${next[0] - S.xp} TO ${next[1].toUpperCase()}` : 'TOP LEVEL', BX + BW, BY + 80, `19px ${PX}`, '#958ab8', 'right');
      x.setLineDash([12, 8]); x.strokeStyle = '#3a2f7a'; x.lineWidth = 4; x.beginPath(); x.moveTo(BX, BY + 104); x.lineTo(BX + BW, BY + 104); x.stroke(); x.setLineDash([]);
      src.forEach(([name, v, col], i) => {
        const cx = BX + (i % 2) * (BW / 2 + 18), cy = BY + 146 + Math.floor(i / 2) * 50, cw = BW / 2 - 18;
        box(cx, cy - 20, 22, 22, col);
        txt(name.toUpperCase(), cx + 38, cy, `21px ${PX}`, '#cfc3e8');
        txt(String(v), cx + cw, cy + 4, `42px ${NUM}`, '#f5ecfa', 'right');
      });

      // fact tiles with icons
      const nB = Object.keys(S.badges).length;
      const facts = [['bell', 'Notifications', `${nB} of ${G.BADGE_TOTAL}`], ['key', 'Word hunt keys', `${S.hunt} of 5`], ['chick', 'Real egg', nest ? (nest.lastHatched || nest.hatched ? 'Hatched' : 'Went cold') : 'Not found'], ['chestOpen', 'Easter eggs', `${G.eggCount()} of ${G.EGGS.length}`]];
      const FY = 1206, FH = 72, FG = 10;
      facts.forEach(([ic, name, val], i) => {
        const Y = FY + i * (FH + FG);
        box(L, Y, CW, FH, '#1d1645'); box(L, Y, 9, FH, '#f2c14e');
        box(L + 20, Y + 8, 56, 56, '#110b29');
        const sw = spriteW(ic), sh = ART[ic].length, s2 = Math.floor(44 / Math.max(sw, sh));
        sprite(ic, L + 48 - sw * s2 / 2, Y + 36 - sh * s2 / 2, s2);
        txt(name.toUpperCase(), L + 98, Y + 45, `22px ${PX}`, '#cfc3e8');
        txt(val, R - 24, Y + 52, `46px ${NUM}`, '#f5ecfa', 'right');
      });

      // how hooked are you?
      const HY = 1568;
      txt('HOW HOOKED ARE YOU?', L, HY, `21px ${PX}`, '#cfc3e8');
      txt(`${c.fell} of ${c.total} hooks fallen for`, R, HY + 2, `40px ${NUM}`, '#ff6ba3', 'right');
      const MY = HY + 22, MH = 34;
      const mg = x.createLinearGradient(L, 0, R, 0); mg.addColorStop(0, '#6fd3e8'); mg.addColorStop(.5, '#c78ff2'); mg.addColorStop(1, '#ff6ba3');
      box(L - 5, MY - 5, CW + 10, MH + 10, '#3a2f7a'); box(L, MY, CW, MH, mg);
      const mx = L + CW * c.fell / c.total;
      box(mx - 15, MY - 18, 30, MH + 36, '#110b29'); box(mx - 10, MY - 13, 20, MH + 26, '#ffffff');
      txt('HOOK-PROOF', L, MY + MH + 40, `18px ${PX}`, '#958ab8');
      txt('TEMPTED', L + CW / 2, MY + MH + 40, `18px ${PX}`, '#958ab8', 'center');
      txt('HOOKED', R, MY + MH + 40, `18px ${PX}`, '#958ab8', 'right');

      // the seven eggs along the bottom
      const EY = 1694, EH = 146, eg = 10, ew = (CW - eg * 6) / 7;
      G.STAMPS.forEach(([id, , a], i) => {
        const X = L + i * (ew + eg), got = !!S.stamps[id];
        if (got) { const gg = x.createRadialGradient(X + ew / 2, EY + 60, 4, X + ew / 2, EY + 60, ew); gg.addColorStop(0, '#4a3590'); gg.addColorStop(1, '#241a52'); x.fillStyle = gg; x.fillRect(X, EY, ew, EH); }
        else box(X, EY, ew, EH, '#110b29');
        x.lineWidth = 5; x.strokeStyle = got ? '#f2c14e' : '#2a2259'; x.strokeRect(X, EY, ew, EH);
        const sw = spriteW(a), sh = ART[a].length, s2 = Math.floor(ew * .62 / Math.max(sw, sh));
        sprite(a, X + ew / 2 - sw * s2 / 2, EY + 60 - sh * s2 / 2, s2, got ? null : '#2a2259');
        const nm = got ? EGG_NAMES[id].toUpperCase() : '???';
        txt(nm, X + ew / 2, EY + EH - 18, `${nm.length > 8 ? 12 : 14}px ${PX}`, got ? '#ffe08a' : '#4a4180', 'center');
      });

      txt('ANANYA.INK/GAMIFY', W / 2, 1878, `22px ${PX}`, 'rgba(245,236,250,.55)', 'center');
    }
  }

  let pending = null;
  G.onChange(() => { clearTimeout(pending); pending = setTimeout(render, 150); });
  render();
})();
