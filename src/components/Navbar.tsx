import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue, useTransform } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import biologicaLogo from "@/assets/logo-black.png";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartContext";

const useLogoTilt = () => {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sp = { stiffness: 150, damping: 20, restDelta: 0.001 };
  const rx = useSpring(useTransform(my, [-1, 1], [3, -3]), sp);
  const ry = useSpring(useTransform(mx, [-1, 1], [-4, 4]), sp);

  const onMove = useCallback(
    (e: MouseEvent) => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      const zone = 300;
      if (dist > zone) {
        mx.set(0);
        my.set(0);
        return;
      }
      const t = 1 - dist / zone;
      mx.set(((e.clientX - cx) / zone) * t * 2);
      my.set(((e.clientY - cy) / zone) * t * 2);
    },
    [mx, my],
  );

  useEffect(() => {
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [onMove]);

  return { ref, rx, ry };
};

type NavLink =
  | { label: string; hash: string; href?: never }
  | { label: string; href: string; hash?: never };

const NAV_LINKS: NavLink[] = [
  { label: "Products", hash: "buy" },
  { label: "Results", href: "/results" },
  { label: "Science", href: "/science" },
  { label: "About", href: "/about" },
  { label: "Dosing", hash: "find-your-formula" },
  { label: "FAQ", hash: "faq" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { cart, setOpen: setCartOpen } = useCart();
  const cartCount = cart?.totalQuantity ?? 0;
  const location = useLocation();
  const { ref: logoRef } = useLogoTilt(); // tilt removed in the design review site

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === "/") {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      // No #hash in the address bar, so a refresh goes back to the top of the page.
    } else {
      navigate(`/#${hash}`);
    }
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-background border-b border-border/50 shadow-sm"
          : "bg-transparent border-b border-transparent"
      }`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
      
      <div className="site-container flex items-center justify-between h-16">
        {/* Logo — dog subtly tilts toward cursor */}
        <a href="/" className="flex items-center">
          <motion.div
            ref={logoRef}
          >
            <img
              src={biologicaLogo}
              alt="BioLogica Pets, Advanced Nutrition for Pets"
              className="h-11 w-auto" />
          </motion.div>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href ?? `/#${link.hash}`}
              onClick={(e) => {
                e.preventDefault();
                if (link.href) { navigate(link.href); }
                else { handleNavClick(e, link.hash!); }
              }}
              className="nav-link text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors duration-150 px-0">
              {link.label}
            </a>
          ))}
          <a
            href="/#buy"
            onClick={(e) => handleNavClick(e, "buy")}
            className="btn-press inline-flex items-center justify-center h-11 px-5 rounded-lg bg-brand text-background text-sm font-semibold tracking-wide">
            BUY NOW
          </a>

          <button
            onClick={() => setCartOpen(true)}
            aria-label={`Cart, ${cartCount} items`}
            className="relative w-11 h-11 -mr-3 flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors">
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-brand text-background text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile cart + hamburger (44 x 44 tap areas) */}
        <div className="md:hidden flex items-center -mr-3">
        <button
          onClick={() => setCartOpen(true)}
          aria-label={`Cart, ${cartCount} items`}
          className="relative w-11 h-11 flex items-center justify-center text-foreground/70">
          <ShoppingBag className="w-[18px] h-[18px]" />
          {cartCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-brand text-background text-[11px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
        <button
          className="w-11 h-11 flex flex-col items-center justify-center gap-1.5"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu">
          <span className={`block w-5 h-px bg-foreground transition-transform ${mobileOpen ? "rotate-45 translate-y-[3.5px]" : ""}`} />
          <span className={`block w-5 h-px bg-foreground transition-opacity ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-px bg-foreground transition-transform ${mobileOpen ? "-rotate-45 -translate-y-[3.5px]" : ""}`} />
        </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen &&
          <motion.div
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            <div className="site-container flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href ?? `/#${link.hash}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    if (link.href) { navigate(link.href); }
                    else { handleNavClick(e, link.hash!); }
                  }}
                  className="py-3 text-sm font-semibold tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors">
                  {link.label}
                </a>
              ))}
              <a
                href="/#buy"
                onClick={(e) => handleNavClick(e, "buy")}
                className="btn-press inline-flex items-center justify-center h-11 px-5 rounded-lg bg-brand text-background text-sm font-semibold tracking-wide mt-3">
                BUY NOW
              </a>
            </div>
          </motion.div>
        }
      </AnimatePresence>
    </motion.nav>);
};

export default Navbar;
