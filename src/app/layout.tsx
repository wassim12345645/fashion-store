import type { Metadata, Viewport } from 'next';
import { Inter, Archivo, Tajawal } from 'next/font/google';
import { AuthSessionProvider } from '@/components/providers/AuthSessionProvider';
import '@/styles/globals.css';
import { cn } from '@/lib/utils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Grotesque display face — pairs with the streetwear tone (kept on the
// `--font-playfair` variable so every `font-display` utility keeps working).
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

// Modern Arabic sans, replacing the classical Amiri serif.
const tajawal = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '500', '700', '800', '900'],
  variable: '--font-amiri',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'البسني | Elbasni',
    template: '%s | Elbasni',
  },
  description:
    'Casual Algerian streetwear — hoodies, jackets, jeans and tees, with cash on delivery across 58 wilayas.',
  keywords: ['elbasni', 'البسني', 'streetwear', 'algeria', 'clothing', 'hoodie', 'denim', 'casual', 'dzd', 'clothes'],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#101014',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <body
        suppressHydrationWarning
        className={cn(
          'min-h-screen bg-white font-sans antialiased',
          inter.variable,
          archivo.variable,
          tajawal.variable
        )}
      >
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}