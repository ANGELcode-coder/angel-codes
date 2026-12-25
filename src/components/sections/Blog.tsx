import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BlogFeed } from "@/components/sections/BlogFeed";
import { getBlogFeed } from "@/lib/blog/feed";

export async function Blog() {
  const posts = await getBlogFeed();

  return (
    <SectionWrapper id="blog">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Blog"
          subtitle="Articles and tutorials on software engineering"
        />
        <BlogFeed posts={posts} />
      </div>
    </SectionWrapper>
  );
}
