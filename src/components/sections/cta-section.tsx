import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";

export type CtaLink = { href: string; label: string };

type CtaSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  primary: CtaLink;
  secondary?: CtaLink;
};

/**
 * Closing call-to-action panel at the foot of a page. Use the presets:
 * `ContactCta` on company pages, `JoinCta` on community pages.
 */
export function CtaSection({
  eyebrow,
  title,
  description,
  primary,
  secondary,
}: CtaSectionProps) {
  return (
    <Section aria-labelledby="cta-heading" bordered>
      <Reveal>
        <div className="rounded-2xl bg-card p-6 shadow-panel ring-1 ring-border sm:p-8 lg:p-10">
          <SectionHeading
            id="cta-heading"
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href={primary.href}>
                {primary.label}
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
            {secondary ? (
              <Button asChild size="lg" variant="outline">
                <Link href={secondary.href}>{secondary.label}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
