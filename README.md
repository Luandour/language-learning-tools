# Rare Word Finder

Home page: `index.html` (choose a language).

- `coca/` English tool, COCA 60,000-word frequency ranking
- `combined/` English tool, COCA-led ranking with rank-conditioned Pknown adjustments and a concordance gate
- `japanese/` Japanese tool, Lindera + IPADIC dictionary and the JPDB frequency list (about 20 MB, loaded on first visit)

Everything runs in the browser; no file is uploaded. Hosted with GitHub Pages (Settings -> Pages -> Deploy from a branch -> main / root).

Data: COCA ranking from xbite209/coca60000.github.io and brucewlee/COCA-WordFrequency; prevalence norms from Brysbaert, Mandera, McCormick & Keuleers (2019), official supplementary workbook; JPDB list by MarvNC (github.com/MarvNC/jpdb-freq-list); Lindera (MIT).
Check redistribution terms of the frequency data before making the repository public.
