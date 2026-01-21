"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Header() {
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
    <header className={scrolled ? "site-header site-header--scrolled" : "site-header"}>
      <div className="site-header__inner">
        <Link href="/" className="brand" aria-label="deployscience labs home">
          <Image
            src="/images/logo.png"
            alt="deployscience labs mark"
            width={28}
            height={28}
            priority
          />
          <span>deployscience labs</span>
        </Link>
      </div>
    </header>
  );
}
