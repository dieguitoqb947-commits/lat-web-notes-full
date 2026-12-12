import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Notebook from '../models/notebook.js';
import Note from '../models/note.js';
import { ensureDefaultNotebook } from '../services/notebooks.js';

function readId(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const getNotebooks = async (req: Request, res: Response) => {
  const notebooks = await ensureDefaultNotebook(req.user!.userId);
  res.status(200).json({ success: true, data: notebooks, error: null });
};

export const createNotebook = async (req: Request, res: Response) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';

  if (!name || name.length > 80) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'El nombre del cuaderno es obligatorio' },
    });
    return;
  }

  const notebook = await Notebook.create({ name, owner: req.user!.userId });
  res.status(201).json({ success: true, data: notebook, error: null });
};

export const renameNotebook = async (req: Request, res: Response) => {
  const id = readId(req.params.id);
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';

  if (!id || !mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Identificador inválido' },
    });
    return;
  }

  if (!name || name.length > 80) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'El nombre del cuaderno es obligatorio' },
    });
    return;
  }

  const notebook = await Notebook.findOneAndUpdate(
    { _id: id, owner: req.user!.userId },
    { name },
    { new: true },
  );

  if (!notebook) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró el cuaderno' },
    });
    return;
  }

  res.status(200).json({ success: true, data: notebook, error: null });
};

export const deleteNotebook = async (req: Request, res: Response) => {
  const id = readId(req.params.id);

  if (!id || !mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Identificador inválido' },
    });
    return;
  }

  const notebook = await Notebook.findOne({ _id: id, owner: req.user!.userId });
  if (!notebook) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'No se encontró el cuaderno' },
    });
    return;
  }

  const total = await Notebook.countDocuments({ owner: req.user!.userId });
  if (total <= 1) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Tiene que quedar al menos un cuaderno' },
    });
    return;
  }

  const notes = await Note.countDocuments({
    notebook: notebook._id,
    owner: req.user!.userId,
    deletedAt: null,
  });
  if (notes > 0) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Vacía el cuaderno antes de borrarlo' },
    });
    return;
  }

  await notebook.deleteOne();
  res.status(200).json({
    success: true,
    data: { message: 'Cuaderno eliminado' },
    error: null,
  });
};
