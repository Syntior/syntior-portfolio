"use client";

import { useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FieldControlProps } from "@/components/forms/field";
import { cn } from "@/lib/utils";

const OTHER = "__other__";

type BaseProps = FieldControlProps & {
  options: string[];
  placeholder: string;
  /** Called when the value changes, e.g. to clear a validation error. */
  onValueChange?: () => void;
};

/** Case- and space-insensitive "contains" match. */
function matches(option: string, query: string) {
  return option.toLowerCase().includes(query.trim().toLowerCase());
}

/**
 * Shared combobox behaviour: whether the list is open, which row is active,
 * and the arrow keys, Enter and Escape.
 */
function useCombobox(itemCount: number) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  function onKeyDown(event: React.KeyboardEvent, choose: (index: number) => void) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, itemCount - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      // Never submit the form from the search box.
      event.preventDefault();
      if (open && itemCount > 0) choose(active);
    } else if (event.key === "Escape" && open) {
      // Close the list, not the whole popup.
      event.stopPropagation();
      setOpen(false);
    }
  }

  return { open, setOpen, active, setActive, onKeyDown };
}

const listClass =
  "absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm shadow-lg";
const optionClass =
  "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left";
/** The "Other (type your own)" row: pinned to the bottom, so it shows without scrolling. */
const otherRowClass =
  "sticky bottom-0 mt-1 border-t border-border bg-popover font-medium text-primary";

/** The tick box shown in front of every listed option. */
function TickBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-sm border",
        checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
      )}
    >
      {checked ? <Check className="size-3" strokeWidth={3} /> : null}
    </span>
  );
}

/* ── Single choice, with "Other" ─────────────────────────────────────────── */

type SearchSelectProps = BaseProps & {
  defaultValue?: string;
  /** Label for the free-text input shown after choosing "Other". */
  otherLabel: string;
};

/**
 * Searchable single-choice field with an "Other" option that reveals a text
 * input. The chosen (or typed) value is submitted under `name`.
 */
export function SearchSelect({
  options,
  placeholder,
  otherLabel,
  defaultValue = "",
  onValueChange,
  name,
  id,
  required,
  ...aria
}: SearchSelectProps) {
  const known = defaultValue === "" || options.includes(defaultValue);
  const [value, setValue] = useState(known ? defaultValue : OTHER);
  const [otherText, setOtherText] = useState(known ? "" : defaultValue);
  const listId = useId();
  const otherId = useId();
  const otherRef = useRef<HTMLInputElement>(null);

  const [query, setQueryState] = useState("");
  const filtered = useMemo(
    () => options.filter((option) => matches(option, query)),
    [options, query],
  );
  // What was typed in the search, offered as its own entry when it is not listed.
  const typed = query.trim().slice(0, 60);
  const canAddTyped =
    typed.length > 0 && !options.some((option) => option.toLowerCase() === typed.toLowerCase());
  // "Other" is always the last row, whatever the search.
  const rows = [...filtered, ...(canAddTyped ? [`${OTHER}${typed}`] : []), OTHER];
  const box = useCombobox(rows.length);

  function choose(index: number) {
    const next = rows[index];
    box.setOpen(false);
    setQueryState("");
    onValueChange?.();
    if (next.startsWith(OTHER) && next !== OTHER) {
      // A typed entry: keep it in the "Other" box, where it can still be edited.
      setValue(OTHER);
      setOtherText(next.slice(OTHER.length));
      return;
    }
    setValue(next);
    if (next === OTHER) window.setTimeout(() => otherRef.current?.focus(), 0);
  }

  const submitted = value === OTHER ? otherText.trim() : value;
  const shown = value === OTHER ? otherText.trim() || "Other" : value;

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={submitted} />
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={id}
          role="combobox"
          aria-expanded={box.open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={box.open ? `${listId}-${box.active}` : undefined}
          aria-required={required}
          {...aria}
          autoComplete="off"
          value={box.open ? query : shown}
          placeholder={shown || placeholder}
          onFocus={() => {
            box.setOpen(true);
            box.setActive(0);
          }}
          onBlur={() => window.setTimeout(() => box.setOpen(false), 120)}
          onChange={(event) => {
            setQueryState(event.target.value);
            box.setOpen(true);
            box.setActive(0);
          }}
          onKeyDown={(event) => box.onKeyDown(event, choose)}
          className="pr-10 pl-9"
        />
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />

        {box.open ? (
          <ul id={listId} role="listbox" className={listClass}>
            {rows.map((row, index) => {
              const custom = row.startsWith(OTHER) && row !== OTHER;
              return (
                <li
                  key={row}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={row === value}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    choose(index);
                  }}
                  onMouseEnter={() => box.setActive(index)}
                  className={cn(
                    optionClass,
                    row === OTHER && otherRowClass,
                    custom && "font-medium text-primary",
                    index === box.active && "bg-accent",
                  )}
                >
                  {row === OTHER ? (
                    <>
                      <Plus aria-hidden="true" className="size-4" />
                      Other (type your own)
                    </>
                  ) : custom ? (
                    <>
                      <Plus aria-hidden="true" className="size-4" />
                      Add “{row.slice(OTHER.length)}”
                    </>
                  ) : (
                    <>
                      <TickBox checked={row === value} />
                      {row}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {value === OTHER ? (
        <div>
          <label htmlFor={otherId} className="sr-only">
            {otherLabel}
          </label>
          <Input
            ref={otherRef}
            id={otherId}
            value={otherText}
            maxLength={60}
            placeholder={otherLabel}
            onChange={(event) => {
              setOtherText(event.target.value);
              onValueChange?.();
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

/* ── Multiple choice, type to add your own ───────────────────────────────── */

type MultiSearchSelectProps = BaseProps & {
  defaultValue?: string[];
  /** Joins the chosen values in the hidden input. */
  separator: string;
  max?: number;
  /** An option that clears every other choice, e.g. "None yet". Listed last. */
  exclusive?: string;
  /** What the chosen values are, for screen readers, e.g. "Chosen skills". */
  chosenLabel: string;
  /** Label and placeholder for the box that "Other" opens, e.g. "Type another skill". */
  otherLabel: string;
};

/** The always-present "Other (type your own)" row at the end of the list. */
const OTHER_ROW = "__other_row__";

/**
 * Searchable multi-choice dropdown. Every option shows a tick box, so several
 * can be ticked and unticked without the list closing; chosen values also
 * show as removable chips. If nothing matches, the typed text can be added as
 * its own entry. The values are submitted under `name`, joined by `separator`.
 */
export function MultiSearchSelect({
  options,
  placeholder,
  separator,
  max = 15,
  exclusive,
  chosenLabel,
  otherLabel,
  defaultValue = [],
  onValueChange,
  name,
  id,
  required,
  ...aria
}: MultiSearchSelectProps) {
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const [query, setQueryState] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);
  const [otherText, setOtherText] = useState("");
  const otherRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const otherId = useId();

  const allOptions = useMemo(
    () => (exclusive ? [...options, exclusive] : options),
    [options, exclusive],
  );
  const typed = query.trim().split(separator).join("").slice(0, 40);
  const filtered = useMemo(
    () => allOptions.filter((option) => matches(option, query)),
    [allOptions, query],
  );
  const canAddTyped =
    typed.length > 0 &&
    !allOptions.some((option) => option.toLowerCase() === typed.toLowerCase()) &&
    !selected.some((item) => item.toLowerCase() === typed.toLowerCase());
  const rows = [...filtered, ...(canAddTyped ? [`${OTHER}${typed}`] : []), OTHER_ROW];
  const box = useCombobox(rows.length);
  const full = selected.length >= max;

  /** Adds what was typed in the "Other" box, then clears it for the next one. */
  function addOther() {
    const text = otherText.trim().split(separator).join("").slice(0, 40);
    if (!text) return;
    setOtherText("");
    if (selected.some((item) => item.toLowerCase() === text.toLowerCase()) || full) return;
    setSelected((current) => [...current.filter((value) => value !== exclusive), text]);
    onValueChange?.();
  }

  function toggle(item: string) {
    setSelected((current) => {
      if (current.includes(item)) return current.filter((value) => value !== item);
      if (item === exclusive) return [item];
      if (current.length >= max) return current;
      return [...current.filter((value) => value !== exclusive), item];
    });
    onValueChange?.();
  }

  function remove(item: string) {
    setSelected((current) => current.filter((value) => value !== item));
    onValueChange?.();
  }

  function choose(index: number) {
    const row = rows[index];
    if (row === OTHER_ROW) {
      setOtherOpen(true);
      box.setOpen(false);
      setQueryState("");
      window.setTimeout(() => otherRef.current?.focus(), 0);
      return;
    }
    const custom = row.startsWith(OTHER);
    toggle(custom ? row.slice(OTHER.length) : row);
    // A new custom entry clears the search; ticking a listed option keeps it,
    // so several matches can be ticked in a row.
    if (custom) {
      setQueryState("");
      box.setActive(0);
    }
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={selected.join(separator)} />

      {selected.length > 0 ? (
        <ul role="list" aria-label={chosenLabel} className="flex flex-wrap gap-1.5">
          {selected.map((skill) => (
            <li
              key={skill}
              className="inline-flex items-center gap-1 rounded-md border border-primary/70 py-0.5 pr-1 pl-2.5 font-brand text-sm font-medium text-primary"
            >
              {skill}
              <button
                type="button"
                onClick={() => remove(skill)}
                className="grid size-5 place-items-center rounded-sm hover:bg-primary/10"
              >
                <X aria-hidden="true" className="size-3.5" />
                <span className="sr-only">Remove {skill}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={id}
          role="combobox"
          aria-expanded={box.open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={box.open && rows.length ? `${listId}-${box.active}` : undefined}
          aria-required={required}
          {...aria}
          autoComplete="off"
          value={query}
          placeholder={full ? `Maximum of ${max} reached. Untick one to change.` : placeholder}
          onFocus={() => {
            box.setOpen(true);
            box.setActive(0);
          }}
          onBlur={() => window.setTimeout(() => box.setOpen(false), 120)}
          onChange={(event) => {
            setQueryState(event.target.value);
            box.setOpen(true);
            box.setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && query === "" && selected.length > 0) {
              remove(selected[selected.length - 1]);
              return;
            }
            box.onKeyDown(event, choose);
          }}
          className="pl-9"
        />

        {box.open && rows.length > 0 ? (
          <ul id={listId} role="listbox" aria-multiselectable="true" className={listClass}>
            {rows.map((row, index) => {
              if (row === OTHER_ROW) {
                return (
                  <li
                    key={row}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={otherOpen}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      choose(index);
                    }}
                    onMouseEnter={() => box.setActive(index)}
                    className={cn(optionClass, otherRowClass, index === box.active && "bg-accent")}
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Other (type your own)
                  </li>
                );
              }
              const custom = row.startsWith(OTHER);
              const checked = !custom && selected.includes(row);
              return (
                <li
                  key={row}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={checked}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    choose(index);
                  }}
                  onMouseEnter={() => box.setActive(index)}
                  className={cn(
                    optionClass,
                    index === box.active && "bg-accent",
                    custom && "font-medium text-primary",
                    row === exclusive && "mt-1 border-t border-border",
                  )}
                >
                  {custom ? (
                    <Plus aria-hidden="true" className="size-4 text-primary" />
                  ) : (
                    <TickBox checked={checked} />
                  )}
                  {custom ? `Add “${row.slice(OTHER.length)}”` : row}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {/* Opened by "Other": add as many unlisted entries as needed, one at a time. */}
      {otherOpen ? (
        <div className="flex gap-2">
          <label htmlFor={otherId} className="sr-only">
            {otherLabel}
          </label>
          <Input
            ref={otherRef}
            id={otherId}
            data-escape-local
            value={otherText}
            maxLength={40}
            placeholder={`${otherLabel} and press Enter`}
            onChange={(event) => setOtherText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                // Never submit the form from here.
                event.preventDefault();
                addOther();
              } else if (event.key === "Escape") {
                setOtherOpen(false);
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addOther} className="shrink-0">
            <Plus aria-hidden="true" data-icon="inline-start" />
            Add
          </Button>
        </div>
      ) : null}
    </div>
  );
}
