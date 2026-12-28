"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./WorkShowcase.module.css";

function Illustration({ title }) {
  const topic = /water|sanitation|drain/i.test(title) ? "water" : /road|infrastructure|build/i.test(title) ? "roads" : /education|health|school/i.test(title) ? "education" : "community";
  return <svg className={styles.illustration} viewBox="0 0 480 300" role="img" aria-label={`${title} illustration`}>
    <ellipse cx="240" cy="258" rx="190" ry="20" fill="#fff0e4" />
    <circle cx="250" cy="138" r="115" fill="#fff7ef" />
    {topic === "water" ? <>
      <path d="M80 234q50-25 100 0t100 0 100 0v20H80Z" fill="#b8dce7" /><path d="M240 44s-68 82-68 122a68 68 0 0 0 136 0c0-40-68-122-68-122Z" fill="#8bbecf" stroke="#4b839b" strokeWidth="3" /><path d="M202 162q-5 39 28 47" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" /><path d="M345 150v-40h-25V87h62v23h-14v40" fill="#febe88" stroke="#a93c18" strokeWidth="3" /><path d="M356 163s-12 16-12 24a12 12 0 0 0 24 0c0-8-12-24-12-24Z" fill="#8bbecf" />
    </> : topic === "roads" ? <>
      <path d="m204 83-71 174h220L283 83Z" fill="#ca551d" /><path d="m243 92-2 28m-3 20-3 34m-3 24-4 43" stroke="#fff" strokeWidth="6" /><path d="M81 222V94h56m-9-8h22v18h-22" fill="none" stroke="#8d272e" strokeWidth="6" /><path d="M362 225V85h-48m-10-8h22v18h-22" fill="none" stroke="#8d272e" strokeWidth="6" /><rect x="53" y="170" width="68" height="67" rx="3" fill="#fdbc86" /><path d="m43 170 44-38 44 38" fill="#c5511c" /><path d="M390 231v-54" stroke="#759e8c" strokeWidth="6" /><circle cx="390" cy="156" r="30" fill="#b2d0bd" />
    </> : topic === "education" ? <>
      <path d="M74 105q81-34 166 12 85-46 166-12v126q-85-31-166 9-81-40-166-9Z" fill="#fff" stroke="#d96120" strokeWidth="4" /><path d="M240 117v122" stroke="#d96120" strokeWidth="4" /><path d="m101 137 102 12m-102 17 102 12m-102 17 74 10m93-56 106-12m-106 41 106-12m-106 41 78-9" stroke="#ffc797" strokeWidth="5" /><circle cx="329" cy="74" r="39" fill="#bcd9d1" /><path d="M329 54v40m-20-20h40" stroke="#4f8576" strokeWidth="12" /><path d="m92 72 62-29 62 29-62 28Z" fill="#a83b18" /><path d="M116 84v25q38 17 76 0V84" fill="#e77e3a" />
    </> : <>
      <path d="m101 126 139-85 139 85v116H101Z" fill="#ffddc0" /><path d="m83 129 157-98 157 98" fill="none" stroke="#a83b18" strokeWidth="9" strokeLinecap="round" /><rect x="209" y="163" width="62" height="79" rx="8" fill="#e77c38" /><circle cx="156" cy="158" r="23" fill="#d6aa8e" /><path d="M119 236v-30a37 37 0 0 1 74 0v30" fill="#8cafab" /><circle cx="324" cy="158" r="23" fill="#c49278" /><path d="M287 236v-30a37 37 0 0 1 74 0v30" fill="#e47632" /><path d="m240 131-20-20c-17-20 7-36 20-18 13-18 37-2 20 18Z" fill="#b68c9b" />
    </>}
    <circle cx="63" cy="63" r="5" fill="#fcb982" /><path d="M409 91h15m-7-7v15" stroke="#b1c9c2" strokeWidth="3" />
  </svg>;
}

export default function WorkShowcase({ items }) {
  const [active, setActive] = useState(0);
  const [split, setSplit] = useState(40);
  const [mobile, setMobile] = useState(false);
  const [dragging, setDragging] = useState(false);
  const panelRef = useRef(null);
  useEffect(() => {
    const query = matchMedia("(max-width:600px)");
    const update = () => { setMobile(query.matches); setSplit(query.matches ? 32 : 40); };
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (items.length < 2 || dragging) return;
    const timer = window.setTimeout(() => {
      setActive((active + 1) % items.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [active, items.length, dragging]);

  if (!items.length) return null;
  const current = items[active % items.length];
  const minimum = mobile ? 26 : 28, maximum = mobile ? 44 : 58;
  const clamp = value => Math.max(minimum, Math.min(maximum, value));
  function drag(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = panelRef.current.getBoundingClientRect();
    setSplit(clamp(mobile ? (event.clientY - bounds.top) / bounds.height * 100 : (event.clientX - bounds.left) / bounds.width * 100));
  }
  function change(delta) { setActive(index => (index + delta + items.length) % items.length); }

  return <section className={styles.section} aria-labelledby="work-title">
    <header className={styles.heading}><div><p>Our work, in focus</p><h2 id="work-title">What we <em>do.</em></h2></div><span>A quick look at the main areas where our team works every day.</span></header>
    <div ref={panelRef} className={styles.panel} data-dragging={dragging} style={{ "--split": `${split}%` }}>
      <div className={styles.left}>
        <p className={styles.label}>Areas of work</p>
        <div className={styles.titles}>{items.map((item, i) => <button key={`${item.title}-${i}`} type="button" className={i === active ? styles.selected : ""} onClick={() => setActive(i)} aria-pressed={i === active} aria-controls="work-context">{item.title}</button>)}</div>
        <p className={styles.dragHint}>Drag the divider to explore</p>
      </div>
      <div className={styles.right} id="work-context" aria-live="polite">
        <div className={styles.context} key={active}>
          <p className={styles.label}>Serving our community</p><h3>{current.title}</h3><p className={styles.description}>{current.text}</p>
          <Illustration title={current.title} />
          <Link href="/project" className={styles.more}>Explore our projects</Link>
        </div>
      </div>
      <div className={styles.arrows}><button type="button" onClick={() => change(-1)} aria-label="Previous area of work"><svg viewBox="0 0 24 24"><path d="M20 12H4m6-6-6 6 6 6" /></svg></button><button type="button" onClick={() => change(1)} aria-label="Next area of work"><svg viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" /></svg></button></div>
      <div className={styles.divider} role="separator" tabIndex={0} aria-label="Resize title and description panels" aria-orientation={mobile ? "horizontal" : "vertical"} aria-valuemin={minimum} aria-valuemax={maximum} aria-valuenow={Math.round(split)} aria-valuetext={`Title panel ${Math.round(split)} percent`} aria-controls="work-context"
        onPointerDown={event => { event.preventDefault(); event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); }} onPointerMove={drag}
        onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setDragging(false); }} onLostPointerCapture={() => setDragging(false)} onPointerCancel={() => setDragging(false)}
        onKeyDown={event => { const step = event.shiftKey ? 5 : 2; const direction = mobile ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"]; if (event.key === direction[0]) { event.preventDefault(); setSplit(value => clamp(value - step)); } else if (event.key === direction[1]) { event.preventDefault(); setSplit(value => clamp(value + step)); } else if (event.key === "Home" || event.key === "End") { event.preventDefault(); setSplit(event.key === "Home" ? minimum : maximum); } }}>
        <span className={styles.handle} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5m8-10 5 5-5 5M12 5v14" /></svg></span>
      </div>
    </div>
    <div className={styles.footer}><span>{String(active + 1).padStart(2,"0")} <span>/ {String(items.length).padStart(2,"0")}</span></span></div>
  </section>;
}
