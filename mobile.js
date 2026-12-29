// Phones and tablets close background tabs to save memory, and the page then reloads empty.
// Keep the imported subtitles, pasted text, settings and scroll position on this device and put them back.
(() => {
  const ios = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // iPads call themselves Macs
  const $ = id => document.getElementById(id);
  if (!ios || !$("src") || !$("tw")) return;
  const KEY = "saved:" + location.pathname.replace(/index\.html$/, "");

  // Subtitles go in IndexedDB (they can be big); the small view settings go in localStorage.
  const db = new Promise((ok, no) => {
    const r = indexedDB.open("rare-words", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("s");
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  db.catch(() => {});
  const store = async (mode, f) => {
    const t = (await db).transaction("s", mode), r = f(t.objectStore("s"));
    return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error) });
  };

  // The English pages share their variables with this script; the Japanese page is a module and hands them over as window.tool.
  const tool = () => window.tool || { get: () => sources, set: v => { sources = v }, build: () => build() };
  let ready = false, timer = 0, viewTimer = 0;
  const shown = () => !!$("stats").childElementCount;

  const saveSubs = () => {
    clearTimeout(timer);
    if (ready) store("readwrite", s => s.put({ sources: tool().get(), text: $("t").value }, KEY)).catch(() => {});
  };
  const saveView = () => {
    clearTimeout(viewTimer);
    if (!ready) return;
    const on = document.querySelector("#th th.on");
    try {
      localStorage.setItem(KEY, JSON.stringify({ n: $("n").value, g: $("g").checked, po: $("po") ? $("po").checked : null,
        sort: on && on.dataset.k, asc: !!on && on.classList.contains("asc"), shown: shown(), y: Math.round(scrollY) }));
    } catch {}
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(saveSubs, 300) };
  const viewSoon = () => { clearTimeout(viewTimer); viewTimer = setTimeout(saveView, 300) };
  new MutationObserver(soon).observe($("src"), { childList: true });
  new MutationObserver(viewSoon).observe($("stats"), { childList: true });
  $("t").addEventListener("input", soon);
  addEventListener("scroll", viewSoon, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { saveSubs(); saveView() } });
  addEventListener("pagehide", saveView);

  const loaded = () => new Promise(ok => {      // the Japanese page first has to load its dictionary
    if (!window.tool || document.body.classList.contains("ready")) return ok();
    const m = new MutationObserver(() => { if (document.body.classList.contains("ready")) { m.disconnect(); ok() } });
    m.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  });
  const restore = async () => {
    const T = tool(), saved = await store("readonly", s => s.get(KEY)).catch(() => null);
    let v = null; try { v = JSON.parse(localStorage.getItem(KEY)) } catch {}
    await loaded();
    if (T.get().length || shown()) return;      // something new was imported in the meantime: keep that
    if (v) {
      if (v.n !== "" && !isNaN(v.n)) $("n").value = $("r").value = v.n;
      $("g").checked = v.g; if ($("po") && v.po != null) $("po").checked = v.po;
      const th = [...document.querySelectorAll("#th th[data-k]")].find(h => h.dataset.k === v.sort);
      if (th) for (let i = 0; i < 2 && !(th.classList.contains("on") && th.classList.contains("asc") === v.asc); i++) th.click();
    }
    if (!saved) return;
    if (saved.text && !$("t").value) { $("t").value = saved.text; $("t").dispatchEvent(new Event("input")) }
    if (!saved.sources.length && !(saved.text && v && v.shown)) return;
    T.set(saved.sources);
    await T.build();
    if (v && v.y && scrollY < 5) scrollTo(0, v.y);
  };
  const start = () => restore().catch(() => {}).finally(() => { ready = true; saveSubs(); saveView() });
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();

// Touch-screen fixes only. On computers with a mouse this file does nothing.
(() => {
  if (!matchMedia("(hover: none) and (pointer: coarse)").matches) return;
  const det = document.getElementById("det");
  if (!det) return;
  const style = document.createElement("style");
  style.textContent = `
    #tip{display:none!important}
    #det{left:8px!important;right:8px!important;width:auto!important;max-width:none!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;max-height:65vh;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
    #det:not([hidden])>div:first-of-type{flex-wrap:wrap}
    #det .oc{padding:6px 0}
    body.det-open{cursor:pointer}
    textarea,input{font-size:16px!important}
    button{min-height:40px}
    /* The word table is part of the page, so there is only one thing to scroll. Its header stays at the top of the screen. */
    #tw{max-height:none;overflow:visible}
    #tb td small{display:block;max-width:22vw;margin-left:auto;overflow-wrap:anywhere;font-size:11px}
    @media(max-width:1024px){#th th,#tb td{padding-left:8px;padding-right:8px}#th th{letter-spacing:0}.wide #th th,.wide #tb td{padding-left:5px;padding-right:5px}}
    .chip{max-width:100%;overflow-wrap:anywhere}
    #jump{position:fixed;right:10px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:30;display:flex;gap:8px}
    #jump button{width:44px;height:44px;padding:0;border-radius:50%;font-size:18px;box-shadow:0 4px 16px #0004}
    body.det-open #jump{display:none}
    @media(max-width:600px){
      #th th,#tb td{padding-left:6px!important;padding-right:6px!important;letter-spacing:0!important;font-size:13px}
      #th th{font-size:11px;text-transform:none;vertical-align:bottom}
      /* Row number and "Forms in text" are left out so the table fits; tapping a word shows its lines with the forms highlighted. */
      #th th:first-child,#tb td:first-child,#th th.fm,#tb td.fm,.fm3 #th th:nth-child(3),.fm3 #tb td:nth-child(3){display:none}
      #tb td:nth-child(2){border-left:4px solid var(--c);overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto}
      #tb .rk{min-width:0;padding:1px 7px}
      /* The combined tool has the most columns: the numbers take only the room they need and the word gets the rest. */
      .wide #th th,.wide #tb td{padding-left:4px!important;padding-right:4px!important}
      .wide #th th{font-size:10px}.wide #tb td.n{font-size:12px}.wide #tb td:nth-child(2){width:100%}.wide #tb .rk{padding:1px 5px}
    }
    @media(max-width:360px){#th th,#tb td{padding-left:3px!important;padding-right:3px!important}#tb .rk{padding:1px 4px!important}.wide #tb td.n{font-size:11px}}`;
  document.head.append(style);

  // "Forms in text" is the 3rd column in the English tools and the 4th (after Reading) in the Japanese one.
  const forms = [...document.querySelectorAll("#th th")].findIndex(h => h.textContent.trim() === "Forms in text");
  if (document.querySelectorAll("#th th").length > 7) document.body.classList.add("wide");
  if (forms === 2) document.body.classList.add("fm3");
  else if (forms > 0) document.querySelectorAll("#th th")[forms].classList.add("fm");

  // Jump buttons, shown while the table fills the screen: up to the controls, down to the dropped words.
  const tw = document.getElementById("tw");
  if (tw) {
    const jump = document.createElement("div");
    jump.id = "jump"; jump.hidden = true;
    jump.innerHTML = '<button type="button" aria-label="Back to top">↑</button><button type="button" aria-label="Go to the end of the table">↓</button>';
    document.body.append(jump);
    const [up, down] = jump.children;
    up.onclick = () => scrollTo(0, 0);
    down.onclick = () => scrollTo(0, scrollY + tw.getBoundingClientRect().bottom - innerHeight / 2);
    const show = () => {
      const r = tw.getBoundingClientRect();
      jump.hidden = tw.hidden || r.top > 0 || r.bottom < innerHeight;
    };
    addEventListener("scroll", show, { passive: true });
    addEventListener("resize", show);
    new ResizeObserver(show).observe(tw);
  }

  new MutationObserver(() => document.body.classList.toggle("det-open", !det.hidden)).observe(det, { attributes: true, attributeFilter: ["hidden"] });

  // While the popup is open, a tap outside only closes it and does not open another word.
  const outside = e => !det.hidden && !det.contains(e.target);
  addEventListener("pointerdown", e => { if (outside(e)) e.stopPropagation() }, true);
  addEventListener("click", e => {
    if (!outside(e)) return;
    e.preventDefault(); e.stopPropagation();
    det.hidden = true;
  }, true);
})();
