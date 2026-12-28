"use client";

import { useEffect, useRef } from "react";

const BANNER = "/BANNER1.avif";

export default function WildHero() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let animations = [], disposed = false, frame = 0;
    const animate = (selector, frames) => {
      const animation = root.querySelector(selector).animate(frames, { duration: 2100, fill: "both", easing: "linear" });
      animation.pause(); animation.currentTime = 0;
      animations.push(animation);
    };
    function build() {
      animations.forEach(a => a.cancel()); animations = [];
      const phone = matchMedia("(max-width: 720px)").matches;
      const fs = parseFloat(getComputedStyle(root).fontSize);
      const size = phone ? (root.clientWidth - 40) / 1.85 : fs * 3.62;
      const dimension = phone ? "height" : "width";
      animate(".wild-pill", [
        { [dimension]: `${phone ? 1.5 : fs * .012}px`, clipPath: phone ? "inset(0 50%)" : "inset(50% 0)", offset: 0, easing: "cubic-bezier(.5,0,.3,1)" },
        { [dimension]: `${phone ? 1.5 : fs * .012}px`, clipPath: "inset(0)", offset: .14, easing: "cubic-bezier(.5,0,.3,1)" },
        { [dimension]: `${phone ? size * .1 : fs * .16}px`, offset: .30, easing: "cubic-bezier(.45,0,.3,1)" },
        { [dimension]: `${phone ? size * .55 : fs * 1.81}px`, offset: .58, easing: "cubic-bezier(.4,0,.2,1)" },
        { [dimension]: `${size}px`, clipPath: "inset(0)", offset: 1 },
      ]);
      animate(".wild-line", [{opacity:1,offset:0},{opacity:1,offset:.14},{opacity:0,offset:.3},{opacity:0,offset:1}]);
      animate(".wild-word", [{gap:phone?".03em":".026em",offset:0},{gap:phone?".03em":".026em",offset:.14},{gap:".05em",offset:.58},{gap:phone?".1em":".085em",offset:1}]);
      animate(".wild-paper", [{opacity:0,offset:0},{opacity:0,offset:.45},{opacity:1,offset:.78},{opacity:1,offset:1}]);
      updateProgress();
    }
    // Scrub the same reveal in either direction; no autoplay or timed replay.
    function updateProgress() {
      frame = 0;
      const viewport = window.innerHeight;
      const top = root.getBoundingClientRect().top;
      const progress = media.matches ? 1 : Math.max(0, Math.min(1,
        (viewport * .85 - top) / (viewport * .75)));
      animations.forEach(animation => { animation.currentTime = progress * 2100; });
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    }
    const resize = new ResizeObserver(() => { if (animations.length) build(); });
    resize.observe(root);
    document.fonts.ready.then(() => { if (!disposed) build(); });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    media.addEventListener("change", updateProgress);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      animations.forEach(a => a.cancel());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      media.removeEventListener("change", updateProgress);
    };
  }, []);

  return <section ref={rootRef} className="wild" id="wild" aria-label="Trust">
    <div className="wild-paper" aria-hidden="true"><svg viewBox="0 0 1440 960" preserveAspectRatio="none">{Array.from({length:15},(_,i)=><path key={i} d={`M ${-450+i*53} 1050 C ${800+i*26} 800, ${50+i*48} 430, ${1000+i*52} -100`} fill="none" stroke="white" strokeWidth={1.2+(i%5)*.675} opacity={.55+(i%4)*.1}/>)}</svg></div>
    <h2 className="wild-word" aria-label="TRUST"><span aria-hidden="true">TR</span><span className="wild-pill">
      <span className="wild-image" style={{ backgroundImage: `url(${BANNER})` }} aria-hidden="true" />
      <span className="wild-line" aria-hidden="true" />
    </span><span aria-hidden="true">UST</span></h2>
    <style jsx>{`
      .wild { --fs:min(19.6vh,11vw); position:relative; height:calc(1.81em + 96px); width:100%; margin:0; border:0; border-radius:0; overflow:hidden; background:rgba(96, 21, 39,.18); color:#601527; box-shadow:inset 0 1px 0 #ffffff40; font-family:'Inter',system-ui,sans-serif; font-size:var(--fs); isolation:isolate; }
      .wild * { box-sizing:border-box; }
      .wild-paper { position:absolute; inset:0; background:radial-gradient(ellipse at 80% 10%,#cd500d26,transparent 58%),radial-gradient(ellipse at 10% 100%,#b875591a,transparent 55%); opacity:0; pointer-events:none; }
      .wild-paper svg { width:100%; height:100%; opacity:.12; }
      .wild-word { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); display:flex; align-items:center; gap:.026em; margin:0; font:800 1em/.8 'Inter',system-ui,sans-serif; letter-spacing:-.045em; text-shadow:0 4px 18px #2811152e; }
      .wild-pill { position:relative; display:block; flex-shrink:0; width:.012em; height:1.81em; border-radius:999px; overflow:hidden; background:#d8d3cf; box-shadow:0 14px 32px #2c14183d; clip-path:inset(50% 0); letter-spacing:normal; }
      .wild-pill::after { content:""; position:absolute; inset:0; border:2px solid #ffffff55; border-radius:inherit; pointer-events:none; }
      .wild-image { position:absolute; left:50%; top:0; transform:translateX(-50%); width:4.2em; min-width:100%; height:100%; max-width:none; background-size:cover; background-position:center top; background-repeat:no-repeat; }
      .wild-line { position:absolute; inset:0; background:#ead7bc; }
      @media(max-width:720px) {
        .wild { --fs:min(30vw,16.5vh); margin:0; border-radius:0; height:calc(1.8em + (100vw - 40px)/1.85 + 64px); }
        .wild-word { top:50%; flex-direction:column; gap:.03em; }
        .wild-pill { width:calc(100vw - 40px); height:1.5px; clip-path:inset(0 50%); }
        .wild-image { width:100%; min-width:0; height:calc((100vw - 40px)/1.85); top:50%; transform:translate(-50%,-50%); }
      }
      @media(prefers-reduced-motion:reduce) { .wild-paper { opacity:1; } .wild-pill { width:3.62em; clip-path:inset(0); } .wild-line { opacity:0; } }
      @media(prefers-reduced-motion:reduce) and (max-width:720px) { .wild-pill { width:calc(100vw - 40px); height:calc((100vw - 40px)/1.85); } }
    `}</style>
  </section>;
}
