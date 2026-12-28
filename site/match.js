// Matches a described need to a service. Runs in the browser, for visitors and for their AI agents.
export const words = (s) => s.toLowerCase().replace(/đ/g, 'dj').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9+#.-]*[a-z0-9+#]/g) ?? [];

// "We don't need a website, we need ..." must not count as a need for a website.
const negated = /\b(?:do not|don['’]?t|not|no longer|ne|nicht|kein\w*|non)\s+(?:(?:need|want)(?!\s+to\b)|looking for|treba\w*|zel\w*|brauch\w*|a|an)\b.*?(?:[,.;]|\b(?:but|ali|vec|nego|sondern|aber|ma)\b)/gi;

// A request for several people is neither one of the services nor a job for Amar, so a person answers it.
const severalPeople = /\b(?:need|want|looking for|hire)\b[^.]{0,30}\b(?:team of|(?:\d+|two|three|four|five|six|seven|eight|nine|ten) (?:\w+ )?(?:developers|engineers|programmers))\b/i;

// The limits stated on the page. They come before any service.
const limits = [
  [/\b24\s*\/\s*7\b|\b(?:a)?round the clock\b|\brund um die uhr\b/i, 'You need support around the clock.'],
  [/\bfull[- ]time\b[^.]*\b(?:tomorrow|immediately|right away)\b/i, 'You need someone on it full-time from tomorrow.'],
];

export function match(need, services) {
  const used = [...new Set(words(need.replace(negated, ' ')))];
  // Strong words name the job itself, plain words only hint at it. A trailing * matches any ending.
  const hit = (list, w) => list.some((k) => (k.endsWith('*') ? w.startsWith(k.slice(0, -1)) : w === k));
  const ranked = services.filter((s) => !used.some((w) => hit(s.not ?? [], w))).map((service) => {
    // A first word, such as "integrate", says more than the product names around it.
    const lead = used.filter((w) => hit(service.first ?? [], w));
    const strong = used.filter((w) => !lead.includes(w) && hit(service.strong, w));
    const hints = used.filter((w) => !lead.includes(w) && !strong.includes(w) && hit(service.hints, w));
    return { service, words: [...lead, ...strong, ...hints], score: lead.length * 12 + strong.length * 5 + hints.length };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  const [first, second] = severalPeople.test(need) ? [] : ranked;
  const limit = limits.find(([r]) => r.test(need))?.[1] ?? null;
  return {
    limit,
    service: first?.service ?? null,
    other: second?.service ?? null,
    // Sure only with a strong word and a clear lead. Otherwise the page asks instead of guessing.
    sure: !limit && Boolean(first) && first.score >= 5 && first.score - (second?.score ?? 0) >= 3,
    ranked,
  };
}
