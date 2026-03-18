const express  = require('express');
const router   = express.Router();
const Job      = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { keyword, department, jobType, location } = req.query;

    const filter = { status: 'active' };
    if (department && department !== 'All') filter.department = department;
    if (jobType)   filter.jobType  = jobType;
    if (location)  filter.location = { $regex: location, $options: 'i' };

    let jobs;
    if (keyword) {
      jobs = await Job.find({
        ...filter,
        $or: [
          { title:           { $regex: keyword, $options: 'i' } },
          { description:     { $regex: keyword, $options: 'i' } },
          { requiredSkills:  { $in: [new RegExp(keyword, 'i')] } }
        ]
      }).populate('postedBy', 'name companyName').sort({ createdAt: -1 });
    } else {
      jobs = await Job.find(filter)
        .populate('postedBy', 'name companyName')
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, count: jobs.length, data: jobs });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/matched', protect, async (req, res) => {
  try {
    const student = req.user;
    const filter  = { status: 'active' };

    if (student.department) {
      filter.$or = [
        { department: student.department },
        { department: 'All Departments'  }
      ];
    }

    const jobs = await Job.find(filter)
      .populate('postedBy', 'name companyName')
      .sort({ createdAt: -1 })
      .limit(10);

    const matched = jobs.map(job => {
      let score = 50;
      if (job.department === student.department) score += 25;
      if (student.skills && student.skills.length > 0) {
        const hits = job.requiredSkills.filter(s =>
          student.skills.some(ss => ss.toLowerCase().includes(s.toLowerCase()))
        );
        score += Math.round((hits.length / Math.max(job.requiredSkills.length, 1)) * 25);
      }
      return { ...job.toObject(), matchPercentage: Math.min(score, 99) };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.status(200).json({ success: true, count: matched.length, data: matched });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name email companyName');

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    job.views += 1;
    await job.save();

    res.status(200).json({ success: true, data: job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const { title, description, jobType, department,
            location, salaryRange, requiredSkills, deadline } = req.body;

    if (!title || !description || !jobType || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, jobType and deadline are required'
      });
    }

    const job = await Job.create({
      title, description, jobType,
      department:     department     || 'All Departments',
      location:       location       || 'Lahore',
      salaryRange:    salaryRange    || 'Negotiable',
      requiredSkills: requiredSkills || [],
      deadline:       new Date(deadline),
      postedBy:       req.user._id,
      companyName:    req.user.companyName || req.user.name
    });

    res.status(201).json({ success: true, message: 'Job posted!', data: job });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, message: 'Job updated!', data: job });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:id', protect, authorize('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    job.status = 'closed';
    await job.save();

    res.status(200).json({ success: true, message: 'Job closed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
