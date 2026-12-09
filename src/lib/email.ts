import nodemailer from 'nodemailer';
import type { PlacedOrder } from '@/store/useOrdersStore';
import { formatPrice } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

const STORE_WHATSAPP_DISPLAY = '+213 793 538 952';

/**
 * Gmail transporter (SMTP). Credentials live in the environment:
 * GMAIL_USER + GMAIL_APP_PASSWORD (a Google App Password, not the
 * account password). Created lazily so a missing config surfaces as a
 * clear error at send time instead of crashing module import.
 */
function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error('Gmail is not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing)');
  }
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // STARTTLS
    auth: { user, pass: pass.replace(/\s+/g, '') },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TEXT: Record<
  Lang,
  {
    subject: (id: string) => string;
    title: string;
    thanks: (name: string) => string;
    orderLine: string;
    dateLine: string;
    itemsTitle: string;
    product: string;
    qty: string;
    price: string;
    subtotal: string;
    shipping: string;
    free: string;
    total: string;
    deliveryTitle: string;
    paymentTitle: string;
    payment: { cod: string; whatsapp: string };
    note: string;
    footer: string;
    dir: 'rtl' | 'ltr';
    font: string;
  }
> = {
  ar: {
    subject: (id) => `✅ تأكيد طلبك #${id} — البسني Elbasni`,
    title: 'شكراً لطلبك من البسني!',
    thanks: (name) => `مرحباً ${name}، استلمنا طلبك وسنتصل بك قريباً لتأكيده قبل الشحن.`,
    orderLine: 'رقم الطلب',
    dateLine: 'تاريخ الطلب',
    itemsTitle: 'منتجات الطلب',
    product: 'المنتج',
    qty: 'الكمية',
    price: 'السعر',
    subtotal: 'المجموع الفرعي',
    shipping: 'التوصيل',
    free: 'مجاني',
    total: 'المجموع الكلي',
    deliveryTitle: 'عنوان التوصيل',
    paymentTitle: 'طريقة الدفع',
    payment: { cod: 'الدفع عند الاستلام', whatsapp: 'الطلب عبر الواتساب' },
    note: 'الدفع عند الاستلام — تدفع نقداً لمندوب التوصيل عند وصول طلبك. إذا اخترت الواتساب، تصلنا رسالتك مباشرة.',
    footer: `البسني — ستايل جزائري عصري · واتساب: ${STORE_WHATSAPP_DISPLAY}`,
    dir: 'rtl',
    font: "Tahoma, Arial, sans-serif",
  },
  fr: {
    subject: (id) => `✅ Confirmation de commande #${id} — Elbasni`,
    title: 'Merci pour votre commande chez Elbasni !',
    thanks: (name) => `Bonjour ${name}, nous avons bien reçu votre commande et nous vous appellerons bientôt pour la confirmer avant l'expédition.`,
    orderLine: 'N° de commande',
    dateLine: 'Date de commande',
    itemsTitle: 'Articles commandés',
    product: 'Produit',
    qty: 'Qté',
    price: 'Prix',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    free: 'Gratuite',
    total: 'Total',
    deliveryTitle: 'Adresse de livraison',
    paymentTitle: 'Mode de paiement',
    payment: { cod: 'Paiement à la livraison', whatsapp: 'Commande via WhatsApp' },
    note: "Paiement en espèces à la livraison. Si vous avez choisi WhatsApp, votre message nous arrive directement.",
    footer: `Elbasni — streetwear algérien · WhatsApp : ${STORE_WHATSAPP_DISPLAY}`,
    dir: 'ltr',
    font: "Arial, Helvetica, sans-serif",
  },
  en: {
    subject: (id) => `✅ Order confirmation #${id} — Elbasni`,
    title: 'Thank you for ordering from Elbasni!',
    thanks: (name) => `Hi ${name}, we received your order and will call you shortly to confirm it before shipping.`,
    orderLine: 'Order number',
    dateLine: 'Order date',
    itemsTitle: 'Items ordered',
    product: 'Product',
    qty: 'Qty',
    price: 'Price',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    deliveryTitle: 'Delivery address',
    paymentTitle: 'Payment method',
    payment: { cod: 'Cash on delivery', whatsapp: 'Order via WhatsApp' },
    note: 'Cash on delivery — you pay the courier in cash when your order arrives. If you chose WhatsApp, your message reaches us directly.',
    footer: `Elbasni — Algerian streetwear · WhatsApp: ${STORE_WHATSAPP_DISPLAY}`,
    dir: 'ltr',
    font: "Arial, Helvetica, sans-serif",
  },
};

function formatDate(iso: string, lang: Lang) {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB';
  try {
    return new Date(iso).toLocaleString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

/**
 * Sends the branded order-confirmation email to the customer.
 * Throws when Gmail is not configured or SMTP rejects — callers decide
 * how to surface it (the checkout treats mail as best-effort).
 */
export async function sendOrderConfirmationEmail(order: PlacedOrder, lang: Lang) {
  const to = order.customer.email;
  if (!to || !/@/.test(to)) {
    throw new Error('Order has no valid customer email');
  }

  const t = TEXT[lang];
  const money = (amount: number) => formatPrice(amount, lang);
  const date = formatDate(order.createdAt, lang);
  const user = process.env.GMAIL_USER as string;

  const itemRows = order.items
    .map(
      (line) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #ececec;">${escapeHtml(line.name)}<br><span style="color:#8a8a8a;font-size:12px;">${escapeHtml(line.size)} · ${escapeHtml(line.color)}</span></td>
          <td style="padding:10px 12px;border-bottom:1px solid #ececec;text-align:center;">${line.quantity}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #ececec;text-align:end;font-weight:600;">${money(line.price * line.quantity)}</td>
        </tr>`
    )
    .join('');

  const html = `
  <div dir="${t.dir}" style="font-family:${t.font};background:#f5f5f4;padding:24px 12px;margin:0;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
      <div style="background:#0c0c0e;padding:28px 24px;text-align:center;">
        <div style="font-size:26px;font-weight:800;letter-spacing:2px;color:#ffffff;">ELBASNI <span style="color:#c6f23c;">البسني</span></div>
      </div>
      <div style="padding:28px 24px;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#171717;">${escapeHtml(t.title)}</h1>
        <p style="margin:0 0 20px;color:#525252;font-size:14px;line-height:1.7;">${escapeHtml(t.thanks(order.customer.fullName))}</p>

        <div style="background:#fafafa;border:1px solid #ececec;border-radius:12px;padding:14px 16px;margin-bottom:20px;font-size:13px;color:#404040;">
          <div>${escapeHtml(t.orderLine)}: <strong style="color:#171717;">${escapeHtml(order.id)}</strong></div>
          <div style="margin-top:4px;">${escapeHtml(t.dateLine)}: ${escapeHtml(date)}</div>
        </div>

        <h2 style="font-size:15px;margin:0 0 8px;color:#171717;">${escapeHtml(t.itemsTitle)}</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#262626;margin-bottom:16px;">
          <thead>
            <tr style="background:#0c0c0e;color:#ffffff;">
              <th style="padding:8px 12px;text-align:start;font-weight:600;">${escapeHtml(t.product)}</th>
              <th style="padding:8px 12px;text-align:center;font-weight:600;">${escapeHtml(t.qty)}</th>
              <th style="padding:8px 12px;text-align:end;font-weight:600;">${escapeHtml(t.price)}</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <table style="width:100%;font-size:13px;color:#404040;margin-bottom:20px;">
          <tr><td style="padding:4px 0;">${escapeHtml(t.subtotal)}</td><td style="padding:4px 0;text-align:end;">${money(order.subtotal)}</td></tr>
          <tr><td style="padding:4px 0;">${escapeHtml(t.shipping)}</td><td style="padding:4px 0;text-align:end;">${order.shipping === 0 ? escapeHtml(t.free) : money(order.shipping)}</td></tr>
          <tr style="font-size:16px;font-weight:800;color:#171717;"><td style="padding:10px 0 0;border-top:2px solid #171717;">${escapeHtml(t.total)}</td><td style="padding:10px 0 0;border-top:2px solid #171717;text-align:end;">${money(order.total)}</td></tr>
        </table>

        <h2 style="font-size:15px;margin:0 0 8px;color:#171717;">${escapeHtml(t.deliveryTitle)}</h2>
        <p style="margin:0 0 16px;font-size:13px;color:#404040;line-height:1.7;">
          ${escapeHtml(order.customer.fullName)}<br>
          ${escapeHtml(order.customer.commune)}${order.customer.wilaya ? ` — ${escapeHtml(order.customer.wilaya)}` : ''}<br>
          ${escapeHtml(order.customer.address)}<br>
          ${escapeHtml(order.customer.phone)}
        </p>

        <div style="font-size:13px;color:#404040;margin-bottom:16px;">
          ${escapeHtml(t.paymentTitle)}: <strong style="color:#171717;">${escapeHtml(t.payment[order.paymentMethod])}</strong>
        </div>

        <p style="margin:0;background:#f7fee7;border:1px solid #d9f99d;border-radius:12px;padding:12px 16px;font-size:12px;color:#3f6212;line-height:1.7;">${escapeHtml(t.note)}</p>
      </div>
      <div style="background:#0c0c0e;padding:16px 24px;text-align:center;font-size:12px;color:#a3a3a3;">${escapeHtml(t.footer)}</div>
    </div>
  </div>`;

  const textLines = [
    t.title,
    t.thanks(order.customer.fullName),
    '',
    `${t.orderLine}: ${order.id}`,
    `${t.dateLine}: ${date}`,
    '',
    t.itemsTitle,
    ...order.items.map((line) => `- ${line.name} (${line.size} · ${line.color}) x${line.quantity} — ${money(line.price * line.quantity)}`),
    '',
    `${t.subtotal}: ${money(order.subtotal)}`,
    `${t.shipping}: ${order.shipping === 0 ? t.free : money(order.shipping)}`,
    `${t.total}: ${money(order.total)}`,
    '',
    t.deliveryTitle,
    `${order.customer.fullName} — ${order.customer.commune}${order.customer.wilaya ? `, ${order.customer.wilaya}` : ''}, ${order.customer.address} (${order.customer.phone})`,
    '',
    `${t.paymentTitle}: ${t.payment[order.paymentMethod]}`,
    t.note,
    '',
    t.footer,
  ];

  const transporter = getTransporter();
  return transporter.sendMail({
    from: `"Elbasni | البسني" <${user}>`,
    to,
    subject: t.subject(order.id),
    text: textLines.join('\n'),
    html,
  });
}
