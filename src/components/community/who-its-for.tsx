import { Code, Compass, GraduationCap } from "lucide-react";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";

const audiences = [
  {
    icon: GraduationCap,
    title: "Students",
    situation:
      "You know the basics from class, but you have never worked in a real codebase with a team.",
    gets: "A structured start at Level 1: Git, GitHub, coding standards and small tasks.",
  },
  {
    icon: Compass,
    title: "Self-taught developers",
    situation:
      "You have built projects on your own, and you want proof that you can work like a professional.",
    gets: "Code review, a team workflow, and contributions you can point to.",
  },
  {
    icon: Code,
    title: "Working developers",
    situation:
      "You can already code. Now you want production experience and real ownership of features.",
    gets: "A starting level that matches your experience, and features to own.",
  },
];

/** Audience cards, in the same soft-card style as the home page's discipline cards. */
export function WhoItsFor() {
  return (
    <Section aria-labelledby="who-heading">
      <SectionHeading
        id="who-heading"
        title="Built for where you are today"
        description="No experience gate. You start at the level that fits you, and grow from there."
      />

      <ul role="list" className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-3">
        {audiences.map((audience, index) => (
          <li key={audience.title}>
            <Reveal delay={index * 0.08} className="h-full">
              <article className="flex h-full flex-col rounded-2xl bg-secondary p-6 sm:p-8">
                <span
                  aria-hidden="true"
                  className="grid size-14 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"
                >
                  <audience.icon className="size-7" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 font-brand text-xl leading-tight font-medium tracking-tight sm:text-2xl">
                  {audience.title}
                </h3>
                <p className="mt-3 font-brand text-base leading-relaxed text-foreground/80">
                  {audience.situation}
                </p>
                <p className="mt-auto border-t border-border pt-5 font-brand text-base leading-relaxed">
                  <span className="font-semibold text-primary">You get: </span>
                  {audience.gets}
                </p>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
