/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone is for Docker; Vercel uses its own output pipeline.
  ...(process.env.VERCEL ? {} : { output: 'standalone' }),
};

module.exports = nextConfig;
