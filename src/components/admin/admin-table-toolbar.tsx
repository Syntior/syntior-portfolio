import Link from "next/link";
import { Download, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Filter = { value: string; label: string; count: number };

type ToolbarProps = {
  /** Where the search form submits, e.g. "/admin/applications". */
  basePath: string;
  query: string;
  status: string;
  statuses: Filter[];
  totalLabel: string;
  csvHref: string;
  searchPlaceholder: string;
  /** Extra query params to keep when filtering (e.g. source). */
  keep?: Record<string, string>;
};

/** Toolbar above an admin table: title/count, CSV download, status chips, search. */
export function AdminTableToolbar({
  basePath,
  query,
  status,
  statuses,
  totalLabel,
  csvHref,
  searchPlaceholder,
  keep = {},
}: ToolbarProps) {
  const href = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...keep, q: query, status, ...next })) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="border-b border-border">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-5">
        <p className="text-sm">
          <span className="font-semibold">{totalLabel}</span>
          <span className="text-muted-foreground"> | {status ? "Filtered" : "Showing all"}</span>
        </p>
        <a href={csvHref} download className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <Download aria-hidden="true" className="size-4" />
          Download CSV
        </a>
      </div>

      <div className="flex flex-col gap-3 px-4 pb-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {statuses.map((item) => {
            const active = status === item.value;
            return (
              <Link
                key={item.label}
                href={href({ status: item.value })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-dashed border-border hover:border-primary/60",
                )}
              >
                {item.label} <span className="text-muted-foreground">({item.count})</span>
              </Link>
            );
          })}
        </nav>

        <form action={basePath} className="relative w-full lg:max-w-xs">
          {Object.entries({ ...keep, status }).map(([key, value]) =>
            value ? <input key={key} type="hidden" name={key} value={value} /> : null,
          )}
          <label htmlFor={`${basePath}-search`} className="sr-only">
            Search
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={`${basePath}-search`}
            name="q"
            type="search"
            defaultValue={query}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
          />
        </form>
      </div>
    </div>
  );
}

/** Round initial used as a person's avatar in admin lists. */
export function Initial({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
