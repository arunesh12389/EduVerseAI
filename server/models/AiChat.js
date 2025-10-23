import mongoose from 'mongoose';

const AiChatSchema = new mongoose.Schema({
  noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  responseTime: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('AiChat', AiChatSchema);
