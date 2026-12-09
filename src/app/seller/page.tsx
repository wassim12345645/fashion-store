'use client';

import { useEffect, useMemo, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { Banknote, Check, Loader2, LogOut, Package, Pencil, Plus, ShoppingBag, Store, Trash2, Truck, X } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { clearRoleCookie } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useOrdersStore, type OrderStatus, type PlacedOrder } from '@/store/useOrdersStore';
import { useCategoriesStore } from '@/store/useCategoriesStore';
import { useShopsStore } from '@/store/useShopsStore';
import { useProductsStore } from '@/store/useProductsStore';
import { sellerById, sellerIdOfProduct } from '@/lib/sellers';
import { productDisplayName } from '@/lib/productName';
import { wilayaDisplayName, communeDisplayName } from '@/lib/wilayaNames';
import { IntroFooter } from '@/components/storefront/IntroChrome';
import { collectionName } from '@/data/collections';
import productService from '@/services/productService';
import type { Product } from '@/types/product';
import { cn } from '@/lib/utils';

const TEXT = {
  ar: {
    title: 'لوحة البائع',
    subtitle: 'منتجاتك وطلباتك في متجر البسني',
    products: 'منتجاتي المنشورة',
    toFulfil: 'طلبات بانتظار التحضير',
    revenue: 'مداخيل هذا الشهر',
    viewStore: 'عرض المتجر',
    signOut: 'تسجيل الخروج',
    ordersTitle: 'الطلبات',
    ordersHint: 'حدّث حالة كل طلب — «تم التسليم» تعني أن السلعة وصلت للزبون وتظهر في لوحة الأدمن مباشرة.',
    customer: 'الزبون',
    wilaya: 'الولاية',
    items: 'المنتجات',
    total: 'المجموع',
    status: 'الحالة',
    emptyOrders: 'لا توجد طلبات في متجرك بعد.',
    myShop: 'متجري',
    editShop: 'تعديل المتجر',
    save: 'حفظ',
    cancel: 'إلغاء',
    saved: 'تم الحفظ',
    shopName: 'اسم المتجر',
    imageUrl: 'رابط صورة الغلاف',
    productsUnit: 'منتج',
    sells: 'يبيع',
    productsTitle: 'منتجاتي',
    addProduct: 'إضافة منتج',
    editProduct: 'تعديل المنتج',
    deleteProduct: 'حذف',
    confirmDelete: 'متأكد؟ الحذف نهائي.',
    mineBadge: 'منتجي',
    catalogBadge: 'الكتالوج',
    emptyProducts: 'لا منتجات بعد — أضف أول منتج.',
    productName: 'اسم المنتج *',
    description: 'الوصف',
    customColor: 'لون آخر؟ اكتبه هنا',
    addColor: 'إضافة',
    category: 'التصنيف',
    price: 'السعر (د.ج) *',
    comparePrice: 'السعر قبل التخفيض (اختياري)',
    image: 'رابط الصورة',
    uploadLabel: 'صور المنتج',
    uploadHint: 'اختر حتى 4 صور — تُرفع مباشرة من جهازك',
    addPhotos: 'رفع صور',
    sizes: 'المقاسات',
    colors: 'الألوان',
    nameRequired: 'اسم المنتج مطلوب.',
    priceRequired: 'أدخل سعراً صحيحاً أكبر من صفر.',
    statuses: { pending: 'في الانتظار', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغي' },
  },
  fr: {
    title: 'Espace vendeur',
    subtitle: 'Vos produits et commandes sur Elbasni',
    products: 'Produits publiés',
    toFulfil: 'Commandes à préparer',
    revenue: 'Revenu du mois',
    viewStore: 'Voir la boutique',
    signOut: 'Se déconnecter',
    ordersTitle: 'Commandes',
    ordersHint: 'Mettez à jour le statut de chaque commande — « Livrée » signifie que le colis est arrivé chez le client et apparaît immédiatement dans l\'admin.',
    customer: 'Client',
    wilaya: 'Wilaya',
    items: 'Articles',
    total: 'Total',
    status: 'Statut',
    emptyOrders: 'Aucune commande dans votre boutique pour le moment.',
    myShop: 'Ma boutique',
    editShop: 'Modifier la boutique',
    save: 'Enregistrer',
    cancel: 'Annuler',
    saved: 'Enregistré',
    shopName: 'Nom de la boutique',
    imageUrl: 'URL de la couverture',
    productsUnit: 'produits',
    sells: 'Vend',
    productsTitle: 'Mes produits',
    addProduct: 'Ajouter un produit',
    editProduct: 'Modifier le produit',
    deleteProduct: 'Supprimer',
    confirmDelete: 'Confirmer ? Action définitive.',
    mineBadge: 'Le mien',
    catalogBadge: 'Catalogue',
    emptyProducts: 'Aucun produit — ajoutez le premier.',
    productName: 'Nom du produit *',
    description: 'Description',
    customColor: 'Autre couleur ? Écrivez-la ici',
    addColor: 'Ajouter',
    category: 'Catégorie',
    price: 'Prix (DZD) *',
    comparePrice: 'Prix avant remise (optionnel)',
    image: 'URL de l\'image',
    uploadLabel: 'Photos du produit',
    uploadHint: 'Jusqu\'à 4 photos — envoyées directement depuis votre appareil',
    addPhotos: 'Ajouter des photos',
    sizes: 'Tailles',
    colors: 'Couleurs',
    nameRequired: 'Le nom du produit est requis.',
    priceRequired: 'Entrez un prix valide supérieur à 0.',
    statuses: { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' },
  },
  en: {
    title: 'Seller panel',
    subtitle: 'Your products and orders on Elbasni',
    products: 'Published products',
    toFulfil: 'Orders to prepare',
    revenue: 'Revenue this month',
    viewStore: 'View store',
    signOut: 'Sign out',
    ordersTitle: 'Orders',
    ordersHint: 'Update each order\'s status — "Delivered" means the goods reached the customer and shows up in the admin panel right away.',
    customer: 'Customer',
    wilaya: 'Wilaya',
    items: 'Items',
    total: 'Total',
    status: 'Status',
    emptyOrders: 'No orders in your shop yet.',
    myShop: 'My shop',
    editShop: 'Edit shop',
    save: 'Save',
    cancel: 'Cancel',
    saved: 'Saved',
    shopName: 'Shop name',
    imageUrl: 'Cover image URL',
    productsUnit: 'products',
    sells: 'Sells',
    productsTitle: 'My products',
    addProduct: 'Add product',
    editProduct: 'Edit product',
    deleteProduct: 'Delete',
    confirmDelete: 'Are you sure? This is permanent.',
    mineBadge: 'Mine',
    catalogBadge: 'Catalog',
    emptyProducts: 'No products yet — add the first one.',
    productName: 'Product name *',
    description: 'Description',
    customColor: 'Another color? Type it here',
    addColor: 'Add',
    category: 'Category',
    price: 'Price (DZD) *',
    comparePrice: 'Price before discount (optional)',
    image: 'Image URL',
    uploadLabel: 'Product photos',
    uploadHint: 'Pick up to 4 photos — uploaded directly from your device',
    addPhotos: 'Upload photos',
    sizes: 'Sizes',
    colors: 'Colors',
    nameRequired: 'The product name is required.',
    priceRequired: 'Enter a valid price greater than 0.',
    statuses: { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' },
  },
} as const;

const STATUS_BADGES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-sky-100 text-sky-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const COLOR_HEX: Record<string, string> = {
  Black: '#181818', Grey: '#9aa0a6', Sand: '#d9c9a3', Olive: '#6f7d3c',
  Navy: '#22385c', Blue: '#42608f', Khaki: '#bfb08a', Ecru: '#e9e2cf', White: '#ffffff',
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

/** Loads an image file, downscales it to ≤1200px and returns a JPEG data URL. */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1200;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('canvas unavailable'));
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image load failed'));
    };
    img.src = url;
  });
}

interface ProductDraft {
  name: string;
  description: string;
  categorySlug: string;
  price: string;
  comparePrice: string;
  images: string[];
  sizes: string[];
  colors: string[];
  customColor: string;
}

const EMPTY_DRAFT: ProductDraft = {
  name: '', description: '', categorySlug: 'hoodies', price: '', comparePrice: '', images: [],
  sizes: ['M'], colors: ['Black'], customColor: '',
};

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const COLOR_PALETTE = ['Black', 'White', 'Grey', 'Navy', 'Blue', 'Khaki', 'Olive', 'Sand', 'Ecru'];

/** Seller home — guarded to SELLER (or ADMIN) sessions. Each seller runs his
 *  own shop (mixed products), manages his catalog, and confirms delivery. */
export default function SellerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { language, setLanguage } = useLanguageStore();
  const localOrders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const collections = useCategoriesStore((s) => s.collections);
  const branding = useShopsStore((s) => s.branding);
  const setBranding = useShopsStore((s) => s.setBranding);
  const customProducts = useProductsStore((s) => s.products);
  const addProduct = useProductsStore((s) => s.addProduct);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const removeProduct = useProductsStore((s) => s.removeProduct);
  const [mounted, setMounted] = useState(false);
  const [dbOrders, setDbOrders] = useState<PlacedOrder[]>([]);
  const [editingShop, setEditingShop] = useState(false);
  const [shopForm, setShopForm] = useState({ displayName: '', image: '' });
  const [justSaved, setJustSaved] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const role = session?.user?.role;
  const isSeller = status === 'authenticated' && (role === 'SELLER' || role === 'ADMIN');
  const profile = sellerById(session?.user?.sellerId);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/seller/login');
    } else if (status === 'authenticated' && !isSeller) {
      router.replace('/seller/login');
    }
  }, [status, isSeller, router]);

  // Merge DB orders (source of truth across devices) with this browser's
  // local orders; DB wins on duplicates.
  useEffect(() => {
    if (!isSeller) return;
    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.orders) setDbOrders(j.orders);
      })
      .catch(() => {});
  }, [isSeller]);

  const merged = useMemo(() => {
    const byId = new Map<string, PlacedOrder>();
    for (const o of localOrders) byId.set(o.id, o);
    for (const o of dbOrders) byId.set(o.id, o);
    return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [localOrders, dbOrders]);

  const currentLanguage = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  // This seller's catalog: mock products attributed to him + his own customs.
  // (getMockProducts now merges customs from the products store.)
  const myProducts = useMemo(() => {
    const all = productService.getMockProducts().products.filter((p) => p.details.status === 'active');
    return profile ? all.filter((p) => sellerIdOfProduct(p) === profile.id) : all;
  }, [profile, customProducts]);

  const myOrders = useMemo(() => {
    if (!profile) return merged;
    return merged.filter(
      (o) =>
        o.sellerId === profile.id ||
        o.items.some((i) => i.productId && sellerIdOfProduct({ id: i.productId }) === profile.id)
    );
  }, [merged, profile]);

  const setStatus = (id: string, next: OrderStatus) => {
    updateOrderStatus(id, next);
    setDbOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: next } : o)));
    fetch('/api/orders/status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, status: next }),
    }).catch(() => {});
  };

  if (!isSeller) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-300">
        <BrandMark className="h-14 w-14 animate-pulse" />
        <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
      </div>
    );
  }

  const toFulfil = myOrders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
  const revenue = myOrders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);

  const stats: Array<{ label: string; value: string; icon: ComponentType<{ className?: string }> }> = [
    { label: t.products, value: String(myProducts.length), icon: Package },
    { label: t.toFulfil, value: String(toFulfil), icon: ShoppingBag },
    { label: t.revenue, value: `${revenue.toLocaleString('fr-DZ')} DZD`, icon: Banknote },
  ];

  const handleSignOut = () => {
    clearRoleCookie();
    signOut({ callbackUrl: '/welcome' });
  };

  const displayName = profile ? branding[profile.id]?.displayName?.trim() || profile.name : null;
  const shopCover = profile
    ? branding[profile.id]?.image?.trim() || myProducts[0]?.images[0]?.url
    : undefined;
  const soldCategories = [...new Set(myProducts.map((p) => p.category_id))].map(
    (slug) => collections.find((c) => c.slug === slug)
  ).filter(Boolean);

  const flagSaved = () => {
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
  };

  const startEditShop = () => {
    if (!profile) return;
    setShopForm({
      displayName: branding[profile.id]?.displayName?.trim() || profile.name,
      image: branding[profile.id]?.image?.trim() || '',
    });
    setEditingShop(true);
  };

  const saveShop = () => {
    if (!profile) return;
    setBranding(profile.id, {
      displayName: shopForm.displayName.trim() || undefined,
      image: shopForm.image.trim() || undefined,
    });
    setEditingShop(false);
    flagSaved();
  };

  // ---------- Product CRUD (seller's own custom products) ----------

  const uniqueHandle = (base: string, exceptId?: string) => {
    const taken = new Set(productService.getMockProducts().products.map((p) => p.handle));
    let handle = base || 'product';
    let n = 2;
    while (taken.has(handle) && handle !== (myProducts.find((p) => p.id === exceptId)?.handle || '')) {
      handle = `${base}-${n++}`;
    }
    return handle;
  };

  const buildProduct = (existing?: Product): Product | null => {
    if (!draft.name.trim()) {
      setFormError(t.nameRequired);
      return null;
    }
    const price = Math.round(Number(draft.price));
    if (!price || price <= 0) {
      setFormError(t.priceRequired);
      return null;
    }
    const compareAt = Math.round(Number(draft.comparePrice));
    const sizeList = draft.sizes.length ? draft.sizes : ['M'];
    const colorList = draft.colors.length ? draft.colors : ['Black'];
    const handle = existing?.handle || uniqueHandle(slugify(draft.name));
    const variants = sizeList
      .flatMap((size) => colorList.map((color) => ({ size, color })))
      .slice(0, 8)
      .map((v, i) => ({
        id: `${handle}-v${i + 1}`,
        size: v.size,
        color: v.color,
        color_hex: COLOR_HEX[v.color] || '#111111',
        sku: `${handle.toUpperCase()}-${i + 1}`,
        price,
        compare_at_price: compareAt > price ? compareAt : undefined,
        inventory_quantity: 10,
      }));
    return {
      id: existing?.id || `custom-${Date.now().toString(36)}`,
      handle,
      slug: handle,
      category_id: draft.categorySlug,
      sellerId: profile?.id,
      created_at: existing?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      details: {
        title: draft.name.trim(),
        title_ar: draft.name.trim(),
        title_fr: draft.name.trim(),
        title_en: draft.name.trim(),
        description: draft.description.trim(),
        description_ar: draft.description.trim(),
        description_fr: draft.description.trim(),
        description_en: draft.description.trim(),
        vendor: displayName || profile?.name || 'Elbasni',
        product_type: draft.categorySlug,
        tags: [],
        status: 'active',
        featured: false,
        new_arrival: true,
        on_sale: compareAt > price,
      },
      images: (draft.images.length
        ? draft.images
        : ['/images/photos/hoodie-020.jpg']
      ).map((url, i) => ({
        id: `img-${i}`,
        url,
        alt: draft.name.trim(),
        position: i,
      })),
      variants,
    };
  };

  const submitProduct = () => {
    const existing = editingProductId
      ? myProducts.find((p) => p.id === editingProductId)
      : undefined;
    const product = buildProduct(existing);
    if (!product || !profile) return;
    if (existing) {
      updateProduct(existing.id, product);
    } else {
      addProduct(product);
    }
    setShowProductForm(false);
    setEditingProductId(null);
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    flagSaved();
  };

  const startEditProduct = (product: Product) => {
    setDraft({
      name: product.details.title_en || product.details.title || '',
      description: product.details.description_en || product.details.description || '',
      categorySlug: product.category_id || collections[0]?.slug || 'hoodies',
      price: String(product.variants[0]?.price ?? ''),
      comparePrice: String(product.variants[0]?.compare_at_price ?? ''),
      images: product.images.map((im) => im.url),
      sizes: [...new Set(product.variants.map((v) => v.size))],
      colors: [...new Set(product.variants.map((v) => v.color))],
      customColor: '',
    });
    setEditingProductId(product.id);
    setShowProductForm(true);
    setFormError(null);
  };

  const productTitle = (p: Product) => productDisplayName(p);

  const shopInputClass =
    'w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20';
  const shopLabelClass = 'mb-1.5 block text-xs font-semibold text-neutral-500';

  const toggleDraftList = (key: 'sizes' | 'colors', value: string) =>
    setDraft((d) => {
      const list = d[key].includes(value) ? d[key].filter((x) => x !== value) : [...d[key], value];
      return key === 'sizes' ? { ...d, sizes: list } : { ...d, colors: list };
    });

  const addCustomColor = () => {
    const c = draft.customColor.trim();
    if (!c) return;
    setDraft((d) => ({
      ...d,
      colors: d.colors.includes(c) ? d.colors : [...d.colors, c],
      customColor: '',
    }));
  };

  const onPickImages = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = Math.max(0, 4 - draft.images.length);
    const picked = Array.from(files).slice(0, room);
    const urls: string[] = [];
    for (const f of picked) {
      try {
        urls.push(await fileToDataUrl(f));
      } catch {
        // skip unreadable file
      }
    }
    if (urls.length) {
      setDraft((d) => ({ ...d, images: [...d.images, ...urls].slice(0, 4) }));
    }
  };

  const chipClass = (active: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all',
      active
        ? 'border-neutral-900 bg-neutral-900 text-white'
        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
    );

  const renderProductFields = () => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="block">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.productName}</span>
        <input type="text" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className={shopInputClass} />
      </label>
      <label className="block sm:col-span-2">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.description}</span>
        <input type="text" value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} className={shopInputClass} />
      </label>
      <label className="block">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.category}</span>
        <select value={draft.categorySlug} onChange={(e) => setDraft((d) => ({ ...d, categorySlug: e.target.value }))} className={cn(shopInputClass, isRTL && 'font-arabic')}>
          {collections.map((c) => (
            <option key={c.slug} value={c.slug}>{collectionName(c, currentLanguage)}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.price}</span>
        <input type="number" min={1} value={draft.price} onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))} className={shopInputClass} />
      </label>
      <label className="block">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.comparePrice}</span>
        <input type="number" min={0} value={draft.comparePrice} onChange={(e) => setDraft((d) => ({ ...d, comparePrice: e.target.value }))} className={shopInputClass} />
      </label>
      <div className="sm:col-span-2 lg:col-span-3">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.uploadLabel}</span>
        <label
          htmlFor="seller-images"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void onPickImages(e.dataTransfer.files);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center transition-colors hover:border-primary-500 hover:bg-primary-50/50"
        >
          <span className={cn('text-sm font-semibold text-neutral-700', isRTL && 'font-arabic')}>{t.addPhotos}</span>
          <span className={cn('text-xs text-neutral-400', isRTL && 'font-arabic')}>{t.uploadHint}</span>
        </label>
        <input
          id="seller-images"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void onPickImages(e.target.files);
            e.target.value = '';
          }}
        />
        {draft.images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {draft.images.map((src, i) => (
              <span key={i} className="group relative h-20 w-20 overflow-hidden rounded-xl border border-neutral-200">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label={t.cancel}
                  onClick={() => setDraft((d) => ({ ...d, images: d.images.filter((_, j) => j !== i) }))}
                  className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.sizes}</span>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleDraftList('sizes', s)}
              aria-pressed={draft.sizes.includes(s)}
              className={chipClass(draft.sizes.includes(s))}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.colors}</span>
        <div className="flex flex-wrap gap-2">
          {[...COLOR_PALETTE, ...draft.colors.filter((c) => !COLOR_PALETTE.includes(c))].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggleDraftList('colors', c)}
              aria-pressed={draft.colors.includes(c)}
              className={chipClass(draft.colors.includes(c))}
            >
              <span
                className="h-3 w-3 rounded-full border border-black/10"
                style={{ backgroundColor: COLOR_HEX[c] || '#111111' }}
              />
              {c}
            </button>
          ))}
        </div>
        <div className="mt-2 flex max-w-sm gap-2">
          <input
            type="text"
            value={draft.customColor}
            onChange={(e) => setDraft((d) => ({ ...d, customColor: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomColor();
              }
            }}
            placeholder={t.customColor}
            className={shopInputClass}
          />
          <button
            type="button"
            onClick={addCustomColor}
            className={cn(
              'shrink-0 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-700 transition-colors hover:border-neutral-400',
              isRTL && 'font-arabic'
            )}
          >
            {t.addColor}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-neutral-100">
      <header className="border-b border-white/10 bg-neutral-950 text-white">
        <div className="container-custom flex items-center justify-between py-4">
          <Link href="/intro" className="group flex items-center gap-3" aria-label="Elbasni">
            <BrandMark className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
            <span className="leading-tight">
              <span className={cn('block font-display text-lg font-bold', isRTL && 'font-arabic')}>
                {isRTL ? 'البسني' : 'Elbasni'}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-primary-400">
                {displayName || t.title}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" role="group" aria-label="Language">
              {(['ar', 'fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-pressed={currentLanguage === lang}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-200',
                    currentLanguage === lang
                      ? 'bg-primary-500 text-neutral-950 shadow-md shadow-primary-500/30'
                      : 'text-neutral-400 hover:bg-white/10 hover:text-white',
                    lang === 'ar' && 'font-arabic'
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
          >
            <LogOut className={cn('h-4 w-4', isRTL && '-scale-x-100')} />
            <span className={cn(isRTL && 'font-arabic')}>{t.signOut}</span>
          </button>
          </div>
        </div>
      </header>

      <div className="container-custom space-y-8 py-10">
        <div className="animate-fade-up flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className={cn('font-display text-3xl font-bold text-neutral-900', isRTL && 'font-arabic')}>{t.title}</h1>
            <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>
              {t.subtitle}
              {displayName ? ` — ${displayName}` : ''}
            </p>
          </div>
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
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/15 text-primary-700">
                  <Icon className="h-5 w-5" />
                </span>
                <p className={cn('mt-4 text-xs font-medium uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-neutral-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* My shop — the seller manages his own storefront */}
        {profile && (
          <section
            className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm"
            style={{ animationDelay: '200ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
                {t.myShop}
              </h2>
              {!editingShop && (
                <button
                  type="button"
                  onClick={startEditShop}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50',
                    isRTL && 'font-arabic'
                  )}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {t.editShop}
                </button>
              )}
            </div>

            <div className="mt-4 flex items-start gap-4">
              {shopCover && (
                <img src={shopCover} alt={displayName || profile.name} className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
              )}
              <div className="min-w-0">
                <p className={cn('font-display text-base font-bold text-neutral-900', isRTL && 'font-arabic')}>
                  {displayName}
                </p>
                <p dir="ltr" className="mt-0.5 text-left font-mono text-xs text-neutral-400">
                  {profile.email}
                </p>
                <p className={cn('mt-1 text-xs font-semibold text-primary-700', isRTL && 'font-arabic')}>
                  {myProducts.length.toLocaleString('fr-DZ')} {t.productsUnit}
                </p>
                {soldCategories.length > 0 && (
                  <p className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className={cn('text-[11px] font-semibold uppercase tracking-wide text-neutral-400', isRTL && 'font-arabic')}>
                      {t.sells}:
                    </span>
                    {soldCategories.map((c) => (
                      <span
                        key={c!.slug}
                        className={cn('rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-600', isRTL && 'font-arabic')}
                      >
                        {collectionName(c!, currentLanguage)}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </div>

            {editingShop && (
              <div className="mt-5 rounded-xl border border-primary-200 bg-primary-50/40 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.shopName}</span>
                    <input
                      type="text"
                      value={shopForm.displayName}
                      onChange={(e) => setShopForm((prev) => ({ ...prev, displayName: e.target.value }))}
                      className={shopInputClass}
                    />
                  </label>
                  <label className="block">
                    <span className={cn(shopLabelClass, isRTL && 'font-arabic')}>{t.imageUrl}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={shopForm.image}
                      onChange={(e) => setShopForm((prev) => ({ ...prev, image: e.target.value }))}
                      className={shopInputClass}
                    />
                  </label>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveShop}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400',
                      isRTL && 'font-arabic'
                    )}
                  >
                    <Check className="h-4 w-4" />
                    {t.save}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingShop(false)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50',
                      isRTL && 'font-arabic'
                    )}
                  >
                    <X className="h-4 w-4" />
                    {t.cancel}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* My products — see, add, edit, delete (own customs are editable) */}
        <section
          className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
          style={{ animationDelay: '240ms' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-6 py-5">
            <h2 className={cn('flex items-center gap-2 font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
              <Package className="h-5 w-5 text-primary-600" />
              {t.productsTitle}
              <span className="text-xs font-medium text-neutral-400">({myProducts.length})</span>
            </h2>
            {profile && !showProductForm && (
              <button
                type="button"
                onClick={() => {
                  setDraft(EMPTY_DRAFT);
                  setEditingProductId(null);
                  setFormError(null);
                  setShowProductForm(true);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400',
                  isRTL && 'font-arabic'
                )}
              >
                <Plus className="h-4 w-4" />
                {t.addProduct}
              </button>
            )}
          </div>

          {showProductForm && (
            <div className="border-b border-primary-100 bg-primary-50/40 px-6 py-5">
              <h3 className={cn('mb-4 font-display text-base font-bold text-neutral-900', isRTL && 'font-arabic')}>
                {editingProductId ? t.editProduct : t.addProduct}
              </h3>
              {renderProductFields()}
              {formError && (
                <p role="alert" className={cn('mt-3 text-sm font-medium text-red-600', isRTL && 'font-arabic')}>
                  {formError}
                </p>
              )}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={submitProduct}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400',
                    isRTL && 'font-arabic'
                  )}
                >
                  <Check className="h-4 w-4" />
                  {t.save}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false);
                    setEditingProductId(null);
                    setFormError(null);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-neutral-50',
                    isRTL && 'font-arabic'
                  )}
                >
                  <X className="h-4 w-4" />
                  {t.cancel}
                </button>
              </div>
            </div>
          )}

          {myProducts.length === 0 ? (
            <p className={cn('px-6 py-12 text-center text-sm text-neutral-500', isRTL && 'font-arabic')}>
              {t.emptyProducts}
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {myProducts.map((product) => {
                const isMine = !!profile && product.sellerId === profile.id;
                const category = collections.find((c) => c.slug === product.category_id);
                const isConfirming = confirmingDeleteId === product.id;
                return (
                  <li key={product.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
                    <img
                      src={product.images[0]?.url || '/placeholder-product-large.jpg'}
                      alt={productTitle(product)}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn('flex flex-wrap items-center gap-2 font-medium text-neutral-900', isRTL && 'font-arabic')}>
                        {productTitle(product)}
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-bold',
                            isMine ? 'bg-primary-50 text-primary-700' : 'bg-neutral-100 text-neutral-500',
                            isRTL && 'font-arabic'
                          )}
                        >
                          {isMine ? t.mineBadge : t.catalogBadge}
                        </span>
                      </p>
                      <p className={cn('mt-0.5 text-xs text-neutral-500', isRTL && 'font-arabic')}>
                        {category ? collectionName(category, currentLanguage) : product.category_id} ·{' '}
                        {(product.variants[0]?.price ?? 0).toLocaleString('fr-DZ')} DZD
                      </p>
                    </div>
                    {profile && (
                      <div className="flex items-center gap-2">
                        {isConfirming ? (
                          <>
                            <span className={cn('text-xs font-semibold text-red-600', isRTL && 'font-arabic')}>
                              {t.confirmDelete}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                removeProduct(product.id);
                                setConfirmingDeleteId(null);
                                flagSaved();
                              }}
                              className={cn('rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-700', isRTL && 'font-arabic')}
                            >
                              {t.deleteProduct}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteId(null)}
                              className={cn('rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-50', isRTL && 'font-arabic')}
                            >
                              {t.cancel}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditProduct(product)}
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50',
                                isRTL && 'font-arabic'
                              )}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              {t.editProduct}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteId(product.id)}
                              aria-label={`${t.deleteProduct} ${productTitle(product)}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className={cn(isRTL && 'font-arabic')}>{t.deleteProduct}</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Orders — seller updates status (delivered = goods reached customer) */}
        <section
          className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
          style={{ animationDelay: '260ms' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-6 py-5">
            <div>
              <h2 className={cn('flex items-center gap-2 font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
                <Truck className="h-5 w-5 text-primary-600" />
                {t.ordersTitle}
              </h2>
              <p className={cn('mt-1 max-w-xl text-xs text-neutral-500', isRTL && 'font-arabic')}>{t.ordersHint}</p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
            >
              <Store className="h-4 w-4" />
              <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <p className={cn('px-6 py-12 text-center text-sm text-neutral-500', isRTL && 'font-arabic')}>
              {t.emptyOrders}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50 text-neutral-500">
                    <th className="px-6 py-3 text-start font-medium">ID</th>
                    <th className={cn('px-6 py-3 text-start font-medium', isRTL && 'font-arabic')}>{t.customer}</th>
                    <th className={cn('hidden px-6 py-3 text-start font-medium md:table-cell', isRTL && 'font-arabic')}>{t.wilaya}</th>
                    <th className={cn('hidden px-6 py-3 text-start font-medium lg:table-cell', isRTL && 'font-arabic')}>{t.items}</th>
                    <th className={cn('px-6 py-3 text-end font-medium', isRTL && 'font-arabic')}>{t.total}</th>
                    <th className={cn('px-6 py-3 text-end font-medium', isRTL && 'font-arabic')}>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {myOrders.map((order) => (
                    <tr key={order.id} className="border-b border-neutral-50 transition-colors last:border-0 hover:bg-neutral-50">
                      <td className="px-6 py-3.5 font-mono text-xs font-medium text-neutral-500">{order.id}</td>
                      <td className="px-6 py-3.5">
                        <span className={cn('block font-medium text-neutral-900', isRTL && 'font-arabic')}>
                          {order.customer.fullName}
                        </span>
                        <span className="block text-xs text-neutral-500">{order.customer.phone}</span>
                      </td>
                      <td className={cn('hidden px-6 py-3.5 text-neutral-600 md:table-cell', isRTL && 'font-arabic')}>
                        {communeDisplayName(order.customer.wilayaCode, order.customer.communeCode, order.customer.commune, currentLanguage)}
                        {order.customer.wilayaCode || order.customer.wilaya ? ` — ${wilayaDisplayName(order.customer.wilayaCode, order.customer.wilaya, currentLanguage)}` : ''}
                      </td>
                      <td className={cn('hidden px-6 py-3.5 text-neutral-600 lg:table-cell', isRTL && 'font-arabic')}>
                        {order.items[0] ? `${order.items[0].name} ×${order.items.reduce((s, i) => s + i.quantity, 0)}` : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-end font-semibold text-neutral-900">
                        {order.total.toLocaleString('fr-DZ')} DZD
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        <select
                          value={order.status}
                          onChange={(e) => setStatus(order.id, e.target.value as OrderStatus)}
                          aria-label={`${order.id} — ${t.status}`}
                          className={cn(
                            'cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none ring-1 ring-transparent transition-all focus:ring-primary-400',
                            STATUS_BADGES[order.status],
                            isRTL && 'font-arabic'
                          )}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s} className="bg-white text-neutral-800">
                              {t.statuses[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <div className="bg-neutral-950">
        <IntroFooter />
      </div>
    </main>
  );
}
