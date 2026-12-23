import { getTranslations } from "next-intl/server";
import { BrandLogo, DisplayHeading, Accent, Label, LinkAction } from "@/shared/ui";
import { shopContacts } from "@/shared/config/contacts";
import { ContactForm } from "@/features/contact-form";
import styles from "./ContactSection.module.css";

type Props = {
  productSlug?: string;
  productTitle?: string;
};

export async function ContactSection({ productSlug, productTitle }: Props) {
  const t = await getTranslations("Contacts");

  return (
    <section className={styles.page} aria-labelledby="contacts-title">
      <header className={styles.header}>
        <BrandLogo />
        <nav className={styles.nav} aria-label={t("label")}>
          <LinkAction href="/">{t("homeLink")}</LinkAction>
          <LinkAction href="/catalog">{t("catalogLink")}</LinkAction>
        </nav>
      </header>

      <div className={styles.grid}>
        <div className={styles.infoCol}>
          <div className={styles.intro}>
            <Label>{t("label")}</Label>
            <DisplayHeading id="contacts-title" className={styles.title}>
              {t("titleLine1")} <Accent>{t("titleAccent")}</Accent>
            </DisplayHeading>
            <p className={styles.lead}>{t("lead")}</p>
          </div>

          <div className={styles.details}>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>{t("phoneLabel")}</span>
              <a className={styles.infoPhone} href={shopContacts.phoneHref}>
                {shopContacts.phoneDisplay}
              </a>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>{t("emailLabel")}</span>
              <a className={styles.infoLink} href={`mailto:${shopContacts.email}`}>
                {shopContacts.email}
              </a>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>{t("messengersLabel")}</span>
              <div className={styles.messengers}>
                <a
                  className={styles.infoLink}
                  href={shopContacts.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Telegram
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.formCol}>
          <h2 className={styles.formTitle}>{t("formTitle")}</h2>
          <p className={styles.formLead}>{t("formLead")}</p>
          <ContactForm productSlug={productSlug} productTitle={productTitle} />
        </div>
      </div>
    </section>
  );
}
