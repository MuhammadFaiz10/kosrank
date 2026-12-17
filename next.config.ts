import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "static.mamikos.com",
      },
    ],
  },
  async redirects() {
    return [
      // Rute SPK publik lama diarahkan halus ke pengalaman konsumen
      { source: "/saw", destination: "/rekomendasi", permanent: false },
      { source: "/kos", destination: "/explore", permanent: false },
      {
        source: "/kos/:mod(kriteria|sub-kriteria|alternatif|bobot|hasil)",
        destination: "/explore",
        permanent: false,
      },
      { source: "/app/kos/:path*", destination: "/explore", permanent: false },
    ];
  },
};

export default nextConfig;
