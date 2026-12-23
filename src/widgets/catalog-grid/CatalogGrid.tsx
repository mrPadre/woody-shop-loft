import { getTranslations } from "next-intl/server";
import { DisplayHeading, Accent, ProductTile } from "@/shared/ui";
import type { Product } from "@/shared/types/product";
import styles from "./CatalogGrid.module.css";

type Props = {
  products: Product[];
  /** catalog section id for in-page anchor */
  id?: string;
  hidden?: boolean;
};

export async function CatalogGrid({ products, id, hidden }: Props) {
  const t = await getTranslations("Catalog");

  return (
    <section className={styles.catalog} aria-labelledby="collection" id={id} hidden={hidden}>

      <div className={styles.head}>
        <DisplayHeading level={2} id="collection" className={styles.title}>
          {t("title")} <Accent>{t("titleAccent")}</Accent>
        </DisplayHeading>
        <p className={styles.regionNote}>{t("regionNote")}</p>
      </div>

      <nav className={styles.tiles} aria-label={t("navLabel")}>
        {products.map((product, index) => (
          <ProductTile
            key={product.key}
            product={product}
            className={styles.tile}
            priority={index === 0}
            featured={index === 0}
          />
        ))}
      </nav>
    </section>
  );
}
