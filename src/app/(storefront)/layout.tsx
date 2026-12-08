import { StorefrontContent } from '@/components/storefront/StorefrontContent';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontContent>{children}</StorefrontContent>;
}