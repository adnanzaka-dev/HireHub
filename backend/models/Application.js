const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema(
  {
    student:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    job:         { type: mongoose.Schema.Types.ObjectId, ref: 'Job',  required: true },
    resumeUrl:   { type: String, default: '' },
    coverLetter: { type: String, default: '' },
    status: {
      type:    String,
      enum:    ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Accepted', 'Rejected'],
      default: 'Applied'
    },
    interviewDate:  { type: Date,   default: null },
    employerNotes:  { type: String, default: '' }
  },
  { timestamps: true }
);

ApplicationSchema.index({ student: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);
