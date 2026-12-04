# Claude Wrapped

![Claude Wrapped: your year with Claude, three ways. Normal, Roast, and I hate myself.](docs/hero.jpg)

Your year with Claude, told like Spotify Wrapped. Type `/claude-wrapped` in Claude Code, and it turns the history already on your computer into a story: your hours, top model, most-played skills, your biggest day, the receipts, a hall of shame, and your Claude personality, with its own music and a share card at the end.

Everything runs on your computer. No API key, no install, no upload.

An unofficial fan project, not affiliated with Anthropic or Spotify. Based on [claude-wrapped by Nate Herk](https://github.com/nateherkai/claude-wrapped); this version adds the hall of shame, the roast edition and the performance review.

## Three editions

All three come from the same scan. The screenshots use sample data from a made-up user, so yours will show your own numbers.

### 1. Normal

The friendly one. Compliments included. This is what you get with no flags.

![Normal edition: cover, hours with Claude, Claude personality, spelling bee, and the share card](docs/normal.jpg)

### 2. Roast (`--roast`)

The same numbers with the compliments removed. Dry and personal, about 13 slides, ending in a verdict.

![Roast edition: sit down, time served, your catchphrase, literacy, and the verdict](docs/roast.jpg)

### 3. I hate myself (`--hate`)

Not a roast but a document. Claude files your annual performance review in the first person: a star rating per category with the evidence, an incident log, an overall score, and a performance improvement plan.

![I hate myself edition: the review cover sheet, attendance, communication, overall score, and the improvement plan](docs/review.jpg)

## What you'll get

Full-screen slides you tap through like a story, with a soundtrack that builds as the reveals get bigger.

The normal edition covers your first prompt of the year, days active, hours, prompts and words, top model, top projects, most-played skills, Claude's toolbox, your genres, languages, your Claude clock, your biggest day, the receipts, what your year would have cost at API prices, roughly where you rank, and your Claude personality.

Then the hall of shame:

- **Greatest hits:** the prompts you typed word for word, again and again.
- **Spelling bee:** your probable typos, with the words you miss most.
- **Regrets:** your most expensive tiny prompt, your fastest Esc, and the question you asked on the most different days.
- **Famous last words:** the "quick" thing that ran longest, and the longest prompt you typed and then cancelled.
- **Management style:** prompts that were just "yes", plans written against sessions that ended in a commit, and how often Claude praised your idea before saying "but".
- **Work-life balance:** Sunday prompts, late-night prompts, abandoned sessions, and how often Claude apologised.

At the end you get a 1080x1920 share card in four colors, plus a roast card with your three worst numbers. Neither card shows your prompts or project names, so both are safe to post.

## Install

You need [Claude Code](https://claude.com/claude-code) and Node 18 or newer (`node --version`; get it at [nodejs.org](https://nodejs.org)).

**Easiest:** open Claude Code and paste this:

```
Install the skill from https://github.com/lukasinsam/claude-wrapped into my ~/.claude/skills/claude-wrapped folder
```

**Or do it yourself:**

Mac or Linux:

```bash
git clone https://github.com/lukasinsam/claude-wrapped ~/.claude/skills/claude-wrapped
```

Windows (PowerShell):

```powershell
git clone https://github.com/lukasinsam/claude-wrapped "$env:USERPROFILE\.claude\skills\claude-wrapped"
```

## Run

Start a new Claude Code chat and type:

```
/claude-wrapped
```

Claude scans your history, builds the page, and opens it in your browser. Turn the sound on and tap through. At the end, pick a color and save your card.

For the harsher editions, ask for them: "roast me" or "give me the I hate myself version".

You can also run it without Claude:

```bash
node ~/.claude/skills/claude-wrapped/scripts/wrapped.mjs --roast --hate
```

Options: `--roast`, `--hate`, `--year 2025`, `--name Alex`, `--chat <export zip>`, `--chatgpt <export zip>`, `--out <folder>`, `--no-open`.

The pages are saved to `~/claude-wrapped/` as `claude-wrapped-<year>.html`, `claude-roast-<year>.html` and `claude-hate-<year>.html`. Each is one file, so you can open it again any time.

## Use the Claude app too?

Your Claude Code history is on your computer, but your Claude app chats live on claude.ai. To add them:

1. On claude.ai or Claude Desktop, go to Settings > Privacy and click "Export data". It can't be done from the phone apps.
2. Anthropic emails you a download link. Download the zip right away, because the link expires after 24 hours.
3. Run `/claude-wrapped` and tell Claude where the zip is, for example "use my export at ~/Downloads/conversations-000.zip".

You don't need to unzip it. On Team and Enterprise plans an owner may need to allow exports first. If you only use the Claude app, you still run this from Claude Code.

The export format isn't published, so if your export reads as zero chats, the script prints what it found. Please open an issue with that output (not your chats).

## Use ChatGPT too?

Add your ChatGPT export and those chats join the story: your hours, prompts, days, streak, receipts and hall of shame then count Claude and ChatGPT together. A "Claude and ChatGPT" slide shows the split: prompts, hours, days and top model for each. The roast gets a "Loyalty" slide, and the performance review a one-star "Loyalty" section.

Most slides still say "with Claude", so with a ChatGPT export read those numbers as "with AI". Cost and top-percent stay Claude Code only.

1. On chatgpt.com, go to Settings > Data controls and click "Export data". OpenAI emails you a download link.
2. Run `/claude-wrapped` and tell Claude where the zip is, or pass `--chatgpt <export zip>` yourself.

You don't need to unzip it, however big it is: only the chat files inside are read.

## Privacy

Everything runs on your computer and nothing is uploaded. The only network request is the page loading its fonts from Google Fonts.

The pages show real text from your history: your first prompt of the year, your project folder names, your longest chat's title, and in the hall of shame and the roast editions, short quotes from your own prompts. Look through a page before you screen-share it. The share cards leave all of that out.

## How the numbers are guessed

- **Typos** use no dictionary. A word counts as a typo when it is one slip away from a word you type at least ten times as often, so a few real words can sneak in.
- **"Typed" prompts** are told apart from pasted ones by length and shape, which is a guess.
- **Costs** use Anthropic list prices on your token counts. It isn't what a subscriber paid.

## Want a full year next time?

Claude Code deletes sessions older than 30 days by default. To keep a whole year, add this to `~/.claude/settings.json`:

```json
{ "cleanupPeriodDays": 400 }
```

## License

MIT. Original work copyright Nate Herk; see [LICENSE](LICENSE).
