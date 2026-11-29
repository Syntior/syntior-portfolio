"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/** What the community runs, shown one whole word at a time in the hero. */
const words = ["Developer Events", "Hackathons", "Buildathons"];

/** How long each word stays on screen. */
const HOLD_MS = 2200;

const ease = [0.21, 0.47, 0.32, 0.98] as const;

/**
 * Third line of the Community headline: one word at a time. The word slides
 * up into place, stays, slides out, then the next one comes in, looping
 * forever. With reduced motion the words simply fade. Screen readers get the
 * full list once instead of the animation.
 */
export function RotatingEvents() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % words.length),
      HOLD_MS,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="block">
      <span className="sr-only">Developer events, hackathons and buildathons.</span>
      {/* Clips the word as it slides in and out of its line. */}
      <span aria-hidden="true" className="inline-flex overflow-hidden pb-1 align-bottom">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={words[index]}
            className="inline-block"
            initial={reduceMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            <span className="text-primary">{words[index]}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
