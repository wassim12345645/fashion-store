'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

type Result = 'done' | 'already' | 'delivered' | 'invalid' | 'error';

const TEXT: Record<
  'ar' | 'fr' | 'en',
  {
    doneTitle: string;
    doneBody: string;
    alreadyTitle: string;
    alreadyBody: string;
    deliveredTitle: string;
    deliveredBody: string;
    invalidTitle: string;
    invalidBody: string;
    toOrders: string;
    toShop: string;
  }
> = {
  ar: {
    doneTitle: 'تم إلغاء الطلب بنجاح',
    doneBody: 'لن يتم تجهيز طلبك. إذا احتجت أي مساعدة، تواصل معنا عبر الواتساب أو زور صفحة طلباتي.',
    alreadyTitle: 'لا يمكن إلغاء هذا الطلب الآن',
    alreadyBody: 'الطلب ملغي مسبقاً أو تم شحنه بالفعل. إذا كان عندك استفسار تواصل معنا عبر الواتساب.',
    deliveredTitle: 'الطلب سُلّم بنجاح',
    deliveredBody: 'تم تسليم طلبك ولا يمكن إلغاؤه بعد التسليم. شكراً لثقتك بالبسني!',
    invalidTitle: 'الرابط غير صالح',
    invalidBody: 'هذا الرابط منتهي أو غير صحيح. يمكنك إلغاء طلبك من صفحة طلباتي في الموقع.',
    toOrders: 'صفحة طلباتي',
    toShop: 'متابعة التسوق',
  },
  fr: {
    doneTitle: 'Commande annulée avec succès',
    doneBody: 'Votre commande ne sera pas préparée. Pour toute aide, contactez-nous sur WhatsApp ou visitez vos commandes.',
    alreadyTitle: 'Annulation impossible pour le moment',
    alreadyBody: 'Cette commande est déjà annulée ou expédiée. Pour toute question, contactez-nous sur WhatsApp.',
    deliveredTitle: 'Commande livrée avec succès',
    deliveredBody: 'Votre commande a été livrée et ne peut plus être annulée. Merci de votre confiance !',
    invalidTitle: 'Lien invalide',
    invalidBody: 'Ce lien est expiré ou invalide. Vous pouvez annuler votre commande depuis la page Mes commandes du site.',
    toOrders: 'Mes commandes',
    toShop: 'Continuer mes achats',
  },
  en: {
    doneTitle: 'Order cancelled successfully',
    doneBody: 'Your order will not be prepared. For any help, reach us on WhatsApp or visit My Orders.',
    alreadyTitle: 'This order can no longer be cancelled',
    alreadyBody: 'This order is already cancelled or has already shipped. For any question, contact us on WhatsApp.',
    deliveredTitle: 'Order delivered successfully',
    deliveredBody: 'Your order has been delivered and can no longer be cancelled. Thank you for trusting Elbasni!',
    invalidTitle: 'Invalid link',
    invalidBody: 'This link is expired or invalid. You can cancel your order from the My Orders page on the website.',
    toOrders: 'My Orders',
    toShop: 'Continue shopping',
  },
};

export default function OrderCancelledPage() {
  return (
    <Suspense fallback={null}>
      <OrderCancelledContent />
    </Suspense>
  );
}

function OrderCancelledContent() {
  const { language } = useLanguageStore();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';
  const raw = searchParams.get('result');
  const result: Result =
    raw === 'done' || raw === 'already' || raw === 'delivered' || raw === 'invalid' ? raw : 'invalid';

  const copy = {
    done: { title: t.doneTitle, body: t.doneBody, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-100' },
    already: { title: t.alreadyTitle, body: t.alreadyBody, icon: AlertCircle, tone: 'text-amber-600 bg-amber-100' },
    delivered: { title: t.alreadyTitle, body: t.deliveredBody, icon: AlertCircle, tone: 'text-amber-600 bg-amber-100' },
    invalid: { title: t.invalidTitle, body: t.invalidBody, icon: XCircle, tone: 'text-red-600 bg-red-100' },
    error: { title: t.invalidTitle, body: t.invalidBody, icon: XCircle, tone: 'text-red-600 bg-red-100' },
  }[result];
  const Icon = copy.icon;
  // delivered gets its own title
  const title = result === 'delivered' ? t.deliveredTitle : copy.title;

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-neutral-50 px-4 py-16" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-xl">
        <span className={cn('mx-auto flex h-16 w-16 items-center justify-center rounded-full', copy.tone)}>
          <Icon className="h-8 w-8" />
        </span>
        <h1 className={cn('mt-5 text-2xl font-display font-bold text-neutral-900', isRTL && 'font-arabic')}>{title}</h1>
        <p className={cn('mt-2 text-sm leading-relaxed text-neutral-600', isRTL && 'font-arabic')}>{copy.body}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/account/orders"
            className={cn(
              'rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700',
              isRTL && 'font-arabic'
            )}
          >
            {t.toOrders}
          </Link>
          <Link
            href="/"
            className={cn(
              'rounded-xl border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50',
              isRTL && 'font-arabic'
            )}
          >
            {t.toShop}
          </Link>
        </div>
      </div>
    </div>
  );
}
