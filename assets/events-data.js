/* IEMDEV · the seven events. Edit here; the home page, event pages and posters all read this file. */
window.IEMDEV_EVENTS = [
  {
    slug: 'nexverse', no: '01', name: 'NEXVERSE', kind: 'Hackathon', glyph: '8H',
    tag: '8-hour hackathon · MLH Powered', accent: '#7dffb0',
    partners: [
      { name: 'MLH', role: 'Powered by', logo: 'assets/partners/mlh.svg', url: 'https://mlh.io', wordmark: true },
      { name: 'Studio1', role: 'Hackathon partner', logo: 'assets/partners/studio1.svg', url: 'https://www.studio1hq.com' },
      { name: 'Gemini', role: 'AI partner', logo: 'assets/partners/gemini.png', url: 'https://gemini.google.com', wordmark: true },
    ],
    short: 'Eight hours to take an idea from a blank repo to a demo people can click.',
    long: [
      'NEXVERSE is the flagship of IEMDEV: an 8-hour, MLH Powered hackathon. Pick a problem, build something that works, and show it before the clock runs out.',
      'Eight hours is short on purpose. Scope small, ship fast, and let the demo do the talking. Tracks, team rules, judging and prizes are announced here first.'
    ],
    link: null
  },
  {
    slug: 'tech-trivia', no: '02', name: 'Tech Trivia', kind: 'Quiz', glyph: '?',
    tag: 'Tech quiz', accent: '#ffc21a',
    partners: [{ name: 'IEM Quiz Club', role: 'Powered by', logo: 'assets/partners/iem-quiz-club.png' }],
    short: 'A fast-fire quiz on code, computers and the internet. Think fast, answer faster.',
    long: [
      'Tech Trivia is the quiz of IEMDEV: questions on programming, computer history, the internet and the tech you use every day.',
      'Know your bits from your bytes? Prove it. Rounds, team size and prizes are announced here first.'
    ],
    link: null
  },
  {
    slug: 'blockchain-workshop', no: '03', name: 'Blockchain Workshop', kind: 'Workshop', glyph: '#',
    tag: 'Hands-on workshop', accent: '#5ce1ff',
    short: 'How blockchains really work, from hashes and blocks to what people build on them.',
    long: [
      'The Blockchain Workshop takes you under the hood: what a hash is, how blocks link into a chain, and why changing one block breaks every block after it.',
      'Come curious, leave knowing how the pieces fit. Session timing and anything to install beforehand are announced here first.'
    ],
    link: null
  },
  {
    slug: 'agentic-ai-workshop', no: '04', name: 'Agentic AI Workshop', kind: 'Workshop', glyph: 'AI',
    tag: 'Hands-on workshop', accent: '#b69bff',
    partners: [{ name: 'AIZenera', role: 'Workshop partner', logo: 'assets/partners/aizenera.png', url: 'https://aizenera.com' }],
    short: 'How AI agents plan, use tools and act on their own, and how to build one.',
    long: [
      'Chatbots answer. Agents act. The Agentic AI Workshop shows how an AI agent breaks a goal into steps, calls tools, checks what happened and tries again.',
      'You will see how the loop works and how to build your own. Session timing and setup notes are announced here first.'
    ],
    link: null
  },
  {
    slug: 'treasure-hunt', no: '05', name: 'Treasure Hunt', kind: 'Hunt', glyph: 'X',
    tag: 'Campus treasure hunt', accent: '#ff9a3c',
    short: 'Crack the clues, race across campus and find the treasure before anyone else.',
    long: [
      'Treasure Hunt turns IEM Salt Lake into a map. Every clue leads to the next, and only the sharpest team reaches the X first.',
      'Bring your brains and your running shoes. Team size, rules and prizes are announced here first.'
    ],
    link: null
  },
  {
    slug: 'prompt-verse', no: '06', name: 'Prompt Verse', kind: 'Prompt Wars', glyph: 'VS',
    tag: 'Prompt Wars', accent: '#ff5a6e',
    short: 'Head-to-head prompt battles. Same task, two prompters, one winner.',
    long: [
      'Prompt Verse is Prompt Wars: you and a rival get the same challenge, and the better prompt wins the round.',
      'Words are the only weapon. Bracket format, rules and prizes are announced here first.'
    ],
    link: null
  },
  {
    slug: 'meme-a-thon', no: '07', name: 'Meme-A-Thon', kind: 'Reel contest', glyph: '▶',
    tag: 'Reel & meme competition', accent: '#ff6fb5',
    short: 'Make the reel that sells IEMDEV. Funniest, most shareable entry wins.',
    long: [
      'Meme-A-Thon is a reel competition with one brief: promote IEMDEV. Make people laugh, make them share, make them want to be there.',
      'Your phone is your studio. The brief, how to submit and how entries are judged are announced here first.'
    ],
    link: null
  }
];
window.IEMDEV_FEST = { dates: '9–10 January', venue: 'IEM Salt Lake', city: 'Kolkata', icsStart: '20270109', icsEnd: '20270111' };
