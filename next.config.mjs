/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@noloop/ui"],
  webpack: (config) => {
    // @noloop/ui is npm-linked (file:../noloop-ui); resolve its peer deps
    // (react, clsx, lucide-react, …) from this app's node_modules.
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
