'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { useCartStore } from '@/store/useCartStore';
import { useOrdersStore, type PlacedOrder } from '@/store/useOrdersStore';
import { useShippingStore, computeShipping } from '@/store/useShippingStore';
import { CheckoutForm, CheckoutData } from '@/components/storefront/CheckoutForm';
import { formatPrice } from '@/lib/utils';
import { sellerIdForProduct } from '@/lib/sellers';
import { getWilayaName, getCommuneName } from '@/data/algeria';
import { buildWhatsAppOrderUrl, STORE_WHATSAPP_PHONE } from '@/lib/whatsapp';

export default function CheckoutPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { items, subtotal: getSubtotal, clearCart } = useCartStore();
  const addOrder = useOrdersStore((s) => s.addOrder);
  const shippingSettings = useShippingStore();
  const [wilaya, setWilaya] = useState('');
  const subtotal = getSubtotal();
  const shipping = computeShipping(subtotal, wilaya, shippingSettings);
  const total = subtotal + shipping;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);

  // Redirect if the cart is empty — but only AFTER client hydration.
  // The persisted store rehydrates after mount, so checking during render
  // would falsely redirect (and calling router.push while rendering trips
  // React's "setState during render" warning).
  useEffect(() => {
    if (mounted && !showSuccess && items.length === 0) {
      router.replace('/products');
    }
  }, [mounted, showSuccess, items.length, router]);

  const handleSubmit = async (data: CheckoutData) => {
    setIsSubmitting(true);
    try {
      // In production, this would call an API to create the order
      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate mock order ID
      const newOrderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
      setOrderId(newOrderId);
      
      // WhatsApp orders open a ready-to-send chat with the store number,
      // so the order lands directly in the shop's WhatsApp (you get the SMS/message).
      if (data.paymentMethod === 'whatsapp') {
        const url = buildWhatsAppOrderUrl(STORE_WHATSAPP_PHONE, {
          orderId: newOrderId,
          items,
          customer: {
            fullName: `${data.firstName} ${data.lastName}`.trim(),
            phone: data.phone,
            wilayaCode: data.wilaya,
            commune: getCommuneName(data.wilaya, data.commune, currentLanguage) || data.commune,
            address: data.address,
            deliveryNotes: data.deliveryNotes || undefined,
          },
          subtotal,
          shippingFee: shipping,
          total,
          language: (currentLanguage === 'ar' || currentLanguage === 'fr' || currentLanguage === 'en'
            ? currentLanguage
            : 'ar') as 'ar' | 'fr' | 'en',
        });
        window.open(url, '_blank', 'noopener');
      }
      
      // Persist the order so it shows up on /account/orders
      const placedOrder: PlacedOrder = {
        id: newOrderId,
        createdAt: new Date().toISOString(),
        items: items.map((item) => ({
          name:
            currentLanguage === 'fr'
              ? item.product.details.title_fr || item.product.details.title
              : currentLanguage === 'en'
                ? item.product.details.title_en || item.product.details.title
                : item.product.details.title_ar || item.product.details.title,
          size: item.variant.size,
          color: item.variant.color,
          quantity: item.quantity,
          price: item.variant.price,
          productId: item.product.id,
        })),
        subtotal,
        shipping,
        total,
        paymentMethod: data.paymentMethod,
        customer: {
          fullName: `${data.firstName} ${data.lastName}`.trim(),
          phone: data.phone,
          email: data.email,
          wilaya: getWilayaName(data.wilaya, currentLanguage) || data.wilaya,
          wilayaCode: data.wilaya,
          commune: getCommuneName(data.wilaya, data.commune, currentLanguage) || data.commune,
          communeCode: data.commune,
          address: data.address,
        },
        status: 'pending',
        // Client-only cancel token: raw value goes to the confirmation
        // email link + website cancel; the DB keeps only its sha256 hash.
        cancelToken: crypto.randomUUID(),
        sellerId: sellerIdForProduct(items[0]?.product.id),
      };
      addOrder(placedOrder);

      // Mirror the order into the database (best-effort): powers the email
      // cancel link and the admin/seller panels across devices.
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ order: placedOrder, wilayaCode: data.wilaya }),
      }).catch((err) => console.warn('DB order mirror failed:', err));

      // Send the branded confirmation email to the customer (Gmail).
      // Best-effort: a mail failure must never fail the order itself.
      fetch('/api/orders/confirm', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          order: placedOrder,
          language: currentLanguage === 'fr' || currentLanguage === 'en' ? currentLanguage : 'ar',
        }),
      }).catch((err) => console.warn('Confirmation email failed:', err));

      // Clear cart after successful order (success flag first so the
      // empty-cart guard never races the confirmation screen)
      setShowSuccess(true);
      clearCart();
    } catch (error) {
      console.error('Failed to place order:', error);
      alert(dictionary.checkout.error_placing_order);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueShopping = () => {
    router.push('/products');
  };

  const handleViewOrders = () => {
    router.push('/account/orders');
  };

  // Wait for the persisted cart to hydrate before rendering (or redirecting).
  // The success screen must win: it shows after clearCart() empties the cart.
  if (!mounted || (items.length === 0 && !showSuccess)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        <span className="sr-only">{dictionary.common.loading}</span>
      </div>
    );
  }

  if (showSuccess && orderId) {
    return (
      <div className="flex flex-col min-h-screen" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
        {/* Success Page */}
        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <div className="max-w-md w-full text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-display font-bold text-neutral-900 mb-3">
              {dictionary.checkout.order_confirmed}
            </h1>
            <p className="text-neutral-600 mb-2">
              {dictionary.checkout.thank_you}
            </p>
            <p className="text-neutral-500 mb-6">
              {dictionary.checkout.order_number} <span className="font-mono font-bold text-primary-600">{orderId}</span>
            </p>
            <p className="text-sm text-neutral-500 mb-8">
              {dictionary.checkout.confirmation_sent}
            </p>
            <div className="space-y-3">
              <button
                onClick={handleContinueShopping}
                className="w-full py-3 px-6 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
              >
                {dictionary.checkout.continue_shopping}
              </button>
              <button
                onClick={handleViewOrders}
                className="w-full py-3 px-6 border border-neutral-300 text-neutral-700 rounded-xl font-medium hover:bg-neutral-50 transition-colors"
              >
                {dictionary.checkout.view_orders}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
      <main className="flex-1 py-12">
        <div className="container-custom max-w-7xl mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="mb-8 flex items-center gap-2 text-sm text-neutral-500" aria-label="Breadcrumb">
            <a href="/" className="hover:text-primary-600">{dictionary.checkout.home}</a>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <a href="/products" className="hover:text-primary-600">{dictionary.checkout.products}</a>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-neutral-900 font-medium">{dictionary.checkout.checkout}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <CheckoutForm
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                onWilayaChange={setWilaya}
              />
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm">
                <h2 className="text-xl font-display font-bold text-neutral-900 mb-6">{dictionary.checkout.order_summary}</h2>
                
                <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                  {items.map((item) => {
                    const image = item.product.images[0]?.url;
                    const title =
                      currentLanguage === 'ar'
                        ? item.product.details.title_ar || item.product.details.title
                        : currentLanguage === 'fr'
                        ? item.product.details.title_fr || item.product.details.title
                        : item.product.details.title_en || item.product.details.title;
                    return (
                      <div key={item.id} className="flex items-center gap-4">
                        {image ? (
                          <img
                            src={image}
                            alt={title}
                            className="h-16 w-16 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="h-16 w-16 shrink-0 rounded-lg bg-neutral-100" aria-hidden="true" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-neutral-900 truncate">{title}</p>
                          <p className="text-sm text-neutral-500">
                            {item.variant.size} · {item.variant.color} · Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold text-neutral-900">
                          {formatPrice(item.variant.price * item.quantity, currentLanguage)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-neutral-100 pt-6 space-y-3">
                  <div className="flex justify-between text-neutral-600">
                    <span>{dictionary.checkout.subtotal}</span>
                    <span>{formatPrice(subtotal, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>{dictionary.checkout.shipping}</span>
                    <span>{shipping === 0 ? dictionary.checkout.free : formatPrice(shipping, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-neutral-900 border-t border-neutral-100 pt-3">
                    <span>{dictionary.checkout.total}</span>
                    <span>{formatPrice(total, currentLanguage)}</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-primary-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm text-primary-800">
                      {dictionary.checkout.secure_payment}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}