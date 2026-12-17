import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const totalKos = await prisma.kos.count({ where: { isActive: true } });

  return (
    <div className="flex flex-col min-h-screen">
      <PageViewTracker />
      <Navbar totalKos={totalKos} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
