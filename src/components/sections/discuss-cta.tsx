import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";

type DiscussCtaProps = {
  title?: string;
  description?: string;
};

/**
 * A slim call to action card: heading and one line of copy on the left, one
 * large button on the right. Sits between sections; stacks on small screens.
 */
export function DiscussCta({
  title = "Let's discuss your business needs",
  description = "Tell us what you are looking to achieve. We will help you weigh your options, spot the risks early, and recommend the most effective next steps.",
}: DiscussCtaProps) {
  return (
    <Section aria-labelledby="discuss-heading" spacing="slim">
      <Reveal>
        <div className="flex flex-col gap-6 rounded-2xl bg-card p-6 shadow-panel ring-1 ring-border sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10 lg:p-10">
          <div className="max-w-3xl">
            <h2
              id="discuss-heading"
              className="font-brand text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            >
              {title}
            </h2>
            <p className="mt-3 font-brand text-base leading-relaxed text-foreground/80 sm:text-lg">
              {description}
            </p>
          </div>
          <Button asChild size="lg" className="self-start md:self-auto">
            <Link href="/contact">
              <CalendarClock aria-hidden="true" data-icon="inline-start" />
              Book a 30-minute call
            </Link>
          </Button>
        </div>
      </Reveal>
    </Section>
  );
}
