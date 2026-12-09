import nodemailer from 'nodemailer';
import type { PlacedOrder } from '@/store/useOrdersStore';
import { formatPrice } from '@/lib/utils';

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

/**
 * Bilingual (Arabic + French) copy — every label carries both languages so
 * the same email reads correctly for AR and FR customers.
 */
const L = {
  subject: (id: string) => `✅ تأكيد طلبك / Confirmation de commande #${id} — Elbasni البسني`,
  title: 'شكراً لطلبك من البسني!',
  titleFr: 'Merci pour votre commande chez Elbasni !',
  thanks: (name: string) =>
    `مرحباً ${name}، استلمنا طلبك وسنتصل بك هاتفياً قريباً لتأكيده قبل الشحن.`,
  thanksFr: (name: string) =>
    `Bonjour ${name}, nous avons bien reçu votre commande et nous vous appellerons bientôt pour la confirmer avant l'expédition.`,
  orderLine: 'رقم الطلب / N° de commande',
  dateLine: 'تاريخ الطلب / Date de commande',
  itemsTitle: 'منتجات الطلب / Articles commandés',
  product: 'المنتج / Produit',
  qty: 'الكمية / Qté',
  price: 'السعر / Prix',
  subtotal: 'المجموع الفرعي / Sous-total',
  shipping: 'التوصيل / Livraison',
  free: 'مجاني / Gratuite',
  total: 'المجموع الكلي / Total',
  deliveryTitle: 'عنوان التوصيل / Adresse de livraison',
  paymentTitle: 'طريقة الدفع / Paiement',
  payment: {
    cod: 'الدفع عند الاستلام / Paiement à la livraison',
    whatsapp: 'الطلب عبر الواتساب / Commande via WhatsApp',
  },
  note: 'الدفع عند الاستلام — تدفع نقداً لمندوب التوصيل عند وصول طلبك. إذا اخترت الواتساب، تصلنا رسالتك مباشرة.',
  noteFr: "Paiement en espèces à la livraison. Si vous avez choisi WhatsApp, votre message nous arrive directement.",
  cancelTitle: 'إلغاء الطلب / Annuler la commande',
  cancelBody: 'غيّرت رأيك؟ يمكنك إلغاء هذا الطلب قبل شحنه من الزر التالي:',
  cancelBodyFr: 'Vous avez changé d’avis ? Vous pouvez annuler cette commande avant son expédition via le bouton ci-dessous :',
  cancelBtn: 'إلغاء الطلب / Annuler la commande',
  footer: `البسني — ستايل جزائري عصري | Elbasni — streetwear algérien · واتساب / WhatsApp: ${STORE_WHATSAPP_DISPLAY}`,
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('ar-DZ', {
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
 * Sends the branded **bilingual (AR + FR)** order-confirmation email to the
 * customer at the email they entered during checkout.
 * Throws when Gmail is not configured or SMTP rejects — callers decide
 * how to surface it (the checkout treats mail as best-effort).
 */
export async function sendOrderConfirmationEmail(order: PlacedOrder) {
  const to = order.customer.email;
  if (!to || !/@/.test(to)) {
    throw new Error('Order has no valid customer email');
  }

  const money = (amount: number) => formatPrice(amount, 'ar');
  const date = formatDate(order.createdAt);
  const user = process.env.GMAIL_USER as string;
  const appBase = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(/\/$/, '');
  const cancelUrl = order.cancelToken
    ? `${appBase}/api/orders/cancel-link?orderId=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.cancelToken)}`
    : null;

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
  <div dir="rtl" style="font-family:Tahoma, Arial, sans-serif;background:#f5f5f4;padding:24px 12px;margin:0;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
      <div style="background:#0c0c0e;padding:28px 24px;text-align:center;">
        <div style="font-size:26px;font-weight:800;letter-spacing:2px;color:#ffffff;">ELBASNI <span style="color:#c6f23c;">البسني</span></div>
      </div>
      <div style="padding:28px 24px;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#171717;">${escapeHtml(L.title)}</h1>
        <p style="margin:0 0 6px;font-size:16px;font-weight:600;color:#404040;">${escapeHtml(L.titleFr)}</p>
        <p style="margin:0 0 4px;color:#525252;font-size:14px;line-height:1.7;">${escapeHtml(L.thanks(order.customer.fullName))}</p>
        <p style="margin:0 0 20px;color:#525252;font-size:14px;line-height:1.7;">${escapeHtml(L.thanksFr(order.customer.fullName))}</p>

        <div style="background:#fafafa;border:1px solid #ececec;border-radius:12px;padding:14px 16px;margin-bottom:20px;font-size:13px;color:#404040;">
          <div>${escapeHtml(L.orderLine)}: <strong style="color:#171717;">${escapeHtml(order.id)}</strong></div>
          <div style="margin-top:4px;">${escapeHtml(L.dateLine)}: ${escapeHtml(date)}</div>
        </div>

        <h2 style="font-size:15px;margin:0 0 8px;color:#171717;">${escapeHtml(L.itemsTitle)}</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#262626;margin-bottom:16px;">
          <thead>
            <tr style="background:#0c0c0e;color:#ffffff;">
              <th style="padding:8px 12px;text-align:start;font-weight:600;">${escapeHtml(L.product)}</th>
              <th style="padding:8px 12px;text-align:center;font-weight:600;">${escapeHtml(L.qty)}</th>
              <th style="padding:8px 12px;text-align:end;font-weight:600;">${escapeHtml(L.price)}</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <table style="width:100%;font-size:13px;color:#404040;margin-bottom:20px;">
          <tr><td style="padding:4px 0;">${escapeHtml(L.subtotal)}</td><td style="padding:4px 0;text-align:end;">${money(order.subtotal)}</td></tr>
          <tr><td style="padding:4px 0;">${escapeHtml(L.shipping)}</td><td style="padding:4px 0;text-align:end;">${order.shipping === 0 ? escapeHtml(L.free) : money(order.shipping)}</td></tr>
          <tr style="font-size:16px;font-weight:800;color:#171717;"><td style="padding:10px 0 0;border-top:2px solid #171717;">${escapeHtml(L.total)}</td><td style="padding:10px 0 0;border-top:2px solid #171717;text-align:end;">${money(order.total)}</td></tr>
        </table>

        <h2 style="font-size:15px;margin:0 0 8px;color:#171717;">${escapeHtml(L.deliveryTitle)}</h2>
        <p style="margin:0 0 16px;font-size:13px;color:#404040;line-height:1.7;">
          ${escapeHtml(order.customer.fullName)}<br>
          ${escapeHtml(order.customer.commune)}${order.customer.wilaya ? ` — ${escapeHtml(order.customer.wilaya)}` : ''}<br>
          ${escapeHtml(order.customer.address)}<br>
          ${escapeHtml(order.customer.phone)}
        </p>

        <div style="font-size:13px;color:#404040;margin-bottom:16px;">
          ${escapeHtml(L.paymentTitle)}: <strong style="color:#171717;">${escapeHtml(L.payment[order.paymentMethod])}</strong>
        </div>

        ${cancelUrl ? `
        <div style="border:1px solid #fecaca;background:#fef2f2;border-radius:12px;padding:14px 16px;margin-bottom:12px;text-align:center;">
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#991b1b;">${escapeHtml(L.cancelTitle)}</p>
          <p style="margin:0 0 4px;font-size:12px;color:#7f1d1d;line-height:1.7;">${escapeHtml(L.cancelBody)}</p>
          <p style="margin:0 0 12px;font-size:12px;color:#7f1d1d;line-height:1.7;">${escapeHtml(L.cancelBodyFr)}</p>
          <a href="${escapeHtml(cancelUrl)}" style="display:inline-block;border:1px solid #f87171;color:#b91c1c;font-weight:700;font-size:13px;text-decoration:none;padding:10px 28px;border-radius:10px;background:#ffffff;">${escapeHtml(L.cancelBtn)}</a>
        </div>` : ''}
        <p style="margin:0 0 8px;background:#f7fee7;border:1px solid #d9f99d;border-radius:12px;padding:12px 16px;font-size:12px;color:#3f6212;line-height:1.7;">${escapeHtml(L.note)}</p>
        <p style="margin:0;background:#f7fee7;border:1px solid #d9f99d;border-radius:12px;padding:12px 16px;font-size:12px;color:#3f6212;line-height:1.7;">${escapeHtml(L.noteFr)}</p>
      </div>
      <div style="background:#0c0c0e;padding:16px 24px;text-align:center;font-size:12px;color:#a3a3a3;">${escapeHtml(L.footer)}</div>
    </div>
  </div>`;

  const textLines = [
    L.title,
    L.titleFr,
    L.thanks(order.customer.fullName),
    L.thanksFr(order.customer.fullName),
    '',
    `${L.orderLine}: ${order.id}`,
    `${L.dateLine}: ${date}`,
    '',
    L.itemsTitle,
    ...order.items.map((line) => `- ${line.name} (${line.size} · ${line.color}) x${line.quantity} — ${money(line.price * line.quantity)}`),
    '',
    `${L.subtotal}: ${money(order.subtotal)}`,
    `${L.shipping}: ${order.shipping === 0 ? L.free : money(order.shipping)}`,
    `${L.total}: ${money(order.total)}`,
    '',
    L.deliveryTitle,
    `${order.customer.fullName} — ${order.customer.commune}${order.customer.wilaya ? `, ${order.customer.wilaya}` : ''}, ${order.customer.address} (${order.customer.phone})`,
    '',
    `${L.paymentTitle}: ${L.payment[order.paymentMethod]}`,
    L.note,
    L.noteFr,
    ...(cancelUrl ? ['', L.cancelTitle, L.cancelBody, L.cancelBodyFr, cancelUrl] : []),
    '',
    L.footer,
  ];

  const transporter = getTransporter();
  return transporter.sendMail({
    from: `"Elbasni | البسني" <${user}>`,
    to,
    subject: L.subject(order.id),
    text: textLines.join('\n'),
    html,
  });
}

/**
 * Bilingual (Arabic + French) password-reset email. The raw token only ever
 * travels inside this email link — the database stores its sha256 hash.
 */
export async function sendPasswordResetEmail(email: string, rawToken: string) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const resetUrl = `${baseUrl}/auth/reset-password?token=${encodeURIComponent(rawToken)}`;
  const user = process.env.GMAIL_USER as string;

  const html = `
  <div dir="rtl" style="font-family:Tahoma, Arial, sans-serif;background:#f5f5f4;padding:24px 12px;margin:0;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
      <div style="background:#0c0c0e;padding:28px 24px;text-align:center;">
        <div style="font-size:26px;font-weight:800;letter-spacing:2px;color:#ffffff;">ELBASNI <span style="color:#c6f23c;">البسني</span></div>
      </div>
      <div style="padding:28px 24px;text-align:center;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#171717;">إعادة تعيين كلمة المرور</h1>
        <p style="margin:0 0 6px;font-size:16px;font-weight:600;color:#404040;">Réinitialisation de votre mot de passe</p>
        <p style="margin:0 0 4px;color:#525252;font-size:14px;line-height:1.7;">طلبتَ إعادة تعيين كلمة المرور لحسابك في متجر البسني. اضغط على الزر لتحديد كلمة مرور جديدة.</p>
        <p style="margin:0 0 24px;color:#525252;font-size:14px;line-height:1.7;">Vous avez demandé la réinitialisation du mot de passe de votre compte Elbasni. Cliquez sur le bouton pour définir un nouveau mot de passe.</p>

        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#c6f23c;color:#171717;font-weight:700;font-size:15px;text-decoration:none;padding:14px 36px;border-radius:12px;">تعيين كلمة مرور جديدة / Nouveau mot de passe</a>

        <p style="margin:24px 0 0;color:#8a8a8a;font-size:12px;line-height:1.7;">هذا الرابط صالح لمدة ساعة واحدة فقط ولا يُستخدم إلا مرة واحدة. إذا لم تطلب هذا، تجاهل هذا الإيميل.</p>
        <p style="margin:4px 0 0;color:#8a8a8a;font-size:12px;line-height:1.7;">Ce lien est valable 1 heure uniquement et à usage unique. Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
      </div>
      <div style="background:#0c0c0e;padding:16px 24px;text-align:center;font-size:12px;color:#a3a3a3;">${escapeHtml(L.footer)}</div>
    </div>
  </div>`;

  const text = [
    'إعادة تعيين كلمة المرور — البسني',
    'Réinitialisation de votre mot de passe — Elbasni',
    '',
    'لتعيين كلمة مرور جديدة، افتح هذا الرابط (صالح لمدة ساعة، استعمال مرة واحدة):',
    'Pour définir un nouveau mot de passe, ouvrez ce lien (valable 1 heure, usage unique) :',
    resetUrl,
    '',
    'إذا لم تطلب هذا، تجاهل هذا الإيميل. / Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.',
    '',
    L.footer,
  ].join('\n');

  const transporter = getTransporter();
  return transporter.sendMail({
    from: `"Elbasni | البسني" <${user}>`,
    to: email,
    subject: '🔐 إعادة تعيين كلمة المرور / Réinitialisation du mot de passe — Elbasni',
    text,
    html,
  });
}
