// Claude Wrapped: helpers shared by the Claude Code scanner and the claude.ai chat export reader.

export const GAP_CAP_MS = 10 * 60 * 1000; // idle gaps longer than this do not count as active time

// Use-case "genres", scored from the first prompts of each session or chat.
export const CATEGORIES = [
  ['Building apps & sites', /\b(build|app|website|site|landing page|component|frontend|front-end|react|next\.?js|ui|page|feature|implement|dashboard|game|prototype|mvp|extension)\b/g],
  ['Fixing bugs', /\b(bug|bugs|error|errors|fix|fixing|broken|crash|crashing|failing|fails|doesn'?t work|not working|issue|traceback|exception|stack trace|debug)\b/g],
  ['Automation & agents', /\b(automate|automation|workflow|n8n|zapier|make\.com|agent|agents|cron|schedule|scheduled|webhook|integration|mcp|pipeline|bot|scrape|scraper)\b/g],
  ['Writing & content', /\b(write|writing|rewrite|script|post|linkedin|email|copy|blog|article|caption|newsletter|youtube|outline|tweet|thread|hook|title|description|proposal)\b/g],
  ['Data & analysis', /\b(data|analy[sz]e|analysis|csv|spreadsheet|sheet|excel|chart|report|metrics|sql|database|numbers|stats|dashboard|forecast)\b/g],
  ['Research & learning', /\b(research|explain|what is|how does|how do|learn|compare|summari[sz]e|understand|teach|why does|find out)\b/g],
  ['Design & media', /\b(design|logo|thumbnail|image|images|video|animation|animate|color|font|style|brand|branding|figma|render|edit|photo|music)\b/g],
  ['DevOps & setup', /\b(deploy|deployment|install|setup|set up|config|configure|server|docker|git|github|vercel|netlify|env|ssh|vps|aws|domain|dns|ci)\b/g],
  ['Refactoring & cleanup', /\b(refactor|clean ?up|organi[sz]e|rename|simplify|restructure|reorgani[sz]e|migrate|migration|tidy)\b/g],
  ['Testing & review', /\b(test|tests|testing|review|audit|verify|check|qa|lint|coverage)\b/g],
];

export function categorize(text) {
  if (!text) return 'Everything else';
  const t = text.toLowerCase();
  let cat = null, best = 0;
  for (const [name, re] of CATEGORIES) { const m = t.match(re); if (m && m.length > best) { best = m.length; cat = name; } }
  return cat || 'Everything else';
}

export const pad = n => (n < 10 ? '0' + n : '' + n);
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

export function wordCount(s) {
  let n = 0, inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const ws = c === 32 || c === 10 || c === 9 || c === 13;
    if (!ws && !inWord) { n++; inWord = true; } else if (ws) inWord = false;
  }
  return n;
}

export function newAgg() {
  return {
    files: 0, bytes: 0, subagentFiles: 0,
    models: {},               // model -> { msgs, input, output, cacheRead, cacheWrite }
    tools: {}, skills: {}, slash: {}, mcp: {}, agentTypes: {}, langs: {},
    hours: new Array(24).fill(0), weekdays: new Array(7).fill(0),
    days: {},                 // YYYY-MM-DD -> { prompts, msgs, minutes, tokens, sessions }
    sessions: [],
    prompts: 0, promptWords: 0, slashPrompts: 0,
    please: 0, thanks: 0, sorry: 0, swears: 0, pushback: 0, allCaps: 0, questions: 0, wow: 0,
    interrupts: 0, absolutelyRight: 0, greatQuestion: 0, claudeWords: 0, assistantTurns: 0,
    gitCommits: 0, gitPushes: 0, webSearches: 0, webFetches: 0, subagentsSpawned: 0, todoUpdates: 0,
    linesWritten: 0, filesTouched: 0,
    entrypoints: {}, versions: {},
    firstPrompt: null, longestPrompt: null,
    lazy: 0, shouty: 0, graveyard: 0, repeats: {}, quotes: {}, words: {},   // hall of shame
    yesman: 0, praise: 0, pepTalk: 0,
    quickEsc: 0, grovel: 0, rage: new Array(168).fill(0), dejavu: {},        // rage: weekday * 24 + hour
  };
}

export const PUSHBACK = /\b(that'?s wrong|still (not|broken|doesn'?t|isn'?t)|not what i (asked|wanted)|doesn'?t work|try again|you broke|nope|immer noch|schon wieder|geht nicht|funktioniert nicht|non funziona|ancora non)\b/;

export function keepQuote(Q, kind, score, text, ts) {
  if (!Q[kind] || score > Q[kind].score) Q[kind] = { score, text: text.slice(0, 160), ts };
}

// Counts one human prompt into the aggregate: words, the receipts, questions, and ALL CAPS.
// Returns the prompt's word count.
export function scorePrompt(A, prompt, ts, shameable = true) {
  const words = wordCount(prompt);
  A.promptWords += words;
  const low = prompt.toLowerCase();
  if (/\b(please|pls|plz)\b/.test(low)) A.please++;
  if (/\b(thank you|thanks|thx|ty|appreciate it)\b/.test(low)) A.thanks++;
  if (/\b(sorry|my bad|apologies)\b/.test(low)) A.sorry++;
  // German and Italian added; no trailing \b on the second pattern because ß is not a word character.
  const swore = /\b(wtf|wth|ffs|fuck\w*|shit\w*|damn\w*|goddamn|ugh+|bruh)\b/.test(low) ||
    /\b(schei(ss|ß)|verdammt|kacke|cazzo|merda|crap|bullshit|stupid|idiot|dumb|useless)/.test(low);
  const pushed = PUSHBACK.test(low);
  if (swore) A.swears++;
  if (pushed) A.pushback++;
  if (/\b(wow|amazing|incredible|perfect|beautiful|love it|nailed it|awesome|insane)\b/.test(low)) A.wow++;
  if (prompt.includes('?')) A.questions++;
  const letters = prompt.replace(/[^A-Za-z]/g, '');
  const caps = letters.length >= 12 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.75;
  if (caps) A.allCaps++;

  // Hall of shame. Slash commands are not typed prose, and only short prompts are quoted (long ones are pastes).
  const flat = prompt.replace(/\s+/g, ' ').trim();
  if (!shameable || flat.startsWith('/')) return words;
  if (words <= 2) A.lazy++;
  if (/^(yes|yep|yeah|y|ok|okay|k|go|go ahead|do it|done|sure|proceed|continue|weiter|ja|passt|mach|si|sì|vai)[\s.!]*$/i.test(flat)) A.yesman++;
  if (/[?!]{2,}/.test(flat)) A.shouty++;
  if (flat.length <= 30) inc(A.repeats, '=' + flat.toLowerCase()); // '=' keeps keys like "constructor" off the prototype
  // shortcut: "typed, not pasted" is guessed from size and line breaks; upgrade if Claude Code ever marks pastes in transcripts.
  if (words <= 1500 && (prompt.match(/\n/g) || []).length < 4) keepQuote(A.quotes, 'longest', words, flat, ts);
  if (flat.length <= 1000) for (const w of low.match(/\p{L}{5,}/gu) || []) inc(A.words, '=' + w); // own vocabulary, for the typo finder
  const h = ts ? new Date(ts) : null;
  if (h && h.getHours() < 5) A.graveyard++;
  if (h && (swore || pushed)) A.rage[h.getDay() * 24 + h.getHours()]++;
  if (h && flat.includes('?') && flat.length >= 12 && flat.length <= 120) // same question, which days
    (A.dejavu['=' + low.replace(/[^\p{L}\p{N}]+/gu, ' ').trim()] ||= {})[dayKey(h)] = 1;
  if (flat.length >= 8 && flat.length <= 300) {
    const rage = (swore ? 5 : 0) + (pushed ? 3 : 0) + (caps ? 4 : 0) + (flat.match(/[?!]/g) || []).length;
    if (rage >= 3) keepQuote(A.quotes, 'rage', rage, flat, ts);
    if (h && h.getHours() < 5) keepQuote(A.quotes, 'night', -Math.abs(h.getHours() * 60 + h.getMinutes() - 240), flat, ts); // closest to 04:00
  }
  return words;
}

// Counts one Claude reply's text: words and the catchphrases.
export function scoreReply(A, text) {
  A.claudeWords += wordCount(text);
  if (/absolutely right/i.test(text)) A.absolutelyRight++;
  if (/great question/i.test(text)) A.greatQuestion++;
  // Praise, and praise that turns into a "but" within the next sentence or so.
  const praise = /\b(great|excellent|good|smart|solid|nice|fair|reasonable|sensible) (idea|point|call|thought|question|suggestion|instinct|catch|plan|approach)\b/i.exec(text);
  if (praise) { A.praise++; if (/\b(but|however|though|that said|except|caveat|one (concern|issue|problem))\b/i.test(text.slice(praise.index, praise.index + 260))) A.pepTalk++; }
  if (/\b(i apologi[sz]e|my apologies|i'?m sorry|sorry about|my mistake|my bad|i was wrong|i made an? (mistake|error)|you'?re right|you are right|entschuldig\w*|mein fehler)\b/i.test(text)) A.grovel++;
}
