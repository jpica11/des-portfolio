const Research = () => {
  return (
    <section id="research" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif text-primary mb-12 text-center">Research Highlights</h2>
        
        <div className="space-y-12">
          {/* Research Item 1 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-2/5">
                <img 
                  src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80" 
                  alt="Semiconductor research" 
                  className="w-full h-full object-cover"
                  width="700"
                  height="500"
                />
              </div>
              <div className="md:w-3/5 p-8">
                <h3 className="text-2xl font-serif text-primary mb-4">Novel Quantum Dot Applications in Computing</h3>
                <p className="text-lg mb-6 leading-relaxed">
                  This research explores the potential of quantum dot technology to revolutionize computing architecture. By manipulating semiconductor nanocrystals at the quantum level, we've demonstrated significant improvements in processing speed and energy efficiency.
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Quantum Computing</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Nanocrystals</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Energy Efficiency</span>
                </div>
                <div className="flex items-center text-sm text-secondary">
                  <span className="mr-4"><i className="fas fa-calendar-alt mr-2"></i>2019-2023</span>
                  <span><i className="fas fa-users mr-2"></i>Collaboration with MIT Quantum Lab</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Research Item 2 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-2/5">
                <img 
                  src="https://images.unsplash.com/photo-1617791160536-598cf32026fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80" 
                  alt="Thin-film semiconductor research" 
                  className="w-full h-full object-cover"
                  width="700"
                  height="500"
                />
              </div>
              <div className="md:w-3/5 p-8">
                <h3 className="text-2xl font-serif text-primary mb-4">Advanced Thin-Film Semiconductor Technology</h3>
                <p className="text-lg mb-6 leading-relaxed">
                  Our team has developed a novel approach to thin-film semiconductor fabrication that significantly enhances material performance while reducing production costs. This technology has applications in flexible electronics and next-generation display systems.
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Thin-Film Technology</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Flexible Electronics</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Cost Reduction</span>
                </div>
                <div className="flex items-center text-sm text-secondary">
                  <span className="mr-4"><i className="fas fa-calendar-alt mr-2"></i>2017-2021</span>
                  <span><i className="fas fa-users mr-2"></i>Industry Partnership with TechDisplay Inc.</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Research Item 3 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-2/5">
                <img 
                  src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80" 
                  alt="Sustainable materials research" 
                  className="w-full h-full object-cover"
                  width="700"
                  height="500"
                />
              </div>
              <div className="md:w-3/5 p-8">
                <h3 className="text-2xl font-serif text-primary mb-4">Eco-Friendly Semiconductor Materials</h3>
                <p className="text-lg mb-6 leading-relaxed">
                  This ongoing research focuses on developing sustainable alternatives to traditional semiconductor materials, reducing environmental impact while maintaining high performance standards. Our bio-based composites show promising electrical properties with significantly lower carbon footprint.
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Sustainable Materials</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Bio-composites</span>
                  <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">Green Technology</span>
                </div>
                <div className="flex items-center text-sm text-secondary">
                  <span className="mr-4"><i className="fas fa-calendar-alt mr-2"></i>2020-Present</span>
                  <span><i className="fas fa-users mr-2"></i>Funded by National Science Foundation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Research;
