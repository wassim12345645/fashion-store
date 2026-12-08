'use client';

/**
 * Slide-over cart. The store already exposed `isOpen` / `toggleCart`, but there
 * was no UI for it — this is that UI.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useCartStore } from '@/store/useCartStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const isOpen = useCartStore((state) => state.isOpen);
  const items = useCartStore((state) => state.items);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const subtotal = useCartStore((state) => state.subtotal);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';
  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  // Lock page scroll and close on Escape while the drawer is open.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggleCart();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, toggleCart]);

  const total = subtotal();
  const shipping = total > 15000 || total === 0 ? 0 : 600;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-[60] bg-neutral-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={toggleCart}
            aria-hidden="true"
          />

          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={label('سلة التسوق', 'Panier', 'Cart')}
            className="fixed inset-y-0 end-0 z-[61] flex w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: isRTL ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRTL ? '-100%' : '100%' }}
            transition={{ type: 'tween', ease: [0.32, 0.72, 0, 1], duration: 0.35 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                {label('سلة التسوق', 'Panier', 'Cart')}
                {mounted && items.length > 0 && (
                  <span className="ms-2 text-sm font-normal text-neutral-500">
                    ({items.length})
                  </span>
                )}
              </h2>
              <button
                type="button"
                onClick={toggleCart}
                aria-label={label('إغلاق', 'Fermer', 'Close')}
                className="rounded-full p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!mounted || items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
                    <svg className="h-7 w-7 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <p className="font-medium text-neutral-900">
                    {label('سلتك فارغة', 'Votre panier est vide', 'Your cart is empty')}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {label('أضيفي القطع التي أعجبتك.', 'Ajoutez vos pièces préférées.', 'Add the pieces you love.')}
                  </p>
                  <Link
                    href="/collections"
                    onClick={toggleCart}
                    className="mt-6 rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                  >
                    {label('ابدئي التسوق', 'Commencer à acheter', 'Start shopping')}
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const image = item.product.images[0]?.url;
                    const title =
                      currentLanguage === 'ar'
                        ? item.product.details.title_ar || item.product.details.title
                        : currentLanguage === 'fr'
                        ? item.product.details.title_fr || item.product.details.title
                        : item.product.details.title_en || item.product.details.title;

                    return (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: isRTL ? -20 : 20 }}
                        className="flex gap-4 border-b border-neutral-100 pb-4 last:border-0"
                      >
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          {image && (
                            <img src={image} alt={title} className="h-full w-full object-cover" />
                          )}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-neutral-900">{title}</p>
                              <p className="mt-0.5 text-xs text-neutral-500">
                                {item.variant.size} · {item.variant.color}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={label('حذف', 'Retirer', 'Remove')}
                              className="shrink-0 rounded p-1 text-neutral-400 transition-colors hover:text-red-500"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-lg border border-neutral-200">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label={label('إنقاص', 'Diminuer', 'Decrease')}
                                className="h-8 w-8 text-neutral-600 transition-colors hover:text-neutral-900"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-sm font-semibold text-neutral-900">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label={label('زيادة', 'Augmenter', 'Increase')}
                                className="h-8 w-8 text-neutral-600 transition-colors hover:text-neutral-900"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-bold text-neutral-900">
                              {formatPrice(item.variant.price * item.quantity, currentLanguage)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {mounted && items.length > 0 && (
              <div className="border-t border-neutral-100 bg-neutral-50 px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">{label('المجموع الفرعي', 'Sous-total', 'Subtotal')}</span>
                  <span className="font-bold text-neutral-900">{formatPrice(total, currentLanguage)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-neutral-600">{label('الشحن', 'Livraison', 'Shipping')}</span>
                  <span className={shipping === 0 ? 'font-semibold text-green-600' : 'text-neutral-900'}>
                    {shipping === 0 ? label('مجاني', 'Gratuit', 'Free') : formatPrice(shipping, currentLanguage)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-neutral-500">
                  {total > 15000
                    ? label('حصلتِ على شحن مجاني!', 'Livraison offerte !', 'You have free shipping!')
                    : `${label('أضيفي', 'Ajoutez', 'Add')} ${formatPrice(15000 - total, currentLanguage)} ${label('للحصول على شحن مجاني', 'pour la livraison gratuite', 'for free shipping')}`}
                </p>

                <Link
                  href="/cart"
                  onClick={toggleCart}
                  className="mt-3 block text-center text-xs font-medium text-neutral-500 transition-colors hover:text-primary-600"
                >
                  {label('عرض السلة الكاملة', 'Voir le panier complet', 'View full cart')}
                </Link>

                <div className="mt-4 flex gap-2">
                  <Link
                    href="/checkout"
                    onClick={toggleCart}
                    className="flex-1 rounded-xl bg-primary-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
                  >
                    {label('إتمام الطلب', 'Commander', 'Checkout')}
                  </Link>
                  <button
                    type="button"
                    onClick={toggleCart}
                    className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-700 transition-colors hover:bg-white"
                  >
                    {label('متابعة التسوق', 'Continuer', 'Continue')}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
