import type { Metadata } from "next";

/** The team's private area. Never indexed; every page checks the login itself. */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Syntior Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
