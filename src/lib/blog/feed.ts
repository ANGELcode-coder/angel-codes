import { DEV_TO_USERNAME } from "@/lib/site";
import { blogPosts } from "@/lib/blog/posts";
import { stripMarkdown } from "@/lib/markdown";

export interface BlogPost {
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  url: string;
  tags: string[];
  source: "dev.to" | "Google Developers" | "local";
  coverImage?: string;
}

const localPosts: BlogPost[] = blogPosts.map((post) => ({
  title: post.title,
  excerpt: post.excerpt,
  date: post.date,
  readTime: post.readTime,
  url: `/blog/${post.slug}`,
  tags: post.tags,
  source: "local",
  coverImage: post.coverImage,
}));

interface DevToArticle {
  title: string;
  description: string;
  published_at: string;
  reading_time_minutes: number;
  url: string;
  tag_list: string[];
  cover_image: string | null;
}

async function fetchDevTo(): Promise<BlogPost[]> {
  try {
    const res = await fetch(
      `https://dev.to/api/articles?username=${DEV_TO_USERNAME}&per_page=30`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];

    const data = (await res.json()) as DevToArticle[];
    if (!Array.isArray(data)) return [];

    return data.map((article) => ({
      title: article.title,
      excerpt: stripMarkdown(article.description || ""),
      date: new Date(article.published_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      readTime: `${article.reading_time_minutes} min read`,
      url: article.url,
      tags: article.tag_list || [],
      source: "dev.to" as const,
      coverImage: article.cover_image || undefined,
    }));
  } catch {
    return [];
  }
}

export async function getBlogFeed(): Promise<BlogPost[]> {
  const devToPosts = await fetchDevTo();
  return [...devToPosts, ...localPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}
