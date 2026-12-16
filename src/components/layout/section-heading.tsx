import { cn } from "@/lib/utils";

/**
 * Small uppercase label above a heading, set in Outfit.
 */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-brand text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase sm:text-base",
        className,
      )}
    >
      {children}
    </p>
  );
}

/**
 * Ends a text title with the brand's blue full stop. A title that already ends
 * in "." gets that stop turned blue; "?" and "!" are left alone. Titles given
 * as JSX are returned as they are, so they can place the stop themselves.
 */
export function withBrandStop(title: React.ReactNode) {
  if (typeof title !== "string" || /[?!]$/.test(title)) return title;
  const text = title.endsWith(".") ? title.slice(0, -1) : title;
  return (
    <>
      {text}
      <span className="text-primary">.</span>
    </>
  );
}

type SectionHeadingProps = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Heading element. Use "h1" only once per page (see PageHeader). */
  as?: "h1" | "h2" | "h3";
  id?: string;
  align?: "left" | "center";
  /**
   * A link or button shown beside the heading on wide screens and under it on
   * small ones (for example an ArrowLink to the full list). Left-aligned only.
   */
  action?: React.ReactNode;
  className?: string;
};

/** The one section heading style (DESIGN.md section 3). */
export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Heading = "h2",
  id,
  align = "left",
  action,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  const heading = (
    <div className={cn(centered && "text-center", !action && className)}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Heading
        id={id}
        className={cn(
          "max-w-4xl font-brand text-3xl leading-heading font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl",
          eyebrow && "mt-3",
          centered && "mx-auto",
        )}
      >
        {withBrandStop(title)}
      </Heading>
      {description ? (
        <p
          className={cn(
            "mt-4 max-w-2xl font-brand text-lg leading-relaxed text-foreground/80",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );

  if (!action || centered) return heading;

  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10",
        className,
      )}
    >
      {heading}
      <div className="shrink-0 self-start md:self-auto">{action}</div>
    </div>
  );
}
