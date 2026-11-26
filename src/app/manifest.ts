import type { MetadataRoute } from "next"

// Lets you "Add to Home Screen" and open Hydrafit full-screen like an app
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hydrafit",
    short_name: "Hydrafit",
    description: "Track gym, water, walks and protein every day",
    start_url: "/",
    display: "standalone",
    background_color: "#12121f",
    theme_color: "#12121f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  }
}
