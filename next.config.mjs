/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
      },
      // Supabase storage — add your project hostname when connecting
      // { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
}

export default nextConfig
