"use client";

import { useFieldArray, useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { clsx } from "clsx";
import {
  ImageUploader,
  useManagedUploads,
  objectNameFromSrc,
  type MediaValue,
} from "@/features/image-uploader";
import type { CategoryDto } from "@/entities/category";
import { createProductAction, updateProductAction } from "./productActions";
import styles from "./product-form.module.css";

const mediaSchema = z.object({
  src: z.string(),
  alt: z.string(),
  objectName: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

const blockSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["markdown", "split", "gallery", "video"]),
  title: z.string().min(1, "Название вкладки обязательно"),
  markdown: z.string().optional(),
  image: mediaSchema.optional(),
  images: z.array(mediaSchema).optional(),
  videoSrc: z.string().optional(),
  videoPoster: z.string().optional(),
});

const schema = z
  .object({
    key: z.string().min(2, "Ключ нужен для мозаики каталога"),
    slug: z.string().regex(/^[a-z0-9-]+$/, "Только латиница, цифры и дефис"),
    category: z.string().min(1, "Выберите категорию"),
    titleLine1: z.string().min(1),
    titleLine2: z.string().min(1),
    copy: z.string().min(10, "Описание — минимум 10 символов"),
    price: z
      .number({ invalid_type_error: "Цена числом в рублях" })
      .int("Цена в целых рублях")
      .nonnegative("Цена не может быть отрицательной")
      .nullable()
      .optional(),
    imageSide: z.enum(["left", "right"]),
    mainPhoto: mediaSchema,
    blocks: z.array(blockSchema),
  })
  .superRefine((val, ctx) => {
    if (!val.mainPhoto.src) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mainPhoto", "src"],
        message: "Загрузите основное фото",
      });
    }
  });

export type ProductFormValues = {
  key: string;
  slug: string;
  category: string;
  titleLine1: string;
  titleLine2: string;
  copy: string;
  price?: number | null;
  imageSide: "left" | "right";
  mainPhoto: MediaValue;
  blocks: {
    id: string;
    type: "markdown" | "split" | "gallery" | "video";
    title: string;
    markdown?: string;
    image?: MediaValue;
    images?: MediaValue[];
    videoSrc?: string;
    videoPoster?: string;
  }[];
};

type Props = {
  mode: "create" | "update";
  defaultValues?: Partial<ProductFormValues>;
  categories: CategoryDto[];
  submitLabel?: string;
};

function emptyMedia(): MediaValue {
  return { src: "", alt: "" };
}

const emptyBlock = (type: ProductFormValues["blocks"][number]["type"], index: number) => ({
  id: `b-${Date.now()}-${index}`,
  type,
  title: type === "markdown" ? `Текст ${index + 1}` : `Блок ${index + 1}`,
  markdown: "",
  image: undefined as MediaValue | undefined,
  images: type === "gallery" ? ([] as MediaValue[]) : undefined,
  videoSrc: "",
  videoPoster: "",
});

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[а-яё]/g, (c) => {
      const map: Record<string, string> = {
        а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
        и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
        с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
        ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
      };
      return map[c] ?? c;
    })
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function ProductForm({
  mode,
  defaultValues,
  categories,
  submitLabel = "Сохранить",
}: Props) {
  const managed = useManagedUploads();
  const touchedSlug = useRef(Boolean(defaultValues?.slug));
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      key: "",
      slug: "",
      category: "",
      titleLine1: "",
      titleLine2: "",
      copy: "",
      price: null,
      imageSide: "left",
      mainPhoto: { src: "", alt: "" },
      blocks: [],
      ...defaultValues,
    },
  });

  const { fields, append, remove, move, update } = useFieldArray({
    control,
    name: "blocks",
  });

  const blocks = watch("blocks");
  const slug = watch("slug");
  const key = watch("key");

  const photoPrefix = useMemo(
    () => `products/${slug || key || "draft"}`,
    [slug, key],
  );

  const submit = handleSubmit(async (values) => {
    setSaveError(null);
    const owned: (string | undefined)[] = [
      values.mainPhoto?.objectName ?? objectNameFromSrc(values.mainPhoto?.src ?? "") ?? undefined,
    ];
    for (const b of values.blocks) {
      owned.push(b.image?.objectName ?? objectNameFromSrc(b.image?.src ?? "") ?? undefined);
      for (const img of b.images ?? []) {
        owned.push(img.objectName ?? objectNameFromSrc(img.src ?? "") ?? undefined);
      }
    }
    managed.markCommitted(owned);

    const payload = {
      key: values.key,
      slug: values.slug,
      category: values.category,
      titleLine1: values.titleLine1,
      titleLine2: values.titleLine2,
      copy: values.copy,
      price: values.price ?? null,
      imageSide: values.imageSide,
      mainPhoto: {
        src: values.mainPhoto.src,
        alt: values.mainPhoto.alt,
        objectName:
          values.mainPhoto.objectName ?? objectNameFromSrc(values.mainPhoto.src) ?? undefined,
      },
      blocks: values.blocks.map((b) => ({
        id: b.id,
        type: b.type,
        title: b.title,
        markdown: b.markdown,
        image: b.image
          ? {
              src: b.image.src,
              alt: b.image.alt,
              objectName: b.image.objectName ?? objectNameFromSrc(b.image.src) ?? undefined,
            }
          : undefined,
        images: b.images?.map((img) => ({
          src: img.src,
          alt: img.alt,
          objectName: img.objectName ?? objectNameFromSrc(img.src) ?? undefined,
        })),
        videoSrc: b.videoSrc,
        videoPoster: b.videoPoster,
      })),
    };

    const res =
      mode === "create" ? await createProductAction(payload) : await updateProductAction(payload);
    if (res && "error" in res && res.error) {
      setSaveError(res.error);
    }
  });

  const dropMedia = async (media: MediaValue | null | undefined) => {
    const name = media?.objectName ?? objectNameFromSrc(media?.src ?? "");
    if (name) await managed.release(name);
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.topBar}>
        <Link href="/admin/products" className={styles.back}>
          ← К товарам
        </Link>
        <div className={styles.topActions}>
          {saveError && <span className={styles.error}>{saveError}</span>}
          {isDirty && <span className={styles.dirty}>Есть несохранённые изменения</span>}
          <button type="submit" className={styles.save} disabled={isSubmitting}>
            {isSubmitting ? "Сохранение…" : submitLabel}
          </button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Карточка</h2>
          <p className={styles.sectionHint}>
            Название, категория и SEO-описание. Slug подставляется из заголовка.
          </p>
        </div>

        <div className={styles.grid}>
          <Field label="Заголовок" error={errors.titleLine1?.message} hint="первая строка">
            <input
              className={styles.input}
              {...register("titleLine1", {
                onChange: () => {
                  if (touchedSlug.current) return;
                  const s = slugify(`${getValues("titleLine1")} ${getValues("titleLine2")}`);
                  if (s) {
                    setValue("slug", s, { shouldDirty: true });
                    if (!getValues("key")) {
                      setValue("key", s.split("-")[0] || s, { shouldDirty: true });
                    }
                  }
                },
              })}
            />
          </Field>
          <Field label="Акцент" error={errors.titleLine2?.message} hint="вторая строка">
            <input
              className={styles.input}
              {...register("titleLine2", {
                onChange: () => {
                  if (touchedSlug.current) return;
                  const s = slugify(`${getValues("titleLine1")} ${getValues("titleLine2")}`);
                  if (s) setValue("slug", s, { shouldDirty: true });
                },
              })}
            />
          </Field>
          <Field label="Категория" error={errors.category?.message}>
            <select className={styles.select} {...register("category")}>
              <option value="">— выбрать —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Slug" error={errors.slug?.message} hint="для URL">
            <input
              className={styles.input}
              {...register("slug", {
                onChange: () => {
                  touchedSlug.current = true;
                },
              })}
            />
          </Field>
        </div>

        <Field label="Описание" error={errors.copy?.message} hint="meta description для SEO">
          <textarea className={styles.textarea} rows={4} {...register("copy")} />
        </Field>

        <div className={styles.grid}>
          <Field label="Цена, ₽" error={errors.price?.message} hint="пусто — цену не показываем">
            <input
              className={styles.input}
              type="number"
              min={0}
              step={100}
              inputMode="numeric"
              placeholder="89000"
              {...register("price", { setValueAs: (v) => (v === "" || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Math.trunc(Number(v))) })}
            />
          </Field>
        </div>

        <div className={styles.rowBetween}>
          <div className={styles.sideToggle} role="group" aria-label="Фото слева / справа">
            <span className={styles.label}>Фото в карточке</span>
            <div className={styles.segmented}>
              <Controller
                control={control}
                name="imageSide"
                render={({ field }) => (
                  <>
                    <button
                      type="button"
                      className={clsx(styles.seg, field.value === "left" && styles.segOn)}
                      onClick={() => field.onChange("left")}
                      aria-pressed={field.value === "left"}
                    >
                      Слева
                    </button>
                    <button
                      type="button"
                      className={clsx(styles.seg, field.value === "right" && styles.segOn)}
                      onClick={() => field.onChange("right")}
                      aria-pressed={field.value === "right"}
                    >
                      Справа
                    </button>
                  </>
                )}
              />
            </div>
          </div>

          <Field label="Layout key" error={errors.key?.message} hint="позиция в мозаике каталога">
            <input className={styles.input} placeholder="planter" {...register("key")} />
          </Field>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Фотографии</h2>
          <p className={styles.sectionHint}>
            Файлы сразу попадают в MinIO. Удаление фото чистит хранилище.
          </p>
        </div>
        <div className={styles.photoGrid}>
          <Controller
            control={control}
            name="mainPhoto"
            render={({ field }) => (
              <ImageUploader
                label="Фото товара"
                prefix={photoPrefix}
                value={field.value ?? null}
                onChange={(next) => {
                  void managed.replace(field.value, next);
                  field.onChange(next ?? emptyMedia());
                }}
                hint="Обложка карточки и витрины"
              />
            )}
          />
        </div>
        {errors.mainPhoto?.src && <p className={styles.error}>{errors.mainPhoto.src.message}</p>}
      </section>

      <section className={styles.section}>
        <div className={clsx(styles.sectionHead, styles.sectionHeadRow)}>
          <div>
            <h2 className={styles.sectionTitle}>Блоки описания</h2>
            <p className={styles.sectionHint}>Вкладки под фото — текст, 50/50, галерея, видео</p>
          </div>
          <div className={styles.addRow}>
            {(
              [
                ["markdown", "Текст"],
                ["split", "50/50"],
                ["gallery", "Галерея"],
                ["video", "Видео"],
              ] as const
            ).map(([type, label]) => (
              <button
                key={type}
                type="button"
                className={styles.addBtn}
                onClick={() => append(emptyBlock(type, fields.length))}
              >
                + {label}
              </button>
            ))}
          </div>
        </div>

        {fields.length === 0 && (
          <p className={styles.hint}>Пока нет блоков. Добавьте текст, галерею или видео.</p>
        )}

        <div className={styles.blockList}>
          {fields.map((field, index) => {
            const type = blocks?.[index]?.type ?? field.type;
            return (
              <article key={field.id} className={styles.blockCard}>
                <header className={styles.blockHead}>
                  <span className={styles.blockBadge}>{type}</span>
                  <div className={styles.blockActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                      aria-label="Выше"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      disabled={index === fields.length - 1}
                      onClick={() => move(index, index + 1)}
                      aria-label="Ниже"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={clsx(styles.iconBtn, styles.danger)}
                      aria-label="Удалить блок"
                      onClick={() => {
                        const block = getValues(`blocks.${index}`);
                        void dropMedia(block.image);
                        for (const img of block.images ?? []) void dropMedia(img);
                        remove(index);
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </header>

                <Field label="Заголовок вкладки" error={errors.blocks?.[index]?.title?.message}>
                  <input className={styles.input} {...register(`blocks.${index}.title`)} />
                </Field>

                {(type === "markdown" || type === "split") && (
                  <Field label="Markdown">
                    <textarea
                      className={styles.textarea}
                      rows={type === "split" ? 5 : 8}
                      {...register(`blocks.${index}.markdown`)}
                    />
                  </Field>
                )}

                {type === "split" && (
                  <Controller
                    control={control}
                    name={`blocks.${index}.image`}
                    render={({ field: imgField }) => (
                      <ImageUploader
                        label="Изображение 50/50"
                        compact
                        prefix={photoPrefix}
                        value={imgField.value ?? null}
                        onChange={(next) => {
                          void managed.replace(imgField.value, next);
                          imgField.onChange(next ?? undefined);
                        }}
                      />
                    )}
                  />
                )}

                {type === "gallery" && (
                  <div className={styles.galleryBlock}>
                    <p className={styles.sectionHint}>
                      Два фото встанут рядом. От трёх фото галерея собирается в группы
                      по 3–5 кадров. Первый кадр каждой группы показывается крупно.
                    </p>
                    {(blocks?.[index]?.images ?? []).map((img, imgIndex) => (
                      <div key={imgIndex} className={styles.galleryRow}>
                        <Controller
                          control={control}
                          name={`blocks.${index}.images.${imgIndex}`}
                          render={({ field: imgField }) => (
                            <ImageUploader
                              label={`Фото ${imgIndex + 1}`}
                              compact
                              prefix={photoPrefix}
                              value={imgField.value ?? null}
                              onChange={(next) => {
                                void managed.replace(imgField.value, next);
                                imgField.onChange(next ?? emptyMedia());
                              }}
                            />
                          )}
                        />
                        <button
                          type="button"
                          className={clsx(styles.iconBtn, styles.danger)}
                          aria-label={`Удалить фото ${imgIndex + 1}`}
                          onClick={() => {
                            const img = getValues(`blocks.${index}.images.${imgIndex}`);
                            void dropMedia(img);
                            const current = getValues(`blocks.${index}.images`) ?? [];
                            update(index, {
                              ...getValues(`blocks.${index}`),
                              images: current.filter((_, i) => i !== imgIndex),
                            });
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() => {
                        const current = getValues(`blocks.${index}.images`) ?? [];
                        update(index, {
                          ...getValues(`blocks.${index}`),
                          images: [...current, emptyMedia()],
                        });
                      }}
                    >
                      + фото
                    </button>
                  </div>
                )}

                {type === "video" && (
                  <div className={styles.grid}>
                    <Field label="Видео src">
                      <input
                        className={styles.input}
                        placeholder="/images/planter.mp4 или /api/images/…"
                        {...register(`blocks.${index}.videoSrc`)}
                      />
                    </Field>
                    <Controller
                      control={control}
                      name={`blocks.${index}.videoPoster`}
                      render={({ field: posterField }) => {
                        const poster = posterField.value
                          ? { src: posterField.value, alt: "" }
                          : null;
                        return (
                          <ImageUploader
                            label="Постер видео"
                            compact
                            prefix={photoPrefix}
                            value={poster}
                            onChange={(next) => {
                              const prevName = objectNameFromSrc(posterField.value ?? "");
                              const nextName =
                                next?.objectName ?? objectNameFromSrc(next?.src ?? "");
                              if (prevName && prevName !== nextName) {
                                void managed.release(prevName);
                              }
                              if (nextName) managed.track(nextName);
                              posterField.onChange(next?.src ?? "");
                            }}
                          />
                        );
                      }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <div className={styles.actions}>
        <button type="submit" className={styles.save} disabled={isSubmitting}>
          {isSubmitting ? "Сохранение…" : submitLabel}
        </button>
        <Link href="/admin/products" className={styles.cancel}>
          Отмена
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {hint && <span className={styles.fieldHint}>{hint}</span>}
      </span>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
