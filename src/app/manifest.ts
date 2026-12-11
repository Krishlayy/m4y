import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "M4Y — Marketing For You | AI, Web & App Technology Studio",
    short_name: "M4Y",
    description:
      "M4Y (Marketing For You) engineers AI automations, custom AI agents, websites, mobile apps, plus Meta Ads & post designs.",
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
