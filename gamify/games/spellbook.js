/* FLASHCARDS vs SPELLBOOK. Version A puts rewards on top of the learning:
   answer a vocab card, get coins. Version B bakes the learning into the
   mechanic: type any word from the essay to cast, and the fancier the word,
   the bigger the spell. Each word works once. And one word breaks the game
   entirely: GOODHART. */

window.GAMES = window.GAMES || {};
window.GAMES.spellbook = function (el, G) {
  // Version A: five highlighted words from the essay, with short glossary meanings.
  const DEFS = {
    sisyphean: 'endless and futile',
    teleological: 'goal-directed',
    milieu: 'a social or intellectual environment',
    bespoke: 'custom-made for one person',
    neuroplastic: 'able to rewire itself'
  };
  const CARDS = [
    ['sisyphean', ['goal-directed', 'endless and futile', 'custom-made for one person', 'able to rewire itself']],
    ['teleological', ['goal-directed', 'a social or intellectual environment', 'endless and futile', 'custom-made for one person']],
    ['milieu', ['able to rewire itself', 'custom-made for one person', 'a social or intellectual environment', 'goal-directed']],
    ['bespoke', ['endless and futile', 'custom-made for one person', 'able to rewire itself', 'a social or intellectual environment']],
    ['neuroplastic', ['a social or intellectual environment', 'goal-directed', 'endless and futile', 'able to rewire itself']]
  ];

  // Version B: the spellbook is the essay itself.
  const HP = 250;
  const ARCANE = new Set(['teleological', 'sisyphean', 'neuroplastic', 'dopaminergic', 'macromolecular']);
  const DMG = { rare: 30, arcane: 45, legendary: 60 };
  const norm = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z]/g, '');
  let WORDS = null, TERMS = null;
  function readEssay() {
    WORDS = new Set(); TERMS = {};
    document.querySelectorAll('#essay h1, #essay section.ch h2, #essay section.ch p, #essay section.ch li').forEach(n => {
      if (n.closest('.game')) return;
      n.textContent.toLowerCase().replace(/['’]/g, '').split(/[^a-z-]+/).forEach(tok => {
        if (!tok) return;
        WORDS.add(tok.replace(/-/g, ''));
        tok.split('-').forEach(p => p && WORDS.add(p));
      });
    });
    document.querySelectorAll('#essay .term[data-term]').forEach(t => {
      const k = norm(t.dataset.term);
      TERMS[k] = /[\s-]/.test(t.dataset.term) ? 'legendary' : ARCANE.has(k) ? 'arcane' : 'rare';
    });
  }
  const plain = w => w.length <= 3 ? 1 : w.length <= 5 ? 4 : w.length <= 8 ? 8 : w.length <= 11 ? 14 : 20;

  let gen = 0;
  const body = G.shell(el, 'Flashcards vs. Spellbook', 'two games, one skill', '#6fd3e8', () => intro());
  const sub = el.querySelector('.gm-sub');
  let coins, ci, hp, used, casts;

  /* ---------- A: flashcards with coins on top ---------- */
  function flash() {
    gen++;
    coins = 0; ci = 0;
    sub.textContent = 'version A · flashcards';
    card();
  }
  function card() {
    const [w, opts] = CARDS[ci], def = DEFS[w];
    body.innerHTML = `<div class="sb-tabs"><span class="on">A · FLASHCARDS</span><span>B · SPELLBOOK</span></div>
      <div class="sb-part">PART 1 OF 2 · THE USUAL VERSION: pick the right meaning, earn coins</div>
      <div class="sb-flash">
        <div class="sb-coins">${coinSvg()} <b class="num">${coins}</b> coins</div>
        <div class="sb-card"><div class="sb-cn">card ${ci + 1} of ${CARDS.length} · from the essay</div><div class="sb-word">${w}</div></div>
        <div class="hj-opts">${opts.map(o => `<button class="hj-opt" data-o="${o}">${o}</button>`).join('')}</div>
      </div>`;
    body.querySelectorAll('.hj-opt').forEach(b => b.onclick = e => {
      body.querySelectorAll('.hj-opt').forEach(x => { x.disabled = true; if (x.dataset.o === def) x.classList.add('right'); });
      if (b.dataset.o === def) { coins += 10; G.blip([988, 1319], .05); G.confetti(e.clientX, e.clientY, 8); }
      else { b.classList.add('wrong'); G.blip([220], .08); }
      const g = gen;
      setTimeout(() => { if (g !== gen) return; ci++; ci < CARDS.length ? card() : flashEnd(); }, 700);
    });
  }
  function flashEnd() {
    body.innerHTML = `<div class="sb-tabs"><span class="on">A · FLASHCARDS</span><span>B · SPELLBOOK</span></div>
      <div class="sb-done"><div>${coinSvg()} <b class="num">${coins}</b> coins</div></div>
      <p class="gm-out">You earned ${coins} coins. Coins buy nothing. The words were the chore and the coins were the bribe. This is how most ed-tech works.</p>
      <div class="btn-row"><button class="btn" data-b>Now try version B →</button></div>`;
    body.querySelector('[data-b]').onclick = spell;
  }
  function coinSvg() { return `<svg class="px" viewBox="0 0 6 6" style="width:16px;display:inline;vertical-align:-2px">${R(1, 0, 4, 6, '#f2c14e')}${R(0, 1, 6, 4, '#f2c14e')}${R(2, 1, 2, 4, '#ffe08a')}</svg>`; }

  /* ---------- B: the spellbook ---------- */
  function spell() {
    gen++;
    readEssay();
    hp = HP; used = new Set(); casts = [];
    sub.textContent = 'version B · spellbook';
    body.innerHTML = `<div class="sb-tabs"><span>A · FLASHCARDS</span><span class="on">B · SPELLBOOK</span></div>
      <div class="sb-part">PART 2 OF 2 · THE GOOD VERSION</div>
      <ol class="sb-steps">
        <li>Type <b>any word from this essay</b> and press <b>Cast</b>. Yes, any word. Even “the”.</li>
        <li>Longer words hit harder, and the highlighted words hit hardest. Each word works once.</li>
        <li>Knock the slime’s ${HP} health down to zero to win.</li>
      </ol>
      <div class="sb-rules">
        <div><b style="color:var(--blue)">1–20</b>any essay word</div>
        <div><b style="color:var(--green)">30</b>highlighted words</div>
        <div><b style="color:var(--violet)">45</b>the fanciest highlighted words</div>
        <div><b style="color:var(--gold)">60</b>highlighted phrases</div>
      </div>
      <div class="sb-hp"><span>SLIME OF BOREDOM</span><div class="bar"><div class="bar-fill"></div></div><span class="num sb-hpn">${hp}/${HP}</span></div>
      <div class="gm-stage sb-stage">
        <svg viewBox="0 0 160 64" shape-rendering="crispEdges">${R(0, 0, 160, 64, '#1b1442')}${R(0, 50, 160, 14, '#2f5248')}${R(0, 50, 160, 2, '#3f7a5c')}
          <g transform="translate(18,34) scale(1.6)">${rects(ART.wizard, PAL)}</g>
          <g class="sb-slime" transform="translate(98,22) scale(2)">${rects(ART.slime, PAL)}</g></svg>
        <div class="sb-bolt"></div><div class="sb-dmg"></div>
      </div>
      <div class="sb-msg" aria-live="polite">Scroll up for ammo. Every word up there counts.</div>
      <form class="sb-cast"><input class="namebox" maxlength="50" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="any word from the essay…" aria-label="Spell word"><button class="btn">Cast</button></form>
      <div class="sb-log"></div>`;
    hpBar();
    const f = body.querySelector('.sb-cast'), inp = f.querySelector('input');
    f.onsubmit = e => { e.preventDefault(); cast(inp.value); inp.value = ''; inp.focus(); };
    // On phones the keyboard covers half the screen: bring the health bar,
    // slime and input up together so the hit is visible while typing.
    inp.addEventListener('focus', () => {
      if (matchMedia('(max-width: 640px)').matches) setTimeout(() => { const h = body.querySelector('.sb-hp'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350);
    });
  }
  function hpBar() {
    body.querySelector('.sb-hp .bar-fill').style.width = Math.max(0, hp / HP * 100) + '%';
    body.querySelector('.sb-hpn').textContent = Math.max(0, hp) + '/' + HP;
  }
  function say(html, fizz) {
    const m = body.querySelector('.sb-msg'); if (m) { m.innerHTML = html; m.classList.toggle('fizz', !!fizz); }
    if (fizz) body.querySelector('.sb-log').insertAdjacentHTML('afterbegin', `<div class="sb-fizz">${html}</div>`);
  }
  function cast(raw) {
    const w = norm(raw);
    if (!w || hp <= 0) return;
    if (w.startsWith('goodhart')) return nuke(w);
    if (used.has(w)) return say(`<i>${w}</i> fizzles. You already used it.`, true);
    let dmg, label;
    if (TERMS[w]) { label = TERMS[w]; dmg = DMG[label] + Math.floor(Math.random() * 6); }
    else if (WORDS.has(w)) { label = 'common'; dmg = plain(w); }
    else return say(`<i>${w}</i> fizzles. That word isn’t in the essay.`, true);
    used.add(w); casts.push([w, label, dmg]);
    hp -= dmg;
    const g = gen;
    const bolt = body.querySelector('.sb-bolt'), num = body.querySelector('.sb-dmg'), sl = body.querySelector('.sb-slime');
    bolt.className = 'sb-bolt go ' + label; void bolt.offsetWidth;
    setTimeout(() => {
      if (g !== gen) return;
      num.className = 'sb-dmg ' + label; num.textContent = '-' + dmg + (label !== 'common' ? ' ' + label.toUpperCase() : '');
      void num.offsetWidth; num.classList.add('pop');
      sl.classList.add('hit'); setTimeout(() => sl.classList.remove('hit'), 250);
      G.blip(label === 'common' ? [330] : label === 'rare' ? [523, 784] : label === 'arcane' ? [523, 784, 1047] : [392, 523, 784, 1047, 1319], .06);
      hpBar();
      const quip = dmg === 1 ? ' The slime barely notices.' : '';
      say(`<i>${w}</i> hits for ${dmg}.${quip}`);
      body.querySelector('.sb-log').insertAdjacentHTML('afterbegin', `<div><i>${w}</i> · ${label} · ${dmg}</div>`);
      if (hp <= 0) win();
    }, 380);
  }

  /* ---------- GOODHART: the word that breaks the game ---------- */
  function nuke(w) {
    const g = gen, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gm = el.querySelector('.gm'), stage = body.querySelector('.sb-stage'), sl = body.querySelector('.sb-slime');
    const f = body.querySelector('.sb-cast'); if (f) f.querySelectorAll('input, button').forEach(x => x.disabled = true);
    casts.push([w, 'EXPLOIT', Infinity]); hp = 0;
    say('<b>GOODHART</b>…', false);
    // 1. charge: everything goes quiet and the stage dims
    stage.classList.add('sb-charge');
    G.blip([196, 247, 294, 392, 494, 587, 784, 988, 1175, 1568], .045);
    setTimeout(() => {
      if (g !== gen) return;
      // 2. impact: flash, boom, quake, slime bursts
      stage.classList.remove('sb-charge');
      G.boom && G.boom();
      if (!calm) {
        const fl = document.createElement('div'); fl.className = 'nuke-flash'; document.body.appendChild(fl);
        setTimeout(() => fl.remove(), 900);
        document.getElementById('essay').classList.add('quake');
        setTimeout(() => document.getElementById('essay').classList.remove('quake'), 700);
        gm.classList.add('sb-glitch'); setTimeout(() => gm.classList.remove('sb-glitch'), 900);
        burst(stage, sl);
      }
      sl.style.visibility = 'hidden';
      const num = body.querySelector('.sb-dmg');
      num.className = 'sb-dmg EXPLOIT nuke'; num.textContent = '∞ EXPLOIT'; void num.offsetWidth; num.classList.add('pop');
      body.querySelector('.sb-hp .bar-fill').style.width = '0%';
      body.querySelector('.sb-hp').classList.add('broken');
      body.querySelector('.sb-hpn').textContent = '-∞/' + HP;
      body.querySelector('.sb-log').insertAdjacentHTML('afterbegin', `<div><i>${w}</i> · EXPLOIT · ∞</div>`);
      say('<b>The rules no longer apply.</b>');
      // 3. the scoring rules get crossed out, one by one
      body.querySelectorAll('.sb-rules div').forEach((d, i) => setTimeout(() => { if (g === gen) { d.classList.add('void'); G.blip([140 - i * 15], .06); } }, 350 + i * 180));
    }, 650);
    setTimeout(() => { if (g === gen) exploit(); }, 2300);
  }
  function burst(stage, sl) {
    const sr = stage.getBoundingClientRect(), r = sl.getBoundingClientRect();
    const fills = [...sl.querySelectorAll('rect')].map(x => x.getAttribute('fill')).filter(Boolean);
    const cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
    for (let i = 0; i < 42; i++) {
      const p = document.createElement('i'); p.className = 'sb-bit';
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * Math.max(120, sr.width * .5);
      const s = 4 + Math.floor(Math.random() * 3) * 3;
      p.style.cssText = `left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;background:${fills[i % fills.length] || '#7fd18b'};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 30}px;animation-delay:${Math.random() * 60}ms`;
      stage.appendChild(p);
      setTimeout(() => p.remove(), 1300);
    }
  }
  function exploit() {
    const first = !G.S.eggs.goodhart;
    G.S.eggs.goodhart = 1;
    if (first) { G.award('egg:goodhart', 75, 'EXPLOITER'); G.stamp('goodhart'); }
    G.confetti(innerWidth / 2, innerHeight / 2, 70);
    setTimeout(() => {
      G.modal(`<h3>Achievement: Exploiter</h3>
        <p>You found the one word that one-shots the boss, and you used it. You beat the game. You also learned no vocabulary at all doing it.</p>
        <p>That’s <b>Goodhart’s law</b>: when a measure becomes a target, it ceases to be a good measure. Kids in a real spell game would do exactly this. They’d memorize the five most powerful words instead of building a vocabulary.</p>
        <div class="btn-row"><button class="btn" data-close>Guilty</button></div>`);
      win(true);
    }, 500);
  }

  function win(cheated) {
    const f = body.querySelector('.sb-cast'); if (f) f.remove();
    const real = casts.filter(c => c[1] !== 'EXPLOIT');
    const out = document.createElement('div');
    out.innerHTML = `<p class="gm-out">${cheated ? 'Slime defeated, by exploit.' : `<b>Slime defeated</b> with ${real.length} words.`}
      ${real.length ? ` You cast: ${real.map(c => `<i>${c[0]}</i>`).join(', ')}.` : ''} Nobody bribed you to use those words. Using them <i>was</i> the game.</p>
      <p class="gm-out">So which one would you keep playing?</p>
      <div class="btn-row"><button class="btn alt" data-v="flashcards">Flashcards for coins</button><button class="btn" data-v="spellbook">The spellbook</button></div>`;
    body.querySelector('.sb-log').before(out);
    out.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      const v = b.dataset.v;
      out.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
      out.insertAdjacentHTML('beforeend', `<p class="gm-out">${v === 'spellbook'
        ? 'Same words, no bribe. When the learning <i>is</i> the mechanic, the game doesn’t need coins. That’s the whole design principle.'
        : 'Honest, at least. Coins are easy to want. But nobody has ever stayed up late for flashcard coins.'}</p>
        <div class="btn-row"><button class="btn alt" data-again>Play again</button><button class="btn alt" data-spell>Just the spellbook</button></div>`);
      out.querySelector('[data-again]').onclick = flash;
      out.querySelector('[data-spell]').onclick = spell;
      G.done('spellbook', { vote: v, words: real.length });
    });
  }

  function intro() {
    gen++;
    sub.textContent = 'two games, one skill';
    body.innerHTML = `<p class="gm-how">Two ways to gamify the same vocabulary: the words in this essay.</p>
      <ol class="sb-steps">
        <li><b>Flashcards:</b> answer 5 cards on words from the essay, earn coins. Rewards stuck on top of the learning. (30 seconds)</li>
        <li><b>Spellbook:</b> type words from the essay to cast spells at a slime. The vocabulary <i>is</i> the weapon.</li>
        <li>Then pick the one you’d actually come back to.</li>
      </ol>
      <div class="btn-row"><button class="btn" data-a>Start with flashcards</button><button class="btn alt" data-b>Skip to the spellbook</button></div>`;
    body.querySelector('[data-a]').onclick = flash;
    body.querySelector('[data-b]').onclick = spell;
  }
  intro();
};
