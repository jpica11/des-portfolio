import { Link } from "wouter";

const Footer = () => {
  return (
    <footer className="bg-secondary text-white py-8">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p>&copy; {new Date().getFullYear()} Dr. Dennis Szymanski. All rights reserved.</p>
          </div>
          <div className="flex space-x-8">
            <Link href="/privacy" className="text-white hover:text-accent transition duration-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-white hover:text-accent transition duration-300">
              Terms of Use
            </Link>
            <Link href="/sitemap" className="text-white hover:text-accent transition duration-300">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
