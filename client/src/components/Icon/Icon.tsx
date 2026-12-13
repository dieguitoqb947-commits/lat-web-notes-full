type IconName =
  | 'pencil'
  | 'trash'
  | 'plus'
  | 'arrow-left'
  | 'search'
  | 'log-in'
  | 'log-out'
  | 'user-plus'
  | 'check'
  | 'undo'
  | 'notebook';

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
      {name === 'log-in' && (
        <>
          <path d="M9.5 3.5h2.2c.4 0 .8.4.8.8v7.4c0 .4-.4.8-.8.8H9.5" />
          <path d="M2.5 8h7" />
          <path d="M7 5.5L9.5 8 7 10.5" />
        </>
      )}
      {name === 'log-out' && (
        <>
          <path d="M6.5 3.5H4.3c-.4 0-.8.4-.8.8v7.4c0 .4.4.8.8.8h2.2" />
          <path d="M6.5 8H13" />
          <path d="M10.5 5.5L13 8l-2.5 2.5" />
        </>
      )}
      {name === 'user-plus' && (
        <>
          <circle cx="5.5" cy="5" r="2" />
          <path d="M2 13v-.5a3 3 0 0 1 3-3h1a3 3 0 0 1 2.2 1" />
          <path d="M12 7.5v5M9.5 10h5" />
        </>
      )}
      {name === 'check' && <path d="M3 8.5l3.2 3.2L13 4.8" />}
      {name === 'undo' && (
        <>
          <path d="M6 5.5H3.5V3" />
          <path d="M3.8 5.2A5 5 0 1 1 3.5 9" />
        </>
      )}
      {name === 'notebook' && (
        <>
          <path d="M4 3.2h5.2A2.3 2.3 0 0 1 11.5 5.5V13H6.2A2.2 2.2 0 0 0 4 15.2V3.2z" />
          <path d="M4 3.2v12" />
        </>
      )}
    </svg>
  );
}

export default Icon;
