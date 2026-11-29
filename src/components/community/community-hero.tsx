import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JoinButton } from "@/components/community/join-dialog";
import { RotatingEvents } from "@/components/community/rotating-events";
import { TechOrbit } from "@/components/community/tech-orbit";
import { Eyebrow } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { StatsStrip } from "@/components/sections/stats-strip";
import { communityStats } from "@/data/community-stats";
import { site } from "@/lib/site";

/**
 * Community page header: the site's sky-blue wash, a large Outfit headline
 * with a rotating last line, and an orbit of the technologies members use.
 */
export function CommunityHero() {
  return (
    <section aria-labelledby="community-hero-heading" className="border-b border-border bg-hero">
      <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-24">
        <Reveal immediate>
          <Eyebrow>{site.community.name}</Eyebrow>
          <h1
            id="community-hero-heading"
            className="mt-4 font-brand text-[2.25rem] leading-[1.12] font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            <span className="block">Build cool stuff.</span>
            <span className="block">Ship real projects.</span>
            <RotatingEvents />
          </h1>
          <p className="mt-5 max-w-xl font-brand text-lg leading-relaxed text-foreground/80 sm:text-xl">
            Helping students and developers build the skills, and the software, that will shape
            the future.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <JoinButton size="lg">
              Apply to join
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </JoinButton>
            <Link
              href="/community/how-it-works"
              className="group inline-flex items-center gap-2 border-b-2 border-foreground pb-1 font-brand text-lg font-medium transition-colors hover:border-primary hover:text-primary"
            >
              How it works
              <ArrowRight
                aria-hidden="true"
                className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          </div>

          <div className="mt-10">
            <StatsStrip stats={communityStats} />
          </div>
        </Reveal>

        <Reveal immediate delay={0.1}>
          <TechOrbit />
        </Reveal>
      </Container>
    </section>
  );
}
