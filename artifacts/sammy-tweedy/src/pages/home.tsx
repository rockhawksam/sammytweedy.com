import React, { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import {
  useListTourDates,
  useListReleases,
  useListPlugins,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { ArrowRight, Music } from "lucide-react";
import { FaSpotify, FaBandcamp } from "react-icons/fa";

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
const Navbar = ({ showLogo }: { showLogo: boolean }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        showLogo && scrolled
          ? "bg-background/90 backdrop-blur-md border-b border-white/5 py-4"
          : "bg-transparent py-6 pointer-events-none"
      }`}
    >
      <div className="container mx-auto px-6 md:px-12 relative flex items-center justify-center min-h-[28px]">
        {/* CENTER: Sammy Tweedy — fades in once scrolled past hero */}
        <a
          href="#home"
          className={`wordmark-font whitespace-nowrap text-xl italic font-black rainbow-text transition-all duration-300 ${
            showLogo ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-1 pointer-events-none"
          }`}
        >
          Sammy Tweedy
        </a>
      </div>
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
        <h1 ref={titleRef} className="wordmark-font text-6xl md:text-8xl lg:text-9xl font-black italic rainbow-text mb-8 leading-tight">
          Sammy Tweedy
        </h1>
        
        {status === "success" ? (
          <p className="times-font text-neutral-300 text-lg">You're subscribed.</p>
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
                className="times-font flex-1 bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="times-font bg-white text-black font-normal text-lg rounded-full px-8 py-4 hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {status === "loading" ? "..." : <>Get Updates <ArrowRight size={18} /></>}
              </button>
            </form>
            {status === "error" && (
              <p className="times-font mt-3 text-red-400 text-sm">Something went wrong — please try again.</p>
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
    <section id="tour" className="times-font py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12 max-w-2xl">
        <h2
          className="text-5xl md:text-6xl font-normal italic text-[#ff2b2b] text-center mb-10 tracking-tight"
          style={{ textShadow: "3px 3px 0 #2962ff" }}
        >
          Shows
        </h2>

        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-8 bg-white/10 animate-pulse" />
            ))}
          </div>
        ) : !tourDates?.length ? (
          <p className="text-center text-2xl md:text-3xl text-[#5c8aff]">
            No shows announced yet.
          </p>
        ) : (
          <ul className="divide-y divide-[#2962ff]/40">
            {tourDates.map(date => (
              <li
                key={date.id}
                className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
              >
                <div className="text-xl md:text-2xl text-[#ff2b2b] shrink-0 sm:w-40">
                  {format(new Date(date.date), "MMM d, yyyy")}
                </div>
                <div className="flex-1 min-w-0 text-xl md:text-2xl">
                  <span className="text-white">{date.venue}</span>
                  {date.city && (
                    <span className="text-[#5c8aff]">, {date.city}</span>
                  )}
                </div>
                <div className="shrink-0 sm:text-right text-xl md:text-2xl">
                  {date.isSoldOut ? (
                    <span className="italic text-[#ff2b2b]/80">Sold out</span>
                  ) : date.ticketUrl ? (
                    <a
                      href={date.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#5c8aff] underline underline-offset-4 hover:text-[#ff2b2b] transition-colors"
                    >
                      Tickets
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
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
    label: "Apple Music",
    href: "https://music.apple.com/us/artist/sammy-tweedy/1523719927",
    color: "#ff0000",
    position: "top-[4%] left-[4%] md:left-[6%] text-2xl sm:text-3xl md:text-4xl link-dance-a",
    delay: "0s",
  },
  {
    label: "Spotify",
    href: "https://open.spotify.com/artist/5OeKmwSVY8Ccvuxt4R1d0P",
    color: "#00ff00",
    position: "top-[10%] right-[4%] md:right-[7%] text-3xl sm:text-4xl md:text-5xl italic link-dance-b",
    delay: "-0.4s",
  },
  {
    label: "Bandcamp",
    href: "https://sammytweedy.bandcamp.com/",
    color: "#00ffff",
    position: "top-[46%] left-[34%] md:left-[40%] text-2xl sm:text-3xl md:text-3xl link-dance-c",
    delay: "-0.7s",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@sammytweedy",
    color: "#ffff00",
    position: "bottom-[6%] left-[6%] md:left-[10%] text-3xl sm:text-4xl md:text-5xl italic link-dance-b",
    delay: "-0.9s",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sammytweedy/",
    color: "#ff00ff",
    position: "bottom-[10%] right-[5%] md:right-[9%] text-2xl sm:text-3xl md:text-4xl link-dance-a",
    delay: "-0.25s",
  },
];

const Releases = () => {
  const { data: releases, isLoading } = useListReleases();

  return (
    <section id="releases" className="py-16 md:py-24">
      <div className="container mx-auto px-6 md:px-12">
        {/* Platform links */}
        <div className={`relative max-w-4xl mx-auto h-[320px] sm:h-[360px] md:h-[400px] ${releases?.length || isLoading ? "mb-20" : ""}`}>
          {MUSIC_PLATFORMS.map(({ label, href, color, position, delay }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color, animationDelay: delay }}
              className={`times-font absolute inline-block leading-none hover:underline underline-offset-4 ${position}`}
            >
              {label}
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
                <h3 className="text-lg font-bold font-serif mb-1">{release.title}</h3>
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
// PLUGINS
// ==========================================
const Plugins = () => {
  const { data: plugins, isLoading } = useListPlugins();

  return (
    <section id="plugins" className="py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12 max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-serif font-bold mb-12">Music Toys</h2>
        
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
                    <h3 className="text-2xl font-bold font-serif">{plugin.name}</h3>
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
          className="wordmark-font text-3xl italic font-black rainbow-text-reverse mb-8 hover:opacity-80 transition-opacity"
          style={{ filter: "drop-shadow(0 0 28px rgba(255,255,255,0.75)) drop-shadow(0 0 10px rgba(255,255,255,0.65)) drop-shadow(0 0 4px rgba(255,255,255,0.9))" }}
        >Sammy Tweedy</a>
        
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
export default function Home() {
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
      <main>
        <Hero titleRef={heroTitleRef} />
        <Releases />
        <TourDates />
      </main>
      <Footer />
    </div>
  );
}
