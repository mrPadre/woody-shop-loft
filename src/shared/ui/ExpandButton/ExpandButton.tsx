import styles from "./ExpandButton.module.css";
import { clsx } from "clsx";

type Props = {
  className?: string;
  label: string;
  onClick?: () => void;
  /** render as span inside photo button (no nested button) */
  as?: "button" | "span";
};

export function ExpandButton({ className, label, onClick, as = "button" }: Props) {
  const icon = (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15" />
    </svg>
  );
  if (as === "span") {
    return (
      <span className={clsx(styles.expand, className)} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <button type="button" className={clsx(styles.expand, className)} aria-label={label} onClick={onClick}>
      {icon}
    </button>
  );
}
