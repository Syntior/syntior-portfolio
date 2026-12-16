import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/container";

type SectionProps = React.ComponentProps<"section"> & {
  /** Adds a hairline divider above the section. */
  bordered?: boolean;
  /**
   * Vertical padding. "default" for normal sections; "slim" for a thin
   * call-to-action band that sits between sections (DiscussCta, Apply).
   */
  spacing?: "default" | "slim";
};

/** A vertically padded page section. Give it `aria-labelledby` when it has a heading. */
export function Section({
  className,
  children,
  bordered = false,
  spacing = "default",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        spacing === "slim" ? "py-10 sm:py-14" : "py-12 sm:py-16 md:py-24",
        bordered && "border-t border-border",
        className,
      )}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}
