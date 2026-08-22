# KavyaSagar

A modern, full-stack, and scalable social platform designed for writers, poets, and storytellers. Share poetry, stories, shayari, and emotions in a beautiful, distraction-free environment.

## 🚀 Features

- **Modern Authentication**: Secure signup and login with JWT, including a complete Forgot/Reset Password flow.
- **Dynamic Feeds**: Switch between a chronologically sorted "Latest Stories" feed and an algorithmic "🔥 Trending" feed.
- **Infinite Scrolling**: Seamlessly browse through content without clicking "Next Page".
- **Writer Analytics Dashboard**: Get aggregated insights on your lifetime views, likes, follower count, and published stories.
- **Rich User Profiles**: View other authors, follow/unfollow them, and browse their published works.
- **Content Management**: Save stories as drafts to work on them later. Edit or delete your published content at any time.
- **Social Interactions**: Like, comment, share, and bookmark your favorite stories.
- **Admin Moderation**: Role-based access control allowing administrators to globally delete inappropriate posts and permanently ban users.
- **Production-Ready Security**: Protected with `helmet` for HTTP header security and `express-rate-limit` to prevent brute-force and DDoS attacks.

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Zustand (State Management), Lucide Icons, React Router DOM.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB & Mongoose.
- **Security**: JWT (JSON Web Tokens), bcryptjs, Helmet, Express Rate Limit.

## 📂 Project Structure

The repository is divided into two main sections:

- `/frontend` - Contains the React + Vite frontend application.
- `/backend` - Contains the Node.js + Express backend server, MongoDB models, and API routes.

## ⚙️ Getting Started (Local Development)

Follow these steps to run KavyaSagar on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) running locally (port 27017) or a MongoDB Atlas URI

### 1. Start the Backend Server

Open a terminal and navigate to the backend folder:
```bash
cd backend
npm install
```

Make sure MongoDB is running. Then start the backend server:
```bash
npm run dev
# or
node server.js
```
*The backend will run on `http://localhost:5000`*

### 2. Start the Frontend Server

Open a second terminal window and navigate to the frontend folder:
```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
*The frontend will run on `http://localhost:5173`*

## 👑 Admin Access

To test the Admin Moderation Panel:
1. Create a normal user account via the frontend.
2. Open your MongoDB database (using a tool like MongoDB Compass).
3. Find your user document in the `users` collection.
4. Change the `role` field from `"user"` to `"admin"`.
5. Refresh the web application. You will now see an **Admin Panel** link in your profile dropdown menu.

## 📧 Forgot Password Testing

In local development mode, KavyaSagar does not send real emails. When a user requests a password reset, the secure reset link is printed directly to the **backend terminal console**. Click or copy that link to test the reset flow!
