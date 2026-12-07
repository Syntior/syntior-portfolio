import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Hero } from "@/components/sections/hero";
import { ConsultationSection } from "@/components/sections/consultation-section";
import { DiscussCta } from "@/components/sections/discuss-cta";
import { HomeFaq } from "@/components/sections/home-faq";
import { DisciplinesGrid } from "@/components/sections/disciplines-grid";
import { TechStack } from "@/components/sections/tech-stack";
import { WhyUs } from "@/components/sections/why-us";
import { ProjectCard } from "@/components/cards/project-card";
import { Reveal } from "@/components/motion/reveal";
import { projects } from "@/data/projects";
import { jsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  description: site.description,
  email: site.email,
  address: site.offices.map((office) => ({
    "@type": "PostalAddress",
    streetAddress: [office.street, office.area].filter(Boolean).join(", "),
    ...(office.postalCode ? { postalCode: office.postalCode } : {}),
    addressLocality: office.city,
    addressCountry: office.countryCode,
  })),
  contactPoint: [
    ...site.offices.map((office) => ({
      "@type": "ContactPoint",
      contactType: "sales",
      email: site.emails.info,
      telephone: office.phone.display,
      areaServed: office.countryCode,
    })),
    { "@type": "ContactPoint", contactType: "customer support", email: site.emails.support },
  ],
  sameAs: site.socials.map((social) => social.href),
};

export default function HomePage() {
  const featured = projects.slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }}
      />

      <Hero />

      <DisciplinesGrid />

      <TechStack />

      <WhyUs />

      <DiscussCta />

      <Section aria-labelledby="featured-projects-heading" bordered>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="featured-projects-heading"
            eyebrow="Projects"
            title="What we are building"
            description="A first look at our work: software we have delivered for clients."
          />
          <Button asChild variant="outline" className="self-start md:self-auto">
            <Link href="/projects">
              All projects
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </Link>
          </Button>
        </div>

        <ul role="list" className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, index) => (
            <li key={project.slug}>
              <Reveal delay={index * 0.08} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <HomeFaq />

      <ConsultationSection />
    </>
  );
}
