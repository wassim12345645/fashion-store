'use client';

import type { ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';

/**
 * Client wrapper around NextAuth's SessionProvider — importing
 * `next-auth/react` directly in a Server Component layout throws
 * "React Context is unavailable in Server Components".
 */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
