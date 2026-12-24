import { useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

// Badge component
export const Badge = ({ children, variant = 'primary', className = '' }) => (
  <span className={`badge badge-${variant} ${className}`}>{children}</span>
);

// Spinner component
export const Spinner = ({ size = 20, className = '' }) => (
  <svg
    width={size} height={size}
    viewBox="0 0 24 24" fill="none"
    className={`${className}`}
    style={{ color: 'var(--primary)', animation: 'spinSlow 1s linear infinite' }}
  >
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.416" strokeDashoffset="10" strokeLinecap="round" />
  </svg>
);

// PageLoader — Premium animated loader
export const PageLoader = () => (
  <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px', minHeight: '100vh', background: 'var(--bg)' }}>
    <Logo size={52} showName={false} />
    <div style={{ width: '120px', height: '6px', borderRadius: '6px', background: 'var(--surface-3)', overflow: 'hidden' }}>
      <motion.div
        style={{ height: '100%', width: '40%', borderRadius: '6px', background: 'var(--primary-solid)' }}
        animate={{ x: ['-100%', '300%'] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
    <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Loading CloudVault…</p>
  </div>
);

// Skeleton loaders
export const SkeletonCard = () => (
  <div className="card" style={{ padding: '20px' }}>
    <div className="skeleton" style={{ height: '12px', width: '50%', marginBottom: '16px' }} />
    <div className="skeleton" style={{ height: '28px', width: '60%', marginBottom: '8px' }} />
    <div className="skeleton" style={{ height: '12px', width: '80%' }} />
  </div>
);

export const SkeletonRow = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
    <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0 }} />
    <div style={{ flex: 1 }}>
      <div className="skeleton" style={{ height: '14px', width: '60%', marginBottom: '6px' }} />
      <div className="skeleton" style={{ height: '12px', width: '30%' }} />
    </div>
    <div className="skeleton" style={{ height: '12px', width: '60px' }} />
  </div>
);

// Empty state
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 24px', textAlign: 'center'
    }}
  >
    {Icon && (
      <span className="icon-chip tone tone-sky" style={{ width: '72px', height: '72px', borderRadius: '22px', marginBottom: '20px' }}>
        <Icon size={32} strokeWidth={1.7} />
      </span>
    )}
    <h3 style={{
      fontSize: '20px', fontWeight: 600, color: 'var(--text)', marginBottom: '8px',
    }}>{title}</h3>
    {description && (
      <p style={{ color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '380px', lineHeight: 1.6, marginBottom: '24px' }}>
        {description}
      </p>
    )}
    {action}
  </motion.div>
);

// Divider
export const Divider = ({ label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '8px 0' }}>
    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
    {label && <span style={{ fontSize: '13px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{label}</span>}
    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
  </div>
);

// Avatar: photo or initials
export const Avatar = ({ src, name, size = 36 }) => {
  const [error, setError] = useState(false);
  const initials = name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '?';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', overflow: 'hidden',
      background: 'var(--lilac)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: 700, color: 'var(--on-lilac)', flexShrink: 0
    }}>
      {src && !error ? (
        <img 
          src={src} 
          alt={name} 
          onError={() => setError(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
        />
      ) : initials}
    </div>
  );
};
