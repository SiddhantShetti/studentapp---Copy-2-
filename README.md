# Student Management Microservices Architecture

This project implements a microservices architecture for a student management application. The monolithic application has been decomposed into independent, scalable microservices.

## Architecture Overview

The system is divided into the following microservices:

### 1. Authentication Service
- Handles user registration and login
- Uses JWT for authentication
- Encrypts passwords using bcrypt
- Exposes REST APIs for authentication

### 2. Student Service
- Manages student details (add, view, update, delete)
- Handles student-course enrollment
- Exposes CRUD REST APIs

### 3. Course Service
- Manages course information
- Handles course enrollment and capacity management
- Exposes CRUD REST APIs

### 4. API Gateway
- Acts as a single entry point for all client requests
- Routes requests to appropriate microservices
- Handles cross-cutting concerns like authentication, logging, and monitoring

## Technology Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database for each service
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt** - Password encryption
- **Docker** - Containerization
- **Docker Compose** - Container orchestration

## Project Structure

```
student-management-microservices/
├── auth-service/           # Authentication microservice
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── student-service/        # Student management microservice
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── course-service/         # Course management microservice
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── api-gateway/            # API Gateway
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── public/                 # Frontend files
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── courses.html
│   ├── register-courses.html
│   ├── css/
│   └── js/
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## API Endpoints

### Authentication Service (Port 4000)
- `POST /register` - Register a new user
- `POST /login` - Login a user
- `GET /profile` - Get user profile (requires authentication)

### Student Service (Port 4001)
- `GET /students` - Get all students
- `GET /students/:id` - Get student by ID
- `GET /students/email/:email` - Get student by email
- `POST /students` - Create a new student
- `PUT /students/:id` - Update a student
- `DELETE /students/:id` - Delete a student
- `POST /students/:id/enroll` - Enroll student in course
- `DELETE /students/:id/withdraw` - Withdraw student from course

### Course Service (Port 4002)
- `GET /courses` - Get all courses
- `GET /courses/:id` - Get course by ID
- `GET /courses/code/:courseId` - Get course by course ID
- `POST /courses` - Create a new course
- `PUT /courses/:id` - Update a course
- `DELETE /courses/:id` - Delete a course
- `POST /courses/:id/enroll` - Enroll student in course
- `DELETE /courses/:id/withdraw` - Withdraw student from course
- `GET /courses/:id/students` - Get students enrolled in a course

### API Gateway (Port 5000)
All the above endpoints are accessible through the API Gateway with `/api` prefix:
- Authentication: `/api/auth/...`
- Students: `/api/students/...`
- Courses: `/api/courses/...`

## Running the Application

### Option 1: Using Docker Compose (Recommended)
```bash
docker-compose up --build
```

The application will be available at:
- API Gateway: http://localhost:5000
- Authentication Service: http://localhost:4000
- Student Service: http://localhost:4001
- Course Service: http://localhost:4002

### Option 2: Running Services Separately
1. Install dependencies for each service:
```bash
npm install
cd auth-service && npm install
cd ../student-service && npm install
cd ../course-service && npm install
cd ../api-gateway && npm install
```

2. Run each service in separate terminals:
```bash
# Terminal 1: Auth service
cd auth-service && npm start

# Terminal 2: Student service
cd student-service && npm start

# Terminal 3: Course service
cd course-service && npm start

# Terminal 4: API Gateway
cd api-gateway && npm start
```

### Option 3: Using npm scripts
```bash
npm install
npm run setup
npm run dev
```

## Benefits of Microservices Architecture

1. **Scalability**: Each service can be scaled independently based on demand
2. **Maintainability**: Each service has a single responsibility and can be developed/maintained independently
3. **Fault Isolation**: Failure in one service doesn't bring down the entire system
4. **Technology Flexibility**: Each service can potentially use different technologies
5. **Team Independence**: Different teams can work on different services simultaneously

## Security Features

- Passwords are encrypted using bcrypt
- JWT tokens for secure authentication
- CORS protection enabled
- Input validation and sanitization

## Testing the Application

1. Register a new student at `http://localhost:5000/register.html`
2. Login at `http://localhost:5000/login.html`
3. Register for courses at `http://localhost:5000/register-courses.html`
4. View enrolled courses at `http://localhost:5000/courses.html`

## Database Structure

Each microservice has its own database:
- Auth Service: authDB with User collection
- Student Service: studentDB with Student collection
- Course Service: courseDB with Course collection