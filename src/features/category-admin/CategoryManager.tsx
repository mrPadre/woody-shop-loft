"use client";

import { useActionState, useState } from "react";
import { clsx } from "clsx";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  type CategoryFormState,
} from "./categoryActions";
import type { CategoryDto } from "@/entities/category";
import styles from "./category-admin.module.css";

const empty: CategoryFormState = { ok: true };

export function CategoryManager({ categories }: { categories: CategoryDto[] }) {
  return (
    <div className={styles.wrap}>
      <CreateCategoryForm />
      <div className={styles.listWrap}>
        <h2 className={styles.listTitle}>Справочник</h2>
        <ul className={styles.list}>
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} />
          ))}
          {categories.length === 0 && (
            <li className={styles.empty}>Пока нет категорий — добавьте первую.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

function CreateCategoryForm() {
  const [state, action, pending] = useActionState(createCategoryAction, empty);

  return (
    <form action={action} className={styles.createForm}>
      <h2 className={styles.formTitle}>Новая категория</h2>
      <p className={styles.formHint}>Появится в выпадающем списке карточки товара.</p>
      <div className={styles.createRow}>
        <label className={styles.field}>
          <span className={styles.label}>Название</span>
          <input className={styles.input} name="name" placeholder="Для дома" required />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Slug</span>
          <input className={styles.input} name="slug" placeholder="dlya-doma" />
        </label>
        <button type="submit" className={styles.primary} disabled={pending}>
          {pending ? "…" : "Добавить"}
        </button>
      </div>
      {!state.ok && state.error && <p className={styles.error}>{state.error}</p>}
    </form>
  );
}

function CategoryRow({ category }: { category: CategoryDto }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(updateCategoryAction, empty);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (editing) {
    return (
      <li className={styles.item}>
        <form action={action} className={styles.editForm}>
          <input type="hidden" name="id" value={category.id} />
          <label className={styles.field}>
            <span className={styles.label}>Название</span>
            <input className={styles.input} name="name" defaultValue={category.name} required />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Slug</span>
            <input className={styles.input} name="slug" defaultValue={category.slug} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Порядок</span>
            <input
              className={styles.input}
              name="sortOrder"
              type="number"
              defaultValue={category.sortOrder}
            />
          </label>
          <div className={styles.rowActions}>
            <button type="submit" className={styles.primary} disabled={pending}>
              Сохранить
            </button>
            <button type="button" className={styles.ghost} onClick={() => setEditing(false)}>
              Отмена
            </button>
          </div>
          {!state.ok && state.error && <p className={styles.error}>{state.error}</p>}
        </form>
      </li>
    );
  }

  return (
    <li className={clsx(styles.item, deleteOpen && styles.itemDanger)}>
      <div className={styles.itemMain}>
        <span className={styles.itemName}>{category.name}</span>
        <span className={styles.itemSlug}>/{category.slug}</span>
      </div>
      <div className={styles.rowActions}>
        <button type="button" className={styles.ghost} onClick={() => setEditing(true)}>
          Изменить
        </button>
        <form action={deleteCategoryAction}>
          <input type="hidden" name="id" value={category.id} />
          <button
            type="submit"
            className={clsx(styles.ghost, styles.danger)}
            onClick={(e) => {
              if (!deleteOpen) {
                e.preventDefault();
                setDeleteOpen(true);
              }
            }}
          >
            {deleteOpen ? "Удалить?" : "Удалить"}
          </button>
        </form>
      </div>
    </li>
  );
}
