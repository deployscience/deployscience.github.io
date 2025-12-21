"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

type NavItem = {
  label: string;
  href: Route;
};

const baseItems: NavItem[] = [
  { label: "home", href: "/" },
  { label: "contact", href: "https://www.linkedin.com/company/deployscience/" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const showPublications =
    process.env.NEXT_PUBLIC_SHOW_PUBLICATIONS === "true";

  const items = useMemo<NavItem[]>(() => {
    if (!showPublications) return baseItems;
    return [
      { label: "home", href: "/" },
      { label: "publications", href: "/publications" as Route },
    ];
  }, [showPublications]);

  return (
    <nav className="bottom-nav" aria-label="primary">
      <div className="bottom-nav__inner">
        {items.map((item) => {
            const isActive =
              (item.href === "/" && pathname === "/") ||
              (item.href === "/publications" &&
                pathname?.startsWith("/publications"));
          const className = isActive
            ? "bottom-nav__link bottom-nav__link--active"
            : "bottom-nav__link";
          const props =
            item.href.startsWith("http") ?
                { target: "_blank", rel: "noopener noreferrer" } : {};
          return (
            <Link
              key={item.href}
              href={item.href}
              className={className}
              aria-current={isActive ? "page" : undefined}
              {...props}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
