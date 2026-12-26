"use client";

import { useEffect, useRef } from "react";
import FounderPurpose from "./FounderPurpose";
import FounderBooks from "./FounderBooks";
import styles from "./FounderPresentation.module.css";


export default function FounderPresentation({ founder }) {
  const rootRef = useRef(null);
  useEffect(() => {
    const root = rootRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        root.dataset.entered = "true";
        observer.disconnect();
      }
    }, { threshold: .08 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return <section ref={rootRef} className={styles.section} aria-labelledby="founder-title">
    <div className={styles.hero}>
      <div className={styles.profile}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>The person behind the purpose</p>
          <h2 id="founder-title">Meet our <em>founder.</em></h2>
          <p className={styles.headerNote}>Led by service. Rooted in community.</p>
          {founder.paragraphs.length > 0 && <div className={styles.introduction}>{founder.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>}
        </header>
        <div className={styles.portrait}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={founder.image} alt={founder.imageAlt} loading="lazy" />
        </div>
      </div>
      <div className={styles.bookBackdrop}><FounderBooks /></div>
    </div>
    <div className={styles.details}>
      <FounderPurpose items={founder.accordions} />
    </div>
  </section>;
}
