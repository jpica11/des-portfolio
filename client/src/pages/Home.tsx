import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { ArrowRight, BookOpen, Mic, Smile, Star } from "lucide-react";

console.log("[DEBUG] Home module loaded");

const Home = () => {
  console.log("[DEBUG] Home component rendering...");
  const { data: profilePicture } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/banner_image_url"],
  });

  const { data: pageContent } = useQuery({
    queryKey: ["/api/page-content", "home"],
    queryFn: async () => {
      const res = await fetch("/api/page-content/home");
      if (!res.ok) throw new Error("Failed to fetch page content");
      return res.json();
    },
  });

  const features = [
    {
      icon: <BookOpen className="h-6 w-6" />,
      label: "Published Author",
      desc: "Children's books that spark curiosity, confidence, and joy.",
      href: "/resources",
      cta: "See Publications",
    },
    {
      icon: <Mic className="h-6 w-6" />,
      label: "Overcoming a Stutter",
      desc: "Real stories and practical tools for finding your voice.",
      href: "/blog",
      cta: "Read the Blog",
    },
    {
      icon: <Smile className="h-6 w-6" />,
      label: "Positivity Content",
      desc: "Short-form inspiration rooted in science and lived experience.",
      href: "/blog",
      cta: "Explore Content",
    },
  ];

  return (
    <>
      {/* ── Hero ── */}
      <section
        className="relative min-h-[88vh] flex items-center overflow-hidden"
        style={
          bannerImage?.value
            ? {
                backgroundImage: `url(${bannerImage.value})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        {/* Overlay / gradient */}
        <div
          className="absolute inset-0 hero-gradient"
          style={{ opacity: bannerImage?.value ? 0.85 : 1 }}
        />

        {/* Decorative circles */}
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-orange-400/10 blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10 py-20">
          <div className="max-w-3xl">
            {/* Avatar */}
            <div className="mb-8">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full ring-4 ring-primary/60 ring-offset-4 ring-offset-transparent overflow-hidden bg-white/10 flex items-center justify-center">
                {profilePicture?.value ? (
                  <img
                    src={profilePicture.value}
                    alt="Dr. Denny Eddie"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white font-serif">DE</span>
                )}
              </div>
            </div>

            <p className="section-label text-primary mb-3">
              PhD · Author · Content Creator
            </p>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-serif text-white leading-tight mb-6">
              {pageContent?.title || "Welcome to Dr. Denny Eddie's Portfolio"}
            </h1>

            <p className="text-lg md:text-xl text-white/75 leading-relaxed mb-10 max-w-xl">
              {pageContent?.subtitle ||
                "Dr. Denny Eddie is a materials scientist, children's author, and positivity advocate who turned overcoming a stutter into a platform for helping others find their voice."}
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 shadow-lg shadow-primary/30"
              >
                <Link href="/blog">
                  Read the Blog <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full px-8 border-white/30 text-white bg-white/10 hover:bg-white/20 hover:text-white"
              >
                <Link href="/about">About Dr. Denny</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ── Feature cards ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="section-label">What You'll Find Here</p>
            <h2 className="section-title">
              Content That Moves You Forward
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.label}
                className="card-base card-hover p-8 flex flex-col"
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-primary flex items-center justify-center mb-5">
                  {f.icon}
                </div>
                <h3 className="text-xl font-serif font-bold text-secondary mb-3">
                  {f.label}
                </h3>
                <p className="text-muted-foreground leading-relaxed flex-1 mb-6">
                  {f.desc}
                </p>
                <Link
                  href={f.href}
                  className="inline-flex items-center text-primary font-semibold text-sm hover:gap-2 transition-all gap-1"
                >
                  {f.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Quote / CTA band ── */}
      <section className="py-20 bg-[hsl(33,100%,97%)]">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <Star className="h-8 w-8 text-primary mx-auto mb-6 fill-primary" />
            <blockquote className="text-2xl md:text-3xl font-serif font-bold text-secondary leading-snug mb-8">
              "Your stutter doesn't define your story — your courage does."
            </blockquote>
            <p className="text-muted-foreground mb-8">
              Dr. Denny Eddie has spent years turning personal challenges into
              universal lessons. His work spans children's literature, science
              communication, and everyday positivity.
            </p>
            <Button
              asChild
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white rounded-full px-8"
            >
              <Link href="/about">Learn His Story</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Dynamic CMS content ── */}
      {pageContent?.content && (
        <section className="py-16 bg-background">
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

export default Home;
