export type ProjectStatus = "Community Project" | "Client Project" | "Product";

export type Project = {
  slug: string;
  name: string;
  /** One line. */
  description: string;
  stack: string[];
  status: ProjectStatus;
  /** Repository or case-study URL. Omit while there is nothing to link to. */
  href?: string;
  /** Label for the link, e.g. "View repository". */
  hrefLabel?: string;
  /**
   * Cover image path under /public, shown at 16:10 (1280×800 recommended).
   * Omit to show a stand-in frame instead.
   */
  image?: string;
  /** Alt text describing the cover. Required whenever `image` is set. */
  imageAlt?: string;
  /**
   * True for stand-in cards. Placeholders are always rendered with a visible
   * "Placeholder" marker so nobody mistakes them for real work.
   */
  placeholder?: boolean;
};

/**
 * PLACEHOLDER CONTENT
 *
 * The last entry (Product) is a stand-in that shows the layout for that
 * status type. Replace it with a real product when one starts, and delete
 * `placeholder: true` when you do.
 */
export const projects: Project[] = [
  {
    slug: "log2base2",
    name: "Log2Base2",
    description:
      "A visual learning platform for programming, data structures and algorithms, used by 700,000+ learners.",
    stack: [],
    status: "Client Project",
    href: "https://log2base2.com/",
    hrefLabel: "Visit website",
    image: "/images/projects/log2base2.webp",
    imageAlt:
      "The Log2Base2 home page: the headline “Grow your programming skills through visualization”, a Join for free button, and an animated Fibonacci recursion tree.",
  },
  {
    slug: "memberstack",
    name: "Memberstack",
    description:
      "Authentication, payments and gated content that drop into an existing website to power membership sites.",
    stack: [],
    status: "Client Project",
    href: "https://www.memberstack.com/",
    hrefLabel: "Visit website",
    image: "/images/projects/memberstack.webp",
    imageAlt:
      "The Memberstack home page: the headline “Launch your membership site this weekend” with Start building free and See pricing buttons.",
  },
  {
    slug: "feedspace",
    name: "Feedspace",
    description:
      "An AI-native platform to collect text, audio and video testimonials, import reviews, and show them everywhere.",
    stack: [],
    status: "Client Project",
    href: "https://feedspace.io/",
    hrefLabel: "Visit website",
    image: "/images/projects/feedspace.webp",
    imageAlt:
      "The Feedspace home page: the headline “Collect Testimonials. Import Reviews. Show Them Everywhere.” above a preview of the Feedspace app.",
  },
  {
    slug: "placeholder-product",
    name: "Product",
    description:
      "Stand-in for a product that Syntior builds, owns and runs.",
    stack: ["Next.js", "Prisma", "Vercel"],
    status: "Product",
    placeholder: true,
  },
];

export const projectStatuses: { status: ProjectStatus; meaning: string }[] = [
  {
    status: "Community Project",
    meaning: "Built in the open by contributors from Syntior Community.",
  },
  {
    status: "Client Project",
    meaning: "Delivered for an outside client, to production standards.",
  },
  {
    status: "Product",
    meaning: "Owned and run by Syntior, and grown over time.",
  },
];
