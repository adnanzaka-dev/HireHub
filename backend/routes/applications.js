const express     = require('express');
const router      = express.Router();
const Application = require('../models/Application');
const Job         = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('student'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) return res.status(400).json({ success: false, message: 'Job ID required' });

    const job = await Job.findById(jobId);
    if (!job)                return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.status !== 'active') return res.status(400).json({ success: false, message: 'Job is closed' });
    if (new Date() > job.deadline) return res.status(400).json({ success: false, message: 'Deadline passed' });

    const exists = await Application.findOne({ student: req.user._id, job: jobId });
    if (exists) return res.status(400).json({ success: false, message: 'Already applied to this job' });

    const app = await Application.create({
      student:     req.user._id,
      job:         jobId,
      resumeUrl:   req.user.resumeUrl || '',
      coverLetter: coverLetter || ''
    });

    job.applicationsCount += 1;
    await job.save();

    res.status(201).json({ success: true, message: 'Application submitted! Good luck 🎉', data: app });

  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Already applied' });
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/my', protect, authorize('student'), async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user._id })
      .populate('job', 'title companyName location jobType deadline')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: apps.length, data: apps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/job/:jobId', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const apps = await Application.find({ job: req.params.jobId })
      .populate('student', 'name email department cgpa skills resumeUrl rollNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: apps.length, data: apps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id/status', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const { status, interviewDate, employerNotes } = req.body;

    const valid = ['Applied','Under Review','Shortlisted','Interview Scheduled','Accepted','Rejected'];
    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status, interviewDate: interviewDate || null, employerNotes: employerNotes || '' },
      { new: true }
    ).populate('student', 'name email').populate('job', 'title');

    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    res.status(200).json({ success: true, message: `Status updated to "${status}"`, data: app });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
