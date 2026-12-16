import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { getCloudflareContext } from "@opennextjs/cloudflare"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const requestClients = new WeakMap<object, PrismaClient>()

type CloudflareEnv = {
  HYPERDRIVE?: { connectionString?: string }
}

function createClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
}

function getClient(): PrismaClient {
  try {
    const { env, ctx } = getCloudflareContext() as {
      env?: CloudflareEnv
      ctx?: object
    }
    const connectionString = env?.HYPERDRIVE?.connectionString

    if (connectionString) {
      if (ctx) {
        let client = requestClients.get(ctx)
        if (!client) {
          client = createClient(connectionString)
          requestClients.set(ctx, client)
        }
        return client
      }
      return createClient(connectionString)
    }
  } catch {
    // Bukan runtime Cloudflare: jatuh ke DATABASE_URL lokal.
  }

  if (!globalForPrisma.prisma) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error("DATABASE_URL atau binding HYPERDRIVE belum dikonfigurasi.")
    }
    globalForPrisma.prisma = createClient(connectionString)
  }
  return globalForPrisma.prisma
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getClient()
    const value = Reflect.get(client, property)
    return typeof value === "function" ? value.bind(client) : value
  },
})

export default prisma
