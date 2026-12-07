import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { InterviewEmailCard } from "@/components/admin/interview-email-card";
import { ReviewForm } from "@/components/admin/review-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { EmailLink } from "@/components/ui/email-link";
import { requireAdmin } from "@/lib/admin-auth";
import {
  applicationStatuses,
  formatDateTime,
  formatInterviewWhen,
  getApplication,
  toLocalInput,
} from "@/lib/admin-applications";
import { site } from "@/lib/site";

export const metadata = { title: "Application" };

type Props = { params: Promise<{ id: string }> };

const tagClass =
  "inline-flex items-center rounded-md border border-primary/70 px-2.5 py-0.5 font-brand text-sm font-medium text-primary";

/** One application in full, with the team's review form. */
export default async function AdminApplicationPage({ params }: Props) {
  const admin = await requireAdmin();
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();

  const details: { label: string; value: React.ReactNode }[] = [
    { label: "Applied", value: formatDateTime(application.created_at) },
    {
      label: "Email",
      value: (
        <EmailLink address={application.email} className="text-primary hover:underline">
          {application.email}
        </EmailLink>
      ),
    },
    {
      label: "Mobile",
      value: (
        <a href={`tel:${application.phone.replace(/[^\d+]/g, "")}`} className="text-primary hover:underline">
          {application.phone}
        </a>
      ),
    },
    {
      label: "GitHub",
      value: (
        <a
          href={`https://github.com/${application.github}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          @{application.github}
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    },
    { label: "Area of interest", value: application.area },
  ];

  return (
    <>
      <AdminPageHeader
        title={application.name}
        back={{ href: "/admin/applications", label: "All applications" }}
        description={
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <StatusBadge status={application.status} />
            <span>Applied {formatDateTime(application.created_at)}</span>
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* What the applicant sent */}
        <section aria-labelledby="details-heading" className="space-y-6">
          <h2 id="details-heading" className="sr-only">
            Application details
          </h2>
          <dl className="grid gap-x-6 gap-y-4 rounded-xl bg-card p-6 ring-1 ring-border sm:grid-cols-[10rem_1fr]">
            {details.map((item) => (
              <div key={item.label} className="contents">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="font-medium break-words">{item.value}</dd>
              </div>
            ))}
            <dt className="text-sm text-muted-foreground">Skills</dt>
            <dd className="flex flex-wrap gap-1.5">
              {application.skills.map((skill) => (
                <span key={skill} className={tagClass}>
                  {skill}
                </span>
              ))}
            </dd>
            <dt className="text-sm text-muted-foreground">AI tools</dt>
            <dd className="flex flex-wrap gap-1.5">
              {application.ai_tools.map((tool) => (
                <span key={tool} className={tagClass}>
                  {tool}
                </span>
              ))}
            </dd>
          </dl>

          <div className="rounded-xl bg-card p-6 ring-1 ring-border">
            <h3 className="text-sm text-muted-foreground">Why they want to join</h3>
            <p className="mt-2 leading-relaxed whitespace-pre-wrap">{application.motivation}</p>
          </div>
        </section>

        <div className="space-y-6 lg:self-start">
          {/* The team's review */}
          <section aria-labelledby="review-heading" className="rounded-xl bg-card p-6 ring-1 ring-border">
            <h2 id="review-heading" className="font-brand text-xl font-medium tracking-tight">
              Review
            </h2>
            <p className="mt-1 mb-5 text-sm text-muted-foreground">
              Last updated {formatDateTime(application.updated_at)}
            </p>
            <ReviewForm
              id={application.id}
              status={application.status}
              interviewAt={toLocalInput(application.interview_at)}
              notes={application.notes}
              statuses={applicationStatuses}
            />
          </section>

          {/* Interview invitation email (uses the saved interview time). */}
          <InterviewEmailCard
            key={application.interview_at ?? "none"}
            id={application.id}
            name={application.name}
            email={application.email}
            when={application.interview_at ? formatInterviewWhen(application.interview_at) : null}
            lastSent={
              application.interview_email_sent_at
                ? `${formatDateTime(application.interview_email_sent_at)}${application.interview_email_sent_by ? ` by ${application.interview_email_sent_by}` : ""}`
                : null
            }
            sender={admin.name}
            from={site.emails.community}
          />
        </div>
      </div>
    </>
  );
}
