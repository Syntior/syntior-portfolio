import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Eyebrow, SectionHeading } from "@/components/layout/section-heading";
import { ContactCta } from "@/components/sections/contact-cta";
import { FeatureCard } from "@/components/cards/feature-card";
import { Reveal } from "@/components/motion/reveal";
import { StoryTimeline, TimelineDot } from "@/components/about/story-timeline";
import { processSteps, values } from "@/data/company";
import { levels } from "@/data/levels";
import { projects } from "@/data/projects";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Syntior is a software company. Learn what we build, how we work, and the standards we hold every project to.",
  path: "/about",
});

const work = [
  {
    title: "Client projects",
    body: "Software we build for other businesses: scoped together, then delivered to production standards.",
  },
  {
    title: "Our own products",
    body: "Products that Syntior owns and runs, and keeps improving over time.",
  },
];

/** Real client work only; placeholders never appear in the story. */
const clientProjects = projects.filter(
  (project) => project.status === "Client Project" && !project.placeholder,
);

type ChapterProps = {
  id: string;
  title: string;
  /** Second line of the heading, in the brand color. */
  accent: string;
  children: React.ReactNode;
  /** Right-hand column on large screens; below the text on small ones. */
  aside?: React.ReactNode;
  /** Keep the text in view while the aside scrolls past (large screens). */
  stickyText?: boolean;
};

/** One chapter of the story: a dot on the timeline, a heading, and an aside. */
function Chapter({ id, title, accent, children, aside, stickyText }: ChapterProps) {
  return (
    <article
      aria-labelledby={id}
      className="relative py-14 pl-10 sm:py-20 sm:pl-16 lg:py-24"
    >
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
        <div className={stickyText ? "relative lg:sticky lg:top-32" : "relative"}>
          <TimelineDot className="top-3 -left-10 sm:top-4 sm:-left-16" />
          <Reveal>
            <h2
              id={id}
              className="font-brand text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl"
            >
              {title}{" "}
              <span className="block text-primary">{accent}</span>
            </h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
              {children}
            </div>
          </Reveal>
        </div>
        {aside ? <div>{aside}</div> : null}
      </div>
    </article>
  );
}

export default function AboutPage() {
  return (
    <>
      <header className="bg-hero border-b border-border">
        <Container className="py-16 sm:py-20 md:py-28">
          <Reveal immediate>
            <Eyebrow>About {site.name}</Eyebrow>
            <h1 className="mt-6 max-w-5xl font-brand text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              We help businesses turn ideas into production-ready software.
            </h1>
            <p className="mt-8 flex flex-wrap items-center gap-4 font-brand text-2xl font-semibold tracking-tight text-primary sm:text-4xl">
              And we hold every project to the same standard.
              <span aria-hidden="true" className="flex items-center">
                <span className="size-4 rounded-full bg-primary ring-8 ring-primary/15 sm:size-5" />
                <span className="h-1 w-16 rounded-full bg-primary sm:w-28" />
              </span>
            </p>
          </Reveal>
        </Container>
      </header>

      <Container>
        <StoryTimeline className="pt-4">
          <Chapter
            id="chapter-company"
            title="A software company, first."
            accent="Built to production standards."
            aside={
              <Reveal delay={0.1}>
                <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_10px_40px_-12px] shadow-foreground/10 sm:p-8">
                  <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                    How every project runs
                  </p>
                  <ol role="list" className="mt-5 space-y-4">
                    {processSteps.map((step, index) => (
                      <li key={step.title} className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="font-semibold">{step.title}</h3>
                          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                            {step.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            }
          >
            <p>{site.description}</p>
            <p>
              Every project, big or small, goes through the same workflow: we
              agree on the scope, build in small reviewed pieces, test every
              change, and keep improving what we ship.
            </p>
          </Chapter>

          <Chapter
            id="chapter-work"
            title="Two kinds of work."
            accent="One way of building."
            aside={
              <div className="space-y-4">
                {work.map((item, index) => (
                  <Reveal key={item.title} delay={0.1 + index * 0.08}>
                    <div className="flex gap-5 rounded-2xl border border-border bg-card p-6">
                      <span aria-hidden="true" className="pt-1 font-mono text-sm text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                        <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            }
          >
            <p>
              Everything we build falls into one of two groups. Both follow the
              same workflow, from scope to ship.
            </p>
            <Button asChild variant="outline" className="mt-2">
              <Link href="/services">
                Our services
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
          </Chapter>

          {clientProjects.length > 0 ? (
            <Chapter
              id="chapter-clients"
              title="Trusted by teams that ship."
              accent="Here are a few of them."
              stickyText
              aside={
                // Each card sticks a little lower than the one before, so they
                // pile up into a stack as the visitor scrolls.
                <ul role="list" className="pb-8">
                  {clientProjects.map((project, index) => (
                    <li
                      key={project.slug}
                      className="sticky mb-16 last:mb-0"
                      style={{ top: `calc(7rem + ${index * 1.75}rem)` }}
                    >
                      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_50px_-20px] shadow-foreground/25">
                        {project.image ? (
                          <Image
                            src={project.image}
                            alt={project.imageAlt ?? `${project.name} preview`}
                            width={1280}
                            height={800}
                            sizes="(min-width: 1024px) 520px, 100vw"
                            className="aspect-[16/10] w-full border-b border-border object-cover object-top"
                          />
                        ) : null}
                        <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
                          <div>
                            <h3 className="text-lg font-semibold tracking-tight">
                              {project.name}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                              {project.description}
                            </p>
                          </div>
                          {project.href ? (
                            <a
                              href={project.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                            >
                              <ArrowUpRight className="size-4" aria-hidden="true" />
                              <span className="sr-only">
                                Visit {project.name} (opens in a new tab)
                              </span>
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              }
            >
              <p>
                Some of the products we have worked on for our clients, from
                learning platforms to membership and review tools.
              </p>
              <Button asChild variant="outline" className="mt-2">
                <Link href="/projects">
                  All projects
                  <ArrowRight aria-hidden="true" data-icon="inline-end" />
                </Link>
              </Button>
            </Chapter>
          ) : null}

          <Chapter
            id="chapter-community"
            title="With a community inside it."
            accent="Where developers grow with us."
            aside={
              <Reveal delay={0.1}>
                <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_10px_40px_-12px] shadow-foreground/10 sm:p-8">
                  <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                    The developer growth path
                  </p>
                  <ol role="list" className="mt-5 space-y-3">
                    {levels.map((level) => (
                      <li key={level.level} className="flex items-center gap-4">
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary"
                        >
                          {String(level.level).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="font-semibold">{level.name}</h3>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {level.summary}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            }
          >
            <p>
              {site.community.name} is the developer community of {site.name}.
              Members learn by doing real work on real projects, alongside
              people who care about doing it well.
            </p>
            <Button asChild variant="outline" className="mt-2">
              <Link href="/community">
                Visit the community
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
          </Chapter>
        </StoryTimeline>
      </Container>

      <Section aria-labelledby="values-heading" bordered>
        <SectionHeading
          id="values-heading"
          eyebrow="How we work"
          title="The standards behind every project"
          description="The same principles apply whether we are building for a client or for ourselves."
        />

        <ul role="list" className="mt-12 grid gap-6 md:grid-cols-3">
          {values.map((value, index) => (
            <li key={value.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <FeatureCard {...value} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <ContactCta />
    </>
  );
}
