"use client";

import { useId, useRef, useState } from "react";
import { clsx } from "clsx";
import type { ProductContentBlock } from "@/shared/types/product";
import { renderMarkdown } from "@/shared/lib/markdown";
import { groupGallery } from "./groupGallery";
import styles from "./ContentTabs.module.css";

export type BlockImageClick = (image: {
  src: string;
  srcSet?: string;
  alt: string;
  full?: string;
}) => void;

type Props = {
  blocks: ProductContentBlock[];
  /** accessible name for the tablist */
  label: string;
  className?: string;
  /** open image in site lightbox */
  onImageOpen?: BlockImageClick;
};

/**
 * Description blocks as tabs. All panels stay in the DOM (SEO).
 * Active panel is exactly the section height — no page scroll for split/media.
 */
export function ContentTabs({ blocks, label, className, onImageOpen }: Props) {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const tabs = blocks.filter((block) =>
    block.type !== "gallery" || block.images?.some((image) => image.src)
  );
  if (!tabs.length) return null;

  const safeIndex = Math.min(active, tabs.length - 1);

  return (
    <div className={clsx(styles.wrap, className)}>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {tabs.map((block, i) => (
          <button
            key={block.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={i === safeIndex}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === safeIndex ? 0 : -1}
            className={clsx(styles.tab, i === safeIndex && styles.tabActive)}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              const next = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
              setActive(next);
              document.getElementById(`${baseId}-tab-${next}`)?.focus();
            }}
          >
            {block.title}
          </button>
        ))}
      </div>

      <div className={styles.panels}>
        {tabs.map((block, i) => {
          const selected = i === safeIndex;
          return (
            <div
              key={block.id}
              role="tabpanel"
              id={`${baseId}-panel-${i}`}
              aria-labelledby={`${baseId}-tab-${i}`}
              aria-hidden={!selected}
              inert={!selected}
              className={styles.panel}
              data-active={selected ? "true" : "false"}
            >
              <BlockBody block={block} onImageOpen={onImageOpen} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ZoomableImage({
  src,
  srcSet,
  sizes,
  alt,
  className,
  onImageOpen,
}: {
  src: string;
  srcSet?: string[];
  sizes?: string;
  alt: string;
  className: string;
  onImageOpen?: BlockImageClick;
}) {
  const img = (
    <img
      src={src}
      srcSet={srcSet?.join(", ")}
      sizes={sizes}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );

  if (!onImageOpen) {
    return <div className={styles.imgShell}>{img}</div>;
  }

  return (
    <button
      type="button"
      className={styles.imgBtn}
      onClick={() =>
        onImageOpen({
          src,
          srcSet: srcSet?.join(", "),
          alt,
          full: src,
        })
      }
      aria-label={alt ? `Увеличить: ${alt}` : "Увеличить фото"}
    >
      {img}
    </button>
  );
}

function BlockBody({
  block,
  onImageOpen,
}: {
  block: ProductContentBlock;
  onImageOpen?: BlockImageClick;
}) {
  if (block.type === "markdown") {
    return <div className={styles.markdown}>{renderMarkdown(block.markdown ?? "")}</div>;
  }

  if (block.type === "split") {
    return (
      <div className={styles.split}>
        <div className={styles.splitMedia}>
          {block.image && (
            <ZoomableImage
              src={block.image.src}
              srcSet={block.image.srcset}
              sizes={block.image.sizes ?? "(max-width:760px) 92vw, 28vw"}
              alt={block.image.alt}
              className={styles.splitImg}
              onImageOpen={onImageOpen}
            />
          )}
        </div>
        <div className={styles.splitText}>{renderMarkdown(block.markdown ?? "")}</div>
      </div>
    );
  }

  if (block.type === "gallery") {
    const groups = groupGallery((block.images ?? []).filter((image) => image.src));
    return (
      <div className={styles.gallery}>
        {groups.map((group, index) => (
          <div className={styles.galleryGrid} key={index} data-count={group.length}>
            {group.map((img, i) => (
              <figure key={`${i}-${img.src}`} className={styles.galleryItem}>
                <ZoomableImage
                  src={img.src}
                  srcSet={img.srcset}
                  sizes={`auto, ${img.sizes ?? "(max-width: 760px) 94vw, 40vw"}`}
                  alt={img.alt}
                  className={styles.galleryImg}
                  onImageOpen={onImageOpen}
                />
              </figure>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.videoWrap}>
      <HoverVideo
        src={block.video?.src ?? ""}
        poster={block.video?.poster}
        title={block.video?.title ?? block.title}
      />
    </div>
  );
}

function HoverVideo({
  src,
  poster,
  title,
}: {
  src: string;
  poster?: string;
  title: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);

  const play = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    void el.play().catch(() => {});
  };
  const pause = () => {
    const el = ref.current;
    if (!el) return;
    el.pause();
  };

  return (
    <div
      className={styles.video}
      onMouseEnter={play}
      onMouseLeave={pause}
      onFocus={play}
      onBlur={pause}
    >
      <video
        ref={ref}
        className={styles.videoEl}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={title}
        tabIndex={0}
      />
      <span className={styles.videoHint} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28">
          <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" stroke="none" />
        </svg>
      </span>
    </div>
  );
}
