"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * A vertical line down the left edge that fills with the brand color as the
 * visitor scrolls through the story. Chapters go inside as children; each
 * marks its place on the line with a <TimelineDot />.
 */
export function StoryTimeline({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // 0 when the top of the story reaches the middle of the screen, 1 when
  // its bottom does.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 60%", "end 60%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* Track and fill. Centered on the dots (which are 1.25rem wide). */}
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-0 left-[calc(0.625rem-2px)] w-1 overflow-hidden rounded-full bg-border"
      >
        <motion.div
          className="h-full w-full origin-top rounded-full bg-primary"
          style={{ scaleY: progress }}
        />
      </div>
      {children}
    </div>
  );
}

/**
 * A dot on the timeline. It sits empty until it crosses the middle of the
 * screen, then fills in and pulses once, so the visitor sees each chapter
 * "light up" as they reach it.
 */
export function TimelineDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-0 grid size-5 place-items-center rounded-full border-2 border-border bg-background",
        className,
      )}
    >
      {/* Soft halo behind the dot, then the solid fill on top. */}
      <motion.span
        className="absolute inset-[-8px] rounded-full bg-primary/20"
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: false, margin: "0px 0px -45% 0px" }}
        transition={{ duration: 0.4 }}
      />
      <motion.span
        className="absolute inset-[-2px] rounded-full bg-primary"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: false, margin: "0px 0px -45% 0px" }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      />
    </span>
  );
}
