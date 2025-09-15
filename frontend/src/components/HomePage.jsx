import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HlsPlayer from "./HlsPlayer";

/* =============================================================
   StreamCraft — Polished HomePage (single file)
   - Concise copy
   - Modern, uncluttered UI
   - Responsive, accessible, keyboard‑friendly
   - TailwindCSS (no extra deps)
   - Includes an inline <HlsPlayer /> for preview
   - Preserves your login/logout and API hooks
   ============================================================= */

/* ----------------------- Small UI primitives ----------------------- */
const Container = ({ className = "", children }) => (
  <div className={`mx-auto w-full max-w-7xl px-4 ${className}`}>{children}</div>
);

const Pill = ({ children }) => (
  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300">
    {children}
  </span>
);

const SectionTitle = ({ eyebrow, title, subtitle }) => (
  <div className="text-center">
    {eyebrow && (
      <div className="mb-2 text-[11px] tracking-widest uppercase text-slate-400">{eyebrow}</div>
    )}
    <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h2>
    {subtitle && <p className="mt-3 text-slate-300 max-w-2xl mx-auto">{subtitle}</p>}
  </div>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
    <path d="M20 7L9 18l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Bullet = ({ children }) => (
  <li className="flex items-start gap-2 text-sm">
    <span className="mt-0.5 p-1 rounded-full bg-emerald-500/15 text-emerald-300"><CheckIcon /></span>
    <span className="text-slate-200">{children}</span>
  </li>
);


/* ---------------------------- Pricing ----------------------------- */
const PricingCard = ({ title, subtitle, price, cta, highlighted, features, onClick }) => (
  <div
    className={[
      "relative rounded-2xl p-6 md:p-7 border backdrop-blur",
      highlighted
        ? "bg-gradient-to-b from-blue-500/15 to-blue-500/5 border-blue-400/40 shadow-[0_0_0_1px_rgba(59,130,246,0.25)]"
        : "bg-white/5 border-white/10",
    ].join(" ")}
  >
    {highlighted && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 text-xs rounded-full bg-blue-500 text-white shadow">
        Most Popular
      </div>
    )}
    <div className="text-sm text-slate-400">{title}</div>
    {subtitle && <div className="text-[11px] text-slate-400/80">{subtitle}</div>}
    <div className="mt-3 flex items-end gap-2">
      <div className="text-4xl font-extrabold tracking-tight">{price}</div>
      <div className="pb-1 text-slate-400 text-sm">/month</div>
    </div>
    <ul className="mt-5 space-y-3">
      {features.map((f) => (
        <Bullet key={f}>{f}</Bullet>
      ))}
    </ul>
    <button
      onClick={onClick}
      className={[
        "mt-6 w-full inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold",
        highlighted ? "bg-white text-slate-900 hover:bg-slate-200" : "bg-white/90 text-slate-900 hover:bg-white",
      ].join(" ")}
    >
      {cta}
    </button>
  </div>
);

/* --------------------------- HomePage ----------------------------- */
const HomePage = () => {
  const navigate = useNavigate();
  const apiUrl = import.meta.env.VITE_API_URL;
  const demoSrc = import.meta.env.VITE_DEMO_HLS_URL || ""; // optional demo stream

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const idToken = localStorage.getItem("idToken");
    setIsAuthenticated(!!idToken);
  }, []);

  const handleLogin = () => {
    fetch(`${apiUrl}/login`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => (window.location.href = data.congnitoLoginURL))
      .catch(console.error);
  };

  const handleLogout = async () => {
    try {
      const r = await fetch(`${apiUrl}/logout`, { method: "POST", credentials: "include" });
      const { logoutUrl } = await r.json();
      localStorage.removeItem("idToken"); // fix: clear specific item
      window.location.href = logoutUrl;
    } catch (e) {
      console.error("Logout failed", e);
    }
  };



  const getTodos = async () => {
    try {
      const res = await fetch(`${apiUrl}/todos`, { credentials: "include" });
      const todos = await res.json();
      // Dev-only surface
      console.log("todos", todos);
    } catch {}
  };

  /* ----------------------------- Copy ----------------------------- */
  const hero = useMemo(() => ({
    h1: (
      <>Record once. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Share instantly.</span> Engage everywhere.</>
    ),
    p: (
      <>Capture crisp screen + audio with <strong>zero waiting</strong>. Get an <strong>instant link</strong> and stream with <strong>adaptive bitrate</strong> for buttery playback.</>
    ),
    pills: ["Instant link", "Public/Private/Timed", "HLS 480/720/1080", "Transcripts", "AI summary"],
  }), []);

  const useCases = [
    {
      title: "Product marketing",
      desc: "Cut fast demo videos, publish instantly, and test engagement before you scale spend.",
    },
    {
      title: "Sales & Success",
      desc: "Send personalized walkthroughs with expiring links and see who watched what.",
    },
    {
      title: "Support docs",
      desc: "Attach short clips to tickets. Auto‑transcribe and search across all recordings.",
    },
  ];

  const features = [
    {
      h: "Instant link, no upload wait",
      p: "Share seconds after you hit stop — friction‑free for you and viewers.",
    },
    { h: "Adaptive HLS (480/720/1080)", p: "Smooth playback that matches the viewer’s bandwidth automatically." },
    { h: "Comments & chapters", p: "Threaded feedback on the timeline keeps reviews fast and focused." },
    { h: "Auto transcripts", p: "Searchable subtitles and highlights for quicker skimming." },
    { h: "Global edge delivery", p: "Low buffer, fast starts — anywhere." },
    { h: "Flexible link controls", p: "Public, private, or time‑boxed — you decide visibility." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 text-white">
      {/* ----------------------------- Nav ----------------------------- */}
      <header className="sticky top-0 z-30 backdrop-blur bg-slate-950/70 border-b border-white/10">
        <Container className="h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
            aria-label="Go to home"
          >
            <div className="h-9 w-9 rounded-2xl bg-blue-500/20 grid place-items-center">
              <span className="text-blue-400 font-black">SC</span>
            </div>
            <span className="text-lg font-semibold tracking-wide">StreamCraft</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#usecases" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">Use cases</a>
            <a href="#features" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">Features</a>
            <a href="#pricing" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">Plans</a>
            <a href="#faq" className="hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/5 transition"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-4 py-2 text-sm font-medium shadow hover:opacity-95 transition"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 text-sm font-medium shadow hover:opacity-95 transition"
              >
                Sign in
              </button>
            )}
          </div>

          {/* Mobile menu */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </Container>
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-slate-950/80">
            <Container className="py-3 flex flex-col gap-2 text-slate-300">
              {[
                { href: "#usecases", label: "Use cases" },
                { href: "#features", label: "Features" },
                { href: "#pricing", label: "Plans" },
                { href: "#faq", label: "FAQ" },
              ].map((i) => (
                <a key={i.href} href={i.href} className="py-2 rounded hover:bg-white/5">
                  {i.label}
                </a>
              ))}
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="py-2 rounded hover:bg-white/5">Dashboard</Link>
                  <button onClick={handleLogout} className="py-2 rounded hover:bg-white/5 text-left">Sign out</button>
                </>
              ) : (
                <button onClick={handleLogin} className="py-2 rounded hover:bg-white/5 text-left">Sign in</button>
              )}

            </Container>
          </div>
        )}
      </header>

      {/* ----------------------------- Hero ---------------------------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[60rem] rounded-full opacity-25 blur-3xl bg-blue-600/30" />
        </div>
        <Container className="pt-16 pb-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight">{hero.h1}</h1>
              <p className="mt-5 text-slate-300 text-base sm:text-lg md:text-xl">{hero.p}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="rounded-2xl px-5 py-3 bg-white text-slate-900 font-semibold hover:bg-slate-200 transition"
                    >
                      Open Dashboard
                    </Link>
                    <button
                      onClick={getTodos}
                      className="rounded-2xl px-5 py-3 border border-white/20 hover:bg-white/5 transition"
                    >
                      Quick Dev Check
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleLogin}
                      className="rounded-2xl px-5 py-3 bg-white text-slate-900 font-semibold hover:bg-slate-200 transition"
                    >
                      Try it free
                    </button>
                    <a
                      href="#features"
                      className="rounded-2xl px-5 py-3 border border-white/20 hover:bg-white/5 transition"
                    >
                      See how it works
                    </a>
                  </>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {hero.pills.map((p) => (
                  <Pill key={p}>{p}</Pill>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
  <HlsPlayer />
</div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                <div className="flex gap-2">
                  <Pill>1080p</Pill>
                  <Pill>720p</Pill>
                  <Pill>480p</Pill>
                </div>
                <div className="flex gap-2">
                  <Pill>Live</Pill>
                  <Pill>DVR</Pill>
                </div>
              </div>
            </div>
          </div>

          {/* trust bar */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-slate-400 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">Global CDN delivery</div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">Resumable recording</div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">Low‑latency playback</div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">Secure share controls</div>
          </div>
        </Container>
      </section>

      {/* --------------------------- Use Cases ------------------------- */}
      <section id="usecases" className="py-16">
        <Container>
          <SectionTitle
            eyebrow="Use cases"
            title="Built for teams who ship & sell"
            subtitle="From product demos to ad creatives — capture, share, and learn what works."
          />

          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {useCases.map((i) => (
              <div key={i.title} className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <h3 className="text-lg font-semibold">{i.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{i.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------------------- Features ------------------------- */}
      <section id="features" className="py-6">
        <Container>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6 md:p-8">
            <SectionTitle title="Why teams switch to StreamCraft" />

            <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f) => (
                <div key={f.h} className="rounded-xl bg-white/5 border border-white/10 p-5">
                  <h3 className="font-semibold">{f.h}</h3>
                  <p className="mt-2 text-sm text-slate-300">{f.p}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="rounded-2xl px-5 py-3 bg-blue-500 hover:bg-blue-600 transition font-semibold"
                >
                  Create your first recording
                </Link>
              ) : (
                <button
                  onClick={handleLogin}
                  className="rounded-2xl px-5 py-3 bg-blue-500 hover:bg-blue-600 transition font-semibold"
                >
                  Start free
                </button>
              )}
              <a href="#faq" className="rounded-2xl px-5 py-3 border border-white/15 hover:bg-white/5 transition">
                Read FAQs
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------------------- Pricing -------------------------- */}
      <section id="pricing" className="py-16">
        <Container>
          <SectionTitle title="Simple plans that scale with you" subtitle="Start free. Upgrade when you need quality, collaboration, and automation." />

          <div className="mt-10 grid md:grid-cols-3 gap-6">
            <PricingCard
              title="Starter"
              subtitle="For quick shares"
              price="Free"
              cta="Choose Starter"
              features={["Instant links", "Basic engagement", "Auto transcripts"]}
              onClick={() => (isAuthenticated ? navigate("/dashboard") : handleLogin())}
            />

            <PricingCard
              highlighted
              title="Pro"
              subtitle="Creators & small teams"
              price="₹200"
              cta="Choose Pro"
              features={["HD (720/1080)", "Comments & chapters", "One‑click email summary", "Expiring/private links"]}
              onClick={() => (isAuthenticated ? navigate("/dashboard") : handleLogin())}
            />

            <PricingCard
              title="Teams"
              subtitle="Collaborate & automate"
              price="₹500"
              cta="Choose Teams"
              features={["Advanced link controls", "Agent/MCP workflows", "Analytics", "Priority support"]}
              onClick={() => (isAuthenticated ? navigate("/dashboard") : handleLogin())}
            />
          </div>

          {/* Compact comparison to avoid repetitive cards */}
          <div className="mt-10 rounded-2xl bg-white/5 border border-white/10 p-6">
            <div className="grid lg:grid-cols-4 gap-4 text-sm">
              {["Quality", "Share control", "Engagement", "Automation"].map((h, i) => (
                <div key={h} className="rounded-xl bg-white/5 border border-white/10 p-4">
                  <div className="text-slate-400">{h}</div>
                  <div className="mt-1 text-slate-200">
                    {[
                      "480p → 1080p",
                      "Public / Private / Expiring",
                      "Likes, comments, chapters",
                      "Summaries, MCP flows",
                    ][i]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-blue-600/20 to-cyan-500/10 p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-lg font-semibold">Ready to ship your next demo?</div>
                <div className="text-slate-300 text-sm">Create, share, and track engagement in minutes.</div>
              </div>
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-white text-slate-900 px-5 py-2.5 text-sm font-semibold hover:bg-slate-200"
                >
                  Open Dashboard
                </Link>
              ) : (
                <button
                  onClick={handleLogin}
                  className="rounded-xl bg-white text-slate-900 px-5 py-2.5 text-sm font-semibold hover:bg-slate-200"
                >
                  Start free
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------ FAQ --------------------------- */}
      <section id="faq" className="pb-20">
        <Container>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6 md:p-8">
            <SectionTitle title="Frequently asked" />
            <div className="mt-6 grid md:grid-cols-2 gap-6 text-sm text-slate-300">
              <div>
                <h3 className="font-semibold text-white">Is there any upload time?</h3>
                <p className="mt-2">View while recording. Your link is ready right away.</p>
              </div>
              <div>
                <h3 className="font-semibold text-white">Which qualities are supported?</h3>
                <p className="mt-2">Adaptive playback with 480p, 720p, and 1080p variants.</p>
              </div>
              <div>
                <h3 className="font-semibold text-white">Can I control access to links?</h3>
                <p className="mt-2">Yes — pick public, private, or auto‑expiring windows.</p>
              </div>
              <div>
                <h3 className="font-semibold text-white">Do you support transcripts & summaries?</h3>
                <p className="mt-2">Auto transcripts with one‑click summary to email your team.</p>
              </div>
              <div>
                <h3 className="font-semibold text-white">Agent workflows?</h3>
                <p className="mt-2">Compatible with MCP‑style orchestration for end‑to‑end flows.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ----------------------------- Footer ------------------------- */}
      <footer className="border-t border-white/10 py-10">
        <Container className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div>© {new Date().getFullYear()} StreamCraft</div>
          <div className="flex items-center gap-4">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#usecases" className="hover:text-white">Use cases</a>
            <a href="#pricing" className="hover:text-white">Plans</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default HomePage;
