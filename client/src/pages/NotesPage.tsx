import { useEffect, useRef, useState } from 'react';

import type { Note, NoteBook } from '../types';
import {
  createNote,
  createNotebook,
  deleteNote,
  deleteNoteForever,
  deleteNotebook,
  getNotebooks,
  getNotes,
  getTrashNotes,
  renameNotebook,
  restoreNote,
  updateNote,
} from '../utils/api';
import NoteBookList from './NoteBookList/NoteBookList';
import NoteEditor from './NoteEditor/NoteEditor';
import NoteList from './NoteList/NoteList';

type Pane = 'notebooks' | 'notes' | 'editor';

const NARROW_QUERY = '(max-width: 800px)';

function byRecent(a: Note, b: Note) {
  return (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt);
}

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return narrow;
}

function NotesPage() {
  const [notebooks, setNotebooks] = useState<NoteBook[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [query, setQuery] = useState('');
  const [viewingTrash, setViewingTrash] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [pane, setPane] = useState<Pane>('notebooks');
  const narrow = useNarrowScreen();
  const pendingSelect = useRef('');

  useEffect(() => {
    getNotebooks()
      .then((list) => {
        setNotebooks(list);
        setSelectedNotebookId(list[0]?._id ?? '');
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!viewingTrash && !selectedNotebookId) return;
    let active = true;
    setQuery('');
    setNotes([]);
    setSelectedNoteId('');
    const request = viewingTrash ? getTrashNotes() : getNotes(selectedNotebookId);
    request
      .then((list) => {
        if (!active) return;
        setNotes(list);
        const wanted = pendingSelect.current;
        pendingSelect.current = '';
        setSelectedNoteId(
          wanted && list.some((note) => note._id === wanted) ? wanted : (list[0]?._id ?? ''),
        );
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [selectedNotebookId, viewingTrash]);

  useEffect(() => {
    if (!narrow) setPane('notebooks');
  }, [narrow]);

  const selectedNote = notes.find((note) => note._id === selectedNoteId) ?? null;

  async function handleCreateNotebook(name: string) {
    try {
      setError('');
      const notebook = await createNotebook(name);
      setNotebooks((prev) => [...prev, notebook]);
      setViewingTrash(false);
      setSelectedNotebookId(notebook._id);
      setPane('notes');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function handleRenameNotebook(id: string, name: string) {
    try {
      setError('');
      const notebook = await renameNotebook(id, name);
      setNotebooks((prev) => prev.map((item) => (item._id === id ? notebook : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function handleDeleteNotebook(id: string) {
    setError('');
    try {
      await deleteNotebook(id);
      const next = notebooks.filter((item) => item._id !== id);
      setNotebooks(next);
      if (selectedNotebookId === id) {
        setSelectedNotebookId(next[0]?._id ?? '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function handleCreateNote() {
    if (!selectedNotebookId) return;
    try {
      setError('');
      setQuery('');
      const note = await createNote('Sin título', '', selectedNotebookId);
      setNotes((prev) => [note, ...prev]);
      setSelectedNoteId(note._id);
      setPane('editor');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function handleSaveNote(
    body: string,
    language: string,
    tag: Note['tag'],
  ) {
    if (!selectedNote) return;
    const updated = await updateNote(selectedNote._id, body, language, tag);
    setNotes((prev) =>
      prev.map((note) => (note._id === updated._id ? updated : note)).sort(byRecent),
    );
  }

  function handleSelectNotebook(id: string) {
    setViewingTrash(false);
    setSelectedNotebookId(id);
    setPane('notes');
  }

  function handleOpenTrash() {
    setViewingTrash(true);
    setPane('notes');
  }

  function handleSelectNote(id: string) {
    setSelectedNoteId(id);
    setPane('editor');
  }

  async function handleDeleteNote(id: string) {
    setError('');
    await deleteNote(id);
    const next = notes.filter((note) => note._id !== id);
    setNotes(next);
    setSelectedNoteId(next[0]?._id ?? '');
    if (next.length === 0) setPane('notes');
  }

  async function handleRestoreNote(id: string) {
    setError('');
    const restored = await restoreNote(id);
    pendingSelect.current = restored._id;
    setViewingTrash(false);
    setSelectedNotebookId(String(restored.notebook));
    setPane('editor');
  }

  async function handleDeleteForever(id: string) {
    setError('');
    await deleteNoteForever(id);
    const next = notes.filter((note) => note._id !== id);
    setNotes(next);
    setSelectedNoteId(next[0]?._id ?? '');
    if (next.length === 0) setPane('notes');
  }

  return (
    <section className={narrow ? `workspace workspace_${pane}` : 'workspace'}>
      {isLoading && <p className="workspace__status notes__message">Cargando...</p>}
      {error && <p className="workspace__status notes__message notes__message_error">{error}</p>}
      <NoteBookList
        notebooks={notebooks}
        selectedId={selectedNotebookId}
        onSelect={handleSelectNotebook}
        onCreate={handleCreateNotebook}
        onRename={handleRenameNotebook}
        onDelete={handleDeleteNotebook}
        trashActive={viewingTrash}
        onOpenTrash={handleOpenTrash}
      />
      <NoteList
        notes={notes}
        query={query}
        selectedId={selectedNoteId}
        emptyMessage={viewingTrash ? 'La papelera está vacía.' : 'Este cuaderno no tiene notas.'}
        showCreate={!viewingTrash}
        onQueryChange={setQuery}
        onSelect={handleSelectNote}
        onCreate={handleCreateNote}
        onBack={narrow ? () => setPane('notebooks') : undefined}
      />
      <NoteEditor
        note={selectedNote}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
        onRestore={handleRestoreNote}
        onDeleteForever={handleDeleteForever}
        onBack={narrow ? () => setPane('notes') : undefined}
      />
    </section>
  );
}

export default NotesPage;
