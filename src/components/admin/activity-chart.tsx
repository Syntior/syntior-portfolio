import type { DayCount } from "@/lib/admin-stats";

/*
 * 14-day grouped bar chart, plain HTML/CSS.
 * Colours: validated categorical slots 1 (blue) and 2 (orange) on white
 * (dataviz validator: CVD ΔE 26.6, normal 35.2). Orange is under 3:1 against
 * white, so identity never relies on colour alone: a legend with names and
 * totals, a tooltip with exact numbers on every day, and a table view.
 */
const SERIES = [
  { key: "applications", label: "Applications", color: "#257de0" },
  { key: "messages", label: "Client messages", color: "#f47230" },
] as const;

const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

export function ActivityChart({ data }: { data: DayCount[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.applications, d.messages]));
  const totals = {
    applications: data.reduce((sum, d) => sum + d.applications, 0),
    messages: data.reduce((sum, d) => sum + d.messages, 0),
  };

  return (
    <figure>
      {/* Legend (always shown for two series), with totals as direct labels. */}
      <figcaption className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-3 rounded-sm" style={{ backgroundColor: series.color }} />
            {series.label}
            <span className="font-semibold">{totals[series.key]}</span>
          </span>
        ))}
      </figcaption>

      <div className="relative" aria-hidden="true">
        {/* Recessive grid: top value and baseline only. */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-border" />
        <span className="absolute -top-2.5 right-0 bg-card pl-1 text-xs text-muted-foreground">{max}</span>

        <div className="flex h-40 items-end gap-1 border-b border-border sm:gap-2">
          {data.map((day) => (
            <div
              key={day.day}
              tabIndex={0}
              className="group relative flex h-full flex-1 items-end justify-center gap-0.5 rounded-sm outline-none hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {SERIES.map((series) => {
                const value = day[series.key];
                return (
                  <div
                    key={series.key}
                    className="w-full max-w-3 rounded-t-[4px]"
                    style={{
                      height: value ? `${(value / max) * 100}%` : 0,
                      minHeight: value ? 3 : 0,
                      backgroundColor: series.color,
                    }}
                  />
                );
              })}

              {/* Tooltip */}
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 rounded-lg bg-foreground px-3 py-2 text-xs text-background shadow-lg group-hover:block group-focus-visible:block">
                <p className="font-semibold">{dayLabel(day.day, { weekday: "short", day: "numeric", month: "short" })}</p>
                {SERIES.map((series) => (
                  <p key={series.key} className="mt-1 flex items-center gap-1.5">
                    <span className="size-2 rounded-sm" style={{ backgroundColor: series.color }} />
                    {series.label}: <span className="font-semibold">{day[series.key]}</span>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Selective x labels: first, middle, last. */}
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{data[0] ? dayLabel(data[0].day, { day: "numeric", month: "short" }) : ""}</span>
          <span>
            {data[Math.floor(data.length / 2)]
              ? dayLabel(data[Math.floor(data.length / 2)].day, { day: "numeric", month: "short" })
              : ""}
          </span>
          <span>Today</span>
        </div>
      </div>

      {/* Table view: the same numbers for screen readers and anyone who wants them. */}
      <details className="mt-4 text-sm">
        <summary className="text-primary hover:underline">Show as table</summary>
        <table className="mt-3 w-full text-left">
          <thead className="text-xs text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="py-1 font-semibold">Day</th>
              <th scope="col" className="py-1 text-right font-semibold">Applications</th>
              <th scope="col" className="py-1 text-right font-semibold">Client messages</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((day) => (
              <tr key={day.day}>
                <td className="py-1">{dayLabel(day.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                <td className="py-1 text-right tabular-nums">{day.applications}</td>
                <td className="py-1 text-right tabular-nums">{day.messages}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
