import { ArrowRight } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";
import { useNavigate, useLocation } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleAnchorClick = (e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    if (location.pathname === "/") {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      // No #hash in the address bar, so a refresh goes back to the top of the page.
    } else {
      navigate(`/#${hash}`);
    }
  };

  const productLinks = [
    { label: "Joint", hash: "joint", dot: "bg-joint" },
    { label: "Vital", hash: "vital", dot: "bg-vital" },
    { label: "Gut", hash: "gut", dot: "bg-gut" },
  ];

  const siteLinks: { label: string; hash?: string; href?: string }[] = [
    { label: "Science", hash: "science" },
    { label: "Dosing", hash: "find-your-formula" },
    { label: "About", href: "/about" },
    { label: "Blog", hash: "journal" },
    { label: "Reviews", hash: "reviews" },
  ];

  return (
    <footer className="section-padding bg-brand text-background border-t border-border/20">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_auto_auto_1fr] gap-x-12 gap-y-8 items-start mb-12">
          <div className="max-w-md">
            <img src={logoWhite} alt="BioLogica Pets — Advanced Nutrition for Pets" className="h-12 w-auto mb-2" />
            <p className="text-xs text-background/30 mt-2">
              Veterinary-grade sachet nutrition for dogs. Bangalore, India.
            </p>
            <p className="text-background/50 text-sm leading-relaxed mt-4 pr-[40px]">
              Clinical daily nutrition support for Indian dogs. Based in India.
            </p>
          </div>

          <nav className="flex flex-col gap-[12px] px-0">
            {productLinks.map((link) => (
              <a
                key={link.label}
                href={`/#${link.hash}`}
                onClick={(e) => handleAnchorClick(e, link.hash)}
                className="nav-link inline-flex items-center text-xs font-medium tracking-widest uppercase text-background/40 hover:text-background transition-colors duration-150"
              >
                {link.dot && (
                  <span className={`w-2 h-2 rounded-full ${link.dot} inline-block mr-2 opacity-70`} />
                )}
                {link.label}
              </a>
            ))}
          </nav>

          <nav className="flex flex-col gap-[12px] px-0">
            {siteLinks.map((link) => (
              <a
                key={link.label}
                href={link.href ?? `/#${link.hash}`}
                onClick={link.hash ? (e) => handleAnchorClick(e, link.hash!) : undefined}
                className="nav-link inline-flex items-center text-xs font-medium tracking-widest uppercase text-background/40 hover:text-background transition-colors duration-150"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="md:text-right space-y-2">
            <a
              href="/#buy"
              className="btn-press inline-flex items-center gap-2 py-3 bg-background text-foreground font-semibold text-sm tracking-wide px-[30px]"
            >
              Buy now
              <ArrowRight className="w-4 h-4" />
            </a>
            <p className="text-xs text-background/40">
              Also available at select veterinary clinics
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-background/10">
          <p className="text-xs text-background/30 leading-relaxed max-w-3xl">
            Formulations reference AAFCO and FEDIAF dog nutrition guidelines. Manufactured in WHO-GMP+ and FAMI-QS certified facilities. BioLogica products are intended to complement, not replace, veterinary care and a balanced diet.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
