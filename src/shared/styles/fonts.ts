import localFont from "next/font/local";

/** Original WOODY SHOP display face (folio.woff / folio-i.woff) with preload. */
export const folio = localFont({
  src: [
    { path: "../../../public/fonts/folio.woff", weight: "400", style: "normal" },
    { path: "../../../public/fonts/folio-i.woff", weight: "400", style: "italic" },
  ],
  display: "swap",
  preload: true,
  adjustFontFallback: "Times New Roman",
  variable: "--font-folio",
});
