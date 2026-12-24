// Touch-screen fixes only. On computers with a mouse this file does nothing.
(() => {
  if (!matchMedia("(hover: none) and (pointer: coarse)").matches) return;
  const det = document.getElementById("det");
  if (!det) return;
  const style = document.createElement("style");
  style.textContent = `
    #tip{display:none!important}
    #det{left:8px!important;right:8px!important;width:auto!important;max-width:none!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;max-height:65vh;padding-top:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
    #det .x{position:sticky;top:6px;float:right;width:44px;height:44px;margin:6px -6px 2px 8px;padding:0;border-radius:50%;font-size:18px;line-height:1;z-index:1;background:var(--card)}
    #det:not([hidden])>div:first-of-type{padding-top:12px;flex-wrap:wrap}
    #det .oc{padding:6px 0}
    body.det-open{cursor:pointer}
    textarea,input{font-size:16px!important}
    button{min-height:40px}
    @media(max-width:600px){#th th,#tb td{padding-left:6px!important;padding-right:6px!important;letter-spacing:0!important;font-size:13px}}`;
  document.head.append(style);

  // The page rewrites the popup for every word, so put the close button back each time.
  const addClose = () => {
    if (!det.firstChild || det.querySelector(".x")) return;
    const x = document.createElement("button");
    x.type = "button"; x.className = "x"; x.textContent = "✕"; x.setAttribute("aria-label", "Close");
    x.onclick = () => { det.hidden = true };
    det.prepend(x);
  };
  new MutationObserver(addClose).observe(det, { childList: true });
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
