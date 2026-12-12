import { Router } from 'express';
import { getNotes, createNote, updateNote, deleteNote } from '../controllers/notes.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/notes', auth, getNotes);
router.post('/notes', auth, createNote);
router.patch('/notes/:id', auth, updateNote);
router.delete('/notes/:id', auth, deleteNote);

export default router;
