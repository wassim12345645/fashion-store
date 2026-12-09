import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import prisma from './prisma'
import { SELLER_PROFILES, sellerCodeOf } from './sellers'
import { clearLoginFailures, isLoginLocked, recordLoginFailure } from './rateLimit'

export const authOptions: NextAuthOptions = {
  // Prisma adapter only when a database is configured — otherwise JWT-only
  // sessions (built-in admin/seller + Google customers work without a DB).
  ...(process.env.DATABASE_URL ? { adapter: PrismaAdapter(prisma) } : {}),
  providers: [
    // Google is registered only when its keys are present — otherwise
    // NextAuth throws on startup and the whole auth breaks.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            authorization: {
              params: {
                prompt: 'consent',
                access_type: 'offline',
                response_type: 'code',
              },
            },
          }),
        ]
      : []),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.password) {
          return null
        }

        // Code-only seller sign-in (the seller login page is a single code
        // field): resolve the seller by code first (codes are unique).
        if (!credentials.email) {
          const profile = SELLER_PROFILES.find((p) => sellerCodeOf(p) === credentials.password)
          const lockKey = profile ? profile.email : '__code_only__'
          if (isLoginLocked(lockKey)) {
            return null
          }
          if (!profile) {
            recordLoginFailure('__code_only__')
            return null
          }
          clearLoginFailures(profile.email)
          return {
            id: `elbasni-seller-${profile.id}`,
            email: profile.email,
            name: profile.name,
            role: 'SELLER',
            sellerId: profile.id,
          }
        }

        // Lockout: too many recent failures for this email — refuse even a
        // correct password until the window passes (generic failure, so the
        // lock state itself leaks nothing).
        if (isLoginLocked(credentials.email)) {
          return null
        }

        // Built-in shop admin — env-driven so it works with or without the
        // database. Change ADMIN_CODE in .env (default "16") and
        // ADMIN_EMAIL for the sign-in mailbox.
        const adminEmail = (process.env.ADMIN_EMAIL || 'admin@elbasni.dz').toLowerCase()
        const adminCode = process.env.ADMIN_CODE || '16'

        if (
          credentials.email.toLowerCase() === adminEmail &&
          credentials.password === adminCode
        ) {
          clearLoginFailures(credentials.email)
          return {
            id: 'elbasni-admin',
            email: adminEmail,
            name: 'Elbasni Admin',
            role: 'ADMIN',
          }
        }

        // Built-in sellers — each seller has his own sign-in code (env-driven
        // per seller, see SELLER_PROFILES) and his own shop. The WSM Shop
        // profile keeps the legacy SELLER_EMAIL mailbox + SELLER_CODE.
        const loginEmail = credentials.email.toLowerCase()
        for (const profile of SELLER_PROFILES) {
          const profileEmail = (
            profile.id === 'wsm' ? process.env.SELLER_EMAIL || profile.email : profile.email
          ).toLowerCase()
          if (loginEmail === profileEmail && credentials.password === sellerCodeOf(profile)) {
            clearLoginFailures(credentials.email)
            return {
              id: `elbasni-seller-${profile.id}`,
              email: profileEmail,
              name: profile.name,
              role: 'SELLER',
              sellerId: profile.id,
            }
          }
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          })

          if (!user || !user.passwordHash) {
            recordLoginFailure(credentials.email)
            return null
          }

          const isValid = await bcrypt.compare(credentials.password, user.passwordHash)

          if (!isValid) {
            recordLoginFailure(credentials.email)
            return null
          }

          clearLoginFailures(credentials.email)
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
          }
        } catch {
          // Database unreachable — only the built-in admin above can sign in.
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.sellerId = (user as any).sellerId
      }
      if (trigger === 'update' && session) {
        token.name = session.name
        token.image = session.image
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = (token.role as string) || 'USER'
        session.user.sellerId = token.sellerId
        // Fallbacks so Google customers always have an identity in the UI
        if (!session.user.name && token.name) session.user.name = token.name
      }
      return session
    },
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! },
          })
          if (existingUser && !existingUser.emailVerified) {
            await prisma.user.update({
              where: { id: existingUser.id },
              data: { emailVerified: new Date() },
            })
          }
        } catch {
          // Database unreachable — don't block the sign-in over bookkeeping.
        }
      }
      return true
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: string
      sellerId?: string
    }
  }

  interface User {
    role: string
    sellerId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    sellerId?: string
  }
}