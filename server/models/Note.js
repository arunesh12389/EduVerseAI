import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: String,
  uploadedAt: { type: Date, default: Date.now },
});

export default mongoose.model('Note', NoteSchema);
