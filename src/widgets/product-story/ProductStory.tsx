"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BrandLogo, DisplayHeading, Accent } from "@/shared/ui";
import {
  PhotoOpenButton,
  ProductMediaProvider,
  useProductMedia,
} from "@/features/product-media";
import { ContentTabs } from "@/features/product-content";
import type { GalleryPhoto } from "@/features/photo-gallery";
import type { Product, ProductContentBlock } from "@/shared/types/product";
import styles from "./ProductStory.module.css";

type Labels = {
  previous: string;
  next: string;
  adjacentLabel: string;
  openPhoto: string;
  blocks: string;
  home: string;
  orderCta: string;
};

type Props = {
  product: Product;
  labels: Labels;
  photos: GalleryPhoto[];
  prev: Product;
  next: Product;
  video?: {
    title: string;
    src: string;
    poster?: string;
    description?: string;
    productHref?: string;
    productLabel?: string;
  };
};

function collectBlockImages(blocks: ProductContentBlock[] | undefined): GalleryPhoto[] {
  if (!blocks?.length) return [];
  const out: GalleryPhoto[] = [];
  for (const block of blocks) {
    if (block.image?.src) {
      out.push({
        src: block.image.src,
        srcSet: block.image.srcset?.join(", "),
        full: block.image.src,
        alt: block.image.alt,
        angle: block.title,
      });
    }
    for (const img of block.images ?? []) {
      if (!img.src) continue;
      out.push({
        src: img.src,
        srcSet: img.srcset?.join(", "),
        full: img.src,
        alt: img.alt,
        angle: block.title,
      });
    }
    if (block.video?.poster) {
      out.push({
        src: block.video.poster,
        full: block.video.poster,
        alt: block.title,
        angle: block.title,
      });
    }
  }
  return out;
}

function formatPrice(rubles: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(rubles);
}

/**
 * Product stage: photo + description column.
 * Description is only: title → content blocks → prev/next.
 */
export function ProductStory({ product, labels, photos, prev, next, video }: Props) {
  const blockImages = useMemo(() => collectBlockImages(product.blocks), [product.blocks]);
  const allPhotos = useMemo(() => [...photos, ...blockImages], [photos, blockImages]);

  return (
    <ProductMediaProvider photos={allPhotos} video={video}>
      <ProductStage
        product={product}
        labels={labels}
        photos={allPhotos}
        prev={prev}
        next={next}
      />
    </ProductMediaProvider>
  );
}

function ProductStage({
  product,
  labels,
  photos,
  prev,
  next,
}: {
  product: Product;
  labels: Labels;
  photos: GalleryPhoto[];
  prev: Product;
  next: Product;
}) {
  const { openGallery } = useProductMedia();

  const openImage = (image: { src: string; full?: string; alt?: string }) => {
    const key = image.full || image.src;
    const index = photos.findIndex(
      (p) => p.full === key || p.src === image.src || p.src === key || p.full === image.src,
    );
    if (index >= 0) {
      openGallery(index);
      return;
    }
    const byAlt = image.alt ? photos.findIndex((p) => p.alt === image.alt) : -1;
    openGallery(byAlt >= 0 ? byAlt : 0);
  };

  return (
    <section
      className={`${styles.product} ${product.imageSide === "right" ? styles.imageRight : styles.imageLeft}`}
      aria-labelledby={`title-${product.key}`}
    >
      <PhotoOpenButton
        index={0}
        label={`${labels.openPhoto}. ${product.angles[0]}`}
        className={styles.mainPhoto}
      >
        <img
          src={photos[0]?.src}
          srcSet={photos[0]?.srcSet}
          sizes="(max-width:760px) 100vw,min(50vw,100svh)"
          alt={photos[0]?.alt}
          className={styles.mainImg}
          fetchPriority="high"
        />
        <span className={styles.expand} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15" />
          </svg>
        </span>
      </PhotoOpenButton>

      <div className={styles.story}>
        <div className={styles.storyHead}>
          <DisplayHeading level={2} id={`title-${product.key}`} className={styles.storyTitle}>
            {product.title[0]} <br />
            <Accent>{product.title[1]}</Accent>
          </DisplayHeading>
          <BrandLogo href="/" label={labels.home} className={styles.brand} />
        </div>

        <div className={styles.priceRow}>
          {product.price != null && (
            <div className={styles.price}>
              <span className={styles.priceLabel}>Цена</span>
              <span className={styles.priceValue}>
                {formatPrice(product.price)}
                <span className={styles.priceCurrency} aria-hidden="true">
                  ₽
                </span>
              </span>
            </div>
          )}
          <Link href={`/contacts?product=${product.slug}`} className={styles.orderLink}>
            {labels.orderCta}
          </Link>
        </div>

        <div className={styles.blocks}>
          {product.blocks?.length ? (
            <ContentTabs
              blocks={product.blocks}
              label={labels.blocks}
              onImageOpen={openImage}
            />
          ) : null}
        </div>

        <nav className={styles.adjacent} aria-label={labels.adjacentLabel}>
          <Link href={`/products/${prev.slug}`}>
            <span className={styles.adjacentLabel}>{labels.previous}</span>
            {prev.title.join(" ")}
          </Link>
          <Link href={`/products/${next.slug}`}>
            <span className={styles.adjacentLabel}>{labels.next}</span>
            {next.title.join(" ")}
          </Link>
        </nav>
      </div>
    </section>
  );
}
