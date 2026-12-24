import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { blogPosts } from "@/lib/blog/posts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Blog | Angel Zee Ngoh",
  description: "Articles on software engineering, full-stack development, and mobile development.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog | Angel Zee Ngoh",
    description: "Articles on software engineering, full-stack development, and mobile development.",
    url: "/blog",
  },
};

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 inline-block"
          >
            ← Back to home
          </Link>

          <h1 className="text-4xl font-heading font-semibold text-foreground mb-2">
            Blog
          </h1>
          <p className="text-muted-foreground mb-12">
            Thoughts, tutorials, and deep dives on software engineering.
          </p>

          <div className="space-y-6">
            {blogPosts.map((post) => (
              <article
                key={post.slug}
                className="card-lift group p-6 rounded-xl bg-card border border-border"
              >
                <Link href={`/blog/${post.slug}`}>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md text-xs text-primary bg-primary/10 border border-primary/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                    </div>
                    <span className="text-sm text-primary flex items-center gap-1">
                      Read more <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
