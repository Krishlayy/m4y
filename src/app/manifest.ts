import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "M4Y — Marketing For You | Software, Web & AI Engineering Studio",
    short_name: "M4Y",
    description:
      "M4Y (Marketing For You) engineers custom websites, SaaS software products, mobile apps, AI agents & workflow automations.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FFD700",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
