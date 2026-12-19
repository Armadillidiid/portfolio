import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { icons } from "@/components/icons";
import { SITE } from "@/lib/site";

type NavItem = {
  label: string;
  to: string;
};

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: "ABOUT", to: "/" },
  { label: "BLOG", to: "/blog" },
  { label: "SPEAKING", to: "/speaking" },
] as const;

type HeaderProps = {
  pathname: string;
};

function isNavActive(pathname: string, to: string) {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (to === "/") return normalized === "/";
  return normalized === to || normalized.startsWith(`${to}/`);
}

export function Header({ pathname }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-background border-b border-border top-0 z-50">
      <nav
        aria-label="Primary"
        className="flex justify-between items-center w-full max-w-[1100px] mx-auto px-4 py-4 md:px-8"
      >
        <Link
          to="/"
          className="font-bold text-primary tracking-tight"
          aria-label="Emmanuel Isenah — Home"
        >
          Emmanuel Isenah
        </Link>

        <div className="hidden md:flex gap-8 items-center">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-sm uppercase tracking-widest transition-colors pb-1 border-b-2",
                  active
                    ? "text-secondary border-primary"
                    : "text-muted-foreground border-transparent hover:text-secondary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            <a
              href={SITE.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-secondary transition-colors"
              aria-label="GitHub"
            >
              {icons.github({ className: "size-4" })}
            </a>
            <a
              href={SITE.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-secondary transition-colors"
              aria-label="LinkedIn"
            >
              {icons.linkedIn({ className: "size-4" })}
            </a>
            <a
              href={SITE.social.x}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-secondary transition-colors"
              aria-label="X"
            >
              {icons.twitter({ className: "size-4" })}
            </a>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="w-px h-5 bg-border" />
            <ThemeToggle />
          </div>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="gap-0 p-0">
              <SheetHeader className="border-b border-border p-6 text-left">
                <SheetTitle className="text-secondary text-xs font-bold uppercase tracking-widest">
                  Navigation
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation and theme toggle.
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col divide-y divide-border px-6">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(pathname, item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between py-4 text-sm uppercase tracking-widest transition-colors",
                        active ? "text-secondary" : "text-muted-foreground hover:text-secondary",
                      )}
                    >
                      {item.label}
                      <ChevronRight
                        aria-hidden="true"
                        className={cn("size-4", active ? "text-primary" : "text-border")}
                      />
                    </Link>
                  );
                })}
              </nav>
              <SheetFooter className="mt-auto border-t border-border p-6">
                <ThemeToggle showLabel />
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
