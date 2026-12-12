import Notebook from '../models/notebook.js';
import Note from '../models/note.js';

export async function ensureDefaultNotebook(userId: string) {
  let notebooks = await Notebook.find({ owner: userId }).sort({ createdAt: 1 });

  if (notebooks.length === 0) {
    const created = await Notebook.create({ name: 'Notas', owner: userId });
    notebooks = [created];
  }

  await Note.updateMany(
    {
      owner: userId,
      $or: [{ notebook: { $exists: false } }, { notebook: null }],
    },
    { $set: { notebook: notebooks[0]._id } },
  );

  await Note.updateMany({ owner: userId, updatedAt: { $exists: false } }, [
    { $set: { updatedAt: { $ifNull: ['$createdAt', '$$NOW'] } } },
  ]);

  return notebooks;
}
