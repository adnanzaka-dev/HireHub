const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {

    name: {
      type:      String,
      required:  [true, 'Name is required'],
      trim:      true
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true
    },
    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:    false
    },
    phone: {
      type:    String,
      default: ''
    },

    role: {
      type:    String,
      enum:    ['student', 'employer', 'admin'],
      default: 'student'
    },

    rollNumber: { type: String, default: '' },
    department: {
      type: String,
      enum: ['Computer Science', 'Data Science', 'Software Engineering',
             'Business Administration', 'Electrical Engineering',
             'Mechanical Engineering', ''],
      default: ''
    },
    yearOfStudy: {
      type:    String,
      enum:    ['1st Year', '2nd Year', '3rd Year', '4th Year', ''],
      default: ''
    },
    cgpa:      { type: Number, min: 0, max: 4.0, default: null },
    skills:    { type: [String], default: [] },
    bio:       { type: String, default: '' },
    resumeUrl: { type: String, default: '' },

    companyName: { type: String, default: '' },
    industry:    { type: String, default: '' },
    isApproved:  { type: Boolean, default: false },

    profileComplete: { type: Number, default: 25 },
    isActive:        { type: Boolean, default: true },
    firebaseUid:     { type: String, default: '' }
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt    = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
