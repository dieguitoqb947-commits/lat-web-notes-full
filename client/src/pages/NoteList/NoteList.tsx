import type { Note } from '../../types';
import Icon from '../../components/Icon/Icon';
import { noteTag } from '../../utils/noteTags';

type Props = {
  notes: Note[];
  query: string;
  selectedId: string;
  emptyMessage: string;
  showCreate: boolean;
  onQueryChange: (query: string) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onBack?: () => void;
};

function NoteList({
  notes,
  query,
  selectedId,
  emptyMessage,
  showCreate,
  onQueryChange,
  onSelect,
  onCreate,
  onBack,
}: Props) {
  const visible = notes.filter((note) => matchesQuery(note, query));

  return (
    <section className="note-list">
      {onBack && (
        <button type="button" className="pane-back" onClick={onBack}>
          <Icon name="arrow-left" />
          Volver
        </button>
      )}
      <div className="note-list__header">
        <h2 className="note-list__title">Notas</h2>
        {showCreate && (
          <button type="button" className="note-list__add" onClick={onCreate}>
            <Icon name="plus" />
            Nueva nota
          </button>
        )}
      </div>
      {notes.length > 0 && (
        <label className="note-list__search-wrap">
          <Icon name="search" />
          <input
            className="note-list__search"
            type="search"
            value={query}
            placeholder="Buscar"
            aria-label="Buscar"
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
      )}
      {notes.length === 0 && <p className="note-list__empty">{emptyMessage}</p>}
      {notes.length > 0 && visible.length === 0 && (
        <p className="note-list__empty">No encontramos notas con esa búsqueda.</p>
      )}
      <ul className="note-list__items">
        {visible.map((note) => {
          const tag = noteTag(note.tag);
          return (
            <li key={note._id}>
              <button
                type="button"
                className={
                  note._id === selectedId
                    ? 'note-list__item note-list__item_active'
                    : 'note-list__item'
                }
                onClick={() => onSelect(note._id)}
              >
                <span className="note-list__item-title">{note.title}</span>
                {tag && <img className="note-list__tag" src={tag.src} alt={tag.label} />}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function matchesQuery(note: Note, query: string): boolean {
  const needle = fold(query.trim());
  if (!needle) return true;
  return [note.title, note.body, note.correctedBody, noteTag(note.tag)?.label ?? ''].some((text) =>
    fold(text).includes(needle),
  );
}

function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es');
}

export default NoteList;
