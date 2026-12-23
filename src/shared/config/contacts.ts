/** Workshop contacts shown on /contacts and in headers. */
export const shopContacts = {
  phoneDisplay: "+7 (911) 779-91-82",
  phoneHref: "tel:+79117799182",
  email: "drumsundj@gmail.com",
  telegramUrl: "https://t.me/drum_sun",
  telegramHandle: "@drum_sun",
} as const;

/** Where contact-form leads are emailed. */
export const contactNotifyEmail =
  process.env.CONTACT_NOTIFY_EMAIL || "drumsundj@gmail.com";
