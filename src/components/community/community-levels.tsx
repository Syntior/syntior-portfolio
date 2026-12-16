import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { ArrowLink } from "@/components/ui/arrow-link";
import { levels } from "@/data/levels";

const tagClass =
  "inline-flex items-center rounded-sm border border-primary/70 px-2.5 py-1 font-brand text-xs font-medium text-primary";

/**
 * The five growth levels as numbered cards, with the skills each one adds.
 * Same card, tag and heading styles as the home page.
 */
export function CommunityLevels() {
  return (
    <Section aria-labelledby="levels-heading" bordered className="bg-hero">
      <SectionHeading
        id="levels-heading"
        title="Five levels, from first commit to core team"
        description="Each level says exactly what to learn and what to own, so you always know what comes next."
        action={<ArrowLink href="/community/how-it-works">The full path</ArrowLink>}
      />

      <ol role="list" className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-5">
        {levels.map((level, index) => (
          <li key={level.level}>
            <Reveal delay={index * 0.06} className="h-full">
              <article className="flex h-full flex-col rounded-2xl bg-card p-6 shadow-panel ring-1 ring-border">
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
    </Section>
  );
}
