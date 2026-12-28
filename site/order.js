// Reads a short English order email with plain rules.
// Every part of the email is either read, known small talk, or turned into a question. Nothing is dropped in silence.
const days = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|next week';
const months = 'january|february|march|april|may|june|july|august|september|october|november|december';
const units = 'boxes|box|cartons?|packs?|packets?|pallets?|bottles?|bags?|rolls?|pieces?|pcs|units?|kg|kilos?|litres?|liters?|sets?|pairs?|crates?|cans?|reams?|cases?';
const numbers = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
const vague = 'some|a few|few|several|many|a couple of|a couple|a bunch of|enough|more';
const range = String.raw`\d+\s*(?:or|to|-|–)\s*\d+`;
const amount = String.raw`${range}|\d+(?:[ .,]\d+)*|${vague}`;
const rx = (s, flags = 'i') => new RegExp(s, flags);

const either = (list) => list.split('|').map((w) => `[${w[0]}${w[0].toUpperCase()}]${w.slice(1)}`).join('|');

const start = rx(String.raw`^(.*?\b(?:need|want|order|send(?: us| me)?|have|get|like|take)\s+)?(?:(?:please|and|also|plus|then|the usual|our usual|another|an extra|extra|the|of)\s+)*(about |around |maybe |roughly |approx\.? |at least |up to )?(${amount})(?!\w)\s*(?:x\s+|(${units})\b)?\s*(?:more\s+)?(?:of\s+)?(?:the\s+|your\s+|those\s+)?(.*)$`);
const end = rx(String.raw`^(?:(?:please|and|also|the)\s+)*([a-z][\w /&-]*?)\s*(?:[:x–-]\s*|\s)(\d+)\s*(${units})?$`);
const doubt = /\b(?:stop|wait|hold|skip|avoid|ignore|but|between|per|each|every|daily|weekly|monthly|twice|arrived|ordered|sent|still|already|reduc\w*|increas\w*|lower|raise|return\w*|refund\w*|damaged|broken|missing|wrong|had|received|got|not|no|never|cancel\w*|instead|except|without|remove|unless|if|minus|less|change\w*|rather)\b|n['’]t\b/i;
// Only these openings before a number mean that something is being ordered.
const opening = /^(?:(?:hi|hello|hey|and|then)[\s,]+)?(?:please\s+)?(?:(?:(?:we|i)(?:'d| would|'ll| will)?|(?:can|could|may) (?:you|we|i))\s+)?(?:(?:also|please|just|now)\s+)*(?:like|need|want|take|order|get|send(?: us| me)?|(?:have(?!.*\bwe have\b)))(?:\s+to\s+(?:order|have|get|buy|take))?\s*$/i;
// Words that show the number was not read completely, or that the sentence says something else.
const leftover = /\b(?:next|last|after|before|any|than|then|when|between)\b|^(?:hundreds?|thousands?|dozens?|half|and a half|k)\b|^[^\p{L}]|\b(?:please|make|them|it|was|were|are|is|as well as|dozen|hundred|thousand)\b/iu;
const place = /\b(?:to|for|in|at) (?:the |our )?\p{Lu}/u;
const compound = /\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|few|some|several|half a)\s+(?:hundred|thousand|dozen)s?\b|\b(?:hundred|thousand)\s+(?:and\s+)?(?:\d|one|two|three|four|five|six|seven|eight|nine|ten|\w+teen|twelve|eleven|\w+ty)\b|\d\s*\/\s*\d|\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-](?:one|two|three|four|five|six|seven|eight|nine)\b/i;
const talk = [
  /^(?:good )?(?:morning|afternoon|evening)$/i,
  /^(?:we|i)(?:'d| would) like to order:?$/i,
  /^(?:our|my|the) order:?$/i,
  /^at the latest$/i,
  // Only a capitalised name may follow a greeting or a thank you. "Please hold" is an instruction, not small talk.
  rx(`^(?:${either('hi|hello|hey|dear|good morning|good afternoon|good evening|good day')})(?:\\s+(?:all|team|there|\\p{Lu}[\\p{L}.]*)){0,3}$`, 'u'),
  rx(`^(?:${either('many|kind|best|warm|with')}|\\s)*(?:${either('thanks|thank you|regards|wishes|cheers|greetings|please|pls|asap|best|yours|sincerely')}|BR|ASAP)(?:\\s+(?:in advance|a lot|again|so much|very much|\\p{Lu}[\\p{L}.]*)){0,2}$`, 'u'),
  /^(?:how are you(?: doing)?|hope you.*(?:well|fine|good)|(?:that )?(?:would be|is) (?:great|good|perfect|fine)|(?:we|i) need|(?:we|i)(?:['’]d| would) like|please send|our order|for us)$/i,
];
const first = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ASK = 'Ask the customer';
const OUT = 'Leave it out';

function quantity(text, unit, about) {
  const t = text.toLowerCase();
  const say = (n) => `${n} ${unit ?? 'pieces'}`;
  if (about) return { ask: `${first(about.trim())} ${t}?`, options: [say(t), ASK] };
  const two = t.match(/^(\d+)\s*(?:or|to|-|–)\s*(\d+)$/);
  if (two) return { ask: `${two[1]} or ${two[2]}?`, options: [say(two[1]), say(two[2])] };
  if (/^\d+$/.test(t)) {
    if (Number(t) === 0) return { ask: 'Zero?', options: [OUT, ASK] };
    return t.length < 6 ? { value: say(Number(t)) } : { ask: 'That many?', options: [ASK, OUT] };
  }
  // "1,500" can be fifteen hundred or one and a half, depending on where the customer writes from.
  if (/^\d{1,3}[.,]\d{3}$/.test(t)) return { ask: `${t.replace(/[.,]/, '')} or ${Number(t.replace(',', '.'))}?`, options: [say(t.replace(/[.,]/, '')), say(Number(t.replace(',', '.')))] };
  if (/^\d+[.,]\d{1,2}$/.test(t) && /^(?:kg|kilos?|lit(?:re|er)s?)$/.test(unit ?? '')) return { value: say(t.replace(',', '.')) };
  if (/^[1-9]\d{0,2}(?: \d{3})+$/.test(t)) return { value: say(t.replace(/ /g, '')) };
  if (/^\d+(?: \d+)+$/.test(t)) return { ask: `${t.split(' ')[0]} or ${t.replace(/ /g, '')}?`, options: [say(t.split(' ')[0]), say(t.replace(/ /g, ''))] };
  if (/^\d/.test(t)) return { ask: `“${text}”?`, options: [ASK, OUT] };
  return { ask: `How many is “${t}”?`, options: [ASK, OUT] };
}

const clean = (line) => line.replace(/^\s*(?:[-*•–]|\d+\))\s+/, '').replace(/’/g, "'").replace(/\b(\d+)\s*x\s*(?=\p{L}{2})/giu, '$1 ')
  .replace(rx(String.raw`(\d)(?=(?:${units})\b)`, 'gi'), '$1 ')
  .replace(/\ba dozen(?: of)?\b/gi, '12').replace(/\b(?:a|one) hundred\b/gi, '100')
  .replace(rx(String.raw`\b(?:a|an|one)\s+(?=(?:${units})\s+of\b)`, 'gi'), '1 ')
  .replace(rx(String.raw`\b(?:${Object.keys(numbers).join('|')})\b`, 'gi'), (w) => numbers[w.toLowerCase()]);

function readPart(part) {
  const lead = part.match(start);
  if (lead && !/\d/.test(lead[1] ?? '')) {
    if (lead[1] && (!opening.test(lead[1]) || /^(?:we|i) have\s*$/i.test(lead[1]))) return null;
    const label = lead[5].replace(/\s*\b(?:please|thanks|thank you|asap|for us|as well|too|as usual)[\s.:]*$/i, '').replace(/\s+(?:by|on|for|before|until)$/i, '').trim();
    const plain = label.replace(/\bsize \w+/i, '');
    if (/\p{L}{2}/u.test(label) && !leftover.test(label) && !place.test(label) && !/(?:^|\s)\d+(?:\s|$)|\b(?:or|and|maybe|perhaps|about)\b/i.test(plain) && !rx(`^(?:per|each|${days}|${months}|days?|weeks?|months?|hours?|minutes?|am|pm|o'clock|people|times?|details|info\\w*|questions?)\\b`).test(label)) {
      return { label: first(label), ...quantity(lead[3], lead[4]?.toLowerCase(), lead[2]) };
    }
    return null;
  }
  const tail = part.match(end);
  if (tail && !leftover.test(tail[1]) && !/\b(?:order|invoice|ref\w*|phone|tel|room|street|floor|number|nr|via|page|version|call|po|qty|quantity|items?|code|sku|art\w*|no|size|model)\b/i.test(tail[1])) return { label: first(tail[1].trim()), ...quantity(tail[2], tail[3]?.toLowerCase()) };
  return null;
}

const whereTo = rx(String.raw`(?:\b(?:please )?(?:deliver|ship)(?:y|ed)?(?: it| them| this| everything)? to:?|^(?:(?:delivery|shipping) )?address:)\s+(.+?)(?=\s+(?:and|by|on|with|before|until|next|this)\s|[\s,]+(?:${days}|\d{1,2}(?:st|nd|rd|th)? (?:${months})|(?:${months}) \d)\b|[!?;]|(?<!\b\p{L}{1,3}|str)\.(?:\s+(?!\d)|$)|$)`, 'iu');

export function readOrder(lines) {
  const rows = [];
  const delivery = { 'Deliver to': [], 'Delivery day': [] };
  lines.forEach((raw, from) => {
    let line = clean(raw).trim();
    if (!line) return;
    const unread = (what) => rows.push({ kind: 'unread', from, label: `“${what.length > 60 ? `${what.slice(0, 57)}...` : what}”`, ask: 'What does this mean?', options: [ASK, 'Ignore it'] });
    // A refusal or a condition changes the meaning of everything around it, so a person reads the line.
    if (doubt.test(line) || compound.test(raw) || (/\d/.test(line) && raw.includes('?') && !/\b(?:can|could|may|would|please)\b/i.test(line))) { unread(raw.trim()); return; }
    const take = (label, pattern, value) => {
      line = line.replace(pattern, (...m) => { delivery[label].push({ from, value: first(value(m).trim()) }); return ' , '; });
    };
    take('Deliver to', /\b(?:to )?(?:the )?(?:same|usual) address(?: as (?:last time|before|always|usual))?/i, () => 'Same address as last order');
    // An address runs to the end of its sentence, or to the day. "Bahnhofstr. 12, 8001 Zurich" is one address.
    const address = line.match(whereTo);
    if (address) {
      const value = address[1].replace(/[\s,]+(?:please|pls|thanks|thank you)?[\s,.]*$/i, '');
      // A number followed by a small word is probably an item, so a person looks at the line.
      if (/\d\s+\p{Ll}/u.test(value) || !value) { unread(raw.trim()); return; }
      delivery['Deliver to'].push({ from, value: first(value) });
      line = line.replace(whereTo, ' , ');
    }
    take('Delivery day', rx(String.raw`(?:\b(?:by|on|for|before|until|delivery|deliver)\s+)*\b(\d{1,2}(?:st|nd|rd|th)?(?: of)? (?:${months})|(?:${months}) \d{1,2}(?:st|nd|rd|th)?)\b`, 'gi'), (m) => m[1]);
    take('Delivery day', rx(String.raw`(?:\b(?:by|on|for|before|until|or|delivery|deliver)\s+)*\b((?:next |this )?(?:${days}))\b(?:\s+(?:morning|afternoon))?`, 'gi'), (m) => m[1].toLowerCase());
    let asked = null;
    for (const piece of line.split(rx(String.raw`\s*,(?!\d)\s*|\s*[;!?+]\s*|\.(?!\d)\s*|\s+(?:and|plus)\s+(?=\d|(?:${vague})\b)`))) {
      const part = piece.trim().replace(/^(?:and|or)$/i, '');
      if (!part || talk.some((t) => t.test(part))) continue;
      const row = readPart(part);
      if (row) rows.push({ kind: 'item', from, ...row });
      // A name on its own after a greeting or at the end is a signature.
      else if (/^\p{Lu}[\p{L}.]+(?: \p{Lu}[\p{L}.]+)?$/u.test(part) && (/\b(?:thanks|regards|cheers|best|hi|hello|dear|wishes)\b/i.test(raw) || (from === lines.length - 1 && /\b(?:thanks|thank you|regards|cheers|best|wishes|greetings)\b/i.test(lines[from - 1] ?? '')))) continue;
      else if (!asked) { unread(part); asked = rows.at(-1); }
      // Two unclear parts: show the whole line, so nothing disappears.
      else asked.label = `“${raw.trim().length > 60 ? `${raw.trim().slice(0, 57)}...` : raw.trim()}”`;
    }
  });
  const where = Object.entries(delivery).flatMap(([label, found]) => {
    const values = [...new Set(found.flatMap((f) => f.value.split(/\s+or\s+/i)).map(first))];
    if (!values.length) return [];
    return [{ kind: 'delivery', from: found[0].from, label, ...(values.length === 1 ? { value: values[0] } : { ask: `${values.join(' or ')}?`, options: [...values, ASK] }) }];
  });
  // Delivery details first, then what is clear, then what needs a person.
  return [...where, ...rows].sort((a, b) => Boolean(a.ask) - Boolean(b.ask));
}
