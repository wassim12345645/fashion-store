'use client';

import type { AnnouncementBarSection } from '@/types/builder';
import type { Language } from '@/types/types';

interface AnnouncementBarProps {
  section: AnnouncementBarSection;
  language: Language;
}

export const AnnouncementBar = ({ section, language }: AnnouncementBarProps) => {
  const { settings } = section;
  const text =
    language === 'ar'
      ? settings.text_ar
      : language === 'fr'
      ? settings.text_fr
      : settings.text_en;

  if (!text) return null;

  return (
    <div
      style={{
        backgroundColor: settings.bg_color || '#171717',
        color: settings.text_color || '#ffffff',
      }}
      className="py-2.5 px-4 text-center text-xs sm:text-sm font-medium tracking-wide transition-colors"
    >
      {settings.link_url ? (
        <a href={settings.link_url} className="hover:underline inline-block">
          {text}
        </a>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
};
