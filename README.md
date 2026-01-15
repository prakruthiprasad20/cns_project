# CNS Mini Project – Secure Student Management System

## Features
- Password hashing using SHA-256
- Multi-factor authentication (Password + OTP)
- MongoDB for secure storage

## Setup Instructions

### Backend
1. Install Node.js
2. Go to backend folder
3. Run `npm install`
4. Create a `.env` file inside backend
5. Add:
   MONGO_URI=your_mongodb_connection_string
6. Run `node server.js`

### Frontend
1. Open `register.html` in browser
2. Register user
3. Login using email + password + OTP
