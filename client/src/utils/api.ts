import type { CurrentUser, Note, NoteBook, SpellLanguage } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

function authHeader(): Record<string, string> {
  const token = localStorage.getItem('auth-token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...options.headers,
    },
  });

  const body = await res.json();

  if (!res.ok) {
    throw new Error(body.error?.message ?? 'Error en la solicitud');
  }

  return body.data;
}

export function registerUser(
  email: string,
  password: string,
  name: string,
): Promise<CurrentUser> {
  return request<CurrentUser>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export function loginUser(
  email: string,
  password: string,
): Promise<{ token: string; user: CurrentUser }> {
  return request<{ token: string; user: CurrentUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const { user } = await request<{ user: CurrentUser }>('/auth/me');
  return user;
}

export function getNotebooks(): Promise<NoteBook[]> {
  return request<NoteBook[]>('/notebooks');
}

export function createNotebook(name: string): Promise<NoteBook> {
  return request<NoteBook>('/notebooks', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function renameNotebook(id: string, name: string): Promise<NoteBook> {
  return request<NoteBook>(`/notebooks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  });
}

export function deleteNotebook(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/notebooks/${id}`, { method: 'DELETE' });
}

export function getNotes(notebookId: string): Promise<Note[]> {
  return request<Note[]>(`/notes?notebook=${notebookId}`);
}

export function getTrashNotes(): Promise<Note[]> {
  return request<Note[]>('/notes?trash=1');
}

export function createNote(
  title: string,
  body: string,
  notebookId: string,
): Promise<Note> {
  return request<Note>('/notes', {
    method: 'POST',
    body: JSON.stringify({ title, body, notebook: notebookId }),
  });
}

export function getLanguages(): Promise<SpellLanguage[]> {
  return request<SpellLanguage[]>('/languages');
}

export function updateNote(
  id: string,
  body: string,
  language: string,
  tag: Note['tag'],
): Promise<Note> {
  return request<Note>(`/notes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ body, language, tag: tag ?? null }),
  });
}

export function deleteNote(id: string): Promise<Note> {
  return request<Note>(`/notes/${id}`, { method: 'DELETE' });
}

export function restoreNote(id: string): Promise<Note> {
  return request<Note>(`/notes/${id}/restore`, { method: 'POST' });
}

export function deleteNoteForever(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/notes/${id}/permanent`, { method: 'DELETE' });
}
