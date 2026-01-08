// This file has been replaced by the microservices architecture
// Please run the services separately or using docker-compose

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Student Management System</title></head>
      <body>
        <h1>Student Management System - Microservices Architecture</h1>
        <p>This application has been refactored into a microservices architecture.</p>
        <p>For the frontend, please visit: <a href=\"http://localhost:5000\">http://localhost:5000</a></p>
        <h2>Services:</h2>
        <ul>
          <li>API Gateway: http://localhost:5000</li>
          <li>Authentication Service: http://localhost:4000</li>
          <li>Student Service: http://localhost:4001</li>
          <li>Course Service: http://localhost:4002</li>
        </ul>
        <p>Check the <a href=\"https://github.com/your-repo/README.md\">README</a> for more information on how to run the application.</p>
      </body>
    </html>
  `);
});

// Start server
app.listen(port, () => {
  console.log(`Redirect server running at http://localhost:${port}`);
  console.log('Please run the microservices using:');
  console.log('  - npm run dev (for development)');
  console.log('  - docker-compose up (for containerized deployment)');
});