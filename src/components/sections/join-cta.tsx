import { CtaSection } from "@/components/sections/cta-section";
import { joinHref, site } from "@/lib/site";

type JoinCtaProps = {
  title?: string;
  description?: string;
};

/**
 * Closing call to action for the community pages. The primary button opens
 * the join popup on the Community page (/community/join). The Community page
 * has its own Apply buttons, so do not render this there.
 */
export function JoinCta({
  title = `Join ${site.community.name}.`,
  description = "Learn on real projects, get feedback from experienced developers, and build experience you can point to. Tell us about yourself and we will be in touch about next steps.",
}: JoinCtaProps) {
  return (
    <CtaSection
      eyebrow="Join the community"
      title={title}
      description={description}
      primary={{ href: joinHref, label: "Join community" }}
      secondary={{ href: "/community/how-it-works", label: "How it works" }}
    />
  );
}
