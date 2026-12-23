import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Badge dev Next.js menutupi teks saat pengecekan visual.
  devIndicators: false,
  allowedDevOrigins: [
    "*.run.app",
    "*.asia-east1.run.app",
    "*.googleusercontent.com",
    "*.aistudio.google.com",
    "localhost",
    "127.0.0.1",
  ],
};

export default nextConfig;
