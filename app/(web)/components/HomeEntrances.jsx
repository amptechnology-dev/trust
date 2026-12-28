"use client";

import { useEffect } from "react";

// Individual transform properties keep existing hover and carousel transforms intact.
const groups = [
  ["#notices section > div > div", "split"],
  [".vu-impact__title, .vu-impact__sub", "rise"],
  [".vu-impact__card", "lift"],
  ['section[aria-labelledby="work-title"] > header', "rise"],
  ['section[aria-labelledby="work-title"] > [data-dragging]', "open"],
  [".vu-video__frame", "open"],
  [".vu-video__actions", "rise"],
  [".vu-contact__title", "rise"],
  [".vu-contact__form, .vu-contact__side", "split"],
  ["#contact details", "rise"],
  [".video-gallery-shell", "lift"],
  [".useful-links-header", "rise"],
  [".useful-links-card", "lift"],
  [".footer-grid > .footer-col", "rise"],
];

export default function HomeEntrances() {
  useEffect(() => {
    if (!window.IntersectionObserver || !Element.prototype.animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = new Map();
    const running = new Map();
    let heroWasAway = false;
    const hero = document.querySelector(".trust-hero");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target === hero) {
          if (!isIntersecting) {
            heroWasAway = true;
            hero.classList.remove("hero-return");
          } else if (heroWasAway) {
            hero.classList.add("hero-return");
          }
          continue;
        }
        if (!isIntersecting) {
          running.get(target)?.cancel();
          running.delete(target);
          continue;
        }
        if (reduced.matches || target.matches(":focus-within")) continue;
        const { effect, index } = targets.get(target);
        const start = {
          rise: { translate: "0 24px" },
          lift: { translate: "0 28px", scale: ".96" },
          split: { translate: index % 2 ? "24px 0" : "-24px 0" },
          open: { clipPath: "inset(8% 12% round 24px)" },
        }[effect];
        const end = effect === "open" ? { clipPath: "inset(0)" } : { translate: "0 0", scale: "1" };
        const animation = target.animate(
          [{ opacity: 0, ...start }, { opacity: 1, ...end }],
          { duration: 1550, delay: (index % 4) * 140, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" }
        );
        running.set(target, animation);
        animation.onfinish = () => running.delete(target);
      }
    });
    if (hero) observer.observe(hero);

    for (const [selector, effect] of groups) {
      document.querySelectorAll(selector).forEach((node, index) => {
        targets.set(node, { effect, index });
        observer.observe(node);
      });
    }

    function finish() {
      running.forEach((animation) => animation.cancel());
      running.clear();
    }
    reduced.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      hero?.classList.remove("hero-return");
      reduced.removeEventListener("change", finish);
      finish();
    };
  }, []);
  return null;
}
