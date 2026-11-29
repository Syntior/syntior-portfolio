import { cn } from "@/lib/utils";

/** Status chips for applications and client messages. Always a word, never colour alone. */
const styles: Record<string, string> = {
  new: "bg-primary/10 text-primary",
  interview_scheduled: "bg-amber-100 text-amber-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-muted text-muted-foreground",
  read: "bg-muted text-foreground/80",
  replied: "bg-green-100 text-green-800",
  archived: "bg-muted text-muted-foreground",
};

const labels: Record<string, string> = {
  new: "New",
  interview_scheduled: "Interview scheduled",
  accepted: "Accepted",
  rejected: "Rejected",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        styles[status] ?? "bg-muted text-muted-foreground",
      )}
    >
      {labels[status] ?? status}
    </span>
  );
}
