// Single source for the page, the structured data, llms.txt and profile.json.
export const url = 'https://amaro67.github.io';

export const person = {
  name: 'Amar Omerović',
  role: 'Full-stack and AI engineer',
  location: 'Lugano, Switzerland',
  email: 'civoremorama@gmail.com',
  whatsapp: '387603522757',
  whatsappLabel: '+387 60 352 2757',
  phone: '+41 67 255 46 51',
  linkedin: 'https://www.linkedin.com/in/omerovicamar/',
  github: 'https://github.com/amaro67',
  cv: '/amar-omerovic-cv.html',
  languages: ['Bosnian (native)', 'English (fluent)', 'Italian (basic)'],
};

export const headline = 'AI agents that ask before they guess';
export const intro =
  'I’m Amar Omerović, an engineer in Lugano. I build AI agents for routine work, and online stores and websites your team can run. At Innovate, I’m on the team behind Tom Tailor’s online store.';
// Change this by hand when the facts on the site change.
export const updated = '2026-12-28';
export const promise = 'You get a written plan with the cost first. We test one task next to your current process. Nothing switches until you say so.';
export const description =
  'Amar Omerović builds online stores, customer platforms, AI agents and booking websites for companies. Based in Lugano, working with clients anywhere.';

const list = (s) => s.trim().split(/\s+/);
export const services = [
  {
    id: 'agents',
    title: 'AI agents for repeat work',
    short: 'Repeated manual work',
    pain: 'Your team repeats the same task every day',
    ask: 'Hand over a task',
    text: 'An agent reads, writes, translates or checks, inside the tools you already use. It flags anything unclear, and a person approves before anything goes out.',
    reply: 'Software can do the repeat steps, such as reading each order or invoice, preparing the entry for your system and flagging anything unclear. Your team checks the exceptions.',
    proof: 'prodready',
    question: ['How often does it happen?', ['Every day', 'Every week', 'Now and then']],
    plan: ['An email, form or document arrives as it does today.', 'The agent reads it and prepares a draft entry for your system.', 'If something is unclear, it stops and asks your team.', 'A person approves before anything is saved or sent.'],
    bring: 'Ten examples, including the awkward ones, with names and prices hidden. And the person who does the task today.',
    answer: 'An agent could prepare this for your team',
    related: 'My agents work in online retail, software delivery, social posts and study material so far, not order entry. The principle is the same: agents prepare and people approve. That’s why we start with one task and compare the results.',
    strong: list('ai ki agent* automat* chatgpt gpt* claude llm chatbot* retype* types retyping rekey* re-key* keying typed warenwirtschaft* mcp rag typing entering eingeben manuell* lieferschein* copy copying paste manually manual erp sap pantheon datev invoice* pdf* faktur* fatture racun* rechnung* tippen abtippen erfass* ubertrag* bestellung* unosimo unosi prepisuj* prekucava* rucno narudzb* narudzben* ordini* inserire enter translate translation* translating instagram telegram social-media prevod* prijevod* ubersetz* vjestack* umjetn* repetitive'),
    hints: list('type every day daily morning weekly hand orders order documents document email emails excel jeden tag taglich svaki dan jutro mejl* mail* dokument* reports support assistant'),
  },
  {
    id: 'stores',
    title: 'Online stores and content systems',
    short: 'Online store',
    pain: 'Your store slows you down in new markets',
    ask: 'Talk about my store',
    text: 'One store for several countries and languages, where your marketing team changes pages and texts itself. I can improve the one you have or build a new one.',
    reply: 'I can build a new store or content system, or improve the one you have. The first question is what holds back sales today: speed, languages, content or checkout.',
    proof: 'retail',
    answer: 'Let’s find what holds your store back',
    question: ['What do you have today?', ['A store that needs work', 'No store yet']],
    plan: ['We look at what holds back sales: speed, languages, content or checkout.', 'One market goes first, so you can judge the result.', 'Your marketing team learns to change pages and texts.', 'The other markets follow.'],
    bring: 'A list of your markets and the three things your team complains about most.',
    strong: list('shop webshop web-shop store e-commerce ecommerce checkout cms shopify woocommerce wordpress sitefinity medusa onlineshop* storefront* next.js prodavnic* trgovin* negozio multilingual'),
    hints: list('online sell selling catalog* products product market markets countries country languages content payments cart prodaj* proizvod* trzist* kosaric* verkauf* produkte vendere prodotti'),
  },
  {
    id: 'customers',
    title: 'Customer data and email',
    short: 'Customer data and email',
    pain: 'The same customer sits in three systems',
    ask: 'Sort out my customer data',
    text: 'One place for every customer, with groups your team can build and emails that go out at the right moment. Consent and deletion are part of it from the start.',
    reply: 'This starts with bringing your customer data into one place. Groups and automatic emails come on top, so your team can use them without a developer.',
    proof: 'retail',
    answer: 'One place for every customer',
    question: ['Where is the data now?', ['In several systems', 'Mostly in Excel', 'In one system we’ve outgrown']],
    plan: ['We list every place that holds customer data.', 'Duplicates become one profile per person.', 'Your team builds groups and emails on top.', 'Consent and deletion work from the first day.'],
    bring: 'The names of the systems and one example export with made-up or hidden personal data.',
    strong: list('crm cdp salesforce hubspot kupc* segment* newsletter* campaign* mailchimp activecampaign sendgrid klaviyo loyalty gdpr dsgvo consent kampanj* kampagn* campagn* lojalnost* kundendaten* duplicate* customer-data'),
    hints: list('template templates customer customers data database email emails marketing audience dashboard analytics spreadsheets tabel* podaci podatke baza bazu klijent* kunden daten clienti dati'),
  },
  {
    id: 'bookings',
    title: 'Websites that bring enquiries',
    short: 'Website or bookings',
    pain: 'Visitors leave before they book or ask',
    ask: 'Talk about my website',
    text: 'Fast websites for smaller businesses, with live availability, bookings or enquiries that reach your phone.',
    reply: 'You need a focused website where a visitor can check, book or ask within a minute, and the enquiry reaches your phone.',
    proof: 'bookings',
    answer: 'Let visitors check, book or ask in a minute',
    question: ['What should a visitor do?', ['Book a date', 'Ask a question', 'Call you']],
    plan: ['We pick the one thing a visitor should do.', 'The site shows live availability or a short way to ask.', 'Enquiries reach your phone.', 'You see which pages bring them.'],
    bring: 'Your current site or listings, and the questions people ask you most.',
    strong: list('internetseite* internetauftritt* website* homepage booking* reservation* appointment* airbnb rezervacij* termin* apartman* apartment* hotel* restaurant* restoran* webseite* buchung* ferienwohnung* sito prenotazion* sajt* landing seo'),
    hints: list('stranic* calendar* kalendar* availability enquiries leads google rental rooms upit* najam visitors'),
  },
  {
    id: 'apps',
    title: 'Apps and connections between systems',
    short: 'App or integration',
    pain: 'Your tools don’t talk to each other',
    ask: 'Connect my systems',
    text: 'Web and mobile apps for your own process, and the connections that move data between the systems you already pay for.',
    reply: 'This sounds like a custom app or a connection between systems. Tell me which tools are involved and who uses them.',
    proof: 'more',
    answer: 'Let’s connect what you already use',
    question: ['Who will use it?', ['Our team', 'Our customers', 'Only our systems']],
    plan: ['We draw the path your data takes today.', 'One connection or screen goes first.', 'It runs next to your current process until you trust it.', 'Then we add the next one.'],
    bring: 'The names of the tools involved and who looks after each one.',
    first: list('integrat* integracij* connect collegare povez* sync synchroni* usklad* comunica* schnittstelle*'),
    strong: list('freelance* contractor* skladist* migrat* pipeline* legacy saas mvp app apps api apis integrat* integracij* integration* schnittstelle* aplikacij* mobile mobiln* ios android flutter configurator* konfigurator* portal* software-development dashboard-app connect povez* povežu collegare sync synchroni* scheduler verbinden'),
    hints: list('react angular .net typescript node platform developer* system systems tool tools sistem* warehouse lager* driver* 3d custom software'),
  },
];

export const hiring = {
  id: 'hiring',
  title: 'A role on your team',
  reply: 'Yes, I’m open to talking about a role. My CV has the details your team will ask for.',
  // Someone who asks for a contractor wants a project, not an employee.
  not: list('freelance* contractor* contract freiberuf* honorar*'),
  strong: list('hire hiring recruit* vacancy vacancies full-time part-time employee cv resume zaposl* posao mitarbeiter* stelle* einstellen developer* engineer* programer* entwickler*'),
  hints: list('job role position team senior react angular .net typescript'),
};

// A fictional order, used in the live example.
export const example = {
  title: 'See how an agent would do the retyping',
  text: 'Change the email and try to confuse it. This demo uses simple rules in your browser. In a real project an AI model does the reading, and it still asks when it isn’t sure.',
  from: 'Petra, office supplies buyer',
  lines: [
    'Hi, same address as last time please.',
    'We need 40 boxes of the blue folders,',
    '6 cartons of A4 paper',
    'and 12 0 of the large envelopes.',
    'Thursday would be great. Thanks, Petra',
  ],
};

// Client systems are named and described in general terms only. Their design and code stay with the client.
export const work = [
  {
    id: 'retail',
    wide: true,
    ask: ['stores', 'Talk about my store or customer data'],
    title: 'customers in one platform, and a store in eight languages',
    fullTitle: 'Almost a million customers in one platform, and a store in eight languages',
    client: 'Tom Tailor, with the team at Innovate',
    text: [
      'A store in eight languages needs every page and text eight times. AI agents help prepare them, and the marketing team decides what goes live.',
      'I work on that store, and on the platform that keeps customer data and emails in one place.',
    ],
    role: 'I’m one of the developers, and I work on everything from the database to the page a customer sees.',
  },
  {
    id: 'email',
    ask: ['customers', 'Ask about emails like this'],
    title: 'Emails that keep the brand’s font, in light and dark mode',
    client: 'Customer platform, with the team at Innovate',
    text: [
      'The platform has its own email builder. A marketing team puts an email together from blocks, uses the brand’s own font and sees it before it goes out. No developer is needed.',
    ],
    role: 'I work on the builder with the team at Innovate.',
    hard: 'Many email apps ignore custom fonts, and some change the colours in dark mode. So a line can go out as a picture in the brand’s font, a similar font is ready as a fallback, and logos and icons carry their own background.',
  },
  {
    id: 'prodready',
    ask: ['agents', 'Ask about agents for my team'],
    shot: 'Home page of prodready.si, a world of blocks with a gate, a conveyor belt and a rocket',
    title: 'Agents that can’t skip a step',
    client: 'prodready, a free product by Innovate',
    link: 'https://prodready.si',
    linkLabel: 'Visit prodready.si',
    text: [
      'AI often says a job is done when it isn’t. prodready makes agents that write software prove each step before they start the next one, and a person decides the release.',
    ],
    role: 'I work on it with the team at Innovate, and I’m responsible for the implementation.',
    hard: 'An agent agrees to a rule and then forgets it. So prodready doesn’t remind the agent. It refuses the next step until the last one is done.',
  },
  {
    id: 'bookings',
    ask: ['bookings', 'Ask about a booking site like this'],
    shot: 'Home page of marsal.ba with an aerial view of the snowy mountain',
    title: 'Two booking calendars, one honest answer',
    client: 'Maršal Penthouse, Bjelašnica',
    link: 'https://marsal.ba',
    linkLabel: 'Visit marsal.ba',
    text: [
      'The apartment is listed on both Airbnb and Booking.com. Its own website reads both calendars and shows guests only the nights that are really free. They pick dates, and the enquiry opens in WhatsApp.',
    ],
    role: 'I designed, built and run this one myself.',
    hard: 'The calendars can be a few minutes behind. So the site sends an enquiry instead of promising a booking, and the host confirms each stay.',
    stack: 'Astro, TypeScript, Cloudflare Workers',
  },
  {
    id: 'instagram',
    ask: ['agents', 'Ask about posts like this'],
    title: 'An apartment that runs its own Instagram',
    client: 'Maršal Penthouse, Bjelašnica',
    link: 'https://www.instagram.com/marsal.bjelasnica/',
    linkLabel: 'See the profile',
    text: [
      'An agent checks the weather and the free nights, writes the post, draws the picture and publishes it. I see each post on Telegram first and can change it with a plain reply, such as “shorter”.',
      'Approval can be switched on or off. On, nothing goes out until I approve it. Off, posts go out on schedule.',
      'I also look after the apartment’s Google Business profile: details, photos, reviews and posts.',
    ],
    role: 'I designed, built and run this one myself.',
    hard: 'A model likes to invent a nice fact. So this one can only pick from checked facts with a source and real guest reviews, and a second check looks at every picture.',
    stack: 'TypeScript, Cloudflare Workers, Claude, the Instagram and Telegram APIs',
  },
  {
    id: 'study',
    ask: ['agents', 'Ask about sorting documents'],
    shot: 'The Today page of the study dashboard on a November day: a study plan, three classes with rooms, and three things to hand in',
    shotHeight: 1415,
    title: 'A semester that sorts itself',
    client: 'My own master’s at USI, Lugano',
    text: [
      'New slides, assignments and grades come in from the university’s course platform by themselves. Agents turn them into study scripts, practice questions and a weekly review. At 7 every morning, Telegram tells me what needs doing today.',
    ],
    role: 'I designed and built it, and I use it for my own studies.',
    hard: 'A wrong deadline is worse than none. So every deadline and definition keeps its source, down to the page and the quote, and I confirm the deadlines an agent found in a text.',
    stack: 'Python, GitHub Actions, Cloudflare, Claude, the Telegram API',
  },
];

export const steps = [
  ['You show me the task', 'I talk with the person who does it today. Bring a few real examples, including the awkward ones.'],
  ['You get a written plan', 'It says what I’ll build, what it costs, which data the software sees and where that data is stored.'],
  ['We test it next to your current process', 'We start with one task. Your team keeps working as usual and compares the results. Nothing switches until you say so.'],
  ['You switch when it works', 'Your team gets a short guide. The written plan names who fixes problems and how fast. When I’m away, my team covers for me.'],
];
export const stepsNote = 'You deal with me from the first call to the switch. Your contract and invoice come from Innovate, the EU company I work with, and its team is behind me. I also study at USI in Lugano, so your plan states my hours and a start date. If I can’t fit your project in, I’ll say so. We work in English or Bosnian.';

export const replyTime = 'within 3 working days';
export const permit = 'Swiss B permit, can be adapted for the role';
export const notFor = [
  'You need support around the clock.',
  'You need someone on it full-time from tomorrow.',
];

export const more = [
  ['3D furniture configurator', 'Customers change frame, doors and handles in 3D, see the price update and pay online.'],
  ['Ticket sales platform', 'A desktop app for organisers and a mobile app for visitors, with QR entry and card payments.'],
  ['Restaurant reservations', 'Guests book a table and leave reviews. Restaurants manage tables and bookings.'],
  ['Email countdown timers', 'A small service that draws live countdown images for marketing emails.'],
];

export const hire = {
  text: 'I’m also open to a role on a product team. I work across the whole product, from the database to the screen, and I build AI tools that leave the decision to people. I’ve worked professionally since 2021, first freelance and alongside my degree.',
  facts: [
    ['Now', 'Full-stack and AI engineer at Innovate, since 2024'],
    ['Strongest in', 'TypeScript, React, Next.js, Node.js, .NET, Angular, PostgreSQL, Python, AI agents'],
    ['Studies', 'Master’s at USI Lugano, in progress. BSc in Computer Science, FIT Mostar'],
    ['Languages', 'Bosnian, English, basic Italian'],
    ['Work permit', permit],
  ],
};

export const cv = {
  summary: 'Full-stack and AI engineer in Lugano. With the team at Innovate, I work on Tom Tailor’s online store and customer platform, and on prodready.si. Professional experience since 2021, first freelance and alongside my degree. I’m also studying for a master’s in Management and Informatics at USI.',
  skills: [
    ['Core', 'TypeScript, React, Next.js, Node.js, .NET / C#, Angular, PostgreSQL, Python'],
    ['AI', 'Anthropic SDK, AI agents with human approval, MCP servers, Claude Code'],
    ['Also', 'FastAPI, SQL Server, Redis, RabbitMQ, Docker, Stripe, Three.js, Flutter, Sitefinity, WordPress'],
  ],
  jobs: [
    ['Full-Stack and AI Engineer', 'Innovate, Slovenia', '2024 to now', [
      'Work with the team on Tom Tailor’s online store in eight languages, where AI agents prepare content and people approve it.',
      'One of the developers of a customer platform with almost a million profiles. I work on everything from the database to the email builder, with custom fonts and dark mode.',
      'Responsible for the implementation of prodready.si, a free delivery process for teams that build software with AI agents.',
      'Earlier: web features and integrations in .NET.',
    ]],
    ['Freelance Full-Stack Developer', 'Independent', '2021 to now', [
      'Build web apps, booking websites and AI tools for clients, alongside my studies and main job. Angular, React, .NET and Python.',
      'Built marsal.ba, which combines the Airbnb and Booking.com calendars of an apartment into one live view.',
      'Built the agent that plans, writes and publishes the apartment’s Instagram posts, with changes by Telegram reply.',
    ]],
    ['Software Engineering Intern', 'Klika', '2023', ['Worked on .NET and SQL Server alongside senior developers as part of the university programme.']],
    ['WordPress Developer', 'The Simple, Sarajevo', '2022 to 2023', ['Customised themes and plugins for WooCommerce stores and worked on their loading speed.']],
  ],
  projects: [
    ['AI toolkit for frontend teams', 'Seven agents and thirty commands that take a Figma design to reviewed code. TypeScript, MCP.'],
    ['Study automation', 'Pulls course material from the university platform. Agents write scripts, questions and a daily plan. Python, Claude.'],
    ['3D furniture configurator', 'Live 3D changes, price updates and Stripe payment. React, Three.js, Node.js, PostgreSQL.'],
    ['Ticket sales platform', 'Desktop app for organisers, mobile app for visitors, QR entry. .NET 8, Flutter, RabbitMQ, Stripe.'],
  ],
  education: [
    ['Master in Management and Informatics', 'USI, Università della Svizzera italiana, Lugano', '2026 to now'],
    ['BSc in Computer Science, completed', 'Faculty of Information Technologies, Mostar', '2021 to 2026'],
  ],
  award: 'Second place, SMART NIKŠIĆ hackathon',
};
