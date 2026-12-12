import { useEffect, useState } from 'react';

import type { Note, NoteBook } from '../types';
import {
  createNote,
  createNotebook,
  deleteNote,
  deleteNotebook,
  getNotebooks,
  getNotes,
  renameNotebook,
  updateNote,
} from '../utils/api';
import NoteBookList from './NoteBookList/NoteBookList';
import NoteEditor from './NoteEditor/NoteEditor';
import NoteList from './NoteList/NoteList';
import './NotesPage.css';

function byRecent(a: Note, b: Note) {
  return (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt);
}

function NotesPage() {
  const [notebooks, setNotebooks] = useState<NoteBook[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
    if (!selectedNotebookId) return;
    let active = true;
    setQuery('');
    setNotes([]);
    setSelectedNoteId('');
    getNotes(selectedNotebookId)
      .then((list) => {
        if (!active) return;
        setNotes(list);
        setSelectedNoteId((current) =>
          list.some((note) => note._id === current) ? current : (list[0]?._id ?? ''),
        );
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [selectedNotebookId]);

  const selectedNote = notes.find((note) => note._id === selectedNoteId) ?? null;

  async function handleCreateNotebook(name: string) {
    try {
      setError('');
      const notebook = await createNotebook(name);
      setNotebooks((prev) => [...prev, notebook]);
      setSelectedNotebookId(notebook._id);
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    }
  }

  async function handleSaveNote(body: string, language: string) {
    if (!selectedNote) return;
    const updated = await updateNote(selectedNote._id, body, language);
    setNotes((prev) =>
      prev.map((note) => (note._id === updated._id ? updated : note)).sort(byRecent),
    );
  }

  async function handleDeleteNote(id: string) {
    setError('');
    await deleteNote(id);
    const next = notes.filter((note) => note._id !== id);
    setNotes(next);
    setSelectedNoteId(next[0]?._id ?? '');
  }

  return (
    <section className="workspace">
      {isLoading && <p className="workspace__status notes__message">Cargando...</p>}
      {error && <p className="workspace__status notes__message notes__message_error">{error}</p>}
      <NoteBookList
        notebooks={notebooks}
        selectedId={selectedNotebookId}
        onSelect={setSelectedNotebookId}
        onCreate={handleCreateNotebook}
        onRename={handleRenameNotebook}
        onDelete={handleDeleteNotebook}
      />
      <NoteList
        notes={notes}
        query={query}
        selectedId={selectedNoteId}
        onQueryChange={setQuery}
        onSelect={setSelectedNoteId}
        onCreate={handleCreateNote}
      />
      <NoteEditor note={selectedNote} onSave={handleSaveNote} onDelete={handleDeleteNote} />
    </section>
  );
}

export default NotesPage;
