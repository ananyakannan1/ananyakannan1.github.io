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
      <canvas id="endCard" width="600" height="800" style="width:min(100%,360px);display:block;margin:6px auto 14px"></canvas>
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

  /* The shareable card, drawn on a canvas so it can be saved as a PNG. */
  function drawCard(c) {
    const cv = $('#endCard'); if (!cv) return;
    const x = cv.getContext('2d');
    x.imageSmoothingEnabled = false;
    const box = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
    const sprite = (name, ox, oy, sc) => {
      ART[name].forEach((row, r) => [...row].forEach((ch, k) => { if (PAL[ch]) box(ox + k * sc, oy + r * sc, sc, sc, PAL[ch]); }));
    };
    const draw = () => {
      box(0, 0, 600, 800, '#ff6ba3'); box(8, 8, 584, 784, '#110c28'); box(14, 14, 572, 772, '#1d1740');
      box(14, 14, 572, 6, '#2a2259');
      // stepped sky header
      ['#1b1442', '#241a52', '#2f2160', '#3d2a6c', '#553578', '#74437f', '#9a5486', '#c26a8c'].forEach((col, i) => box(30, 34 + i * 22, 540, 22, col));
      const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(5);
      for (let i = 0; i < 40; i++) box(30 + Math.floor(rnd() * 540), 34 + Math.floor(rnd() * 100), 4, 4, '#fbeaf1');
      const nest = S.games.nest;
      if (nest && nest.hatched) sprite('chick', 250, 90, 12); else sprite(nest ? 'crackedEgg' : 'realEgg', 258, 92, 12);
      x.textAlign = 'center';
      x.fillStyle = '#ff6ba3'; x.font = '20px Silkscreen'; x.fillText('GAMIFIED', 300, 240);
      x.fillStyle = '#cfc3e8'; x.font = '19px DotGothic16'; x.fillText('gamification is the future of education', 300, 272);
      x.fillStyle = '#f2c14e'; x.font = '50px Silkscreen'; x.fillText(G.titleFor().toUpperCase(), 300, 352);
      x.fillStyle = '#f5ecfa'; x.font = '44px "Jersey 10"'; x.fillText(S.xp + ' XP', 300, 410);
      const stat = (label, val, col, y) => {
        box(70, y, 460, 64, '#0f0b24'); box(70, y, 460, 4, '#171234');
        x.textAlign = 'left'; x.fillStyle = '#cfc3e8'; x.font = '22px DotGothic16'; x.fillText(label, 92, y + 42);
        x.textAlign = 'right'; x.fillStyle = col; x.font = '44px "Jersey 10"'; x.fillText(val, 508, y + 46);
      };
      stat('hooks used on me', c.total, '#f2c14e', 446);
      stat('hooks I fell for', c.fell, '#ff5a6e', 522);
      stat('eggs I found', c.found + ' / ' + G.EGGS.length, '#8fd4a8', 598);
      x.textAlign = 'center'; x.fillStyle = '#958ab8'; x.font = '18px Silkscreen'; x.fillText('HOW MANY WILL YOU CATCH?', 300, 712);
      x.fillStyle = '#f2c14e'; x.font = '24px Silkscreen'; x.fillText('ananya.ink/gamify', 300, 750);
    };
    if (document.fonts && document.fonts.load) {
      Promise.all(['20px Silkscreen', '20px DotGothic16', '20px "Jersey 10"'].map(f => document.fonts.load(f))).then(draw, draw);
    } else draw();
  }

  let pending = null;
  G.onChange(() => { clearTimeout(pending); pending = setTimeout(render, 150); });
  render();
})();
