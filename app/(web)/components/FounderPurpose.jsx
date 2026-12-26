"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./FounderPurpose.module.css";

const MOTIVES = [
  { title: "Mission", match: /mission/i, text: "To serve our community through practical action, shared knowledge, and opportunities that help people move forward.", path: "M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" },
  { title: "Vision", match: /vision/i, text: "A thriving community where every person has the opportunity to learn, belong, and build a better future.", path: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" },
  { title: "Values", match: /values/i, text: "Compassion, integrity, and respect guide our work. We listen with care, act fairly, and recognise the dignity of every person.", path: "m12 21-8-8C-2 7 6 1 12 7c6-6 14 0 8 6l-8 8Z" },
  { title: "Commitment", match: /commitment|promise/i, text: "To show up consistently, work transparently, and turn our shared purpose into lasting support for the people we serve.", path: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6" },
];

export default function FounderPurpose({ items = [] }) {
  const rootRef = useRef(null);
  const [opened, setOpened] = useState(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { entry.target.dataset.visible = "true"; observer.disconnect(); }
    }, { threshold: .12 });
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  return <section ref={rootRef} className={styles.purpose} aria-labelledby="purpose-title">
    <p className={styles.eyebrow}>Purpose in practice</p>
    <h2 id="purpose-title" className={styles.heading}>The purpose that guides us.</h2>
    <div className={styles.grid}>{MOTIVES.map((motive, i) => {
      const description = items.find(item => motive.match.test(item.title))?.text || motive.text;
      return <div className={styles.entrance} key={motive.title} style={{ "--delay": `${i * 130}ms` }}>
        <button type="button" className={styles.card} data-open={opened === i} aria-label={motive.title} aria-expanded={opened === i} aria-controls={`purpose-description-${i}`} onMouseEnter={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--reveal-x", (event.clientX - rect.left) + "px");
          event.currentTarget.style.setProperty("--reveal-y", (event.clientY - rect.top) + "px");
          setOpened(i);
        }} onMouseLeave={() => setOpened(null)} onFocus={event => {
          if (event.currentTarget.matches(":focus-visible")) {
            event.currentTarget.style.setProperty("--reveal-x", "50%");
            event.currentTarget.style.setProperty("--reveal-y", "50%");
          }
          setOpened(i);
        }} onBlur={() => setOpened(null)} onClick={() => setOpened(i)}>
          <span className={styles.front} aria-hidden={opened === i}>
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={motive.path} /></svg>
          <span className={styles.title}>{motive.title}</span>

          <span className={styles.hint} aria-hidden="true">Discover our purpose <span>+</span></span>
          </span>
          <span className={styles.reveal} aria-hidden={opened !== i}>
            <span className={styles.revealTitle}>{motive.title}</span>
            <span id={`purpose-description-${i}`} className={styles.description}>{description}</span>
          </span>
        </button>
      </div>;
    })}</div>
  </section>;
}
