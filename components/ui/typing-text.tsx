"use client";

import {
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
} from "react";
import { cn } from "@/lib/utils";

type TypingTextProps<T extends ElementType = "span"> = {
  text: string;
  as?: T;
  delay?: number;
  interval?: number;
  showCaret?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "children">;

export function TypingText<T extends ElementType = "span">({
  text,
  as,
  delay = 0,
  interval = 42,
  showCaret = true,
  className,
  ...rest
}: TypingTextProps<T>) {
  const Component = (as || "span") as ElementType;
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [typedCount, setTypedCount] = useState(() => text.length);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    const legacy = mediaQuery as MediaQueryList & {
      addListener?: (cb: (event: MediaQueryListEvent) => void) => void;
      removeListener?: (cb: (event: MediaQueryListEvent) => void) => void;
    };
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handler);
    } else {
      legacy.addListener?.(handler);
    }
    return () => {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handler);
      } else {
        legacy.removeListener?.(handler);
      }
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const resetFrame = window.requestAnimationFrame(() => setTypedCount(0));
    if (text.length === 0) {
      return () => {
        window.cancelAnimationFrame(resetFrame);
      };
    }

    let typingTimeout: number | undefined;

    const type = (index: number) => {
      setTypedCount(Math.min(index, text.length));
      if (index >= text.length) return;
      typingTimeout = window.setTimeout(() => type(index + 1), interval);
    };

    const startTimeout = window.setTimeout(() => type(1), delay);

    return () => {
      window.cancelAnimationFrame(resetFrame);
      window.clearTimeout(startTimeout);
      if (typingTimeout !== undefined) {
        window.clearTimeout(typingTimeout);
      }
    };
  }, [text, delay, interval, prefersReducedMotion]);

  useEffect(() => {
    if (!prefersReducedMotion) return;
    const frame = window.requestAnimationFrame(() =>
      setTypedCount(text.length),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [prefersReducedMotion, text]);

  const visible = prefersReducedMotion
    ? text
    : text.slice(0, Math.min(typedCount, text.length));

  return (
    <Component
      className={cn(
        "typing-text",
        !showCaret && "typing-text--no-caret",
        className,
      )}
      aria-live="polite"
      aria-label={text}
      {...rest}
    >
      <span className="typing-text__text">{visible}</span>
      {showCaret && <span className="typing-text__caret" aria-hidden="true" />}
    </Component>
  );
}
