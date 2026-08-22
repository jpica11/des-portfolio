import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, FolderOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import type { Resource } from "@shared/schema";

const Resources = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/page-content", "resources"],
    queryFn: async () => {
      const res = await fetch("/api/page-content/resources");
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
  });

  const { data: resources = [], isLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
    queryFn: async () => {
      const res = await fetch("/api/resources");
      if (!res.ok) throw new Error("Failed to fetch resources");
      return res.json();
    },
  });

  const categories = Array.from(new Set(resources.map((r) => r.category)));

  return (
    <>
      <section className="bg-gradient-to-b from-primary/5 to-white py-12 md:py-16">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">
              {pageContent?.title || "Resources"}
            </h1>
            <p className="text-lg text-secondary max-w-3xl mx-auto">
              A curated collection of links and tools, organized by topic.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6">
          {isLoading ? (
            <div className="text-center text-muted-foreground py-12">Loading resources...</div>
          ) : categories.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              No resources have been added yet — check back soon.
            </div>
          ) : (
            <div className="space-y-12">
              {categories.map((category) => (
                <div key={category}>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="text-primary">
                      <FolderOpen className="h-5 w-5" />
                    </div>
                    <h2 className="text-2xl font-bold font-serif text-primary">
                      {category}
                    </h2>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources
                      .filter((r) => r.category === category)
                      .map((resource) => (
                        <Card key={resource.id} className="h-full">
                          <CardHeader>
                            <CardTitle className="text-lg">{resource.name}</CardTitle>
                            <CardDescription className="text-sm">
                              {resource.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-2">
                                {resource.tags.map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                              <Button asChild variant="outline" size="sm" className="w-full">
                                <a
                                  href={resource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                  Visit Resource
                                </a>
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {pageContent?.content && (
        <section className="py-16">
          <div className="container mx-auto px-6">
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown>{pageContent.content}</ReactMarkdown>
            </div>
          </div>
        </section>
      )}

      <section className="bg-secondary/10 py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold font-serif text-primary mb-6">
            Need Additional Resources?
          </h2>
          <p className="text-lg text-secondary mb-8 max-w-2xl mx-auto">
            If you're looking for something specific and don't see it here, feel free to reach out.
          </p>
          <Button asChild size="lg">
            <a href="/contact">
              Contact Me
            </a>
          </Button>
        </div>
      </section>
    </>
  );
};

export default Resources;
