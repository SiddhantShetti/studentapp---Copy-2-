const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4002;

// Middleware
app.use(express.json());
app.use(cors());

// Course Schema and Model
const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, unique: true },
  courseName: { type: String, required: true },
  description: { type: String },
  credits: { type: Number, default: 3 },
  teacher: { type: String, required: true },
  schedule: {
    days: [{ type: String }], // e.g., ['Monday', 'Wednesday']
    time: { type: String }, // e.g., '10:00 AM - 11:30 AM'
    room: { type: String }
  },
  capacity: { type: Number, default: 30 },
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  prerequisites: [{ type: String }],
  semester: { type: String },
  year: { type: Number },
  status: { type: String, default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Course = mongoose.model('Course', courseSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://vsnesaragi2019_db_user:2NduxCSLK3b1aswE@cluster0.zn0ysbi.mongodb.net/studentDB?appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Course Service: MongoDB connected');
  // Seed initial courses if none exist
  seedCourses();
})
.catch(err => console.error('Course Service: MongoDB connection error:', err));

// Function to seed initial courses
async function seedCourses() {
  try {
    const count = await Course.countDocuments();
    if (count === 0) {
      console.log('Seeding initial courses...');
      const sampleCourses = [
        {
          courseId: 'CS101',
          courseName: 'Introduction to Computer Science',
          description: 'Basic concepts of computer science and programming',
          credits: 3,
          teacher: 'Dr. Smith',
          schedule: {
            days: ['Monday', 'Wednesday'],
            time: '10:00 AM - 11:30 AM',
            room: 'Room 101'
          },
          capacity: 30,
          semester: 'Fall',
          year: 2024,
          status: 'active'
        },
        {
          courseId: 'MATH201',
          courseName: 'Calculus I',
          description: 'Introduction to differential and integral calculus',
          credits: 4,
          teacher: 'Prof. Johnson',
          schedule: {
            days: ['Tuesday', 'Thursday'],
            time: '2:00 PM - 3:30 PM',
            room: 'Room 205'
          },
          capacity: 35,
          semester: 'Fall',
          year: 2024,
          status: 'active'
        },
        {
          courseId: 'ENG102',
          courseName: 'English Composition',
          description: 'Advanced writing and composition techniques',
          credits: 3,
          teacher: 'Dr. Williams',
          schedule: {
            days: ['Monday', 'Wednesday', 'Friday'],
            time: '9:00 AM - 10:00 AM',
            room: 'Room 303'
          },
          capacity: 25,
          semester: 'Fall',
          year: 2024,
          status: 'active'
        },
        {
          courseId: 'PHYS101',
          courseName: 'Physics I',
          description: 'Introduction to mechanics and thermodynamics',
          credits: 4,
          teacher: 'Dr. Brown',
          schedule: {
            days: ['Tuesday', 'Thursday'],
            time: '10:00 AM - 12:00 PM',
            room: 'Lab 201'
          },
          capacity: 30,
          semester: 'Fall',
          year: 2024,
          status: 'active'
        },
        {
          courseId: 'CS202',
          courseName: 'Data Structures',
          description: 'Study of data structures and algorithms',
          credits: 3,
          teacher: 'Prof. Davis',
          schedule: {
            days: ['Monday', 'Wednesday'],
            time: '1:00 PM - 2:30 PM',
            room: 'Room 105'
          },
          capacity: 30,
          semester: 'Fall',
          year: 2024,
          status: 'active'
        }
      ];
      
      await Course.insertMany(sampleCourses);
      console.log('Sample courses seeded successfully!');
    }
  } catch (error) {
    console.error('Error seeding courses:', error);
  }
}

// Routes

// Get all courses
app.get('/courses', async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'active' } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = status ? { status } : {};
    
    const courses = await Course.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ courseName: 1 });
    
    const total = await Course.countDocuments(filter);
    
    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course by ID
app.get('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ course });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course by course ID
app.get('/courses/code/:courseId', async (req, res) => {
  try {
    const course = await Course.findOne({ courseId: req.params.courseId });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ course });
  } catch (error) {
    console.error('Get course by code error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new course
app.post('/courses', async (req, res) => {
  try {
    const { 
      courseId, 
      courseName, 
      description, 
      credits, 
      teacher, 
      schedule, 
      capacity, 
      prerequisites, 
      semester, 
      year 
    } = req.body;

    // Check if course already exists
    const existingCourse = await Course.findOne({ 
      $or: [{ courseId }, { courseName }] 
    });
    if (existingCourse) {
      return res.status(400).json({ message: 'Course with this ID or name already exists' });
    }

    const newCourse = new Course({
      courseId,
      courseName,
      description,
      credits: credits || 3,
      teacher,
      schedule,
      capacity: capacity || 30,
      prerequisites: prerequisites || [],
      semester,
      year,
      status: 'active'
    });

    await newCourse.save();

    res.status(201).json({
      message: 'Course created successfully',
      course: newCourse
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update course
app.put('/courses/:id', async (req, res) => {
  try {
    const { 
      courseName, 
      description, 
      credits, 
      teacher, 
      schedule, 
      capacity, 
      prerequisites, 
      semester, 
      year, 
      status 
    } = req.body;
    
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        courseName,
        description,
        credits,
        teacher,
        schedule,
        capacity,
        prerequisites,
        semester,
        year,
        status,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({
      message: 'Course updated successfully',
      course: updatedCourse
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
app.delete('/courses/:id', async (req, res) => {
  try {
    const deletedCourse = await Course.findByIdAndDelete(req.params.id);

    if (!deletedCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enroll student in course
app.post('/courses/:id/enroll', async (req, res) => {
  try {
    const { studentId } = req.body;
    
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if capacity is full
    if (course.enrolledStudents.length >= course.capacity) {
      return res.status(400).json({ message: 'Course capacity is full' });
    }

    // Check if already enrolled
    if (course.enrolledStudents.includes(studentId)) {
      return res.status(400).json({ message: 'Student already enrolled in this course' });
    }

    course.enrolledStudents.push(studentId);
    await course.save();
    
    res.json({
      message: 'Student enrolled in course successfully',
      course: course
    });
  } catch (error) {
    console.error('Enroll in course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Withdraw student from course
app.delete('/courses/:id/withdraw', async (req, res) => {
  try {
    const { studentId } = req.body;
    
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    course.enrolledStudents = course.enrolledStudents.filter(
      student => student.toString() !== studentId
    );
    await course.save();
    
    res.json({
      message: 'Student withdrawn from course successfully',
      course: course
    });
  } catch (error) {
    console.error('Withdraw from course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get students enrolled in a course
app.get('/courses/:id/students', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json({
      students: course.enrolledStudents,
      count: course.enrolledStudents.length
    });
  } catch (error) {
    console.error('Get enrolled students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Course Service running on port ${PORT}`);
});