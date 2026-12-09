'use client';

import { useState, useEffect } from 'react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { useCartStore } from '@/store/useCartStore';
import { useShippingStore, computeShipping } from '@/store/useShippingStore';
import { formatPrice } from '@/lib/utils';
import { AddressSelector } from './AddressSelector';
import type { CartItem } from '@/store/useCartStore';

interface CheckoutFormProps {
  onSubmit: (data: CheckoutData) => Promise<void>;
  isSubmitting: boolean;
  /** Reports the selected wilaya so the order summary can price delivery. */
  onWilayaChange?: (wilaya: string) => void;
}

export interface CheckoutData {
  // Personal Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  // Address
  wilaya: string;
  commune: string;
  address: string;
  // Delivery
  deliveryNotes?: string;
  // Payment
  paymentMethod: 'cod' | 'whatsapp';
}

export const CheckoutForm = ({ onSubmit, isSubmitting, onWilayaChange }: CheckoutFormProps) => {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const { items, subtotal: getSubtotal, clearCart } = useCartStore();
  const subtotal = getSubtotal();
  const shippingSettings = useShippingStore();
  const [wilaya, setWilaya] = useState('');
  const shipping = computeShipping(subtotal, wilaya, shippingSettings); // rules from /admin/shipping
  const total = subtotal + shipping;

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);

  const [formData, setFormData] = useState<CheckoutData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    wilaya: '',
    commune: '',
    address: '',
    deliveryNotes: '',
    paymentMethod: 'cod',
  });

  const [errors, setErrors] = useState<Partial<CheckoutData>>({});
  const [step, setStep] = useState(1); // 1: Info, 2: Address, 3: Payment/Review

  const validateStep1 = () => {
    const newErrors: Partial<CheckoutData> = {};
    if (!formData.firstName.trim()) newErrors.firstName = dictionary.checkout.required_field;
    if (!formData.lastName.trim()) newErrors.lastName = dictionary.checkout.required_field;
    if (!formData.email.trim()) newErrors.email = dictionary.checkout.required_field;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = dictionary.checkout.invalid_email;
    if (!formData.phone.trim()) newErrors.phone = dictionary.checkout.required_field;
    else if (!/^(\+213|0)[5-7]\d{8}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = dictionary.checkout.invalid_phone;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Partial<CheckoutData> = {};
    if (!formData.wilaya) newErrors.wilaya = dictionary.checkout.required_field;
    if (!formData.commune) newErrors.commune = dictionary.checkout.required_field;
    if (!formData.address.trim()) newErrors.address = dictionary.checkout.required_field;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 1) {
      if (validateStep1()) setStep(2);
      return;
    }
    if (step === 2) {
      if (validateStep2()) setStep(3);
      return;
    }
    
    // Step 3 - Final submit
    if (validateStep1() && validateStep2()) {
      await onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof CheckoutData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'wilaya') {
      setWilaya(value);
      onWilayaChange?.(value);
    }
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const isRTL = currentLanguage === 'ar';

  return (
    <form onSubmit={handleSubmit} className="space-y-8" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${s < step ? 'bg-primary-600 text-white' : s === step ? 'bg-primary-600 text-white ring-2 ring-primary-600 ring-offset-2' : 'bg-neutral-200 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400'}
              `}
            >
              {s < step ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              ) : (
                s
              )}
            </div>
            {s < 3 && <div className={`h-1 w-12 transition-colors ${s < step ? 'bg-primary-600' : 'bg-neutral-200 dark:bg-neutral-700'}`} />}
          </div>
        ))}
      </div>

      {/* Step Labels */}
      <div className="flex justify-center gap-4 text-xs text-neutral-500">
        <span className={`font-medium ${step >= 1 ? 'text-primary-600' : ''}`}>{dictionary.checkout.step_info}</span>
        <span className={`font-medium ${step >= 2 ? 'text-primary-600' : ''}`}>{dictionary.checkout.step_address}</span>
        <span className={`font-medium ${step >= 3 ? 'text-primary-600' : ''}`}>{dictionary.checkout.step_payment}</span>
      </div>

      {/* Step 1: Personal Information */}
      {step === 1 && (
        <div className="space-y-5 animate-fade-in">
          <h3 className="text-xl font-semibold text-neutral-900">{dictionary.checkout.personal_info}</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-neutral-700 mb-2">
                {dictionary.checkout.first_name} <span className="text-red-500">*</span>
              </label>
              <input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border ${errors.firstName ? 'border-red-500' : 'border-neutral-300'} bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow`}
                placeholder={dictionary.checkout.first_name}
              />
              {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-neutral-700 mb-2">
                {dictionary.checkout.last_name} <span className="text-red-500">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border ${errors.lastName ? 'border-red-500' : 'border-neutral-300'} bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow`}
                placeholder={dictionary.checkout.last_name}
              />
              {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                {dictionary.checkout.email} <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500' : 'border-neutral-300'} bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow`}
                placeholder={dictionary.checkout.email}
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-neutral-700 mb-2">
                {dictionary.checkout.phone} <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-red-500' : 'border-neutral-300'} bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow`}
                placeholder="+213 5xx xxx xxx"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Delivery Address */}
      {step === 2 && (
        <div className="space-y-5 animate-fade-in">
          <h3 className="text-xl font-semibold text-neutral-900">{dictionary.checkout.delivery_address}</h3>
          
          <AddressSelector
            selectedWilaya={formData.wilaya}
            selectedCommune={formData.commune}
            onWilayaChange={(val) => handleInputChange('wilaya', val)}
            onCommuneChange={(val) => handleInputChange('commune', val)}
          />

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-neutral-700 mb-2">
              {dictionary.checkout.address} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              rows={3}
              className={`w-full px-4 py-3 rounded-xl border ${errors.address ? 'border-red-500' : 'border-neutral-300'} bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow resize-none`}
              placeholder={dictionary.checkout.address_placeholder}
            />
            {errors.address && <p className="mt-1 text-sm text-red-500">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="deliveryNotes" className="block text-sm font-medium text-neutral-700 mb-2">
              {dictionary.checkout.delivery_notes}
            </label>
            <textarea
              id="deliveryNotes"
              value={formData.deliveryNotes || ''}
              onChange={(e) => handleInputChange('deliveryNotes', e.target.value)}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-shadow resize-none"
              placeholder={dictionary.checkout.delivery_notes_placeholder}
            />
          </div>
        </div>
      )}

      {/* Step 3: Payment & Review */}
      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          <h3 className="text-xl font-semibold text-neutral-900">{dictionary.checkout.payment_review}</h3>

          {/* Order Summary */}
          <div className="bg-neutral-50 dark:bg-neutral-800 rounded-2xl p-6">
            <h4 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">{dictionary.checkout.order_summary}</h4>
            
            <div className="space-y-3 mb-4">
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
                        className="w-16 h-16 shrink-0 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 shrink-0 rounded-lg bg-neutral-200 dark:bg-neutral-700" aria-hidden="true" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 dark:text-white truncate">{title}</p>
                      <p className="text-sm text-neutral-500">
                        {item.variant.size} · {item.variant.color} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {formatPrice(item.variant.price * item.quantity, currentLanguage)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 space-y-2">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>{dictionary.checkout.subtotal}</span>
                <span>{formatPrice(subtotal, currentLanguage)}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>{dictionary.checkout.shipping}</span>
                <span>{shipping === 0 ? dictionary.checkout.free : formatPrice(shipping, currentLanguage)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-neutral-900 dark:text-white border-t border-neutral-200 dark:border-neutral-700 pt-2">
                <span>{dictionary.checkout.total}</span>
                <span>{formatPrice(total, currentLanguage)}</span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-neutral-900">{dictionary.checkout.payment_method}</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className={`
                relative cursor-pointer p-4 rounded-xl border-2 transition-all
                ${formData.paymentMethod === 'cod' 
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' 
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300 dark:hover:border-primary-700'
                }
              `}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">{dictionary.checkout.cash_on_delivery}</p>
                    <p className="text-sm text-neutral-500">{dictionary.checkout.pay_on_delivery}</p>
                  </div>
                </div>
                {formData.paymentMethod === 'cod' && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                )}
              </label>

              <label className={`
                relative cursor-pointer p-4 rounded-xl border-2 transition-all
                ${formData.paymentMethod === 'whatsapp' 
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' 
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-300 dark:hover:border-primary-700'
                }
              `}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="whatsapp"
                  checked={formData.paymentMethod === 'whatsapp'}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.406v-1.805c0-2.476-1.13-3.792-1.72-4.302" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">{dictionary.checkout.whatsapp}</p>
                    <p className="text-sm text-neutral-500">{dictionary.checkout.order_via_whatsapp}</p>
                  </div>
                </div>
                {formData.paymentMethod === 'whatsapp' && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 bg-primary-600 text-white rounded-xl font-semibold text-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting 
                ? dictionary.checkout.placing_order 
                : `${dictionary.checkout.place_order} - ${formatPrice(total, currentLanguage)}`
              }
            </button>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between pt-4 border-t border-neutral-100">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="px-6 py-3 text-neutral-600 hover:text-neutral-900 font-medium transition-colors"
          >
            {dictionary.checkout.back}
          </button>
        )}
        {step < 3 && (
          <button
            type="submit"
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            {dictionary.checkout.next}
          </button>
        )}
      </div>
    </form>
  );
};