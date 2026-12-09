// Prisma Client singleton with fallback for development without database
import type { PrismaClient } from '@/types/prisma-client'

const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined }

function createPrismaClient(): PrismaClient {
  try {
    // Dynamic import to avoid type errors when Prisma client isn't generated
    const { PrismaClient: PrismaClientClass } = require('@prisma/client')
    // Prisma 7 requires a driver adapter — without it the constructor throws
    // and we would silently fall back to the mock client above.
    const { PrismaPg } = require('@prisma/adapter-pg')
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
    return new PrismaClientClass({
      adapter,
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    })
  } catch (error) {
    // Client init failed (not generated, engine missing, bad adapter…) —
    // log the real cause, then fall back to the mock for dev without a DB.
    console.warn(
      'Prisma client init failed, using mock client:',
      error instanceof Error ? error.message : error
    )
    return {} as PrismaClient
  }
}

export const prisma: PrismaClient = (() => {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma
  }
  
  // Only create PrismaClient if we have a DATABASE_URL
  if (process.env.DATABASE_URL) {
    const client = createPrismaClient()
    globalForPrisma.prisma = client
    return client
  }
  
  // Return a mock client for development without database
  // This allows the app to work with mock data without a database connection
  return {} as PrismaClient
})()

if (process.env.NODE_ENV !== 'production' && globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma
}

export default prisma