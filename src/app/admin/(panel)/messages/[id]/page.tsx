import { notFound } from "next/navigation";
import { ChevronDown, Download, Eye, Mail, Paperclip, Phone } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { MessageReviewForm } from "@/components/admin/message-review-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmailLink } from "@/components/ui/email-link";
import { requireAdmin } from "@/lib/admin-auth";
import { formatDateTime } from "@/lib/admin-applications";
import { getMessage, listMessageFiles, messageStatuses, sourceLabel } from "@/lib/admin-messages";
import { viewableInBrowser } from "@/lib/cloudinary";
import { formatBytes } from "@/lib/admin-stats";

export const metadata = { title: "Message" };

type Props = { params: Promise<{ id: string }> };

const contactMethodLabels: Record<string, string> = { any: "Any", email: "Email", phone: "Phone" };

/** One client message in full, with reply links and the team's status/notes. */
export default async function AdminMessagePage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const [message, files] = await Promise.all([getMessage(id), listMessageFiles(id)]);
  if (!message) notFound();

  const replySubject = `Re: ${message.subject || "Your message to Syntior"}`;
  const details: { label: string; value: React.ReactNode }[] = [
    { label: "From", value: message.name },
    { label: "Email", value: message.email },
    ...(message.phone ? [{ label: "Phone", value: message.phone }] : []),
    ...(message.company ? [{ label: "Company", value: message.company }] : []),
    { label: "Source", value: sourceLabel(message.source) },
    ...(message.contact_method
      ? [{ label: "Prefers", value: contactMethodLabels[message.contact_method] ?? message.contact_method }]
      : []),
    ...(message.source === "consultation" ? [{ label: "NDA", value: message.nda ? "Requested" : "No" }] : []),
  ];

  return (
    <>
      <AdminPageHeader
        title={message.subject || `Message from ${message.name}`}
        back={{ href: "/admin/messages", label: "All messages" }}
        description={
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <StatusBadge status={message.status === "new" ? "read" : message.status} />
            <span>Received {formatDateTime(message.created_at)}</span>
          </span>
        }
        actions={
          <>
            {/* A menu (Gmail, Outlook, email app, copy), not a bare mailto: link,
                which does nothing on a computer without an email app set up. */}
            <EmailLink
              address={message.email}
              subject={replySubject}
              align="end"
              className={buttonVariants()}
            >
              <Mail aria-hidden="true" data-icon="inline-start" />
              Reply by email
              <ChevronDown aria-hidden="true" data-icon="inline-end" />
            </EmailLink>
            {message.phone ? (
              <Button asChild variant="outline">
                <a href={`tel:${message.phone.replace(/[^\d+]/g, "")}`}>
                  <Phone aria-hidden="true" data-icon="inline-start" />
                  Call
                </a>
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <AdminCard className="p-6">
            <h2 className="text-sm text-muted-foreground">Message</h2>
            <p className="mt-2 leading-relaxed whitespace-pre-wrap">{message.message}</p>
            {files.length > 0 ? (
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-sm text-muted-foreground">Attachments</h3>
                <ul role="list" className="mt-2 divide-y divide-border rounded-lg ring-1 ring-border">
                  {files.map((file) => (
                    <li key={file.id} className="flex items-center gap-3 px-3 py-2.5">
                      <Paperclip aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{file.original_name}</span>
                        <span className="block text-xs text-muted-foreground">{formatBytes(file.bytes)}</span>
                      </span>
                      <div className="flex shrink-0 gap-2">
                        {viewableInBrowser(file.original_name) ? (
                          <Button asChild variant="outline" size="sm">
                            <a href={`/admin/files/${file.id}?view=1`} target="_blank" rel="noopener noreferrer">
                              <Eye aria-hidden="true" data-icon="inline-start" />
                              View
                              <span className="sr-only"> {file.original_name} (opens in a new tab)</span>
                            </a>
                          </Button>
                        ) : null}
                        <Button asChild variant="outline" size="sm">
                          <a href={`/admin/files/${file.id}`} download>
                            <Download aria-hidden="true" data-icon="inline-start" />
                            Download
                            <span className="sr-only"> {file.original_name}</span>
                          </a>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">
                  Stored privately on Cloudinary. View and download links work for 5 minutes and only for signed-in team members. PDFs, images and text files open in the browser; other files download.
                </p>
              </div>
            ) : message.attachments.length > 0 ? (
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-sm text-muted-foreground">Attachments (sent to the team by email)</h3>
                <ul role="list" className="mt-2 space-y-1">
                  {message.attachments.map((file) => (
                    <li key={file} className="flex items-center gap-2 text-sm">
                      <Paperclip aria-hidden="true" className="size-4 text-muted-foreground" />
                      {file}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </AdminCard>

          <AdminCard className="p-6">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr]">
              {details.map((item) => (
                <div key={item.label} className="contents">
                  <dt className="text-sm text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium break-words">{item.value}</dd>
                </div>
              ))}
            </dl>
          </AdminCard>
        </div>

        <AdminCard aria-labelledby="handling-heading" className="p-6 lg:self-start">
          <h2 id="handling-heading" className="font-brand text-xl font-medium tracking-tight">
            Handling
          </h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">Last updated {formatDateTime(message.updated_at)}</p>
          <MessageReviewForm id={message.id} status={message.status} notes={message.notes} statuses={messageStatuses} />
        </AdminCard>
      </div>
    </>
  );
}
