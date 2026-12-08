export type SectionType =
  | 'hero_banner'
  | 'product_carousel'
  | 'category_grid'
  | 'text_with_image'
  | 'announcement_bar'
  | 'features_grid'
  | 'newsletter_signup'
  | 'custom_html';

export interface BaseSectionConfig {
  id: string;
  type: SectionType;
  enabled: boolean;
  order: number;
}

export interface HeroBannerSection extends BaseSectionConfig {
  type: 'hero_banner';
  settings: {
    title_ar: string;
    title_fr: string;
    title_en: string;
    subtitle_ar: string;
    subtitle_fr: string;
    subtitle_en: string;
    cta_text_ar: string;
    cta_text_fr: string;
    cta_text_en: string;
    cta_url: string;
    bg_image_url: string;
    overlay_opacity: number; // 0 to 100
    text_align: 'left' | 'center' | 'right';
  };
}

export interface ProductCarouselSection extends BaseSectionConfig {
  type: 'product_carousel';
  settings: {
    title_ar: string;
    title_fr: string;
    title_en: string;
    collection_id?: string;
    filter_type: 'featured' | 'new_arrivals' | 'best_selling' | 'collection';
    limit: number;
  };
}

export interface CategoryGridSection extends BaseSectionConfig {
  type: 'category_grid';
  settings: {
    title_ar: string;
    title_fr: string;
    title_en: string;
    columns: 2 | 3 | 4;
    categories: Array<{
      id: string;
      title_ar: string;
      title_fr: string;
      title_en: string;
      image_url: string;
      link_url: string;
    }>;
  };
}

export interface TextWithImageSection extends BaseSectionConfig {
  type: 'text_with_image';
  settings: {
    title_ar: string;
    title_fr: string;
    title_en: string;
    content_ar: string;
    content_fr: string;
    content_en: string;
    image_url: string;
    image_position: 'left' | 'right';
    button_text_ar?: string;
    button_text_fr?: string;
    button_text_en?: string;
    button_url?: string;
  };
}

export interface AnnouncementBarSection extends BaseSectionConfig {
  type: 'announcement_bar';
  settings: {
    text_ar: string;
    text_fr: string;
    text_en: string;
    bg_color: string;
    text_color: string;
    link_url?: string;
  };
}

export interface FeaturesGridSection extends BaseSectionConfig {
  type: 'features_grid';
  settings: {
    items: Array<{
      icon: string;
      title_ar: string;
      title_fr: string;
      title_en: string;
      desc_ar: string;
      desc_fr: string;
      desc_en: string;
    }>;
  };
}

export type PageSection =
  | HeroBannerSection
  | ProductCarouselSection
  | CategoryGridSection
  | TextWithImageSection
  | AnnouncementBarSection
  | FeaturesGridSection;

export interface PageLayoutConfig {
  id: string;
  name: string;
  slug: string;
  sections: PageSection[];
  is_published: boolean;
  updated_at: string;
}
