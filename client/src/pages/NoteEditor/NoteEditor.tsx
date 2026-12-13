import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type { Note, SpellLanguage } from '../../types';
import Icon from '../../components/Icon/Icon';
import { getLanguages } from '../../utils/api';
import { NOTE_TAGS, noteTag, type NoteTagId } from '../../utils/noteTags';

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
  onSave: (body: string, language: string, tag: NoteTagId | null) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRestore: (id: string) => Promise<void>;
  onDeleteForever: (id: string) => Promise<void>;
  onBack?: () => void;
};

type ConfirmMode = 'trash' | 'permanent';

type View = 'original' | 'corrected';

function NoteEditor({ note, onSave, onDelete, onRestore, onDeleteForever, onBack }: Props) {
  const [body, setBody] = useState('');
  const [language, setLanguage] = useState('es');
  const [tag, setTag] = useState<NoteTagId | null>(null);
  const [languages, setLanguages] = useState<SpellLanguage[]>(FALLBACK_LANGUAGES);
  const [view, setView] = useState<View>('original');
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>('trash');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const confirmDialog = useRef<HTMLDialogElement>(null);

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
    setTag(noteTag(note?.tag)?.id ?? null);
    setView('original');
    setSubmitError('');
    confirmDialog.current?.close();
  }, [note?._id, note?.language, note?.tag]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note) return;
    setIsSaving(true);
    setSubmitError('');
    try {
      await onSave(body, language, tag);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Algo salió mal');
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    if (!confirmOpen) return;
    const dialog = confirmDialog.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [confirmOpen, confirmMode]);

  function openDeleteDialog() {
    setConfirmMode('trash');
    setConfirmOpen(true);
  }

  function openPermanentDialog() {
    setConfirmMode('permanent');
    setConfirmOpen(true);
  }

  function closeDeleteDialog() {
    confirmDialog.current?.close();
    setConfirmOpen(false);
  }

  async function handleRestore() {
    if (!note) return;
    setSubmitError('');
    try {
      await onRestore(note._id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function confirmDelete() {
    if (!note) return;
    const mode = confirmMode;
    closeDeleteDialog();
    setSubmitError('');
    try {
      if (mode === 'permanent') await onDeleteForever(note._id);
      else await onDelete(note._id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  if (!note) {
    return (
      <section className="editor">
        {onBack && (
          <button type="button" className="pane-back" onClick={onBack}>
            <Icon name="arrow-left" />
            Volver
          </button>
        )}
        <p className="editor__empty">Elige una nota o crea una nueva.</p>
      </section>
    );
  }

  const options = languages.some((item) => item.code === language)
    ? languages
    : [{ code: language, name: language }, ...languages];
  const chosenTag = noteTag(note.tag);

  return (
    <form className="editor" onSubmit={handleSubmit}>
      {onBack && (
        <button type="button" className="pane-back" onClick={onBack}>
          <Icon name="arrow-left" />
          Volver
        </button>
      )}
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
        {!note.deletedAt && (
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
        )}
      </div>
      {!note.deletedAt ? (
        <div className="editor__tags" role="group" aria-label="Etiqueta">
          <p className="editor__tags-label">Etiqueta</p>
          {NOTE_TAGS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tag === item.id ? 'editor__tag editor__tag_active' : 'editor__tag'}
              aria-pressed={tag === item.id}
              aria-label={item.label}
              onClick={() => setTag((current) => (current === item.id ? null : item.id))}
            >
              <img src={item.src} alt="" />
            </button>
          ))}
        </div>
      ) : (
        chosenTag && <img className="editor__tag-image" src={chosenTag.src} alt={chosenTag.label} />
      )}
      {note.correctionFailed && (
        <p className="editor__warning">Se guardó, pero no se pudo corregir la ortografía.</p>
      )}
      {view === 'original' ? (
        <textarea
          className="editor__body"
          value={body}
          aria-label="Borrador"
          placeholder="Escribe tu nota. La primera línea será el título."
          readOnly={Boolean(note.deletedAt)}
          onChange={(event) => setBody(event.target.value)}
        />
      ) : (
        <CorrectedNote text={note.correctedBody ?? ''} />
      )}
      {submitError && <p className="editor__error">{submitError}</p>}
      <div className="editor__actions">
        {note.deletedAt ? (
          <>
            <button type="button" className="editor__save" onClick={handleRestore}>
              <Icon name="undo" />
              Recuperar
            </button>
            <button type="button" className="editor__delete" onClick={openPermanentDialog}>
              <Icon name="trash" />
              Eliminar para siempre
            </button>
          </>
        ) : (
          <>
            <button type="submit" className="editor__save" disabled={isSaving}>
              <Icon name="check" />
              {isSaving ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="editor__delete" onClick={openDeleteDialog}>
              <Icon name="trash" />
              Eliminar
            </button>
          </>
        )}
      </div>
      <dialog className="editor__dialog" ref={confirmDialog} onClose={() => setConfirmOpen(false)}>
        <p className="editor__dialog-text">
          {confirmMode === 'permanent'
            ? '¿Eliminar esta nota para siempre?'
            : '¿Mover esta nota a la papelera?'}
        </p>
        <div className="editor__dialog-actions">
          <button type="button" className="editor__dialog-cancel" onClick={closeDeleteDialog}>
            Cancelar
          </button>
          <button type="button" className="editor__delete" onClick={confirmDelete}>
            {confirmMode === 'permanent' ? 'Eliminar' : 'Mover'}
          </button>
        </div>
      </dialog>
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
