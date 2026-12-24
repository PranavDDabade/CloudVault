const Segmented = ({ options, value, onChange, label }) => (
  <div className="segmented" role="group" aria-label={label}>
    {options.map(({ id, label: text, icon: Icon, title }) => (
      <button
        key={id}
        type="button"
        className={value === id ? 'active' : ''}
        aria-pressed={value === id}
        aria-label={title}
        title={title}
        onClick={() => onChange(id)}
      >
        {Icon && <Icon size={16} />}
        {text}
      </button>
    ))}
  </div>
);

export default Segmented;
