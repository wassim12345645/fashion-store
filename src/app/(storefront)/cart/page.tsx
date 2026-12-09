'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { formatPrice, cn } from '@/lib/utils';

const FREE_SHIPPING_THRESHOLD = 15000;
const SHIPPING_FEE = 600;

/**
 * Full cart page (/cart) — the complete view behind the slide-over drawer:
 * every line with quantity controls, a free-shipping progress bar, and the
 * order summary. State comes from the same persisted zustand store the
 * drawer and header badge use.
 */
export default function CartPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useCartStore((state) => state.subtotal);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';
  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const total = subtotal();
  const shipping = total === 0 || total > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);

  const itemTitle = (item: (typeof items)[number]) =>
    currentLanguage === 'ar'
      ? item.product.details.title_ar || item.product.details.title
      : currentLanguage === 'fr'
      ? item.product.details.title_fr || item.product.details.title
      : item.product.details.title_en || item.product.details.title;

  return (
    <div className="container-custom py-10 lg:py-14">
      <div className="animate-fade-up">
        <h1 className={cn('font-display text-3xl font-bold text-neutral-900 sm:text-4xl', isRTL && 'font-arabic')}>
          {label('سلة التسوق', 'Votre panier', 'Your cart')}
          {mounted && items.length > 0 && (
            <span className="ms-3 text-lg font-normal text-neutral-400">
              ({items.reduce((sum, item) => sum + item.quantity, 0)})
            </span>
          )}
        </h1>
      </div>

      {!mounted ? (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]" aria-busy="true">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex animate-pulse gap-4 rounded-2xl border border-neutral-100 bg-white p-4">
                <div className="h-28 w-24 rounded-xl bg-neutral-200" />
                <div className="flex-1 space-y-2 py-2">
                  <div className="h-4 w-1/2 rounded bg-neutral-200" />
                  <div className="h-3 w-1/3 rounded bg-neutral-100" />
                  <div className="h-8 w-28 rounded-lg bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-100" />
        </div>
      ) : items.length === 0 ? (
        <div className="animate-fade-up py-20 text-center" style={{ animationDelay: '100ms' }}>
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <ShoppingBag className="h-9 w-9" />
          </div>
          <h2 className={cn('mt-6 font-display text-2xl font-bold text-neutral-900', isRTL && 'font-arabic')}>
            {label('سلتك فارغة', 'Votre panier est vide', 'Your cart is empty')}
          </h2>
          <p className={cn('mx-auto mt-2 max-w-sm text-sm text-neutral-500', isRTL && 'font-arabic')}>
            {label(
              'لم تضيفي أي قطعة بعد. تصفّحي التشكيلات واختاري ما يعجبك.',
              'Vous n’avez encore rien ajouté. Parcourez nos collections.',
              'You have not added anything yet. Browse the collections and pick your favorites.'
            )}
          </p>
          <Link
            href="/collections"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:bg-primary-700"
          >
            {label('ابدئي التسوق', 'Commencer à acheter', 'Start shopping')}
            <ArrowRight className={cn('h-4 w-4', isRTL && '-scale-x-100')} />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          {/* Items */}
          <div>
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {items.map((item, index) => {
                  const image = item.product.images[0]?.url;
                  const title = itemTitle(item);
                  return (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: isRTL ? -24 : 24, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="flex animate-fade-up gap-4 overflow-hidden rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm"
                    >
                      <Link
                        href={`/products/${item.product.handle}`}
                        className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100"
                        aria-label={title}
                      >
                        {image && <img src={image} alt={title} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />}
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/products/${item.product.handle}`}
                              className={cn(
                                'block truncate text-sm font-semibold text-neutral-900 transition-colors hover:text-primary-600',
                                isRTL && 'font-arabic'
                              )}
                            >
                              {title}
                            </Link>
                            <p className="mt-0.5 text-xs text-neutral-500">
                              {item.variant.size} · {item.variant.color}
                            </p>
                            <p className="mt-1 text-xs text-neutral-400">
                              {formatPrice(item.variant.price, currentLanguage)}{' '}
                              {label('للقطعة', '/ pièce', 'each')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={label('حذف', 'Retirer', 'Remove')}
                            className="shrink-0 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          <div className="flex items-center rounded-lg border border-neutral-200">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={label('إنقاص', 'Diminuer', 'Decrease')}
                              className="flex h-9 w-9 items-center justify-center text-neutral-600 transition-colors hover:text-neutral-900 disabled:opacity-40"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-9 text-center text-sm font-semibold text-neutral-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={label('زيادة', 'Augmenter', 'Increase')}
                              className="flex h-9 w-9 items-center justify-center text-neutral-600 transition-colors hover:text-neutral-900"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                          <span className="font-display text-base font-bold text-neutral-900">
                            {formatPrice(item.variant.price * item.quantity, currentLanguage)}
                          </span>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            <div className="mt-5 flex items-center justify-between">
              <Link
                href="/products"
                className={cn(
                  'inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-primary-600',
                  isRTL && 'font-arabic'
                )}
              >
                <ArrowRight className={cn('h-4 w-4', isRTL && '-scale-x-100')} />
                {label('متابعة التسوق', 'Continuer mes achats', 'Continue shopping')}
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className={cn(
                  'text-sm font-medium text-neutral-400 transition-colors hover:text-red-500',
                  isRTL && 'font-arabic'
                )}
              >
                {label('إفراغ السلة', 'Vider le panier', 'Clear cart')}
              </button>
            </div>
          </div>

          {/* Summary */}
          <aside className="animate-fade-up rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm lg:sticky lg:top-28" style={{ animationDelay: '150ms' }}>
            <h2 className={cn('font-display text-lg font-bold text-neutral-900', isRTL && 'font-arabic')}>
              {label('ملخص الطلب', 'Résumé', 'Order summary')}
            </h2>

            {/* Free-shipping progress */}
            <div className="mt-5 rounded-xl bg-primary-50/70 p-4">
              <p className={cn('flex items-center gap-2 text-xs font-medium text-neutral-700', isRTL && 'font-arabic')}>
                <Truck className="h-4 w-4 shrink-0 text-primary-600" />
                {total > FREE_SHIPPING_THRESHOLD ? (
                  <span className="font-semibold text-primary-700">
                    {label('رائع — حصلتِ على شحن مجاني!', 'Livraison offerte débloquée !', 'You unlocked free shipping!')}
                  </span>
                ) : (
                  <span>
                    {label('أضيفي', 'Plus que', 'Add')}{' '}
                    <span className="font-bold text-primary-700">{formatPrice(FREE_SHIPPING_THRESHOLD - total, currentLanguage)}</span>{' '}
                    {label('للحصول على شحن مجاني', 'pour la livraison gratuite', 'more for free shipping')}
                  </span>
                )}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-primary-100">
                <div
                  className={cn('h-full rounded-full from-primary-600 to-primary-400 transition-all duration-700', isRTL ? 'bg-gradient-to-r' : 'bg-gradient-to-l')}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className={cn('text-neutral-600', isRTL && 'font-arabic')}>{label('المجموع الفرعي', 'Sous-total', 'Subtotal')}</dt>
                <dd className="font-semibold text-neutral-900">{formatPrice(total, currentLanguage)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className={cn('text-neutral-600', isRTL && 'font-arabic')}>{label('الشحن', 'Livraison', 'Shipping')}</dt>
                <dd className={shipping === 0 ? 'font-semibold text-green-600' : 'font-semibold text-neutral-900'}>
                  {shipping === 0 ? label('مجاني', 'Gratuit', 'Free') : formatPrice(shipping, currentLanguage)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-100 pt-3 text-base">
                <dt className={cn('font-bold text-neutral-900', isRTL && 'font-arabic')}>{label('المجموع الكلي', 'Total', 'Total')}</dt>
                <dd className="font-display font-bold text-neutral-900">{formatPrice(total + shipping, currentLanguage)}</dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/25 transition-all hover:bg-primary-700"
            >
              {label('إتمام الطلب', 'Commander', 'Checkout')}
              <ArrowRight className={cn('h-4 w-4', isRTL && '-scale-x-100')} />
            </Link>
            <p className={cn('mt-3 text-center text-xs text-neutral-400', isRTL && 'font-arabic')}>
              {label('الدفع عند الاستلام — 58 ولاية', 'Paiement à la livraison — 58 wilayas', 'Cash on delivery — 58 wilayas')}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
