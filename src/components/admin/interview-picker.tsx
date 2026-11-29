"use client";

import { useState } from "react";
import { Popover } from "radix-ui";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Interview date and time picker for the admin review form.
 *
 * Value format: "YYYY-MM-DDTHH:mm" in Pakistan time (the same format the
 * server action already accepts), or "" for not scheduled.
 */

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Id for the group label (aria-labelledby). */
  labelId: string;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** 9:00 AM to 7:30 PM, every 30 minutes. */
const SLOTS = Array.from({ length: 22 }, (_, index) => {
  const minutes = 9 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

const pad = (n: number) => String(n).padStart(2, "0");
const toKey = (y: number, m: number, d: number) =>
  `${y}-${pad(m + 1)}-${pad(d)}`;

/** Today's date in Pakistan as "YYYY-MM-DD". */
function todayInPakistan() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return parts; // en-CA formats as YYYY-MM-DD
}

function addDays(key: string, days: number) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return toKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function nextMonday(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(key, (8 - weekday) % 7 || 7);
}

/** "14:30" → "2:30 PM" */
function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

/** "2026-12-13" → "Sun, 13 Dec 2026" */
function formatShortDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatLongDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function InterviewPicker({ value, onChange, labelId }: Props) {
  const [today] = useState(todayInPakistan);
  const [open, setOpen] = useState(false);
  const [date, time] = value ? value.split("T") : ["", ""];

  // Month on screen: the chosen date's month, else this month.
  const start = (date || today).split("-").map(Number);
  const [view, setView] = useState({ year: start[0], month: start[1] - 1 });
  const [customTime, setCustomTime] = useState(
    time && !SLOTS.includes(time) ? time : "",
  );

  const setDate = (key: string) => onChange(`${key}T${time || "10:00"}`);
  const setTime = (next: string) => onChange(`${date || today}T${next}`);
  const showMonthOf = (key: string) => {
    const [y, m] = key.split("-").map(Number);
    setView({ year: y, month: m - 1 });
  };

  // Calendar grid: weeks starting Monday.
  const first = new Date(Date.UTC(view.year, view.month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(
    Date.UTC(view.year, view.month + 1, 0),
  ).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(first);
  const thisMonth =
    today.slice(0, 7) === toKey(view.year, view.month, 1).slice(0, 7);

  const shortcuts = [
    { label: "Today", key: today },
    { label: "Tomorrow", key: addDays(today, 1) },
    { label: "Next Monday", key: nextMonday(today) },
  ];

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Open on the chosen date's month (or this month).
        if (next) showMonthOf(date || today);
      }}
    >
      {/* The field: shows the choice; the calendar only opens on click. */}
      <div className="flex items-stretch gap-2">
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-labelledby={`${labelId} ${labelId}-value`}
            className={cn(
              "flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg border bg-card px-3 text-left text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
              open ? "border-ring" : "border-input hover:border-primary/60",
            )}
          >
            <CalendarDays
              aria-hidden="true"
              className={cn(
                "size-5 shrink-0",
                value ? "text-primary" : "text-muted-foreground",
              )}
            />
            <span id={`${labelId}-value`} className="min-w-0 flex-1 truncate">
              {value ? (
                <>
                  <span className="font-medium">{formatShortDate(date)}</span>
                  <span className="text-muted-foreground"> · </span>
                  <span className="font-medium">{formatTime(time)}</span>
                </>
              ) : (
                <span className="text-muted-foreground">
                  Pick a date and time
                </span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform",
                open && "rotate-180",
              )}
            />
          </button>
        </Popover.Trigger>
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setCustomTime("");
            }}
            className="grid w-11 shrink-0 place-items-center rounded-lg border border-input text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Clear interview date and time</span>
          </button>
        ) : null}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">Pakistan time.</p>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Choose interview date and time"
          className="z-50 max-h-[var(--radix-popover-content-available-height)] w-[36rem] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95"
        >
          {/* Wide and short: day on the left, time on the right. */}
          <div className="grid gap-4 sm:grid-cols-[1fr_10.5rem]">
            <div className="space-y-3">
              {/* Day shortcuts */}
              <div className="flex flex-wrap gap-2">
                {shortcuts.map((shortcut) => (
                  <button
                    key={shortcut.label}
                    type="button"
                    onClick={() => {
                      setDate(shortcut.key);
                      showMonthOf(shortcut.key);
                    }}
                    aria-pressed={date === shortcut.key}
                    className={cn(
                      "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                      date === shortcut.key
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/60",
                    )}
                  >
                    {shortcut.label}
                  </button>
                ))}
              </div>

              {/* Calendar */}
              <div className="rounded-lg border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={thisMonth}
                    onClick={() =>
                      setView((v) =>
                        v.month === 0
                          ? { year: v.year - 1, month: 11 }
                          : { ...v, month: v.month - 1 },
                      )
                    }
                    className="grid size-8 place-items-center rounded-md hover:bg-secondary disabled:opacity-30"
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                    <span className="sr-only">Previous month</span>
                  </button>
                  <p className="text-sm font-semibold">{monthLabel}</p>
                  <button
                    type="button"
                    onClick={() =>
                      setView((v) =>
                        v.month === 11
                          ? { year: v.year + 1, month: 0 }
                          : { ...v, month: v.month + 1 },
                      )
                    }
                    className="grid size-8 place-items-center rounded-md hover:bg-secondary"
                  >
                    <ChevronRight aria-hidden="true" className="size-4" />
                    <span className="sr-only">Next month</span>
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      aria-hidden="true"
                      className="py-1 text-xs font-medium text-muted-foreground"
                    >
                      {day}
                    </span>
                  ))}
                  {cells.map((day, index) => {
                    if (day === null) return <span key={`blank-${index}`} />;
                    const key = toKey(view.year, view.month, day);
                    const selected = key === date;
                    const isToday = key === today;
                    // No booking in the past, but an already-chosen past date stays visible.
                    const past = key < today && !selected;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={past}
                        onClick={() => setDate(key)}
                        aria-pressed={selected}
                        aria-label={`${formatLongDate(key)}${isToday ? ", today" : ""}`}
                        className={cn(
                          "grid h-8 place-items-center rounded-md text-sm tabular-nums transition-colors",
                          selected
                            ? "bg-primary font-semibold text-primary-foreground"
                            : isToday
                              ? "font-semibold text-primary ring-1 ring-primary/50 hover:bg-primary/10"
                              : "hover:bg-secondary",
                          past &&
                            "cursor-not-allowed text-muted-foreground/40 hover:bg-transparent",
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Time slots */}
            <div className="flex min-h-0 flex-col">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                <Clock
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
                Time
              </p>
              <div className="grid max-h-56 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-1">
                {SLOTS.map((slot) => {
                  const selected = time === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setTime(slot);
                        setCustomTime("");
                        // A time is the last choice, so the popup closes.
                        setOpen(false);
                      }}
                      aria-pressed={selected}
                      className={cn(
                        "rounded-md border px-2 py-1.5 text-sm tabular-nums transition-colors",
                        selected
                          ? "border-primary bg-primary font-semibold text-primary-foreground"
                          : "border-border hover:border-primary/60 hover:bg-primary/5",
                      )}
                    >
                      {formatTime(slot)}
                    </button>
                  );
                })}
              </div>

              {/* For times that are not on the list, e.g. 2:45 PM. */}
              <label className="mt-3 block border-t border-border pt-3 text-xs text-muted-foreground">
                Custom time
                <input
                  type="time"
                  step={300}
                  value={customTime}
                  onChange={(event) => {
                    setCustomTime(event.target.value);
                    if (event.target.value) setTime(event.target.value);
                  }}
                  className="mt-1 h-9 w-full rounded-md border border-input bg-card px-2 text-sm text-foreground outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                />
              </label>
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
