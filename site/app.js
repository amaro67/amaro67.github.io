const data = JSON.parse(document.getElementById('data').textContent);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const noise = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

/* ---------- answer a need, entirely in the browser ---------- */
const message = (need, s, extra = '') => {
  const what = need ? `What we need: ${need}` : `I’m interested in: ${s.title}`;
  const fields = s?.id === 'hiring' ? 'Company: \nRole and location: \nStart: '
    : `${s?.id === 'agents' || s?.id === 'apps' ? 'Systems we use: \n' : ''}Our company: \nWhen we’d like to start: `;
  return `Hi Amar,\n\n${what}\n${extra}\n${fields}\n`;
};
const proofPath = (s) => (s.id === 'hiring' ? data.cv : `#work-${s.proof}`);
const draft = $('#draft');
let auto = '';
let subject = 'Project enquiry';
function links() {
  const body = encodeURIComponent(draft.value);
  $('#send-mail').href = `mailto:${data.email}?subject=${encodeURIComponent(subject)}&body=${body}`;
  $('#send-wa').href = `https://wa.me/${data.whatsapp}?text=${body}`;
}
// One short question with buttons. The choice goes into the drafted message.
function askBack(title, options, pick) {
  const set = $('#answer-question');
  set.hidden = !title;
  $('legend', set).textContent = title ?? '';
  $('.chips', set).replaceChildren(...(options ?? []).map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      for (const x of $$('button', set)) x.setAttribute('aria-pressed', String(x === b));
      pick(label, i);
    });
    return b;
  }));
}
const pictureOf = (s) => {
  const svg = $(`#service-${s?.id} .picture`)?.cloneNode(true);
  svg?.classList.remove('seen');
  return svg;
};
// Pixels leave the portrait, cross the page and build the picture of the answer.
let origin = null;
function fly(source, svg) {
  const from = source.getBoundingClientRect();
  const face = !source.matches('.picture');
  const ratio = Math.min(devicePixelRatio, 2);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.className = 'flight';
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  const cells = data.rows.flatMap((row, y) => [...row].map((k, x) => ({ k, x, y })).filter((c) => c.k !== '.'));
  const bits = $$('rect', svg).flatMap((r, n) => [0, 1, 2, 3].map((q) => {
    const i = n * 4 + q;
    const c = cells[Math.floor(noise(i + 31) * cells.length)];
    return {
      x: from.left + (face ? c.x / 96 : noise(i)) * from.width,
      y: from.top + (face ? c.y / 96 : noise(i + 77)) * from.height,
      tx: Number(r.getAttribute('x')) + (q % 2) * 4, ty: Number(r.getAttribute('y')) + (q >> 1) * 4,
      wait: noise(i + 13) * 0.3, colour: face ? data.pal[data.chars.indexOf(c.k)] : '#0f0e15', end: getComputedStyle(r).fill,
    };
  }));
  document.body.append(canvas);
  const begin = performance.now();
  const step = (now) => {
    const t = Math.max(0, (now - begin) / 1000);
    const to = svg.getBoundingClientRect();
    const unit = to.width / 120;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bits) {
      const p = Math.min(1, Math.max(0, (t - b.wait) / 0.7));
      const e = p * p * (3 - 2 * p);
      const size = (face ? from.width / 96 : 4) * (1 - e) + unit * 4 * e;
      ctx.fillStyle = e > 0.8 ? b.end : b.colour;
      ctx.fillRect((b.x + (to.left + b.tx * unit - b.x) * e) * ratio, (b.y + (to.top + b.ty * unit - b.y) * e) * ratio, size * ratio + 0.5, size * ratio + 0.5);
    }
    if (t < 1 && svg.isConnected) requestAnimationFrame(step);
    else { svg.classList.add('landed'); canvas.remove(); }
  };
  requestAnimationFrame(step);
}
function pictures(...list) {
  const all = list.map(pictureOf).filter(Boolean);
  $('#answer-picture').replaceChildren(...all);
  const source = origin;
  origin = null;
  requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((x) => (source && !still ? fly(source, x) : x.classList.add('seen')))));
}
function fill(need, s) {
  pictures(s);
  $('#answer-chosen').textContent = '';
  subject = !s ? 'Project enquiry' : s.id === 'hiring' ? 'A role on our team' : s.title;
  $('#answer-title').textContent = s ? s.answer ?? s.title : 'Let’s look at this together';
  $('#answer-need').textContent = need ? `You wrote: “${need}”` : '';
  $('#answer-text').textContent = s ? s.reply : 'This doesn’t match one of my usual projects. Send me the message and I’ll tell you if I’m the right person for it.';
  const plan = $('#answer-plan');
  plan.hidden = !s?.plan;
  if (s?.plan) {
    $('ol', plan).replaceChildren(...s.plan.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
    $('p', plan).textContent = s.bring;
  }
  $('#print').hidden = !s?.plan;
  const proof = $('#answer-proof');
  proof.textContent = '';
  if (s) {
    const a = document.createElement('a');
    a.href = proofPath(s);
    a.textContent = s.id === 'hiring' ? 'Read my CV' : s.related ? 'See the project' : data.proof[s.proof];
    proof.append(s.id === 'hiring' ? '' : s.related ? `${s.related} ` : 'Related: ', a);
  }
  let written = message(need, s);
  let line = '';
  // A message the visitor has already changed is never replaced, only added to.
  if (draft.value && draft.value !== auto) written = `${draft.value.trimEnd()}\n\nAlso: ${need || s?.title}\n`;
  draft.value = auto = written;
  links();
  askBack(s?.question?.[0], s?.question?.[1], (label) => {
    const next = `${s.question[0]} ${label}\n`;
    $('#answer-chosen').textContent = next;
    // Keep whatever the visitor has already changed in the message.
    if (draft.value === written) draft.value = written = auto = message(need, s, next);
    else draft.value = line && draft.value.includes(line) ? draft.value.replace(line, () => next) : `${draft.value.trimEnd()}\n${next}`;
    line = next;
    links();
  });
}
// The answer opens right next to the place where the visitor asked.
function answer(from, need, s, sure = true, other = null, limit = null) {
  // The visitor's own sentence stays with them down the page.
  if (need) {
    const task = $('.your-task');
    task.textContent = `Your task: “${need}”`;
    task.hidden = false;
    for (const x of $$('.ask textarea')) x.value = need;
  }
  const start = from.closest('.hero, footer');
  origin = (start && $('.figure', start)) ?? $('.picture', from.closest('article') ?? document.createElement('i'));
  const again = origin;
  fill(need, s);
  if (limit) {
    $('#answer-title').textContent = 'I’m not the right person for this';
    $('#answer-text').textContent = `${limit} I can’t promise that, so I’d rather say it now. If one part of it is smaller, tell me about that part.`;
    $('#answer-plan').hidden = $('#print').hidden = $('#answer-question').hidden = true;
    $('#answer-proof').textContent = '';
    $('#answer-picture').replaceChildren();
  } else if (s && !sure) {
    if (other) {
      $('#answer-text').textContent = 'I can read this in two ways, so I’m asking instead of guessing.';
      $('#answer-title').textContent = 'Which is closer?';
      $('#answer-plan').hidden = $('#print').hidden = true;
      $('#answer-proof').textContent = '';
      origin = again;
      pictures(s, other);
      const written = draft.value;
      askBack('It’s mostly about', [s.title, other.title, 'Something else'], (_, i) => {
        const edited = draft.value === written ? null : draft.value;
        fill(need, [s, other, null][i]);
        if (edited !== null) { draft.value = edited; links(); }
        $('#answer').focus({ preventScroll: true });
      });
    } else $('#answer-text').textContent = `This may fit. ${s.reply}`;
  }
  const box = $('#answer');
  const place = from.closest('section, footer');
  $('.after-answer')?.classList.remove('after-answer');
  if (place.tagName === 'FOOTER') $('#main').append(box); else if (place !== box) place.after(box);
  const above = box.previousElementSibling;
  box.style.setProperty('--above', getComputedStyle(above).backgroundColor);
  (box.nextElementSibling ?? $('footer')).classList.add('after-answer');
  box.hidden = false;
  box.focus({ preventScroll: true });
  box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}
$('#print').addEventListener('click', () => {
  $('#print-date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  document.documentElement.classList.add('brief');
  print();
});
addEventListener('afterprint', () => document.documentElement.classList.remove('brief'));
draft.addEventListener('input', links);
for (const form of $$('.ask')) {
  const field = $('textarea', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const need = field.value.trim();
    if (!need) return;
    const { service, sure, other, limit } = match(need, data.services);
    answer(form, need, service, sure, other, limit);
  });
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
}
for (const b of $$('[data-service]')) {
  b.addEventListener('click', (e) => { e.preventDefault(); answer(b, '', data.services.find((s) => s.id === b.dataset.service)); });
}
$('#copy').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(draft.value); b.textContent = 'Copied'; }
  catch { draft.select(); b.textContent = 'Press Ctrl or ⌘ and C'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 2500);
});

/* ---------- WebMCP: lets a visitor's AI agent ask the same question ---------- */
window.toolManager?.registerTool?.({
  name: 'match_project_need',
  naturalLanguageProperties: {
    title: 'Match a project need',
    description: 'Finds which of Amar Omerović’s services fits a described need and returns related work and a draft enquiry. It sends nothing.',
    inputSchema: { type: 'object', properties: { need: { type: 'string', description: 'What the company needs, in plain words' } }, required: ['need'] },
    outputSchema: { type: 'object', properties: { notAFit: { type: ['string', 'null'], description: 'Set when the need is outside what Amar takes on' }, experience: { type: ['string', 'null'], description: 'What Amar has and has not done in this area' }, service: { type: ['string', 'null'] }, confident: { type: 'boolean' }, alternative: { type: ['string', 'null'], description: 'Second possible service when not confident. Ask the person which is closer.' }, question: { type: ['string', 'null'] }, bring: { type: ['string', 'null'] }, summary: { type: ['string', 'null'] }, plan: { type: 'array', items: { type: 'string' } }, relatedWork: { type: ['string', 'null'] }, draft: { type: 'string' }, email: { type: 'string' } } },
    annotations: { effectHint: 'none' },
  },
  async execute({ need }) {
    const text = String(need ?? '').trim();
    if (!text) throw new TypeError('need has to describe what the company needs');
    const { service: s, sure, other, limit } = match(text, data.services);
    return { notAFit: limit, experience: s?.related ?? null, service: s?.title ?? null, confident: sure, alternative: sure ? null : other?.title ?? null, question: s?.question?.[0] ?? null, bring: s?.bring ?? null, summary: s?.reply ?? null, plan: s?.plan ?? [], relatedWork: s ? new URL(proofPath(s), `${location.origin}/`).href : null, draft: message(text, s), email: data.email };
  },
})?.catch?.(() => {});

/* ---------- portrait: the same pixels open the page, run down its edge and return at the end ---------- */
const N = data.rows.length;
function portrait(img, atEnd) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const px = [];
  data.rows.forEach((row, y) => [...row].forEach((k, x) => {
    if (k === '.') return;
    const i = y * N + x;
    px.push({ x, y, dx: (noise(i) - 0.5) * 10, dy: (noise(i + 9e3) - 0.5) * 10, vx: 0, vy: 0, a: noise(i + 5e3), b: noise(i + 7e3), c: [1, 2, 4].map((n) => { const s = data.rows[Math.floor(y / n) * n + (n >> 1)]?.[Math.floor(x / n) * n + (n >> 1)] ?? k; return data.pal[data.chars.indexOf(s === '.' ? k : s)]; }) });
  }));
  let cell = 8;
  let mouse = null;
  let running = false;
  let spread = 0;
  let near = true;
  let blur = 0;
  const size = () => {
    cell = Math.max(2, Math.round((img.parentElement.clientWidth * Math.min(devicePixelRatio, 2)) / N));
    canvas.width = canvas.height = cell * N;
  };
  const scroll = () => {
    if (!near) return;
    const r = img.parentElement.getBoundingClientRect();
    const t = atEnd ? (r.top + r.height * 0.55 - innerHeight) / (r.height * 0.55) : (-r.top - r.height * 0.1) / (r.height * 0.9);
    const next = Math.min(1, Math.max(0, t));
    if (next === spread) return;
    spread = next;
    run();
  };
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of px) {
      // Every pixel leaves at its own moment and runs to the right edge, where the column takes over.
      const s = Math.min(1, Math.max(0, spread * 1.6 - p.a * 0.4 - (1 - p.x / N) * 0.2));
      const e = s * s * (3 - 2 * s);
      const y = p.y + p.dy + (atEnd ? -1 : 1) * e * (8 + p.b * 30);
      const x = p.x + p.dx + e * (N + 1 - p.x);
      if (x > N) continue;
      ctx.fillStyle = p.c[blur];
      ctx.fillRect(Math.round(x * cell), Math.round(y * cell), cell, cell);
    }
  };
  const tick = () => {
    let moving = false;
    for (const p of px) {
      if (mouse) {
        const ax = p.x + 0.5 - mouse.x;
        const ay = p.y + 0.5 - mouse.y;
        const d = Math.hypot(ax, ay) || 0.1;
        if (d < 9) { const f = (9 - d) * 0.05; p.vx += (ax / d) * f; p.vy += (ay / d) * f; }
      }
      p.vx = (p.vx - p.dx * 0.06) * 0.8;
      p.vy = (p.vy - p.dy * 0.06) * 0.8;
      p.dx += p.vx;
      p.dy += p.vy;
      const v = Math.abs(p.vx) + Math.abs(p.vy);
      if (v > 0.004 || (!mouse && Math.abs(p.dx) + Math.abs(p.dy) > 0.02)) moving = true;
      else if (!mouse) p.dx = p.dy = p.vx = p.vy = 0;
    }
    draw();
    if (moving) requestAnimationFrame(tick);
    else running = false;
  };
  function run() { if (!running) { running = true; requestAnimationFrame(tick); } }
  size();
  canvas.setAttribute('aria-hidden', 'true');
  img.after(canvas);
  img.style.opacity = 0;
  new IntersectionObserver((e) => { near = e.at(-1).isIntersecting; scroll(); }, { rootMargin: '100px' }).observe(img.parentElement);
  addEventListener('resize', () => { size(); scroll(); draw(); });
  addEventListener('scroll', scroll, { passive: true });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse = { x: ((e.clientX - r.left) / r.width) * N, y: ((e.clientY - r.top) / r.height) * N };
    run();
  });
  for (const n of ['pointerleave', 'pointercancel']) canvas.addEventListener(n, () => { mouse = null; run(); });
  canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { mouse = null; run(); } });
  // Unclear is coarse, clear is sharp: the face comes into focus as the request does.
  if (!atEnd) {
    let timer = 0;
    $('#ask-need').addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const need = e.target.value.trim();
        const { service, sure } = match(need, data.services);
        blur = !need || sure ? 0 : service ? 1 : 2;
        draw();
      }, 200);
    });
  }
  scroll();
  draw();
  run();
}
// Between the two portraits a small one fills up with the pixels that left, as far as you have read.
function column() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const cells = [];
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const k = data.rows[y * 4 + 2][x * 4 + 2];
    if (k !== '.') cells.push({ x, y, at: (1 - y / 24) * 0.9 + noise(y * 24 + x) * 0.1, c: data.pal[data.chars.indexOf(k)] });
  }
  const hero = $('.hero');
  const foot = $('footer');
  let waiting = false;
  const draw = () => {
    waiting = false;
    const from = hero.offsetHeight * 0.5;
    const read = (scrollY - from) / (foot.offsetTop - innerHeight - from);
    ctx.clearRect(0, 0, 24, 24);
    for (const p of cells) { ctx.globalAlpha = p.at < read ? 1 : 0.18; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 1, 1); }
    canvas.classList.toggle('on', read > 0.1 && scrollY + innerHeight < foot.offsetTop + 60);
  };
  canvas.width = canvas.height = 24;
  canvas.className = 'column';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  addEventListener('resize', draw);
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } }, { passive: true });
  draw();
}
if (!still) {
  column();
  portrait($('#portrait'), false);
  const foot = $('.foot-figure img');
  new IntersectionObserver((seen, o) => {
    if (seen.some((s) => s.isIntersecting)) { o.disconnect(); portrait(foot, true); }
  }, { rootMargin: '600px' }).observe(foot);
}

/* ---------- live example: a messy order becomes rows ---------- */
for (const box of $$('[data-demo=order]')) {
  const paper = $('.mail-lines', box);
  const editor = $('.mail-edit', box);
  const edit = $('[data-edit]', box);
  const body = $('tbody', box);
  const status = $('.sheet-status', box);
  const bar = $('.sheet-actions', box);
  const letter = $('.sheet-draft', box);
  let touched = false;
  const original = $$('p', paper).map((l) => l.textContent);
  let text = original;
  let turn = 0;
  const wait = (ms) => new Promise((r) => { setTimeout(r, still ? 0 : ms); });
  const focus = () => { if (touched && (document.activeElement === document.body || box.contains(document.activeElement))) bar.firstElementChild?.focus({ preventScroll: true }); };
  const buttons = (...list) => bar.replaceChildren(...list.map(([label, act, line]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = line ? 'btn line' : 'btn';
    b.textContent = label;
    b.addEventListener('click', act);
    return b;
  }));
  const write = () => {
    paper.replaceChildren(...text.map((t) => { const l = document.createElement('p'); l.textContent = t; return l; }));
  };
  // Rows stay really empty until they are read, so a screen reader doesn't hear the result early.
  const empty = (n) => body.replaceChildren(...Array.from({ length: n }, () => {
    const r = document.createElement('tr');
    r.append(document.createElement('td'), document.createElement('td'));
    return r;
  }));
  const reset = () => {
    turn++;
    letter.hidden = true;
    write();
    empty(5);
    status.textContent = 'The order sheet is empty.';
    buttons(['Start the agent', start]);
    edit.hidden = false;
  };
  const open = () => {
    turn++;
    letter.hidden = true;
    editor.value = text.join('\n');
    editor.hidden = false;
    paper.hidden = edit.hidden = true;
    empty(5);
    status.textContent = 'Change a quantity, make it vague or add an item.';
    buttons(['Read my version', () => {
      const lines = editor.value.split('\n').map((l) => l.trim()).filter(Boolean);
      text = lines.length ? lines : original;
      editor.hidden = true;
      paper.hidden = false;
      write();
      start();
    }], ['Use the first email', () => { text = original; editor.hidden = true; paper.hidden = false; reset(); focus(); }, true]);
    editor.focus({ preventScroll: true });
  };
  edit.addEventListener('click', open);
  for (const b of $$('[data-try]', box)) {
    b.addEventListener('click', () => {
      text = data.tries[Number(b.dataset.try)];
      editor.hidden = true;
      paper.hidden = false;
      write();
      start();
    });
  }
  // Squares carry each fact from its line in the email to its cell in the sheet.
  async function carry(from, to) {
    if (still) return;
    const base = box.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const moves = Array.from({ length: 36 }, (_, i) => {
      const dot = document.createElement('i');
      dot.className = 'dot';
      dot.style.left = `${a.left - base.left + (i / 36) * a.width}px`;
      dot.style.top = `${a.top - base.top + noise(i) * (a.height - 7)}px`;
      box.append(dot);
      const x = b.left - a.left + (i / 36) * (Math.min(b.width, 170) - a.width);
      const y = b.top - a.top + 12 + noise(i + 50) * 12 - noise(i) * (a.height - 7);
      return dot.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px)` }], { duration: 300, delay: noise(i + 99) * 160, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).finished.finally(() => dot.remove());
    });
    await Promise.allSettled(moves);
  }
  const done = (pending) => {
    status.textContent = pending ? 'Off your desk: the order is a draft, and the question is ready to send.' : 'Off your desk: the order is ready to save and the confirmation is ready to send.';
    buttons(['Ask about orders like this', () => {
      answer(bar, 'We’d like orders like this one to be read for us', data.services.find((s) => s.id === 'agents'));
      $('#answer-need').textContent = 'You asked about orders like the one you just tried.';
      draft.value = `${draft.value.trimEnd()}\n\nAn example order:\n${text.join('\n')}\n`;
      links();
    }], ['Describe a different task', () => { $('#ask-need').focus({ preventScroll: true }); $('.hero-text').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }, true], ['Run it again', () => { reset(); focus(); }, true]);
    edit.hidden = false;
    focus();
  };
  async function start() {
    const mine = ++turn;
    letter.hidden = true;
    const lines = $$('p', paper);
    const found = readOrder(text);
    bar.replaceChildren();
    edit.hidden = true;
    for (const l of lines) l.className = '';
    empty(Math.max(5, found.length));
    if (!found.some((r) => r.kind === 'item')) {
      status.textContent = 'I can’t find any items in this email, so I won’t guess. A person should read it.';
      buttons(['Change the email', open]);
      focus();
      return;
    }
    status.textContent = 'Reading the email.';
    const pending = [];
    const all = [...body.children];
    for (const [i, f] of found.entries()) {
      const line = lines[f.from];
      const row = all[i];
      const [name, value] = row.children;
      await wait(200);
      if (mine !== turn) return;
      line.className = f.ask ? 'unsure' : 'read';
      await carry(line, name);
      if (mine !== turn) return;
      name.textContent = f.label;
      value.textContent = f.value ?? f.ask;
      if (!f.ask) continue;
      row.className = 'ask-me';
      status.textContent = f.kind === 'unread' ? 'I can’t read this part, so I’m asking you.' : `The email says “${text[f.from]}” I’m not sure, so I’m asking you.`;
      const choice = await new Promise((pick) => { buttons(...f.options.map((o) => [o, () => pick(o), true])); focus(); });
      if (mine !== turn) return;
      if (choice === 'Ask the customer') pending.push(f);
      if (choice === 'Leave it out' || choice === 'Ignore it') row.remove();
      value.textContent = choice;
      row.className = '';
      line.className = 'read';
      bar.replaceChildren();
    }
    if (!all.some((row, i) => found[i]?.kind === 'item' && row.isConnected)) {
      status.textContent = 'Nothing is left to order, so there is nothing to approve.';
      buttons(['Run it again', () => { reset(); focus(); }], ['Change the email', open, true]);
      focus();
      return;
    }
    const count = found.filter((f) => f.ask).length;
    status.textContent = pending.length ? 'The order waits for the customer. The agent has written the question.' : `The order is ready${count ? `, with ${count === 1 ? 'one question' : `${count} questions`} answered by you` : ''}. Nothing is saved until you approve.`;
    if (pending.length) {
      const ask = pending.map((f) => (f.kind === 'unread' ? `what did you mean by ${f.label}?` : `${f.label.toLowerCase()}: ${f.ask}`));
      letter.textContent = `Hi, before I enter your order: ${ask.join(' And ')} The rest is ready.`;
      letter.hidden = false;
    }
    buttons([pending.length ? 'Approve the question' : 'Approve the order', () => done(pending.length)]);
    focus();
  }
  reset();
  for (const e of ['pointerdown', 'keydown']) box.addEventListener(e, () => { touched = true; }, { capture: true });
  // The example starts by itself once and stops at the question.
  if (!still) new IntersectionObserver((seen, o) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    o.disconnect();
    if (!touched && turn === 1) start();
  }, { threshold: 0.6 }).observe($('.sheet', box));
}

/* ---------- demo: approval steps ---------- */
for (const box of $$('[data-demo=gates]')) {
  const steps = $$('.gates li', box);
  const text = [
    'Three words. That’s all the agent gets.',
    'The request becomes a story, with rules that either pass or fail.',
    'The agent builds what the story says, and nothing else.',
    'Types, build and tests run. A skipped test counts as a fail.',
    'Three separate reviewers read the code. One “no” sends it back.',
    'Everything passed. The release is still a person’s decision.',
  ];
  let at = 0;
  const ok = $('[data-ok]', box);
  const back = $('[data-back]', box);
  const show = (note) => {
    steps.forEach((li, i) => {
      li.className = i < at ? 'done' : '';
      if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('.gate-out', box).textContent = note ?? text[at];
    ok.textContent = at === 5 ? 'Start again' : 'Next step';
    back.hidden = at === 5;
  };
  ok.addEventListener('click', () => { at = at === 5 ? 0 : at + 1; show(); });
  back.addEventListener('click', () => { show(`Refused. “${steps[at + 1].textContent}” can’t start before “${steps[at].textContent}” is finished.`); });
  show();
}

/* ---------- demo: one email in four inboxes ---------- */
for (const box of $$('[data-demo=email]')) {
  const view = $('.mail-view', box);
  for (const b of $$('[data-view]', box)) b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', view.classList.toggle(b.dataset.view));
    const dark = view.classList.contains('dark') ? 'Dark' : 'Light';
    $('.view-out', box).textContent = view.classList.contains('brand') ? `${dark} inbox, brand font.` : `${dark} inbox that blocks custom fonts. The headline goes out as a picture, the rest uses a similar font.`;
  });
}

/* ---------- demo: change a post by reply ---------- */
for (const box of $$('[data-demo=post]')) {
  const asked = new Set();
  const chat = $('.chat', box);
  const say = (text, mine) => chat.append(Object.assign(document.createElement('li'), { textContent: text, className: mine ? 'mine' : '' }));
  const buttons = $$('[data-reply]', box);
  const ok = $('[data-reply=ok]', box);
  const gate = $('[data-approval]', box);
  const on = () => gate.getAttribute('aria-checked') === 'true';
  const waiting = () => (on() ? 'It waits for your approval.' : 'It goes out at 18:00, with or without a reply.');
  const text = () => {
    const rain = !asked.has('rain');
    return asked.has('short')
      ? `${rain ? 'Rain below, snow above.' : 'Snow on the mountain.'} Two free nights this week.`
      : `${rain ? 'Rain in the valley this morning, snow on the mountain.' : 'Fresh snow on the mountain this morning.'} Two nights are still free this week, so bring boots and a good book.`;
  };
  const preview = () => { say(`“${text()}”`); say(waiting()); };
  const first = () => { chat.replaceChildren(); preview(); };
  gate.addEventListener('click', () => {
    gate.setAttribute('aria-checked', !on());
    gate.textContent = on() ? 'Approval on' : 'Approval off';
    ok.textContent = on() ? 'Approve' : 'Say nothing';
    say(on() ? 'Approval is on. Nothing goes out until you approve it.' : 'Approval is off. Posts go out on schedule.');
  });
  for (const b of buttons) b.addEventListener('click', () => {
    if (b.dataset.reply !== 'ok') {
      asked.add(b.dataset.reply);
      b.disabled = true;
      say(b.dataset.reply === 'short' ? 'Shorter' : 'No rain', true);
      preview();
    } else if (b.textContent === 'Start again') {
      asked.clear();
      for (const x of [...buttons, gate]) x.hidden = x.disabled = false;
      b.textContent = on() ? 'Approve' : 'Say nothing';
      first();
    } else {
      for (const x of [...buttons, gate]) x.hidden = x !== b;
      b.textContent = 'Start again';
      if (on()) say('Approve', true);
      say(on() ? 'Approved. Published at 18:00.' : 'No reply, so I published it at 18:00.');
    }
  });
}

/* ---------- demo: course material ---------- */
for (const box of $$('[data-demo=study]')) {
  const made = [
    ['A study script for the lecture', 'Practice questions with answers', 'A short prep before the next class'],
    ['The deadline, with the page and the quote', 'A question to me: is this date right?', 'A reminder on Telegram once I confirm'],
    ['A mock exam from the course material', 'A revision plan up to the exam day', 'The questions I got wrong, again'],
  ];
  const tabs = $$('[data-new]', box);
  for (const b of tabs) b.addEventListener('click', () => {
    for (const x of tabs) x.setAttribute('aria-pressed', x === b);
    $('.made', box).replaceChildren(...made[b.dataset.new].map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  });
}

/* ---------- demo: customer group ---------- */
for (const box of $$('[data-demo=segment]')) {
  const canvas = $('canvas', box);
  const ctx = canvas.getContext('2d');
  const share = [0.62, 0.34, 0.45, 0.58];
  let seed = 67;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let people = [];
  const rules = new Set();
  const fits = (p) => [...rules].every((r) => p.has[r]);
  let cell = 12;
  let cols = 108;
  let seen = still;
  // Whole device pixels per square and full rows, so every gap is the same and the block has straight edges.
  const size = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    const wide = innerWidth >= 640;
    cell = Math.round((wide ? 12 : 7) * ratio);
    const gap = Math.max(1, Math.round(cell / 6));
    cols = Math.floor((Math.round(canvas.clientWidth * ratio) + gap) / cell);
    const lines = wide ? 20 : 30;
    canvas.width = cols * cell - gap;
    canvas.height = lines * cell - gap;
    canvas.style.width = `${canvas.width / Math.min(devicePixelRatio, 2)}px`;
    while (people.length < cols * lines) people.push({ has: share.map((s) => rnd() < s), lag: rnd(), lit: 0 });
    people.length = cols * lines;
    if (seen) for (const p of people) p.lit = Number(fits(p));
    $('.all', box).textContent = people.length.toLocaleString('en');
    count();
    draw();
  };
  const count = () => { $('.count', box).textContent = people.filter(fits).length.toLocaleString('en'); };
  let running = false;
  const draw = () => {
    const gap = Math.max(1, Math.round(cell / 6));
    const mix = (from, to, t) => Math.round(from + (to - from) * t);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    people.forEach((p, i) => {
      ctx.fillStyle = `rgb(${mix(53, 244, p.lit)} ${mix(50, 163, p.lit)} ${mix(63, 126, p.lit)})`;
      ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell - gap, cell - gap);
    });
  };
  const tick = () => {
    let moving = false;
    for (const p of people) {
      const to = Number(fits(p));
      if (p.lit !== to) {
        p.lit = still || Math.abs(to - p.lit) < 0.03 ? to : p.lit + (to - p.lit) * (0.08 + p.lag * 0.2);
        moving = true;
      }
    }
    draw();
    if (moving) requestAnimationFrame(tick);
    else running = false;
  };
  const run = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  for (const b of $$('[data-rule]', box)) {
    b.addEventListener('click', () => {
      const r = Number(b.dataset.rule);
      if (!rules.delete(r)) rules.add(r);
      b.setAttribute('aria-pressed', rules.has(r));
      count();
      run();
    });
  }
  canvas.style.maxWidth = 'none';
  let last = 0;
  addEventListener('resize', () => { if (innerWidth !== last) { last = innerWidth; canvas.style.width = ''; size(); } });
  size();
  // The squares light up in place, once.
  if (!still) new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); seen = true; run(); } }, { threshold: 0.4 }).observe(canvas);
}

/* ---------- demo: two calendars ---------- */
for (const box of $$('[data-demo=calendar]')) {
  const days = $$('.cal span', box).map((el) => ({ el, a: el.classList.contains('a'), b: el.classList.contains('b') }));
  const on = { a: true, b: true };
  const show = () => {
    let free = 0;
    for (const d of days) {
      const a = d.a && on.a;
      const b = d.b && on.b;
      d.el.classList.toggle('a', a);
      d.el.classList.toggle('b', b);
      if (!a && !b) free++;
    }
    $('.count', box).textContent = free;
  };
  for (const b of $$('[data-feed]', box)) {
    b.addEventListener('click', () => {
      on[b.dataset.feed] = !on[b.dataset.feed];
      b.setAttribute('aria-pressed', on[b.dataset.feed]);
      show();
    });
  }
  show();
}

/* ---------- service pictures assemble once, when they come into view ---------- */
{
  const o = new IntersectionObserver((list) => {
    for (const x of list) if (x.isIntersecting) { x.target.classList.add('seen'); o.unobserve(x.target); }
  }, { threshold: 0.6 });
  for (const el of $$('.picture')) o.observe(el);
}

/* ---------- screenshots sharpen from large pixels ---------- */
if (!still) {
  const o = new IntersectionObserver((list) => {
    for (const x of list) if (x.isIntersecting) { o.unobserve(x.target); sharpen(x.target); }
  }, { threshold: 0.35 });
  const sharpen = async (img) => {
    try { await img.decode(); } catch { return; }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    img.after(canvas);
    for (const w of [16, 32, 64, 128]) {
      canvas.width = w;
      canvas.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      await new Promise((r) => { setTimeout(r, 170); });
    }
    canvas.remove();
  };
  for (const img of $$('.shot img')) o.observe(img);
}
