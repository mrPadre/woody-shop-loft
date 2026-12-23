import { getTranslations } from "next-intl/server";
import { listContactRequests } from "@/entities/contact-request";
import styles from "./contacts.module.css";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  const t = await getTranslations("Admin");
  const items = await listContactRequests();

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">WOODY SHOP</p>
          <h1 className="adminTitle">{t("contacts")}</h1>
          <p className="adminLead">Заявки с формы связи — звоните или пишите клиенту.</p>
        </div>
      </header>

      {items.length === 0 ? (
        <p className={styles.empty}>{t("contactsEmpty")}</p>
      ) : (
        <div className="adminTableWrap">
          <table className="adminTable">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Имя</th>
                <th>Телефон</th>
                <th>Почта</th>
                <th>Изделие</th>
                <th>Сообщение</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>
                    {new Date(c.createdAt).toLocaleString("ru-RU", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td>
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a>
                  </td>
                  <td>
                    {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : <span className="adminMuted">—</span>}
                  </td>
                  <td>
                    {c.product ? (
                      <a href={`/products/${c.product}`}>{c.product}</a>
                    ) : (
                      <span className="adminMuted">—</span>
                    )}
                  </td>
                  <td className={styles.message}>{c.message}</td>
                  <td>
                    <span className="adminTag">
                      {c.status === "done"
                        ? t("contactStatusDone")
                        : c.status === "in_progress"
                          ? t("contactStatusProgress")
                          : t("contactStatusNew")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
