import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Note from '../models/note.js';
import Notebook from '../models/notebook.js';
import { formatNote } from '../services/formatNote.js';
import { resolveLanguage } from '../services/languages.js';
import { ensureDefaultNotebook } from '../services/notebooks.js';

const NOTE_TAGS = ['life', 'school', 'work'];

function readId(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function readTag(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'string' && NOTE_TAGS.includes(value)) return value;
  return undefined;
}

function invalidId(res: Response) {
  res.status(400).json({
    success: false,
    data: null,
    error: { message: 'Identificador inválido' },
  });
}

async function notebookForUser(userId: string, notebookId: string) {
  if (!mongoose.isValidObjectId(notebookId)) return null;
  return Notebook.findOne({ _id: notebookId, owner: userId });
}

export const getNotes = async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  await ensureDefaultNotebook(userId);

  if (req.query.trash === '1') {
    const notes = await Note.find({ owner: userId, deletedAt: { $ne: null } }).sort({
      deletedAt: -1,
    });
    res.status(200).json({ success: true, data: notes, error: null });
    return;
  }

  const filter: { owner: string; notebook?: string; deletedAt: null } = {
    owner: userId,
    deletedAt: null,
  };
  const notebookId = typeof req.query.notebook === 'string' ? req.query.notebook : '';

  if (notebookId) {
    const notebook = await notebookForUser(userId, notebookId);
    if (!notebook) {
      res.status(404).json({
        success: false,
        data: null,
        error: { message: 'No se encontró el cuaderno' },
      });
      return;
    }
    filter.notebook = notebookId;
  }

  const notes = await Note.find(filter).sort({ updatedAt: -1, createdAt: -1 });
  res.status(200).json({ success: true, data: notes, error: null });
};

export const createNote = async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const body = typeof req.body.body === 'string' ? req.body.body : '';
  const language = await resolveLanguage(req.body.language);
  const tag = readTag(req.body.tag);
  if (req.body.tag !== undefined && tag === undefined) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Etiqueta inválida' },
    });
    return;
  }
  const formatted = await formatNote(body, language);

  const notebooks = await ensureDefaultNotebook(userId);
  const requested =
    typeof req.body.notebook === 'string' ? req.body.notebook : String(notebooks[0]._id);
  const notebook = await notebookForUser(userId, requested);

  if (!notebook) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró el cuaderno' },
    });
    return;
  }

  const note = await Note.create({
    title: formatted.title,
    body,
    correctedBody: formatted.correctedBody,
    correctionFailed: formatted.correctionFailed,
    language,
    tag: tag ?? null,
    owner: userId,
    notebook: notebook._id,
  });

  res.status(201).json({ success: true, data: note, error: null });
};

export const updateNote = async (req: Request, res: Response) => {
  const id = readId(req.params.id);
  const body = typeof req.body.body === 'string' ? req.body.body : '';

  if (!id || !mongoose.isValidObjectId(id)) {
    invalidId(res);
    return;
  }

  const existing = await Note.findById(id);
  if (!existing || existing.owner.toString() !== req.user!.userId) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró la nota' },
    });
    return;
  }

  if (existing.deletedAt) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'La nota está en la papelera' },
    });
    return;
  }

  const language = await resolveLanguage(req.body.language);
  const tag = readTag(req.body.tag);
  if (req.body.tag !== undefined && tag === undefined) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Etiqueta inválida' },
    });
    return;
  }
  const formatted = await formatNote(body, language);

  const note = await Note.findOneAndUpdate(
    { _id: id, owner: req.user!.userId },
    {
      title: formatted.title,
      body,
      correctedBody: formatted.correctedBody,
      correctionFailed: formatted.correctionFailed,
      language,
      ...(tag !== undefined ? { tag } : {}),
    },
    { new: true, runValidators: true },
  );

  if (!note) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró la nota' },
    });
    return;
  }

  res.status(200).json({ success: true, data: note, error: null });
};

async function ownedNote(req: Request, res: Response) {
  const id = readId(req.params.id);

  if (!id || !mongoose.isValidObjectId(id)) {
    invalidId(res);
    return null;
  }

  const note = await Note.findById(id);

  if (!note) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró la nota' },
    });
    return null;
  }

  if (note.owner.toString() !== req.user!.userId) {
    res.status(403).json({
      success: false,
      data: null,
      error: { message: 'No puedes eliminar una nota que no es tuya' },
    });
    return null;
  }

  return note;
}

export const deleteNote = async (req: Request, res: Response) => {
  const note = await ownedNote(req, res);
  if (!note) return;

  if (!note.deletedAt) {
    note.deletedAt = new Date();
    await note.save();
  }

  res.status(200).json({ success: true, data: note, error: null });
};

export const restoreNote = async (req: Request, res: Response) => {
  const note = await ownedNote(req, res);
  if (!note) return;

  const notebook = await notebookForUser(req.user!.userId, String(note.notebook));
  if (!notebook) {
    const notebooks = await ensureDefaultNotebook(req.user!.userId);
    note.notebook = notebooks[0]._id;
  }

  note.deletedAt = null;
  await note.save();

  res.status(200).json({ success: true, data: note, error: null });
};

export const deleteNoteForever = async (req: Request, res: Response) => {
  const note = await ownedNote(req, res);
  if (!note) return;

  await note.deleteOne();

  res
    .status(200)
    .json({ success: true, data: { message: 'Nota eliminada' }, error: null });
};
