import { CircleCheck, Download, TriangleAlert } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { CleanupForm } from "@/components/admin/cleanup-form";
import { ClientFilesList } from "@/components/admin/client-files-list";
import { StorageMeter } from "@/components/admin/storage-meter";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin-auth";
import { formatBytes, STORAGE_LIMIT_BYTES, storageUsage } from "@/lib/admin-stats";
import { formatDateTime } from "@/lib/admin-applications";
import { fileTotals, listAllFiles } from "@/lib/admin-messages";
import { cloudinaryReady, cloudinaryUsage, viewableInBrowser } from "@/lib/cloudinary";

/** Cloudinary counts 1 credit as 1 GB of storage. */
const GB = 1024 * 1024 * 1024;

export const metadata = { title: "Database" };

const tableLabels: Record<string, string> = {
  applications: "Community applications",
  messages: "Client messages",
  admins: "Team members",
  admin_sessions: "Sign-in sessions",
  message_files: "File references (Cloudinary)",
};

/** Storage health, backups and clean-up for the Neon database. */
export default async function AdminDatabasePage() {
  await requireAdmin();
  const [storage, files, cloud, fileList] = await Promise.all([
    storageUsage(),
    fileTotals(),
    cloudinaryUsage(),
    listAllFiles(),
  ]);

  // Rough capacity: average space per stored record so far (or ~2 KB before any data).
  const records = storage?.tables
    .filter((table) => table.table === "applications" || table.table === "messages")
    .reduce((sum, table) => sum + table.rows, 0) ?? 0;
  const perRecord = records > 50 && storage ? storage.databaseBytes / records : 2048;
  const roomFor = storage ? Math.max(0, Math.floor((STORAGE_LIMIT_BYTES - storage.databaseBytes) / perRecord)) : 0;

  return (
    <>
      <AdminPageHeader
        title="Database"
        description="How much of the free 1 GB is used, backups, and how to free space."
      />

      {!storage ? (
        <AdminCard className="p-6">The database is not connected.</AdminCard>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <AdminCard aria-labelledby="usage-heading" className="p-6">
            <h2 id="usage-heading" className="mb-5 font-brand text-lg font-medium">
              Storage used
            </h2>
            <StorageMeter bytes={storage.databaseBytes} />
            <p className="mt-4 text-sm text-muted-foreground">
              At today&apos;s average size, there is room for roughly{" "}
              <strong className="font-semibold text-foreground">{roomFor.toLocaleString("en-US")}</strong> more
              applications and messages. Neon&apos;s own dashboard may show slightly more, because it also counts
              recent history kept for restores.
            </p>

            <table className="mt-6 w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 font-semibold">Table</th>
                  <th scope="col" className="py-2 text-right font-semibold">Records</th>
                  <th scope="col" className="py-2 text-right font-semibold">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {storage.tables.map((table) => (
                  <tr key={table.table}>
                    <td className="py-2">{tableLabels[table.table] ?? table.table}</td>
                    <td className="py-2 text-right tabular-nums">{table.rows.toLocaleString("en-US")}</td>
                    <td className="py-2 text-right tabular-nums">{formatBytes(table.bytes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminCard>

          <AdminCard aria-labelledby="plan-heading" className="p-6">
            <h2 id="plan-heading" className="font-brand text-lg font-medium">
              If storage fills up
            </h2>
            <ol className="mt-4 space-y-4 text-sm leading-relaxed">
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-xs font-semibold text-primary-foreground">1</span>
                <span>
                  <strong className="font-semibold">Back up.</strong> Download both CSV files below and keep
                  them somewhere safe (for example Google Drive).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-xs font-semibold text-primary-foreground">2</span>
                <span>
                  <strong className="font-semibold">Clean up.</strong> Delete archived messages and rejected
                  applications older than a few months with the tool below. Archive messages you have finished with.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-xs font-semibold text-primary-foreground">3</span>
                <span>
                  <strong className="font-semibold">Upgrade if needed.</strong> If the meter stays above 70% after
                  cleaning, move to Neon&apos;s paid plan from the Vercel dashboard. Nothing in the website has to change.
                </span>
              </li>
            </ol>
            <p className="mt-5 rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
              Files (like consultation attachments) are never stored here: they go to Cloudinary and only a short
              reference is saved. Long text is compressed automatically (LZ4) as it is saved. A typical application
              or message is 1 to 2 KB.
            </p>
          </AdminCard>

          <AdminCard aria-labelledby="files-heading" className="p-6 xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 id="files-heading" className="font-brand text-lg font-medium">
                  Client files (Cloudinary)
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Consultation attachments, stored privately in the Syntior folder. Delete a file below, or clean up archived messages to delete theirs.
                </p>
              </div>
              <p
                className={`inline-flex items-center gap-1.5 text-sm font-medium ${cloudinaryReady ? "text-success" : "text-warning"}`}
              >
                {cloudinaryReady ? (
                  <CircleCheck aria-hidden="true" className="size-4" />
                ) : (
                  <TriangleAlert aria-hidden="true" className="size-4" />
                )}
                {cloudinaryReady ? "Connected" : "Not connected (set CLOUDINARY_URL)"}
              </p>
            </div>
            {cloud ? (
              <div className="mt-6">
                <StorageMeter
                  bytes={cloud.creditsUsed * GB}
                  limitBytes={cloud.creditsLimit * GB}
                  label="Cloudinary plan used this month"
                />
              </div>
            ) : null}

            <dl className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <dt className="text-sm text-muted-foreground">Client files</dt>
                <dd className="font-brand text-2xl font-semibold tabular-nums">{files.files.toLocaleString("en-US")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Their size</dt>
                <dd className="font-brand text-2xl font-semibold tabular-nums">{formatBytes(files.bytes)}</dd>
              </div>
              {cloud ? (
                <>
                  <div>
                    <dt className="text-sm text-muted-foreground">Whole account stored</dt>
                    <dd className="font-brand text-2xl font-semibold tabular-nums">{formatBytes(cloud.storageBytes)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Space left this month</dt>
                    <dd className="font-brand text-2xl font-semibold tabular-nums">
                      {formatBytes(Math.max(0, cloud.creditsLimit - cloud.creditsUsed) * GB)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Largest file allowed</dt>
                    <dd className="font-brand text-2xl font-semibold tabular-nums">{formatBytes(cloud.maxFileBytes)}</dd>
                  </div>
                </>
              ) : null}
            </dl>

            {cloud ? (
              <p className="mt-5 rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
                {cloud.plan} plan: {cloud.creditsLimit} credits a month, shared by everything in the account. 1 credit is
                1 GB stored, or 1 GB of files opened or downloaded, or 1,000 image changes, so the space left goes down
                a little when files are viewed too. &ldquo;Whole account&rdquo; includes your other folders, not only
                Syntior. Cloudinary updates these numbers about once a day (last update: {cloud.lastUpdated}).
              </p>
            ) : cloudinaryReady ? (
              <p className="mt-5 text-sm text-warning">Cloudinary usage could not be loaded right now. Try again later.</p>
            ) : null}

            <h3 className="mt-8 font-brand text-base font-semibold">Files</h3>
            <ClientFilesList
              files={fileList.map((file) => ({
                id: file.id,
                messageId: file.message_id,
                name: file.original_name,
                size: formatBytes(file.bytes),
                sender: file.sender,
                received: formatDateTime(file.created_at),
                viewable: viewableInBrowser(file.original_name),
              }))}
            />
          </AdminCard>

          <AdminCard aria-labelledby="backup-heading" className="p-6">
            <h2 id="backup-heading" className="font-brand text-lg font-medium">
              Backups
            </h2>
            <p className="mt-1 mb-5 text-sm text-muted-foreground">
              Every record as a spreadsheet file (opens in Excel or Google Sheets). Download before cleaning up.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <a href="/admin/export/applications" download>
                  <Download aria-hidden="true" data-icon="inline-start" />
                  Applications CSV
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href="/admin/export/messages" download>
                  <Download aria-hidden="true" data-icon="inline-start" />
                  Client messages CSV
                </a>
              </Button>
            </div>
          </AdminCard>

          <AdminCard aria-labelledby="cleanup-heading" className="p-6">
            <h2 id="cleanup-heading" className="font-brand text-lg font-medium">
              Clean up old records
            </h2>
            <p className="mt-1 mb-5 text-sm text-muted-foreground">
              Only archived messages and rejected applications can be deleted here, and only after they have not
              changed for the chosen time.
            </p>
            <CleanupForm />
          </AdminCard>
        </div>
      )}
    </>
  );
}
