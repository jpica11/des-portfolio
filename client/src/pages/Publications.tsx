import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Publication } from "@shared/schema";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Publications = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("all");

  const { data: publications, isLoading } = useQuery<Publication[]>({
    queryKey: ['/api/publications'],
  });

  const filteredPublications = publications?.filter(pub => {
    const matchesSearch = pub.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         pub.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pub.authors.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesYear = yearFilter === "all" || pub.year.toString() === yearFilter;
    
    return matchesSearch && matchesYear;
  });

  // Extract unique years for the filter dropdown
  const years = publications ? 
    Array.from(new Set(publications.map(pub => pub.year))).sort((a, b) => b - a) : 
    [];

  return (
    <section id="publications" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif text-primary mb-12 text-center">Publications</h2>
        
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <h3 className="text-2xl font-serif text-secondary">Recent Academic Publications</h3>
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search publications..."
                  className="pl-10 pr-4 py-2"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              </div>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-6">
            {isLoading ? (
              <div className="text-center py-8">Loading publications...</div>
            ) : filteredPublications && filteredPublications.length > 0 ? (
              filteredPublications.map((publication) => (
                <div key={publication.id} className="publication-card bg-background p-6 rounded-lg shadow-sm transition duration-300">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xl font-medium text-primary mb-3">{publication.title}</h4>
                    <div className="text-sm text-secondary">{publication.year}</div>
                  </div>
                  <p className="mb-4">{publication.abstract}</p>
                  <div className="flex flex-wrap items-center text-sm mb-4">
                    <span className="mr-6"><strong>Journal:</strong> {publication.journal}</span>
                    <span className="mr-6"><strong>Volume:</strong> {publication.volume}</span>
                    <span><strong>Pages:</strong> {publication.pages}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {publication.tags.map((tag, index) => (
                      <span key={index} className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-xs">{tag}</span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between">
                    <div className="text-sm text-secondary">
                      <strong>Authors:</strong> {publication.authors}
                    </div>
                    <div className="flex space-x-3">
                      {publication.pdfUrl && (
                        <a href={publication.pdfUrl} className="text-accent hover:text-primary transition duration-300" title="View PDF">
                          <i className="fas fa-file-pdf"></i>
                        </a>
                      )}
                      {publication.citationUrl && (
                        <a href={publication.citationUrl} className="text-accent hover:text-primary transition duration-300" title="Citation">
                          <i className="fas fa-quote-right"></i>
                        </a>
                      )}
                      {publication.doiUrl && (
                        <a href={publication.doiUrl} className="text-accent hover:text-primary transition duration-300" title="DOI Link">
                          <i className="fas fa-external-link-alt"></i>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">No publications found matching your criteria.</div>
            )}
          </div>
        </div>
        
        <div className="mt-16">
          <h3 className="text-2xl font-serif text-secondary mb-8">Publication Metrics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-background p-6 rounded-lg shadow-sm text-center">
              <div className="text-4xl font-bold text-primary mb-2">42</div>
              <div className="text-secondary">Total Publications</div>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm text-center">
              <div className="text-4xl font-bold text-primary mb-2">1,250+</div>
              <div className="text-secondary">Citations</div>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm text-center">
              <div className="text-4xl font-bold text-primary mb-2">26</div>
              <div className="text-secondary">h-index</div>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm text-center">
              <div className="text-4xl font-bold text-primary mb-2">12</div>
              <div className="text-secondary">Patents</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Publications;
