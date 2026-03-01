import express from 'express';
import { getTopics, addTopic } from '../controllers/topicController.js';

const router = express.Router();

router.get('/', getTopics);
router.post('/', addTopic);

export default router;
