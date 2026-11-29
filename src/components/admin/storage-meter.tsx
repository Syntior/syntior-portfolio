import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { formatBytes, STORAGE_CRITICAL, STORAGE_LIMIT_BYTES, STORAGE_WARNING } from "@/lib/admin-stats";

/*
 * Database storage against the plan limit. Per the dataviz meter spec, the
 * fill carries severity (accent -> warning -> critical) and the track is a
 * lighter step of the same ramp. Severity always comes with an icon and a
 * label, never colour alone.
 */
const LEVELS = {
  ok: { fill: "#257de0", track: "#cce3fd", icon: CircleCheck, text: "Healthy", ink: "text-[#15803d]" },
  warning: { fill: "#fbb315", track: "#fde9b8", icon: TriangleAlert, text: "Getting full", ink: "text-amber-700" },
  critical: { fill: "#dc3c3d", track: "#f8d3d3", icon: CircleAlert, text: "Almost full", ink: "text-[#b42318]" },
};

export function storageLevel(bytes: number) {
  const share = bytes / STORAGE_LIMIT_BYTES;
  return share >= STORAGE_CRITICAL ? "critical" : share >= STORAGE_WARNING ? "warning" : "ok";
}

export function StorageMeter({ bytes }: { bytes: number }) {
  const share = bytes / STORAGE_LIMIT_BYTES;
  const percent = share * 100;
  const level = LEVELS[storageLevel(bytes)];
  const Icon = level.icon;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-brand text-2xl font-semibold tabular-nums">
          {formatBytes(bytes)}
          <span className="ml-1 text-base font-normal text-muted-foreground">of {formatBytes(STORAGE_LIMIT_BYTES)}</span>
        </p>
        <p className={`inline-flex items-center gap-1.5 text-sm font-medium ${level.ink}`}>
          <Icon aria-hidden="true" className="size-4" />
          {level.text}
        </p>
      </div>
      <div
        role="meter"
        aria-label="Database storage used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent * 10) / 10}
        aria-valuetext={`${percent < 1 ? percent.toFixed(2) : percent.toFixed(0)}% of the free plan used`}
        className="mt-3 h-2 overflow-hidden rounded-full"
        style={{ backgroundColor: level.track }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(100, Math.max(percent, 0.5))}%`, backgroundColor: level.fill }}
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {percent < 1 ? percent.toFixed(2) : percent.toFixed(0)}% used · warning at {STORAGE_WARNING * 100}%, critical at{" "}
        {STORAGE_CRITICAL * 100}%
      </p>
    </div>
  );
}
