"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./VideoModal.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  src: string;
  poster?: string;
  description?: string;
  productHref?: string;
  productLabel?: string;
};

export function VideoModal({
  open,
  onClose,
  title,
  src,
  poster,
  description,
  productHref,
  productLabel,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog className={styles.dialog} open aria-labelledby="movie-title">
      <div className={styles.bar}>
        <span id="movie-title">{title}</span>
        <button type="button" className={styles.exit} autoFocus onClick={onClose} aria-label="Закрыть видео">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 4L20 20M20 4L4 20" />
          </svg>
        </button>
      </div>
      <div className={styles.screen}>
        {description && (
          <p id="movie-description" className="visually-hidden">
            {description}
          </p>
        )}
        {!error ? (
          <video
            ref={videoRef}
            controls
            playsInline
            preload="none"
            poster={poster}
            aria-labelledby="movie-title"
            aria-describedby="movie-description"
            onError={() => setError(true)}
          >
            <source src={src} type="video/mp4" />
          </video>
        ) : (
          <p role="status" className={styles.error}>
            Не удалось загрузить видео.{" "}
            <button type="button" onClick={() => setError(false)}>
              Повторить
            </button>
          </p>
        )}
      </div>
      <div className={styles.controls}>
        {productHref && (
          <a href={productHref}>{productLabel ?? "К изделию"}</a>
        )}
      </div>
    </dialog>
  );
}
