/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable server actions for form handling
  //experimental: {},

  serverExternalPackages: ['@libsql/client', '@prisma/adapter-libsql', 'libsql'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('@libsql/client', 'libsql', '@prisma/adapter-libsql');
    }
    return config;
  },
};

module.exports = nextConfig;
