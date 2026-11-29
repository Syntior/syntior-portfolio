import { CircleCheck, Download, TriangleAlert } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/admin-page-header";
import { CleanupForm } from "@/components/admin/cleanup-form";
import { StorageMeter } from "@/components/admin/storage-meter";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin-auth";
import { formatBytes, STORAGE_LIMIT_BYTES, storageUsage } from "@/lib/admin-stats";
import { fileTotals } from "@/lib/admin-messages";
import { cloudinaryReady } from "@/lib/cloudinary";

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
  const [storage, files] = await Promise.all([storageUsage(), fileTotals()]);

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
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">1</span>
                <span>
                  <strong className="font-semibold">Back up.</strong> Download both CSV files below and keep
                  them somewhere safe (for example Google Drive).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">2</span>
                <span>
                  <strong className="font-semibold">Clean up.</strong> Delete archived messages and rejected
                  applications older than a few months with the tool below. Archive messages you have finished with.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">3</span>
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
                  Consultation attachments, stored privately. Cleaning up archived messages also deletes their files.
                </p>
              </div>
              <p
                className={`inline-flex items-center gap-1.5 text-sm font-medium ${cloudinaryReady ? "text-[#15803d]" : "text-amber-700"}`}
              >
                {cloudinaryReady ? (
                  <CircleCheck aria-hidden="true" className="size-4" />
                ) : (
                  <TriangleAlert aria-hidden="true" className="size-4" />
                )}
                {cloudinaryReady ? "Connected" : "Not connected (set CLOUDINARY_URL)"}
              </p>
            </div>
            <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-2">
              <div>
                <dt className="text-sm text-muted-foreground">Files</dt>
                <dd className="font-brand text-2xl font-semibold tabular-nums">{files.files.toLocaleString("en-US")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Total size</dt>
                <dd className="font-brand text-2xl font-semibold tabular-nums">{formatBytes(files.bytes)}</dd>
              </div>
            </dl>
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
