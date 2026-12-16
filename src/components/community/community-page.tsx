import { ArrowRight } from "lucide-react";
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

/*
 * Page flow: hero → the path (levels) → upcoming events →
 * who it is for → tracks → what you get and what we expect → apply → FAQ.
 * The application form lives in a popup (JoinDialog). It opens from the
 * Apply buttons and track cards, and on /community/join (the address to
 * share with students), where it is open as soon as the page loads.
 */
export function CommunityPageContent({ openJoin = false }: { openJoin?: boolean }) {
  return (
    <>
      <CommunityHero />

      <CommunityLevels />

      <UpcomingEvents />

      <WhoItsFor />

      <Section aria-labelledby="tracks-heading" bordered>
        <SectionHeading
          id="tracks-heading"
          title="Pick your track"
          description="Seven areas to grow in. Choose one to start your application with it."
        />
        <TrackPicker />
      </Section>

      <CommunityBenefits />

      <Section aria-labelledby="expectations-heading">
        <SectionHeading
          id="expectations-heading"
          title="Serious about the work, kind to the people"
          description="A few simple house rules keep the community useful for everyone in it."
        />

        <ul role="list" className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-3">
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
      <Section aria-labelledby="apply-heading" spacing="slim">
        <Reveal>
          <div className="flex flex-col gap-6 rounded-2xl bg-card p-6 shadow-panel ring-1 ring-border sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10 lg:p-10">
            <div className="max-w-3xl">
              <h2
                id="apply-heading"
                className="font-brand text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
              >
                Ready to build something real?
              </h2>
              <p className="mt-3 font-brand text-base leading-relaxed text-foreground/80 sm:text-lg">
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
      </Section>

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

      <JoinDialog openOnLoad={openJoin} />
    </>
  );
}
