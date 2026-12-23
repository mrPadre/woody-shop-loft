import { getTranslations } from "next-intl/server";
import { BrandLogo, DisplayHeading, Accent, Label, LinkAction, PhotoFrame } from "@/shared/ui";
import styles from "./HomeHero.module.css";

type Props = {
  hero: {
    src: string;
    srcSet: string;
    sizes: string;
    alt: string;
    caption: string;
    href: string;
    expandLabel: string;
  };
};

export async function HomeHero({ hero }: Props) {
  const t = await getTranslations("Home");
  const th = await getTranslations("Header");

  return (
    <section className={styles.home} aria-labelledby="headline">
      <header className={styles.header}>
        <BrandLogo />
        <LinkAction href="/contacts">{th("contacts")}</LinkAction>
      </header>

      <div className={styles.intro}>
        <Label>{t("label")}</Label>
        <DisplayHeading id="headline">
          {t("titleLine1")} <br /> {t("titleLine2")} <br />
          <Accent>{t("titleAccent")}</Accent>
        </DisplayHeading>
        <p className={styles.regionNote}>{t("regionNote")}</p>
      </div>

      <a className={styles.browse} href="#catalog">
        <span className={styles.disc}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
          </svg>
        </span>
        <span className={styles.prompt}>
          {t("browsePrompt")}
          <span className={styles.name}>{t("browseName")}</span>
        </span>
      </a>

      <PhotoFrame
        className={styles.room}
        src={hero.src}
        srcSet={hero.srcSet}
        sizes={hero.sizes}
        alt={hero.alt}
        caption={hero.caption}
        href={hero.href}
        expandLabel={hero.expandLabel}
        expandAs="span"
        priority
      />
    </section>
  );
}
