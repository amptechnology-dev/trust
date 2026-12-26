"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./AboutSlideshow.module.css";

const IMAGES = ["/IMG9.jpg", "/IMG8.jpg", "/IMG7.jpg", "/IMG6.jpg"];
const CARDS = [
  { title: "Everyday Support", text: "Helping residents navigate certificates, applications, and public services with clear guidance and personal attention.", icon: "M4 11V5h16v14H4v-8Zm4-2h8m-8 4h5m-5 4h8" },
  { title: "Community Connections", text: "Bringing residents, volunteers, and local leaders together to listen, share knowledge, and support one another.", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10v-3c0-5 14-5 14 0v3m0-17c5 0 5 7 0 7m3 3c3 1 3 4 3 7" },
  { title: "Local Development", text: "Working on the roads, water, sanitation, and shared spaces that make everyday life better for the whole village.", icon: "m3 11 9-8 9 8M5 9v12h14V9M9 21v-7h6v7" },
];

export default function AboutSlideshow({ about }) {
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const root = rootRef.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false, timer;
    function sync() {
      clearInterval(timer);
      if (visible && !document.hidden && !paused && !reduced.matches) timer = setInterval(() => setActive(index => (index + 1) % IMAGES.length), 6000);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) root.dataset.entered = "true";
      sync();
    }, { threshold: .12 });
    observer.observe(root);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => { observer.disconnect(); clearInterval(timer); document.removeEventListener("visibilitychange", sync); reduced.removeEventListener("change", sync); };
  }, [paused]);

  function move(event) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    const style = event.currentTarget.style;
    style.setProperty("--rx", `${(.5 - y) * 5}deg`);
    style.setProperty("--ry", `${(x - .5) * 5}deg`);
    style.setProperty("--x", `${x * 100}%`);
    style.setProperty("--y", `${y * 100}%`);
  }
  function reset(event) {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  }

  return <section ref={rootRef} className={styles.section} aria-labelledby="about-title">
    <div className={styles.slides} aria-hidden="true">{IMAGES.map((src, index) => <div key={src} className={`${styles.slide} ${index === active ? styles.active : ""}`} style={{ backgroundImage: `url(${src})` }} />)}</div>
    <div className={styles.shade} aria-hidden="true" />
    <div className={styles.inner}>
      <div className={styles.copy}>
        <span className={styles.kicker}>{about.kicker}</span>
        <h2 id="about-title">{about.title}</h2>
        <div className={styles.description}>{about.paragraphs.map((text, i) => <p key={i}>{text}</p>)}</div>
        <div className={styles.facts}>{about.facts.map((fact, i) => <div className={styles.fact} key={`${fact.label}-${i}`}><strong>{fact.value}</strong><span>{fact.label}</span></div>)}</div>
      </div>
      <div className={styles.controls} aria-label="About background slideshow"><div className={styles.dots}>{IMAGES.map((src, i) => <button key={src} type="button" onClick={() => setActive(i)} aria-label={`Show background image ${i + 1}`} aria-pressed={active === i}><span /></button>)}</div><button className={styles.pause} type="button" onClick={() => setPaused(p => !p)} aria-pressed={paused}>{paused ? "Play slideshow" : "Pause slideshow"}</button></div>
      <div className={styles.cards}>{CARDS.map((card, i) => <div key={card.title} className={styles.cardEntrance} style={{ "--delay": `${i * 140 + 250}ms` }}><article className={styles.card} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={card.icon} /></svg><h3>{card.title}</h3><p>{card.text}</p>
      </article></div>)}</div>
    </div>
  </section>;
}
