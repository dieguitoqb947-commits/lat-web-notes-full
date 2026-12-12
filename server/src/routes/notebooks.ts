import { Router } from 'express';
import {
  createNotebook,
  deleteNotebook,
  getNotebooks,
  renameNotebook,
} from '../controllers/notebooks.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/notebooks', auth, getNotebooks);
router.post('/notebooks', auth, createNotebook);
router.patch('/notebooks/:id', auth, renameNotebook);
router.delete('/notebooks/:id', auth, deleteNotebook);

export default router;
