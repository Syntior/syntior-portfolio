import { Section } from "@/components/layout/section";
import { PageHeader } from "@/components/layout/page-header";
import { ContactCta } from "@/components/sections/contact-cta";
import { TechnologyBrowser } from "@/components/sections/technology-browser";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Technologies",
  description:
    "The languages, frameworks and platforms Syntior builds with, from React and Node.js to .NET, Python, AWS and Azure.",
  path: "/technologies",
});

export default function TechnologiesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Technologies"
        title="The stack behind the work"
        description="We pick the right tool for each project, and hold the result to the same production standards whatever it is built with."
      />

      <Section aria-labelledby="technologies-heading">
        <h2
          id="technologies-heading"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase"
        >
          <span aria-hidden="true" className="size-2.5 rounded-xs bg-primary" />
          Technologies we work with
        </h2>
        <div className="mt-8">
          <TechnologyBrowser />
        </div>
      </Section>

      <ContactCta
        secondary={{ href: "/services", label: "See our services" }}
      />
    </>
  );
}
