import { Link } from "wouter";
import { Mail } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SocialMediaLinks } from "@shared/schema";
import { getSocialIcon, sortSocialLinks } from "@/lib/socialIcons";

const Footer = () => {
  const year = new Date().getFullYear();

  const { data: socialLinksData } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/social_media_links"],
  });

  const socialLinks: SocialMediaLinks = socialLinksData?.value
    ? JSON.parse(socialLinksData.value)
    : {};

  const links = [
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About" },
    { href: "/resources", label: "Resources" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <footer className="bg-[hsl(224,20%,10%)] text-white">
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm shrink-0">
                DE
              </span>
              <span className="font-serif font-bold text-lg">Dr. Denny Eddie</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              PhD materials scientist, published children's author, and positivity content creator. Helping people find their voice and live with purpose.
            </p>
          </div>

          {/* Nav */}
          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-white/40 mb-4">Explore</h4>
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-white/70 hover:text-white text-sm transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase text-white/40 mb-4">Connect</h4>
            <div className="flex gap-3 mb-4">
              <Link
                href="/contact"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center transition-colors"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </Link>
              {sortSocialLinks(socialLinks || {}).map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center transition-colors"
                  aria-label={platform}
                >
                  {getSocialIcon(platform)}
                </a>
              ))}
            </div>
            <p className="text-white/50 text-xs">
              Have a question or collaboration idea? Reach out anytime.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/40">
          <p>&copy; {year} Dr. Denny Eddie. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white/70 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white/70 transition-colors">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
