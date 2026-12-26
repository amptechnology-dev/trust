"use client";

import { useEffect, useRef, useState } from "react";

export default function BackgroundAudio() {
  const audioRef = useRef(null);
  const wanted = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = .3;
    // Audible autoplay is browser-controlled; retry during a real user gesture.
    const start = event => {
      if (!wanted.current || !audio.paused || event?.target?.closest?.("[data-background-audio]")) return;
      audio.play().catch(() => {});
    };
    start();
    document.addEventListener("pointerdown", start);
    document.addEventListener("keydown", start);
    return () => {
      document.removeEventListener("pointerdown", start);
      document.removeEventListener("keydown", start);
      audio.pause();
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio.paused) {
      wanted.current = false;
      audio.pause();
    } else {
      wanted.current = true;
      setFailed(false);
      audio.play().catch(error => { if (error.name !== "NotAllowedError") setFailed(true); });
    }
  }

  return <>
    <audio ref={audioRef} src="/Audio.mp3" autoPlay loop preload="auto" onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />
    <button data-background-audio type="button" className="background-audio" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause background music" : "Play background music"} title={failed ? "Audio unavailable. Click to retry." : undefined}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" />{playing ? <path d="M16 8q4 4 0 8m3-11q7 7 0 14" /> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
      <span>{failed ? "Retry audio" : playing ? "Sound on" : "Play music"}</span>
    </button>
    <style jsx>{`
      .background-audio { position:fixed; bottom:20px; left:20px; z-index:1000; display:flex; align-items:center; gap:8px; border:1px solid #bcd0dc; border-radius:999px; padding:11px 15px; background:#f5faf5ed; color:#29475b; box-shadow:0 4px 18px #1733461a; font:500 12px system-ui,sans-serif; cursor:pointer; backdrop-filter:blur(8px); }
      .background-audio:focus-visible { outline:2px solid #3984ae; outline-offset:4px; }
      @media(max-width:600px) { .background-audio { bottom:12px; left:12px; } }
    `}</style>
  </>;
}
