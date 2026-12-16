import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import {
  technologies,
  technologySlug,
  type Technology,
} from "@/data/technologies";

const half = Math.ceil(technologies.length / 2);
const rows = [technologies.slice(0, half), technologies.slice(half)];

/**
 * One row of large technology names sliding sideways on a loop. The list is
 * rendered twice so shifting by -50% is seamless; the copy is hidden from
 * assistive tech and the keyboard. Hovering pauses the row, and with reduced
 * motion the row stands still and wraps instead (see `.marquee` in
 * globals.css).
 */
function MarqueeRow({
  items,
  reverse = false,
}: {
  items: Technology[];
  reverse?: boolean;
}) {
  return (
    <div className="marquee-mask overflow-hidden">
      <div className={cn("marquee", reverse && "marquee-reverse")}>
        {[false, true].map((copy) => (
          <ul
            key={String(copy)}
            role="list"
            aria-hidden={copy || undefined}
            className="marquee-list"
          >
            {items.map((technology) => (
              <li key={technology.name}>
                <Link
                  href={`/technologies/${technologySlug(technology)}`}
                  tabIndex={copy ? -1 : undefined}
                  className="block rounded-sm px-6 font-brand text-5xl font-semibold whitespace-nowrap text-foreground/25 transition-colors hover:text-primary sm:text-6xl"
                >
                  {technology.name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Home page band listing every technology, linking to /technologies. */
export function TechStack() {
  return (
    <section
      aria-labelledby="tech-stack-heading"
      className="border-t border-border bg-secondary/60 py-12 sm:py-16 md:py-24"
    >
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionHeading
            id="tech-stack-heading"
            align="center"
            title="Yes, we cover the tech stack you rely on"
            description={`Our team works across ${technologies.length} languages, frameworks and platforms, from the front end to the cloud, and picks the right one for each project.`}
          />
        </Reveal>
      </Container>

      <div className="mt-10 space-y-6 sm:mt-12">
        <MarqueeRow items={rows[0]} />
        <MarqueeRow items={rows[1]} reverse />
      </div>

      <div className="mt-10 text-center sm:mt-12">
        <ArrowLink href="/technologies">Our full repertoire</ArrowLink>
      </div>
    </section>
  );
}
