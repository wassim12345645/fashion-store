import type { NavigationLink } from '@/components/storefront/Header';

/**
 * Primary storefront navigation — shared by the header and the footer so the
 * two can never drift apart.
 */
export const navLinks: NavigationLink[] = [
  { label: 'Home', label_ar: 'الرئيسية', label_fr: 'Accueil', label_en: 'Home', url: '/' },
  {
    label: 'New Arrivals',
    label_ar: 'وصل حديثاً',
    label_fr: 'Nouveautés',
    label_en: 'New Arrivals',
    url: '/collections/new-arrivals',
  },
  {
    label: 'Collections',
    label_ar: 'المجموعات',
    label_fr: 'Collections',
    label_en: 'Collections',
    url: '/collections',
  },
  {
    label: 'Categories',
    label_ar: 'التصنيفات',
    label_fr: 'Catégories',
    label_en: 'Categories',
    url: '/categories',
  },
  { label: 'Sale', label_ar: 'التخفيضات', label_fr: 'Soldes', label_en: 'Sale', url: '/collections/sale' },
];
