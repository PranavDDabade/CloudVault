import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, BarChart3, CalendarClock, Check, ChevronDown, Eye, FileText,
  FolderOpen, HardDrive, KeyRound, Link2, Lock, Upload, UserPlus,
} from 'lucide-react';
import Logo from '../components/ui/Logo';

/* ─────────────── DATA ─────────────── */
const FEATURES = [
  { icon: Link2, title: 'Share with a link', desc: 'Send one link. The other person can open the file without an account.', span: 's-5', tone: 'sky' },
  { icon: KeyRound, title: 'Password on any link', desc: 'Only people you give the password to can open it.', span: 's-3', tone: 'lilac' },
  { icon: CalendarClock, title: 'Links that end', desc: 'Pick a date and the link stops working after it.', span: 's-4', tone: 'butter' },
  { icon: Eye, title: 'Look before you download', desc: 'Open images, video, audio and PDFs right in the browser.', span: 's-4' },
  { icon: BarChart3, title: 'Know what fills your space', desc: 'See storage by file type, your most viewed files and recent activity.', span: 's-4', tone: 'mint' },
  { icon: Lock, title: 'Private by default', desc: 'Files are encrypted in storage and stay private until you share them.', span: 's-4', tone: 'ink' },
];

const STEPS = [
  { icon: UserPlus, title: 'Create an account', desc: 'Your name, an email and a password. No card.' },
  { icon: Upload, title: 'Drop in your files', desc: 'Up to 10 files at a time, 100 MB each. Sort them into folders.' },
  { icon: Link2, title: 'Share a link', desc: 'Choose whether people can download, and turn the link off whenever you like.' },
];

const PRICING = [
  { name: 'Free', price: 0, storage: '5 GB', features: ['5 GB encrypted storage', 'Up to 10 active file shares', '100 MB max file size', 'Basic file previewing', 'Community support'] },
  { name: 'Pro', price: 9, storage: '100 GB', features: ['100 GB premium storage', 'Unlimited file sharing', '5 GB max file size', 'Advanced file previewing', 'Password & expiry links', '24/7 Priority support'], popular: true },
  { name: 'Enterprise', price: 29, storage: '1 TB', features: ['1 TB dedicated storage', 'Unlimited file sharing', 'No file size limits', 'Dedicated admin dashboard', 'Custom storage endpoints', 'Dedicated customer success manager'] },
];

const FAQS = [
  { q: 'Is CloudVault free to use?', a: 'Yes! CloudVault offers a lifetime free plan with 5 GB of secure cloud storage. No payment method required.' },
  { q: 'How secure is my data?', a: 'We employ state-of-the-art security practices including AES-256 encryption at rest, TLS in transit, and secure token access.' },
  { q: 'Can I share files with non-registered users?', a: 'Absolutely. You can generate secure public links. Non-registered users can download shared assets directly from the landing view.' },
  { q: 'What files are supported?', a: 'Every major file type is supported: photos, videos, archives, docs, audio, spreadsheets, designs, and code files.' },
  { q: 'Can I downgrade or cancel?', a: 'Yes, subscriptions are month-to-month. You can cancel, upgrade, or downgrade your plan at any time in your billing dashboard.' },
];

const scrollToSection = (e, id) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' });
};

const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { delay: i * 0.05, duration: 0.35 },
});

/* ─────────────── NAVBAR ─────────────── */
const Navbar = () => (
  <header className="land-nav">
    <div className="desktop-container land-nav-in">
      <Link to="/" style={{ textDecoration: 'none' }}><Logo size={38} /></Link>
      <nav className="land-links" aria-label="Page sections">
        {[['features', 'Features'], ['how-it-works', 'How it works'], ['pricing', 'Pricing'], ['faqs', 'FAQ']].map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={(e) => scrollToSection(e, id)}>{label}</a>
        ))}
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
        <Link to="/login" className="land-signin">Sign in</Link>
        <Link to="/register" className="btn btn-ink btn-sm">Get started</Link>
      </div>
    </div>
  </header>
);

/* ─────────────── HERO ─────────────── */
const SAMPLE_FILES = [
  { icon: FileText, name: 'Project report.pdf', size: '2.4 MB', color: '#EF4444' },
  { icon: FolderOpen, name: 'Client work', size: '23 files', color: 'var(--primary)' },
];

const Hero = () => (
  <section className="desktop-container">
    <div className="bento land-hero">
      <div className="card hero-main land-tile" style={{ padding: 'clamp(24px, 4vw, 48px)', minHeight: 'min(520px, 70vh)' }}>
        <h1>Your files, tidy, private and easy to share.</h1>
        <div>
          <p style={{ fontSize: '18px', maxWidth: '46ch', marginBottom: '28px' }}>
            CloudVault keeps your documents, photos and video in one place, and lets you decide who sees them and for how long.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary" style={{ height: '50px', padding: '0 24px' }}>Start with 5 GB free <ArrowRight size={18} /></Link>
            <Link to="/login" className="btn btn-secondary" style={{ height: '50px', padding: '0 24px' }}>Sign in</Link>
          </div>
        </div>
      </div>

      <div className="card tone tone-sky hero-side land-tile" aria-hidden="true">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <h3>Storage overview</h3>
            <p>1.8 GB used of 5 GB</p>
          </div>
          <span style={{ fontFamily: 'var(--font-head)', fontSize: '34px', fontWeight: 600, lineHeight: 1 }}>36%</span>
        </div>
        <div className="storage-bar" style={{ height: '14px' }}><div className="storage-bar-fill" style={{ width: '36%' }} /></div>
        <div style={{ display: 'grid', gap: '10px' }}>
          {SAMPLE_FILES.map(({ icon: Icon, name, size, color }) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--tile-inset)', borderRadius: '12px', padding: '12px 14px' }}>
              <Icon size={20} style={{ color }} />
              <span style={{ flex: 1, fontSize: '15px', fontWeight: 600 }}>{name}</span>
              <span className="mono" style={{ fontSize: '14px' }}>{size}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-side stat-grid">
        <div className="card tone tone-mint land-tile">
          <HardDrive size={26} strokeWidth={1.75} />
          <div><h3>5 GB free</h3><p>For every account</p></div>
        </div>
        <div className="card tone tone-lilac land-tile">
          <Lock size={26} strokeWidth={1.75} />
          <div><h3>AES-256</h3><p>Encrypted in storage</p></div>
        </div>
      </div>
    </div>
  </section>
);

/* ─────────────── FEATURES ─────────────── */
const Features = () => (
  <section id="features" className="section-padding desktop-container">
    <h2 className="text-section-title" style={{ maxWidth: '18ch', marginBottom: '32px' }}>Sharing that stays in your hands</h2>
    <div className="bento">
      {FEATURES.map(({ icon: Icon, title, desc, span, tone }, i) => (
        <motion.div key={title} className={`card land-tile ${span} ${tone ? `tone tone-${tone}` : ''}`} style={{ minHeight: '210px' }} {...reveal(i)}>
          <Icon size={28} strokeWidth={1.7} />
          <div>
            <h3>{title}</h3>
            <p style={{ marginTop: '6px' }}>{desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

/* ─────────────── HOW IT WORKS ─────────────── */
const HowItWorks = () => (
  <section id="how-it-works" className="desktop-container">
    <div className="card" style={{ padding: 'clamp(24px, 4vw, 48px)' }}>
      <h2 className="text-section-title" style={{ marginBottom: '36px' }}>Set up in three steps</h2>
      <ol style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '32px' }}>
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <li key={title}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span className="icon-chip" style={{ background: 'var(--ink)', color: 'var(--on-ink)', fontFamily: 'var(--font-head)', fontSize: '18px', fontWeight: 600 }}>{i + 1}</span>
              <Icon size={22} strokeWidth={1.75} style={{ color: 'var(--text-muted)' }} />
            </div>
            <h3 style={{ fontSize: '20px' }}>{title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '4px', maxWidth: '34ch' }}>{desc}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

/* ─────────────── PRICING ─────────────── */
const Pricing = () => (
  <section id="pricing" className="section-padding desktop-container">
    <h2 className="text-section-title" style={{ marginBottom: '32px' }}>Simple pricing</h2>
    <div className="bento">
      {PRICING.map(({ name, price, storage, features, popular }, i) => (
        <motion.div key={name} className={`card s-4 ${popular ? 'tone tone-ink' : ''}`} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '28px', padding: '28px' }} {...reveal(i)}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: '22px' }}>{name}</h3>
              {popular && <span className="badge badge-warning">Most popular</span>}
            </div>
            <p style={{ margin: '14px 0 4px' }}>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: '48px', fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1 }}>${price}</span>
              <span style={{ fontSize: '15px', color: popular ? 'var(--on-ink-soft)' : 'var(--text-secondary)' }}> / month</span>
            </p>
            <p style={{ fontSize: '15px', fontWeight: 600 }}>{storage} of storage</p>
            <ul style={{ listStyle: 'none', display: 'grid', gap: '10px', marginTop: '22px' }}>
              {features.map(feat => (
                <li key={feat} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '15px', color: popular ? 'var(--on-ink-soft)' : 'var(--text-secondary)' }}>
                  <Check size={17} style={{ flexShrink: 0, marginTop: '4px' }} /> {feat}
                </li>
              ))}
            </ul>
          </div>
          <Link to="/register" className={popular ? 'btn btn-primary' : 'btn btn-secondary'}>Get started</Link>
        </motion.div>
      ))}
    </div>
  </section>
);

/* ─────────────── FAQ ─────────────── */
const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section id="faqs" className="desktop-container">
      <div className="bento">
        <div className="card tone tone-butter s-4 land-tile" style={{ padding: '32px' }}>
          <h2 className="text-section-title">Common questions</h2>
        </div>
        <div className="card s-8" style={{ padding: '8px 24px' }}>
          {FAQS.map(({ q, a }, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={q} style={{ borderBottom: idx < FAQS.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', padding: '18px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'var(--text)', fontSize: '16px', fontWeight: 600 }}
                >
                  {q}
                  <ChevronDown size={18} style={{ flexShrink: 0, color: 'var(--text-muted)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: 'hidden' }}>
                      <p style={{ paddingBottom: '20px', color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '62ch' }}>{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ─────────────── CTA + FOOTER ─────────────── */
const CTA = () => (
  <section className="section-padding desktop-container">
    <div className="card tone tone-sky" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap', padding: 'clamp(28px, 5vw, 56px)' }}>
      <h2 className="text-section-title" style={{ maxWidth: '16ch' }}>Give your files a proper home</h2>
      <Link to="/register" className="btn btn-ink" style={{ height: '52px', padding: '0 26px' }}>Create a free account <ArrowRight size={18} /></Link>
    </div>
  </section>
);

const Footer = () => (
  <footer className="desktop-container" style={{ paddingBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
    <Logo size={32} />
    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>© {new Date().getFullYear()} CloudVault. All rights reserved.</p>
  </footer>
);

/* ─────────────── PAGE ─────────────── */
const Landing = () => (
  <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
    <Navbar />
    <main>
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <FAQ />
      <CTA />
    </main>
    <Footer />
  </div>
);

export default Landing;
