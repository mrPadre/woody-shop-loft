import Image from "next/image";
import styles from "./PhotoFrame.module.css";
import { clsx } from "clsx";
import { ExpandButton } from "@/shared/ui/ExpandButton";

type Props = {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  /** object-position override */
  objectPosition?: string;
  expandLabel?: string;
  onExpand?: () => void;
  /** wrap content link (room hero) */
  href?: string;
  caption?: string;
  priority?: boolean;
  /** nested expand inside a parent button → render span */
  expandAs?: "button" | "span";
  /** height mode from reference (closeup strip) */
  variant?: "cover" | "closeup";
  imgClassName?: string;
};

export function PhotoFrame({
  src,
  srcSet,
  sizes,
  alt,
  className,
  objectPosition,
  expandLabel,
  onExpand,
  href,
  caption,
  priority,
  expandAs = "button",
  variant = "cover",
  imgClassName,
}: Props) {
  const img = (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      className={clsx(styles.img, imgClassName)}
      style={objectPosition ? { objectPosition } : undefined}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  );

  return (
    <div
      className={clsx(styles.photo, variant === "closeup" && styles.closeup, className)}
    >
      {href ? (
        <a href={href} className={styles.link} aria-label={caption || alt}>
          {img}
          {caption && <span className={styles.caption}>{caption}</span>}
        </a>
      ) : (
        <>
          {img}
          {caption && <span className={styles.caption}>{caption}</span>}
        </>
      )}
      {expandLabel && (
        <ExpandButton
          as={expandAs}
          label={expandLabel}
          onClick={onExpand}
          className={styles.expand}
        />
      )}
    </div>
  );
}
