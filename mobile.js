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
