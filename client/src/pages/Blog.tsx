import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { BlogPost } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, Clock, Tag, Loader2, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const { toast } = useToast();

  const { data: blogPosts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog-posts"],
  });

  const subscribeMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to subscribe");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscribed!",
        description: "Thanks for subscribing to the newsletter.",
      });
      setSubscribeEmail("");
    },
    onError: (error: Error) => {
      toast({
        title: "Subscription failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const categories = blogPosts
    ? Array.from(new Set(blogPosts.flatMap((p) => p.categories)))
        .sort()
        .map((name) => ({
          name,
          count: blogPosts.filter((p) => p.categories.includes(name)).length,
        }))
    : [];

  const sorted = blogPosts
    ? [...blogPosts].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    : [];

  const featuredPost = sorted[0];

  const filteredPosts = selectedCategory
    ? sorted.filter((p) => p.categories.includes(selectedCategory))
    : sorted;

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

  return (
    <>
      {/* ── Header ── */}
      <section className="hero-gradient py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="section-label text-primary mb-3">Ideas Worth Sharing</p>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            The Blog
          </h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Thoughts on positivity, stuttering, science, and the stories that shape us.
          </p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !blogPosts?.length ? (
            <div className="text-center py-24 text-muted-foreground">
              No posts yet — check back soon.
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-10">
              {/* ── Main column ── */}
              <div className="flex-1 min-w-0 space-y-10">
                {/* Featured */}
                {featuredPost && !selectedCategory && (
                  <Link href={`/blog/${featuredPost.id}`}>
                    <div className="card-base card-hover overflow-hidden cursor-pointer group">
                      <div className="md:flex">
                        {featuredPost.imageUrl && (
                          <div className="md:w-2/5 h-56 md:h-auto overflow-hidden">
                            <img
                              src={featuredPost.imageUrl}
                              alt={featuredPost.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="flex-1 p-7 flex flex-col justify-center">
                          <span className="tag mb-3 self-start">Featured</span>
                          <h2 className="text-2xl font-serif font-bold text-secondary mb-3 group-hover:text-primary transition-colors">
                            {featuredPost.title}
                          </h2>
                          <p className="text-muted-foreground mb-5 line-clamp-3">
                            {featuredPost.excerpt}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-5">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDate(featuredPost.date)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {readingTime(featuredPost.content)}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-primary font-semibold text-sm">
                            Read More <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )}

                {/* Post grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filteredPosts
                    .filter((p) => selectedCategory || p.id !== featuredPost?.id)
                    .map((post) => (
                      <Link key={post.id} href={`/blog/${post.id}`}>
                        <div className="card-base card-hover overflow-hidden cursor-pointer group h-full flex flex-col">
                          {post.imageUrl && (
                            <div className="h-44 overflow-hidden">
                              <img
                                src={post.imageUrl}
                                alt={post.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                          )}
                          <div className="p-6 flex flex-col flex-1">
                            {post.categories?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {post.categories.slice(0, 2).map((c) => (
                                  <span key={c} className="tag text-[11px]">{c}</span>
                                ))}
                              </div>
                            )}
                            <h3 className="text-lg font-serif font-bold text-secondary mb-2 group-hover:text-primary transition-colors line-clamp-2">
                              {post.title}
                            </h3>
                            <p className="text-muted-foreground text-sm mb-4 line-clamp-3 flex-1">
                              {post.excerpt}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(post.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {readingTime(post.content)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>

              {/* ── Sidebar ── */}
              <aside className="lg:w-72 shrink-0 space-y-6">
                {/* Categories */}
                <div className="card-base p-6">
                  <h3 className="font-serif font-bold text-secondary mb-5 flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" /> Categories
                  </h3>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                        !selectedCategory
                          ? "bg-orange-50 text-primary font-semibold"
                          : "text-muted-foreground hover:bg-muted"
                      )}
                    >
                      <span>All Posts</span>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-full">
                        {blogPosts?.length ?? 0}
                      </span>
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.name}
                        onClick={() => setSelectedCategory(cat.name)}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                          selectedCategory === cat.name
                            ? "bg-orange-50 text-primary font-semibold"
                            : "text-muted-foreground hover:bg-muted"
                        )}
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs bg-muted px-2 py-0.5 rounded-full">
                          {cat.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subscribe */}
                <div className="card-base p-6 bg-gradient-to-br from-orange-50 to-white">
                  <h3 className="font-serif font-bold text-secondary mb-2">
                    Stay in the Loop
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Get new posts and updates delivered to your inbox.
                  </p>
                  <form
                    className="space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (subscribeEmail.trim()) {
                        subscribeMutation.mutate(subscribeEmail.trim());
                      }
                    }}
                  >
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={subscribeEmail}
                      onChange={(e) => setSubscribeEmail(e.target.value)}
                      disabled={subscribeMutation.isPending}
                      className="w-full px-4 py-2.5 text-sm border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white disabled:opacity-50"
                    />
                    <Button
                      type="submit"
                      disabled={subscribeMutation.isPending || !subscribeEmail.trim()}
                      className="w-full bg-primary hover:bg-primary/90 rounded-full"
                    >
                      {subscribeMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Subscribing...
                        </>
                      ) : subscribeMutation.isSuccess ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Subscribed!
                        </>
                      ) : (
                        "Subscribe"
                      )}
                    </Button>
                  </form>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Blog;
