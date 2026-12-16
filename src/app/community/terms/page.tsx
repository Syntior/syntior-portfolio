import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { EmailLink } from "@/components/ui/email-link";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Community Terms and Conditions",
  description: `The terms every applicant and member of ${site.community.name} agrees to follow.`,
  path: "/community/terms",
});

/*
 * Applicants must tick "I have read and agree to the Syntior Community Terms
 * and Conditions" on the join form, which links here.
 *
 * Written from what the rest of the site already says (house rules, the
 * Contributor Agreement, the unpaid community phase). Have it reviewed before
 * relying on it, and update LAST_UPDATED whenever the terms change.
 */
const LAST_UPDATED = "29 November 2026";

const terms: { title: string; body: React.ReactNode }[] = [
  {
    title: "1. About these terms",
    body: (
      <p>
        These terms apply to everyone who applies to or takes part in {site.community.name}, the
        developer community of {site.name}. By submitting an application, you agree to follow them
        in full.
      </p>
    ),
  },
  {
    title: "2. Applications",
    body: (
      <p>
        The information in your application must be accurate and your own, including your GitHub
        account. Applying does not guarantee a place. {site.name} decides who joins and at which
        growth level they start.
      </p>
    ),
  },
  {
    title: "3. Conduct",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Communicate clearly, keep your commitments, and treat everyone with respect.</li>
        <li>Share what you know, review each other&apos;s work, and ask for help early.</li>
        <li>Take responsibility for the modules and features you own, and see them through.</li>
        <li>
          Harassment, discrimination, plagiarism and dishonesty are not accepted in any community
          space.
        </li>
        <li>Follow the team&apos;s workflow, including branches, pull requests and code review.</li>
      </ul>
    ),
  },
  {
    title: "4. Unpaid participation",
    body: (
      <p>
        The community phase is unpaid learning. Taking part does not create employment and does not
        promise a job, payment or equity. Paid opportunities may open up as projects move into
        commercial phases, and will be agreed separately and in writing.
      </p>
    ),
  },
  {
    title: "5. Contributor Agreement",
    body: (
      <p>
        Before you contribute to any project, you will review and sign the {site.name} Contributor
        Agreement. It sets out how your contributions may be used and who owns them. If it differs
        from these terms, the Contributor Agreement applies.
      </p>
    ),
  },
  {
    title: "6. Confidentiality",
    body: (
      <p>
        Keep private code, client information, credentials and internal discussions confidential.
        Do not share them outside the community, or copy them into personal projects, without
        written permission from {site.name}.
      </p>
    ),
  },
  {
    title: "7. Use of AI tools",
    body: (
      <p>
        You may use AI tools in your work. You remain responsible for every line you submit: you
        must understand it, test it and be able to explain it in review. Do not paste confidential
        code or client information into tools that {site.name} has not approved for that project.
      </p>
    ),
  },
  {
    title: "8. Removal",
    body: (
      <p>
        {site.name} may pause or end a member&apos;s participation, and remove their access, if
        these terms are not followed.
      </p>
    ),
  },
  {
    title: "9. Your information",
    body: (
      <p>
        The details you give in your application are handled confidentially, accessed only by
        authorised {site.name} personnel, and used solely to review your application and contact
        you about it.
      </p>
    ),
  },
  {
    title: "10. Changes and questions",
    body: (
      <p>
        We may update these terms as the community grows; the date at the top shows the latest
        version. Questions are welcome at{" "}
        <EmailLink
          address={site.emails.community}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {site.emails.community}
        </EmailLink>
        .
      </p>
    ),
  },
];

export default function CommunityTermsPage() {
  return (
    <>
      <PageHeader
        eyebrow={`${site.community.name} · Legal`}
        title="Community Terms and Conditions"
        description={`Last updated ${LAST_UPDATED}. Every applicant and member agrees to follow these terms in full.`}
      />

      <Section aria-label="Community Terms and Conditions">
        <div className="max-w-3xl space-y-10 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {terms.map((term) => (
            <div key={term.title}>
              <h2 className="font-brand text-xl font-semibold tracking-tight sm:text-2xl">{term.title}</h2>
              <div className="mt-3">{term.body}</div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
