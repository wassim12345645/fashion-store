/**
 * Marketplace collections.
 *
 * Two kinds:
 *  - `category`: a real product category slug (matches MockProduct.categorySlug)
 *  - `edit`:     a curated slice driven by a product filter type
 *
 * Both resolve through `productService.getByCollection`, so every card here
 * links to a route that actually returns products.
 */

export type CollectionKind = 'category' | 'edit';

export interface LocalisedText {
  ar: string;
  fr: string;
  en: string;
}

export interface CollectionMeta {
  slug: string;
  kind: CollectionKind;
  name: LocalisedText;
  description: LocalisedText;
  /** Representative product image, served locally from /public. */
  image: string;
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'hoodies',
    kind: 'category',
    name: { ar: 'هودي وسويت شيرت', fr: 'Hoodies & Sweats', en: 'Hoodies & Sweatshirts' },
    description: {
      ar: 'هوديز ثقيلة وسويت شيرت مريحة للاستخدام اليومي',
      fr: 'Hoodies épais et sweats confortables pour le quotidien',
      en: 'Heavy hoodies and cosy sweatshirts for everyday wear',
    },
    image: '/images/photos/hoodie-020.jpg',
  },
  {
    slug: 'jackets',
    kind: 'category',
    name: { ar: 'جاكيتات', fr: 'Vestes', en: 'Jackets' },
    description: {
      ar: 'جاكيت بومبر، رياضي وجلد لكل الطقس',
      fr: 'Bomber, survêtement et cuir pour tous les temps',
      en: 'Bomber, track and leather jackets for every season',
    },
    image: '/images/photos/bomber-jacket-017.jpg',
  },
  {
    slug: 'shirts',
    kind: 'category',
    name: { ar: 'قمصان وتيشيرتات', fr: 'Chemises & T-shirts', en: 'Shirts & Tees' },
    description: {
      ar: 'قمصان بولو وهينلي ورغبي بقصّات مريحة',
      fr: 'Polos, henleys et chemises rugby aux coupes relaxées',
      en: 'Polo, henley and rugby shirts in easy fits',
    },
    image: '/images/photos/henley-shirt-024.jpg',
  },
  {
    slug: 'denim',
    kind: 'category',
    name: { ar: 'جينز', fr: 'Denim', en: 'Denim' },
    description: {
      ar: 'جينز بقصّة مستقيمة من قطن متين يتحمّل الاستعمال اليومي',
      fr: 'Jeans droits en coton résistant pour un usage quotidien',
      en: 'Straight-leg jeans in hard-wearing cotton',
    },
    image: '/images/photos/denim-jeans-008.jpg',
  },
  {
    slug: 'bottoms',
    kind: 'category',
    name: { ar: 'سروال', fr: 'Pantalons', en: 'Pants' },
    description: {
      ar: 'جوغر وتشينو مريحين للتمرين والخروج',
      fr: 'Joggings et chinos confortables, du sport à la ville',
      en: 'Joggers and chinos that work for training and the street',
    },
    image: '/images/photos/joggers-041.jpg',
  },
  {
    slug: 'new-arrivals',
    kind: 'edit',
    name: { ar: 'وصل حديثاً', fr: 'Nouveautés', en: 'New Arrivals' },
    description: {
      ar: 'أحدث ما وصل هذا الأسبوع',
      fr: 'Les dernières pièces arrivées cette semaine',
      en: 'The latest pieces to land this week',
    },
    image: '/images/photos/track-jacket-034.jpg',
  },
  {
    slug: 'best-sellers',
    kind: 'edit',
    name: { ar: 'الأكثر مبيعاً', fr: 'Meilleures ventes', en: 'Best Sellers' },
    description: {
      ar: 'القطع التي طلبها زبائننا أكثر من غيرها',
      fr: 'Les pièces les plus commandées par nos clients',
      en: 'The pieces our customers keep coming back for',
    },
    image: '/images/photos/polo-shirt-015.jpg',
  },
  {
    slug: 'sale',
    kind: 'edit',
    name: { ar: 'تخفيضات', fr: 'Soldes', en: 'Sale' },
    description: {
      ar: 'قطع مختارة بأسعار مخفّضة لفترة محدودة',
      fr: 'Des pièces sélectionnées à prix réduit pour une durée limitée',
      en: 'Selected pieces at reduced prices for a limited time',
    },
    image: '/images/photos/chino-pants-023.jpg',
  },
  {
    slug: 'featured',
    kind: 'edit',
    name: { ar: 'مختاراتنا', fr: 'Notre sélection', en: 'Featured' },
    description: {
      ar: 'قطع اختارها فريقنا لهذا الموسم',
      fr: 'Les pièces choisies par notre équipe cette saison',
      en: 'Picks from our team this season',
    },
    image: '/images/photos/leather-jacket-004.jpg',
  },
];

export function findCollection(slug: string): CollectionMeta | undefined {
  return COLLECTIONS.find((collection) => collection.slug === slug);
}

export function collectionName(collection: CollectionMeta, language: string): string {
  if (language === 'ar') return collection.name.ar;
  if (language === 'fr') return collection.name.fr;
  return collection.name.en;
}

export function collectionDescription(collection: CollectionMeta, language: string): string {
  if (language === 'ar') return collection.description.ar;
  if (language === 'fr') return collection.description.fr;
  return collection.description.en;
}
