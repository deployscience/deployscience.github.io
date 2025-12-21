import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export default function Scrim({ children, className }: Props) {
  const composed = className ? `scrim ${className}` : "scrim";
  return <div className={composed}>{children}</div>;
}
