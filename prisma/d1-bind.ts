import path from "path"
import { getPlatformProxy } from "wrangler"
import type { D1Binding } from "../src/lib/prisma"

export async function bindLocalD1(): Promise<() => Promise<void>> {
  const { env, dispose } = await getPlatformProxy<{ DB: D1Binding }>({
    configPath: path.join(__dirname, "..", "wrangler.jsonc"),
    remoteBindings: false,
  })

  const target = globalThis as unknown as { __kosrankD1?: D1Binding }
  target.__kosrankD1 = env.DB

  return dispose
}
