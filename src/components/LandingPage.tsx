import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { Leaf, Flame, Shield, ArrowRight, CheckCircle, Smartphone } from "lucide-react";

export const LandingPage: React.FC = () => {
  const { login, register } = useData();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAuthLoading(true);
    try {
      if (isRegister) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Authentication failed. Please verify credentials.");
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E5E5E5] font-sans flex flex-col justify-between" id="landing-root">
      {/* Navigation */}
      <header className="px-6 py-4 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-50" id="landing-header">
        <div className="flex items-center space-x-2" id="brand-logo-container">
          <div className="w-9 h-9 items-center justify-center flex bg-[#C5A059] rounded-xl text-black shadow-md shadow-[#C5A059]/10" id="brand-icon">
            <Leaf className="w-5 h-5" id="brand-icon-leaf" />
          </div>
          <span className="font-serif tracking-tight text-xl text-white" id="brand-text">CarbonTrack</span>
        </div>
        <div className="flex items-center space-x-6 text-sm font-medium text-white/60" id="landing-nav-links">
          <a href="#features" className="hover:text-[#C5A059] transition-colors hidden md:inline">Solutions</a>
          <a href="#stats" className="hover:text-[#C5A059] transition-colors hidden md:inline">Impact</a>
          <button 
            onClick={() => { setIsRegister(false); const el = document.getElementById("auth-form-card"); el?.scrollIntoView({ behavior: "smooth" }); }}
            className="px-4 py-1.5 text-white bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs font-semibold"
            id="nav-signin-btn"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Main Hero & Dual Content Panel */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-5 py-8 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" id="landing-main">
        {/* Left column: Narrative & Marketing Presentation */}
        <div className="lg:col-span-7 space-y-6" id="marketing-intro-column">
          <div className="inline-flex items-center space-x-2 bg-[#C5A059]/10 text-[#C5A059] px-3 py-1 rounded-full text-xs font-semibold tracking-wide border border-[#C5A059]/20" id="intro-badge">
            <Flame className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059] animate-pulse" id="badge-flame" />
            <span>Join 124,000+ Climate Champions</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight font-serif" id="hero-headline">
            Track your carbon footprint, <span className="text-[#C5A059]">one small step</span> at a time.
          </h1>
          <p className="text-white/70 text-base sm:text-lg max-w-xl leading-relaxed font-sans" id="hero-subtext">
            Log transportation distance, home energy output, waste management, and meals. Unlock achievements, build dynamic green habits, and access personalized, AI-driven carbon optimization.
          </p>

          {/* Earth Mockup/Artistic Element container using high-fidelity hotlink */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/5 max-w-2xl bg-black aspect-video flex items-center justify-center group" id="hero-image-frame">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqrg_wNssNK3Gk0J7yz9O0rG65GjuLPqjvA9ZnXhdXGZRvlUiPe8U7M6YwO39VLgoU4zL5xP91i_X83ei2OH9mZWIi4Juh3gmMdlIyFlEOEimbyTNGXjLlnHM4Xj26IHMZid9MyvV8tkyFF9rfulD1ICAftLXexxkzReAsKBrLK5uTxbqeAEJSxuMAd-YbO_OEfVgkvntr6ZeNM6-aT0ePwh7NG03v9rFfV8hMD8EHFLI0cSiL05jYM4-LhdfycOUunfz3unrg6ds"
              alt="Glow Leaves Planet Earth Backdrop"
              className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
              id="planet-backdrop-img"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent flex flex-col justify-end p-6 md:p-8" id="planet-overlay-shield">
              <span className="font-mono text-xs text-[#C5A059] tracking-widest font-semibold uppercase">Global Initiative</span>
              <p className="text-white font-serif text-xl font-bold mt-1 max-w-md">"The greatest danger to our planet is the belief that someone else will save it."</p>
              <div className="flex items-center space-x-3 mt-3 text-white/60 text-xs" id="author-info">
                <span className="w-6 h-0.5 bg-[#C5A059]"></span>
                <span>CarbonTrack Editorial Board</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive Firebase User Registration / Sign-in module */}
        <div className="lg:col-span-5 flex justify-center" id="auth-panel-column">
          <div className="glass p-8 rounded-3xl w-full max-w-md space-y-6" id="auth-form-card">
            <div className="text-center space-y-2" id="auth-header">
              <h2 className="text-2xl font-bold text-white font-serif tracking-tight" id="auth-title">
                {isRegister ? "Create Free Account" : "Access CarbonTrack"}
              </h2>
              <p className="text-sm text-white/50" id="auth-subtitle">
                {isRegister 
                  ? "Receive instant analysis and full Firebase real-time sync." 
                  : "Welcome back! Enter credentials to load stats."
                }
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-red-950/40 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium leading-relaxed" id="auth-error-banner">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" id="credentials-form">
              {isRegister && (
                <div className="space-y-1.5" id="group-name">
                  <label className="text-xs font-semibold text-white/65 block">Full Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Richardson" 
                    required 
                    className="w-full px-4 py-2.5 rounded-xl border border-white/10 outline-none text-sm focus:border-[#C5A059] bg-white/5 focus:bg-white/10 transition-all text-white placeholder-white/20"
                    id="input-name"
                  />
                </div>
              )}
              <div className="space-y-1.5" id="group-email">
                <label className="text-xs font-semibold text-white/65 block">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena.richardson@example.com" 
                  required 
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 outline-none text-sm focus:border-[#C5A059] bg-white/5 focus:bg-white/10 transition-all text-white placeholder-white/20"
                  id="input-email"
                />
              </div>
              <div className="space-y-1.5" id="group-password">
                <div className="flex justify-between items-center" id="pass-label-box">
                  <label className="text-xs font-semibold text-white/65 block">Password</label>
                  {!isRegister && <span className="text-[10px] text-[#C5A059] hover:underline cursor-pointer">Forgot?</span>}
                </div>
                <input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  minLength={6}
                  required 
                  className="w-full px-4 py-2.5 rounded-xl border border-white/10 outline-none text-sm focus:border-[#C5A059] bg-white/5 focus:bg-white/10 transition-all text-white placeholder-white/20"
                  id="input-password"
                />
              </div>

              <button 
                type="submit" 
                disabled={authLoading}
                className="w-full py-3 bg-[#C5A059] hover:bg-[#C5A059]/90 active:scale-[0.98] transition-all text-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2"
                id="auth-submit-btn"
              >
                <span>{authLoading ? "Initializing Sync..." : (isRegister ? "Get Started" : "Sign In")}</span>
                {!authLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="relative flex py-1 items-center" id="auth-divider">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[10px] font-bold text-white/30 uppercase tracking-widest">or</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <p className="text-center text-xs text-white/50" id="auth-toggle-prompt">
              {isRegister ? "Already tracking?" : "New to CarbonTrack?"}{" "}
              <button 
                onClick={() => { setIsRegister(!isRegister); setError(""); }}
                type="button"
                className="font-bold text-[#C5A059] hover:underline"
                id="auth-toggle-btn"
              >
                {isRegister ? "Sign In Instead" : "Create Account Details"}
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Bento Showcase Section */}
      <section className="bg-[#0A0A0A] border-t border-white/5 py-16 px-6" id="features">
        <div className="max-w-7xl mx-auto space-y-12" id="bento-container">
          <div className="text-center max-w-xl mx-auto space-y-2" id="bento-head">
            <h2 className="text-3xl font-bold text-white font-serif tracking-tight" id="bento-title">Smart Ecosystem Integration</h2>
            <p className="text-sm text-white/50" id="bento-desc">Real-time indicators, progress scores, and responsive analytics on cloud databases.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="bento-grids">
            <div className="glass p-6 rounded-2xl space-y-3" id="feat-1">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-[#C5A059]" id="feat-1-icon">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-lg font-serif">Daily Micro-Logging</h3>
              <p className="text-white/60 text-xs leading-relaxed">Instantly calculate and save exact carbon statistics from transport, energy outputs, waste recycling, and meal categories in Firestore.</p>
            </div>

            <div className="glass p-6 rounded-2xl space-y-3" id="feat-2">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-[#C5A059]" id="feat-2-icon">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-lg font-serif">Adaptive Trendlines</h3>
              <p className="text-white/60 text-xs leading-relaxed">Watch your tracking habits evolve! Recharts line and category pie widgets dynamically outline areas of maximum savings and overruns.</p>
            </div>

            <div className="glass p-6 rounded-2xl space-y-3" id="feat-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-[#C5A059]" id="feat-3-icon">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-lg font-serif">Badge Milestones</h3>
              <p className="text-white/60 text-xs leading-relaxed">Earn badges like "Eco-Warrior Streak" or "Pedal Power" as logs reach baseline criteria. Seamlessly restore sample data to explore outcomes instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Elegant Footer conforming to instructions */}
      <footer className="bg-[#050505] py-10 px-6 border-t border-white/5 text-white/40 text-xs" id="landing-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6" id="footer-inner">
          <div className="flex items-center space-x-2" id="footer-brand">
            <div className="w-6 h-6 rounded-lg bg-[#C5A059] text-black flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <span className="font-serif text-white text-sm">CarbonTrack</span>
          </div>
          <p id="footer-copyright">© 2026 CarbonTrack, Inc. All rights reserved. Persistent database sync with Firebase Auth & Cloud Firestore.</p>
        </div>
      </footer>
    </div>
  );
};
