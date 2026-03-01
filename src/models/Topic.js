import mongoose, { Schema } from 'mongoose';

const TopicSchema = new Schema({
  name: { type: String, required: true },
  level: { type: String, default: 'Beginner' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Topic', TopicSchema);
