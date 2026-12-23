import { listCategories } from "@/entities/category";
import { ProductForm } from "@/features/product-form";

export const dynamic = "force-dynamic";

export default async function AdminProductNewPage() {
  const categories = await listCategories();

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">Каталог</p>
          <h1 className="adminTitle">Новый товар</h1>
          <p className="adminLead">
            Карточка, фото и блоки описания. Сохранение сразу пишет в базу.
          </p>
        </div>
      </header>
      <ProductForm mode="create" categories={categories} submitLabel="Создать товар" />
    </div>
  );
}
