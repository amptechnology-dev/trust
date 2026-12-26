"use client";

import { useEffect, useRef } from "react";

const SOURCE = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261030_025250_100df7b8-31fd-4614-aa4a-c1b7d5b6b273.png&w=1600&q=85";
const RECTS = [[0, .06, .47, .40], [.53, .06, .47, .40], [0, .55, .47, .40], [.53, .55, .47, .40]];
const LOGOS = [
  ["Trust", "M3 15c0-7 5-12 14-12-1 9-6 14-13 13l-1 2-2-1z"],
  ["Wisdom", "M10 1l8 4.5v9L10 19l-8-4.5v-9zM10 6l-4 2.3v4.4L10 15l4-2.3V8.3z"],
  ["Kindness", "M1 5q4.5-3 9 0t9 0v3q-4.5 3-9 0t-9 0zm0 7q4.5-3 9 0t9 0v3q-4.5 3-9 0t-9 0z"],
  ["Love", "M10 1a9 9 0 110 18 9 9 0 010-18zm0 3a6 6 0 100 12 6 6 0 000-12zm0 3a3 3 0 110 6 3 3 0 010-6z"],
  ["Empower", "M1 17L7 6l3 5 3-7 6 13z"],
  ["Voice", "M10 1l9 4-9 4-9-4zm-9 8l9 4 9-4v3l-9 4-9-4zm0 5l9 4 9-4v2l-9 4-9-4z"],
];
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const smooth = (a, b, x) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
const mixAt = (t, on, off) => smooth(on, on + 1.6, t) * (1 - smooth(off, off + 1.6, t));

export default function KindredHero() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const fields = [0, 1].map(() => {
      const field = document.createElement("canvas");
      return { canvas: field, ctx: field.getContext("2d", { willReadFrequently: true }) };
    });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let tiles, width, height, cols, rows, step, rowStep, seeds, frame, disposed = false;
    let visible = true, failed = false;
    const start = performance.now();
    const previousRender = window.__render;

    function render(seconds) {
      if (!tiles || failed || !width || !height) return;
      const t = ((seconds % 20) + 20) % 20;
      const portrait = height > width;
      const a = Math.PI * 2 * t / 20;
      const hw = width * (portrait ? .66 : .53);
      const hh = hw * (.40 * 1520) / (.47 * 2688);
      const cy = height * (portrait ? .66 : .54);
      const pixels = fields.map(({ ctx, canvas: field }, pose) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, cols, rows);
        for (let hand = 0; hand < 2; hand++) {
          const left = hand === 0, ph = left ? 0 : Math.PI;
          const reach = (.035 * Math.sin(a + ph) + .012 * Math.sin(2 * a + 1.3 + ph)) * width;
          const scale = 1 + .07 * Math.sin(a + .9 + ph);
          const x = left ? reach - width * .045 : width - hw + width * .045 - reach;
          const pivot = left ? x : x + hw;
          ctx.save();
          ctx.scale(cols / width, rows / height);
          ctx.translate(pivot, cy);
          ctx.rotate((left ? 1 : -1) * .045 * Math.sin(a + 2.1 + ph));
          ctx.scale(scale, scale);
          ctx.translate(-pivot, -cy);
          ctx.drawImage(tiles[pose * 2 + hand], x, cy - hh / 2, hw, hh);
          ctx.restore();
        }
        return ctx.getImageData(0, 0, field.width, field.height).data;
      });
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#0d0d0d";
      context.beginPath();
      const tick = Math.floor(t * 7), mL = mixAt(t, 6.2, 14.6), mR = mixAt(t, 2.4, 10.4);
      for (let j = 0; j < rows; j++) {
        const shift = hash(j, tick) > .965 ? Math.round((hash(tick, j) - .5) * 8) : 0;
        for (let i = 0; i < cols; i++) {
          const seed = seeds[j * cols + i], m = i < cols / 2 ? mL : mR;
          const index = (j * cols + clamp(i - shift, 0, cols - 1)) * 4;
          const luminance = pixels[seed < m ? 1 : 0][index] / 255;
          let v = clamp((1 - luminance - .16) / .42);
          if (m > .001 && m < .999 && Math.abs(seed - m) < .12) {
            v *= Math.abs(seed - m) / .12;
            if (hash(i + tick, j) <= .4) v *= .3;
          }
          v *= .86 + .14 * Math.sin(t * 3.2 + seed * 40);
          const cx = Math.abs((i + .5) / cols - .5);
          v *= smooth(.035, .11, cx);
          v *= smooth(.85, 1.25, Math.hypot(cx / (portrait ? .44 : .2), ((j + .5) * rowStep / height - (portrait ? .33 : .385)) / .085));
          const level = v >= .87 ? 1 : v >= .65 ? .78 : v >= .39 ? .52 : v >= .13 ? .26 : 0;
          if (!level) continue;
          const radius = step * .46 * (level === .26 ? .38 : level);
          const x = (i + .5) * step, y = (j + .5) * rowStep;
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, Math.PI * 2);
        }
      }
      context.fill();
    }
    function resize() {
      ({ width, height } = canvas.getBoundingClientRect());
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = Math.max(5, width / 205); rowStep = step * 2.05;
      cols = Math.ceil(width / step); rows = Math.ceil(height / rowStep);
      fields.forEach(({ canvas: field }) => { field.width = cols; field.height = rows; });
      seeds = Float32Array.from({ length: cols * rows }, (_, n) => .55 * hash(n % cols, Math.floor(n / cols)) + .45 * hash(Math.floor(n / cols) * 3.1, 7.7));
      render(reducedMotion.matches ? 0 : (performance.now() - start) / 1000);
    }
    function animate(now) {
      render((now - start) / 1000);
      frame = requestAnimationFrame(animate);
    }
    function syncAnimation() {
      cancelAnimationFrame(frame);
      if (!tiles || failed || disposed) return;
      if (reducedMotion.matches) render(0);
      else if (visible && !document.hidden) frame = requestAnimationFrame(animate);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncAnimation(); });
    intersection.observe(canvas);
    reducedMotion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (disposed) return;
      tiles = RECTS.map(([x, y, w, h]) => {
        const tile = document.createElement("canvas");
        tile.width = 420; tile.height = Math.round(420 * image.height * h / (image.width * w));
        const ctx = tile.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, x * image.width, y * image.height, w * image.width, h * image.height, 0, 0, tile.width, tile.height);
        return tile;
      });
      try { resize(); syncAnimation(); } catch (error) { failed = true; console.warn("Hand canvas could not sample the source image.", error); }
    };
    image.onerror = () => { failed = true; console.warn("Hand source image could not be loaded."); };
    image.src = SOURCE;
    window.__render = render;
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect(); intersection.disconnect();
      reducedMotion.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
      image.onload = null; image.onerror = null;
      if (window.__render === render) {
        if (previousRender) window.__render = previousRender;
        else delete window.__render;
      }
    };
  }, []);

  return (
    <section className="kindred-hero" aria-labelledby="kindred-title">
      <div className="watercolor" aria-hidden="true"><i /><i /><i /></div>
      <canvas ref={canvasRef} id="dots" aria-hidden="true" />
      <div className="kindred-copy">
        <h1 id="kindred-title"><span>Wisdom</span>Power. Change.</h1>
        <p>Healing the earth with every pair of hands joined,  Protecting nature so future generations can thrive.</p>
        <div className="kindred-cta"><a href="#contact">Join the circle</a></div>
      </div>
      <div className="kindred-logos" aria-label="Community partners">
        {LOGOS.map(([name, path]) => <span key={name}><svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={path} fillRule="evenodd" /></svg>{name}</span>)}
      </div>
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
        .kindred-hero { position: relative; height: 100vh; height: 100svh; min-height: 660px; width: 100%; overflow: hidden; background: #f7f7f5; color: #111; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; isolation: isolate; }
        .kindred-hero * { box-sizing: border-box; }
        .watercolor { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
        .watercolor i { position: absolute; inset: -18%; display: block; filter: blur(30px); transform-origin: center; will-change: transform; }
        .watercolor i:nth-child(1) { background: radial-gradient(ellipse at 17% 25%, #9ecdd34a, transparent 35%), radial-gradient(ellipse at 69% 72%, #b5d2c63d, transparent 40%), radial-gradient(ellipse at 90% 14%, #c3dbe036, transparent 31%); animation: watercolor-flow 32s ease-in-out infinite alternate; }
        .watercolor i:nth-child(2) { background: radial-gradient(ellipse at 80% 32%, #c5b5db40, transparent 36%), radial-gradient(ellipse at 20% 85%, #ddc9b538, transparent 37%), radial-gradient(ellipse at 43% 9%, #d5c4db2e, transparent 28%); animation: watercolor-flow 41s ease-in-out -17s infinite alternate-reverse; }
        .watercolor i:nth-child(3) { background: radial-gradient(ellipse at 48% 60%, #c0dbd02b, transparent 32%), radial-gradient(ellipse at 92% 90%, #e4cfb43b, transparent 35%), radial-gradient(ellipse at 5% 48%, #b6cee438, transparent 30%); animation: watercolor-bloom 37s ease-in-out -9s infinite alternate; }
        @keyframes watercolor-flow { 0% { transform: translate3d(-4%, -3%, 0) rotate(-5deg) scale(1); } 50% { transform: translate3d(3%, 4%, 0) rotate(3deg) scale(1.08, .97); } 100% { transform: translate3d(5%, -2%, 0) rotate(7deg) scale(.98, 1.08); } }
        @keyframes watercolor-bloom { from { transform: translate3d(3%, 4%, 0) rotate(4deg) scale(1.02); } to { transform: translate3d(-4%, -4%, 0) rotate(-6deg) scale(1.12, 1.04); } }
        canvas { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; display: block; pointer-events: none; }
        .kindred-copy { position: absolute; z-index: 3; left: 50%; top: 24.5%; transform: translateX(-50%); text-align: center; width: min(92vw, 720px); }
        h1 { margin: 0; color: #111; font: 500 clamp(38px, 3.75vw, 68px)/1.04 'Inter', system-ui, sans-serif; letter-spacing: -.035em; }
        h1 span { display: block; color: #9a9a9a; }
        p { margin: 20px auto 0; max-width: 340px; color: #7b7b7b; font-size: clamp(13px, 1.02vw, 15.5px); line-height: 1.4; }
        .kindred-cta { display: inline-block; position: relative; margin-top: clamp(34px, 3.6vw, 52px); }
        .kindred-cta::before { content: ''; position: absolute; left: 10%; right: 10%; bottom: -6px; height: 16px; border-radius: 50%; background: linear-gradient(90deg,#ffcf5a,#7dffa8,#5ad7ff,#9b7bff,#ff6fd8,#ffb36b); filter: blur(9px); opacity: .85; transition: .3s; }
        .kindred-cta a { position: relative; display: block; padding: 11px 20px; border-radius: 999px; background: #111; color: white; text-decoration: none; font-size: 13.5px; font-weight: 500; transition: transform .3s; }
        .kindred-cta:hover::before { opacity: 1; filter: blur(12px); bottom: -9px; }
        .kindred-cta a:hover { transform: translateY(-1px); }
        .kindred-cta a:focus-visible { outline: 2px solid #111; outline-offset: 5px; }
        .kindred-logos { position: absolute; z-index: 3; bottom: clamp(28px, 6vh, 64px); width: 100%; display: flex; justify-content: center; flex-wrap: wrap; gap: clamp(26px, 4.6vw, 66px); padding: 0 16px; color: #8d8d8d; font-size: clamp(14px, 1.18vw, 17px); font-weight: 500; letter-spacing: -.01em; }
        .kindred-logos span { display: inline-flex; align-items: center; gap: 7px; }
        @media (max-width: 760px) { .kindred-copy { top: 20%; } .kindred-logos { gap: 14px 24px; font-size: 13px; } }
        @media (prefers-reduced-motion: reduce) { .kindred-cta a, .kindred-cta::before { transition: none; } .watercolor i { animation: none; will-change: auto; } }
      `}</style>
    </section>
  );
}
