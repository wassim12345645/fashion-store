'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Check } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import productService from '@/services/productService';
import { useCartStore } from '@/store/useCartStore';
import type { Product, ProductVariant } from '@/types/product';
import { formatPrice } from '@/lib/utils';
import { STORE_WHATSAPP_PHONE } from '@/lib/whatsapp';

// The WebGL viewer never runs on the server; a shimmer stands in for it.
const ProductViewer3D = dynamic(() => import('@/components/three/ProductViewer3D'), {
  ssr: false,
  loading: () => <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-neutral-200/70" />,
});

// Localised colourway names (variant data stores English colour names).
const COLOR_LABELS: Record<string, { ar: string; fr: string; en: string }> = {
  Black: { ar: 'أسود', fr: 'Noir', en: 'Black' },
  Grey: { ar: 'رمادي', fr: 'Gris', en: 'Grey' },
  Sand: { ar: 'رملي', fr: 'Sable', en: 'Sand' },
  Olive: { ar: 'زيتوني', fr: 'Olive', en: 'Olive' },
  Navy: { ar: 'كحلي', fr: 'Marine', en: 'Navy' },
  Blue: { ar: 'أزرق', fr: 'Bleu', en: 'Blue' },
  Khaki: { ar: 'كاكي', fr: 'Kaki', en: 'Khaki' },
  Ecru: { ar: 'بيج', fr: 'Écru', en: 'Ecru' },
  White: { ar: 'أبيض', fr: 'Blanc', en: 'White' },
};

interface ProductDetailPageProps {
  params: { handle: string };
}

function DetailSkeleton({ rtl }: { rtl: boolean }) {
  return (
    <div className="container-custom py-10" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="mb-8 h-4 w-56 animate-pulse rounded bg-neutral-200" />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-neutral-200" />
        <div className="space-y-5">
          <div className="h-4 w-28 animate-pulse rounded bg-neutral-200" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-neutral-200" />
          <div className="h-7 w-40 animate-pulse rounded bg-neutral-200" />
          <div className="space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-neutral-200" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-neutral-200" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
          </div>
          <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  useEffect(() => {
    let cancelled = false;
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const found = await productService.getById(params.handle);
        if (cancelled) return;
        if (!found) {
          setError(dictionary.common.product_not_found);
          return;
        }
        setProduct(found);
        setSize(null);
        setColor(null);
        setQuantity(1);
        setActiveImage(0);
      } catch (err) {
        console.error('Failed to load product:', err);
        if (!cancelled) setError(dictionary.common.error_loading_product);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [params.handle, language]);

  const sizes = useMemo(
    () => Array.from(new Set((product?.variants ?? []).map((variant) => variant.size))),
    [product]
  );

  const colorOptions = useMemo(() => {
    const seen = new Map<string, string>();
    (product?.variants ?? []).forEach((variant) => {
      if (!seen.has(variant.color)) seen.set(variant.color, variant.color_hex);
    });
    return Array.from(seen.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const effectiveSize = size ?? sizes[0];
  const effectiveColor = color ?? colorOptions[0]?.name;

  const selectedVariant: ProductVariant | undefined =
    product?.variants.find(
      (variant) => variant.size === effectiveSize && variant.color === effectiveColor
    ) ??
    product?.variants.find((variant) => variant.color === effectiveColor) ??
    product?.variants.find((variant) => variant.size === effectiveSize) ??
    product?.variants[0];

  const stock = selectedVariant?.inventory_quantity ?? 0;
  const maxQuantity = Math.max(1, Math.min(stock || 10, 10));

  if (loading) return <DetailSkeleton rtl={isRTL} />;

  if (error || !product) {
    return (
      <div className="container-custom py-24 text-center" dir={isRTL ? 'rtl' : 'ltr'}>
        <p className="text-lg text-neutral-600">{error ?? dictionary.common.product_not_found}</p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          {dictionary.common.browse_products}
        </Link>
      </div>
    );
  }

  const defaultVariant = product.variants[0];
  const priceInfo = productService.getPriceInfo(selectedVariant ?? defaultVariant);
  const rating = productService.getRating(product.variants.length);
  const title =
    currentLanguage === 'ar'
      ? product.details.title_ar || product.details.title
      : currentLanguage === 'fr'
      ? product.details.title_fr || product.details.title
      : product.details.title_en || product.details.title;

  const description =
    currentLanguage === 'ar'
      ? product.details.description_ar || product.details.description
      : currentLanguage === 'fr'
      ? product.details.description_fr || product.details.description
      : product.details.description_en || product.details.description;

  const mainImage = product.images[activeImage]?.url || product.images[0]?.url || '';

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem(product, selectedVariant, quantity);

    // The whole toast is one big button: clicking it (or the Cart pill)
    // goes straight to the full cart page.
    const successTitle = isRTL
      ? 'تمت الإضافة إلى السلة'
      : currentLanguage === 'fr'
      ? 'Ajouté au panier'
      : 'Added to cart';
    const cartLabel = isRTL ? 'السلة' : currentLanguage === 'fr' ? 'Panier' : 'Cart';
    const description = `${title} · ${formatPrice(selectedVariant.price, currentLanguage)}`;

    toast.custom(
      (id) => (
        <button
          type="button"
          dir={isRTL ? 'rtl' : 'ltr'}
          onClick={() => {
            toast.dismiss(id);
            router.push('/cart');
          }}
          className="relative flex w-full cursor-pointer items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-start shadow-lg transition-colors hover:bg-green-100/70"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-green-900">{successTitle}</span>
            <span className="block truncate text-xs text-green-700">{description}</span>
          </span>
          <span className="shrink-0 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-semibold text-white">
            {cartLabel}
          </span>
          <span
            role="button"
            aria-label={label('إغلاق', 'Fermer', 'Close')}
            onClick={(event) => {
              event.stopPropagation();
              toast.dismiss(id);
            }}
            className="absolute -top-2 -end-2 flex h-5 w-5 items-center justify-center rounded-full border border-neutral-200 bg-white text-[11px] leading-none text-neutral-500 shadow"
          >
            ✕
          </span>
        </button>
      ),
      {
        duration: 4000,
        className: '!border-0 !bg-transparent !p-0 !shadow-none',
      }
    );
  };

  const shareOnWhatsApp = () => {
    const message = `${isRTL ? 'أنا مهتم بمنتج' : currentLanguage === 'fr' ? 'Je suis intéressé par' : 'I am interested in'} ${title}.`;
    window.open(`https://wa.me/${STORE_WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const colorLabel = (name: string) =>
    COLOR_LABELS[name]
      ? currentLanguage === 'ar'
        ? COLOR_LABELS[name].ar
        : currentLanguage === 'fr'
        ? COLOR_LABELS[name].fr
        : COLOR_LABELS[name].en
      : name;

  // Changing colour also swaps the gallery photo to that colourway
  // (images are ordered one photo per colour, in variant order).
  const handleColorSelect = (nextColor: string) => {
    setColor(nextColor);
    const colorIndex = colorOptions.findIndex((option) => option.name === nextColor);
    if (colorIndex >= 0 && colorIndex < product.images.length) {
      setActiveImage(colorIndex);
    }
    const hasCurrentSize = product.variants.some(
      (variant) => variant.color === nextColor && variant.size === effectiveSize
    );
    if (!hasCurrentSize) {
      const firstForColor = product.variants.find((variant) => variant.color === nextColor);
      if (firstForColor) setSize(firstForColor.size);
    }
  };

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Breadcrumb */}
      <nav
        className="border-b border-neutral-100 bg-neutral-50/60"
        aria-label={label('مسار التنقل', 'Fil d’Ariane', 'Breadcrumb')}
      >
        <div className="container-custom flex items-center gap-2 py-3 text-sm text-neutral-500">
          <Link href="/" className="transition-colors hover:text-primary-600">
            {label('الرئيسية', 'Accueil', 'Home')}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="transition-colors hover:text-primary-600">
            {label('المنتجات', 'Produits', 'Products')}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-neutral-900">{title}</span>
        </div>
      </nav>

      <motion.main
        key={product.id}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="container-custom grid gap-10 py-10 lg:grid-cols-2 lg:gap-14"
      >
        {/* Gallery — real 3D presentation */}
        <section className="space-y-4">
          <ProductViewer3D src={mainImage} alt={title} className="aspect-[4/5] w-full" />

          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`${label('صورة', 'Image', 'Image')} ${index + 1}`}
                  aria-current={index === activeImage}
                  className={`h-20 w-16 overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                    index === activeImage
                      ? 'border-primary-500 opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={image.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Information column */}
        <section className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
            {product.details.vendor}
          </p>

          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-neutral-900 sm:text-4xl">
            {title}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((index) => (
                <span
                  key={index}
                  className={`text-sm ${
                    index < Math.round(rating.average) ? 'text-amber-400' : 'text-neutral-200'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-sm text-neutral-500">
              ({rating.count} {label('تقييم', 'Avis', 'Reviews')})
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-neutral-900">
              {formatPrice(selectedVariant?.price ?? 0, currentLanguage)}
            </span>
            {selectedVariant?.compare_at_price &&
              selectedVariant.compare_at_price > (selectedVariant?.price ?? 0) && (
                <span className="text-xl text-neutral-400 line-through">
                  {formatPrice(selectedVariant.compare_at_price, currentLanguage)}
                </span>
              )}
            {priceInfo.discount_percent && (
              <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-700">
                -{priceInfo.discount_percent}%
              </span>
            )}
          </div>

          <p className="mt-4 max-w-prose leading-relaxed text-neutral-600">{description}</p>

          {/* Colour */}
          {colorOptions.length > 0 && (
            <div className="mt-7">
              <p className="mb-2 text-sm font-semibold text-neutral-900">
                {label('اللون', 'Couleur', 'Colour')}
                <span className="ms-2 font-normal text-neutral-500">{colorLabel(effectiveColor ?? '')}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => handleColorSelect(option.name)}
                    aria-pressed={effectiveColor === option.name}
                    title={colorLabel(option.name)}
                    className={`h-9 w-9 rounded-full border-2 transition-transform duration-150 ${
                      effectiveColor === option.name
                        ? 'scale-110 border-neutral-900'
                        : 'border-neutral-200 hover:scale-105'
                    }`}
                    style={{ backgroundColor: option.hex || '#111111' }}
                  >
                    <span className="sr-only">{colorLabel(option.name)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          {sizes.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-neutral-900">
                  {label('القياس', 'Taille', 'Size')}
                </p>
                <span className="text-xs text-neutral-500">
                  {label('قياسات متوفرة', 'Tailles disponibles', 'Size guide')}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSize(option)}
                    aria-pressed={effectiveSize === option}
                    className={`min-w-[3rem] rounded-xl border px-3 py-2 text-sm font-semibold transition-all duration-150 ${
                      effectiveSize === option
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock */}
          <p className="mt-4 text-sm">
            {stock > 0 ? (
              <span className="text-green-600">
                {label('متوفر في المخزون', 'En stock', 'In stock')} ({stock})
              </span>
            ) : (
              <span className="text-red-500">{label('نفد المخزون', 'Rupture de stock', 'Out of stock')}</span>
            )}
          </p>

          {/* Quantity + add to cart */}
          <div className="mt-6 flex flex-wrap items-stretch gap-3">
            <div className="flex items-center rounded-xl border border-neutral-200">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                aria-label={label('إنقاص الكمية', 'Diminuer', 'Decrease quantity')}
                className="h-12 w-12 text-lg text-neutral-600 transition-colors hover:text-neutral-900 disabled:opacity-40"
              >
                −
              </button>
              <span
                className="w-10 text-center font-semibold text-neutral-900"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                disabled={quantity >= maxQuantity}
                aria-label={label('زيادة الكمية', 'Augmenter', 'Increase quantity')}
                className="h-12 w-12 text-lg text-neutral-600 transition-colors hover:text-neutral-900 disabled:opacity-40"
              >
                +
              </button>
            </div>

            <motion.button
              type="button"
              onClick={handleAddToCart}
              disabled={stock <= 0}
              whileTap={{ scale: 0.97 }}
              className="flex-1 rounded-xl bg-primary-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {dictionary.common.add_to_cart}
            </motion.button>
          </div>

          <button
            type="button"
            onClick={shareOnWhatsApp}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-6 py-3 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-100"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.88 7.79 5.5 5.5 0 0 0 7.88 0l4.59 4.6a5.5 5.5 0 0 0 0-7.79zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z" />
            </svg>
            {label('اطلب عبر واتساب', 'Commander via WhatsApp', 'Order via WhatsApp')}
          </button>

          {/* Trust strip */}
          <ul className="mt-7 grid gap-3 border-t border-neutral-100 pt-6 sm:grid-cols-3">
            {[
              { icon: '💵', text: dictionary.common.cod },
              { icon: '🚚', text: dictionary.common.free_delivery },
              { icon: '↩️', text: dictionary.common.returns },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-2 text-xs text-neutral-600">
                <span aria-hidden="true">{item.icon}</span>
                {item.text}
              </li>
            ))}
          </ul>
        </section>
      </motion.main>

      {/* Details */}
      <section className="border-t border-neutral-100 bg-neutral-50/60 py-12">
        <div className="container-custom grid gap-8 md:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900">
              {label('التفاصيل', 'Détails', 'Details')}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-neutral-600">
              <li>
                {label('الفئة', 'Catégorie', 'Category')}: {product.details.product_type}
              </li>
              <li>
                {label('العلامة', 'Marque', 'Vendor')}: {product.details.vendor}
              </li>
              <li>
                {label('القياس', 'Taille', 'Size')}: {effectiveSize}
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900">
              {label('العناية', 'Entretien', 'Care')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              {label(
                'غسيل جاف فقط. يُنصح بالعناية عند الكي والتخزين بعيداً عن الرطوبة.',
                'Nettoyage à sec uniquement. Repasser à basse température et conserver à l’abri de l’humidité.',
                'Dry clean only. Iron on low and store away from moisture.'
              )}
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-900">
              {label('الشحن', 'Livraison', 'Shipping')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              {label(
                'توصيل إلى 58 ولاية مع الدفع عند الاستلام.',
                'Livraison dans les 58 wilayas avec paiement à la livraison.',
                'Delivery across all 58 wilayas with cash on delivery.'
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
