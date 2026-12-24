# Luandour's Language Learning Tools

Home page: `index.html` (pick a tool).

**Rare Word Finder** (import subtitles or a transcript, hide known words, see the rarest first)
- `coca/` English tool, COCA 60,000-word frequency ranking
- `japanese/` Japanese tool, Lindera + IPADIC dictionary and the JPDB frequency list (about 20 MB, loaded on first visit)
- `combined/` English tool, COCA-led ranking with rank-conditioned Pknown adjustments and a concordance gate

**Texthooker**
- `texthooker/` Japanese/Chinese text reader. Paste or hook text line by line; adjustable font, size, spacing, kanji style (JP / 简体 / 繁體) and custom lookup sites. Settings are saved in your browser.

Everything runs in the browser; no file is uploaded. Hosted with GitHub Pages (Settings -> Pages -> Deploy from a branch -> main / root).

Data: COCA ranking from xbite209/coca60000.github.io and brucewlee/COCA-WordFrequency; prevalence norms from Brysbaert, Mandera, McCormick & Keuleers (2019), official supplementary workbook; JPDB list by MarvNC (github.com/MarvNC/jpdb-freq-list); Lindera (MIT).
Check redistribution terms of the frequency data before making the repository public.

## YouTube links

The three rare word tools accept a YouTube link (shared code: `yt.js`). It uses a free Cloudflare Worker that gets captions from Supadata:

1. In Cloudflare, open Workers & Pages, create a "Hello World" Worker and deploy it.
2. Choose Edit code, replace everything with `worker/worker.js`, and deploy.
3. In the Worker's Settings -> Variables and Secrets, add a Secret named `SUPADATA_KEY` with your key from dash.supadata.ai.
4. Paste the Worker address into the setup box on any tool.

YouTube's XML captions (for example from an iPhone Shortcut) can also be pasted or imported; they are converted automatically.

## Phones

`mobile.js` adjusts the popups and layout on touch screens only.
