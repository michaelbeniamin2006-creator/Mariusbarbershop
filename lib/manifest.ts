import type { MetadataRoute } from "next";

export function baseManifest(startUrl: string): MetadataRoute.Manifest {
  return {
    id: startUrl,
    name: "Marius barbershop",
    short_name: "Marius",
    description: "Digitalt stempelkort hos Marius barbershop",
    lang: "nb",
    start_url: startUrl,
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#101314",
    theme_color: "#101314",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
