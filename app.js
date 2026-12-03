/* First Aid Lab — app engine */
(function () {
  const KEY = 'firstaidlab-v1';           // unchanged from v1 so existing progress is kept
  const L = window.LESSONS, D = window.DIAGRAMS, SIMS = window.SIMS;
  const app = document.getElementById('app');
  let S = { done: [], box: {}, simsDone: [], reviews: 0 };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  S.done = (S.done || []).filter(i => Number.isInteger(i) && i >= 0 && i < L.length);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  save();

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const dg = (k, lab = true) => (D[k] ? D[k](lab) : '');
  const allItems = () => L.flatMap((l, li) => l.steps.filter(s => s.k !== 'teach' && !s.w).map(s => ({ ...s, li })));

  function shell(html, opts = {}) {
    app.innerHTML = `<header class="top"><button class="link" ${opts.home === false ? 'hidden' : ''} data-act="home" aria-label="Back to home">←</button>
      <span class="brand">✚ First Aid Lab</span><span class="ver">DRSABCD</span></header>
      ${opts.bar != null ? `<div class="bar" role="progressbar" aria-valuenow="${Math.round(opts.bar * 100)}" aria-valuemin="0" aria-valuemax="100"><div style="width:${opts.bar * 100}%"></div></div>` : ''}
      <section class="screen">${html}</section>`;
    app.querySelector('[data-act=home]').onclick = home;
    window.scrollTo(0, 0);
  }

  /* ───────── HOME ───────── */
  function home() {
    const next = L.findIndex((_, i) => !S.done.includes(i));
    const due = S.done.length ? Math.min(12, allItems().filter(it => S.done.includes(it.li)).length) : 0;
    shell(`<h1>Learn to respond in an emergency</h1>
      <p class="lead">Seven short lessons on the Australian <b>DRSABCD</b> action plan, with diagrams, practice and two emergency simulations.</p>
      <div class="note"><b>In a real emergency, call 000</b> and follow the call-taker’s instructions.</div>
      <p class="muted">${S.done.length} of ${L.length} lessons complete · progress is saved on this device</p>
      <div class="bar big"><div style="width:${S.done.length / L.length * 100}%"></div></div>
      ${due ? `<button class="primary" data-review>Review (${due} questions, ~4 min)</button>` : ''}
      <h2>Lessons</h2>
      ${L.map((l, i) => {
        const open = i === 0 || S.done.includes(i - 1) || S.done.includes(i);
        return `<button class="lesson ${S.done.includes(i) ? 'done' : ''}" data-l="${i}" ${open ? '' : 'disabled'}>
          <span class="num">${S.done.includes(i) ? '✓' : i + 1}</span><span><b>${l.title}</b><small>${open ? `About ${l.mins} min${i === next ? ' · next' : ''}` : 'Complete the previous lesson first'}</small></span></button>`;
      }).join('')}
      <h2>Emergency simulations</h2>
      ${SIMS.map((s, i) => {
        const open = S.done.includes(s.unlock - 1);
        return `<button class="lesson sim ${S.simsDone.includes(s.id) ? 'done' : ''}" data-s="${i}" ${open ? '' : 'disabled'}>
          <span class="num">${S.simsDone.includes(s.id) ? '✓' : '▶'}</span><span><b>${s.title}</b><small>${open ? 'Make each decision in order' : `Unlocks after lesson ${s.unlock}`}</small></span></button>`;
      }).join('')}
      <details class="about"><summary>About this course</summary>
        <p>This course is an introduction based on the Australian and New Zealand Committee on Resuscitation (ANZCOR) guidelines used by the Australian Resuscitation Council. It is <b>not</b> an accredited first aid qualification and does not replace hands-on CPR training with a manikin.</p>
        <p>${window.SOURCES.map(s => `<a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a>`).join('<br>')}</p>
        <p class="muted">Content version ${window.CONTENT_VERSION}</p>
        <button class="ghost" data-reset>Reset my progress</button></details>`, { home: false });
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => runLesson(+b.dataset.l));
    app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => runSim(+b.dataset.s));
    const r = app.querySelector('[data-review]'); if (r) r.onclick = runReview;
    app.querySelector('[data-reset]').onclick = () => { if (confirm('Reset all progress on this device?')) { S = { done: [], box: {}, simsDone: [], reviews: 0 }; save(); home(); } };
  }

  /* ───────── LESSON / REVIEW RUNNER ───────── */
  function runLesson(li) {
    const l = L[li];
    runQueue(l.steps.map(s => ({ ...s })), {
      title: `Lesson ${li + 1}: ${l.title}`,
      onDone: (first, total) => {
        if (!S.done.includes(li)) S.done.push(li);
        save();
        const sim = SIMS.find(s => s.unlock === li + 1);
        shell(`<h1>Lesson ${li + 1} complete ✓</h1><p class="lead">${l.title}</p>
          <p>You answered <b>${first} of ${total}</b> questions correctly on the first try. Any you missed were repeated until you got them right.</p>
          ${sim ? `<div class="good">New simulation unlocked: <b>${sim.title}</b></div>` : ''}
          ${li + 1 < L.length ? `<button class="primary" data-next>Next: ${L[li + 1].title}</button>` : ''}
          <button class="ghost" data-home>Back to home</button>`);
        const n = app.querySelector('[data-next]'); if (n) n.onclick = () => runLesson(li + 1);
        app.querySelector('[data-home]').onclick = home;
      }
    });
  }

  function runReview() {
    const pool = allItems().filter(it => S.done.includes(it.li));
    const pick = shuffle(pool).sort((a, b) => (S.box[a.id] || 0) - (S.box[b.id] || 0)).slice(0, 12);
    runQueue(shuffle(pick), {
      title: 'Review', review: true,
      onDone: (first, total) => {
        S.reviews = (S.reviews || 0) + 1; save();
        shell(`<h1>Review complete ✓</h1><p>You answered <b>${first} of ${total}</b> correctly on the first try. Questions you find harder will come up more often.</p><button class="primary" data-home>Back to home</button>`);
        app.querySelector('[data-home]').onclick = home;
      }
    });
  }

  function runQueue(queue, cfg) {
    let i = 0, first = 0, total = queue.filter(s => s.k !== 'teach').length;
    const retried = new Set();
    const next = () => { i++; i < queue.length ? show() : cfg.onDone(first, total); };
    const show = () => {
      const s = queue[i];
      const head = `<p class="kicker">${cfg.title}${s.w ? ' · warm-up' : ''}${s.retry ? ' · try again' : ''}</p>`;
      if (s.k === 'teach') {
        shell(`${head}<h2>${s.title}</h2>${s.dg ? dg(s.dg) : ''}<p class="body">${s.body}</p><button class="primary" data-go>Continue →</button>`, { bar: i / queue.length });
        app.querySelector('[data-go]').onclick = next;
        return;
      }
      renderItem(s, head, i / queue.length, ok => {
        if (!s.retry) { if (ok) first++; if (cfg.review || !s.w) S.box[s.id] = ok ? Math.min((S.box[s.id] || 0) + 1, 5) : 0; save(); }
        if (!ok && !retried.has(s.id)) { retried.add(s.id); queue.push({ ...s, retry: true }); }
      }, next);
    };
    show();
  }

  /* ───────── ITEM TYPES ───────── */
  function renderItem(s, head, prog, record, next) {
    let done = false;
    const finish = (ok, extra = '') => {
      if (done) return; done = true; record(ok);
      const fb = app.querySelector('.fb');
      fb.innerHTML = `<div class="${ok ? 'good' : 'bad'}"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${extra}${s.fb}${!ok ? '<br><span class="muted">This question will come up again.</span>' : ''}</div><button class="primary" data-go>Continue →</button>`;
      app.querySelectorAll('.opts button, .opts input, [data-check]').forEach(b => b.disabled = true);
      fb.querySelector('[data-go]').onclick = next;
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    const frame = (inner, label) => shell(`${head}<p class="qtype">${label}</p><h2 class="q">${s.q}</h2>${inner}<div class="fb" aria-live="polite"></div>`, { bar: prog });

    if (s.k === 'mc') {
      const opts = shuffle(s.o.map((t, j) => ({ t, ok: j === 0 })));
      frame(`${s.dg ? dg(s.dg) : ''}<div class="opts">${opts.map((o, j) => `<button data-j="${j}">${o.t}</button>`).join('')}</div>`, 'Choose the best answer');
      app.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.j]; b.classList.add(o.ok ? 'right' : 'wrong');
        if (!o.ok) app.querySelectorAll('.opts button')[opts.findIndex(x => x.ok)].classList.add('right');
        finish(o.ok);
      });
    } else if (s.k === 'tf') {
      frame(`<div class="opts two"><button data-v="1">True</button><button data-v="0">False</button></div>`, 'True or false?');
      app.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const ok = (b.dataset.v === '1') === s.a; b.classList.add(ok ? 'right' : 'wrong'); finish(ok, ok ? '' : `The answer is <b>${s.a ? 'true' : 'false'}</b>. `);
      });
    } else if (s.k === 'type') {
      frame(`<form class="opts typeform"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="Type your answer"><button class="primary" data-check>Check</button></form>`, 'Type a short answer');
      const f = app.querySelector('form'), inp = f.querySelector('input');
      setTimeout(() => inp.focus(), 50);
      f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; const ok = s.a.some(a => norm(a) === norm(inp.value)); inp.classList.add(ok ? 'right' : 'wrong'); finish(ok, ok ? '' : `Answer: <b>${s.a[0]}</b>. `); };
    } else if (s.k === 'order') {
      let pool = shuffle(s.o); while (s.o.length > 1 && pool.join() === s.o.join()) pool = shuffle(s.o);
      const picked = [];
      frame(`<ol class="slots"></ol><div class="opts chips"></div><button class="primary" data-check disabled>Check order</button>`, 'Tap the steps in order');
      const draw = () => {
        app.querySelector('.slots').innerHTML = s.o.map((_, j) => `<li>${picked[j] != null ? `<button class="chip on" data-un="${j}">${picked[j]}</button>` : '<span class="empty">…</span>'}</li>`).join('');
        app.querySelector('.chips').innerHTML = pool.map((t, j) => picked.includes(t) ? '' : `<button class="chip" data-p="${j}">${t}</button>`).join('');
        app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (done) return; picked.push(pool[+b.dataset.p]); draw(); });
        app.querySelectorAll('[data-un]').forEach(b => b.onclick = () => { if (done) return; picked.splice(+b.dataset.un, 1); draw(); });
        app.querySelector('[data-check]').disabled = done || picked.length !== s.o.length;
      };
      draw();
      app.querySelector('[data-check]').onclick = () => {
        const ok = picked.every((t, j) => t === s.o[j]);
        app.querySelectorAll('.slots .chip').forEach((b, j) => b.classList.add(picked[j] === s.o[j] ? 'right' : 'wrong'));
        finish(ok, ok ? '' : `Correct order: <ol class="ans">${s.o.map(t => `<li>${t}</li>`).join('')}</ol>`);
      };
    } else if (s.k === 'sort') {
      const cards = shuffle(s.o.map(([t, b]) => ({ t, b }))), choice = {};
      frame(`<div class="opts sort">${cards.map((c, j) => `<div class="card"><p>${c.t}</p><div class="two">${s.bins.map((bn, k) => `<button data-c="${j}" data-b="${k}">${bn}</button>`).join('')}</div></div>`).join('')}</div><button class="primary" data-check disabled>Check</button>`, 'Sort each card');
      app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        if (done) return; const j = +b.dataset.c; choice[j] = +b.dataset.b;
        app.querySelectorAll(`[data-c="${j}"]`).forEach(x => x.classList.toggle('sel', x === b));
        app.querySelector('[data-check]').disabled = Object.keys(choice).length !== cards.length;
      });
      app.querySelector('[data-check]').onclick = () => {
        let ok = true;
        cards.forEach((c, j) => { const r = choice[j] === c.b; ok = ok && r; app.querySelectorAll(`[data-c="${j}"]`)[c.b].classList.add('right'); if (!r) app.querySelectorAll(`[data-c="${j}"]`)[choice[j]].classList.add('wrong'); });
        finish(ok);
      };
    } else if (s.k === 'hot') {
      const raw = dg(s.dg, s.lab !== false);
      const zones = s.z.map(([id, x, y]) => `<g class="zone" data-z="${id}" tabindex="-1"><circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 5}" text-anchor="middle">${id}</text></g>`).join('');
      frame(`<div class="hot">${raw.replace('</svg>', zones + '</svg>')}</div><div class="opts letters">${s.z.map(([id]) => `<button data-zb="${id}">${id}</button>`).join('')}</div>`, 'Tap the correct spot (or a letter)');
      const pickZ = id => {
        if (done) return; const ok = id === s.a;
        app.querySelector(`.zone[data-z="${s.a}"]`).classList.add('right');
        if (!ok) app.querySelector(`.zone[data-z="${id}"]`).classList.add('wrong');
        app.querySelector(`[data-zb="${s.a}"]`).classList.add('right'); if (!ok) app.querySelector(`[data-zb="${id}"]`).classList.add('wrong');
        finish(ok, ok ? '' : `The answer is <b>${s.a}</b>. `);
      };
      app.querySelectorAll('.zone').forEach(z => z.addEventListener('click', () => pickZ(z.dataset.z)));
      app.querySelectorAll('[data-zb]').forEach(b => b.onclick = () => pickZ(b.dataset.zb));
    }
  }

  /* ───────── SIMULATIONS ───────── */
  function runSim(si) {
    const sim = SIMS[si]; let mistakes = 0, steps = 0;
    const total = Object.values(sim.nodes).filter(n => !n.end).length;
    const node = (id) => {
      const n = sim.nodes[id];
      if (n.end) {
        if (!S.simsDone.includes(sim.id)) S.simsDone.push(sim.id); save();
        shell(`<h1>Simulation complete ✓</h1><p class="lead">${sim.title}</p><p>${n.text}</p><p>Decisions: <b>${total}</b> · wrong choices along the way: <b>${mistakes}</b>.</p>
          <p class="muted">Remember: practical CPR skill needs hands-on practice with a manikin in an accredited course.</p>
          <button class="primary" data-again>Try it again</button><button class="ghost" data-home>Back to home</button>`);
        app.querySelector('[data-again]').onclick = () => runSim(si); app.querySelector('[data-home]').onclick = home; return;
      }
      const ch = shuffle(n.choices);
      shell(`<p class="kicker">Simulation · decision ${steps + 1} of ${total}</p>${steps === 0 ? `<p class="body"><i>${sim.intro}</i></p>` : ''}
        <h2 class="q">${n.text}</h2>${n.dg ? dg(n.dg, false) : ''}<div class="opts">${ch.map((c, j) => `<button data-j="${j}">${c[0]}</button>`).join('')}</div><div class="fb" aria-live="polite"></div>`, { bar: steps / total });
      app.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const c = ch[+b.dataset.j], fb = app.querySelector('.fb');
        if (c[1]) {
          b.classList.add('right'); app.querySelectorAll('.opts button').forEach(x => x.disabled = true);
          fb.innerHTML = `<div class="good"><b>Good decision.</b> ${c[2]}</div><button class="primary" data-go>Continue →</button>`;
          fb.querySelector('[data-go]').onclick = () => { steps++; node(c[1]); };
        } else {
          mistakes++; b.classList.add('wrong'); b.disabled = true;
          fb.innerHTML = `<div class="bad"><b>Think again.</b> ${c[2]}</div>`;
        }
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    };
    node('a');
  }

  window.FAL = { home, runLesson, runSim, runReview, state: () => S };
  home();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
