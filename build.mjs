// Builds the static site into the folder the GitHub Pages workflow publishes.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateSync, crc32 } from 'node:zlib';
import * as c from './site/content.mjs';
import { readOrder } from './site/order.js';

const out = 'dist/cv-portfolio/browser';
rmSync('dist', { recursive: true, force: true });
mkdirSync(`${out}/assets`, { recursive: true });
cpSync('site/assets', `${out}/assets`, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
const { person: p } = c;
// The awkward emails from the test suite. Three of them can be tried on the page.
const awkward = JSON.parse(readFileSync('test/orders.json', 'utf8')).filter((x) => x.expect.length);

/* ---------- portrait: 96 × 96 palette rows to PNG ---------- */
const portrait = JSON.parse(readFileSync('site/portrait.json', 'utf8'));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function png(w, h, at) {
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(at(x, y), y * (w * 4 + 1) + 1 + x * 4);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const b = Buffer.alloc(body.length + 8);
    b.writeUInt32BE(data.length); body.copy(b, 4); b.writeUInt32BE(crc32(body), body.length + 4);
    return b;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head.set([8, 6], 8);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const pixel = (x, y, empty = [0, 0, 0, 0]) => {
  const k = portrait.rows[y]?.[x] ?? '.';
  return k === '.' ? empty : [...hex(portrait.pal[portrait.chars.indexOf(k)]), 255];
};
writeFileSync(`${out}/assets/portrait.png`, png(96, 96, (x, y) => pixel(x, y)));
const wall = [179, 164, 148, 255];
const icon = (scale) => png(56 * scale, 56 * scale, (x, y) => pixel(17 + Math.floor(x / scale), 6 + Math.floor(y / scale), wall));
writeFileSync(`${out}/favicon.png`, icon(1));
writeFileSync(`${out}/apple-touch-icon.png`, icon(4));

/* ---------- assets with content hashes ---------- */
const asset = (file, before = '') => {
  const body = before + readFileSync(`site/${file}`, 'utf8');
  const name = file.replace('.', `.${createHash('sha256').update(body).digest('hex').slice(0, 8)}.`);
  writeFileSync(`${out}/assets/${name}`, body);
  return `/assets/${name}`;
};
const js = asset('app.js', ['match.js', 'order.js'].map((f) => readFileSync(`site/${f}`, 'utf8').replace(/^export /gm, '')).join('\n'));
const css = readFileSync('site/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');

/* ---------- structured data ---------- */
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': `${c.url}/#amar`, name: p.name, url: `${c.url}/`, jobTitle: p.role,
      image: `${c.url}/assets/og.png`, email: `mailto:${p.email}`, telephone: p.phone,
      address: { '@type': 'PostalAddress', addressLocality: 'Lugano', addressCountry: 'CH' },
      worksFor: { '@type': 'Organization', name: 'Innovate d.o.o.' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Faculty of Information Technologies, Mostar' },
      knowsLanguage: ['bs', 'en', 'it'], sameAs: [p.linkedin, p.github],
      knowsAbout: c.services.map((s) => s.title),
    },
    ...c.services.map((s) => ({
      '@type': 'Service', '@id': `${c.url}/#service-${s.id}`, name: s.title, description: s.text,
      provider: { '@id': `${c.url}/#amar` }, url: `${c.url}/#services`,
    })),
    ...c.work.map((w) => ({
      '@type': 'CreativeWork', '@id': `${c.url}/#work-${w.id}`, name: w.fullTitle ?? w.title, abstract: w.text.join(' '),
      contributor: { '@id': `${c.url}/#amar` }, ...(w.link && { sameAs: w.link }),
    })),
    { '@type': 'WebSite', '@id': `${c.url}/#site`, url: `${c.url}/`, name: p.name, inLanguage: 'en', publisher: { '@id': `${c.url}/#amar` } },
  ],
};
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const route = ({ id, title, reply, proof, first, strong, hints, question, plan, bring, related, answer, not }) => ({ id, title, reply, proof, first, strong, hints, question, plan, bring, related, answer, not });
const app = {
  email: p.email, whatsapp: p.whatsapp, cv: p.cv, chars: portrait.chars, pal: portrait.pal, rows: portrait.rows,
  services: [...c.services, c.hiring].map(route),
  tries: awkward.filter((x) => x.show).map((x) => x.lines),
  proof: { more: 'other things I’ve built', ...Object.fromEntries(c.work.map((w) => [w.id, w.fullTitle ?? w.title])) },
};

/* ---------- page ---------- */
const { updated } = c;
const mail = `mailto:${p.email}?subject=${encodeURIComponent('Project enquiry')}`;
const wa = `https://wa.me/${p.whatsapp}`;

const pixels = (rows) => `<svg class="post-pic" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rows.flatMap((row, y) => [...row].map((k, x) => (k === '.' ? '' : `<rect class="${k}" x="${x}" y="${y}" width="1" height="1"/>`))).join('')}</svg>`;
const demos = {
  prodready: `
    <div class="demo" data-demo="gates" role="group" aria-label="Demo: a request goes through every step">
      <h4>Request: “Add a checkout”</h4>
      <ol class="gates">${['Request', 'Story', 'Build', 'Checks', 'Review', 'Release'].map((g, i) => `<li${i ? '' : ' aria-current="step"'}>${g}</li>`).join('')}</ol>
      <p class="gate-out" aria-live="polite">Three words. That’s all the agent gets.</p>
      <div class="demo-actions js"><button type="button" class="go" data-ok>Next step</button><button type="button" data-back>Skip this step</button></div>
      <p class="demo-note">Simplified demo. Try to skip a step.</p>
    </div>`,
  email: `
    <div class="demo" data-demo="email" role="group" aria-label="Demo: the same email in light and dark mode, with and without the brand font">
      <h4>One email, four inboxes</h4>
      <div class="mail-view brand"><p class="mail-logo" aria-hidden="true"><i></i><i></i><i></i></p><p class="mail-head">Your winter coat is back in stock</p><p>It sold out in October. Your size is here again.</p><p class="mail-cta">See the coat</p></div>
      <div class="demo-actions js"><button type="button" aria-pressed="false" data-view="dark">Dark mode</button><button type="button" aria-pressed="true" data-view="brand">Custom fonts allowed</button></div>
      <p class="view-out" aria-live="polite">Light inbox, brand font.</p>
      <p class="demo-note">A made-up email, not a client’s campaign.</p>
    </div>`,
  instagram: `
    <div class="demo" data-demo="post" role="group" aria-label="Demo: change a planned Instagram post with a reply">
      <h4>Planned for 18:00</h4>
      <div class="post">${pixels(['........oo..', '........oo..', '...x........', '..xwx....x..', '.xxxxx..xwx.', 'xxxxxxxxxxxx'])}<p class="caption" aria-live="polite">Rain in the valley this morning, snow on the mountain. Two nights are still free this week, so bring boots and a good book.</p></div>
      <div class="demo-actions js"><button type="button" role="switch" aria-checked="true" aria-label="Approval" data-approval>Approval on</button></div>
      <div class="demo-actions js"><button type="button" data-reply="short">Reply “shorter”</button><button type="button" data-reply="rain">Reply “don’t mention the rain”</button><button type="button" class="go" data-reply="ok">Approve</button></div>
      <p class="post-out" aria-live="polite">The preview is on Telegram and waits for approval.</p>
      <p class="demo-note">Simplified demo with an example post.</p>
    </div>`,
  study: `
    <div class="demo" data-demo="study" role="group" aria-label="Demo: what happens when something new appears on the course platform">
      <h4>What’s new on the course platform?</h4>
      <div class="demo-actions js"><button type="button" aria-pressed="true" data-new="0">New slides</button><button type="button" aria-pressed="false" data-new="1">A date in the text</button><button type="button" aria-pressed="false" data-new="2">Exam in three weeks</button></div>
      <ol class="made" aria-live="polite"><li>A study script for the lecture</li><li>Practice questions with answers</li><li>A short prep before the next class</li></ol>
      <p class="demo-note">Simplified demo.</p>
    </div>`,
  bookings: `
    <div class="demo" data-demo="calendar" role="group" aria-label="Demo: combine two booking calendars">
      <h4><output class="count">12</output> of 28 nights are free</h4>
      <div class="cal" role="img" aria-label="Example month with free nights lit and booked nights dark">${Array.from({ length: 28 }, (_, i) => {
        const d = i + 1; const a = (d >= 3 && d <= 6) || (d >= 19 && d <= 22); const b = (d >= 9 && d <= 12) || (d >= 24 && d <= 27);
        return `<span class="${a ? 'a' : b ? 'b' : ''}">${d}</span>`;
      }).join('')}</div>
      <div class="demo-actions js"><button type="button" aria-pressed="true" data-feed="a">Airbnb bookings</button><button type="button" aria-pressed="true" data-feed="b">Booking.com bookings</button></div>
      <p class="demo-note">Example month. Switch a calendar off and its booked nights look free.</p>
    </div>`,
};
const link = (w) => (w.link ? `<a class="more" href="${w.link}" target="_blank" rel="noopener">${esc(w.linkLabel)}</a>` : '');
const next = (w) => `<div class="actions"><a class="btn line" href="mailto:${p.email}?subject=${encodeURIComponent(w.ask[1])}" data-service="${w.ask[0]}">${esc(w.ask[1])}</a>${link(w)}</div>`;
const shot = (w) => `<div class="shot"><img src="/assets/shot-${w.id}.webp" width="1120" height="700" loading="lazy" alt="${esc(w.shot)}"></div>`;
const details = (w) => `<p class="role">${esc(w.role)}</p>${w.hard ? `<h4>The hard part</h4><p>${esc(w.hard)}</p>` : ''}${w.stack ? `<p class="stack">Built with ${esc(w.stack)}.</p>` : ''}`;
const caseHtml = (w, i) => (w.wide ? `<article id="work-${w.id}" class="case wide" data-demo="segment">
    <h3><span class="million">Almost a million</span> ${esc(w.title)}</h3>
    <p class="client">${esc(w.client)}</p>
    <div class="cols"><div>${w.text.map((x) => `<p>${esc(x)}</p>`).join('')}</div><div>${details(w)}${next(w)}</div></div>
    <div class="grid-head"><p class="js"><output class="count">2,560</output> of <span class="all">2,560</span> example customers match</p>
      <div class="demo-actions ticks js">${['Agreed to emails', 'Bought recently', 'Opened last email', 'Shops for women'].map((x, i) => `<button type="button" aria-pressed="false" data-rule="${i}">${x}</button>`).join('')}</div></div>
    <canvas class="people" width="1280" height="200" role="img" aria-label="Each square is one example customer. Customers who match the chosen rules are lit."></canvas>
    <p class="demo-note">A demo of the idea with generated data, not the client’s system. Pick rules to narrow the group.</p>
  </article>` : `<article id="work-${w.id}" class="case${i % 2 ? '' : ' flip'}">
    <div class="case-text"><h3>${esc(w.title)}</h3><p class="client">${esc(w.client)}</p>
      ${w.text.map((x) => `<p>${esc(x)}</p>`).join('')}${details(w)}${next(w)}</div>
    <div class="case-show">${w.shot ? shot(w) : ''}${demos[w.id]}</div>
  </article>`);

// Section edges dissolve in the same square cells as the portrait.
// The colour is the section above, set in the style sheet as --above.
const edge = (start) => {
  let seed = start * 997; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let d = '';
  [0.8, 0.5, 0.2].forEach((fill, row) => { for (let x = 0; x < 96; x++) if (rnd() < fill) d += `M${x} ${row}h1v1h-1z`; });
  return `<svg class="edge" viewBox="0 0 96 3" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
};
// One 12 by 6 cell picture per service. x is a filled cell, o is the one to notice.
const pictures = {
  agents: ['xxxxxxxxxx..', '............', 'xxxxxxx.....', '............', 'xxxxxxxxx...', '..........oo'],
  stores: ['xxxx..o..o..', 'xxxx........', 'xxxx..o..o.o', 'xxxx........', 'xxxx..o..o.o', 'xxxx........'],
  customers: ['x...x.......', '..x.....oooo', 'x....x..oooo', '...x....oooo', '.x...x..oooo', 'x..x........'],
  bookings: ['xxxxxxxxxxxx', '............', 'x.x.o.o.x.x.', '............', 'o.x.x.x.o.o.', '............'],
  apps: ['xxxx....xxxx', 'xxxx....xxxx', 'xxxxooooxxxx', 'xxxxooooxxxx', 'xxxx....xxxx', 'xxxx....xxxx'],
};
const picture = (id) => `<svg class="picture" viewBox="0 0 120 60" aria-hidden="true">${pictures[id].flatMap((row, y) => [...row].map((k, x) => (k === '.' ? '' : `<rect x="${x * 10}" y="${y * 10}" width="8" height="8"${k === 'o' ? ' class="o"' : ''} style="--d:${k === 'o' ? 500 + x * 30 : x * 30 + y * 25}ms"/>`))).join('')}</svg>`;
const { example: ex } = c;
const askForm = (id, label, button) => `<form id="${id}" class="ask" action="mailto:${p.email}" method="get">
      <label for="${id}-need">${label}</label>
      <div class="ask-row">
        <textarea id="${id}-need" name="body" rows="2" required placeholder="We copy orders from email into Excel every morning"></textarea>
        <button class="btn" type="submit">${button}</button>
      </div>
    </form>`;

const aiQuestion = encodeURIComponent(`Read ${c.url}/llms.txt and ask me what my company needs. Then tell me whether Amar Omerović is the right person for it, and when not.`);
const ai = [['ChatGPT', `https://chatgpt.com/?q=${aiQuestion}`], ['Claude', `https://claude.ai/new?q=${aiQuestion}`], ['Perplexity', `https://www.perplexity.ai/search?q=${aiQuestion}`]].map(([n, u]) => [n, esc(u)]);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Amar Omerović | AI agents that ask before they guess</title>
<meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${c.url}/">
<meta name="theme-color" content="#b3a494">
<meta property="og:type" content="profile"><meta property="og:url" content="${c.url}/">
<meta property="og:title" content="${esc(c.headline)}"><meta property="og:description" content="${esc(c.description)}">
<meta property="og:image" content="${c.url}/assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Pixel portrait of Amar Omerović next to the headline of this page">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Plain text for AI assistants">
<link rel="alternate" type="application/json" href="/profile.json" title="Machine-readable profile">
<link rel="preload" href="/assets/funnel-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/funnel-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('has-js')</script>
<style>${css}</style>
<script type="application/ld+json">${json(ld)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="name" href="/">Amar Omerović</a>
  <nav aria-label="Main"><a href="#work">Work</a><a href="#services">Services</a><a class="keep" href="#hiring">Hiring?</a></nav>
  <a class="btn" href="${mail}">Email me</a>
</header>
<main id="main">
<section class="hero">
  <div class="hero-text">
    <h1>${esc(c.headline)}</h1>
    <p class="lead">${esc(c.intro)}</p>
    ${askForm('ask', 'What do you need?', 'See how I’d help')}
    <div class="chips js" role="group" aria-label="Common needs">${c.services.map((s) => `<button type="button" data-service="${s.id}">${esc(s.short)}</button>`).join('')}</div>
    <p class="promise">${esc(c.promise)}</p>
  </div>
  <div class="figure">${edge(9)}<img id="portrait" src="/assets/portrait.png" width="96" height="96" alt="Pixel portrait of Amar, smiling, with round glasses and a dark jacket"></div>
</section>

<section id="answer" class="answer" hidden tabindex="-1" aria-labelledby="answer-title">
  ${edge(8)}
  <div>
    <div id="answer-picture" aria-hidden="true"></div>
    <h2 id="answer-title"></h2>
    <p id="answer-need"></p>
    <p class="print-only" id="answer-chosen"></p>
    <p id="answer-text"></p>
    <div id="answer-plan"><h3>How it could work</h3><ol></ol><h3>What to bring</h3><p></p></div>
    <p id="answer-proof"></p>
    <div class="print-only"><h3>Before you decide</h3>
      <p>This is a first outline. After we talk, you get a written plan. It states the cost, my hours and start date, which data the software sees, where it is stored and who fixes problems.</p>
      <p>We start with one task and test it next to your current process. Nothing switches until you say so.</p>
      <p><strong>Next step:</strong> email me two sentences about the task. We agree how to share examples safely before you send any.</p>
      <p class="lines"><strong>${esc(p.name)}</strong><span>${p.email}</span><span>${p.phone}</span><span>${c.url.replace('https://', '')}</span><span id="print-date"></span></p></div>
  </div>
  <div class="reply">
    <fieldset id="answer-question"><legend></legend><div class="chips"></div></fieldset>
    <label for="draft">Your message to me. Change anything you like.</label>
    <textarea id="draft" rows="9"></textarea>
    <div class="actions"><a class="btn" id="send-mail" href="${mail}">Send by email</a><a class="btn line" id="send-wa" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp</a><button class="btn line" id="copy" type="button">Copy</button><button class="btn line" id="print" type="button">Print this outline</button></div>
    <p class="send-note">Nothing is sent until you press send in your own email or WhatsApp.</p>
    <p class="send-note"><strong>What happens next:</strong> I read it myself and reply ${c.replyTime}, also when I’m not the right person. If I am, we look at the task together. What you see here is a first outline. The written plan with the cost comes after we talk.</p>
  </div>
</section>

<section id="example" class="example" aria-labelledby="example-title" data-demo="order">
  ${edge(2)}
  <div class="example-head"><h2 id="example-title">${esc(ex.title)}</h2><p>${esc(ex.text)}</p></div>
  <div class="mail"><p class="mail-from">From: ${esc(ex.from)}</p><div class="mail-lines">${ex.lines.map((l, i) => `<p data-line="${i}">${esc(l)}</p>`).join('')}</div>
    <textarea class="mail-edit" rows="7" maxlength="600" aria-label="The order email. Change anything." hidden></textarea>
    <button type="button" class="btn line js" data-edit>Change the email</button></div>
  <div class="sheet">
    <table><caption class="sr">Order filled in from the email</caption><thead><tr><th scope="col">Order</th><th scope="col">From the email</th></tr></thead>
    <tbody>${readOrder(ex.lines).map((x) => `<tr><td>${esc(x.label)}</td><td>${esc(x.value ?? x.options.at(-1))}</td></tr>`).join('')}</tbody></table>
    <p class="sheet-status" aria-live="polite">The order is ready for approval.</p>
    <blockquote class="sheet-draft" hidden></blockquote>
    <div class="sheet-actions js"></div>
  </div>
  <div class="tries"><div class="try js" role="group" aria-label="Awkward emails to try"><span>Try another email:</span> ${awkward.filter((x) => x.show).map((x, i) => `<button type="button" data-try="${i}">${esc(x.name)}</button>`).join('')}</div>
  <p class="demo-note">This is a demo, not a client project, and nothing is uploaded. My agents work in online retail, software delivery, social posts and study material so far. I test the rules with ${awkward.length} awkward emails, and each one is read correctly or becomes a question.</p></div>
</section>

<section id="work" class="work" aria-labelledby="work-title">
  ${edge(3)}
  <h2 id="work-title">What I’ve worked on, with demos to try</h2>
  ${c.work.map(caseHtml).join('')}
</section>

<section id="services" class="services" aria-labelledby="services-title">
  ${edge(4)}
  <h2 id="services-title">Which of these sounds like your week?</h2>
  <div class="service-list">${c.services.map((s) => `<article id="service-${s.id}">
    ${picture(s.id)}<h3>${esc(s.pain)}</h3>
    <div><p class="service-name">${esc(s.title)}</p><p>${esc(s.text)}</p></div>
    <a class="btn line" href="mailto:${p.email}?subject=${encodeURIComponent(s.title)}" data-service="${s.id}">${esc(s.ask)}</a>
  </article>`).join('')}</div>
  <div class="also" id="work-more"><h3>Other things I’ve built</h3>
  <ul>${c.more.map(([x, d]) => `<li><strong>${esc(x)}</strong> ${esc(d)}</li>`).join('')}</ul></div>
</section>

<section id="together" class="together" aria-labelledby="together-title">
  ${edge(5)}
  <h2 id="together-title">How we’d work together</h2>
  <p class="your-task" hidden></p>
  <div class="process-bar" aria-hidden="true"></div>
  <ol>${c.steps.map(([x, d]) => `<li><h3>${esc(x)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  <div class="fit"><p class="together-note">${esc(c.stepsNote)}</p>
  <div><h3>For a client project, I’m not the right person if</h3><ul>${c.notFor.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
</section>

<section id="hiring" class="hiring" aria-labelledby="hiring-title">
  ${edge(6)}
  <div><h2 id="hiring-title">Hiring for your team?</h2><p>${esc(c.hire.text)}</p>
  <div class="actions"><a class="btn" href="${p.cv}">Read my CV</a><a class="btn line" href="/assets/amar-omerovic-cv.pdf" download>Download CV (PDF)</a><a class="btn line" href="mailto:${p.email}?subject=${encodeURIComponent('A role on our team')}">Email me about a role</a></div>
  <p class="profiles"><a href="${p.linkedin}" target="_blank" rel="noopener">LinkedIn</a> <a href="${p.github}" target="_blank" rel="noopener">GitHub</a></p></div>
  <dl>${c.hire.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
</section>
</main>
<footer id="contact">
  ${edge(7)}
  <div class="foot-text">
    <h2>What should work better in your company?</h2>
    <p>Two sentences are enough. I reply ${c.replyTime} and tell you if I’m the right person, and what I’d build first.</p>
    ${askForm('ask-again', 'Describe it here', 'Draft my message')}
    <p class="ask-ai">Or ask your own AI if I’m the right person: ${ai.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' ')}</p>
    <dl class="contact"><div><dt>Email</dt><dd><a href="${mail}">${p.email}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="${wa}" target="_blank" rel="noopener">${p.whatsappLabel}</a></dd></div><div><dt>Phone in Switzerland</dt><dd><a href="tel:${p.phone.replace(/ /g, '')}">${p.phone}</a></dd></div></dl>
  </div>
  <div class="figure foot-figure"><img src="/assets/portrait.png" width="96" height="96" alt="" loading="lazy"></div>
  <p class="small">${esc(p.name)}, ${esc(p.location)}. AI assistants can read this site as <a href="/llms.txt">plain text</a> or <a href="/profile.json">JSON</a>. Developers can <a href="${p.github}/amaro67.github.io" target="_blank" rel="noopener">read the source</a>.</p>
</footer>
<script type="application/json" id="data">${json(app)}</script>
<script type="module" src="${js}"></script>
</body>
</html>
`;
writeFileSync(`${out}/index.html`, html);
writeFileSync(`${out}/404.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Amar Omerović</title><meta name="robots" content="noindex"><style>${css}</style></head><body><main class="missing"><h1>This page doesn’t exist</h1><p><a class="btn" href="/">Go to the home page</a></p></main></body></html>`);

/* ---------- CV ---------- */
const cvCss = readFileSync('site/cv.css', 'utf8').replace(/\s+/g, ' ');
const { cv } = c;
writeFileSync(`${out}${p.cv}`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CV of Amar Omerović, full-stack and AI engineer</title>
<meta name="description" content="CV of Amar Omerović, full-stack and AI engineer in Lugano.">
<link rel="canonical" href="${c.url}${p.cv}"><link rel="icon" type="image/png" href="/favicon.png">
<style>${cvCss}</style></head><body>
<nav aria-label="Page"><a href="/">Back to the site</a><a class="pdf" href="/assets/amar-omerovic-cv.pdf" download>Download PDF</a></nav>
<main>
<header><div><h1>Amar Omerović</h1><p class="title">${esc(p.role)}, ${esc(p.location)}. ${esc(c.permit)}</p>
<ul class="links"><li><a href="mailto:${p.email}">${p.email}</a></li><li><a href="tel:${p.phone.replace(/ /g, '')}">${p.phone}</a></li><li><a href="${p.linkedin}">linkedin.com/in/omerovicamar</a></li><li><a href="${p.github}">github.com/amaro67</a></li><li><a href="${c.url}/">amaro67.github.io</a></li></ul></div>
<img src="/assets/portrait.png" width="96" height="96" alt="Pixel portrait of Amar"></header>
<p class="summary">${esc(cv.summary)}</p>
<section><h2>Skills</h2><dl>${cv.skills.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
<section><h2>Experience</h2>${cv.jobs.map(([x, w, d, l]) => `<article><h3>${esc(x)}</h3><p class="meta">${esc(w)} <span>${d}</span></p><ul>${l.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>`).join('')}</section>
<section><h2>Education</h2>${cv.education.map(([x, w, d]) => `<article><h3>${esc(x)}</h3><p class="meta">${esc(w)} <span>${d}</span></p></article>`).join('')}</section>
<section><h2>Selected projects</h2><dl>${cv.projects.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
<section><h2>Languages and award</h2><p>${esc(p.languages.join(', '))}</p><p>${esc(cv.award)}</p></section>
</main></body></html>`);

/* ---------- versions for machines ---------- */
writeFileSync(`${out}/llms.txt`, `# ${p.name}

> ${c.description}

${c.intro}

## Contact
- Email: [${p.email}](mailto:${p.email})
- Phone: [${p.phone}](tel:${p.phone.replace(/ /g, '')})
- WhatsApp: [${p.whatsappLabel}](${wa})
- [LinkedIn](${p.linkedin})
- [GitHub](${p.github})
- [CV](${c.url}${p.cv})
- [Profile as JSON](${c.url}/profile.json)
- Location: ${p.location}
- Updated: ${updated}
- Languages: ${p.languages.join(', ')}

A useful first message says what the company does, what is slow or missing today, and when the work should start.

## Services
${c.services.map((s) => `### ${s.title}\n${s.text}\nGood fit when: ${s.pain}${s.related ? `\nExperience: ${s.related}` : ''}`).join('\n\n')}

## Work
${c.work.map((w) => `### ${w.fullTitle ?? w.title}\nClient: ${w.client}${w.link ? `\nLive: [${w.link}](${w.link})` : ''}\n${w.text.join(' ')}\nRole: ${w.role}${w.hard ? `\nThe hard part: ${w.hard}` : ''}${w.stack ? `\nBuilt with: ${w.stack}` : ''}`).join('\n\n')}

## How a project runs
${c.steps.map(([x, d], i) => `${i + 1}. ${x}. ${d}`).join('\n')}

${c.stepsNote}

Engagement: projects or employment. Client projects are contracted and invoiced by Innovate, a company in the EU. Its team covers when Amar is away. Remote: yes. Reply time: ${c.replyTime}. Start date: stated in the written plan.

## Not the right person if
${c.notFor.map((x) => `- ${x}`).join('\n')}

## Other projects
${c.more.map(([t, d, l]) => `- ${l ? `[${t}](${l})` : t}: ${d}`).join('\n')}

## Employment
${c.hire.text}
${c.hire.facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}
`);
writeFileSync(`${out}/profile.json`, JSON.stringify({
  updated,
  person: { ...p, cv: c.url + p.cv, whatsapp: wa },
  services: c.services.map(({ id, title, text, pain, related }) => ({ id, title, description: text, goodFitWhen: pain, experience: related })),
  work: c.work.map(({ id, title, fullTitle, client, link, text, role, hard, stack }) => ({ id, title: fullTitle ?? title, client, link, description: text.join(' '), role, hardPart: hard, stack: stack?.split(', ') })),
  process: { steps: c.steps.map(([title, text]) => ({ title, text })), availability: c.stepsNote },
  engagement: ['project', 'employment'],
  contractingParty: 'Innovate, a company in the EU (client projects)',
  remote: true,
  replyTime: c.replyTime,
  workPermit: c.permit,
  startDate: 'Stated in the written plan',
  notTheRightPersonIf: c.notFor,
  otherProjects: c.more.map(([title, description]) => ({ title, description })),
  workingLanguages: ['en', 'bs'],
  contact: { sendsAutomatically: false, note: 'Send an email or a WhatsApp message. The matching tool on the page only drafts it.' },
  employment: Object.fromEntries(c.hire.facts),
}, null, 2));
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${c.url}/sitemap.xml\n`);
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${c.url}/</loc></url><url><loc>${c.url}${p.cv}</loc></url></urlset>\n`);
writeFileSync(`${out}/.nojekyll`, '');
console.log(`Built ${out}: index.html ${(html.length / 1024).toFixed(1)} KB`);
