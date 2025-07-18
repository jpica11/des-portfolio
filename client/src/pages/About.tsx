import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";

const About = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/admin/page-content", "about"],
    queryFn: async () => {
      const res = await fetch("/api/admin/page-content/about");
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
  });

  return (
    <section id="about" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif text-primary mb-12 text-center">
          {pageContent?.title || "About Me"}
        </h2>
        
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="md:w-1/3">
            <div className="bg-background p-6 rounded-lg shadow-md">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80" 
                alt="Dr. Dennis Szymanski" 
                className="rounded-lg shadow-sm w-full mb-6"
                width="400"
                height="400"
              />
              <div className="space-y-4">
                <div>
                  <h3 className="text-primary font-semibold mb-1">Position</h3>
                  <p>Senior Researcher, Material Science Department</p>
                </div>
                <div>
                  <h3 className="text-primary font-semibold mb-1">Education</h3>
                  <p>PhD in Material Science, Stanford University</p>
                  <p>MSc in Nanoscience, MIT</p>
                  <p>BSc in Physics, University of Michigan</p>
                </div>
                <div>
                  <h3 className="text-primary font-semibold mb-1">Specialization</h3>
                  <p>Semiconductor Development</p>
                  <p>Nanomaterials</p>
                  <p>Advanced Material Characterization</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="md:w-2/3">
            <div className="prose max-w-none">
              <h3 className="text-2xl font-serif text-secondary mb-6">Professional Biography</h3>
              <p className="mb-6 text-lg leading-relaxed">
                Dr. Dennis Szymanski is a distinguished researcher in the field of Material Science with over 15 years of expertise in semiconductor development and nanoscience. His work bridges the gap between theoretical material physics and practical applications in the technology industry.
              </p>
              <p className="mb-6 text-lg leading-relaxed">
                After completing his PhD at Stanford University with a focus on novel semiconductor materials, Dennis joined the Advanced Materials Research Laboratory where he has led multiple groundbreaking projects that have resulted in patented technologies now used in commercial applications.
              </p>
              <p className="mb-6 text-lg leading-relaxed">
                His research interests include quantum dot applications in computing, thin-film semiconductor technology, and the development of sustainable materials for next-generation electronic devices. Dennis has published extensively in high-impact journals and regularly collaborates with industry partners to translate research findings into practical applications.
              </p>
              
              <div className="mt-10">
                <h3 className="text-2xl font-serif text-secondary mb-6">Research Focus</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-background p-6 rounded-lg shadow-sm">
                    <h4 className="font-semibold text-primary mb-3">Semiconductor Development</h4>
                    <p>Advancing the design and fabrication of novel semiconductor materials for enhanced electronic performance and energy efficiency.</p>
                  </div>
                  <div className="bg-background p-6 rounded-lg shadow-sm">
                    <h4 className="font-semibold text-primary mb-3">Nanoscience Applications</h4>
                    <p>Investigating nanoscale materials and their properties for applications in electronics, medicine, and sustainable energy.</p>
                  </div>
                  <div className="bg-background p-6 rounded-lg shadow-sm">
                    <h4 className="font-semibold text-primary mb-3">Material Characterization</h4>
                    <p>Developing and applying advanced techniques for analyzing material properties at atomic and molecular levels.</p>
                  </div>
                  <div className="bg-background p-6 rounded-lg shadow-sm">
                    <h4 className="font-semibold text-primary mb-3">Sustainable Materials</h4>
                    <p>Researching eco-friendly alternatives to traditional semiconductor materials with reduced environmental impact.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Dynamic Content Section */}
        {pageContent?.content && (
          <div className="mt-16 pt-16 border-t border-gray-200">
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown>{pageContent.content}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default About;
