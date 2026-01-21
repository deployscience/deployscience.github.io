"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Route } from "next";

type NavItem = {
  label: string;
  href: string;
  external?: boolean;
};

const navItems: NavItem[] = [
  { label: "home", href: "/" },
  { label: "publications", href: "/publications" },
  {
    label: "contact",
    href: "https://www.linkedin.com/company/deployscience/",
    external: true,
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 640px)");
    const updateState = () => {
      if (mediaQuery.matches) {
        setScrolled(true);
      } else {
        setScrolled(window.scrollY > 12);
      }
    };
    const handleScroll = () => {
      if (mediaQuery.matches) return;
      setScrolled(window.scrollY > 12);
    };
    const handleChange = () => updateState();

    updateState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
    } else {
      mediaQuery.addListener?.(handleChange);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleChange);
      } else {
        mediaQuery.removeListener?.(handleChange);
      }
    };
  }, []);

  return (
    <nav className="bottom-nav" aria-label="primary">
      <div
        className={
          scrolled
            ? "bottom-nav__inner bottom-nav__inner--scrolled"
            : "bottom-nav__inner"
        }
      >
        {navItems.map((item) => {
          const isInternal = item.href.startsWith("/");
          const isPublications =
            isInternal &&
            item.href === "/publications" &&
            pathname?.startsWith("/publications");
          const isHome = isInternal && item.href === "/" && pathname === "/";
          const isActive = isHome || isPublications;
          const className = isActive
            ? "bottom-nav__link bottom-nav__link--active"
            : "bottom-nav__link";

          if (item.external) {
            return (
              <a
                key={item.href}
                href={item.href}
                className={className}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
              </a>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href as Route}
              className={className}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
