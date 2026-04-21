/** @type {import('next').NextConfig} */
const nextConfig = {
  generateBuildId: async () => `ai-study-${Date.now()}`,
};

export default nextConfig;
