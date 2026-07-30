# Lost & Found Item Tracking System

A full-stack MERN application designed to simplify reporting, searching, and claiming lost and found items within universities, colleges, organizations, or campuses. The system provides secure authentication, intelligent item matching, admin moderation, email notifications, and an analytics dashboard.

---

## Features

- Secure JWT Authentication
- Role-based Access Control (User/Admin)
- Report Lost Items
- Report Found Items
- AI-assisted Item Matching
- Claim Verification Workflow
- Email Notifications
- Image Upload using Cloudinary
- Admin Dashboard
- Analytics & Statistics
- Audit Logging
- Input Validation & Sanitization
- Rate Limiting & Security Middleware

---

## Tech Stack

### Frontend

- React 19
- Vite
- Tailwind CSS
- React Router
- Axios
- Chart.js
- React Hook Form

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Nodemailer
- Cloudinary
- Multer

---

## Project Structure

```
backend/
│
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── utils/
├── app.js
└── server.js

frontend/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── context/
│   ├── hooks/
│   ├── services/
│   └── utils/
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/lost-and-found-tracking-system.git

cd lost-and-found-tracking-system
```

### Backend

```bash
cd backend

npm install

npm run dev
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Environment Variables

Create a `.env` file in the backend folder.

```
PORT=5000

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret

JWT_EXPIRE=1d

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=

EMAIL_HOST=

EMAIL_PORT=

EMAIL_USER=

EMAIL_PASS=
```

---

## Application Workflow

1. User registers/login.
2. Report a lost item or found item.
3. Upload item images.
4. AI-assisted matching suggests possible matches.
5. User submits a claim request.
6. Admin reviews and verifies ownership.
7. Notifications are sent to users.
8. Successful claims are recorded in audit logs.

---

## Security Features

- JWT Authentication
- Password Hashing
- Helmet Security
- Rate Limiting
- MongoDB Sanitization
- Input Validation
- Secure Cookies
- Protected Routes

---

## Future Enhancements

- QR Code-based Item Tracking
- Mobile Application
- OCR for Receipts
- Real-time Chat
- Push Notifications
- Face/Object Recognition
- Advanced AI Similarity Matching

---

## Author

**Pooja H Shetty**

B.Tech – Information Science & Engineering

NMAM Institute of Technology

---

## License

This project is developed for educational and portfolio purposes.
