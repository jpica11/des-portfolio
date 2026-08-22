import { Youtube, Linkedin, Instagram, Facebook, Github } from "lucide-react";

// Canonical display order for social icons wherever they're rendered
// (Navigation, Footer, Contact "Follow Along").
export const SOCIAL_PLATFORM_ORDER = [
  "youtube",
  "tiktok",
  "linkedin",
  "instagram",
  "facebook",
  "github",
  "orcid",
  "researchgate",
  "googlescholar",
] as const;

export const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.6 5.82a4.28 4.28 0 0 1-3.14-3.13c-.05-.24-.08-.49-.08-.75h-3.05v13.9a2.6 2.6 0 1 1-1.85-2.49v-3.1a5.65 5.65 0 1 0 4.9 5.6V9.15a7.28 7.28 0 0 0 4.22 1.35V7.44a4.28 4.28 0 0 1-1-.13v-1.5Z" />
  </svg>
);

export const getSocialIcon = (platform: string) => {
  const cls = "h-4 w-4";
  switch (platform) {
    case "youtube":
      return <Youtube className={cls} />;
    case "tiktok":
      return <TikTokIcon className={cls} />;
    case "linkedin":
      return <Linkedin className={cls} />;
    case "instagram":
      return <Instagram className={cls} />;
    case "facebook":
      return <Facebook className={cls} />;
    case "github":
      return <Github className={cls} />;
    case "orcid":
      return <span className="text-[10px] font-bold leading-none">ORCID</span>;
    case "researchgate":
      return <span className="text-[10px] font-bold leading-none">RG</span>;
    case "googlescholar":
      return <span className="text-[10px] font-bold leading-none">GS</span>;
    default:
      return null;
  }
};

export const sortSocialLinks = (links: Record<string, string | undefined | null>) => {
  return SOCIAL_PLATFORM_ORDER.filter((platform) => links[platform] && links[platform]!.trim() !== "").map(
    (platform) => [platform, links[platform] as string] as const
  );
};
