import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";

const Home = () => {
  const { data: profilePicture } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/banner_image_url"],
  });

  const { data: homepageImage } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/homepage_image_url"],
  });

  const { data: pageContent } = useQuery({
    queryKey: ["/api/page-content", "home"],
    queryFn: async () => {
      const res = await fetch("/api/page-content/home");
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
  });

  return (
    <>
      {/* Profile Picture Section with Banner Background */}
      <section 
        className="py-12 md:py-16 relative overflow-hidden"
        style={bannerImage?.value ? {
          backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), url(${bannerImage.value})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        } : {
          background: 'linear-gradient(to bottom, rgb(59 130 246 / 0.05), white)'
        }}
      >
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-secondary/20 border-4 border-primary/20 flex items-center justify-center overflow-hidden">
                {profilePicture?.value ? (
                  <img 
                    src={profilePicture.value} 
                    alt="Dr. Dennis Szymanski" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-4xl md:text-5xl text-primary/60 font-bold">
                    DS
                  </div>
                )}
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif text-primary mb-2">
              {pageContent?.title || "Dr. Dennis Szymanski"}
            </h1>
            <p className="text-lg text-secondary mb-4">
              {pageContent?.subtitle || "Material Science Researcher & Semiconductor Specialist"}
            </p>
          </div>
        </div>
      </section>

      {/* Research Excellence Section */}
      <section className="bg-primary text-white py-16 md:py-24 relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-serif mb-6">
                Research Excellence in Nanoscience
              </h2>
              <p className="text-lg md:text-xl opacity-90 mb-8 leading-relaxed">
                Advancing the field of nanoscience and semiconductor development through innovative research and methodical experimentation.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" variant="default" className="bg-accent hover:bg-accent/90">
                  <Link href="/contact">Contact Me</Link>
                </Button>
                <Link href="/resources" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 rounded-md px-8 border border-white bg-transparent text-white hover:bg-white hover:text-primary">
                  View Resources
                </Link>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <img 
                src={homepageImage?.value || "https://images.unsplash.com/photo-1581093806997-124204d9fa9d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80"} 
                alt="Laboratory equipment for semiconductor research" 
                className="rounded-lg shadow-xl max-w-full h-auto"
                width="500"
                height="375"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Content Section */}
      {pageContent?.content && (
        <section className="py-16">
          <div className="container mx-auto px-6">
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown>{pageContent.content}</ReactMarkdown>
            </div>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-serif text-primary">Welcome to My Academic Portfolio</h2>
            <p className="mt-4 text-lg max-w-3xl mx-auto">
              Explore my work in Material Science, semiconductor development, and nanoscience. Discover insights, resources, and professional perspectives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-accent text-4xl mb-4">
                <i className="fas fa-feather-alt"></i>
              </div>
              <h3 className="text-xl font-serif text-primary mb-3">Blog</h3>
              <p className="mb-4">Read my latest thoughts on semiconductor technology, research methodologies, and academic insights.</p>
              <Button asChild variant="link" className="text-accent">
                <Link href="/blog">Read Blog <i className="fas fa-arrow-right ml-1"></i></Link>
              </Button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-accent text-4xl mb-4">
                <i className="fas fa-user"></i>
              </div>
              <h3 className="text-xl font-serif text-primary mb-3">About Me</h3>
              <p className="mb-4">Learn about my background, education, and journey in materials science and semiconductor research.</p>
              <Button asChild variant="link" className="text-accent">
                <Link href="/about">About Me <i className="fas fa-arrow-right ml-1"></i></Link>
              </Button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-accent text-4xl mb-4">
                <i className="fas fa-book-open"></i>
              </div>
              <h3 className="text-xl font-serif text-primary mb-3">Resources</h3>
              <p className="mb-4">Access curated tools, databases, and resources for materials science research and academic collaboration.</p>
              <Button asChild variant="link" className="text-accent">
                <Link href="/resources">View Resources <i className="fas fa-arrow-right ml-1"></i></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
