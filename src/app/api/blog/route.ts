import { NextResponse } from "next/server";
import { getBlogFeed } from "@/lib/blog/feed";

export type { BlogPost } from "@/lib/blog/feed";

export async function GET() {
  const posts = await getBlogFeed();
  return NextResponse.json({ posts });
}
