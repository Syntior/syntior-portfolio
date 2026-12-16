import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Reveal } from "@/components/motion/reveal";
import { serviceHref } from "@/data/company";
import { disciplines } from "@/data/disciplines";
import { technologies, technologySlug } from "@/data/technologies";

const technologyHref = new Map(
  technologies.map((technology) => [
    technology.name.toLowerCase(),
    `/technologies/${technologySlug(technology)}`,
  ]),
);

const tagClass =
  "inline-flex items-center rounded-sm border border-primary/70 px-3 py-1.5 font-brand text-sm font-medium text-primary";

/**
 * "Every discipline" band: a large heading, then one card per discipline with
 * a blue icon tile, a short description and technology tags.
 */
export function DisciplinesGrid() {
  return (
    <Section aria-labelledby="disciplines-heading">
      <SectionHeading
        id="disciplines-heading"
        title="Every discipline you need. From first design to live release"
        action={<ArrowLink href="/services">Everything we do</ArrowLink>}
      />

      <ul role="list" className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
        {disciplines.map((discipline, index) => {
          const Icon = discipline.icon;
          return (
            <li key={discipline.title}>
              <Reveal delay={(index % 3) * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-2xl bg-secondary p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="grid size-14 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"
                  >
                    <Icon className="size-7" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-6 font-brand text-xl leading-tight font-medium tracking-tight sm:text-2xl">
                    <Link
                      href={serviceHref(discipline.service)}
                      className="group inline-flex items-center gap-2 rounded-sm transition-colors hover:text-primary"
                    >
                      {discipline.title}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-5 shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 sm:size-6"
                      />
                    </Link>
                  </h3>
                  <p className="mt-3 font-brand text-base leading-relaxed text-foreground/80 sm:text-lg">
                    {discipline.description}
                  </p>
                  <ul role="list" aria-label="Technologies" className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-2.5">
                    {discipline.tags.map((tag) => {
                      const href = technologyHref.get(tag.toLowerCase());
                      return (
                        <li key={tag}>
                          {href ? (
                            <Link
                              href={href}
                              className={`${tagClass} transition-colors hover:bg-primary hover:text-primary-foreground`}
                            >
                              {tag}
                            </Link>
                          ) : (
                            <span className={tagClass}>{tag}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
    </Section>
  );
}
