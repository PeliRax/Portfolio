/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.CLOUDFLARE_EXPORT === "1" ? { output: "export", distDir: ".next-cloudflare" } : {}),
  images: {
    unoptimized: true,
  },
}

export default nextConfig
