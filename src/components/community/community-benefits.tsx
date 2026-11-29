import { Check } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { benefits } from "@/data/community";

/**
 * What contributors get, in the same curved-band, checked-list layout as the
 * home page's "Why work with us" section.
 */
export function CommunityBenefits() {
  return (
    <section
      aria-labelledby="benefits-heading"
      className="relative isolate overflow-hidden py-16 sm:py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -z-10 h-[200%] w-[220%] -translate-x-1/2 rounded-[50%] bg-secondary sm:w-[160%] lg:w-[130%]"
      />

      <Container>
        <Reveal>
          <h2
            id="benefits-heading"
            className="mx-auto max-w-4xl text-center font-brand text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
          >
            Experience you can actually point to
            <span className="text-primary">.</span>
          </h2>
        </Reveal>

        <ul
          role="list"
          className="mx-auto mt-10 grid max-w-5xl gap-x-16 gap-y-8 sm:mt-14 md:grid-cols-2 md:gap-y-12"
        >
          {benefits.map((benefit, index) => (
            <li key={benefit.title}>
              <Reveal delay={index * 0.06} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-1 grid size-6 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground sm:size-7"
                >
                  <Check className="size-4 sm:size-5" strokeWidth={3} />
                </span>
                <div>
                  <h3 className="font-brand text-xl font-semibold tracking-tight sm:text-2xl">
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
      </Container>
    </section>
  );
}
