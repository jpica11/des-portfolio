import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { BlogPost } from "@shared/schema";
import { Button } from "@/components/ui/button";

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const { data: blogPosts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog-posts'],
  });

  // Extract unique categories
  const categories = blogPosts 
    ? Array.from(new Set(blogPosts.flatMap(post => post.categories)))
        .sort()
        .map(category => ({
          name: category,
          count: blogPosts.filter(post => post.categories.includes(category)).length
        }))
    : [];

  // Filter posts by category
  const filteredPosts = selectedCategory
    ? blogPosts?.filter(post => post.categories.includes(selectedCategory))
    : blogPosts;

  // Find featured post (most recent one)
  const featuredPost = blogPosts?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Calculate reading time
  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  return (
    <section id="blog" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif text-primary mb-12 text-center">Blog</h2>
        
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3">
            <div className="space-y-10">
              {isLoading ? (
                <div className="text-center py-8">Loading blog posts...</div>
              ) : (
                <>
                  {/* Featured Blog Post */}
                  {featuredPost && (
                    <div className="bg-background rounded-lg shadow-md overflow-hidden">
                      <div className="md:flex">
                        <div className="md:w-1/3">
                          <img 
                            src={featuredPost.imageUrl} 
                            alt={featuredPost.title} 
                            className="w-full h-full object-cover"
                            width="700"
                            height="500"
                          />
                        </div>
                        <div className="md:w-2/3 p-6">
                          <div className="text-sm text-accent font-medium mb-2">Featured</div>
                          <h3 className="text-2xl font-serif text-primary mb-3">{featuredPost.title}</h3>
                          <p className="mb-4">{featuredPost.excerpt}</p>
                          <div className="flex items-center text-sm text-secondary mb-4">
                            <span className="mr-4"><i className="far fa-calendar-alt mr-1"></i> {formatDate(featuredPost.date)}</span>
                            <span><i className="far fa-clock mr-1"></i> {getReadingTime(featuredPost.content)}</span>
                          </div>
                          <Button asChild variant="link" className="text-accent">
                            <Link href={`/blog/${featuredPost.id}`}>
                              <a>
                                Read More <i className="fas fa-arrow-right ml-2"></i>
                              </a>
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Regular Blog Posts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredPosts?.filter(post => post.id !== featuredPost?.id).slice(0, 4).map(post => (
                      <div key={post.id} className="bg-background rounded-lg shadow-md overflow-hidden">
                        <div className="h-48 overflow-hidden">
                          <img 
                            src={post.imageUrl} 
                            alt={post.title} 
                            className="w-full h-full object-cover"
                            width="700"
                            height="500"
                          />
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-serif text-primary mb-3">{post.title}</h3>
                          <p className="mb-4">{post.excerpt}</p>
                          <div className="flex items-center text-sm text-secondary mb-4">
                            <span className="mr-4"><i className="far fa-calendar-alt mr-1"></i> {formatDate(post.date)}</span>
                            <span><i className="far fa-clock mr-1"></i> {getReadingTime(post.content)}</span>
                          </div>
                          <Button asChild variant="link" className="text-accent">
                            <Link href={`/blog/${post.id}`}>
                              <a>
                                Read More <i className="fas fa-arrow-right ml-2"></i>
                              </a>
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              
              {filteredPosts && filteredPosts.length > 5 && (
                <div className="text-center">
                  <Button asChild className="bg-accent hover:bg-primary">
                    <Link href="/blog/all">
                      <a>View All Posts</a>
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          <div className="lg:w-1/3">
            <div className="bg-background rounded-lg shadow-md p-6">
              <h3 className="text-xl font-serif text-primary mb-6">Categories</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => setSelectedCategory(null)}
                  className={`w-full flex items-center justify-between text-secondary hover:text-accent transition duration-300 ${!selectedCategory ? 'font-bold text-accent' : ''}`}
                >
                  <span>All Categories</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-2 py-1 rounded-full text-xs">
                    {blogPosts?.length || 0}
                  </span>
                </button>
                {categories.map((category) => (
                  <button 
                    key={category.name}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`w-full flex items-center justify-between text-secondary hover:text-accent transition duration-300 ${selectedCategory === category.name ? 'font-bold text-accent' : ''}`}
                  >
                    <span>{category.name}</span>
                    <span className="bg-primary bg-opacity-10 text-primary px-2 py-1 rounded-full text-xs">{category.count}</span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-background rounded-lg shadow-md p-6 mt-8">
              <h3 className="text-xl font-serif text-primary mb-6">Subscribe to Updates</h3>
              <p className="mb-4 text-secondary">Get notified about new publications and blog posts.</p>
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <input type="email" placeholder="Your Email Address" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent" />
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-primary">
                  Subscribe
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Blog;
