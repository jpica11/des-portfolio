import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Publication } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Quote, ExternalLink, Search } from "lucide-react";

const Publications = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("all");

  const { data: publications, isLoading } = useQuery<Publication[]>({
    queryKey: ["/api/publications"],
  });

  const filteredPublications = publications?.filter((pub) => {
    const matchesSearch =
      pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pub.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pub.authors.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesYear = yearFilter === "all" || pub.year.toString() === yearFilter;
    return matchesSearch && matchesYear;
  });

  const years = publications
    ? Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a)
    : [];

  return (
    <>
      <section className="hero-gradient py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="section-label text-primary mb-3">Published Work</p>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">Publications</h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Academic papers, children's books, and everything in between.
          </p>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-10">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search publications..."
                className="pl-10 rounded-xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={yearFilter} onValueChange={setYearFilter}>
              <SelectTrigger className="w-[140px] rounded-xl">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredPublications && filteredPublications.length > 0 ? (
              filteredPublications.map((pub) => (
                <div key={pub.id} className="card-base card-hover p-6">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <h4 className="text-lg font-serif font-bold text-secondary leading-snug">{pub.title}</h4>
                    <span className="text-sm font-semibold text-primary shrink-0">{pub.year}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{pub.abstract}</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground mb-4">
                    <span><strong className="text-secondary">Journal:</strong> {pub.journal}</span>
                    {pub.volume && <span><strong className="text-secondary">Vol:</strong> {pub.volume}</span>}
                    {pub.pages && <span><strong className="text-secondary">Pages:</strong> {pub.pages}</span>}
                  </div>
                  {pub.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {pub.tags.map((tag, i) => (
                        <span key={i} className="tag text-[11px]">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-secondary">Authors:</strong> {pub.authors}
                    </p>
                    <div className="flex gap-2">
                      {pub.pdfUrl && (
                        <a
                          href={pub.pdfUrl}
                          title="View PDF"
                          className="w-8 h-8 rounded-lg bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors text-muted-foreground"
                        >
                          <FileText className="h-4 w-4" />
                        </a>
                      )}
                      {pub.citationUrl && (
                        <a
                          href={pub.citationUrl}
                          title="Citation"
                          className="w-8 h-8 rounded-lg bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors text-muted-foreground"
                        >
                          <Quote className="h-4 w-4" />
                        </a>
                      )}
                      {pub.doiUrl && (
                        <a
                          href={pub.doiUrl}
                          title="DOI Link"
                          className="w-8 h-8 rounded-lg bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors text-muted-foreground"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                No publications found matching your criteria.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Publications;
