/** Brand-marketing-free transactional mail templates (inline styles for mail clients). */

const brand = {
  ink: "#25231f",
  umber: "#87502f",
  paper: "#f6f3eb",
  rule: "#c8c0b4",
  copy: "#50493f",
  card: "#fffaf0",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type LeadEmailData = {
  name: string;
  phone: string;
  email?: string;
  product?: string;
  message: string;
  adminUrl?: string;
};

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding:10px 18px 10px 0;vertical-align:top;width:120px;font:600 12px/1.4 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${brand.copy};">
        ${escapeHtml(label)}
      </td>
      <td style="padding:10px 0;vertical-align:top;font:16px/1.5 Arial,Helvetica,sans-serif;color:${brand.ink};">
        ${escapeHtml(value)}
      </td>
    </tr>`;
}

export function renderLeadEmailHtml(data: LeadEmailData): string {
  const messageHtml = escapeHtml(data.message).replace(/\n/g, "<br />");
  const adminUrl = data.adminUrl || "https://woody-shop.ru/admin/contacts";

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Новая заявка — WOODY SHOP</title>
</head>
<body style="margin:0;padding:0;background:${brand.paper};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${brand.paper};padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
          <tr>
            <td style="padding:0 8px 18px;">
              <p style="margin:0;font:400 11px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:${brand.umber};">Мастерская в Гатчине</p>
              <p style="margin:8px 0 0;font:400 34px/1 Georgia,'Times New Roman',serif;letter-spacing:-.02em;color:${brand.ink};">
                WOODY <em style="color:${brand.umber};">shop</em>
              </p>
            </td>
          </tr>

          <tr>
            <td style="background:${brand.card};border:1px solid ${brand.rule};border-radius:2px;padding:28px 22px 8px;">
              <p style="margin:0 0 6px;font:600 11px/1.2 Arial,Helvetica,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:${brand.umber};">
                Новая заявка
              </p>
              <h1 style="margin:0 0 22px;font:400 28px/1.15 Georgia,'Times New Roman',serif;letter-spacing:-.02em;color:${brand.ink};">
                Заявка с сайта
              </h1>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${brand.rule};">
                ${row("Имя", data.name)}
                ${row("Телефон", data.phone)}
                ${data.email ? row("Email", data.email) : ""}
                ${data.product ? row("Товар", data.product) : ""}
                ${row("Сообщение", "")}
              </table>

              <div style="margin:0 0 18px 120px;padding:14px 16px;background:${brand.paper};border-left:3px solid ${brand.umber};font:15px/1.55 Arial,Helvetica,sans-serif;color:${brand.ink};">
                ${messageHtml}
              </div>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:0 0 28px;">
                    <a href="${escapeHtml(adminUrl)}"
                       style="display:inline-block;padding:14px 22px;background:${brand.ink};color:${brand.paper};text-decoration:none;font:600 13px/1 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;">
                      Открыть в админке
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 8px 0;">
              <p style="margin:0;font:12px/1.5 Arial,Helvetica,sans-serif;color:${brand.copy};">
                Письмо сформировано автоматически сайтом woody-shop.ru.
                Ответить на него удобнее всего прямо на это письмо${data.email ? " — reply-to уже указан." : "."}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderLeadEmailText(data: LeadEmailData): string {
  return [
    "Новая заявка с сайта WOODY SHOP",
    "",
    `Имя: ${data.name}`,
    `Телефон: ${data.phone}`,
    data.email ? `Email: ${data.email}` : null,
    data.product ? `Товар: ${data.product}` : null,
    "",
    data.message,
    "",
    `Админка: ${data.adminUrl || "https://woody-shop.ru/admin/contacts"}`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
