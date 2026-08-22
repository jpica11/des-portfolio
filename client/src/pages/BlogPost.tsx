import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { BlogPost as BlogPostType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Calendar, Clock, Folder, Twitter, Linkedin, Mail } from "lucide-react";
import ReactMarkdown from "react-markdown";

const BlogPost = () => {
  const { id } = useParams();

  const { data: post, isLoading, error } = useQuery<BlogPostType>({
    queryKey: [`/api/blog-posts/${id}`],
  });

  const formatDate = (d: string | Date) =>
    new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const readingTime = (content: string | Date) => {
    const text = typeof content === "string" ? content : "";
    const mins = Math.ceil(text.split(/\s+/).length / 200);
    return `${mins} min read`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-24">
        <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
          <div className="h-10 bg-muted rounded-xl w-3/4" />
          <div className="h-5 bg-muted rounded-xl w-1/2" />
          <div className="h-64 bg-muted rounded-2xl mt-8" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-24 text-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">Post not found</h2>
        <p className="text-muted-foreground mb-8">
          This post doesn't exist or has been removed.
        </p>
        <Button asChild className="rounded-full bg-primary hover:bg-primary/90">
          <Link href="/blog">Back to Blog</Link>
        </Button>
      </div>
    );
  }

  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(post.title);

  return (
    <>
      {/* ── Header ── */}
      <section className="hero-gradient py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <Button
            asChild
            variant="ghost"
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 -ml-2"
          >
            <Link href="/blog">
              <ChevronLeft className="mr-1 h-4 w-4" /> Back to Blog
            </Link>
          </Button>

          <div className="max-w-3xl">
            {post.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {post.categories.map((c) => (
                  <span key={c} className="tag">{c}</span>
                ))}
              </div>
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-serif text-white leading-tight mb-5">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/60">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatDate(post.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {readingTime(post.content)}
              </span>
              {post.categories?.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Folder className="h-4 w-4" />
                  {post.categories.join(", ")}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Content ── */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto">
            {post.imageUrl && (
              <div className="rounded-2xl overflow-hidden shadow-xl mb-12 -mt-8">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-auto"
                />
              </div>
            )}

            <article className="prose prose-lg max-w-none prose-headings:font-serif prose-a:text-primary">
              <ReactMarkdown>{post.content}</ReactMarkdown>
            </article>

            {/* Share */}
            <div className="mt-14 pt-8 border-t border-border">
              <p className="text-sm font-bold tracking-widest uppercase text-muted-foreground mb-4">
                Share this post
              </p>
              <div className="flex gap-3">
                <a
                  href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Share on Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:?subject=${shareTitle}&body=${shareUrl}`}
                  className="w-10 h-10 rounded-full bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Share via Email"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Back link */}
            <div className="mt-10">
              <Button
                asChild
                variant="outline"
                className="rounded-full border-border hover:border-primary hover:text-primary"
              >
                <Link href="/blog">
                  <ChevronLeft className="mr-1 h-4 w-4" /> All Posts
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogPost;
