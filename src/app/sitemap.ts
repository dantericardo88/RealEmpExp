import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://realempanada.com/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://realempanada.com/menu",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://realempanada.com/catering",
      lastModified: new Date("2025-05-14"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://realempanada.com/wholesale",
      lastModified: new Date("2025-05-14"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: "https://realempanada.com/events",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: "https://realempanada.com/about",
      lastModified: new Date("2025-05-14"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://realempanada.com/privacy",
      lastModified: new Date("2025-05-14"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: "https://realempanada.com/terms",
      lastModified: new Date("2025-05-14"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
