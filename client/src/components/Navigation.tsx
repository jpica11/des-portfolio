import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SocialMediaLinks } from "@shared/schema";
import { getSocialIcon, sortSocialLinks } from "@/lib/socialIcons";

const Navigation = () => {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { data: socialLinksData } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/social_media_links"],
  });

  const socialLinks: SocialMediaLinks = socialLinksData?.value
    ? JSON.parse(socialLinksData.value)
    : {};

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const navItems = [
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About" },
    { href: "/resources", label: "Resources" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[hsl(224,20%,14%)] shadow-lg shadow-black/20"
          : "bg-[hsl(224,20%,14%)]"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo / Name */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
          >
            <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shrink-0 group-hover:scale-105 transition-transform">
              DE
            </span>
            <span className="text-white font-serif font-bold text-lg leading-tight hidden sm:block">
              Dr. Denny Eddie
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "nav-link px-4 py-2 rounded-lg hover:bg-white/10",
                  location === item.href && "active text-white bg-white/10"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop social + CTA */}
          <div className="hidden md:flex items-center gap-3">
            {sortSocialLinks(socialLinks || {}).map(([platform, url]) => {
              return (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 hover:text-white transition-colors p-1.5 rounded-md hover:bg-white/10"
                  aria-label={`Visit ${platform} profile`}
                >
                  {getSocialIcon(platform)}
                </a>
              );
            })}
            <Button
              asChild
              size="sm"
              className="bg-primary hover:bg-primary/90 text-white rounded-full px-5 ml-2"
            >
              <Link href="/contact">Get in Touch</Link>
            </Button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[hsl(224,20%,11%)]">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-white/80 hover:text-white font-medium py-3 px-4 rounded-xl hover:bg-white/10 transition-colors",
                  location === item.href && "text-white bg-white/10"
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 px-4 pt-3 mt-1 border-t border-white/10">
              {sortSocialLinks(socialLinks || {}).map(([platform, url]) => {
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/60 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
                    aria-label={`Visit ${platform} profile`}
                  >
                    {getSocialIcon(platform)}
                  </a>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navigation;
