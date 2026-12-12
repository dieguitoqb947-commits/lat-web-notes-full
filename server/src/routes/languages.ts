import { Router } from 'express';
import { getLanguages } from '../services/languages.js';

const router = Router();

router.get('/languages', async (_req, res) => {
  const languages = await getLanguages();
  res.status(200).json({ success: true, data: languages, error: null });
});

export default router;
