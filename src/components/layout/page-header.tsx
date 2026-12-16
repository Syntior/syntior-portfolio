import { Container } from "@/components/layout/container";
import { Eyebrow, withBrandStop } from "@/components/layout/section-heading";
import { Reveal } from "@/components/motion/reveal";

type PageHeaderProps = {
  eyebrow: string;
  /** The page's single <h1>. */
  title: React.ReactNode;
  description: React.ReactNode;
  /** Optional extra content under the description, e.g. a stats strip. */
  children?: React.ReactNode;
};

/** Standard intro block for inner pages. Renders the page's only <h1>. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <header className="bg-hero border-b border-border">
      <Container className="py-12 sm:py-16 md:py-24">
        <Reveal immediate>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-4xl font-brand text-4xl leading-heading font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {withBrandStop(title)}
          </h1>
          <p className="mt-5 max-w-2xl font-brand text-lg leading-relaxed text-foreground/80 sm:text-xl">
            {description}
          </p>
          {children ? <div className="mt-10">{children}</div> : null}
        </Reveal>
      </Container>
    </header>
  );
}
