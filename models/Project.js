import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  problem: {
    type: String,
    required: [true, 'Problem description is required'],
  },
  solution: {
    type: String,
    required: [true, 'Solution/approach is required'],
  },
  techStack: {
    type: [String],
    required: [true, 'Tech stack is required'],
  },
  githubLink: {
    type: String,
    required: [true, 'GitHub link is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

if (mongoose.models.Project) delete mongoose.models.Project;
export default mongoose.model('Project', ProjectSchema);
