const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4001;

// Middleware
app.use(express.json());
app.use(cors());

// Student Schema and Model
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, unique: true },
  dateOfBirth: { type: Date },
  address: { type: String },
  phone: { type: String },
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  enrollmentDate: { type: Date, default: Date.now },
  status: { type: String, default: 'active' }
});

const Student = mongoose.model('Student', studentSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://vsnesaragi2019_db_user:2NduxCSLK3b1aswE@cluster0.zn0ysbi.mongodb.net/studentDB?appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Student Service: MongoDB connected'))
.catch(err => console.error('Student Service: MongoDB connection error:', err));

// Routes

// Get all students
app.get('/students', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    const students = await Student.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ enrollmentDate: -1 });
    
    const total = await Student.countDocuments();
    
    res.json({
      students,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student by ID
app.get('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student by email
app.get('/students/email/:email', async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.params.email });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    console.error('Get student by email error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new student
app.post('/students', async (req, res) => {
  try {
    const { name, email, studentId, dateOfBirth, address, phone } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      $or: [{ email }, { studentId }] 
    });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email or ID already exists' });
    }

    const newStudent = new Student({
      name,
      email,
      studentId,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      address,
      phone
    });

    await newStudent.save();

    res.status(201).json({
      message: 'Student created successfully',
      student: newStudent
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update student
app.put('/students/:id', async (req, res) => {
  try {
    const { name, email, dateOfBirth, address, phone, status } = req.body;
    
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        address,
        phone,
        status
      },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      message: 'Student updated successfully',
      student: updatedStudent
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete student
app.delete('/students/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enroll student in course
app.post('/students/:id/enroll', async (req, res) => {
  try {
    const { courseId } = req.body;
    
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if already enrolled
    if (student.enrolledCourses.includes(courseId)) {
      return res.status(400).json({ message: 'Student already enrolled in this course' });
    }

    student.enrolledCourses.push(courseId);
    await student.save();

    res.json({
      message: 'Student enrolled in course successfully',
      student
    });
  } catch (error) {
    console.error('Enroll student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Withdraw student from course
app.delete('/students/:id/withdraw', async (req, res) => {
  try {
    const { courseId } = req.body;
    
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.enrolledCourses = student.enrolledCourses.filter(
      course => course.toString() !== courseId
    );
    await student.save();

    res.json({
      message: 'Student withdrawn from course successfully',
      student
    });
  } catch (error) {
    console.error('Withdraw student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Student Service running on port ${PORT}`);
});