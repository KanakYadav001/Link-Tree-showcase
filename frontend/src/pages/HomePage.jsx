import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  LayoutTemplate,
  Link2,
  Menu,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import './HomePage.css';

function ProfilePreview() {
  return (
    <div className="home-preview" aria-label="Example Link Tree profile preview">
      <div className="home-preview-topbar">
        <span className="home-preview-live"><span /> Live page</span>
        <span className="home-preview-dots">•••</span>
      </div>
      <div className="home-preview-profile">
        <div className="home-preview-avatar">LT</div>
        <span className="home-preview-handle">yourname.linktree</span>
        <h3>Your place for good things.</h3>
        <p>Bring your work, ideas, and community together.</p>
        <div className="home-preview-socials">
          <Link2 size={14} />
          <MessageCircle size={14} />
        </div>
      </div>
      <div className="home-preview-links">
        <div className="home-preview-link home-preview-link-featured"><span>01</span>Your featured link <ChevronRight size={15} /></div>
        <div className="home-preview-link"><span>02</span>Your latest work <ChevronRight size={15} /></div>
        <div className="home-preview-link"><span>03</span>Stay in the loop <ChevronRight size={15} /></div>
      </div>
      <div className="home-preview-footer"><Sparkles size={12} /> Made with Link Tree</div>
    </div>
  );
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="home-page">
      <nav className="home-nav" aria-label="Main navigation">
        <Link to="/" className="home-brand"><span><Sparkles size={15} /></span> Link Tree</Link>
        <div id="home-navigation-links" className={`home-nav-links ${menuOpen ? 'home-nav-links-open' : ''}`}>
          <a href="#why">Why Link Tree</a>
          <a href="#themes">Themes</a>
          <a href="#stories">Stories</a>
          <Link to="/login" className="home-nav-login">Log in</Link>
          <Link to="/signup" className="home-nav-join">Start free <ArrowRight size={15} /></Link>
        </div>
        <button className="home-menu" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="home-navigation-links">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-eyebrow"><span className="home-eyebrow-dot" /> Your corner of the internet</p>
          <h1>More than a link.<br /><em>A little world.</em></h1>
          <p className="home-hero-description">Bring your work, ideas, shop, and people together in one beautiful, easy-to-share home.</p>
          <div className="home-hero-actions">
            <Link to="/signup" className="home-primary-button">Make your page <ArrowRight size={17} /></Link>
            <a href="#stories" className="home-secondary-button"><span><Play size={12} fill="currentColor" /></span> See how it works</a>
          </div>
          <div className="home-proof"><div className="home-proof-badge"><ShieldCheck size={15} /></div><p><strong>Built to grow with you.</strong> Start simple, then make it yours.</p></div>
        </div>
        <div className="home-hero-art">
          <div className="home-art-label home-art-label-top">Thoughtfully made<br />for sharing.</div>
          <div className="home-art-star">✦</div>
          <ProfilePreview />
          <div className="home-art-note"><span>01</span> Every link<br />has a little<br /><strong>more room.</strong></div>
        </div>
      </section>

      <section className="home-marquee" aria-label="Link Tree benefits">
        <span>One link, many possibilities</span><b>✦</b><span>Built for your next chapter</span><b>✦</b><span>One link, many possibilities</span>
      </section>

      <section className="home-why" id="why">
        <div className="home-section-intro"><p className="home-eyebrow">The thoughtful way to share</p><h2>Everything you are,<br /><em>in one place.</em></h2></div>
        <div className="home-feature-list">
          <article className="home-feature"><div className="home-feature-number">01</div><LayoutTemplate size={24} strokeWidth={1.5} /><h3>Make it yours</h3><p>Start with a canvas, not a template. Shape a page that feels unmistakably you.</p><Link to="/signup">Explore the editor <ArrowRight size={15} /></Link></article>
          <article className="home-feature home-feature-highlight"><div className="home-feature-number">02</div><Sparkles size={24} strokeWidth={1.5} /><h3>Let it grow with you</h3><p>Share links, sell your work, collect emails, and keep your audience close.</p><Link to="/signup">See what’s possible <ArrowRight size={15} /></Link></article>
          <article className="home-feature"><div className="home-feature-number">03</div><Check size={24} strokeWidth={1.5} /><h3>Keep it simple</h3><p>A calm dashboard makes it easy to update your world whenever inspiration strikes.</p><Link to="/login">Take a look around <ArrowRight size={15} /></Link></article>
        </div>
      </section>

      <section className="home-themes" id="themes">
        <div className="home-themes-copy"><p className="home-eyebrow">A look for every season</p><h2>Your page,<br /><em>your mood.</em></h2><p>Change the feeling without changing the story. Explore themes made by independent designers for people with something to say.</p><Link to="/signup" className="home-text-link">Browse the theme garden <ArrowRight size={15} /></Link></div>
        <div className="home-theme-stack"><div className="home-theme-card home-theme-paper"><span>01</span><strong>Find your starting point</strong><ChevronRight size={18} /></div><div className="home-theme-card home-theme-lemon"><span>02</span><strong>Make it feel like you</strong><ChevronRight size={18} /></div><div className="home-theme-card home-theme-night"><span>03</span><strong>Change it as you grow</strong><ChevronRight size={18} /></div></div>
      </section>

      <section className="home-quote" id="stories"><p className="home-eyebrow">Made for the many hats you wear</p><blockquote>Everything you want to share, in one calm and considered home.</blockquote><div className="home-quote-person"><div><Sparkles size={15} /></div><p><strong>Your work, your way</strong><br />One page that keeps up with you.</p></div></section>

      <section className="home-cta"><div className="home-cta-shape home-cta-shape-one" /><div className="home-cta-shape home-cta-shape-two" /><p className="home-eyebrow">Ready when you are</p><h2>Make a little room<br /><em>for what’s next.</em></h2><Link to="/signup" className="home-primary-button home-primary-button-light">Start your free page <ArrowRight size={17} /></Link><small>No credit card. No clutter. Just your place.</small></section>

      <footer className="home-footer">
        <div className="home-footer-main"><div><Link to="/" className="home-brand"><span><Sparkles size={15} /></span> Link Tree</Link><p>For the links that lead somewhere good.</p></div><div className="home-footer-links"><div><strong>Product</strong><a href="#why">Why Link Tree</a><a href="#themes">Themes</a><a href="#stories">Stories</a></div><div><strong>Get started</strong><Link to="/signup">Create your page</Link><Link to="/login">Log in</Link></div><div><strong>Resources</strong><a href="#why">Help center</a><a href="#stories">Contact us</a></div></div></div>
        <div className="home-footer-bottom"><span>© 2026 Link Tree. All rights reserved.</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div><span>Made for the internet with care.</span></div>
      </footer>
    </main>
  );
}