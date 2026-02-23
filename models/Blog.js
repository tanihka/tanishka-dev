import mongoose from 'mongoose';

const BlogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
  },
  slug: {
    type: String,
    unique: true,
  },
  mediumUrl: {
    type: String,
    default: null,
  },
  tags: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Delete cached model so schema changes (e.g. tags) take effect on dev hot-reload
if (mongoose.models.Blog) delete mongoose.models.Blog;
export default mongoose.model('Blog', BlogSchema);
