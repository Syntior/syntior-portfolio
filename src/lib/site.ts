/**
 * Central site configuration. Anything that appears in more than one place
 * (header, footer, metadata, sitemap, contact page) lives here.
 *
 * Values that differ per deployment are read from environment variables so
 * they can be set in Vercel without a code change. See `.env.example`.
 */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  // Vercel exposes the production domain (without protocol) at build time.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

type ExternalLink = { label: string; href: string };

export type SocialLabel = "LinkedIn" | "X" | "Facebook" | "Instagram" | "Discord";
export type SocialLink = ExternalLink & { label: SocialLabel };

/**
 * Syntior's social profiles. Paste each full profile URL here; an empty one is
 * simply not shown. The NEXT_PUBLIC_* variables, when set, take precedence.
 */
const socialProfiles: Record<SocialLabel, string> = {
  LinkedIn: "https://www.linkedin.com/company/syntior/",
  X: "https://x.com/Syntior",
  Facebook: "https://www.facebook.com/syntiior/",
  Instagram: "https://www.instagram.com/syntiors/",
  Discord: "",
};

/** Social profiles with a URL configured, in display order. */
function resolveSocials(): SocialLink[] {
  // `||` so a blank value in .env counts as "not set".
  const candidates: SocialLink[] = [
    { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL || socialProfiles.LinkedIn },
    { label: "X", href: process.env.NEXT_PUBLIC_X_URL || socialProfiles.X },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL || socialProfiles.Facebook },
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || socialProfiles.Instagram },
    { label: "Discord", href: process.env.NEXT_PUBLIC_DISCORD_URL || socialProfiles.Discord },
  ];
  return candidates.filter((social) => social.href.length > 0);
}

/** Syntior's professional mailboxes on syntior.com. */
const emails = {
  /** General questions and new projects. */
  info: "info@syntior.com",
  /** Help for existing clients. */
  support: "support@syntior.com",
  /** Job applications and CVs. */
  careers: "careers@syntior.com",
  /** The developer community and join applications. */
  community: "community@syntior.com",
} as const;

export const site = {
  name: "Syntior",
  tagline: "Building software, and the developers behind it — one project at a time.",
  /**
   * One-line summary used in the hero. Company copy only: everything about the
   * community lives under /community (see `community` below).
   */
  vision:
    "Syntior is a software company. We build software for our clients, and products of our own, to production standards.",
  description:
    "Syntior is a software company. We build web applications and products for our clients and for ourselves, to production standards.",
  url: resolveSiteUrl(),

  /**
   * Syntior's developer community. It is part of the company and has its
   * own section of the site under /community.
   */
  community: {
    name: "Syntior Community",
  },
  locale: "en_US",

  github: {
    org: "Syntior",
    url: "https://github.com/Syntior",
    /** This website's own repository. */
    repo: "https://github.com/Syntior/instack-portfolio",
  },

  /** Main public address: footer, contact page, error messages, structured data. */
  email: emails.info,
  /** Every Syntior mailbox, by what it is for. */
  emails,

  /** Business phone: `display` is what visitors read, `href` is what their phone dials. */
  phone: {
    display: "+92 317 3182668",
    href: "tel:+923173182668",
  },

  /**
   * Syntior's offices, in display order (Germany first). Shown in the footer
   * and on the Contact page, and used in the search-engine data.
   */
  offices: [
    {
      country: "Germany",
      countryCode: "DE",
      phone: { display: "+49 163 6862326", href: "tel:+491636862326" },
      street: "Am Borsigturm 35",
      area: "",
      postalCode: "13509",
      city: "Berlin-Reinickendorf",
    },
    {
      country: "Pakistan",
      countryCode: "PK",
      phone: { display: "+92 317 3182668", href: "tel:+923173182668" },
      street: "Jami Commercial",
      area: "DHA Phase 7",
      postalCode: "",
      city: "Karachi",
    },
  ],

  socials: resolveSocials(),
} as const;

export type Office = (typeof site.offices)[number];

/** The line after the street: "13509 Berlin-Reinickendorf" or "DHA Phase 7, Karachi". */
export function officeLocality(office: Office): string {
  const town = [office.postalCode, office.city].filter(Boolean).join(" ");
  return [office.area, town].filter(Boolean).join(", ");
}

/** An office's address on one line, e.g. "Am Borsigturm 35, 13509 Berlin-Reinickendorf". */
export function officeAddress(office: Office): string {
  return `${office.street}, ${officeLocality(office)}`;
}

/** How to reach us when a form fails, for error messages. */
export const reachUs = `email us at ${site.email}`;

export type NavItem = { href: string; label: string };

/**
 * Where every "Join community" button leads, and the link to share with
 * students: the Community page with the application form open. (/join and the
 * older /community#join lead here too.)
 */
export const joinHref = "/community/join";

/** Primary navigation. "Contact us" is rendered separately as the header CTA. */
export const primaryNav: NavItem[] = [
  { href: "/services", label: "Services" },
  { href: "/technologies", label: "Technologies" },
  { href: "/about", label: "About" },
  { href: "/careers", label: "Careers" },
  { href: "/updates", label: "Blog" },
  { href: "/community", label: "Community" },
];

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/services", label: "Services" },
      { href: "/technologies", label: "Technologies" },
      { href: "/projects", label: "Projects" },
      { href: "/careers", label: "Careers" },
      { href: "/updates", label: "Blog" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/community", label: site.community.name },
      { href: joinHref, label: "Join the community" },
      { href: "/community/how-it-works", label: "How it works" },
      { href: "/community/terms", label: "Community terms" },
    ],
  },
];

/**
 * Every indexable route, used by the sitemap. Kept next to the nav so a new
 * page is hard to forget.
 */
export const routes: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/technologies", priority: 0.8 },
  { path: "/projects", priority: 0.8 },
  { path: "/about", priority: 0.8 },
  { path: "/careers", priority: 0.6 },
  { path: "/contact", priority: 0.7 },
  { path: "/updates", priority: 0.5 },
  { path: "/community", priority: 0.7 },
  { path: "/community/how-it-works", priority: 0.6 },
  { path: "/community/terms", priority: 0.3 },
  { path: "/cookies", priority: 0.2 },
];
