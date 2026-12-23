export type ProductKey =
  | "entry"
  | "hook"
  | "hex"
  | "room"
  | "planter"
  | "mobile"
  | (string & {});

export type ImageSide = "left" | "right";

export type ContentImage = {
  src: string;
  srcset: string[];
  sizes?: string;
  alt: string;
};

export type ContentBlockType = "markdown" | "split" | "gallery" | "video";

export type ProductContentBlock = {
  id: string;
  type: ContentBlockType;
  /** Tab label in the description section */
  title: string;
  /** markdown | split text */
  markdown?: string;
  /** split image (left or right half) */
  image?: ContentImage;
  /** gallery slides */
  images?: ContentImage[];
  /** hover-play video (no native controls) */
  video?: {
    src: string;
    poster?: string;
    title?: string;
  };
};

export type Product = {
  key: ProductKey;
  slug: string;
  category: string;
  /** [line1, accent line2] */
  title: [string, string];
  copy: string;
  /** Price in rubles; omit / null if not for sale display */
  price?: number | null;
  /** photo angle labels */
  angles: [string, string];
  alt: [string, string];
  images: {
    /** catalog srcset keys resolved as /images/{key}{suffix}.webp */
    thumb: string;
    srcset: string[];
  };
  hasVideo?: boolean;
  /** main photo placement on desktop */
  imageSide?: ImageSide;
  /** tabbed description blocks */
  blocks?: ProductContentBlock[];
};

export type ContentBlock = {
  code: string;
  title?: string;
  text?: string;
};
