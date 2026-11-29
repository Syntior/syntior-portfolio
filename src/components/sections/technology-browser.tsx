"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { TechLogo } from "@/components/brand/tech-logo";
import { cn } from "@/lib/utils";
import { technologies, technologySlug } from "@/data/technologies";

/** Simplifies text for matching: lower case, accents and "." removed (".NET" → "net"). */
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\./g, "");
}

const searchable = technologies.map((technology) => ({
  technology,
  name: normalize(`${technology.name} ${technology.fullName ?? ""}`),
  text: normalize(
    [technology.category, technology.summary, ...technology.uses].join(" "),
  ),
}));

const categories = Array.from(
  new Set(technologies.map((technology) => technology.category)),
).sort();

/**
 * The technology list with a search box and category filters, so a visitor
 * can check quickly whether we work with their stack. Every word typed must
 * match somewhere; matches on the name rank above matches in the description.
 */
export function TechnologyBrowser() {
  const uid = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(() => {
    const words = normalize(deferredQuery).split(/\s+/).filter(Boolean);
    return searchable
      .filter((entry) => !category || entry.technology.category === category)
      .map((entry) => {
        let score = 0;
        for (const word of words) {
          if (entry.name.includes(word)) score += entry.name.startsWith(word) ? 3 : 2;
          else if (entry.text.includes(word)) score += 1;
          else return null; // every word has to match something
        }
        return { technology: entry.technology, score };
      })
      .filter((entry) => entry !== null)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.technology);
  }, [deferredQuery, category]);

  const filtering = query.trim() !== "" || category !== null;

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div className="relative">
          <label htmlFor={`${uid}-search`} className="sr-only">
            Search technologies
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={`${uid}-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your stack, e.g. React, AWS, Python, mobile…"
            autoComplete="off"
            spellCheck={false}
            aria-controls={`${uid}-results`}
            className="h-14 w-full rounded-xl border border-input bg-card pr-12 pl-12 text-base shadow-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">Clear search</span>
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {[null, ...categories].map((value) => {
            const active = category === value;
            return (
              <button
                key={value ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(value)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground",
                )}
              >
                {value ?? "All"}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-muted-foreground">
        {filtering
          ? `${results.length} ${results.length === 1 ? "technology" : "technologies"} found`
          : `${technologies.length} technologies`}
      </p>

      {results.length > 0 ? (
        <ul
          id={`${uid}-results`}
          role="list"
          className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {results.map((technology) => (
            <li key={technology.name}>
              <Link
                href={`/technologies/${technologySlug(technology)}`}
                className="group flex h-full items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:border-primary"
              >
                <span className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background p-2">
                    <TechLogo technology={technology} className="size-full" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold group-hover:text-primary">
                      {technology.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {technology.category}
                    </span>
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div
          id={`${uid}-results`}
          className="mt-4 rounded-xl border border-dashed border-border px-6 py-10 text-center"
        >
          <p className="text-lg font-semibold">
            {query.trim()
              ? `We don't list “${query.trim()}” yet.`
              : "Nothing in this category matches."}
          </p>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            We may still be able to help. Tell us about your stack and we will
            let you know honestly whether we are the right fit.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
          >
            Ask about your stack
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
