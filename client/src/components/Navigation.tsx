import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Twitter, Linkedin, Github } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SocialMediaLinks } from "@shared/schema";

const Navigation = () => {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Fetch social media links from admin settings
  const { data: socialLinksData } = useQuery<{key: string, value: string | null}>({
    queryKey: ["/api/site-settings/social_media_links"],
  });

  const socialLinks: SocialMediaLinks = socialLinksData?.value 
    ? JSON.parse(socialLinksData.value) 
    : {};

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const navItems = [
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About Me" },
    { href: "/resources", label: "Resources" },
    { href: "/contact", label: "Contact" },
  ];

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'twitter':
        return <Twitter className="h-4 w-4" />;
      case 'linkedin':
        return <Linkedin className="h-4 w-4" />;
      case 'github':
        return <Github className="h-4 w-4" />;
      case 'orcid':
        return <span className="text-xs font-bold">OR</span>;
      case 'researchgate':
        return <span className="text-xs font-bold">RG</span>;
      case 'googlescholar':
        return <span className="text-xs font-bold">GS</span>;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Top Header - Lighter Blue with Social Media Icons */}
      <div className="bg-blue-400 text-white py-2">
        <div className="container mx-auto px-6">
          <div className="flex justify-end items-center gap-4">
            {Object.entries(socialLinks || {}).map(([platform, url]) => {
              if (!url || url.trim() === '') return null;
              return (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-blue-100 transition-colors duration-200"
                  aria-label={`Visit ${platform} profile`}
                >
                  {getSocialIcon(platform)}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Header - Sticky with Navigation */}
      <header className="bg-primary shadow-md relative sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Hamburger Menu Button - Larger Size */}
            <div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleMenu}
                aria-label="Toggle menu"
                className="text-white hover:text-accent hover:bg-white/10 w-12 h-12"
              >
                {menuOpen ? (
                  <X className="h-8 w-8" />
                ) : (
                  <Menu className="h-8 w-8" />
                )}
              </Button>
            </div>

            <div className="flex items-center">
              <Link href="/" className="text-white text-2xl md:text-3xl font-bold font-serif">
                Dennis Szymanski, PhD
              </Link>
            </div>
          </div>

          {/* Navigation Menu */}
          {menuOpen && (
            <div className="absolute top-full left-0 right-0 bg-primary shadow-lg border-t border-white/20 z-50">
              <nav className="container mx-auto px-6 py-4">
                <div className="flex flex-col space-y-4">
                  {navItems.map((item) => (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      className={cn(
                        "text-white hover:text-accent font-medium transition duration-300 py-2 px-4 rounded-md hover:bg-white/10",
                        location === item.href && "text-accent bg-white/10"
                      )}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
};

export default Navigation;
