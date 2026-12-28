"use client";

import { useEffect, useState } from "react";
import Loading from "../loading";

export default function HeroLoader() {
  const [phase, setPhase] = useState("loading");
  useEffect(() => {
    let finished = false;
    let removal;
    const finish = () => {
      if (finished) return;
      finished = true;
      setPhase("leaving");
      removal = setTimeout(() => setPhase("done"), 450);
    };
    const timeout = setTimeout(finish, 3000);
    const image = new Image();
    image.fetchPriority = "high";
    image.src = "/IMG4.jpg";
    const minimum = setTimeout(() => {
      Promise.allSettled([image.decode(), document.fonts.ready]).then(finish);
    }, 450);
    return () => {
      finished = true;
      clearTimeout(minimum);
      clearTimeout(timeout);
      clearTimeout(removal);
    };
  }, []);
  return phase === "done" ? null : <Loading leaving={phase === "leaving"} />;
}
