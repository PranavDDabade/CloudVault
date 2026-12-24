import { Link } from 'react-router-dom';
import { Home, FolderSearch } from 'lucide-react';
import Logo from '../components/ui/Logo';

const NotFound = () => (
  <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: 'clamp(16px, 3vw, 32px)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
    <Link to="/" style={{ textDecoration: 'none', width: 'fit-content' }}><Logo size={40} /></Link>
    <div className="bento" style={{ width: '100%', maxWidth: '960px', margin: 'auto' }}>
      <div className="card tone tone-lilac s-7" style={{ display: 'flex', alignItems: 'flex-end', minHeight: '280px' }}>
        <p style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(96px, 16vw, 176px)', fontWeight: 600, lineHeight: 0.85, letterSpacing: '-0.05em' }}>404</p>
      </div>
      <div className="card s-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '32px' }}>
        <FolderSearch size={34} strokeWidth={1.6} style={{ color: 'var(--text-secondary)' }} />
        <div>
          <h1 style={{ fontSize: '28px', lineHeight: 1.2 }}>This page isn't here</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', margin: '8px 0 24px' }}>
            The link may be old, or the page may have moved. Your files are safe.
          </p>
          <Link to="/dashboard" className="btn btn-primary"><Home size={17} /> Go to dashboard</Link>
        </div>
      </div>
    </div>
  </div>
);

export default NotFound;
