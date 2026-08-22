const Privacy = () => {
  const lastUpdated = "August 22, 2026";

  return (
    <>
      <section className="hero-gradient py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-white/70">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="prose prose-lg max-w-3xl mx-auto text-muted-foreground">
            <p>
              This placeholder policy explains, in general terms, what
              happens to information collected through this website. It is a
              starting point and should be reviewed and replaced with
              policy language specific to your practices before it's relied
              on as a legal document.
            </p>

            <h2>Information We Collect</h2>
            <p>
              When you submit the contact form or subscribe to the
              newsletter, we collect the information you provide — such as
              your name, email address, and message. We do not collect
              payment or financial information through this site.
            </p>

            <h2>How We Use Your Information</h2>
            <p>
              Information submitted through the contact form is used solely
              to respond to your message. Newsletter subscriber emails are
              used only to send updates about new content, and are never
              sold or shared with third parties.
            </p>

            <h2>Cookies &amp; Analytics</h2>
            <p>
              This site may use basic, privacy-respecting analytics to
              understand overall traffic. No advertising trackers are used.
            </p>

            <h2>Your Choices</h2>
            <p>
              You can unsubscribe from the newsletter at any time using the
              link included in every email, or by contacting us directly.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about this policy can be sent through the{" "}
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

export default Privacy;
