import mongoose from 'mongoose';
import logger from '../utils/logger.js';

const RoadmapSchema = new mongoose.Schema({
  topic: { 
    type: String, 
    required: true, 
    trim: true,
    index: true // Index for faster searching
  },
  level: { 
    type: String, 
    required: true, 
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  mainTopics: [{
    name: String,
    order: Number,
    difficulty: String,
    subtopics: [{
      name: String,
      description: String,
      estimatedTime: String
    }]
  }],
  createdAt: { 
    type: Date, 
    default: Date.now,
    expires: 60 * 60 * 24 * 30 // Optional: expire after 30 days to keep DB clean
  }
}, { timestamps: true });

// Case-insensitive search optimization
RoadmapSchema.index({ topic: 1, level: 1 }, { unique: true });

const Roadmap = mongoose.model('Roadmap', RoadmapSchema);
export default Roadmap;
