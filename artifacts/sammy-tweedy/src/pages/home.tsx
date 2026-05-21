import React, { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import {
  useListTourDates,
  useListReleases,
  useListMerch,
  useListPlugins,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { ArrowRight, Instagram, Music, ArrowUpRight, Menu, X, ShoppingBag } from "lucide-react";
import { FaSpotify, FaBandcamp, FaSoundcloud, FaYoutube, FaApple } from "react-icons/fa";
import { CartProvider, useCart } from "../lib/cartContext";
import { CartDrawer } from "../components/CartDrawer";
import { ShopifyPrints } from "../components/ShopifyPrints";

// ==========================================
// PLACEHOLDER COMPONENTS
// ==========================================
const ImagePlaceholder = () => (
  <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center border border-white/5">
    <div className="w-12 h-12 rounded-full bg-white/5 blur-xl"></div>
  </div>
);

// ==========================================
// NAVIGATION
// ==========================================
const NAV_LINKS = [
  { href: "#releases", label: "Music" },
  { href: "#tour", label: "Shows" },
  { href: "#merch", label: "Merch" },
  { href: "#prints", label: "Prints" },
];

const Navbar = ({ showLogo }: { showLogo: boolean }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount, openCart } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? "bg-background/90 backdrop-blur-md border-b border-white/5 py-4"
          : "bg-transparent py-6"
      }`}
    >
      <div className="container mx-auto px-6 md:px-12 relative flex items-center justify-between">
        {/* LEFT: Desktop nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide rainbow-nav">
          {NAV_LINKS.map(({ href, label }) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>

        {/* CENTER: Sammy Tweedy — fades in once scrolled past hero */}
        <a
          href="#home"
          className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xl font-serif italic font-black rainbow-text transition-all duration-300 ${
            showLogo ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 pointer-events-none"
          }`}
        >
          Sammy Tweedy
        </a>

        {/* Mobile placeholder to keep cart right-aligned */}
        <div className="md:hidden" />

        <div className="flex items-center gap-2">
          {/* Cart button */}
          <button
            onClick={openCart}
            className="relative p-2 text-white/80 hover:text-white transition-colors"
            aria-label="Open cart"
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-white text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-white/80 hover:text-white transition-colors"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav className="md:hidden border-t border-white/5 mt-2">
          <nav className="rainbow-nav flex flex-col items-start gap-0 px-6 py-4">
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="py-3 text-base font-medium tracking-wide w-full border-b border-white/5 last:border-0"
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
        </nav>
      )}
    </header>
  );
};

// ==========================================
// HERO
// ==========================================
const Hero = ({ titleRef }: { titleRef: React.RefObject<HTMLHeadingElement | null> }) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center pt-24 pb-12 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/5 rounded-full blur-[120px] pointer-events-none opacity-50"></div>
      
      <div className="container mx-auto px-6 md:px-12 relative z-10 flex flex-col items-center text-center max-w-4xl">
        <h1 ref={titleRef} className="text-6xl md:text-8xl lg:text-9xl font-black italic font-serif rainbow-text mb-8 leading-tight">
          Sammy Tweedy
        </h1>
        
        <p className="text-xl md:text-2xl text-neutral-400 mb-12 max-w-2xl font-light leading-relaxed">
          Get updates.
        </p>

        {status === "success" ? (
          <p className="text-neutral-300 text-lg font-sans">You're subscribed.</p>
        ) : (
          <>
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-md flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email address"
                required
                disabled={status === "loading"}
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all font-sans disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="bg-white text-black font-semibold rounded-full px-8 py-4 hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {status === "loading" ? "..." : <> Subscribe <ArrowRight size={18} /></>}
              </button>
            </form>
            {status === "error" && (
              <p className="mt-3 text-red-400 text-sm font-sans">Something went wrong — please try again.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
};

// ==========================================
// TOUR DATES
// ==========================================
const TourDates = () => {
  const { data: tourDates, isLoading } = useListTourDates();

  return (
    <section id="tour" className="py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12 max-w-5xl">
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-12 text-center">Upcoming Shows</h2>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-white/5 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : !tourDates?.length ? null : (
          <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full">
            {tourDates.map(date => (
              <div key={date.id} className="group relative flex flex-col items-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all gap-3">
                <div className="text-base font-serif text-primary/80">
                  {format(new Date(date.date), "MMM d, yyyy")}
                </div>
                <div>
                  <div className="text-lg font-bold">{date.venue}</div>
                  <div className="text-neutral-400">{date.city}</div>
                </div>
                <div>
                  {date.isSoldOut ? (
                    <span className="inline-block px-4 py-2 bg-white/10 text-neutral-400 rounded-full text-sm font-medium">Sold Out</span>
                  ) : date.ticketUrl ? (
                    <a 
                      href={date.ticketUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block px-6 py-3 border border-white/20 rounded-full text-sm font-medium hover:bg-white hover:text-black transition-all"
                    >
                      Tickets
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ==========================================
// RELEASES
// ==========================================
const MUSIC_PLATFORMS = [
  {
    label: "Spotify",
    href: "https://open.spotify.com/artist/5OeKmwSVY8Ccvuxt4R1d0P",
    icon: FaSpotify,
    color: "#1DB954",
    sub: "Stream on Spotify",
  },
  {
    label: "Apple Music",
    href: "https://music.apple.com/us/artist/sammy-tweedy/1523719927",
    icon: FaApple,
    color: "#fc3c44",
    sub: "Listen on Apple Music",
  },
  {
    label: "Bandcamp",
    href: "https://sammytweedy.bandcamp.com/",
    icon: FaBandcamp,
    color: "#1da0c3",
    sub: "Buy & stream on Bandcamp",
  },
];

const Releases = () => {
  const { data: releases, isLoading } = useListReleases();

  return (
    <section id="releases" className="py-24 md:py-32 border-t border-white/5 bg-neutral-950">
      <div className="container mx-auto px-6 md:px-12">
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-12 text-center">Music</h2>

        {/* Platform banners */}
        <div className="flex flex-col gap-3 mb-16 max-w-2xl mx-auto">
          {MUSIC_PLATFORMS.map(({ label, href, icon: Icon, color, sub }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between px-7 py-5 rounded-2xl border border-white/8 bg-white/[0.025] hover:bg-white/[0.055] transition-all duration-200"
            >
              <div className="flex items-center gap-5">
                <Icon size={28} style={{ color }} />
                <div>
                  <div className="text-xl font-bold tracking-tight leading-none mb-1" style={{ color }}>{label}</div>
                  <div className="text-xs text-neutral-500 font-medium">{sub}</div>
                </div>
              </div>
              <ArrowUpRight
                size={20}
                className="text-neutral-600 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
              />
            </a>
          ))}
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : !releases?.length ? null : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {releases.map(release => (
              <div key={release.id} className="group cursor-pointer">
                <div className="aspect-square rounded-2xl overflow-hidden mb-6 relative border border-white/10">
                  {release.coverImageUrl ? (
                    <img 
                      src={release.coverImageUrl} 
                      alt={release.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <ImagePlaceholder />
                  )}
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    {release.spotifyUrl && (
                      <a href={release.spotifyUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors">
                        <FaSpotify size={20} />
                      </a>
                    )}
                    {release.appleMusicUrl && (
                      <a href={release.appleMusicUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors">
                        <Music size={20} />
                      </a>
                    )}
                    {release.bandcampUrl && (
                      <a href={release.bandcampUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors">
                        <FaBandcamp size={20} />
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs uppercase tracking-widest text-primary/60 font-bold">{release.type}</span>
                  <span className="text-xs text-neutral-500">{format(new Date(release.releaseDate), "yyyy")}</span>
                </div>
                <h3 className="text-xl font-bold font-serif mb-1">{release.title}</h3>
                {release.description && <p className="text-sm text-neutral-400 line-clamp-2">{release.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ==========================================
// MERCH
// ==========================================
const Merch = () => {
  const { data: merch, isLoading } = useListMerch();

  return (
    <section id="merch" className="py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12">
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-12 text-center">Merch</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="aspect-[4/5] bg-white/5 rounded-2xl animate-pulse" />)}
          </div>
        ) : !merch?.length ? null : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {merch.map(item => (
              <a
                key={item.id}
                href={item.buyUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <div className="aspect-[4/5] rounded-2xl overflow-hidden mb-6 border border-white/5 bg-white/[0.02]">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <h3 className="text-xl font-bold font-serif mb-1">{item.name}</h3>
                  {item.category && <p className="text-sm text-neutral-500">{item.category}</p>}
                  <p className="text-lg text-primary/80">${item.price}</p>
                  <div className="mt-2 w-9 h-9 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ==========================================
// PLUGINS
// ==========================================
const Plugins = () => {
  const { data: plugins, isLoading } = useListPlugins();

  return (
    <section id="plugins" className="py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12 max-w-5xl">
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-12">Music Toys</h2>
        
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2].map(i => (
              <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : !plugins?.length ? (
          <p className="text-neutral-500 italic">No plugins available right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {plugins.map(plugin => (
              <div key={plugin.id} className="flex flex-col md:flex-row gap-8 p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors">
                <div className="w-full md:w-1/3 aspect-video md:aspect-square rounded-xl overflow-hidden border border-white/5">
                  {plugin.imageUrl ? (
                    <img src={plugin.imageUrl} alt={plugin.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </div>
                <div className="w-full md:w-2/3 flex flex-col justify-center">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-3xl font-bold font-serif">{plugin.name}</h3>
                    {plugin.price !== null && plugin.price !== undefined && (
                      <span className="text-xl font-medium text-primary/80">${plugin.price}</span>
                    )}
                  </div>
                  {plugin.description && (
                    <p className="text-neutral-400 mb-8 leading-relaxed max-w-2xl">{plugin.description}</p>
                  )}
                  <div className="flex flex-wrap gap-4 mt-auto">
                    {plugin.buyUrl && (
                      <a 
                        href={plugin.buyUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-neutral-200 transition-colors"
                      >
                        Buy Now
                      </a>
                    )}
                    {plugin.demoUrl && (
                      <a 
                        href={plugin.demoUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-8 py-3 border border-white/20 rounded-full font-medium hover:bg-white/10 transition-colors"
                      >
                        Download Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ==========================================
// FOOTER
// ==========================================
const Footer = () => {
  return (
    <footer className="py-24 border-t border-white/10 bg-black text-center flex flex-col items-center">
      <div className="container mx-auto px-6 md:px-12 flex flex-col items-center">
        <a
          href="#home"
          className="text-3xl font-serif italic font-black rainbow-text-reverse mb-8 hover:opacity-80 transition-opacity"
          style={{ filter: "drop-shadow(0 0 28px rgba(255,255,255,0.75)) drop-shadow(0 0 10px rgba(255,255,255,0.65)) drop-shadow(0 0 4px rgba(255,255,255,0.9))" }}
        >Sammy Tweedy</a>
        
        <div className="flex gap-6 mb-12">
          <a href="https://www.instagram.com/sammytweedy/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all">
            <Instagram size={20} />
          </a>
          <a href="https://open.spotify.com/artist/5OeKmwSVY8Ccvuxt4R1d0P" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all">
            <FaSpotify size={20} />
          </a>
          <a href="https://sammytweedy.bandcamp.com/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all">
            <FaBandcamp size={20} />
          </a>
          <a href="https://soundcloud.com/sammy-tweedy" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all">
            <FaSoundcloud size={20} />
          </a>
          <a href="https://www.youtube.com/@sammytweedy" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all">
            <FaYoutube size={20} />
          </a>
        </div>
        
        <p className="text-sm text-neutral-600">
          © {new Date().getFullYear()} <span className="italic">Sammy Tweedy</span>
        </p>
      </div>
    </footer>
  );
};

// ==========================================
// MAIN PAGE
// ==========================================
function HomeInner() {
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    const el = heroTitleRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-white/20 selection:text-white">
      <Navbar showLogo={!heroVisible} />
      <CartDrawer />
      <main>
        <Hero titleRef={heroTitleRef} />
        <Releases />
        <TourDates />
        <Merch />
        <ShopifyPrints />
      </main>
      <Footer />
    </div>
  );
}

export default function Home() {
  return (
    <CartProvider>
      <HomeInner />
    </CartProvider>
  );
}
