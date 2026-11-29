import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { levels } from "@/data/levels";

const tagClass =
  "inline-flex items-center rounded-md border border-primary/70 px-2.5 py-1 font-brand text-xs font-medium text-primary";

/**
 * The five growth levels as numbered cards, with the skills each one adds.
 * Same card, tag and heading styles as the home page.
 */
export function CommunityLevels() {
  return (
    <section
      aria-labelledby="levels-heading"
      className="border-t border-border bg-hero py-12 sm:py-16 md:py-24"
    >
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-3xl">
            <h2
              id="levels-heading"
              className="font-brand text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
            >
              Five levels, from first commit to core team
              <span className="text-primary">.</span>
            </h2>
            <p className="mt-4 font-brand text-lg leading-relaxed text-foreground/80">
              Each level says exactly what to learn and what to own, so you always know what
              comes next.
            </p>
          </div>
          <Link
            href="/community/how-it-works"
            className="group inline-flex shrink-0 items-center gap-2 self-start border-b-2 border-foreground pb-2 font-brand text-lg font-medium transition-colors hover:border-primary hover:text-primary md:self-auto"
          >
            The full path
            <ArrowRight
              aria-hidden="true"
              className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        </div>

        <ol role="list" className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-5">
          {levels.map((level, index) => (
            <li key={level.level}>
              <Reveal delay={index * 0.06} className="h-full">
                <article className="flex h-full flex-col rounded-2xl bg-card p-6 shadow-[0_10px_40px_-12px] shadow-foreground/10">
                  <span className="font-brand text-4xl font-medium text-primary">
                    {String(level.level).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-brand text-xl leading-tight font-medium tracking-tight">
                    {level.name}
                  </h3>
                  <p className="mt-2 font-brand text-sm leading-relaxed text-foreground/80">
                    {level.summary}
                  </p>
                  <ul role="list" aria-label="Skills" className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {level.skills.map((skill) => (
                      <li key={skill} className={tagClass}>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
