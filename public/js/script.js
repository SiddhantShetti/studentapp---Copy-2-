// JS file for Student App - Microservice Architecture

// API Gateway base URL
const API_BASE_URL = 'http://localhost:5000';

// Utility function to get JWT token from localStorage
function getAuthToken() {
  return localStorage.getItem('token');
}

// Utility function to set JWT token in localStorage
function setAuthToken(token) {
  localStorage.setItem('token', token);
}

// Utility function to remove JWT token from localStorage
function removeAuthToken() {
  localStorage.removeItem('token');
}

// Utility function to make authenticated API requests
async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });
  
  return response;
}

// Login functionality
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(loginForm);
    const data = {
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      const response = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      if (response.ok) {
        const result = await response.json();
        setAuthToken(result.token);
        
        // Check if student profile exists
        const studentResponse = await apiRequest(`/api/students/email/${data.email}`);
        if (studentResponse.ok) {
          const studentData = await studentResponse.json();
          // Redirect to courses page
          window.location.href = 'courses.html?email=' + encodeURIComponent(data.email);
        } else {
          // Student profile doesn't exist, create one
          const studentId = 'STU' + Date.now();
          const studentData = {
            name: result.user.name,
            email: data.email,
            studentId: studentId,
            phone: '',
            address: ''
          };
          
          const createResponse = await apiRequest('/api/students', {
            method: 'POST',
            body: JSON.stringify(studentData)
          });
          
          if (createResponse.ok) {
            window.location.href = 'register-courses.html?email=' + encodeURIComponent(data.email);
          } else {
            alert('Error creating student profile. Please try again.');
          }
        }
      } else {
        const error = await response.json();
        alert(error.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('An error occurred during login');
    }
  });
}

// Registration functionality
const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(registerForm);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password')
    };

    try {
      // Step 1: Register user in auth service
      const authResponse = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      if (authResponse.ok) {
        const authResult = await authResponse.json();
        setAuthToken(authResult.token);
        
        // Step 2: Create student profile with auto-generated student ID
        const studentId = 'STU' + Date.now(); // Generate unique student ID
        const studentData = {
          name: data.name,
          email: data.email,
          studentId: studentId,
          phone: '',
          address: ''
        };
        
        const studentResponse = await apiRequest('/api/students', {
          method: 'POST',
          body: JSON.stringify(studentData)
        });
        
        if (studentResponse.ok) {
          alert('Registration successful! Please login to continue.');
          window.location.href = 'login.html';
        } else {
          const error = await studentResponse.json();
          console.error('Student creation error:', error);
          alert('User registered but student profile creation failed. Please contact support.');
          window.location.href = 'login.html';
        }
      } else {
        const error = await authResponse.json();
        alert(error.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('An error occurred during registration');
    }
  });
}

// Course registration functionality
const courseForm = document.getElementById('course-form');
if (courseForm) {
  courseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get selected courses
    const selectedCourses = [];
    document.querySelectorAll('input[name="courses"]:checked').forEach(checkbox => {
      selectedCourses.push(checkbox.value);
    });
    
    if (selectedCourses.length === 0) {
      alert('Please select at least one course');
      return;
    }
    
    // Get email from URL
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    
    try {
      // First, get student by email to get student ID
      const studentResponse = await apiRequest(`/api/students/email/${email}`);
      if (!studentResponse.ok) {
        alert('Student not found');
        return;
      }
      
      const studentData = await studentResponse.json();
      const studentId = studentData.student._id;
      
      console.log('Student ID:', studentId);
      console.log('Selected courses:', selectedCourses);
      
      // Get all courses to find course IDs
      const coursesResponse = await apiRequest('/api/courses');
      if (!coursesResponse.ok) {
        alert('Failed to load courses');
        return;
      }
      
      const coursesData = await coursesResponse.json();
      
      // For each selected course, enroll the student in BOTH services
      let enrollmentSuccess = 0;
      for (const courseName of selectedCourses) {
        const course = coursesData.courses.find(c => c.courseName === courseName);
        
        if (course) {
          console.log(`Enrolling in course: ${course.courseName} (${course._id})`);
          
          // 1. Enroll in course service (add student to course)
          const courseEnrollResponse = await apiRequest(`/api/courses/${course._id}/enroll`, {
            method: 'POST',
            body: JSON.stringify({ studentId })
          });
          
          // 2. Enroll in student service (add course to student)
          const studentEnrollResponse = await apiRequest(`/api/students/${studentId}/enroll`, {
            method: 'POST',
            body: JSON.stringify({ courseId: course._id })
          });
          
          if (courseEnrollResponse.ok && studentEnrollResponse.ok) {
            console.log(`Successfully enrolled in ${courseName}`);
            enrollmentSuccess++;
          } else {
            const courseError = !courseEnrollResponse.ok ? await courseEnrollResponse.json() : null;
            const studentError = !studentEnrollResponse.ok ? await studentEnrollResponse.json() : null;
            console.error(`Failed to enroll in ${courseName}:`, { courseError, studentError });
          }
        } else {
          console.error(`Course not found: ${courseName}`);
        }
      }
      
      if (enrollmentSuccess > 0) {
        alert(`Successfully enrolled in ${enrollmentSuccess} course(s)!`);
        window.location.href = `courses.html?email=${encodeURIComponent(email)}`;
      } else {
        alert('Failed to enroll in courses. Please try again.');
      }
    } catch (error) {
      console.error('Course registration error:', error);
      alert('An error occurred during course registration');
    }
  });
}

// Load courses on courses page
function loadStudentCourses() {
  const urlParams = new URLSearchParams(window.location.search);
  const email = urlParams.get('email');
  
  if (!email) {
    alert('Email parameter missing');
    return;
  }
  
  apiRequest(`/api/students/email/${email}`)
    .then(response => response.json())
    .then(data => {
      const coursesContainer = document.getElementById('courses-container');
      if (!coursesContainer) return;
      
      coursesContainer.innerHTML = '';
      
      if (data.student && data.student.enrolledCourses && data.student.enrolledCourses.length > 0) {
        data.student.enrolledCourses.forEach(course => {
          const courseDiv = document.createElement('div');
          courseDiv.className = 'course-item';
          courseDiv.innerHTML = `
            <h3>${course.courseName}</h3>
            <p>Teacher: ${course.teacher}</p>
            <p>Credits: ${course.credits || 'N/A'}</p>
            <button class="btn btn-danger" onclick="withdrawCourse('${course._id}', '${email}')">Withdraw</button>
          `;
          coursesContainer.appendChild(courseDiv);
        });
      } else {
        coursesContainer.innerHTML = '<p>No courses enrolled yet.</p>';
      }
    })
    .catch(error => {
      console.error('Error loading courses:', error);
      document.getElementById('courses-container').innerHTML = '<p>Error loading courses.</p>';
    });
}

// Withdraw from course
async function withdrawCourse(courseId, email) {
  try {
    // Get student ID first
    const studentResponse = await apiRequest(`/api/students/email/${email}`);
    if (!studentResponse.ok) {
      alert('Student not found');
      return;
    }
    
    const studentData = await studentResponse.json();
    const studentId = studentData.student._id;
    
    // Withdraw from course
    const response = await apiRequest(`/api/courses/${courseId}/withdraw`, {
      method: 'DELETE',
      body: JSON.stringify({ studentId })
    });
    
    if (response.ok) {
      alert('Course withdrawn successfully!');
      loadStudentCourses(); // Refresh the courses list
    } else {
      const error = await response.json();
      alert(error.message || 'Failed to withdraw from course');
    }
  } catch (error) {
    console.error('Withdraw error:', error);
    alert('An error occurred while withdrawing from the course');
  }
}

// Load courses when courses.html is loaded
if (document.getElementById('courses-container')) {
  loadStudentCourses();
}