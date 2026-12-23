import Link from "next/link";
import { listAllProducts } from "@/entities/product";
import { listCategories } from "@/entities/category";
import { deleteProductAction } from "@/features/product-form";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await listAllProducts();
  const categories = await listCategories();
  const categoryNames = new Set(categories.map((c) => c.name));

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">Каталог</p>
          <h1 className="adminTitle">Товары</h1>
          <p className="adminLead">
            {products.length} позиций. Категории задаются в справочнике и выбираются в карточке.
          </p>
        </div>
        <Link href="/admin/products/new" className="adminBtn">
          Новый товар
        </Link>
      </header>

      {products.length === 0 ? (
        <div className="adminCard">
          <p className="adminMuted" style={{ margin: 0 }}>
            Каталог пуст. Создайте первый товар.
          </p>
        </div>
      ) : (
        <div className="adminTableWrap">
          <table className="adminTable">
            <thead>
              <tr>
                <th style={{ width: 72 }}>Фото</th>
                <th>Товар</th>
                <th>Категория</th>
                <th>Блоки</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.slug}>
                  <td>
                    {p.images.thumb ? (
                      <img
                        className="adminThumb"
                        src={p.images.thumb}
                        alt=""
                        width={52}
                        height={64}
                      />
                    ) : (
                      <div className="adminThumb" />
                    )}
                  </td>
                  <td>
                    <Link href={`/admin/products/${p.slug}`}>{p.title.join(" ")}</Link>
                    <div className="adminMuted">/{p.slug}</div>
                  </td>
                  <td>
                    {categoryNames.has(p.category) ? (
                      <span className="adminTag">{p.category}</span>
                    ) : (
                      <span className="adminMuted">{p.category || "—"}</span>
                    )}
                  </td>
                  <td>
                    <span className="adminMuted">{p.blocks?.length ?? 0}</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <Link href={`/admin/products/${p.slug}`}>Открыть</Link>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="slug" value={p.slug} />
                        <button
                          type="submit"
                          className="adminBtnGhost"
                          style={{ minHeight: 36, color: "#9b2c2c", borderColor: "#c9a0a0" }}
                        >
                          Удалить
                        </button>
                      </form>
                    </div>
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
