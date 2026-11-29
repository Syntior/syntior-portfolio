import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { JoinButton, JoinDialog } from "@/components/community/join-dialog";
import { FaqList } from "@/components/sections/faq-list";
import { FeatureCard } from "@/components/cards/feature-card";
import { Reveal } from "@/components/motion/reveal";
import { CommunityHero } from "@/components/community/community-hero";
import { WhoItsFor } from "@/components/community/who-its-for";
import { CommunityLevels } from "@/components/community/community-levels";
import { TrackPicker } from "@/components/community/track-picker";
import { UpcomingEvents } from "@/components/community/upcoming-events";
import { CommunityBenefits } from "@/components/community/community-benefits";
import { expectations } from "@/data/community";
import { joinFaq } from "@/data/faq";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Syntior Community",
  description:
    "Syntior Community is where students and developers learn by building real software with a real team: real projects, code review, and a clear five-level growth path.",
  path: "/community",
});

/*
 * Page flow: hero → the path (levels) →
 * who it is for → tracks → what you get and what we expect → apply → FAQ.
 * The application form lives in a popup (JoinDialog). It opens from the
 * Apply buttons and track cards, and whenever the URL is /community#join,
 * which is where every "Join community" link on the site points.
 */
export default function CommunityPage() {
  return (
    <>
      <CommunityHero />

      <CommunityLevels />

      <UpcomingEvents />

      <WhoItsFor />

      <section aria-labelledby="tracks-heading" className="border-t border-border py-12 sm:py-16 md:py-24">
        <Container>
          <h2
            id="tracks-heading"
            className="max-w-4xl font-brand text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
          >
            Pick your track
            <span className="text-primary">.</span>
          </h2>
          <p className="mt-4 max-w-2xl font-brand text-lg leading-relaxed text-foreground/80">
            Seven areas to grow in. Choose one to start your application with it.
          </p>
          <TrackPicker />
        </Container>
      </section>

      <CommunityBenefits />

      <Section aria-labelledby="expectations-heading">
        <h2
          id="expectations-heading"
          className="max-w-4xl font-brand text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
        >
          Serious about the work, kind to the people
          <span className="text-primary">.</span>
        </h2>
        <p className="mt-4 max-w-2xl font-brand text-lg leading-relaxed text-foreground/80">
          A few simple house rules keep the community useful for everyone in it.
        </p>

        <ul role="list" className="mt-10 grid gap-6 sm:mt-14 md:grid-cols-3">
          {expectations.map((item, index) => (
            <li key={item.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <FeatureCard {...item} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* Slim closing call to action, in the style of the home page's DiscussCta. */}
      <section aria-labelledby="apply-heading" className="py-10 sm:py-14">
        <Container>
          <Reveal>
            <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-[0_10px_40px_-12px] shadow-foreground/10 sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10 lg:p-10">
              <div className="max-w-3xl">
                <h2
                  id="apply-heading"
                  className="font-brand text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
                >
                  Ready to build something real?
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Applying takes a couple of minutes. We review every application, then help you
                  find your starting level.
                </p>
              </div>
              <JoinButton size="lg" className="shrink-0">
                Apply to join
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </JoinButton>
            </div>
          </Reveal>
        </Container>
      </section>

      <Section aria-labelledby="faq-heading" bordered>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 [&>*]:min-w-0">
          <SectionHeading
            id="faq-heading"
            eyebrow="FAQ"
            title="Before you apply"
            description="Straight answers to the questions people ask most."
          />
          <FaqList items={joinFaq} />
        </div>
      </Section>

      <JoinDialog />
    </>
  );
}
