import type { CartItem } from '@/store/useCartStore';
import { WILAYAS } from '@/data/algeria';

export interface WhatsAppOrderCustomer {
  fullName: string;
  phone: string;
  wilayaCode: string;
  commune: string;
  address: string;
  deliveryNotes?: string;
}

export interface WhatsAppOrderData {
  orderId?: string;
  items: CartItem[];
  customer: WhatsAppOrderCustomer;
  subtotal: number;
  shippingFee: number;
  total: number;
  language: 'ar' | 'fr' | 'en';
}

/** Store WhatsApp line — every order button on the site opens a chat with this number. */
export const STORE_WHATSAPP_PHONE = '213793538952';
export const STORE_WHATSAPP_DISPLAY = '+213 793 538 952';

/**
 * Formats order information into a WhatsApp message link.
 * Optimized for Algerian e-commerce COD workflow.
 */
export function buildWhatsAppOrderUrl(
  storePhone: string,
  data: WhatsAppOrderData
): string {
  const cleanPhone = storePhone.replace(/[^\d+]/g, '');
  const targetPhone = cleanPhone.startsWith('+')
    ? cleanPhone.substring(1)
    : cleanPhone.startsWith('0')
    ? `213${cleanPhone.substring(1)}`
    : cleanPhone;

  const wilayaObj = WILAYAS.find((w) => w.code === data.customer.wilayaCode);
  const wilayaName = wilayaObj
    ? data.language === 'ar'
      ? wilayaObj.name_ar
      : wilayaObj.name_fr
    : data.customer.wilayaCode;

  let message = '';

  if (data.language === 'ar') {
    message = `🛍️ *طلب جديد - ${data.orderId ? `#${data.orderId}` : 'البسني'}*\n\n`;
    message += `👤 *معلومات الزبون:*\n`;
    message += `• الاسم: ${data.customer.fullName}\n`;
    message += `• الهاتف: ${data.customer.phone}\n`;
    message += `• الولاية: ${data.customer.wilayaCode} - ${wilayaName}\n`;
    message += `• البلدية: ${data.customer.commune}\n`;
    message += `• العنوان: ${data.customer.address}\n\n`;

    message += `📦 *المنتجات:*\n`;
    data.items.forEach((item, idx) => {
      const title = item.product.details.title_en || item.product.details.title;
      message += `${idx + 1}. *${title}*\n`;
      message += `   - اللون: ${item.variant.color || '-'}\n`;
      message += `   - المقاس: ${item.variant.size || '-'}\n`;
      message += `   - الكمية: ${item.quantity} x ${item.variant.price} د.ج\n`;
    });

    message += `\n💰 *تفاصيل المبلغ (الدفع عند الاستلام):*\n`;
    message += `• المجموع الفرعي: ${data.subtotal.toLocaleString()} د.ج\n`;
    message += `• الشحن: ${data.shippingFee === 0 ? 'مجاني' : `${data.shippingFee.toLocaleString()} د.ج`}\n`;
    message += `• *المجموع الكلي: ${data.total.toLocaleString()} د.ج*\n`;

    if (data.customer.deliveryNotes) {
      message += `\n📝 *ملاحظات:* ${data.customer.deliveryNotes}\n`;
    }

    message += `\nيرجى تأكيد الطلب لتجهيز الشحنة. شكراً! ✨`;
  } else if (data.language === 'fr') {
    message = `🛍️ *Nouvelle Commande - ${data.orderId ? `#${data.orderId}` : 'Elbasni'}*\n\n`;
    message += `👤 *Informations Client:*\n`;
    message += `• Nom: ${data.customer.fullName}\n`;
    message += `• Tél: ${data.customer.phone}\n`;
    message += `• Wilaya: ${data.customer.wilayaCode} - ${wilayaName}\n`;
    message += `• Commune: ${data.customer.commune}\n`;
    message += `• Adresse: ${data.customer.address}\n\n`;

    message += `📦 *Produits:*\n`;
    data.items.forEach((item, idx) => {
      const title = item.product.details.title_en || item.product.details.title;
      message += `${idx + 1}. *${title}*\n`;
      message += `   - Couleur: ${item.variant.color || '-'}\n`;
      message += `   - Taille: ${item.variant.size || '-'}\n`;
      message += `   - Qté: ${item.quantity} x ${item.variant.price} DZD\n`;
    });

    message += `\n💰 *Paiement à la livraison (COD):*\n`;
    message += `• Sous-total: ${data.subtotal.toLocaleString()} DZD\n`;
    message += `• Livraison: ${data.shippingFee === 0 ? 'Gratuite' : `${data.shippingFee.toLocaleString()} DZD`}\n`;
    message += `• *Total: ${data.total.toLocaleString()} DZD*\n`;

    if (data.customer.deliveryNotes) {
      message += `\n📝 *Notes:* ${data.customer.deliveryNotes}\n`;
    }

    message += `\nMerci de confirmer ma commande. Merci! ✨`;
  } else {
    message = `🛍️ *New Order - ${data.orderId ? `#${data.orderId}` : 'Elbasni'}*\n\n`;
    message += `👤 *Customer Details:*\n`;
    message += `• Name: ${data.customer.fullName}\n`;
    message += `• Phone: ${data.customer.phone}\n`;
    message += `• Wilaya: ${data.customer.wilayaCode} - ${wilayaName}\n`;
    message += `• Commune: ${data.customer.commune}\n`;
    message += `• Address: ${data.customer.address}\n\n`;

    message += `📦 *Items:*\n`;
    data.items.forEach((item, idx) => {
      message += `${idx + 1}. *${item.product.details.title}*\n`;
      message += `   - Color: ${item.variant.color || '-'}\n`;
      message += `   - Size: ${item.variant.size || '-'}\n`;
      message += `   - Qty: ${item.quantity} x ${item.variant.price} DZD\n`;
    });

    message += `\n💰 *Cash on Delivery Summary:*\n`;
    message += `• Subtotal: ${data.subtotal.toLocaleString()} DZD\n`;
    message += `• Shipping: ${data.shippingFee === 0 ? 'Free' : `${data.shippingFee.toLocaleString()} DZD`}\n`;
    message += `• *Total: ${data.total.toLocaleString()} DZD*\n`;

    if (data.customer.deliveryNotes) {
      message += `\n📝 *Notes:* ${data.customer.deliveryNotes}\n`;
    }

    message += `\nPlease confirm my order. Thank you! ✨`;
  }

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}
