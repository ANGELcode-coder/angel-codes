import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { blogPosts } from "@/lib/blog/posts";

function parseStableDate(value: string): Date {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date("2026-01-10T00:00:00.000Z");
  }
  return parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const postDates = blogPosts.map((post) => parseStableDate(post.date));
  const latestPostDate = postDates.reduce(
    (latest, date) => (date > latest ? date : latest),
    postDates[0] ?? new Date("2026-01-10T00:00:00.000Z")
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: latestPostDate,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: latestPostDate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const postRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: parseStableDate(post.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...postRoutes];
}
