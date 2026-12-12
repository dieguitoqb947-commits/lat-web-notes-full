import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type { Note, SpellLanguage } from '../../types';
import { getLanguages } from '../../utils/api';
import './NoteEditor.css';

const FALLBACK_LANGUAGES: SpellLanguage[] = [
  { code: 'es', name: 'Spanish' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'fr', name: 'French' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'de-DE', name: 'German (Germany)' },
  { code: 'it', name: 'Italian' },
  { code: 'ru-RU', name: 'Russian' },
];

type Props = {
  note: Note | null;
  onSave: (body: string, language: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

type View = 'original' | 'corrected';

function NoteEditor({ note, onSave, onDelete }: Props) {
  const [body, setBody] = useState('');
  const [language, setLanguage] = useState('es');
  const [languages, setLanguages] = useState<SpellLanguage[]>(FALLBACK_LANGUAGES);
  const [view, setView] = useState<View>('original');
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    getLanguages()
      .then((list) => {
        if (list.length > 0) setLanguages(list);
      })
      .catch(() => setLanguages(FALLBACK_LANGUAGES));
  }, []);

  useEffect(() => {
    setBody(note?.body ?? '');
    setLanguage(note?.language || 'es');
    setView('original');
    setSubmitError('');
  }, [note?._id, note?.language]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note) return;
    setIsSaving(true);
    setSubmitError('');
    try {
      await onSave(body, language);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Algo salió mal');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!note) return;
    if (!window.confirm('¿Eliminar esta nota?')) return;
    setSubmitError('');
    try {
      await onDelete(note._id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  if (!note) {
    return (
      <section className="editor">
        <p className="editor__empty">Elige una nota o crea una nueva.</p>
      </section>
    );
  }

  const options = languages.some((item) => item.code === language)
    ? languages
    : [{ code: language, name: language }, ...languages];

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <div className="editor__toolbar">
        <div className="editor__toggle" role="group" aria-label="Versión de la nota">
        <button
          type="button"
          className={
            view === 'original'
              ? 'editor__toggle-btn editor__toggle-btn_active'
              : 'editor__toggle-btn'
          }
          onClick={() => setView('original')}
        >
          Original
        </button>
        <button
          type="button"
          className={
            view === 'corrected'
              ? 'editor__toggle-btn editor__toggle-btn_active'
              : 'editor__toggle-btn'
          }
          onClick={() => setView('corrected')}
        >
          Corregida
        </button>
        </div>
        <label className="editor__language">
        Idioma
        <select
          value={language}
          aria-label="Idioma"
          onChange={(event) => setLanguage(event.target.value)}
        >
          {options.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
        </label>
      </div>
      {note.correctionFailed && (
        <p className="editor__warning">Se guardó, pero no se pudo corregir la ortografía.</p>
      )}
      {view === 'original' ? (
        <textarea
          className="editor__body"
          value={body}
          aria-label="Borrador"
          placeholder="Escribe tu nota. La primera línea será el título."
          onChange={(event) => setBody(event.target.value)}
        />
      ) : (
        <CorrectedNote text={note.correctedBody ?? ''} />
      )}
      {submitError && <p className="editor__error">{submitError}</p>}
      <div className="editor__actions">
        <button type="submit" className="editor__save" disabled={isSaving}>
          {isSaving ? 'Guardando...' : 'Guardar'}
        </button>
        <button type="button" className="editor__delete" onClick={handleDelete}>
          Eliminar
        </button>
      </div>
    </form>
  );
}

function CorrectedNote({ text }: { text: string }) {
  if (!text.trim()) {
    return <p className="editor__empty">Guarda la nota para ver la versión corregida.</p>;
  }

  const blocks = blocksFromText(text);

  return (
    <div className="editor__corrected">
      {blocks.map((block, index) =>
        block.type === 'list' ? (
          <ul key={index} className="editor__list">
            {block.lines.map((line, lineIndex) => (
              <li key={lineIndex}>{line}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="editor__paragraph">
            {block.lines[0]}
          </p>
        ),
      )}
    </div>
  );
}

type Block = { type: 'list' | 'text'; lines: string[] };

function blocksFromText(text: string): Block[] {
  const blocks: Block[] = [];

  for (const line of text.split(/\r?\n/)) {
    const item = line.match(/^- +(.*)$/);
    if (item) {
      const last = blocks[blocks.length - 1];
      if (last?.type === 'list') last.lines.push(item[1]);
      else blocks.push({ type: 'list', lines: [item[1]] });
      continue;
    }

    if (line.trim()) {
      blocks.push({ type: 'text', lines: [line] });
    }
  }

  return blocks;
}

export default NoteEditor;
