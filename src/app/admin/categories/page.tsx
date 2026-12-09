'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, FolderPlus, Pencil, RotateCcw, Store, Trash2 } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useCategoriesStore } from '@/store/useCategoriesStore';
import { collectionName, type CollectionMeta, type CollectionKind } from '@/data/collections';
import productService from '@/services/productService';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

const DEFAULT_IMAGE = '/images/photos/hoodie-020.jpg';

const TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    viewStore: string;
    addTitle: string;
    nameAr: string;
    nameFr: string;
    nameEn: string;
    descAr: string;
    descFr: string;
    descEn: string;
    slug: string;
    slugHint: string;
    kind: string;
    kindCategory: string;
    kindEdit: string;
    imageUrl: string;
    imageHint: string;
    add: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    products: string;
    empty: string;
    reset: string;
    saved: string;
    slugTaken: string;
    nameRequired: string;
    listTitle: string;
  }
> = {
  ar: {
    title: 'التصنيفات',
    subtitle: 'إدارة فئات وتشكيلات المتجر — التعديلات تظهر في المتجر مباشرة',
    viewStore: 'عرض المتجر',
    addTitle: 'إضافة تصنيف جديد',
    nameAr: 'الاسم (عربي)',
    nameFr: 'الاسم (فرنسي)',
    nameEn: 'الاسم (إنجليزي) *',
    descAr: 'الوصف (عربي)',
    descFr: 'الوصف (فرنسي)',
    descEn: 'الوصف (إنجليزي)',
    slug: 'الرابط (slug) *',
    slugHint: 'يُبنى تلقائياً من الاسم الإنجليزي. لا يتغير بعد الإنشاء.',
    kind: 'النوع',
    kindCategory: 'فئة منتجات',
    kindEdit: 'تشكيلة مختارة',
    imageUrl: 'رابط الصورة',
    imageHint: 'اتركه فارغاً لاستعمال الصورة الافتراضية.',
    add: 'إضافة',
    save: 'حفظ',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    confirmDelete: 'متأكد؟ الحذف نهائي.',
    products: 'منتج',
    empty: 'لا توجد تصنيفات — أضف أول تصنيف من الأعلى.',
    reset: 'استعادة الافتراضية',
    saved: 'تم الحفظ',
    slugTaken: 'هذا الرابط مستعمل مسبقاً، اختر رابطاً آخر.',
    nameRequired: 'الاسم الإنجليزي مطلوب.',
    listTitle: 'كل التصنيفات',
  },
  fr: {
    title: 'Catégories',
    subtitle: 'Gérez les catégories et sélections de la boutique — visibles immédiatement en boutique',
    viewStore: 'Voir la boutique',
    addTitle: 'Nouvelle catégorie',
    nameAr: 'Nom (arabe)',
    nameFr: 'Nom (français)',
    nameEn: 'Nom (anglais) *',
    descAr: 'Description (arabe)',
    descFr: 'Description (français)',
    descEn: 'Description (anglais)',
    slug: 'Slug *',
    slugHint: 'Généré automatiquement depuis le nom anglais. Immuable après création.',
    kind: 'Type',
    kindCategory: 'Catégorie produits',
    kindEdit: 'Sélection',
    imageUrl: 'URL de l\'image',
    imageHint: 'Laissez vide pour l\'image par défaut.',
    add: 'Ajouter',
    save: 'Enregistrer',
    cancel: 'Annuler',
    edit: 'Éditer',
    delete: 'Supprimer',
    confirmDelete: 'Confirmer ? Action définitive.',
    products: 'produits',
    empty: 'Aucune catégorie — ajoutez la première ci-dessus.',
    reset: 'Restaurer les défauts',
    saved: 'Enregistré',
    slugTaken: 'Ce slug est déjà utilisé, choisissez-en un autre.',
    nameRequired: 'Le nom anglais est requis.',
    listTitle: 'Toutes les catégories',
  },
  en: {
    title: 'Categories',
    subtitle: 'Manage store categories and edits — changes appear in the storefront instantly',
    viewStore: 'View store',
    addTitle: 'Add a new category',
    nameAr: 'Name (Arabic)',
    nameFr: 'Name (French)',
    nameEn: 'Name (English) *',
    descAr: 'Description (Arabic)',
    descFr: 'Description (French)',
    descEn: 'Description (English)',
    slug: 'Slug *',
    slugHint: 'Auto-generated from the English name. Locked after creation.',
    kind: 'Type',
    kindCategory: 'Product category',
    kindEdit: 'Curated edit',
    imageUrl: 'Image URL',
    imageHint: 'Leave empty to use the default image.',
    add: 'Add',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    confirmDelete: 'Are you sure? This is permanent.',
    products: 'products',
    empty: 'No categories yet — add the first one above.',
    reset: 'Restore defaults',
    saved: 'Saved',
    slugTaken: 'This slug is already taken, pick another one.',
    nameRequired: 'The English name is required.',
    listTitle: 'All categories',
  },
};

interface Draft {
  nameAr: string;
  nameFr: string;
  nameEn: string;
  descAr: string;
  descFr: string;
  descEn: string;
  slug: string;
  kind: CollectionKind;
  image: string;
}

const EMPTY_DRAFT: Draft = {
  nameAr: '',
  nameFr: '',
  nameEn: '',
  descAr: '',
  descFr: '',
  descEn: '',
  slug: '',
  kind: 'category',
  image: '',
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function draftFrom(collection: CollectionMeta): Draft {
  return {
    nameAr: collection.name.ar,
    nameFr: collection.name.fr,
    nameEn: collection.name.en,
    descAr: collection.description.ar,
    descFr: collection.description.fr,
    descEn: collection.description.en,
    slug: collection.slug,
    kind: collection.kind,
    image: collection.image,
  };
}

function draftToMeta(draft: Draft): Omit<CollectionMeta, 'slug'> & { slug: string } {
  return {
    slug: draft.slug.trim(),
    kind: draft.kind,
    name: { ar: draft.nameAr.trim(), fr: draft.nameFr.trim(), en: draft.nameEn.trim() },
    description: { ar: draft.descAr.trim(), fr: draft.descFr.trim(), en: draft.descEn.trim() },
    image: draft.image.trim() || DEFAULT_IMAGE,
  };
}

export default function AdminCategoriesPage() {
  const { language } = useLanguageStore();
  const collections = useCategoriesStore((s) => s.collections);
  const addCollection = useCategoriesStore((s) => s.addCollection);
  const updateCollection = useCategoriesStore((s) => s.updateCollection);
  const removeCollection = useCategoriesStore((s) => s.removeCollection);
  const reset = useCategoriesStore((s) => s.reset);

  const [mounted, setMounted] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY_DRAFT);
  const [confirmingSlug, setConfirmingSlug] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage: Lang = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const counts = useMemo(
    () =>
      Object.fromEntries(
        collections.map((c) => [c.slug, productService.countByCollection(c.slug)])
      ),
    [collections]
  );

  const flagSaved = () => {
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
  };

  const setDraftField = (field: keyof Draft, value: string) => {
    setDraft((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'nameEn' && !slugTouched) next.slug = slugify(value);
      return next;
    });
    setFormError(null);
  };

  const submitAdd = () => {
    if (!draft.nameEn.trim()) {
      setFormError(t.nameRequired);
      return;
    }
    const slug = draft.slug.trim();
    if (!slug) {
      setFormError(t.nameRequired);
      return;
    }
    if (collections.some((c) => c.slug === slug)) {
      setFormError(t.slugTaken);
      return;
    }
    addCollection(draftToMeta(draft));
    setDraft(EMPTY_DRAFT);
    setSlugTouched(false);
    setFormError(null);
    flagSaved();
  };

  const startEdit = (collection: CollectionMeta) => {
    setEditingSlug(collection.slug);
    setConfirmingSlug(null);
    setEditDraft(draftFrom(collection));
  };

  const submitEdit = () => {
    if (!editingSlug) return;
    if (!editDraft.nameEn.trim()) {
      setFormError(t.nameRequired);
      return;
    }
    const meta = draftToMeta(editDraft);
    updateCollection(editingSlug, { kind: meta.kind, name: meta.name, description: meta.description, image: meta.image });
    setEditingSlug(null);
    setFormError(null);
    flagSaved();
  };

  const inputClass =
    'w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-60';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-neutral-500';

  const renderFields = (
    value: Draft,
    onChange: (field: keyof Draft, v: string) => void,
    opts: { slugDisabled?: boolean }
  ) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.nameAr}</span>
        <input type="text" value={value.nameAr} onChange={(e) => onChange('nameAr', e.target.value)} className={cn(inputClass, 'font-arabic')} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.nameFr}</span>
        <input type="text" value={value.nameFr} onChange={(e) => onChange('nameFr', e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.nameEn}</span>
        <input type="text" value={value.nameEn} onChange={(e) => onChange('nameEn', e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.descAr}</span>
        <input type="text" value={value.descAr} onChange={(e) => onChange('descAr', e.target.value)} className={cn(inputClass, 'font-arabic')} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.descFr}</span>
        <input type="text" value={value.descFr} onChange={(e) => onChange('descFr', e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.descEn}</span>
        <input type="text" value={value.descEn} onChange={(e) => onChange('descEn', e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.slug}</span>
        <input
          type="text"
          dir="ltr"
          value={value.slug}
          disabled={opts.slugDisabled}
          onChange={(e) => onChange('slug', e.target.value)}
          className={cn(inputClass, 'font-mono')}
        />
        <span className={cn('mt-1 block text-[11px] text-neutral-400', isRTL && 'font-arabic')}>{t.slugHint}</span>
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.kind}</span>
        <select value={value.kind} onChange={(e) => onChange('kind', e.target.value)} className={cn(inputClass, isRTL && 'font-arabic')}>
          <option value="category">{t.kindCategory}</option>
          <option value="edit">{t.kindEdit}</option>
        </select>
      </label>
      <label className="block">
        <span className={cn(labelClass, isRTL && 'font-arabic')}>{t.imageUrl}</span>
        <input type="text" dir="ltr" value={value.image} placeholder={DEFAULT_IMAGE} onChange={(e) => onChange('image', e.target.value)} className={inputClass} />
        <span className={cn('mt-1 block text-[11px] text-neutral-400', isRTL && 'font-arabic')}>{t.imageHint}</span>
      </label>
    </div>
  );

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={cn('font-display text-2xl font-bold text-neutral-900 sm:text-3xl', isRTL && 'font-arabic')}>
            {t.title}
          </h1>
          <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-live="polite"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-opacity',
              justSaved ? 'opacity-100' : 'opacity-0',
              isRTL && 'font-arabic'
            )}
          >
            <Check className="h-3.5 w-3.5" />
            {t.saved}
          </span>
          <button
            type="button"
            onClick={() => {
              reset();
              flagSaved();
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs font-semibold text-neutral-600 shadow-sm transition-colors hover:border-neutral-300 hover:bg-neutral-50',
              isRTL && 'font-arabic'
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.reset}
          </button>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
          >
            <Store className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
          </Link>
        </div>
      </div>

      {/* Add form */}
      <section className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className={cn('mb-5 flex items-center gap-2 font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
          <FolderPlus className="h-5 w-5 text-primary-600" />
          {t.addTitle}
        </h2>
        {renderFields(draft, (field, v) => {
          if (field === 'slug') setSlugTouched(true);
          setDraftField(field, v);
        }, {})}
        {formError && editingSlug === null && (
          <p role="alert" className={cn('mt-3 text-sm font-medium text-red-600', isRTL && 'font-arabic')}>
            {formError}
          </p>
        )}
        <div className="mt-5">
          <button
            type="button"
            onClick={submitAdd}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400',
              isRTL && 'font-arabic'
            )}
          >
            <FolderPlus className="h-4 w-4" />
            {t.add}
          </button>
        </div>
      </section>

      {/* List */}
      <section className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm" style={{ animationDelay: '120ms' }}>
        <div className="border-b border-neutral-100 px-5 py-4">
          <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.listTitle}
            <span className="ms-2 text-xs font-medium text-neutral-400">({collections.length})</span>
          </h2>
        </div>

        {collections.length === 0 ? (
          <p className={cn('px-5 py-12 text-center text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.empty}</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {collections.map((collection) => {
              const isEditing = editingSlug === collection.slug;
              const isConfirming = confirmingSlug === collection.slug;
              return (
                <li key={collection.slug} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <img
                      src={collection.image || DEFAULT_IMAGE}
                      alt={collectionName(collection, currentLanguage)}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className={cn('font-display text-sm font-bold text-neutral-900', isRTL && 'font-arabic')}>
                          {collectionName(collection, currentLanguage)}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-bold',
                            collection.kind === 'category'
                              ? 'bg-primary-50 text-primary-700'
                              : 'bg-neutral-100 text-neutral-600',
                            isRTL && 'font-arabic'
                          )}
                        >
                          {collection.kind === 'category' ? t.kindCategory : t.kindEdit}
                        </span>
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-neutral-500">
                        <span dir="ltr" className="font-mono">{collection.slug}</span>
                        <span className={cn(isRTL && 'font-arabic')}>
                          {counts[collection.slug] ?? 0} {t.products}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isConfirming ? (
                        <>
                          <span className={cn('text-xs font-semibold text-red-600', isRTL && 'font-arabic')}>
                            {t.confirmDelete}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              removeCollection(collection.slug);
                              setConfirmingSlug(null);
                              if (editingSlug === collection.slug) setEditingSlug(null);
                              flagSaved();
                            }}
                            className={cn('rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-700', isRTL && 'font-arabic')}
                          >
                            {t.delete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingSlug(null)}
                            className={cn('rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-50', isRTL && 'font-arabic')}
                          >
                            {t.cancel}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingSlug(null) : startEdit(collection))}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50',
                              isRTL && 'font-arabic'
                            )}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {t.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingSlug(collection.slug)}
                            aria-label={`${t.delete} ${collection.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className={cn(isRTL && 'font-arabic')}>{t.delete}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-4 rounded-xl border border-primary-200 bg-primary-50/40 p-4">
                      {renderFields(
                        editDraft,
                        (field, v) => {
                          setEditDraft((prev) => ({ ...prev, [field]: v }));
                          setFormError(null);
                        },
                        { slugDisabled: true }
                      )}
                      {formError && (
                        <p role="alert" className={cn('mt-3 text-sm font-medium text-red-600', isRTL && 'font-arabic')}>
                          {formError}
                          {formError === t.nameRequired ? '' : ''}
                        </p>
                      )}
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={submitEdit}
                          className={cn('inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400', isRTL && 'font-arabic')}
                        >
                          <Check className="h-4 w-4" />
                          {t.save}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(null);
                            setFormError(null);
                          }}
                          className={cn('rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50', isRTL && 'font-arabic')}
                        >
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
