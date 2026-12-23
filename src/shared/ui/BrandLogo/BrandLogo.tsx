import styles from "./BrandLogo.module.css";
import { clsx } from "clsx";

type Props = {
  className?: string;
  /** When provided, logo is a link (home) */
  href?: string;
  label?: string;
};

export function BrandLogo({ className, href, label = "WOODY SHOP" }: Props) {
  const content = (
    <>
      <svg aria-hidden="true" viewBox="0 0 46 30" className={styles.mark}>
        <path
          d="M2 3l10 24L22 3l10 24L42 3M9 3l10 24 6.5-15.6M29 3l6.5 15.6"
          strokeWidth="2.7"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        />
      </svg>
      WOODY SHOP
    </>
  );

  if (href) {
    return (
      <a className={clsx(styles.brand, className)} href={href} aria-label={label}>
        {content}
      </a>
    );
  }
  return <div className={clsx(styles.brand, className)}>{content}</div>;
}
