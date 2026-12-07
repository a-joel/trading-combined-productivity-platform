const mongoose = require('mongoose');

// 1. PROJECT MODEL
const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  color: { type: String, default: '#000000' }, // Added for data visuals (hex code)
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

// 2. TIME ENTRY MODEL
const timeEntrySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: false }, // Made optional for "No Project"
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true }, 
  description: { 
    type: String, 
    maxlength: [300, 'Description cannot exceed 5 lines (300 characters)'] 
  }
}, { timestamps: true });

// Virtual field to calculate duration in hours on the fly
timeEntrySchema.virtual('durationHours').get(function() {
  if (this.startTime && this.endTime) {
    const diffMs = this.endTime - this.startTime;
    return diffMs / (1000 * 60 * 60); 
  }
  return 0;
});

timeEntrySchema.set('toJSON', { virtuals: true });
timeEntrySchema.set('toObject', { virtuals: true });

// Compound index for faster calendar/stat queries
timeEntrySchema.index({ user: 1, startTime: 1 });

const TimeEntry = mongoose.model('TimeEntry', timeEntrySchema);

module.exports = { Project, TimeEntry };