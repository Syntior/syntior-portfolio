"use client";

import { usePathname } from "next/navigation";

/**
 * Renders its children on the public website only. The /admin panel has its
 * own full-screen layout, so the site header, footer, chat bubble and cookie
 * banner are hidden there.
 */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return children;
}
