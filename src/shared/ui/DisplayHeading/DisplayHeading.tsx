import styles from "./DisplayHeading.module.css";
import { clsx } from "clsx";

type Props = {
  children: React.ReactNode;
  level?: 1 | 2;
  id?: string;
  className?: string;
};

/** Display serif heading (Folio). Compose lines / <em> in children to match reference. */
export function DisplayHeading({ children, level = 1, id, className }: Props) {
  const Tag = level === 1 ? "h1" : "h2";
  return (
    <Tag id={id} tabIndex={-1} className={clsx(styles.heading, level === 2 && styles.h2, className)}>
      {children}
    </Tag>
  );
}

export function Accent({ children }: { children: React.ReactNode }) {
  return <em className={styles.accent}>{children}</em>;
}

export { styles as displayHeadingStyles };
