import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen, Users, Microscope, FileText, Database, Calculator } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";

const Resources = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/admin/page-content", "resources"],
    queryFn: async () => {
      const res = await fetch("/api/admin/page-content/resources");
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
  });
  const resourceCategories = [
    {
      title: "Research Tools & Software",
      icon: <Microscope className="h-5 w-5" />,
      resources: [
        {
          name: "ImageJ/FIJI",
          description: "Open-source image processing software for scientific analysis",
          url: "https://imagej.net/software/fiji/",
          tags: ["Imaging", "Analysis", "Free"]
        },
        {
          name: "Materials Project",
          description: "Database of computed material properties for accelerated materials design",
          url: "https://materialsproject.org/",
          tags: ["Database", "Materials", "Research"]
        },
        {
          name: "MATLAB",
          description: "Technical computing platform for data analysis and algorithm development",
          url: "https://www.mathworks.com/products/matlab.html",
          tags: ["Computing", "Analysis", "Commercial"]
        }
      ]
    },
    {
      title: "Academic Databases",
      icon: <Database className="h-5 w-5" />,
      resources: [
        {
          name: "Web of Science",
          description: "Comprehensive academic database for research literature and citation analysis",
          url: "https://www.webofscience.com/",
          tags: ["Database", "Citations", "Research"]
        },
        {
          name: "Google Scholar",
          description: "Free search engine for scholarly literature across disciplines",
          url: "https://scholar.google.com/",
          tags: ["Search", "Free", "Publications"]
        },
        {
          name: "ResearchGate",
          description: "Academic social network for researchers to share publications and collaborate",
          url: "https://www.researchgate.net/",
          tags: ["Networking", "Collaboration", "Free"]
        }
      ]
    },
    {
      title: "Professional Organizations",
      icon: <Users className="h-5 w-5" />,
      resources: [
        {
          name: "Materials Research Society (MRS)",
          description: "International organization advancing materials research and innovation",
          url: "https://www.mrs.org/",
          tags: ["Professional", "Networking", "Materials"]
        },
        {
          name: "American Chemical Society (ACS)",
          description: "Professional organization for chemists and chemical engineers",
          url: "https://www.acs.org/",
          tags: ["Professional", "Chemistry", "Networking"]
        },
        {
          name: "IEEE",
          description: "Institute of Electrical and Electronics Engineers",
          url: "https://www.ieee.org/",
          tags: ["Engineering", "Electronics", "Professional"]
        }
      ]
    },
    {
      title: "Educational Resources",
      icon: <BookOpen className="h-5 w-5" />,
      resources: [
        {
          name: "MIT OpenCourseWare",
          description: "Free online course materials from MIT",
          url: "https://ocw.mit.edu/",
          tags: ["Education", "Free", "Courses"]
        },
        {
          name: "Coursera Materials Science",
          description: "Online courses in materials science and engineering",
          url: "https://www.coursera.org/browse/physical-science-and-engineering/materials-sciences",
          tags: ["Education", "Online", "Materials"]
        },
        {
          name: "Khan Academy",
          description: "Free educational platform covering fundamental science concepts",
          url: "https://www.khanacademy.org/",
          tags: ["Education", "Free", "Fundamentals"]
        }
      ]
    },
    {
      title: "Calculation & Simulation",
      icon: <Calculator className="h-5 w-5" />,
      resources: [
        {
          name: "LAMMPS",
          description: "Molecular dynamics simulation software",
          url: "https://www.lammps.org/",
          tags: ["Simulation", "Molecular", "Free"]
        },
        {
          name: "VASP",
          description: "Vienna Ab initio Simulation Package for quantum mechanical calculations",
          url: "https://www.vasp.at/",
          tags: ["Quantum", "Simulation", "Commercial"]
        },
        {
          name: "Quantum ESPRESSO",
          description: "Open-source suite for electronic structure calculations",
          url: "https://www.quantum-espresso.org/",
          tags: ["Quantum", "Electronic", "Free"]
        }
      ]
    }
  ];

  return (
    <>
      <section className="bg-gradient-to-b from-primary/5 to-white py-12 md:py-16">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-4">
              {pageContent?.title || "Research Resources"}
            </h1>
            <p className="text-lg text-secondary max-w-3xl mx-auto">
              A curated collection of tools, databases, and resources for materials science research, 
              semiconductor development, and academic collaboration.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="space-y-12">
            {resourceCategories.map((category, categoryIndex) => (
              <div key={categoryIndex}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="text-primary">
                    {category.icon}
                  </div>
                  <h2 className="text-2xl font-bold font-serif text-primary">
                    {category.title}
                  </h2>
                </div>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {category.resources.map((resource, resourceIndex) => (
                    <Card key={resourceIndex} className="h-full">
                      <CardHeader>
                        <CardTitle className="text-lg">{resource.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {resource.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex flex-wrap gap-2">
                            {resource.tags.map((tag, tagIndex) => (
                              <Badge 
                                key={tagIndex} 
                                variant="secondary" 
                                className="text-xs"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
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

      <section className="bg-secondary/10 py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold font-serif text-primary mb-6">
            Need Additional Resources?
          </h2>
          <p className="text-lg text-secondary mb-8 max-w-2xl mx-auto">
            If you're looking for specific tools or resources related to materials science, 
            semiconductor research, or academic collaboration, feel free to reach out.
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