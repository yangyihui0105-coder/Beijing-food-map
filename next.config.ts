import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ['192.168.77.30', '192.168.100.100', '192.168.1.*', '192.168.0.*', '192.168.*.*', '10.*.*.*'],
};

export default nextConfig;
