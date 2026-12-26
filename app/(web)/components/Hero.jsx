// "use client";
// import { Splide, SplideSlide } from "@splidejs/react-splide";
// import "@splidejs/react-splide/css";

// const HeroSection = ({ images = [] }) => {
//   return (
//     <section id="home">
//       <Splide
//         options={{
//           type: "loop",
//           rewind: true,
//           perPage: 1,
//           autoplay: true,
//           interval: 3000,
//           pagination: true,
//           arrows: false,
//         }}
//       >
//         {images?.map((image, index) => (
//           <SplideSlide key={index}>
//             <div className="carousel-item active">
//               <a href={image?.link}>
//                 <img
//                   className="heroimage"
//                   src={`${process.env.NEXT_PUBLIC_BACKPUBLIC}/${image?.slice(7)}`}
//                   alt={"Banner " + index}
//                   style={{ width: "100%", height: "65vh", objectFit: "cover" }}
//                 />
//               </a>
//             </div>
//           </SplideSlide>
//         ))}
//       </Splide>
//     </section>
//   );
// };

// export default HeroSection;

"use client";
import React, { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import "bootstrap/dist/css/bootstrap.min.css";

const DEFAULT_NOTICES = [
  "Official announcements, published first here",
  "Local services, one tap away",
  "Public notices updated daily",
  "Transparent. Accountable. Accessible.",
];

const DEFAULT_STATS = [
  { value: 120, suffix: "+", label: "Services" },
  { value: 48, suffix: "k", label: "Citizens served" },
  { value: 24, suffix: "/7", label: "Access" },
];

const HEADLINE = "Where public updates feel alive.";

function useCountUp(target, start, duration = 1600) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);
  return val;
}

const Stat = ({ value, suffix, label, start }) => {
  const n = useCountUp(value, start);
  return (
    <div className="stat">
      <strong>
        {n}
        {suffix}
      </strong>
      <span>{label}</span>
      <style jsx>{`
        .stat strong {
          display: block;
          font-size: 1.6rem;
          font-weight: 900;
          color: #fff;
          letter-spacing: -0.03em;
          font-variant-numeric: tabular-nums;
        }
        .stat span {
          font-size: 0.7rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.65);
        }
      `}</style>
    </div>
  );
};

const HeroSection = ({
  data = "",
  slides = [],
  notices = DEFAULT_NOTICES,
  stats = DEFAULT_STATS,
}) => {
  const heroRef = useRef(null);
const stageRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(null);
const [active, setActive] = useState(0);
const [hearts, setHearts] = useState([]);
const [lit, setLit] = useState(0);

const sendHeart = (e) => {
  if (e.target.closest("a,button")) return;
  const r = stageRef.current.getBoundingClientRect();
  const id = Date.now() + Math.random();
  setHearts((h) => [
    ...h.slice(-14),
    {
      id,
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    },
  ]);
  setLit((c) => c + 1);
  setTimeout(() => setHearts((h) => h.filter((i) => i.id !== id)), 4200);
};

useEffect(() => {
  if (data || slides.length < 2) return;
  const t = setInterval(() => setActive((a) => (a + 1) % slides.length), 5000);
  return () => clearInterval(t);
}, [data, slides.length]);

  // live clock (client only, avoids hydration mismatch)
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    const r = setTimeout(() => setReady(true), 200);
    return () => {
      clearInterval(id);
      clearTimeout(r);
    };
  }, []);

  // 3D tilt + spotlight following the cursor (no re-renders)
  const onMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
  };
  const onLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  const current = slides[active]?.lines?.join(" ") || HEADLINE;
const words = current.split(" ");
  const time = now
    ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--:--";
  const date = now
    ? now.toLocaleDateString([], {
        weekday: "long",
        day: "numeric",
        month: "short",
      })
    : "";

  return (
    <section
      className={`hero ${ready ? "is-ready" : ""}`}
      aria-label="Official video banner"
    >
      <div className="hero__aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="hero__inner">
        <div
          className="stage"
          ref={stageRef}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          onClick={sendHeart}
        >
          <div className="frame">
            {/* VIDEO */}
            <div className="video">
              {data ? (
                <ReactPlayer
                  className="hero-react-player"
                  url={data}
                  playing={playing}
                  muted={muted}
                  controls={false}
                  loop
                  playsinline
                  width="100%"
                  height="100%"
                  config={{
                    file: {
                      attributes: {
                        style: {
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        },
                      },
                    },
                  }}
                />
              ) : (
                <div className="slides">
  {slides.map((s, i) => (
    <div
      key={i}
      className={`slide ${i === active ? "on" : ""}`}
      style={{ backgroundImage: `url(${s.image})` }}
    />
  ))}
</div>
              )}
              <div className="grain" />
              <div className="spot" />
              <div className="shade" />
            </div>

            {/* TOP BAR */}
            <div className="top">
              <span className="live">
                <b /> LIVE BULLETIN
              </span>
              <div className="clock">
                <strong>{time}</strong>
                <span>{date}</span>
              </div>
            </div>

            {/* HEADLINE */}
            <div className="copy">
              <span className="kicker">TRUST WEBSITE</span>
              <h1 key={active} aria-label={current}>
                {words.map((w, i) => (
                  <span className="word" key={i} aria-hidden="true">
                    <span style={{ "--i": i }}>{w}&nbsp;</span>
                  </span>
                ))}
              </h1>
              <p>
                Official announcements, notices and local services, wrapped in
                one living, breathing front door.
              </p>
              <div className="cta">
                <a href="#services" className="btn btn--solid">
                  Explore services <em>→</em>
                </a>
                <a href="#contact" className="btn btn--ghost">
                  Contact office
                </a>
              </div>
            </div>

            {/* ORBIT CONTROL */}
            <button
              className="orbit"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause video" : "Play video"}
            >
              <svg viewBox="0 0 200 200" className="orbit__ring">
                <defs>
                  <path
                    id="circ"
                    d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
                  />
                </defs>
                <text>
                  <textPath href="#circ">
                    OFFICIAL • PUBLIC • TRUSTED • OFFICIAL • PUBLIC • TRUSTED •
                  </textPath>
                </text>
              </svg>
              <span className="orbit__core">{playing ? "❚❚" : "▶"}</span>
            </button>

            <button
              className="mute"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? "🔇 Sound off" : "🔊 Sound on"}
            </button>

            {/* GLASS STATS */}
            <div className="glass">
              {stats.map((s, i) => (
                <Stat key={i} {...s} start={ready} />
              ))}
            </div>

            {hearts.map((h) => (
  <span
    key={h.id}
    className="heart"
    style={{ left: `${h.x}%`, top: `${h.y}%` }}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" width="32" height="32">
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 2.8 5 6.1 5c2 0 3.5 1.1 4.4 2.6h3C14.4 6.1 15.9 5 17.9 5c3.3 0 5.2 3.3 3.7 6.8C19.5 16.4 12 21 12 21z"
        fill="currentColor"
      />
    </svg>
  </span>
))}

<div className="love" aria-hidden="true">
  <svg viewBox="0 0 24 24" width="16" height="16">
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 2.8 5 6.1 5c2 0 3.5 1.1 4.4 2.6h3C14.4 6.1 15.9 5 17.9 5c3.3 0 5.2 3.3 3.7 6.8C19.5 16.4 12 21 12 21z"
      fill="currentColor"
    />
  </svg>
  <b>{lit}</b> hearts sent
  <small>tap anywhere to send love</small>
</div>

<div className="scroll" aria-hidden="true">
              <span />
              scroll
            </div>
          </div>
        </div>

        {/* TICKER */}
        <div className="ticker" aria-label="Latest notices">
          <div className="ticker__track">
            {[...notices, ...notices].map((n, i) => (
              <span key={i}>
                <i /> {n}
              </span>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero {
          position: relative;
          width: 100%;
          padding: 20px 0 12px;
          overflow: hidden;
        }

        /* animated aurora behind everything */
        .hero__aurora {
          position: absolute;
          inset: 0;
          z-index: 0;
          filter: blur(70px);
          opacity: 0.55;
          pointer-events: none;
        }
        .hero__aurora i {
          position: absolute;
          border-radius: 50%;
          animation: drift 14s ease-in-out infinite alternate;
        }
        .hero__aurora i:nth-child(1) {
          width: 420px;
          height: 420px;
          left: 6%;
          top: 4%;
          background: #0e6b52;
        }
        .hero__aurora i:nth-child(2) {
          width: 480px;
          height: 480px;
          right: 4%;
          top: 18%;
          background: #105c92;
          animation-delay: -5s;
        }
        .hero__aurora i:nth-child(3) {
          width: 320px;
          height: 320px;
          left: 42%;
          bottom: 0;
          background: #f2a900;
          opacity: 0.6;
          animation-delay: -9s;
        }
        @keyframes drift {
          to {
            transform: translate3d(60px, -40px, 0) scale(1.15);
          }
        }

        .hero__inner {
          position: relative;
          z-index: 1;
          width: min(1280px, calc(100% - 32px));
          margin: 0 auto;
        }

        .stage {
          --mx: 50%;
          --my: 50%;
          --rx: 0deg;
          --ry: 0deg;
          perspective: 1400px;
        }

        .frame {
          position: relative;
          min-height: clamp(520px, 78vh, 820px);
          border-radius: 36px;
          overflow: hidden;
          background: #071620;
          box-shadow: 0 40px 90px rgba(7, 22, 32, 0.45),
            0 0 0 1px rgba(255, 255, 255, 0.12) inset;
          transform: rotateX(var(--rx)) rotateY(var(--ry));
          transition: transform 0.25s ease-out;
          transform-style: preserve-3d;
          /* iris reveal on load */
          clip-path: circle(0% at 50% 50%);
        }
        .is-ready .frame {
          animation: iris 1.4s cubic-bezier(0.77, 0, 0.18, 1) forwards;
        }
        @keyframes iris {
          to {
            clip-path: circle(150% at 50% 50%);
          }
        }

        .video,
        .video :global(.hero-react-player) {
          position: absolute !important;
          inset: 0;
        }
        .video :global(video) {
          transform: scale(1.08);
          animation: kenburns 18s ease-in-out infinite alternate;
        }
        @keyframes kenburns {
          to {
            transform: scale(1.18) translate(-1.5%, -1%);
          }
        }

        .shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
              180deg,
              rgba(7, 22, 32, 0.55) 0%,
              rgba(7, 22, 32, 0) 30%,
              rgba(7, 22, 32, 0.9) 100%
            ),
            linear-gradient(90deg, rgba(7, 22, 32, 0.6), transparent 60%);
        }
        .spot {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            520px circle at var(--mx) var(--my),
            rgba(255, 255, 255, 0.2),
            transparent 60%
          );
          mix-blend-mode: soft-light;
          pointer-events: none;
        }
        .grain {
          position: absolute;
          inset: 0;
          opacity: 0.08;
          background-image: repeating-radial-gradient(
            circle at 0 0,
            #fff 0 1px,
            transparent 1px 3px
          );
          pointer-events: none;
        }

        .slides {
  position: absolute;
  inset: 0;
}
.slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transform: scale(1.08);
  transition: opacity 1.2s ease;
}
.slide.on {
  opacity: 1;
  animation: kenburns 8s ease-out forwards;
}
.empty {
  position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 14px;
          padding: 48px;
          color: #fff;
          background: linear-gradient(
            135deg,
            rgba(14, 107, 82, 0.95),
            rgba(16, 92, 146, 0.95)
          );
        }
        .empty span {
          width: fit-content;
          padding: 7px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .empty h2 {
          margin: 0;
          max-width: 14ch;
          font-size: clamp(2rem, 4vw, 3.6rem);
          font-weight: 900;
          line-height: 1.05;
        }

        /* TOP BAR */
        .top {
          position: absolute;
          top: 22px;
          left: 24px;
          right: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 3;
          transform: translateZ(40px);
        }
        .live {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 9px 14px;
          border-radius: 999px;
          color: #fff;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(12px);
        }
        .live b {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ff4d4d;
          box-shadow: 0 0 0 0 rgba(255, 77, 77, 0.7);
          animation: pulse 1.6s infinite;
        }
        @keyframes pulse {
          to {
            box-shadow: 0 0 0 12px rgba(255, 77, 77, 0);
          }
        }
        .clock {
          text-align: right;
          color: #fff;
          line-height: 1.1;
        }
        .clock strong {
          display: block;
          font-size: 1.5rem;
          font-weight: 900;
          font-variant-numeric: tabular-nums;
        }
        .clock span {
          font-size: 0.75rem;
          opacity: 0.75;
        }

        /* HEARTS */
.heart {
  position: absolute;
  z-index: 6;
  color: #ff6b8a;
  pointer-events: none;
  filter: drop-shadow(0 4px 12px rgba(255, 107, 138, 0.6));
  animation: lift 4s ease-out forwards;
}
@keyframes lift {
  0% { transform: translate(-50%, -50%) scale(0.3); opacity: 0; }
  12% { transform: translate(-50%, -70%) scale(1.15); opacity: 1; }
  100% { transform: translate(calc(-50% + 28px), -380px) scale(0.7) rotate(14deg); opacity: 0; }
}
.love {
  position: absolute;
  top: 74px;
  left: 24px;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(12px);
  pointer-events: none;
}
.love svg { color: #ff6b8a; animation: pulse2 1.4s ease-in-out infinite; }
.love b { font-variant-numeric: tabular-nums; }
.love small { opacity: 0.7; font-weight: 500; }
@keyframes pulse2 {
  0%, 100% { transform: scale(1); }
  18% { transform: scale(1.3); }
  36% { transform: scale(1); }
  54% { transform: scale(1.2); }
}

/* COPY */
        .copy {
          position: absolute;
          left: clamp(22px, 4vw, 56px);
          bottom: clamp(110px, 16vh, 150px);
          max-width: 760px;
          z-index: 3;
          color: #fff;
          transform: translateZ(60px);
        }
        .kicker {
          display: inline-block;
          padding: 7px 13px;
          border-radius: 999px;
          background: linear-gradient(90deg, #f2a900, #ff7a45);
          color: #1a1205;
          font-size: 0.72rem;
          font-weight: 900;
          letter-spacing: 0.16em;
        }
        .copy h1 {
          margin: 16px 0 0;
          font-size: clamp(2.4rem, 5.6vw, 5.6rem);
          line-height: 0.96;
          font-weight: 900;
          letter-spacing: -0.045em;
          text-wrap: balance;
        }
        .word {
          display: inline-block;
          overflow: hidden;
          vertical-align: top;
        }
        .word span {
          display: inline-block;
          transform: translateY(110%) rotate(6deg);
        }
        .is-ready .word span {
          animation: rise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          animation-delay: calc(1s + var(--i) * 0.12s);
        }
        @keyframes rise {
          to {
            transform: translateY(0) rotate(0);
          }
        }
        .copy p {
          margin: 16px 0 0;
          max-width: 56ch;
          color: rgba(255, 255, 255, 0.85);
          line-height: 1.7;
          opacity: 0;
        }
        .cta {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
          opacity: 0;
        }
        .is-ready .copy p,
        .is-ready .cta {
          animation: fade 0.9s ease forwards;
          animation-delay: 1.7s;
        }
        .is-ready .cta {
          animation-delay: 1.9s;
        }
        @keyframes fade {
          from {
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        .btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 22px;
          border-radius: 999px;
          font-weight: 800;
          font-size: 0.92rem;
          text-decoration: none;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .btn:hover {
          transform: translateY(-3px);
        }
        .btn em {
          font-style: normal;
          transition: transform 0.25s;
        }
        .btn:hover em {
          transform: translateX(5px);
        }
        .btn--solid {
          background: #fff;
          color: #071620;
          box-shadow: 0 12px 30px rgba(255, 255, 255, 0.25);
        }
        .btn--ghost {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.3);
          backdrop-filter: blur(10px);
        }

        /* ORBIT BUTTON */
        .orbit {
          position: absolute;
          right: clamp(22px, 4vw, 56px);
          top: 50%;
          transform: translateY(-50%) translateZ(80px);
          width: 128px;
          height: 128px;
          border: 0;
          background: transparent;
          z-index: 4;
          cursor: pointer;
        }
        .orbit__ring {
          position: absolute;
          inset: 0;
          animation: spin 14s linear infinite;
        }
        .orbit__ring text {
          fill: #fff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 3px;
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        .orbit__core {
          position: absolute;
          inset: 28px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: #071620;
          font-size: 1.1rem;
          background: #fff;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
          transition: transform 0.25s;
        }
        .orbit:hover .orbit__core {
          transform: scale(1.12);
        }
        .mute {
          position: absolute;
          right: clamp(22px, 4vw, 56px);
          top: calc(50% + 88px);
          z-index: 4;
          padding: 8px 14px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.12);
          color: #fff;
          font-size: 0.75rem;
          font-weight: 700;
          backdrop-filter: blur(10px);
          cursor: pointer;
        }

        /* GLASS STATS */
        .glass {
          position: absolute;
          left: clamp(22px, 4vw, 56px);
          right: clamp(22px, 4vw, 56px);
          bottom: 22px;
          z-index: 3;
          display: flex;
          justify-content: space-between;
          gap: 18px;
          padding: 16px 24px;
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.18);
          backdrop-filter: blur(16px) saturate(140%);
          transform: translateZ(50px);
        }

        .scroll {
          position: absolute;
          right: 28px;
          bottom: 100px;
          z-index: 3;
          display: none;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
        }
        .scroll span {
          width: 1px;
          height: 46px;
          background: linear-gradient(#fff, transparent);
          animation: drop 1.8s ease-in-out infinite;
        }
        @keyframes drop {
          0% {
            transform: scaleY(0);
            transform-origin: top;
          }
          50% {
            transform: scaleY(1);
            transform-origin: top;
          }
          51% {
            transform-origin: bottom;
          }
          100% {
            transform: scaleY(0);
            transform-origin: bottom;
          }
        }

        /* TICKER */
        .ticker {
          margin-top: 16px;
          overflow: hidden;
          border-radius: 999px;
          background: #071620;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .ticker__track {
          display: flex;
          width: max-content;
          animation: marquee 32s linear infinite;
        }
        .ticker:hover .ticker__track {
          animation-play-state: paused;
        }
        .ticker__track span {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 13px 28px;
          color: #fff;
          font-size: 0.85rem;
          font-weight: 600;
          white-space: nowrap;
        }
        .ticker__track i {
          width: 8px;
          height: 8px;
          border-radius: 2px;
          background: #f2a900;
          transform: rotate(45deg);
        }
        @keyframes marquee {
          to {
            transform: translateX(-50%);
          }
        }

        @media (max-width: 920px) {
          .orbit {
            top: 92px;
            width: 96px;
            height: 96px;
            transform: none;
          }
          .orbit__core {
            inset: 22px;
          }
          .mute {
            top: 196px;
          }
          .frame {
            border-radius: 26px;
          }
        }
        @media (max-width: 640px) {
          .frame {
            min-height: 600px;
          }
          .glass {
            padding: 12px 16px;
          }
          .copy {
            bottom: 120px;
          }
          .orbit,
          .mute {
            display: none;
          }
        }
        @media (min-width: 1100px) {
          .scroll {
            display: flex;
          }
        }
        /* FULL-WIDTH OVERRIDES */
.hero {
  padding: 0;
}
.hero__inner {
  width: 100%;
  margin: 0;
}
.frame {
  border-radius: 0;
  min-height: clamp(540px, 86vh, 880px);
}
.ticker {
  margin-top: 0;
  border-radius: 0;
  border-left: 0;
  border-right: 0;
}
.top,
.glass {
  left: clamp(24px, 6vw, 96px);
  right: clamp(24px, 6vw, 96px);
}
.copy,
.love {
  left: clamp(24px, 6vw, 96px);
}
.orbit,
.mute {
  right: clamp(24px, 6vw, 96px);
}

@media (prefers-reduced-motion: reduce) {
          .frame,
          .word span,
          .copy p,
          .cta {
            animation: none !important;
            clip-path: none;
            opacity: 1;
            transform: none;
          }
          .hero__aurora i,
          .ticker__track,
          .orbit__ring,
          .video :global(video) {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;