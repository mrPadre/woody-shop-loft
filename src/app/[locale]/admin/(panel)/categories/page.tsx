import { listCategories } from "@/entities/category";
import { CategoryManager } from "@/features/category-admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await listCategories();

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">Справочник</p>
          <h1 className="adminTitle">Категории</h1>
          <p className="adminLead">
            Категории задаются здесь и выбираются в карточке товара из выпадающего списка.
          </p>
        </div>
      </header>
      <CategoryManager categories={categories} />
    </div>
  );
}
