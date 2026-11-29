import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type AdminPageHeaderProps = {
  title: string;
  description?: React.ReactNode;
  /** Buttons/links on the right, e.g. "Download CSV". */
  actions?: React.ReactNode;
  back?: { href: string; label: string };
};

/** Title row inside the admin panel. */
export function AdminPageHeader({ title, description, actions, back }: AdminPageHeaderProps) {
  return (
    <div className="mb-6">
      {back ? (
        <Link
          href={back.href}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-brand text-2xl font-medium tracking-tight sm:text-3xl">{title}</h1>
          {description ? <div className="mt-1 text-muted-foreground">{description}</div> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

/** White panel used for every block in the admin panel. */
export function AdminCard({
  children,
  className = "",
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section className={`rounded-xl bg-card ring-1 ring-border ${className}`} {...props}>
      {children}
    </section>
  );
}
