import type { Note } from '../../types';
import './noteList.css';

type Props = {
  notes: Note[];
  selectedId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
};

function NoteList({ notes, selectedId, onSelect, onCreate }: Props) {
    return (
      <section className="note-list">
        <div className="note-list__header">
          <h2 className="note-list__title">Notas</h2>
          <button type="button" className="note-list__add" onClick={onCreate}>
            Nueva nota
          </button>
        </div>
        {notes.length === 0 && (
          <p className="note-list__empty">Este cuaderno no tiene notas.</p>
        )}
        <ul className="note-list__items">
          {notes.map((note) => (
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
                {note.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  export default NoteList;