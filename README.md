# CareerPrep AI 🚀

**An AI-powered platform to help job seekers improve their resumes and prepare for interviews.**

CareerPrep AI is a web application designed to help job seekers prepare for their job search journey. It brings resume analysis and interview preparation together in one platform, helping users identify areas for improvement and prepare more effectively for job opportunities.

🌐 **Live Application:** [Open CareerPrep AI] ([https://zeel-career-prep-2026.vercel.app/])

---

## 📌 Table of Contents

- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Application Architecture](#-application-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)

---

## 🎯 Problem Statement

Preparing for job applications can be challenging, especially for students, fresh graduates, and early-career professionals.

Some common challenges include:

1. **Resume Improvement:** Job seekers often struggle to understand whether their resumes effectively communicate their skills, experience, and projects.

2. **Interview Preparation:** Candidates may not know which questions to practice or how to prepare for technical and behavioral interviews.

3. **Lack of Structured Preparation:** Resume improvement and interview preparation often happen through separate tools and resources.

4. **Preparation Gaps:** Candidates may find it difficult to identify their weaknesses and areas that require more attention.

These challenges can make the job preparation process confusing and time-consuming.

## 💡 Our Solution

CareerPrep AI aims to bring important job preparation activities into a single platform.

The application provides resume analysis and interview preparation capabilities to help users:

- Analyze their resumes.
- Identify areas where their resumes can be improved.
- Prepare for interviews.
- Organize their job preparation activities in one place.

The goal is to make career preparation more structured, accessible, and easier to manage.

---

## ✨ Features

### 1. Resume Analysis

Helps users analyze their resumes and understand potential areas of improvement.

### 2. Interview Preparation

Provides an interview preparation feature to help candidates prepare for job interviews.

### 3. Personalized Experience

Registered users can access their application through their own accounts.

---

## 🛠️ Technology Stack

The project uses a separate frontend and backend architecture.

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| API Communication | REST API |
| Authentication | JWT / Token-based authentication |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

---

## 🏗️ Application Architecture

The application follows a client-server architecture.

```text
             User
               |
               v
       React Frontend
          (Vercel)
               |
               | HTTP Requests
               v
       Express Backend
          (Render)
               |
          +----+----+
          |         |
          v         v
      MongoDB    API Routes
      Database   Authentication
                 Interview
                 Resume Analysis
```

### How it works

1. Users interact with the React frontend.
2. The frontend sends HTTP requests to the Express backend.
3. The backend processes incoming requests.
4. MongoDB is used to store and retrieve application data.
5. The backend returns responses to the frontend.
6. The frontend displays the results to users.

---

## 📂 Project Structure

```text
CareerPrep-AI/
│
├── Backend/
│   ├── config/
│   │   └── database.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── interview.routes.js
│   │
│   └── ...
│
├── Frontend/
│   ├── src/
│   │   ├── ...
│   │
│   ├── public/
│   ├── index.html
│   ├── package.json
│
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or a MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/zeelpatel1/CareerPrep-AI.git
```

Navigate to the project directory:

```bash
cd Interview
```

### 2. Setup the Backend

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory.

Add the required environment variables:

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

Start the backend using the development script configured in `package.json`:

```bash
npm run dev
```

### 3. Setup the Frontend

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file inside the Frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

The frontend will generally be available at:

```text
http://localhost:5173
```

---

## 🌍 Deployment

The application is deployed using separate hosting services for the frontend and backend.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB |

### Backend

The Express backend is hosted on Render.

Backend URL:

https://resume-analyer-hc43.onrender.com

### Frontend

The React frontend is hosted on Vercel.

The frontend communicates with the backend using the `VITE_API_URL` environment variable.

---

## 🔮 Future Improvements

Some features that could make CareerPrep AI more useful in the future:

- Job description-based resume matching.
- Resume scoring and improvement suggestions.
- Personalized technical interview questions.
- Mock interview sessions.
- Interview performance tracking.
- Progress tracking and preparation history.
- Support for different job roles and experience levels.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Open a Pull Request.

---

## 👨‍💻 Author

**Zeel Dholu**

GitHub: [@zeelpatel1](https://github.com/zeelpatel1)

---

⭐ If you find this project useful, consider giving the repository a star!
