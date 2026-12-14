import React, { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import { ArrowRight } from "lucide-react";
import { SHOWS } from "../data/shows";
import sammyLogo from "../assets/sammy-tweedy-logo.png";

const DEFAULT_BREVO_FORM_URL =
  "https://f2d3b504.sibforms.com/serve/MUIFAJ-DUYJfLtd7RNP5MZ9C9ok9X8o7hTpk5Vnxul5dMH6QxjwEY-D9dmDljbnnzx4MOsuatt39Ptvlr6V3yhwm2x0w3qrgbVYghHmJdd3_w5vU4qRjvRLO5Qx6CjqCBYRCANDmmpVcmu1-Eyl7eUQWycUdhJghA2UGBHe88_HVjkvMUy0TZEU9SDTfYY9ouTdoia8-PWDjIZFbUg==";

const BREVO_FORM_URL =
  (import.meta.env.VITE_BREVO_FORM_URL as string | undefined)?.trim() ||
  DEFAULT_BREVO_FORM_URL;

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
      if (BREVO_FORM_URL) {
        const formData = new FormData();
        formData.append("EMAIL", email.trim());
        formData.append("email_address_check", "");
        formData.append("locale", "en");
        await fetch(BREVO_FORM_URL, {
          method: "POST",
          mode: "no-cors",
          body: formData,
        });
        setStatus("success");
        setEmail("");
        return;
      }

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
              className="w-full max-w-sm flex flex-col gap-3"
            >
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email address"
                required
                disabled={status === "loading"}
                className="times-font text-base w-full bg-white/[0.04] border border-white/20 rounded-none px-4 py-3.5 text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/50 transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="times-font blue-grain-btn text-base w-1/2 self-center text-white font-normal tracking-wide rounded-none px-4 py-3 flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
              >
                <span className="relative z-10 inline-flex items-center gap-2">
                  {status === "loading" ? "..." : <>Get Updates <ArrowRight size={15} /></>}
                </span>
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
  return (
    <section id="tour" className="times-font py-24 md:py-32 border-t border-white/5">
      <div className="container mx-auto px-6 md:px-12 max-w-2xl">
        <h2
          className="text-5xl md:text-6xl font-normal italic text-[#ff2b2b] text-center mb-10 tracking-tight"
          style={{ textShadow: "3px 3px 0 #2962ff" }}
        >
          Shows
        </h2>

        {!SHOWS.length ? (
          <p className="text-center text-2xl md:text-3xl text-[#5c8aff]">
            No shows announced yet.
          </p>
        ) : (
          <ul className="divide-y divide-[#2962ff]/40">
            {SHOWS.map(date => (
              <li
                key={date.id}
                className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
              >
                <div className="text-xl md:text-2xl text-[#ff2b2b] shrink-0 sm:w-40">
                  {format(new Date(`${date.date}T00:00:00`), "MMM d, yyyy")}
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
  return (
    <section id="releases" className="py-16 md:py-24">
      <div className="container mx-auto px-6 md:px-12">
        {/* Platform links */}
        <div className="relative max-w-4xl mx-auto h-[320px] sm:h-[360px] md:h-[400px]">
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
        
        <p className="times-font text-sm text-white inline-flex items-center gap-1.5 leading-none">
          <span>© {new Date().getFullYear()}</span>
          <img
            src={sammyLogo}
            alt="Sammy Tweedy"
            className="h-[13px] w-auto translate-y-[1px]"
          />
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
