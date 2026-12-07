"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import {
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  Cpu,
  Database,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/actions/admin";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  /** Custom "is this the current page" check, when the href prefix is not enough. */
  match?: (pathname: string) => boolean;
};
type NavGroup = { title?: string; items: NavItem[] };

type AdminShellProps = {
  admin: { name: string; email: string };
  newApplications: number;
  newMessages: number;
  /** One sidebar link per message source, with its unread count. */
  messageSources: { value: string; label: string; newCount: number }[];
  children: React.ReactNode;
};

const sourceIcons: Record<string, LucideIcon> = {
  contact: Mail,
  technology: Cpu,
  service: BriefcaseBusiness,
  chat: MessageCircle,
  consultation: CalendarCheck,
};

/** "All messages" covers the list and every single message, but not the source pages. */
const isAllMessages = (pathname: string) =>
  pathname === "/admin/messages" ||
  (pathname.startsWith("/admin/messages/") && !pathname.startsWith("/admin/messages/source/"));

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  const { href } = item;
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Sidebar links, grouped like an admin console. */
function SidebarNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="space-y-6 py-4 pr-3">
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title ? (
            <p className="mb-1 px-6 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {group.title}
            </p>
          ) : null}
          <ul role="list" className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-r-full py-2.5 pr-4 pl-6 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-foreground/80 hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    <item.icon aria-hidden="true" className="size-5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                        {item.badge}
                        <span className="sr-only"> new</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * The admin console frame: top bar (search, notifications, profile) and a
 * left sidebar. Full screen; the public site's header and footer are hidden
 * on /admin (see PublicOnly).
 */
export function AdminShell({
  admin,
  newApplications,
  newMessages,
  messageSources,
  children,
}: AdminShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const logoutFormRef = useRef<HTMLFormElement>(null);
  const unread = newApplications + newMessages;

  const groups: NavGroup[] = [
    { items: [{ href: "/admin", label: "Home", icon: LayoutDashboard }] },
    {
      title: "Community",
      items: [{ href: "/admin/applications", label: "Applications", icon: Users, badge: newApplications }],
    },
    {
      title: "Clients",
      items: [
        {
          href: "/admin/messages",
          label: "All messages",
          icon: Inbox,
          badge: newMessages,
          match: isAllMessages,
        },
        ...messageSources.map((source) => ({
          href: `/admin/messages/source/${source.value}`,
          label: source.label,
          icon: sourceIcons[source.value] ?? Inbox,
          badge: source.newCount,
        })),
      ],
    },
    {
      title: "System",
      items: [
        { href: "/admin/database", label: "Database", icon: Database },
        { href: "/admin/account", label: "Account", icon: KeyRound },
      ],
    },
  ];

  const initial = admin.name.trim().charAt(0).toUpperCase() || "A";

  return (
    <div className="flex min-h-screen flex-col bg-secondary/60">
      {/* Top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-card px-3 sm:px-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMenuOpen(true)}
        >
          <Menu aria-hidden="true" />
          <span className="sr-only">Open admin menu</span>
        </Button>

        <Link href="/admin" className="flex shrink-0 items-center gap-2 rounded-md pr-2">
          <LogoMark className="size-8 sm:size-8" />
          <span className="font-logo text-xl font-semibold tracking-tight text-primary">Syntior</span>
          <span className="hidden text-xl text-muted-foreground sm:inline">Admin</span>
        </Link>

        <form action="/admin/search" role="search" className="mx-auto hidden w-full max-w-2xl md:block">
          <label htmlFor="admin-global-search" className="sr-only">
            Search applications and messages
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="admin-global-search"
              name="q"
              type="search"
              placeholder="Search applicants and client messages"
              className="h-11 w-full rounded-lg border border-transparent bg-secondary pr-4 pl-12 text-sm outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/30"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/admin/search"
            className="grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-secondary md:hidden"
          >
            <Search aria-hidden="true" className="size-5" />
            <span className="sr-only">Search</span>
          </Link>

          <Link
            href={newMessages > 0 ? "/admin/messages?status=new" : "/admin/applications?status=new"}
            className="relative grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
          >
            <Bell aria-hidden="true" className="size-5" />
            {unread > 0 ? (
              <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-bold text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            ) : null}
            <span className="sr-only">
              {unread > 0 ? `${unread} new items` : "No new items"}
            </span>
          </Link>

          <form ref={logoutFormRef} action={logoutAction} />
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="ml-1 grid size-9 place-items-center rounded-full bg-primary font-brand text-sm font-semibold text-primary-foreground ring-offset-2 hover:ring-2 hover:ring-primary/30"
              >
                {initial}
                <span className="sr-only">Account menu for {admin.name}</span>
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                className="z-50 w-64 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
              >
                <div className="px-3 py-2.5">
                  <p className="font-medium">{admin.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{admin.email}</p>
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
                <DropdownMenu.Item asChild>
                  <Link
                    href="/admin/account"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent"
                  >
                    <KeyRound aria-hidden="true" className="size-4 text-muted-foreground" />
                    Change password
                  </Link>
                </DropdownMenu.Item>
                {/* Submit from onSelect: the menu closes (and unmounts this item)
                    before a native click would reach a submit button. */}
                <DropdownMenu.Item
                  onSelect={() => logoutFormRef.current?.requestSubmit()}
                  className="flex w-full cursor-default items-center gap-2 rounded-md px-3 py-2 text-left text-sm outline-none data-[highlighted]:bg-accent"
                >
                  <LogOut aria-hidden="true" className="size-4 text-muted-foreground" />
                  Sign out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-border bg-card lg:block">
          <SidebarNav groups={groups} />
        </aside>

        {/* Sidebar (mobile) */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-72 p-0" showCloseButton>
            <SheetTitle className="border-b border-border px-6 py-4 font-logo text-lg text-primary">
              Syntior Admin
            </SheetTitle>
            <SheetDescription className="sr-only">Admin navigation</SheetDescription>
            <SidebarNav groups={groups} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
