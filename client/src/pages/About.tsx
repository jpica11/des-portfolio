import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { GraduationCap, BookOpen, Mic2, Smile, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const About = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/page-content", "about"],
    queryFn: async () => {
      const res = await fetch("/api/page-content/about");
      if (!res.ok) throw new Error("Failed to fetch page content");
      return res.json();
    },
  });

  const { data: profilePicture } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const highlights = [
    {
      icon: <GraduationCap className="h-5 w-5" />,
      title: "PhD in Materials Science",
      desc: "Deep expertise in the science of matter — from semiconductors to nanomaterials.",
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      title: "Published Children's Author",
      desc: "Books that nurture curiosity, confidence, and a love of learning in young readers.",
    },
    {
      icon: <Mic2 className="h-5 w-5" />,
      title: "Overcoming a Stutter",
      desc: "A personal journey turned into a platform for helping others find and use their voice.",
    },
    {
      icon: <Smile className="h-5 w-5" />,
      title: "Positivity Advocate",
      desc: "Short-form content and long-form writing rooted in optimism, resilience, and growth.",
    },
  ];

  return (
    <>
      {/* ── Page header ── */}
      <section className="hero-gradient py-20 md:py-28">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="section-label text-primary mb-3">The Person Behind the Work</p>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            {pageContent?.title || "About Dr. Denny Eddie"}
          </h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Scientist. Author. Storyteller. Advocate.
          </p>
        </div>
      </section>

      {/* ── Bio section ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
            {/* Sidebar */}
            <div className="lg:col-span-2">
              <div className="card-base overflow-hidden sticky top-24">
                {/* Photo */}
                <div className="aspect-square bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
                  {profilePicture?.value ? (
                    <img
                      src={profilePicture.value}
                      alt="Dr. Denny Eddie"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-7xl font-bold font-serif text-primary/30">DE</span>
                  )}
                </div>

                {/* Quick facts */}
                <div className="p-6 space-y-4">
                  <div>
                    <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-1">
                      Education
                    </p>
                    <p className="font-semibold text-secondary">PhD, Materials Science</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-1">
                      Focus Areas
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {["Positivity", "Stuttering", "Children's Books", "Science"].map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  </div>
                  <Button asChild className="w-full bg-primary hover:bg-primary/90 rounded-full mt-2">
                    <Link href="/contact">Get in Touch</Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Main bio */}
            <div className="lg:col-span-3 space-y-8">
              <div>
                <p className="section-label">Biography</p>
                <h2 className="section-title mb-6">
                  A Life Built on Curiosity &amp; Courage
                </h2>
                <div className="space-y-5 text-muted-foreground leading-relaxed text-[1.05rem]">
                  <p>
                    Dr. Denny Eddie holds a PhD in Materials Science and has spent years at the intersection of rigorous research and human storytelling. But his most important work isn't in a lab — it's in the lives he touches through his writing, speaking, and content.
                  </p>
                  <p>
                    Growing up with a stutter, Denny learned early that the path to confidence isn't silence — it's speaking anyway. That lesson became the foundation of everything he creates: books for children that celebrate being different, blog posts that reframe struggle as strength, and short-form content that delivers a daily dose of genuine positivity.
                  </p>
                  <p>
                    As a published children's author, Denny writes stories that help young readers see themselves as capable, curious, and worthy of being heard. His science background gives his work a grounded, thoughtful quality that sets it apart from generic self-help.
                  </p>
                </div>
              </div>

              {/* Highlights grid */}
              <div>
                <p className="section-label mt-10 mb-5">What Drives the Work</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {highlights.map((h) => (
                    <div
                      key={h.title}
                      className="card-base p-5 flex gap-4 items-start card-hover"
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-50 text-primary flex items-center justify-center shrink-0">
                        {h.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-secondary mb-1 text-sm">{h.title}</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">{h.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Dynamic CMS content ── */}
      {pageContent?.content && (
        <section className="py-16 bg-[hsl(33,100%,97%)]">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="prose prose-lg max-w-3xl mx-auto">
              <ReactMarkdown>{pageContent.content}</ReactMarkdown>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default About;
