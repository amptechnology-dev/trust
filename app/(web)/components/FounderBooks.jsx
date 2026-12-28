"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./FounderBooks.module.css";

// Original sample content for the collection preview; replace with real books later.
const BOOKS = [
  { title: "A Life of Service", theme: "Purpose & people", color: "#355870", summary: "Reflections on finding purpose in everyday acts of service, listening carefully, and making space for others.", excerpt: "Service begins with attention. Before we offer an answer, we can offer our time. A conversation, a shared task, or a promise kept can become the beginning of lasting trust." },
  { title: "Roots of Change", theme: "Community & belonging", color: "#536b52", summary: "An exploration of how communities grow stronger through local knowledge, shared responsibility, and patient collaboration.", excerpt: "A strong community grows from what is already there: the skills of its people, the memory of its elders, and the questions of its children. Change takes root when everyone has a place in the conversation." },
  { title: "The Quiet Leader", theme: "Leadership & integrity", color: "#862234", summary: "A thoughtful guide to leading with humility, consistency, and the courage to make fair decisions.", excerpt: "Leadership does not always announce itself. Sometimes it is the person who arrives early, listens longest, and accepts responsibility when things go wrong. Quiet actions can set a powerful example." },
  { title: "Learning for Life", theme: "Education & curiosity", color: "#a47543", summary: "Short essays on curiosity, lifelong learning, and making education welcoming and useful to everyone.", excerpt: "Learning is not confined to a classroom. It lives in a thoughtful question, a skill passed between neighbours, and the willingness to try again. Every new understanding gives us another way to help." },
  { title: "Bridges of Hope", theme: "Connection & care", color: "#547b83", summary: "Stories and reflections about creating connections across differences and building a culture of mutual care.", excerpt: "A bridge begins on both sides. When we reach toward one another with patience, differences become something to understand rather than something to fear. Hope grows through that shared effort." },
  { title: "Small Acts, Lasting Change", theme: "Action & perseverance", color: "#976654", summary: "An invitation to turn good intentions into practical habits, with a focus on small commitments sustained over time.", excerpt: "We often wait for the right moment to make a difference. Yet the smallest useful action can be taken today. Repeated with care, it becomes a habit; shared with others, it becomes a movement." },
  { title: "The Listening Heart", theme: "Empathy & understanding", color: "#7e5966", summary: "An introduction to compassionate listening and the role of empathy in families, organisations, and communities.", excerpt: "To listen well is to leave room for another person's story. We do not need to rush toward agreement or advice. First, we can try to understand what the world looks like from where they stand." },
  { title: "Together We Grow", theme: "Cooperation & progress", color: "#49776d", summary: "Ideas for sharing skills, supporting neighbours, and creating opportunities through cooperation.", excerpt: "No one carries every skill a community needs. One person can teach, another can organise, and another can notice who has been left out. Together, these different gifts make progress possible." },
  { title: "A Promise to Tomorrow", theme: "Stewardship & the future", color: "#52638a", summary: "Reflections on caring for shared resources and considering the next generation in today's choices.", excerpt: "The future is shaped by ordinary decisions: what we preserve, what we waste, and what we teach. A promise to tomorrow becomes meaningful when it changes how we act today." },
  { title: "The Human Connection", theme: "Dignity & trust", color: "#806b51", summary: "A collection of thoughts on dignity, belonging, and the relationships that give shared work its meaning.", excerpt: "Behind every need is a person with a story, a strength, and a hope. When we remember that, our work becomes more than a task. It becomes a relationship grounded in respect." },
];

export default function FounderBooks() {
  const [selected, setSelected] = useState(null);
  const reelRef = useRef(null);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const viewport = reelRef.current;
    const track = viewport.firstElementChild;
    const books = Array.from(viewport.querySelectorAll("button"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last = null, offset = 0, speed = 0, hovered = false;
    let width = 1, loopWidth = 1, centers = [], mobile = false;
    function measure() {
      width = viewport.clientWidth;
      mobile = width <= 760;
      loopWidth = track.firstElementChild.offsetWidth;
      centers = books.map(book => book.parentElement.offsetLeft + book.offsetLeft + book.offsetWidth / 2);
      offset %= loopWidth || 1;
    }
    function paint() {
      track.style.transform = reduced.matches ? "none" : 'translate3d(' + (-offset) + 'px,0,0)';
      books.forEach((book, i) => {
        const x = centers[i] - (reduced.matches ? viewport.scrollLeft : offset);
        const distance = Math.min(1, Math.abs(x - width / 2) / (width / 2));
        const curve = distance * distance * (3 - 2 * distance);
        book.style.setProperty("--book-height", ((mobile ? 186 : 210) + curve * (mobile ? 82 : 110)).toFixed(3) + "px");
      });
    }
    function tick(now) {
      const dt = last === null ? 0 : Math.min((now - last) / 1000, .05);
      last = now;
      // One clock drives movement and shape, with no layout reads per frame.
      // Stop exactly on hover and gently accelerate when the cursor leaves.
      speed = hovered ? 0 : speed + (18 - speed) * (1 - Math.exp(-dt / .45));
      offset = (offset + speed * dt) % (loopWidth || 1);
      paint();
      frame = requestAnimationFrame(tick);
    }
    let nearby = false;
    function restart() {
      cancelAnimationFrame(frame); last = null; speed = 0;
      measure(); paint();
      if (nearby && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function over(event) { if (event.pointerType === "mouse" && event.target.closest("button")) hovered = true; }
    function out(event) { hovered = event.pointerType === "mouse" && Boolean(event.relatedTarget instanceof Element && event.relatedTarget.closest("button") && viewport.contains(event.relatedTarget)); }
    function scroll() { if (reduced.matches) paint(); }
    const resize = new ResizeObserver(restart);
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      restart();
    }, { rootMargin: "160px" });
    visibility.observe(viewport);
    resize.observe(viewport);
    restart();
    viewport.addEventListener("pointerover", over);
    viewport.addEventListener("pointerout", out);
    viewport.addEventListener("scroll", scroll, { passive: true });
    reduced.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect();
      viewport.removeEventListener("pointerover", over); viewport.removeEventListener("pointerout", out);
      viewport.removeEventListener("scroll", scroll); reduced.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [selected]);

  function openBook(book, event) {
    triggerRef.current = event.currentTarget;
    setSelected(book);
  }

  return <div className={styles.collection}>
    <div className={styles.toolbar}><span>Sample book collection · 10 books</span></div>
    <div ref={reelRef} className={styles.viewport} role="region" aria-label="Sample book collection">
      <div className={styles.track}>
        {[0, 1].map(copy => <div className={styles.group} key={copy} aria-hidden={copy === 1 ? true : undefined}>
          {BOOKS.map((book, i) => <button key={book.title} type="button" className={styles.book} style={{ "--cover": book.color }} tabIndex={copy === 1 ? -1 : 0} onClick={event => openBook(book, event)} aria-label={`Read about ${book.title}`}>
            <span className={styles.cover}><span className={styles.edition}>Sample edition</span><strong>{book.title}</strong><span className={styles.art} aria-hidden="true"><i /><i /><i /></span><span className={styles.theme}>{book.theme}</span><span className={styles.number}>{String(i + 1).padStart(2, "0")}</span></span>
          </button>)}
        </div>)}
      </div>
    </div>
    {selected && <dialog ref={dialogRef} className={styles.modal} aria-labelledby="book-title" aria-describedby="book-summary" onCancel={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      <div className={styles.modalInner}>
        <button type="button" className={styles.close} onClick={() => setSelected(null)} aria-label="Close book details" autoFocus>×</button>
        <div className={styles.modalCover} style={{ "--cover": selected.color }}><span>Sample edition</span><strong>{selected.title}</strong><small>{selected.theme}</small></div>
        <div className={styles.content}><p className={styles.label}>Sample book · Preview content</p><h3 id="book-title">{selected.title}</h3><p id="book-summary">{selected.summary}</p><h4>Inside the book</h4><blockquote>{selected.excerpt}</blockquote><p className={styles.note}>This is an illustrative book and original sample text, ready to be replaced with your actual collection.</p></div>
      </div>
    </dialog>}
  </div>;
}
