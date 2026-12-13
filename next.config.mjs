/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { hostname: "img.clerk.com" },
      { hostname: "cdn.sanity.io" },
      { hostname: "i.scdn.co" },
    ],
  },
  pageExtensions: ["js", "jsx", "mdx"],
  transpilePackages: ["next-mdx-remote"],
};

export default nextConfig;
