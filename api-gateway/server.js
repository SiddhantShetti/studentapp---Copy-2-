const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:4000';
const STUDENT_SERVICE_URL = process.env.STUDENT_SERVICE_URL || 'http://localhost:4001';
const COURSE_SERVICE_URL = process.env.COURSE_SERVICE_URL || 'http://localhost:4002';

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'API Gateway is running',
    services: {
      auth: AUTH_SERVICE_URL,
      student: STUDENT_SERVICE_URL,
      course: COURSE_SERVICE_URL
    }
  });
});

// Authentication routes - proxy to auth service
app.post('/api/auth/register', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/register`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/login`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/auth/profile', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const response = await axios.get(`${AUTH_SERVICE_URL}/profile`, {
      headers: {
        'Authorization': authHeader
      }
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

// Student routes - proxy to student service
app.get('/api/students', async (req, res) => {
  try {
    const response = await axios.get(`${STUDENT_SERVICE_URL}/students`, { params: req.query });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/students/:id', async (req, res) => {
  try {
    const response = await axios.get(`${STUDENT_SERVICE_URL}/students/${req.params.id}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/students/email/:email', async (req, res) => {
  try {
    const response = await axios.get(`${STUDENT_SERVICE_URL}/students/email/${req.params.email}`);
    
    // If student has enrolled courses, fetch course details
    if (response.data.student && response.data.student.enrolledCourses && response.data.student.enrolledCourses.length > 0) {
      const courseIds = response.data.student.enrolledCourses;
      const coursePromises = courseIds.map(id => 
        axios.get(`${COURSE_SERVICE_URL}/courses/${id}`).catch(err => null)
      );
      const courseResponses = await Promise.all(coursePromises);
      const courses = courseResponses
        .filter(r => r && r.data)
        .map(r => r.data.course);
      
      response.data.student.enrolledCourses = courses;
    }
    
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const response = await axios.post(`${STUDENT_SERVICE_URL}/students`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const response = await axios.put(`${STUDENT_SERVICE_URL}/students/${req.params.id}`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const response = await axios.delete(`${STUDENT_SERVICE_URL}/students/${req.params.id}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

// Student course enrollment routes
app.post('/api/students/:id/enroll', async (req, res) => {
  try {
    const response = await axios.post(`${STUDENT_SERVICE_URL}/students/${req.params.id}/enroll`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.delete('/api/students/:id/withdraw', async (req, res) => {
  try {
    const response = await axios.delete(`${STUDENT_SERVICE_URL}/students/${req.params.id}/withdraw`, {
      data: req.body
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

// Course routes - proxy to course service
app.get('/api/courses', async (req, res) => {
  try {
    const response = await axios.get(`${COURSE_SERVICE_URL}/courses`, { params: req.query });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const response = await axios.get(`${COURSE_SERVICE_URL}/courses/${req.params.id}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/courses/code/:courseId', async (req, res) => {
  try {
    const response = await axios.get(`${COURSE_SERVICE_URL}/courses/code/${req.params.courseId}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const response = await axios.post(`${COURSE_SERVICE_URL}/courses`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const response = await axios.put(`${COURSE_SERVICE_URL}/courses/${req.params.id}`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const response = await axios.delete(`${COURSE_SERVICE_URL}/courses/${req.params.id}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

// Course enrollment routes
app.post('/api/courses/:id/enroll', async (req, res) => {
  try {
    const response = await axios.post(`${COURSE_SERVICE_URL}/courses/${req.params.id}/enroll`, req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.delete('/api/courses/:id/withdraw', async (req, res) => {
  try {
    const response = await axios.delete(`${COURSE_SERVICE_URL}/courses/${req.params.id}/withdraw`, {
      data: req.body
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

app.get('/api/courses/:id/students', async (req, res) => {
  try {
    const response = await axios.get(`${COURSE_SERVICE_URL}/courses/${req.params.id}/students`);
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Service unavailable' });
    }
  }
});

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// Default route to serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log(`Auth Service: ${AUTH_SERVICE_URL}`);
  console.log(`Student Service: ${STUDENT_SERVICE_URL}`);
  console.log(`Course Service: ${COURSE_SERVICE_URL}`);
});