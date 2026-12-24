import { Cloud } from 'lucide-react';

const Logo = ({ size = 36, showName = true }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
    <span style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: 'var(--ink)', color: 'var(--on-ink)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <Cloud size={size * 0.55} />
    </span>
    {showName && (
      <span style={{ fontFamily: 'var(--font-head)', fontSize: size * 0.55, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>
        CloudVault
      </span>
    )}
  </span>
);

export default Logo;
