import { Check } from "lucide-react";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { benefits } from "@/data/community";

/**
 * What contributors get, in the same curved-band, checked-list layout as the
 * home page's "Why work with us" section.
 */
export function CommunityBenefits() {
  return (
    <Section aria-labelledby="benefits-heading" className="relative isolate overflow-hidden">
      {/* The curved band: a wide ellipse whose top edge arcs across the section. */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -z-10 h-[200%] w-[220%] -translate-x-1/2 rounded-[50%] bg-secondary sm:w-[160%] lg:w-[130%]"
      />

      <Reveal>
        <SectionHeading
          id="benefits-heading"
          align="center"
          title="Experience you can actually point to"
        />
      </Reveal>

      <ul
        role="list"
        className="mx-auto mt-10 grid max-w-5xl gap-x-16 gap-y-8 sm:mt-12 md:grid-cols-2 md:gap-y-12"
      >
        {benefits.map((benefit, index) => (
          <li key={benefit.title}>
            <Reveal delay={index * 0.06} className="flex gap-4">
              <span
                aria-hidden="true"
                className="mt-1 grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground sm:size-7"
              >
                <Check className="size-4 sm:size-5" strokeWidth={3} />
              </span>
              <div>
                <h3 className="font-brand text-xl leading-tight font-medium tracking-tight sm:text-2xl">
                  {benefit.title}
                </h3>
                <p className="mt-2 font-brand text-base leading-relaxed text-foreground/80 sm:text-lg">
                  {benefit.description}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
