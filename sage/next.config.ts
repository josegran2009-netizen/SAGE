import type { NextConfig } from "next";

// Exportación estática: `npm run build` genera la carpeta `out/` con
// HTML, CSS y JS listos para subir a cualquier hosting (Vercel, Netlify, etc.).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
