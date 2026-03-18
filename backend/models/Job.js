const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    title: {
      type:     String,
      required: [true, 'Job title is required'],
      trim:     true
    },
    description: {
      type:     String,
      required: [true, 'Description is required']
    },
    jobType: {
      type:     String,
      enum:     ['Internship', 'Part-time', 'Full-time'],
      required: true
    },
    department: {
      type:    String,
      default: 'All Departments'
    },
    location: {
      type:    String,
      default: 'Lahore'
    },
    salaryRange: {
      type:    String,
      default: 'Negotiable'
    },
    requiredSkills: {
      type:    [String],
      default: []
    },
    deadline: {
      type:     Date,
      required: [true, 'Deadline is required']
    },

    postedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true
    },
    companyName:       { type: String, default: '' },
    status:            { type: String, enum: ['active', 'closed', 'draft'], default: 'active' },
    applicationsCount: { type: Number, default: 0 },
    views:             { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', JobSchema);
