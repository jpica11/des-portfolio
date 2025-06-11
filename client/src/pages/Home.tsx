import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const Home = () => {
  return (
    <>
      <section className="bg-primary text-white py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-serif mb-6">
                Material Science Researcher & Semiconductor Specialist
              </h2>
              <p className="text-lg md:text-xl opacity-90 mb-8 leading-relaxed">
                Advancing the field of nanoscience and semiconductor development through innovative research and methodical experimentation.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" variant="default" className="bg-accent hover:bg-accent/90">
                  <Link href="/contact">Contact Me</Link>
                </Button>
                <Link href="/research" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 rounded-md px-8 border border-white bg-transparent text-white hover:bg-white hover:text-primary">
                  View Research
                </Link>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <img 
                src="https://images.unsplash.com/photo-1581093806997-124204d9fa9d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" 
                alt="Laboratory equipment for semiconductor research" 
                className="rounded-lg shadow-xl max-w-full h-auto"
                width="500"
                height="375"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-serif text-primary">Welcome to My Academic Portfolio</h2>
            <p className="mt-4 text-lg max-w-3xl mx-auto">
              Explore my research in Material Science, semiconductor development, and nanoscience. Discover publications, academic achievements, and professional insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-accent text-4xl mb-4">
                <i className="fas fa-microscope"></i>
              </div>
              <h3 className="text-xl font-serif text-primary mb-3">Research Areas</h3>
              <p className="mb-4">Explore my work in semiconductor development, nanomaterials, and sustainable materials research.</p>
              <Button asChild variant="link" className="text-accent">
                <Link href="/research">View Research <i className="fas fa-arrow-right ml-1"></i></Link>
              </Button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-accent text-4xl mb-4">
                <i className="fas fa-book-open"></i>
              </div>
              <h3 className="text-xl font-serif text-primary mb-3">Publications</h3>
              <p className="mb-4">Browse through my academic publications, patents, and research contributions.</p>
              <Button asChild variant="link" className="text-accent">
                <Link href="/publications">View Publications <i className="fas fa-arrow-right ml-1"></i></Link>
              </Button>
            </div>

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
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
