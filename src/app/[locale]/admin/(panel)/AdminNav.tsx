"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import styles from "../admin.module.css";

const items = [
  {
    href: "/admin",
    label: "Обзор",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <rect x="4" y="4" width="7" height="7" />
        <rect x="13" y="4" width="7" height="7" />
        <rect x="4" y="13" width="7" height="7" />
        <rect x="13" y="13" width="7" height="7" />
      </svg>
    ),
  },
  {
    href: "/admin/products",
    label: "Товары",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7z" />
        <path d="M4 8.5 12 13l8-4.5M12 13v7" />
      </svg>
    ),
  },
  {
    href: "/admin/categories",
    label: "Категории",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M5 7h14M5 12h14M5 17h9" />
      </svg>
    ),
  },
  {
    href: "/admin/contacts",
    label: "Заявки",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M5 6h14v9H8l-3 3V6z" />
      </svg>
    ),
  },
  {
    href: "/admin/settings",
    label: "Настройки",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
      </svg>
    ),
  },
];

export function AdminNav({ label }: { label: string }) {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label={label}>
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin" || pathname.endsWith("/admin")
            : pathname.includes(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(styles.navLink, active && styles.navLinkActive)}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
      <Link href="/" className={clsx(styles.navLink, styles.navLinkGhost)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M10 6 4 12l6 6M4 12h16" />
        </svg>
        На сайт
      </Link>
    </nav>
  );
}
