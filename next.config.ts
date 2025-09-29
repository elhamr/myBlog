/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  typescript: {
    // توجه: در تولید بهتر است این گزینه false باشد
    ignoreBuildErrors: false,
  },
}

module.exports = nextConfig