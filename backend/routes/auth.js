const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const { protect } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, role,
      phone, rollNumber, department,
      yearOfStudy, cgpa,
      companyName, industry, firebaseUid
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role:        role        || 'student',
      phone:       phone       || '',
      rollNumber:  rollNumber  || '',
      department:  department  || '',
      yearOfStudy: yearOfStudy || '',
      cgpa:        cgpa        || null,
      companyName: companyName || '',
      industry:    industry    || '',
      firebaseUid: firebaseUid || '',
      isApproved:  role === 'employer' ? false : true
    });

    res.status(201).json({
      success: true,
      message: role === 'employer'
        ? 'Employer registered! Awaiting admin approval.'
        : `Welcome to HireHub, ${name}! Account created successfully.`,
      data: {
        id:         user._id,
        name:       user.name,
        email:      user.email,
        role:       user.role,
        department: user.department
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (user.role === 'employer' && !user.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your employer account is pending admin approval.'
      });
    }

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      data: {
        id:              user._id,
        name:            user.name,
        email:           user.email,
        role:            user.role,
        department:      user.department,
        profileComplete: user.profileComplete
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const fields = ['name','phone','department','yearOfStudy',
                    'cgpa','skills','bio','resumeUrl',
                    'companyName','industry'];

    const update = {};
    fields.forEach(f => { if (req.body[f] !== undefined) update[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      data:    user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
