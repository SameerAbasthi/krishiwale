"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

const services = [
  { icon: "⌕", title: "AI Crop Scanner", detail: "Check crop health", href: "/scan", tone: "mint" },
  { icon: "🌱", title: "Farm Advisory", detail: "Practical growing guidance", href: "/home", tone: "sage" },
  { icon: "▥", title: "Market Prices", detail: "Make informed selling decisions", href: "/home", tone: "gold" },
  { icon: "🛒", title: "Farm Inputs", detail: "Plan what your farm needs", href: "/home", tone: "blue" },
  { icon: "▣", title: "Sell Produce", detail: "Get ready for market", href: "/home", tone: "peach" },
  { icon: "☀", title: "Weather Ready", detail: "Plan around conditions", href: "/home", tone: "sky" },
  { icon: "▤", title: "Govt. Schemes", detail: "Explore farmer support", href: "/home", tone: "lavender" },
];

export default function LandingPage() {
  const { t } = useI18n();
  return (
    <div className="kw-site">
      <header className="kw-header">
        <div className="kw-nav">
          <Link href="/" className="kw-brand" aria-label="KrishiWale home">
            <span className="kw-brand-mark">🌿</span>
            <span><strong>KrishiWale</strong><small>Smart Farming for a Better Tomorrow</small></span>
          </Link>
          <nav className="kw-links" aria-label="Main navigation">
            <a className="active" href="#">Home</a>
            <a href="#services">Solutions</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
          </nav>
          <div className="kw-nav-actions">
            <LanguagePicker />
            <Link href="/login" className="kw-login">{t("login")}</Link>
            <Link href="/login" className="kw-start">{t("getStarted")} <span>↗</span></Link>
          </div>
        </div>
      </header>

      <main>
        <section className="kw-hero">
          <div className="kw-hero-photo" role="img" aria-label="Farmer standing in a green field at sunrise" />
          <div className="kw-hero-shade" />
          <div className="kw-hero-content">
            <span className="kw-kicker"><span>🇮🇳</span> MADE FOR INDIAN FARMERS</span>
            <h1>A smarter way<br />to <em>grow</em> your farm.</h1>
            <p>Get crop guidance, check plant health with AI, and make more confident farming decisions — all in one place.</p>
            <div className="kw-hero-buttons">
              <Link href="/login" className="kw-primary">Start Farming Smart <span>→</span></Link>
              <a href="#how-it-works" className="kw-secondary"><span className="kw-play">▶</span> See how it works</a>
            </div>
            <div className="kw-proof">
              <div><span className="kw-proof-icon">✳</span><span><b>AI-assisted</b><small>Crop health checks</small></span></div>
              <div><span className="kw-proof-icon">♧</span><span><b>Farmer-first</b><small>Simple and practical</small></span></div>
              <div><span className="kw-proof-icon">⌂</span><span><b>One platform</b><small>Your farm, organised</small></span></div>
            </div>
          </div>
          <div className="kw-float-card"><span className="kw-float-icon">🌱</span><span><b>Your farm, growing smarter</b><small>Useful tools for every season</small></span><span className="kw-float-arrow">↗</span></div>
        </section>

        <section className="kw-services" id="services">
          <div className="kw-section-heading">
            <div><span className="kw-eyebrow">TOOLS FOR YOUR FARM</span><h2>Everything you need to <em>grow better</em></h2></div>
            <p>Simple digital tools to support better decisions, from crop health to the marketplace.</p>
          </div>
          <div className="kw-service-grid">
            {services.map((item) => (
              <Link href={item.href} key={item.title} className="kw-service-card">
                <span className={"kw-service-icon " + item.tone}>{item.icon}</span>
                <span className="kw-service-copy"><b>{item.title}</b><small>{item.detail}</small></span>
                <span className="kw-card-arrow">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="kw-how" id="how-it-works">
          <div className="kw-how-copy">
            <span className="kw-eyebrow">GET STARTED IN MINUTES</span>
            <h2>Good farming starts with <em>good information.</em></h2>
            <p>Start with your farm profile, use the tools you need, and keep your farm information together.</p>
            <div className="kw-steps">
              <div className="kw-step"><span>01</span><div><b>Create your account</b><small>Sign up and set up your farmer profile.</small></div></div>
              <div className="kw-step"><span>02</span><div><b>Add your farm</b><small>Keep your farm details organised in one place.</small></div></div>
              <div className="kw-step"><span>03</span><div><b>Get crop insights</b><small>Upload a crop photo to start an AI-assisted scan.</small></div></div>
            </div>
            <Link href="/login" className="kw-primary">Get started free <span>→</span></Link>
          </div>
          <div className="kw-how-visual">
            <div className="kw-leaf-orbit orbit-one" /><div className="kw-leaf-orbit orbit-two" />
            <div className="kw-plant">🌾</div>
            <div className="kw-visual-label"><span>✦</span><div><b>Grow with confidence</b><small>One step at a time</small></div></div>
          </div>
        </section>

        <section className="kw-cta" id="about">
          <div><span className="kw-eyebrow">YOUR FARMING JOURNEY STARTS HERE</span><h2>Let’s grow a better tomorrow.</h2><p>Bring your farm details and crop tools together with KrishiWale.</p></div>
          <Link href="/login" className="kw-cta-button">Create your account <span>→</span></Link>
        </section>
      </main>
      <footer className="kw-footer"><Link href="/" className="kw-brand"><span className="kw-brand-mark">🌿</span><span><strong>KrishiWale</strong><small>Smart Farming for a Better Tomorrow</small></span></Link><span>© {new Date().getFullYear()} KrishiWale. Built for better farming.</span><Link href="/login">Login ↗</Link></footer>
    </div>
  );
}
