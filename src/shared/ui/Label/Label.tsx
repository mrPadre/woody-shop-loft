import styles from "./Label.module.css";
import { clsx } from "clsx";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Show leading hairline rule (default true) */
  withRule?: boolean;
};

export function Label({ children, className, withRule = true }: Props) {
  return (
    <p className={clsx(styles.label, withRule && styles.withRule, className)}>
      {children}
    </p>
  );
}
