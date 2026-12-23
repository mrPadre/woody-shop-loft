"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import styles from "./PhotoGallery.module.css";

export type GalleryPhoto = {
  src: string;
  srcSet?: string;
  full: string;
  alt: string;
  angle: string;
};

type Props = {
  photos: GalleryPhoto[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
};

export function PhotoGallery({ photos, initialIndex = 0, open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Sync to the requested photo during render (not in effect) so the dialog
  // never paints the previously selected image first.
  const openKey = `${open ? 1 : 0}:${initialIndex}`;
  const [prevOpenKey, setPrevOpenKey] = useState(openKey);
  if (openKey !== prevOpenKey) {
    setPrevOpenKey(openKey);
    if (index !== initialIndex) setIndex(initialIndex);
    if (zoom) setZoom(false);
    if (offset.x !== 0 || offset.y !== 0) setOffset({ x: 0, y: 0 });
  }

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const close = useCallback(() => {
    setZoom(false);
    setOffset({ x: 0, y: 0 });
    onClose();
  }, [onClose]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (photos.length < 2) return;
      setZoom(false);
      setOffset({ x: 0, y: 0 });
      setIndex((i) => (i + dir + photos.length) % photos.length);
    },
    [photos.length],
  );

  const toggleZoom = useCallback(() => {
    setZoom((z) => {
      if (z) setOffset({ x: 0, y: 0 });
      return !z;
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "+" || e.key === "0") toggleZoom();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, go, toggleZoom]);

  const photo = photos[index];
  useEffect(() => {
    if (!open) return;
    const thumb = dialogRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    const strip = thumb?.parentElement;
    if (thumb && strip) {
      strip.scrollLeft += thumb.getBoundingClientRect().left - strip.getBoundingClientRect().left
        - (strip.clientWidth - thumb.clientWidth) / 2;
    }
  }, [open, index]);
  if (!photo) return null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Фотографии"
      onClose={close}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
    >
      <div className={styles.chrome}>
        <div className={styles.bar}>
          <div className={styles.barText}>
            <span className={styles.counter} aria-live="polite">
              {index + 1} / {photos.length}
            </span>
            <span className={styles.caption}>{photo.angle || photo.alt}</span>
          </div>
          <button
            type="button"
            className={styles.iconBtn}
            autoFocus
            onClick={close}
            aria-label="Закрыть фотографии"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" fill="none" />
            </svg>
          </button>
        </div>

        <div className={styles.stage}>
          {photos.length > 1 && (
            <button
              type="button"
              className={clsx(styles.nav, styles.navPrev)}
              onClick={() => go(-1)}
              aria-label="Предыдущее фото"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
                <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.8" fill="none" />
              </svg>
            </button>
          )}

          <div
            className={clsx(styles.view, zoom && styles.viewZoomed)}
            onPointerDown={(e) => {
              if (!zoom) return;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              dragRef.current = {
                x: e.clientX,
                y: e.clientY,
                ox: offset.x,
                oy: offset.y,
              };
            }}
            onPointerMove={(e) => {
              const d = dragRef.current;
              if (!d || !zoom) return;
              setOffset({
                x: d.ox + (e.clientX - d.x),
                y: d.oy + (e.clientY - d.y),
              });
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
          >
            <button
              type="button"
              className={clsx(styles.zoomHit, zoom && styles.zoomHitOn)}
              onClick={toggleZoom}
              aria-label={zoom ? "Уменьшить" : "Увеличить"}
              aria-pressed={zoom}
              style={
                zoom
                  ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(1.85)` }
                  : undefined
              }
            >
              <img
                key={photo.full || photo.src}
                className={styles.image}
                src={photo.full || photo.src}
                srcSet={zoom ? undefined : photo.srcSet || undefined}
                alt={photo.alt}
                draggable={false}
              />
            </button>
          </div>

          {photos.length > 1 && (
            <button
              type="button"
              className={clsx(styles.nav, styles.navNext)}
              onClick={() => go(1)}
              aria-label="Следующее фото"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
                <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" fill="none" />
              </svg>
            </button>
          )}
        </div>

        <div className={styles.footer}>
          {photos.length > 1 ? (
            <div className={styles.thumbs} role="tablist" aria-label="Фото">
              {photos.map((p, i) => (
                <button
                  key={`${p.src}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={p.alt || p.angle || `Фото ${i + 1}`}
                  className={clsx(styles.thumb, i === index && styles.thumbOn)}
                  onClick={() => {
                    setIndex(i);
                    setZoom(false);
                    setOffset({ x: 0, y: 0 });
                  }}
                >
                  <img src={p.src} srcSet={p.srcSet || undefined} sizes="56px" loading="lazy" alt="" />
                </button>
              ))}
            </div>
          ) : (
            <span className={styles.hint}>Нажмите на фото, чтобы увеличить</span>
          )}

          <button type="button" className={styles.scaleBtn} onClick={toggleZoom}>
            {zoom ? "Сбросить" : "Увеличить"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
