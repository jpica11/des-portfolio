import { Calendar, Users } from "lucide-react";

const Research = () => {
  const items = [
    {
      img: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      alt: "Semiconductor research",
      title: "Novel Quantum Dot Applications in Computing",
      body: "This research explores the potential of quantum dot technology to revolutionize computing architecture. By manipulating semiconductor nanocrystals at the quantum level, we've demonstrated significant improvements in processing speed and energy efficiency.",
      tags: ["Quantum Computing", "Nanocrystals", "Energy Efficiency"],
      date: "2019–2023",
      collab: "Collaboration with MIT Quantum Lab",
    },
    {
      img: "https://images.unsplash.com/photo-1617791160536-598cf32026fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      alt: "Thin-film semiconductor research",
      title: "Advanced Thin-Film Semiconductor Technology",
      body: "Our team has developed a novel approach to thin-film semiconductor fabrication that significantly enhances material performance while reducing production costs. This technology has applications in flexible electronics and next-generation display systems.",
      tags: ["Thin-Film Technology", "Flexible Electronics", "Cost Reduction"],
      date: "2017–2021",
      collab: "Industry Partnership with TechDisplay Inc.",
    },
    {
      img: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      alt: "Sustainable materials research",
      title: "Eco-Friendly Semiconductor Materials",
      body: "This ongoing research focuses on developing sustainable alternatives to traditional semiconductor materials, reducing environmental impact while maintaining high performance standards. Our bio-based composites show promising electrical properties with significantly lower carbon footprint.",
      tags: ["Sustainable Materials", "Bio-composites", "Green Technology"],
      date: "2020–Present",
      collab: "Funded by National Science Foundation",
    },
  ];

  return (
    <>
      <section className="hero-gradient py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="section-label text-primary mb-3">Science at Work</p>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">Research Highlights</h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            A look at the materials science work behind the curiosity.
          </p>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 space-y-8">
          {items.map((item) => (
            <div key={item.title} className="card-base card-hover overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-2/5 h-56 md:h-auto overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-8">
                  <h3 className="text-2xl font-serif font-bold text-secondary mb-4">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">{item.body}</p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    {item.tags.map((t) => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-primary" /> {item.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-primary" /> {item.collab}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default Research;
