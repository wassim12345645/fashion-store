'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import type { Language } from '@/types';

interface InfoSection {
  id: string;
  title: string;
  intro: string;
  bullets: string[];
}

interface InfoCopy {
  title: string;
  lead: string;
  sections: InfoSection[];
}

/**
 * Customer-service / policy copy for the footer links. Each section is
 * anchored (#shipping, #returns, #privacy, #terms) so the footer can deep-link
 * straight into it.
 */
const COPY: Record<Language, InfoCopy> = {
  ar: {
    title: 'خدمة العملاء',
    lead: 'كل ما تحتاج معرفته عن التوصيل، الإرجاع، الخصوصية وشروط الشراء.',
    sections: [
      {
        id: 'shipping',
        title: 'الشحن والتوصيل',
        intro: 'نوصل إلى كامل الولايات الـ 58 عبر شركاء توصيل موثوقين.',
        bullets: [
          'التوصيل خلال 2 إلى 5 أيام عمل بعد تأكيد الطلب هاتفيًا.',
          'سعر الشحن 600 د.ج، ويصبح مجانيًا للطلبات فوق 15,000 د.ج.',
          'الدفع عند الاستلام متاح في كل الولايات — تدفع للمندوب عند التسليم.',
          'نتصل بك لتأكيد الطلب قبل خروج الشحنة.',
          'توصيل مجاني للطلبات التي تتجاوز 15,000 د.ج.',
        ],
      },
      {
        id: 'returns',
        title: 'الإرجاع والاستبدال',
        intro: 'لم يناسبك المقاس أو اللون؟ عندك 7 أيام من تاريخ التسليم.',
        bullets: [
          'المنتج يجب أن يكون غير مستعمل، غير مغسول وبملازمته.',
          'الاستبدال (مقاس أو لون) مجاني مرة واحدة لكل طلب.',
          'في حالة المنتج المعيب أو الخطأ من طرفنا، نتحمل مصاريف الإرجاع.',
          'يتم رد المبلغ أو منح رصيدًا في المتجر خلال 5 أيام عمل من استلام المنتج.',
          'لبدء عملية الإرجاع، تواصل معنا عبر الواتساب مع رقم الطلب.',
        ],
      },
      {
        id: 'privacy',
        title: 'سياسة الخصوصية',
        intro: 'نجمع فقط ما يلزم لتنفيذ طلبك وتحسين تجربتك.',
        bullets: [
          'نجمع: الاسم، رقم الهاتف، البريد الإلكتروني، الولاية والعنوان.',
          'تُستخدم هذه البيانات لمعالجة الطلب والتوصيل وخدمة العملاء فقط.',
          'لا نبيع بياناتك ولا نشاركها مع طرف ثالث باستثناء شركاء التوصيل.',
          'لا نقوم بتخزين أي بيانات بطاقات بنكية — الدفع عند الاستلام فقط.',
          'بريد النشرة يُستخدم للنشرة فقط، ويمكنك طلب حذفه في أي وقت.',
        ],
      },
      {
        id: 'terms',
        title: 'الشروط والأحكام',
        intro: 'بطلبك من متجرنا فأنت توافق على الشروط التالية.',
        bullets: [
          'جميع الأسعار بالدينار الجزائري (د.ج) وتشمل مصاريف التجهيز.',
          'كل طلب يُؤكد هاتفيًا؛ يُعتبر مؤكداً بعد مكالمة التأكيد.',
          'التوفر حسب المخزون، وقد يختلف اللون قليلاً حسب إعدادات الشاشة.',
          'في حالة تغير السعر، السعر المعروض وقت التأكيد هو المعتمد.',
          'نحتفظ بحق تعديل هذه الشروط في أي وقت، مع سريان آخر نسخة منشورة.',
        ],
      },
    ],
  },
  fr: {
    title: 'Service client',
    lead: 'Tout ce qu’il faut savoir sur la livraison, les retours, la confidentialité et les conditions d’achat.',
    sections: [
      {
        id: 'shipping',
        title: 'Livraison',
        intro: 'Nous livrons dans les 58 wilayas via des transporteurs fiables.',
        bullets: [
          'Livraison sous 2 à 5 jours ouvrés après confirmation téléphonique.',
          'Frais de livraison : 600 DZD, gratuits à partir de 15 000 DZD.',
          'Paiement à la livraison disponible partout — vous payez au livreur.',
          'Nous vous appelons pour confirmer la commande avant expédition.',
          'Livraison gratuite pour toute commande dépassant 15 000 DZD.',
        ],
      },
      {
        id: 'returns',
        title: 'Retours & échanges',
        intro: 'La taille ou la couleur ne convient pas ? Vous disposez de 7 jours après réception.',
        bullets: [
          'L’article doit être non porté, non lavé, avec ses étiquettes.',
          'L’échange (taille ou couleur) est offert une fois par commande.',
          'Article défectueux ou erreur de notre part : frais de retour à notre charge.',
          'Remboursement ou avoir en boutique sous 5 jours ouvrés après réception.',
          'Pour démarrer un retour, contactez-nous sur WhatsApp avec le numéro de commande.',
        ],
      },
      {
        id: 'privacy',
        title: 'Confidentialité',
        intro: 'Nous collectons uniquement ce qui est nécessaire pour traiter votre commande.',
        bullets: [
          'Données collectées : nom, téléphone, e-mail, wilaya et adresse.',
          'Utilisées uniquement pour le traitement, la livraison et le service client.',
          'Aucune vente ni partage avec des tiers, hormis nos transporteurs.',
          'Aucune donnée de carte bancaire n’est conservée — paiement à la livraison.',
          'L’adresse e-mail de la newsletter sert uniquement à la newsletter, désinscription à tout moment sur simple demande.',
        ],
      },
      {
        id: 'terms',
        title: 'Conditions générales',
        intro: 'En commandant chez nous, vous acceptez les conditions suivantes.',
        bullets: [
          'Tous les prix sont en dinar algérien (DZD), frais de préparation inclus.',
          'Chaque commande est confirmée par téléphone ; elle est ferme après cet appel.',
          'Disponibilité selon le stock ; les couleurs peuvent varier légèrement selon l’écran.',
          'En cas de variation de prix, celui affiché au moment de la confirmation s’applique.',
          'Nous nous réservons le droit de modifier ces conditions à tout moment.',
        ],
      },
    ],
  },
  en: {
    title: 'Customer support',
    lead: 'Everything you need to know about delivery, returns, privacy and shopping terms.',
    sections: [
      {
        id: 'shipping',
        title: 'Shipping & delivery',
        intro: 'We deliver to all 58 wilayas through trusted courier partners.',
        bullets: [
          'Delivery within 2–5 business days after you confirm the order by phone.',
          'Shipping is 600 DZD, and free for orders over 15,000 DZD.',
          'Cash on delivery is available everywhere — you pay the courier.',
          'We call to confirm every order before it ships.',
          'Free shipping on any order above 15,000 DZD.',
        ],
      },
      {
        id: 'returns',
        title: 'Returns & exchanges',
        intro: 'Wrong size or colour? You have 7 days from delivery to send it back.',
        bullets: [
          'Items must be unworn, unwashed and keep their tags attached.',
          'One free exchange (size or colour) per order.',
          'Defective item or our mistake? We cover the return shipping.',
          'Refund or store credit issued within 5 business days of receiving the item.',
          'To start a return, reach us on WhatsApp with your order number.',
        ],
      },
      {
        id: 'privacy',
        title: 'Privacy policy',
        intro: 'We only collect what is needed to process your order.',
        bullets: [
          'We collect: name, phone number, email, wilaya and address.',
          'Used solely for order processing, delivery and customer support.',
          'Never sold or shared with third parties, except our delivery partners.',
          'No card data is ever stored — payment is cash on delivery.',
          'Your newsletter email is used for the newsletter only; ask us to remove it anytime.',
        ],
      },
      {
        id: 'terms',
        title: 'Terms & conditions',
        intro: 'Placing an order with us means you agree to the following.',
        bullets: [
          'All prices are in Algerian dinar (DZD) and include preparation fees.',
          'Every order is confirmed by phone; it becomes final after that call.',
          'Availability depends on stock; colours may vary slightly by screen.',
          'If a price changes, the one shown at confirmation applies.',
          'We may update these terms at any time; the latest published version applies.',
        ],
      },
    ],
  },
};

export default function InfoPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage: Language = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';
  const copy = COPY[currentLanguage];

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(rgba(198,242,60,0.16) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/40" />

        <div className="container-custom relative z-10 py-14">
          <nav className="mb-6 flex items-center gap-2 text-sm text-neutral-400" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-primary-400">
              {isRTL ? 'الرئيسية' : currentLanguage === 'fr' ? 'Accueil' : 'Home'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{copy.title}</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h1 className="font-display text-3xl font-bold sm:text-5xl">{copy.title}</h1>
            <p className="mt-3 max-w-2xl text-neutral-400">{copy.lead}</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <div className="container-custom grid grid-cols-1 gap-10 py-12 lg:grid-cols-[220px_1fr] lg:gap-14">
        <nav aria-label={copy.title} className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {copy.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-xl px-4 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-primary-50 hover:text-primary-700"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-12">
          {copy.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-display text-2xl font-bold text-neutral-900">{section.title}</h2>
              <p className="mt-2 text-neutral-600">{section.intro}</p>
              <ul className="mt-5 space-y-3">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3 text-sm leading-relaxed text-neutral-700">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600"
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <p className="border-t border-neutral-100 pt-6 text-sm text-neutral-500">
            {dictionary.common.contact_us}: {dictionary.common.whatsapp_order} —{' '}
            <Link href="/" className="font-medium text-primary-600 hover:text-primary-700">
              {dictionary.common.browse_products}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
