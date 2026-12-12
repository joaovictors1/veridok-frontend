import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // 90 for photographs shown large or cropped hard (service and area cards); 75 stays the default.
    qualities: [75, 90],
  },
};

export default nextConfig;
