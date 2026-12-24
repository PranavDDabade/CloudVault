const PageHeader = ({ icon: Icon, tone = 'sky', title, subtitle, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: 'var(--gap-lg)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
      {Icon && <span className={`icon-chip tone tone-${tone}`}><Icon size={22} /></span>}
      <div style={{ minWidth: 0 }}>
        <h1 className="text-page-title">{title}</h1>
        {subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{subtitle}</p>}
      </div>
    </div>
    {children && <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>{children}</div>}
  </div>
);

export default PageHeader;
