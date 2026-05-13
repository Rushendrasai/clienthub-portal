import { Link } from "@tanstack/react-router";
import { ExternalLink, Lock } from "lucide-react";
import { AdBanner } from "./AdBanner";

const NAV_LINKS = [
  { label: "Home", href: "https://hubcity.net" },
  { label: "Other Tools", href: "https://hubcity.net/businesstools.html" },
  { label: "Crypto Tools", href: "https://hubcity.net/cryptotools.html" },
  { label: "Contact Us", href: "https://hubcity.net/contacthubcity.html" },
];

const TOP_AD = {
  imageUrl: "https://adsection.tigoy.com/001.png",
  linkUrl: "https://adsection.tigoy.com/ad001.html",
};

const BOTTOM_AD = {
  imageUrl: "https://adsection.tigoy.com/002.png",
  linkUrl: "https://adsection.tigoy.com/ad002.html",
};

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const year = "2025";

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* HEADER */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center gap-6">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 flex-shrink-0"
            data-ocid="header.home_link"
          >
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-md">
              <Lock className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-black tracking-tight text-foreground uppercase">
              ClientHub
            </span>
          </Link>

          {/* Nav */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors duration-200 rounded-lg hover:bg-secondary"
                data-ocid={`header.nav.${link.label.toLowerCase().replace(/\s+/g, "_")}`}
              >
                {link.label}
                <ExternalLink className="w-3 h-3 opacity-50" />
              </a>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-secondary text-secondary-foreground rounded-full hover:bg-primary hover:text-primary-foreground transition-smooth"
              data-ocid="header.admin_link"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* TOP AD */}
      <div className="bg-muted/30 border-b border-border">
        <AdBanner
          imageUrl={TOP_AD.imageUrl}
          linkUrl={TOP_AD.linkUrl}
          width={960}
          height={200}
          alt="Top advertisement"
        />
      </div>

      {/* MAIN */}
      <main className="flex-1 py-10">{children}</main>

      {/* BOTTOM AD */}
      <div className="bg-muted/30 border-t border-border">
        <AdBanner
          imageUrl={BOTTOM_AD.imageUrl}
          linkUrl={BOTTOM_AD.linkUrl}
          width={960}
          height={200}
          alt="Bottom advertisement"
        />
      </div>

      {/* FOOTER */}
      <footer className="bg-card border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div>
            <p className="text-sm font-black text-foreground uppercase tracking-tight">
              ClientHub Portal
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Encrypted End-to-End Service Management
            </p>
          </div>

          <nav
            className="flex flex-wrap justify-center gap-6"
            aria-label="Footer navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors duration-200"
                data-ocid={`footer.nav.${link.label.toLowerCase().replace(/\s+/g, "_")}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <p className="text-xs text-muted-foreground font-semibold">
            © {year} TIGOY.com | Hubcity.com. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
