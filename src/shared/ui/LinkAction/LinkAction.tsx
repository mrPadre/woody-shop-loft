import Link from "next/link";
import styles from "./LinkAction.module.css";
import { clsx } from "clsx";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  icon?: "play" | "grid" | "none";
};

const icons = {
  play: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path d="M10 8l6 4-6 4z" fill="currentColor" strokeWidth=".8" />
    </svg>
  ),
  grid: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
    </svg>
  ),
  none: null,
};

export function LinkAction({ href, children, className, ariaLabel, icon = "none" }: Props) {
  return (
    <Link href={href} className={clsx(styles.action, className)} aria-label={ariaLabel}>
      {icons[icon]}
      {children}
    </Link>
  );
}
