const Terms = () => {
  const lastUpdated = "August 22, 2026";

  return (
    <>
      <section className="hero-gradient py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            Terms of Use
          </h1>
          <p className="text-white/70">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="prose prose-lg max-w-3xl mx-auto text-muted-foreground">
            <p>
              This placeholder covers general terms for using this website.
              It is a starting point and should be reviewed and replaced
              with terms specific to your practices before it's relied on
              as a legal document.
            </p>

            <h2>Use of This Site</h2>
            <p>
              This site is provided for informational purposes — to share
              writing, research, and updates. You're welcome to read, link
              to, and share pages from this site.
            </p>

            <h2>Content Ownership</h2>
            <p>
              All original writing, images, and other content on this site
              belong to their respective owner unless otherwise noted, and
              may not be reproduced or redistributed without permission.
            </p>

            <h2>No Professional Advice</h2>
            <p>
              Content on this site is shared for general informational and
              educational purposes and should not be taken as professional,
              medical, or financial advice.
            </p>

            <h2>Limitation of Liability</h2>
            <p>
              This site is provided "as is" without warranties of any kind.
              We aren't liable for any damages arising from your use of the
              site.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms can be sent through the{" "}
              <a href="/contact" className="text-primary">
                Contact
              </a>{" "}
              page.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Terms;
