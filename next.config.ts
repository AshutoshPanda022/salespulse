import type { NextConfig } from 'next';

// Static export: `next build` writes plain HTML/CSS/JS to out/, which GitHub Pages can host.
// BASE_PATH is "/<repo-name>" on GitHub Pages and empty locally.
const basePath = process.env.BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
