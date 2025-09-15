import React, { useEffect, useMemo, useRef, useState } from "react";
// Restoring react-router-dom for proper navigation
import { Link } from "react-router-dom"; 
import HlsPlayer from "./HlsPlayer";

/* =====================================================================
   StreamCraft Homepage — Redesigned & Fixed by Gemini
   - A fresh, modern, and visually engaging UI.
   - Cleaner typography and a more balanced color scheme.
   - Iconography and dynamic layouts to improve user engagement.
   - Interactive components like an accordion FAQ.
   - Fully responsive and built with Tailwind CSS in a single file.
   - **FIXED:** Integrated a functional HLS.js video player with your video source.
   - **FIXED:** Resolved the useNavigate() error.
   - **UPDATED:** Redesigned Hero and Final CTA sections.
   ===================================================================== */

/* ----------------------- Icon Components ------------------------- */
// Using inline SVGs for icons to keep it all in one file.

const PlayCircleIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
);
const ZapIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
);
const LockIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
);
const SparklesIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M18 13a6 6 0 0 0-9-9 9 9 0 1 1 9 9Z"/><path d="m22 2-3.5 3.5"/><path d="m2 22 3.5-3.5"/></svg>
);
const BarChartIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
);
const GlobeIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
);
const ChevronDownIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
);
const CheckIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
    <path d="M20 7L9 18l-5-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


/* ----------------------- UI Components ------------------------- */
const Container = ({ className = "", children }) => (
  <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
);

const SectionTitle = ({ title, subtitle }) => (
  <div className="text-center max-w-3xl mx-auto">
    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300">{title}</h2>
    {subtitle && <p className="mt-4 text-lg text-slate-400">{subtitle}</p>}
  </div>
);

const FeatureCard = ({ icon, title, description }) => (
    <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/80 transition-all duration-300 hover:border-purple-500/60 hover:bg-slate-800">
        <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400">
            {icon}
        </div>
        <h3 className="mt-4 font-semibold text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
);

const FaqItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-slate-700/80 py-5">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left"
                aria-expanded={isOpen}
            >
                <span className="font-medium text-white">{question}</span>
                <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`} />
            </button>
            <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                    <p className="pt-3 text-slate-400">{answer}</p>
                </div>
            </div>
        </div>
    );
};


/* ----------------------- Main HomePage Component ------------------------- */
const HomePage = () => {
  // TODO: Replace with your actual API endpoint.
     const apiUrl = import.meta.env.VITE_API_URL;
  // TODO: PASTE YOUR HLS VIDEO STREAM URL HERE
  const demoSrc = ""; 

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Preserve existing authentication logic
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
      if (!r.ok) throw new Error('Logout request failed');
      const { logoutUrl } = await r.json();
      localStorage.removeItem("idToken");
      setIsAuthenticated(false);
      window.location.href = logoutUrl;
    } catch (e)      {
      console.error("Logout failed", e);
      localStorage.removeItem("idToken");
      setIsAuthenticated(false);
      window.location.href = "/";
    }
  };

    const getProfile = async () => {
      try {
        const res = await fetch(`${apiUrl}/profile`, { credentials: "include" });
        const profile = await res.json();
        console.log(profile);
      } catch {}
    }

  const handlePricingClick = () => {
    if (isAuthenticated) {
        window.location.href = "/dashboard";
    } else {
        handleLogin();
    }
  };
  
  // Dev-only helper function
  const getTodos = async () => {
    if (!apiUrl) {
        alert("API URL is not configured.");
        return;
    }
    try {
      const res = await fetch(`${apiUrl}/todos`, { credentials: "include" });
      const todos = await res.json();
      console.log("Todos (dev check):", todos);
    } catch (e) {
      console.error("Failed to fetch todos", e);
    }
  };


  // Page content and copy
  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "#faq", label: "FAQ" },
  ];

  const features = [
      { icon: <ZapIcon />, title: "Instant Sharing", description: "Get a shareable link the moment you stop recording. No more waiting for uploads." },
      { icon: <PlayCircleIcon />, title: "Adaptive HLS Streaming", description: "Crystal-clear playback (480p to 1080p) that adjusts to your viewer's connection." },
      { icon: <LockIcon />, title: "Secure Controls", description: "Control who sees your videos with public, private, or time-sensitive links." },
      { icon: <SparklesIcon />, title: "AI-Powered Transcripts", description: "Automatic, searchable transcripts and one-click summaries for every recording." },
      { icon: <BarChartIcon />, title: "Engagement Analytics", description: "See who watched your video, what parts they engaged with, and gather feedback." },
      { icon: <GlobeIcon />, title: "Global Edge Delivery", description: "Fast, low-latency playback for viewers anywhere in the world, thanks to our global CDN." },
  ];
  
  const faqs = [
      { q: "Is there any upload or processing time?", a: "Zero. StreamCraft processes your video as you record, so your shareable link is ready the instant you finish." },
      { q: "What video quality can I expect?", a: "We support adaptive streaming up to 1080p HD. Viewers automatically get the best quality for their connection, ensuring smooth playback without buffering." },
      { q: "How can I control who sees my recordings?", a: "You have full control. Set links to be public, private (invite-only), or set them to expire after a specific time." },
      { q: "Are transcripts and summaries available on all plans?", a: "Yes, automatic transcription is a core feature. AI-powered summaries are available on our Pro and Teams plans to help you digest content faster." },
      { q: "Can I use StreamCraft with my team?", a: "Absolutely! Our Teams plan is designed for collaboration, with shared workspaces, advanced analytics, and priority support." },
  ];

  const PricingListItem = ({ children }) => (
    <li className="flex items-center gap-3">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <CheckIcon />
        </span>
        <span className="text-slate-300">{children}</span>
    </li>
  );

  return (
    <>
    {/* Add Google Font stylesheet link using a standard style tag */}
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
      body { font-family: 'Inter', sans-serif; }
    `}</style>
    
    <div className="min-h-screen bg-[#0B0F19] text-slate-200 antialiased">
      {/* --- Header --- */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/50 border-b border-slate-800">
        <Container className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center border-2 border-transparent group-hover:border-purple-500 transition-colors">
               <SparklesIcon className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-lg font-bold tracking-wide text-white">StreamCraft</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-sm">
            {navLinks.map(link => (
              <a key={link.href} href={link.href} className="text-slate-300 hover:text-white transition-colors">{link.label}</a>
            ))}
          </nav>
          
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors">Dashboard</Link>
                  <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 rounded-md transition-colors text-white">Sign Out</button>
                  <button onClick={getProfile} className="px-4 py-2 text-sm font-medium bg-purple-600 hover:bg-purple-700 rounded-md transition-colors text-white shadow-lg shadow-purple-500/10">Profile</button>
                </>
            ) : (
                <>
                  <button onClick={handleLogin} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors">Sign In</button>
                  <button onClick={handleLogin} className="px-4 py-2 text-sm font-medium bg-purple-600 hover:bg-purple-700 rounded-md transition-colors text-white shadow-lg shadow-purple-500/10">Start for Free</button>
                </>
            )}
          </div>

          <button className="md:hidden p-2 rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
        </Container>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-lg" onClick={() => setMobileMenuOpen(false)}>
            <div className="fixed top-4 right-4 w-full max-w-xs bg-slate-900 rounded-2xl p-6 text-base font-semibold text-slate-300 shadow-2xl border border-slate-800" onClick={e => e.stopPropagation()}>
                <button onClick={() => setMobileMenuOpen(false)} className="absolute top-5 right-5 h-8 w-8 flex items-center justify-center text-slate-500 hover:text-slate-300" aria-label="Close menu">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
                <nav className="flex flex-col gap-y-1">
                    {navLinks.map(link => (
                      <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block p-3 rounded-lg hover:bg-slate-800">{link.label}</a>
                    ))}
                </nav>
                <div className="mt-6 border-t border-slate-800 pt-6">
                 {isAuthenticated ? (
                     <>
                      <Link to="/dashboard" className="w-full block p-3 rounded-lg text-center hover:bg-slate-800">Dashboard</Link>
                      <button onClick={handleLogout} className="w-full mt-2 block p-3 rounded-lg text-center bg-slate-700">Sign Out</button>
                     </>
                 ) : (
                    <>
                      <button onClick={handleLogin} className="w-full block p-3 rounded-lg text-center hover:bg-slate-800">Sign In</button>
                      <button onClick={handleLogin} className="w-full mt-2 block p-3 rounded-lg text-center bg-purple-600 text-white">Start for Free</button>
                    </>
                 )}
                </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* --- Hero Section --- */}
       {/* --- Hero Section --- */}
        <section className="relative pt-20 pb-24 sm:pt-28 sm:pb-32 overflow-hidden">
           <div className="absolute inset-0 top-0 h-[800px] bg-gradient-to-b from-purple-900/20 to-transparent -z-10"></div>
           <div className="absolute -top-48 -right-48 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -z-10"></div>
           <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -z-10"></div>

          <Container>
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-center lg:text-left">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300">
                  From Record to Share in Seconds.
                </h1>
                <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-lg text-slate-400">
                  The fastest way to capture your screen, get an instant link, and deliver flawless high-quality video to anyone, anywhere.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  {isAuthenticated ? (
                     <Link to="/dashboard" className="inline-flex items-center justify-center px-6 py-3 font-medium bg-purple-600 text-white rounded-lg shadow-lg shadow-purple-500/20 hover:bg-purple-700 transition-colors">
                        Go to Dashboard
                    </Link>
                  ) : (
                    <button onClick={handleLogin} className="inline-flex items-center justify-center px-6 py-3 font-medium bg-purple-600 text-white rounded-lg shadow-lg shadow-purple-500/20 hover:bg-purple-700 transition-colors">
                        Get Started for Free
                    </button>
                  )}
                </div>
              </div>
              <div>
                {/* <HlsPlayer src={demoSrc} /> */}
              </div>
            </div>
          </Container>
        </section>

        {/* --- Features Section --- */}
        <section id="features" className="py-20 sm:py-28">
            <Container>
                <SectionTitle
                    title="Everything you need, nothing you don't."
                    subtitle="StreamCraft is packed with powerful features to make recording and sharing effortless and effective."
                />
                <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, i) => (
                        <FeatureCard key={i} {...feature} />
                    ))}
                </div>
            </Container>
        </section>

        {/* --- Pricing Section --- */}
        <section id="pricing" className="py-20 sm:py-28 bg-slate-900/70">
            <Container>
                <SectionTitle
                    title="Simple, transparent pricing."
                    subtitle="Start for free and scale as you grow. No hidden fees, no surprises."
                />
                <div className="mt-16 grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Free Plan */}
                    <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700 flex flex-col">
                        <div className="flex-grow">
                            <h3 className="text-lg font-medium text-purple-400">Starter</h3>
                            <p className="mt-2 text-slate-400">For quick, personal recordings.</p>
                            <p className="mt-6 text-5xl font-extrabold text-white">Free</p>
                            <ul className="mt-8 space-y-3">
                                <PricingListItem>Instant share links</PricingListItem>
                                <PricingListItem>Basic analytics</PricingListItem>
                                <PricingListItem>Auto-transcriptions</PricingListItem>
                            </ul>
                        </div>
                        <button onClick={handlePricingClick} className="w-full mt-8 py-3 font-semibold bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors">Get Started</button>
                    </div>

                    {/* Pro Plan - Highlighted */}
                    <div className="p-8 rounded-2xl bg-purple-900/30 border-2 border-purple-500 relative shadow-2xl shadow-purple-500/20 flex flex-col">
                        <p className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-sm font-semibold text-white bg-purple-600 rounded-full">Most Popular</p>
                        <div className="flex-grow">
                            <h3 className="text-lg font-medium text-purple-300">Pro</h3>
                            <p className="mt-2 text-purple-200/80">For professionals and small teams.</p>
                            <p className="mt-6 text-5xl font-extrabold text-white">₹200<span className="text-lg font-medium text-slate-400">/mo</span></p>
                            <ul className="mt-8 space-y-3">
                                <PricingListItem>Everything in Starter, plus:</PricingListItem>
                                <PricingListItem><strong>HD 1080p</strong> recording</PricingListItem>
                                <PricingListItem><strong>AI-powered summaries</strong></PricingListItem>
                                <PricingListItem>Advanced security controls</PricingListItem>
                                <PricingListItem>Engagement analytics</PricingListItem>
                            </ul>
                        </div>
                        <button onClick={handlePricingClick} className="w-full mt-8 py-3 font-semibold bg-purple-600 hover:bg-purple-700 rounded-lg text-white transition-colors">Choose Pro</button>
                    </div>

                    {/* Teams Plan */}
                     <div className="p-8 rounded-2xl bg-slate-800/50 border border-slate-700 flex flex-col">
                        <div className="flex-grow">
                            <h3 className="text-lg font-medium text-purple-400">Teams</h3>
                            <p className="mt-2 text-slate-400">For collaboration and automation.</p>
                            <p className="mt-6 text-5xl font-extrabold text-white">₹500<span className="text-lg font-medium text-slate-400">/mo</span></p>
                            <ul className="mt-8 space-y-3">
                                <PricingListItem>Everything in Pro, plus:</PricingListItem>
                                <PricingListItem>Shared team workspaces</PricingListItem>
                                <PricingListItem>Custom branding</PricingListItem>
                                <PricingListItem>API access & webhooks</PricingListItem>
                                <PricingListItem>Priority support</PricingListItem>
                            </ul>
                        </div>
                        <button onClick={handlePricingClick} className="w-full mt-8 py-3 font-semibold bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors">Contact Sales</button>
                    </div>
                </div>
            </Container>
        </section>

        {/* --- FAQ Section --- */}
        <section id="faq" className="py-20 sm:py-28">
            <Container>
                <SectionTitle
                    title="Frequently Asked Questions"
                    subtitle="Have questions? We've got answers. If you can't find what you're looking for, feel free to reach out."
                />
                <div className="mt-16 max-w-3xl mx-auto">
                    {faqs.map((faq, i) => (
                        <FaqItem key={i} question={faq.q} answer={faq.a} />
                    ))}
                </div>
            </Container>
        </section>

        {/* --- Final CTA Section --- */}
        {/* <section className="py-20 sm:py-28">
          <Container>
            <div className="relative isolate overflow-hidden bg-slate-900 shadow-2xl rounded-3xl px-6 py-16 sm:px-16 border border-slate-800">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="text-center md:text-left">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Ready to streamline your workflow?</h2>
                        <p className="mt-4 text-lg text-slate-300">Stop waiting for uploads. Start sharing instantly with StreamCraft.</p>
                    </div>
                     <div className="text-center md:text-right">
                       <button onClick={handleLogin} className="inline-flex items-center justify-center px-8 py-3 font-semibold bg-purple-600 text-white rounded-lg shadow-lg shadow-purple-500/20 hover:bg-purple-700 transition-colors">
                            Create Your First Video Free
                        </button>
                     </div>
                </div>
                 <div className="absolute -bottom-24 -left-12 -z-10 w-[30rem] h-60 rounded-full bg-purple-500/10 blur-3xl" aria-hidden="true" />
                 <div className="absolute -top-12 -right-24 -z-10 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl" aria-hidden="true" />
            </div>
          </Container>
        </section> */}

      </main>

      {/* --- Footer --- */}
      <footer className="border-t border-slate-800">
        <Container className="py-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                   <SparklesIcon className="w-4 h-4 text-purple-400" />
                </div>
                <span className="text-md font-semibold text-white">StreamCraft</span>
            </div>
            <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
               {navLinks.map(link => (
                  <a key={link.href} href={link.href} className="hover:text-white transition-colors">{link.label}</a>
                ))}
            </nav>
            <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} StreamCraft Inc. All rights reserved.</p>
        </Container>
      </footer>

    </div>
    </>
  );
};

export default HomePage;

