import Image from "next/image";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

type Ring = {
  /** Logo files in public/images/tech/, without ".svg". */
  logos: { slug: string; name: string }[];
  /** Ring inset from the outer edge, as a % of the box. */
  inset: string;
  /** Seconds for one full turn. */
  duration: number;
  /** Spin the other way, so neighbouring rings counter-rotate. */
  reverse?: boolean;
};

const rings: Ring[] = [
  {
    inset: "27%",
    duration: 40,
    logos: [
      { slug: "react", name: "React" },
      { slug: "next-js", name: "Next.js" },
      { slug: "typescript", name: "TypeScript" },
      { slug: "node-js", name: "Node.js" },
    ],
  },
  {
    inset: "14%",
    duration: 60,
    reverse: true,
    logos: [
      { slug: "python", name: "Python" },
      { slug: "javascript", name: "JavaScript" },
      { slug: "aws", name: "AWS" },
      { slug: "vue-js", name: "Vue.js" },
      { slug: "nestjs", name: "NestJS" },
      { slug: "golang", name: "Go" },
    ],
  },
  {
    inset: "1%",
    duration: 80,
    logos: [
      { slug: "angular", name: "Angular" },
      { slug: "django", name: "Django" },
      { slug: "java", name: "Java" },
      { slug: "kotlin", name: "Kotlin" },
      { slug: "google-cloud", name: "Google Cloud" },
      { slug: "microsoft-azure", name: "Microsoft Azure" },
      { slug: "php", name: "PHP" },
      { slug: "dot-net", name: ".NET" },
    ],
  },
];

const allNames = rings.flatMap((ring) => ring.logos.map((logo) => logo.name));

/**
 * Community hero visual: the Syntior mark at the centre, with three rings of
 * the technologies members work with turning slowly around it (pure CSS, see
 * `.orbit` in globals.css; still with reduced motion). The logos stay upright
 * because each one counter-rotates at its ring's speed.
 */
export function TechOrbit() {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <div
        role="img"
        aria-label={`Technologies you can work with in the community: ${allNames.join(", ")}.`}
        className="relative aspect-square w-full"
      >
        {/* Soft glow behind the centre, in the page's sky blue. */}
        <div
          aria-hidden="true"
          className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,#ffffff,transparent)]"
        />

        {rings.map((ring) => (
          <div
            key={ring.inset}
            aria-hidden="true"
            className="orbit absolute rounded-full border border-dashed border-primary/25"
            style={
              {
                inset: ring.inset,
                "--orbit-duration": `${ring.duration}s`,
                animationDirection: ring.reverse ? "reverse" : "normal",
              } as React.CSSProperties
            }
          >
            {ring.logos.map((logo, index) => {
              const angle = (index / ring.logos.length) * 2 * Math.PI - Math.PI / 2;
              return (
                <div
                  key={logo.slug}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${50 + 50 * Math.cos(angle)}%`,
                    top: `${50 + 50 * Math.sin(angle)}%`,
                  }}
                >
                  {/* Counter-rotates against the ring, so the logo stays upright. */}
                  <div
                    className="orbit grid size-11 place-items-center rounded-2xl bg-card shadow-[0_8px_24px_-10px] shadow-foreground/25 ring-1 ring-border sm:size-14"
                    style={
                      {
                        "--orbit-duration": `${ring.duration}s`,
                        animationDirection: ring.reverse ? "normal" : "reverse",
                      } as React.CSSProperties
                    }
                  >
                    <Image
                      src={`/images/tech/${logo.slug}.svg`}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className="size-6 sm:size-7"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Centre: the Syntior mark. */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl bg-card shadow-[0_10px_40px_-12px] shadow-primary/40 ring-1 ring-border sm:size-28"
        >
          <LogoMark className="size-12 sm:size-14" />
        </div>
      </div>

      {/* Same promise the photo carried, as a card under the orbit. */}
      <div className="mx-auto mt-10 flex w-fit items-center gap-3 rounded-xl bg-card px-4 py-3 shadow-lg ring-1 ring-border sm:mt-12">
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"
        >
          <Check className="size-4" strokeWidth={3} />
        </span>
        <p className="font-brand text-sm font-medium sm:text-base">
          Your work, reviewed by experienced developers
        </p>
      </div>
    </div>
  );
}
