"use client";

import {
  ArrowRight,
  Cloud,
  FlaskConical,
  Layers,
  LayoutTemplate,
  Palette,
  Server,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { openJoinDialog } from "@/components/community/join-dialog";
import { interestAreas } from "@/lib/validation";

type AreaValue = (typeof interestAreas)[number]["value"];

/**
 * One line and a tile colour per track, keyed by the join form's area values.
 * Colours match the home page's discipline cards (data/disciplines.ts).
 */
const trackDetails: Record<AreaValue, { icon: LucideIcon; color: string; line: string }> = {
  "full-stack": { icon: Layers, color: "#1e3a8a", line: "Build whole features, front to back." },
  frontend: { icon: LayoutTemplate, color: "#ea580c", line: "Fast, accessible interfaces people use." },
  backend: { icon: Server, color: "#1f2937", line: "APIs, databases and the logic behind them." },
  mobile: { icon: Smartphone, color: "#1d4ed8", line: "Apps for iOS and Android." },
  qa: { icon: FlaskConical, color: "#15803d", line: "Tests and automation that catch bugs first." },
  "ui-ux": { icon: Palette, color: "#0f766e", line: "Flows and screens that make sense to people." },
  devops: { icon: Cloud, color: "#0369a1", line: "Docker, CI/CD and reliable deployments." },
};

/** "Pick your track" cards. Choosing one opens the join popup with that track selected. */
export function TrackPicker() {
  return (
    <ul role="list" className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {interestAreas.map((area) => {
        const { icon: Icon, color, line } = trackDetails[area.value];
        return (
          <li key={area.value}>
            <button
              type="button"
              onClick={() => openJoinDialog(area.value)}
              className="group flex h-full w-full flex-col rounded-2xl bg-secondary p-6 text-left transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className="grid size-12 place-items-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: color }}
              >
                <Icon className="size-6" strokeWidth={1.75} />
              </span>
              <span className="mt-5 inline-flex items-center gap-2 font-brand text-xl font-medium tracking-tight transition-colors group-hover:text-primary">
                {area.label}
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                />
              </span>
              <span className="mt-2 font-brand text-base leading-relaxed text-foreground/80">
                {line}
              </span>
              <span className="sr-only">: apply with this track</span>
            </button>
          </li>
        );
      })}

      <li>
        <div className="flex h-full flex-col justify-center rounded-2xl border-2 border-dashed border-border p-6">
          <p className="font-brand text-xl font-medium tracking-tight">Not sure yet?</p>
          <p className="mt-2 font-brand text-base leading-relaxed text-foreground/80">
            Pick the one you like most today. You can explore the others as you grow.
          </p>
        </div>
      </li>
    </ul>
  );
}
