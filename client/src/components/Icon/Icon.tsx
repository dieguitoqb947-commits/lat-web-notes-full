type IconName = 'pencil' | 'trash' | 'plus' | 'arrow-left' | 'search';

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      {name === 'pencil' && <path d="M9.5 2.5l4 4L6 14H2v-4L9.5 2.5z" />}
      {name === 'trash' && (
        <>
          <path d="M3 4.5h10" />
          <path d="M6.2 4.5V3h3.6v1.5" />
          <path d="M4.5 4.5l.6 8.5h5.8l.6-8.5" />
        </>
      )}
      {name === 'plus' && <path d="M8 3.5v9M3.5 8h9" />}
      {name === 'arrow-left' && <path d="M10 3.5L5.5 8 10 12.5M5.5 8H13" />}
      {name === 'search' && (
        <>
          <circle cx="7" cy="7" r="3.25" />
          <path d="M9.5 9.5L13 13" />
        </>
      )}
    </svg>
  );
}

export default Icon;
