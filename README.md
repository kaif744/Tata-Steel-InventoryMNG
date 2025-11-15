# Steel Plant Inventory & Maintenance Management System

A full-stack web application for managing material inventory, machine inventory, maintenance logs, and purchase requests in a steel plant environment.

## Technology Stack

- **Frontend:** React.js, Tailwind CSS, Axios, React Router
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose
- **Authentication:** JWT (JSON Web Tokens)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install express mongoose dotenv jsonwebtoken bcryptjs cors
   ```

3. Configure environment variables:
   - Update `.env` file with your MongoDB Atlas connection string
   - Replace `<username>`, `<password>`, and `<cluster-name>` with your actual values
   - Set a secure JWT_SECRET

4. Start the backend server:
   ```bash
   node server.js
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install axios react-router-dom
   npm install -D tailwindcss postcss autoprefixer
   ```

3. Initialize Tailwind CSS:
   ```bash
   npx tailwindcss init -p
   ```

4. Start the frontend development server:
   ```bash
   npm start
   ```

### Initial Admin User Creation

Use Postman or similar tool to create the first admin user:

**POST** `http://localhost:5000/api/auth/register`

```json
{
  "email": "admin@steel.com",
  "password": "password123",
  "role": "Admin",
  "name": "System Administrator"
}
```

## User Roles

- **Admin:** Full system access
- **Inventory User:** Manage raw materials
- **Maintenance:** Log maintenance records
- **PR Requester:** Create purchase requests
- **Approver:** Approve/reject purchase requests

## Features

- Material inventory management with low-stock alerts
- Machine inventory with maintenance tracking
- Maintenance log management with history
- Purchase request workflow with approvals
- Role-based access control
- Responsive design with Tailwind CSS