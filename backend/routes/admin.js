const express     = require('express');
const router      = express.Router();
const User        = require('../models/User');
const Job         = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', async (req, res) => {
  try {
    const [students, employers, jobs, applications, pending] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'employer' }),
      Job.countDocuments({ status: 'active' }),
      Application.countDocuments(),
      User.countDocuments({ role: 'employer', isApproved: false })
    ]);

    res.json({ success: true, data: { students, employers, jobs, applications, pending } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.get('/users', async (req, res) => {
  try {
    const filter = req.query.role ? { role: req.query.role } : {};
    const users  = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.put('/employers/:id/approve', async (req, res) => {
  try {
    const emp = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!emp) return res.status(404).json({ success: false, message: 'Employer not found' });
    res.json({ success: true, message: `${emp.name} approved!`, data: emp });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'User deactivated' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
