"use client";

import { useId, useRef, useState } from "react";
import { clsx } from "clsx";
import {
  deleteObject,
  formatBytes,
  objectNameFromSrc,
  readImageSize,
  uploadFile,
  type MediaValue,
} from "./mediaClient";
import styles from "./ImageUploader.module.css";

type Props = {
  value: MediaValue | null;
  onChange: (value: MediaValue | null) => void;
  label: string;
  /** object key prefix, e.g. "products/kashpo" */
  prefix?: string;
  accept?: string;
  disabled?: boolean;
  /** compact square slot (gallery slide) */
  compact?: boolean;
  hint?: string;
};

/**
 * Drag & drop / click uploader. Uploads immediately to MinIO;
 * remove/replace deletes the previous object so the bucket stays clean.
 */
export function ImageUploader({
  value,
  onChange,
  label,
  prefix = "media",
  accept = "image/webp,image/jpeg,image/png,image/avif",
  disabled,
  compact,
  hint,
}: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | null | undefined) => {
    if (!file || disabled) return;
    setError(null);
    setBusy(true);
    const prev = value;
    try {
      const size = await readImageSize(file);
      const uploaded = await uploadFile(file, { prefix });
      const next: MediaValue = {
        src: uploaded.url,
        alt: prev?.alt ?? "",
        objectName: uploaded.objectName,
        width: size?.width,
        height: size?.height,
      };
      onChange(next);
      // leak guard: drop the replaced object from MinIO
      const prevName = prev?.objectName ?? objectNameFromSrc(prev?.src ?? "");
      if (prevName && prevName !== uploaded.objectName) {
        void deleteObject(prevName);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить файл");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!value) return;
    const name = value.objectName ?? objectNameFromSrc(value.src);
    onChange(null);
    if (name) await deleteObject(name);
  };

  return (
    <div className={clsx(styles.wrap, compact && styles.compact, disabled && styles.disabled)}>
      <div className={styles.head}>
        <span className={styles.label}>{label}</span>
        {value?.src && !disabled && (
          <button type="button" className={styles.remove} onClick={() => void handleRemove()}>
            Удалить
          </button>
        )}
      </div>

      <div
        className={clsx(styles.drop, dragging && styles.dragging, value && styles.hasPreview)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        {value?.src ? (
          <img src={value.src} alt={value.alt || label} className={styles.preview} />
        ) : (
          <div className={styles.placeholder}>
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path
                d="M4 7h3l2-2h6l2 2h3v12H4V7zm8 2.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"
                fill="currentColor"
              />
            </svg>
            <span>{hint ?? "Перетащите файл или нажмите"}</span>
            <span className={styles.formats}>WEBP · JPEG · PNG · AVIF</span>
          </div>
        )}
        {busy && (
          <div className={styles.busy} aria-live="polite">
            Загрузка…
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className={styles.input}
        disabled={disabled || busy}
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <label className={styles.altField}>
        <span className={styles.altLabel}>Alt</span>
        <input
          className={styles.altInput}
          value={value?.alt ?? ""}
          placeholder="Описание для SEO"
          disabled={disabled}
          onChange={(e) => {
            if (!value) return;
            onChange({ ...value, alt: e.target.value });
          }}
        />
      </label>

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export type { MediaValue };
