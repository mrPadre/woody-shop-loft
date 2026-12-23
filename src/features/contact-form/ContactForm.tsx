"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { submitContactRequest } from "./contactActions";
import styles from "./contact-form.module.css";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().min(5),
  product: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  productSlug?: string;
  productTitle?: string;
};

export function ContactForm({ productSlug, productTitle }: Props) {
  const t = useTranslations("Contacts");
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: productTitle ? `Интересует: ${productTitle}\n` : "",
      product: productSlug ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const res = await submitContactRequest(values);
    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    setDone(true);
    reset();
  });

  if (done) {
    return (
      <div className={styles.success} role="status">
        <p className={styles.successTitle}>{t("successTitle")}</p>
        <p className={styles.successText}>{t("successText")}</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="contact-name">
          {t("name")}
        </label>
        <input
          id="contact-name"
          className={styles.input}
          autoComplete="name"
          placeholder={t("namePlaceholder")}
          {...register("name")}
        />
        {errors.name && <span className={styles.error}>{t("nameError")}</span>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-phone">
            {t("phone")}
          </label>
          <input
            id="contact-phone"
            className={styles.input}
            type="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            {...register("phone")}
          />
          {errors.phone && <span className={styles.error}>{t("phoneError")}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="contact-email">
            {t("email")}
          </label>
          <input
            id="contact-email"
            className={styles.input}
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
            {...register("email")}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="contact-message">
          {t("message")}
        </label>
        <textarea
          id="contact-message"
          className={styles.textarea}
          rows={4}
          placeholder={t("messagePlaceholder")}
          {...register("message")}
        />
        {errors.message && <span className={styles.error}>{t("messageError")}</span>}
      </div>

      {productSlug ? <input type="hidden" {...register("product")} /> : null}

      {serverError && <p className={styles.error}>{serverError}</p>}

      <button type="submit" className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
