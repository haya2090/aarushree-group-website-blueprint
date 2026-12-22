import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://aarushree-group-website-blueprint.vercel.app";

  const routes = [
    "",
    "/about",
    "/buy",
    "/commercial",
    "/contact",
    "/gallery",
    "/investment",
    "/locations",
    "/properties",
    "/rent",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
