import React, { useEffect, useState, useRef, memo } from 'react';
import { motion, useInView } from 'framer-motion';

// Animated number counter
const AnimatedValue = ({ value }) => {
  const [display, setDisplay] = useState(value);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) {
      setDisplay(value);
      return;
    }

    const strValue = String(value);
    const parts = strValue.trim().split(/\s+/);
    
    let num = NaN;
    let unit = '';
    let decimals = 0;

    if (parts.length === 2) {
      num = parseFloat(parts[0]);
      unit = parts[1];
      const decMatch = parts[0].match(/\.(\d+)/);
      decimals = decMatch ? decMatch[1].length : 0;
    } else if (parts.length === 1) {
      num = parseFloat(parts[0]);
      const decMatch = parts[0].match(/\.(\d+)/);
      decimals = decMatch ? decMatch[1].length : 0;
    }

    if (isNaN(num)) {
      setDisplay(value);
      return;
    }

    let start = 0;
    const duration = 800;
    const startTime = Date.now();

    const timer = setInterval(() => {
      const progress = Math.min((Date.now() - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (num - start) * eased;
      
      const formattedNum = current.toFixed(decimals);
      setDisplay(unit ? `${formattedNum} ${unit}` : formattedNum);

      if (progress >= 1) {
        setDisplay(value);
        clearInterval(timer);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, inView]);

  return <span ref={ref}>{display}</span>;
};

const StatsCard = ({ title, value, subtitle, icon: Icon, tone, index = 0 }) => (
  <motion.div
    className={`card card-sm ${tone ? `tone tone-${tone}` : ''}`}
    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '124px' }}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
  >
    <div style={{ minWidth: 0 }}>
      <p style={{ fontSize: '14px', fontWeight: 500, color: tone ? 'inherit' : 'var(--text-secondary)' }}>{title}</p>
      <p style={{ fontFamily: 'var(--font-head)', fontSize: '30px', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', whiteSpace: 'nowrap', color: tone ? 'inherit' : 'var(--text)' }}>
        <AnimatedValue value={value} />
      </p>
      {subtitle && <p style={{ fontSize: '13px', color: tone ? 'inherit' : 'var(--text-muted)' }}>{subtitle}</p>}
    </div>
    {Icon && <Icon size={26} strokeWidth={1.75} style={{ flexShrink: 0 }} aria-hidden="true" />}
  </motion.div>
);

export default memo(StatsCard);
