/* ---------- API data na thakle eta dekhabe (demo design) ---------- */
const defaults = {
  youtubeUrl: "",
  channelUrl: "",
  kicker: "Our Story",
  title: "See our work in action",
  text: "A short film about the people we serve, the programmes we run and the change we are building together with the community.",
  points: [
    "Real stories from the families we support",
    "A look at our ongoing community projects",
    "How volunteers and donors make a difference",
  ],
};

// Works with watch?v=, youtu.be/, /embed/, /shorts/ and /live/ links
function getYouTubeId(url = "") {
  const m = String(url).match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/,
  );
  return m ? m[1] : "";
}

/* ---------- API ---------- */
async function getStoryVideo() {
  const headers = {
    "x-api-key": process.env.API_KEY,
    "office-id": process.env.OFFICE,
  };

  try {
    const res = await fetch(`${process.env.BACKLINK}/public/story_video`, {
      headers,
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch (error) {
    console.error("[story-video] error:", error.message);
    return null;
  }
}

const videoCss = `
.vu-video {
  padding: 56px 20px 72px;
  background: #eff1f6;
}
.vu-video__inner {
  max-width: 1168px;
  margin: 0 auto;
}
.vu-video__frame {
  border-radius: 28px;
  overflow: hidden;
  background: #0e1116;
  box-shadow: 0 40px 70px -35px rgba(20, 30, 50, 0.45);
}
.vu-video__ratio {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
}
.vu-video__ratio iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.vu-video__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.vu-video__actions {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}
.vu-video__btn {
  display: inline-flex;
  align-items: center;
  padding: 10px 22px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #111;
  text-decoration: none;
  background: #fff;
  border: 1px solid rgba(20, 30, 50, 0.12);
  border-radius: 999px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.vu-video__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 18px -12px rgba(20, 30, 50, 0.5);
}
@media (max-width: 600px) {
  .vu-video { padding: 32px 14px 48px; }
  .vu-video__frame { border-radius: 20px; }
}
`;

/* ---------- POSTER (inside the iframe, click loads the video) ---------- */
const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function posterDoc({ id, title, label }) {
  const tag = id ? "a" : "div";
  const href = id
    ? ` href="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1"`
    : "";
  const img = id
    ? `<img src="https://i.ytimg.com/vi/${id}/maxresdefault.jpg" alt="" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'">`
    : `<img src="/IMG2.jpg" alt="">`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.p{position:relative;display:block;height:100%;color:#fff;text-decoration:none;background:linear-gradient(135deg,#2f3a48,#0e1116)}
.p img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.p::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(5,12,16,.85),rgba(5,12,16,.15) 55%,transparent)}
.row{position:absolute;z-index:1;left:4%;bottom:7%;display:flex;align-items:center;gap:20px}
.btn{width:86px;height:60px;border-radius:18px;background:#f00;display:grid;place-items:center;flex-shrink:0;transition:transform .3s}
.btn::before{content:"";margin-left:3px;border-style:solid;border-width:13px 0 13px 22px;border-color:transparent transparent transparent #fff}
.p:hover .btn{transform:scale(1.08)}
h3{font-size:clamp(20px,3.4vw,38px);font-weight:700;letter-spacing:-.02em;line-height:1.1}
.meta{display:flex;align-items:center;gap:8px;margin-top:10px}
.chip{display:inline-flex;align-items:center;gap:7px;font:600 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#e6ecef}
.chip::before{content:"";width:5px;height:5px;border-radius:50%;background:#3dba68}
@media(max-width:600px){.btn{width:56px;height:40px;border-radius:12px}.btn::before{margin-left:2px;border-width:9px 0 9px 15px}.row{gap:12px}.chip{font-size:9px}}
</style></head><body><${tag} class="p"${href}>${img}<div class="row"><span class="btn"></span><div><h3>${esc(title)}</h3><div class="meta"><span class="chip">${esc(label)}</span></div></div></div></${tag}></body></html>`;
}

/* ---------- COMPONENT ---------- */
export default async function StoryVideoSection() {
  const api = await getStoryVideo();

  const story = {
    youtubeUrl: api?.youtube_url || defaults.youtubeUrl,
    channelUrl: api?.channel_url || defaults.channelUrl,
    kicker: api?.kicker || defaults.kicker,
    title: api?.title || defaults.title,
  };

  const videoId = getYouTubeId(story.youtubeUrl);

  const hasChannel = Boolean(story.channelUrl);
  const moreHref = hasChannel ? story.channelUrl : "/videos";

  return (
    <section className="vu-video" aria-labelledby="video-title">
      <style dangerouslySetInnerHTML={{ __html: videoCss }} />
      <div className="vu-video__inner">
        <h2 id="video-title" className="vu-video__sr">
          {story.title}
        </h2>

        <div className="vu-video__frame">
          <div className="vu-video__ratio">
            <iframe
              title={story.title}
              loading="lazy"
              srcDoc={posterDoc({
                id: videoId,
                title: story.title,
                label: story.kicker,
              })}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>

        <div className="vu-video__actions">
          <a
            href={moreHref}
            className="vu-video__btn"
            {...(hasChannel
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            Watch More Videos
          </a>
        </div>
      </div>
    </section>
  );
}