import { Link } from 'react-router-dom';
import { FileText, Link2, Lock, Star } from 'lucide-react';
import Logo from '../ui/Logo';

const Tile = ({ tone, icon: Icon, title, text }) => (
  <div className={`card card-sm tone tone-${tone}`} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '28px' }}>
    <Icon size={26} strokeWidth={1.75} />
    <div>
      <p style={{ fontFamily: 'var(--font-head)', fontSize: '19px', fontWeight: 600, lineHeight: 1.25 }}>{title}</p>
      <p style={{ fontSize: '14px', marginTop: '4px' }}>{text}</p>
    </div>
  </div>
);

/** Shared frame for the sign-in, sign-up and password pages. */
const AuthLayout = ({ headline, title, subtitle, footer, children }) => (
  <div className="auth">
    <aside className="auth-side">
      <Link to="/" style={{ textDecoration: 'none', width: 'fit-content' }}><Logo size={40} /></Link>
      <div className="auth-tiles">
        <div className="card tone tone-ink auth-headline">
          <h2 style={{ fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: 1.12 }}>{headline}</h2>
        </div>
        <Tile tone="sky" icon={Link2} title="Links you control" text="Add a password or an end date to anything you share." />
        <Tile tone="mint" icon={Lock} title="Encrypted storage" text="Files are encrypted where they are stored." />
        <Tile tone="butter" icon={FileText} title="5 GB free" text="Room for documents, photos and video." />
        <Tile tone="lilac" icon={Star} title="Easy to find" text="Folders, search and favorites." />
      </div>
    </aside>

    <main className="auth-main">
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <Link to="/" className="auth-mobile-logo" style={{ textDecoration: 'none' }}><Logo size={36} /></Link>
        <div className="card" style={{ padding: 'clamp(22px, 4vw, 36px)' }}>
          <h1 style={{ fontSize: '30px', lineHeight: 1.2 }}>{title}</h1>
          {subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '15px', margin: '6px 0 26px' }}>{subtitle}</p>}
          {children}
        </div>
        {footer && <div style={{ textAlign: 'center', marginTop: '22px', color: 'var(--text-secondary)', fontSize: '15px' }}>{footer}</div>}
      </div>
    </main>
  </div>
);

export default AuthLayout;
