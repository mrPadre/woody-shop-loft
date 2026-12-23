import Link from "next/link";
import { listAllProducts } from "@/entities/product";
import { listCategories } from "@/entities/category";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const products = await listAllProducts();
  const categories = await listCategories();
  const total = products.length;
  const withBlocks = products.filter((p) => (p.blocks?.length ?? 0) > 0).length;

  const stats = [
    { label: "Товаров в каталоге", value: String(total), href: "/admin/products" },
    { label: "С блоками описания", value: String(withBlocks), href: "/admin/products" },
    { label: "Категорий", value: String(categories.length), href: "/admin/categories" },
  ];

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">WOODY SHOP</p>
          <h1 className="adminTitle">Обзор</h1>
          <p className="adminLead">
            Каталог, категории и контент-блоки. Фото и описания — в карточке товара.
          </p>
        </div>
        <Link href="/admin/products/new" className="adminBtn">
          Новый товар
        </Link>
      </header>

      <section className="adminStats" aria-label="Сводка">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="adminStat">
            <span className="adminStatValue">{s.value}</span>
            <span className="adminStatLabel">{s.label}</span>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="adminSectionTitle">Категории</h2>
        <div className="adminTableWrap">
          <table className="adminTable">
            <thead>
              <tr>
                <th>Название</th>
                <th>Slug</th>
                <th>Порядок</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>
                    <span className="adminMuted">/{c.slug}</span>
                  </td>
                  <td>
                    <span className="adminMuted">{c.sortOrder}</span>
                  </td>
                  <td>
                    <Link href="/admin/categories">Управлять</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
