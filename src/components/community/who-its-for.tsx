import { Code, Compass, GraduationCap } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";

/** Tile colours come from the home page's discipline palette (data/disciplines.ts). */
const audiences = [
  {
    icon: GraduationCap,
    color: "#1d4ed8",
    title: "Students",
    situation:
      "You know the basics from class, but you have never worked in a real codebase with a team.",
    gets: "A structured start at Level 1: Git, GitHub, coding standards and small tasks.",
  },
  {
    icon: Compass,
    color: "#0f766e",
    title: "Self-taught developers",
    situation:
      "You have built projects on your own, and you want proof that you can work like a professional.",
    gets: "Code review, a team workflow, and contributions you can point to.",
  },
  {
    icon: Code,
    color: "#ea580c",
    title: "Working developers",
    situation:
      "You can already code. Now you want production experience and real ownership of features.",
    gets: "A starting level that matches your experience, and features to own.",
  },
];

/** Audience cards in the style of the home page's discipline cards. */
export function WhoItsFor() {
  return (
    <section aria-labelledby="who-heading" className="py-12 sm:py-16 md:py-24">
      <Container>
        <h2
          id="who-heading"
          className="max-w-4xl font-brand text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
        >
          Built for where you are today
          <span className="text-primary">.</span>
        </h2>
        <p className="mt-4 max-w-2xl font-brand text-lg leading-relaxed text-foreground/80">
          No experience gate. You start at the level that fits you, and grow from there.
        </p>

        <ul role="list" className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-3">
          {audiences.map((audience, index) => (
            <li key={audience.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-2xl bg-secondary p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="grid size-14 place-items-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: audience.color }}
                  >
                    <audience.icon className="size-7" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-6 font-brand text-2xl leading-tight font-medium tracking-tight">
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
      </Container>
    </section>
  );
}
