import { ArrowUpRight, Mail } from "lucide-react";
import { Section } from "@/components/layout/section";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/forms/contact-form";
import { EmailLink } from "@/components/ui/email-link";
import { socialIcons } from "@/components/brand/social-icons";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with Syntior. Send a message, ask about our work, or reach us by email, LinkedIn or X.",
  path: "/contact",
});

/** The contact page shows only these social profiles, in this order. */
const contactSocials = ["LinkedIn", "X"];

const linkClass =
  "group flex items-center gap-4 rounded-xl bg-card p-4 ring-1 ring-border transition-colors hover:ring-primary/40";

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Have a project in mind, a question about our work, or want to join the team? Send a message and we will get back to you."
      />

      <Section aria-labelledby="message-heading">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 [&>*]:min-w-0">
          <div>
            <h2 id="message-heading" className="sr-only">
              Send a message
            </h2>
            <ContactForm />
          </div>

          <aside aria-labelledby="elsewhere-heading" className="lg:pt-1">
            <h2
              id="elsewhere-heading"
              className="font-brand text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase sm:text-base"
            >
              Elsewhere
            </h2>

            <ul role="list" className="mt-6 space-y-3">
              <li>
                <EmailLink address={site.emails.info} className={`${linkClass} w-full`}>
                  <Mail className="size-6 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">General & projects</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {site.emails.info}
                    </span>
                  </span>
                </EmailLink>
              </li>

              {site.socials
                .filter((social) => contactSocials.includes(social.label))
                .map((social) => {
                const Icon = socialIcons[social.label];
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      <Icon className="size-6 shrink-0" />
                      <span className="min-w-0 flex-1 font-medium">
                        {social.label}
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                        aria-hidden="true"
                      />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                );
              })}
            </ul>

          </aside>
        </div>
      </Section>
    </>
  );
}
