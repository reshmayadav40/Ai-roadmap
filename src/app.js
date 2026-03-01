import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import roadmapRoutes from './routes/roadmapRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('combined')); // Production-ready logging

// Main Routes
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/topics', topicRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// Centralized Error Handling
app.use(errorMiddleware);

export default app;
