import { PrismaClient } from "@prisma/client"
import { PrismaD1 } from "@prisma/adapter-d1"
import { getCloudflareContext } from "@opennextjs/cloudflare"

export type D1Binding = ConstructorParameters<typeof PrismaD1>[0]

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  __kosrankD1: D1Binding | undefined
}

const requestClients = new WeakMap<object, PrismaClient>()

function createClient(d1: D1Binding): PrismaClient {
  return new PrismaClient({ adapter: new PrismaD1(d1) })
}

function getClient(): PrismaClient {
  try {
    const { env, ctx } = getCloudflareContext() as {
      env?: { DB?: D1Binding }
      ctx?: object
    }
    const d1 = env?.DB

    if (d1) {
      if (ctx) {
        let client = requestClients.get(ctx)
        if (!client) {
          client = createClient(d1)
          requestClients.set(ctx, client)
        }
        return client
      }
      if (!globalForPrisma.prisma) {
        globalForPrisma.prisma = createClient(d1)
      }
      return globalForPrisma.prisma
    }
  } catch {
    // Bukan runtime Cloudflare: pakai binding lokal yang diinjeksi script seed.
  }

  if (globalForPrisma.__kosrankD1) {
    if (!globalForPrisma.prisma) {
      globalForPrisma.prisma = createClient(globalForPrisma.__kosrankD1)
    }
    return globalForPrisma.prisma
  }

  throw new Error("Binding DB D1 belum dikonfigurasi. Jalankan lewat Cloudflare atau script seed.")
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getClient()
    const value = Reflect.get(client, property)
    return typeof value === "function" ? value.bind(client) : value
  },
})

export default prisma
