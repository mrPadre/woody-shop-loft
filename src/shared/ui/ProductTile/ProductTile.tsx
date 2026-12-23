import Link from "next/link";
import styles from "./ProductTile.module.css";
import { clsx } from "clsx";
import type { Product } from "@/shared/types/product";

type Props = {
  product: Product;
  className?: string;
  sizes?: string;
  priority?: boolean;
  featured?: boolean;
};

export function ProductTile({ product, className, sizes, priority, featured }: Props) {
  const price =
    product.price != null
      ? new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(product.price)
      : null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className={clsx(styles.tile, featured && styles.featured, className)}
      data-key={product.key}
    >
      <img
        src={product.images.srcset[1]?.split(" ")[0] ?? product.images.thumb}
        srcSet={product.images.srcset.join(", ")}
        sizes={sizes ?? "(max-width:760px) 92vw, 32vw"}
        alt=""
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={styles.img}
      />
      <span className={styles.scrim} aria-hidden="true" />
      <span className={styles.caption}>
        <span className={styles.title}>{product.title.join(" ")}</span>
        {price && (
          <span className={styles.price}>
            {price}
            <span className={styles.currency}>₽</span>
          </span>
        )}
      </span>
    </Link>
  );
}
