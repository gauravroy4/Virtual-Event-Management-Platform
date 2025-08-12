# Virtual Event Management Platform

## 📖 Overview
This project is a backend system for a virtual event management platform.  
It provides REST APIs for:
- User registration and authentication
- Event scheduling and management
- Participant registration and tracking

The backend is built with **Node.js** and **Express**, uses **JWT** for secure authentication, and supports in-memory or database-backed models.

---

## ✨ Features
- **User Management**
  - Register new users
  - Login with JWT authentication
  - View authenticated user profile
- **Event Management**
  - Create, update, delete events
  - Retrieve event listings
- **Participant Management**
  - Register for events
  - View event participants
- **Security**
  - JWT authentication middleware
  - Password hashing with bcrypt
- **Testing**
  - Unit tests for controllers, services, routes, and middleware

---

## 🛠 Technologies Used
- **Node.js** — Runtime environment
- **Express.js** — Web framework
- **MongoDB** (or in-memory store) — Data storage
- **JWT** — Authentication
- **Bcrypt** — Password hashing
- **Jest** — Unit testing

---
```
## 📂 Project Structure
virtual-event-backend/
├── src/
│ ├── app.js
│ ├── config/
│ │ └── index.js
│ ├── controllers/
│ │ ├── eventController.js
│ │ ├── participantController.js
│ │ └── userController.js
│ ├── middlewares/
│ │ └── authMiddleware.js
│ ├── models/
│ │ ├── inMemoryModels/
│ │ │ ├── event.js
│ │ │ ├── participant.js
│ │ │ └── user.js
│ │ └── mongoDBModels/
│ ├── routes/
│ │ ├── eventRoutes.js
│ │ ├── participantRoutes.js
│ │ └── userRoutes.js
│ ├── services/
│ │ ├── eventService.js
│ │ ├── participantService.js
│ │ └── userService.js
│ ├── utils/
│ │ └── index.js
│ └── index.js
├── tests/
│ ├── unit/
│ │ ├── controllers/
│ │ ├── middlewares/
│ │ ├── routes/
│ │ ├── services/
│ │ └── utils/
│ ├── setup.js
│ └── README.md
├── .env
├── .gitignore
├── jest.config.js
├── package.json
└── README.md
```
---

# ⚙️ Setup Instructions

## 1️⃣ Clone the repository
```bash
git clone <https://github.com/gauravroy4/Virtual-Event-Management-Platform.git>
```

## 2️⃣ Navigate to the project directory
```bash
cd virtual-event-backend
```

## 3️⃣ Install dependencies
```bash
npm install
```

## 4️⃣ Create a `.env` file in the root directory with the following variables:
```env
PORT=5000
JWT_SECRET=your_jwt_secret
DB_URI=mongodb://localhost:27017/virtual-event
```

## 5️⃣ Run the application

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

---

# 📌 API Endpoints

## **User Routes**
| Method | Endpoint       | Description            | Auth Required |
|--------|---------------|------------------------|--------------|
| POST   | `/register`   | Register a new user    | ❌ No         |
| POST   | `/login`      | Authenticate a user    | ❌ No         |
| GET    | `/profile`    | Get user profile       | ✅ Yes        |

## **Event Routes**
| Method | Endpoint       | Description              | Auth Required |
|--------|---------------|--------------------------|--------------|
| GET    | `/events`     | Retrieve all events      | ✅ Yes        |
| POST   | `/events`     | Create a new event       | ✅ Yes        |
| PUT    | `/events/:id` | Update an existing event | ✅ Yes        |
| DELETE | `/events/:id` | Delete an event          | ✅ Yes        |

## **Participant Routes**
| Method | Endpoint                       | Description                       | Auth Required |
|--------|---------------------------------|-----------------------------------|--------------|
| POST   | `/events/:id/register`         | Register a participant for event | ✅ Yes        |
| GET    | `/events/:id/participants`     | Get participants of an event     | ✅ Yes        |

---

# 📚 Usage Examples

### **Register a new user**
```http
POST /register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### **Login**
```http
POST /login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### **Create an event**
```http
POST /events
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "title": "Tech Conference 2025",
  "description": "A virtual tech conference",
  "date": "2025-08-20"
}
```

---

# 🧪 Running Tests

### Run all tests:
```bash
npm test
```

### Run in watch mode:
```bash
npm run test:watch
```

### Run with coverage:
```bash
npm run test:coverage
```
