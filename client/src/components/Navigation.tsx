import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const Navigation = () => {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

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

  return (
    <header className="bg-primary shadow-md relative">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Hamburger Menu Button - moved to left */}
          <div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleMenu}
              aria-label="Toggle menu"
              className="text-white hover:text-accent hover:bg-white/10"
            >
              {menuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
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
  );
};

export default Navigation;
