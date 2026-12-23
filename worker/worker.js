// Cloudflare Worker: GET /?v=VIDEO_ID&lang=en -> {title, lang, auto, cues:[{t,text}]}
// The browser cannot read YouTube captions itself (CORS), so this small relay does it.
const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
const UA = "com.google.android.youtube/20.10.38 (Linux; U; Android 11) gzip";
const reply = (body, status = 200) => Response.json(body, { status, headers: CORS });

export default {
  async fetch(req) {
    const q = new URL(req.url).searchParams, id = q.get("v") || "", lang = q.get("lang") === "ja" ? "ja" : "en";
    if (!/^[\w-]{11}$/.test(id)) return reply({ error: "Not a valid YouTube video ID." }, 400);
    try {
      // The Android client returns caption URLs that work without a proof-of-origin token.
      const res = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
        method: "POST",
        headers: { "Content-Type": "application/json", "User-Agent": UA },
        body: JSON.stringify({ videoId: id, context: { client: { clientName: "ANDROID", clientVersion: "20.10.38", androidSdkVersion: 30, hl: "en" } } })
      });
      if (!res.ok) return reply({ error: `YouTube refused the request (HTTP ${res.status}).` }, 502);
      const data = await res.json(), status = data.playabilityStatus || {};
      const tracks = data.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      if (!tracks.length) {
        if (status.status && status.status !== "OK") return reply({ error: `YouTube blocked or can't play this video: ${status.reason || status.status}` }, 502);
        return reply({ error: "This video has no captions." }, 404);
      }
      // Original-language captions only; human-written ones before auto-generated ones.
      const mine = tracks.filter(t => t.languageCode.split("-")[0] === lang);
      const track = mine.find(t => t.kind !== "asr") || mine[0];
      if (!track) return reply({ error: `No ${lang === "ja" ? "Japanese" : "English"} captions. Available: ${tracks.map(t => t.languageCode).join(", ")}` }, 404);

      const url = new URL(track.baseUrl, "https://www.youtube.com");
      if (url.hostname !== "www.youtube.com") return reply({ error: "Unexpected caption address." }, 502);
      url.searchParams.set("fmt", "json3");
      const text = await (await fetch(url, { headers: { "User-Agent": UA } })).text();
      if (!text) return reply({ error: "YouTube returned empty captions (blocked)." }, 502);
      const cues = (JSON.parse(text).events || [])
        .map(e => ({ t: (e.tStartMs || 0) / 1000, text: (e.segs || []).map(s => s.utf8 || "").join("").replace(/\s+/g, " ").trim() }))
        .filter(c => c.text);
      return reply({ title: data.videoDetails?.title || id, lang, auto: track.kind === "asr", cues });
    } catch (e) {
      return reply({ error: "Could not read the captions: " + e.message }, 502);
    }
  }
};
