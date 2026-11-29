import { Mail, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { OpenChatButton } from "@/components/chat/open-chat-button";
import { EmailLink } from "@/components/ui/email-link";
import { Reveal } from "@/components/motion/reveal";
import { site } from "@/lib/site";

const quickLinkClass =
  "group flex w-full items-center gap-3 rounded-lg py-2 text-left text-base text-foreground transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

const iconClass =
  "grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground";

type ConsultationSectionProps = {
  title?: string;
  description?: string;
};

/**
 * "Need a consultation?" block: the full request form in a card, with quick
 * ways to reach us (phone, email, live chat) beside it.
 */
export function ConsultationSection({
  title = "Need a consultation?",
  description = "Drop us a line. Tell us what you are working on, and we will get back to you to talk it through.",
}: ConsultationSectionProps) {
  return (
    <section
      id="consultation"
      aria-labelledby="consultation-heading"
      className="scroll-mt-24 border-t border-border bg-gradient-to-br from-primary/10 via-background to-primary/5 py-12 sm:py-16 md:py-24"
    >
      <Container>
        <Reveal>
          <div className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-[0_10px_40px_-12px] shadow-foreground/10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="p-6 sm:p-8 lg:p-12">
              <h2
                id="consultation-heading"
                className="font-brand text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
              >
                {title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {description}
              </p>
              <div className="mt-8">
                <ConsultationForm />
              </div>
            </div>

            <aside
              aria-labelledby="consultation-instant-heading"
              className="border-t border-border bg-muted/40 p-6 sm:p-8 lg:border-t-0 lg:border-l lg:p-10"
            >
              <h3
                id="consultation-instant-heading"
                className="text-lg font-semibold tracking-tight"
              >
                Get in touch instantly
              </h3>
              <ul role="list" className="mt-5 space-y-2">
                <li>
                  <a href={site.phone.href} className={quickLinkClass}>
                    <span className={iconClass}>
                      <Phone className="size-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-medium">Call us</span>
                      <span className="block text-sm text-muted-foreground">
                        {site.phone.display}
                      </span>
                    </span>
                  </a>
                </li>

                <li>
                  <EmailLink address={site.email} className={quickLinkClass}>
                    <span className={iconClass}>
                      <Mail className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium">Email us</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {site.email}
                      </span>
                    </span>
                  </EmailLink>
                </li>

                <li>
                  <OpenChatButton className={quickLinkClass}>
                    <span className={iconClass}>
                      <MessageCircle className="size-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-medium">Live chat</span>
                      <span className="block text-sm text-muted-foreground">
                        Ask us anything
                      </span>
                    </span>
                  </OpenChatButton>
                </li>
              </ul>
            </aside>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
