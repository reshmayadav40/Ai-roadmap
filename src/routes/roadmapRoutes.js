import express from 'express';
import { generateRoadmap, getRoadmapById } from '../controllers/roadmapController.js';

const router = express.Router();

router.post('/generate', generateRoadmap);
router.get('/:id', getRoadmapById);

export default router;
