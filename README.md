# Luandour's Language Learning Tools

Home page: `index.html` (pick a tool).

**Rare Word Finder** (import subtitles or a transcript, hide known words, see the rarest first)
- `coca/` English tool, COCA 60,000-word frequency ranking
- `japanese/` Japanese tool, Lindera + IPADIC dictionary and the JPDB frequency list (about 20 MB, loaded on first visit)
- `combined/` English tool, COCA-led ranking with rank-conditioned Pknown adjustments and a concordance gate

**Texthooker** (read Japanese/Chinese text line by line; font, size, spacing, kanji style and custom lookup sites)
- `texthooker/` for PC. Receives captions from YouTube and mpv through the desktop browser extension and Windows native host.
- `texthooker-ipad/` for iPad (Orion). Lines from Yoru (an mpv script) and YouTube go to a small relay (a Cloudflare Worker) and are shown here by the "Texthooker for Orion" browser extension. The relay and the extension are deployed separately and are not part of this repository.

Everything in the rare-word tools runs in the browser; no file is uploaded. Hosted with GitHub Pages (Settings -> Pages -> Deploy from a branch -> main / root).

Data: COCA ranking from xbite209/coca60000.github.io and brucewlee/COCA-WordFrequency; prevalence norms from Brysbaert, Mandera, McCormick & Keuleers (2019), official supplementary workbook; JPDB list by MarvNC (github.com/MarvNC/jpdb-freq-list); Lindera (MIT).
Check redistribution terms of the frequency data before making the repository public.
