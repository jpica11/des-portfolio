import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { BlogPost as BlogPostType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import ReactMarkdown from 'react-markdown';

const BlogPost = () => {
  const { id } = useParams();
  
  const { data: post, isLoading, error } = useQuery<BlogPostType>({
    queryKey: [`/api/blog-posts/${id}`],
  });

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

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-16 text-center">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-300 rounded mb-4 max-w-lg mx-auto"></div>
          <div className="h-6 bg-gray-300 rounded max-w-md mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-red-500 mb-4">Blog post not found</h2>
        <p className="mb-6">The post you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/blog">
            <a>Back to Blog</a>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-6">
        <Button asChild variant="outline" className="mb-8">
          <Link href="/blog">
            <a><ChevronLeft className="mr-2 h-4 w-4" /> Back to Blog</a>
          </Link>
        </Button>

        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">{post.title}</h1>
            <div className="flex items-center text-sm text-secondary mb-6">
              <span className="mr-4"><i className="far fa-calendar-alt mr-2"></i>{formatDate(post.date)}</span>
              <span className="mr-4"><i className="far fa-clock mr-2"></i>{getReadingTime(post.content)}</span>
              <span><i className="far fa-folder mr-2"></i>{post.categories.join(', ')}</span>
            </div>
          </div>

          <div className="mb-10">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-auto rounded-lg shadow-md" 
              width="1000"
              height="500"
            />
          </div>

          <div className="prose max-w-none">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <h3 className="text-xl font-serif text-primary mb-4">Share this article</h3>
            <div className="flex space-x-4">
              <a href={`https://twitter.com/intent/tweet?text=${post.title}&url=${encodeURIComponent(window.location.href)}`} className="text-accent hover:text-primary transition duration-300" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`} className="text-accent hover:text-primary transition duration-300" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-linkedin text-xl"></i>
              </a>
              <a href={`mailto:?subject=${post.title}&body=${encodeURIComponent(window.location.href)}`} className="text-accent hover:text-primary transition duration-300">
                <i className="fas fa-envelope text-xl"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogPost;
