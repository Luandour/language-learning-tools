// "Analyze a YouTube link" box, shared by all three tools.
(() => {
  // Optional: put your Worker address here so no device ever has to be asked for it.
  const WORKER_URL = "";
  const KEY = "ytWorkerUrl";
  const lang = /\/japanese\//.test(location.pathname) ? "ja" : "en";
  const dz = document.querySelector("label.dz"), input = document.getElementById("f");
  if (!dz || !input) return;

  const videoId = s => {
    s = s.trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/);
    return m ? m[1] : null;
  };
  const saved = () => { try { return localStorage.getItem(KEY) || "" } catch { return "" } };
  const worker = () => (WORKER_URL || saved()).replace(/\/+$/, "");

  const box = document.createElement("div");
  box.style.marginBottom = "12px";
  const field = "flex:1;min-width:0;font:inherit;font-size:16px;color:inherit;background:transparent;border:1px solid var(--bd);border-radius:999px;padding:8px 14px";
  box.innerHTML = `
    <div style="display:flex;gap:8px"><input id="yu" type="url" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="Paste a YouTube link" aria-label="YouTube link" style="${field}"><button class="p" id="yg" type="button">Analyze</button></div>
    <div id="ys" hidden style="display:flex;gap:8px;margin-top:8px"><input id="yw" type="url" autocapitalize="off" autocorrect="off" placeholder="One-time setup: your Worker address (https://…workers.dev)" aria-label="Worker address" style="${field}"><button id="yk" type="button">Save</button></div>
    <div id="ym" role="status" style="color:var(--mut);margin-top:6px"></div>`;
  dz.before(box);
  const $ = id => box.querySelector("#" + id), say = m => $("ym").textContent = m;
  $("ys").hidden = !!worker();

  const stamp = t => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace(".", ",");
  async function run() {
    const id = videoId($("yu").value);
    if (!id) return say("⚠ That doesn't look like a YouTube video link.");
    if (!worker()) { $("ys").hidden = false; return say("⚠ Add your Worker address first.") }
    $("yg").disabled = true; say("Fetching captions…");
    try {
      const res = await fetch(`${worker()}/?v=${id}&lang=${lang}`);
      const d = await res.json();
      if (!res.ok || d.error) throw new Error(d.error || "HTTP " + res.status);
      if (!d.cues.length) throw new Error("The captions are empty.");
      // Hand the captions to the page as an .srt file, so they behave like any imported subtitle.
      const srt = d.cues.map((c, i) => `${i + 1}\n${stamp(c.t)} --> ${stamp(c.t)}\n${c.text}`).join("\n\n");
      const dt = new DataTransfer();
      dt.items.add(new File([srt], `${d.title.replace(/[\\/:*?"<>|]/g, " ")} [${id}].srt`, { type: "text/plain" }));
      input.files = dt.files;
      input.dispatchEvent(new Event("change"));
      say(d.auto ? "Loaded auto-generated captions (expect some misheard words)." : "Loaded captions.");
      $("yu").value = "";
    } catch (e) {
      say("⚠ " + e.message + " You can still use “Paste text instead” below.");
      if (!WORKER_URL) $("ys").hidden = false;
    } finally { $("yg").disabled = false }
  }
  $("yg").onclick = run;
  $("yu").onkeydown = e => { if (e.key === "Enter") run() };
  $("yk").onclick = () => {
    const v = $("yw").value.trim();
    if (!/^https:\/\/\S+$/.test(v)) return say("⚠ The address should start with https://");
    try { localStorage.setItem(KEY, v) } catch { return say("⚠ This browser won't save it. Put it in WORKER_URL in yt.js instead.") }
    $("ys").hidden = true; say("Saved.");
  };
})();
