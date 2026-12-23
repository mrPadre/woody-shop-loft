"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { PhotoGallery, type GalleryPhoto } from "@/features/photo-gallery";
import { VideoModal } from "@/features/video-modal";

type MediaContextValue = {
  openGallery: (index: number) => void;
  openVideo: () => void;
};

const MediaContext = createContext<MediaContextValue>({
  openGallery: () => {},
  openVideo: () => {},
});

export function useProductMedia() {
  return useContext(MediaContext);
}

type Props = {
  photos: GalleryPhoto[];
  video?: {
    title: string;
    src: string;
    poster?: string;
    description?: string;
    productHref?: string;
    productLabel?: string;
  };
  children: React.ReactNode;
};

export function ProductMediaProvider({ photos, video, children }: Props) {
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const openGallery = useCallback((index: number) => setGalleryIndex(index), []);
  const openVideo = useCallback(() => setVideoOpen(true), []);
  const value = useMemo(() => ({ openGallery, openVideo }), [openGallery, openVideo]);

  return (
    <MediaContext.Provider value={value}>
      {children}
      <PhotoGallery
        photos={photos}
        initialIndex={galleryIndex ?? 0}
        open={galleryIndex !== null}
        onClose={() => setGalleryIndex(null)}
      />
      {video && (
        <VideoModal
          open={videoOpen}
          onClose={() => setVideoOpen(false)}
          title={video.title}
          src={video.src}
          poster={video.poster}
          description={video.description}
          productHref={video.productHref}
          productLabel={video.productLabel}
        />
      )}
    </MediaContext.Provider>
  );
}

/** Client photo trigger — opens gallery at given index */
export function PhotoOpenButton({
  index,
  label,
  className,
  children,
}: {
  index: number;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { openGallery } = useProductMedia();
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => openGallery(index)}
    >
      {children}
    </button>
  );
}

/** Client film link — opens video dialog when video is present */
export function FilmOpenButton({
  label,
  className,
  disabled,
}: {
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  const { openVideo } = useProductMedia();
  if (disabled) return null;
  return (
    <button type="button" className={className} onClick={openVideo}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" stroke="none" />
      </svg>
      {label}
    </button>
  );
}
