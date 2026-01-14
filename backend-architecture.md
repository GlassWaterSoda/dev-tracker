
# DevMarathon Tracker: Complete Backend Integration Guide

This guide is designed for absolute beginners to build a robust Node.js/Express/MongoDB backend for your tracker.

## Phase 0: The Big Picture
In the MERN stack, the **Backend (Server)** is the brain that stores data permanently. The **Frontend (React)** is the face that users interact with. They communicate via **API Calls**.

---

## Phase 1: Local Environment Setup
1. **Install Node.js**: Download the LTS version from [nodejs.org](https://nodejs.org/).
2. **Setup Folder**: Open your project folder in VS Code. Create a new folder called `server`.
3. **Initialize**: Open your terminal inside the `server` folder and run:
   ```bash
   npm init -y
   npm install express mongoose dotenv cors bcryptjs jsonwebtoken cookie-parser
   ```
4. **Project Structure**: Create these folders inside `server`:
   - `models/` (Data structure)
   - `routes/` (URL endpoints)
   - `controllers/` (Logic for each endpoint)
   - `middleware/` (Security checks)

---

## Phase 2: Database (MongoDB Atlas)
1. **Sign Up**: Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Cluster**: Create a free "Shared" cluster.
3. **Database User**: Go to "Database Access" and create a user with a password (remember it!).
4. **Network Access**: Go to "Network Access" and "Add IP Address". Choose "Allow Access from Anywhere" (for development).
5. **Connection String**: Click "Connect" -> "Drivers". Copy the `mongodb+srv://...` string.

---

## Phase 3: Configuration (.env)
Create a `.env` file in your `server` folder:
```env
PORT=5000
MONGODB_URI=paste_your_mongodb_string_here
JWT_SECRET=super_secret_random_code
FRONTEND_URL=http://localhost:5173
```
*Note: Replace `paste_your_mongodb_string_here` with your real string, including your password.*

---

## Phase 4: Create the Server (server/index.js)
This is your entry point.
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

// DB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// Basic Route
app.get('/', (req, res) => res.send("DevMarathon API is running..."));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
```

---

## Phase 5: Mongoose Schemas (server/models/Log.js)
```javascript
const mongoose = require('mongoose');
const logSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  trackId: { type: String, required: true },
  duration: Number,
  date: Date,
  startTime: String,
  endTime: String,
  concepts: String,
  difficulty: Number,
  resources: String
});
module.exports = mongoose.model('Log', logSchema);
```

---

## Phase 6: Connecting the Frontend
In your React app:
1. **Install Axios**: `npm install axios`
2. **Create Client**: Create `src/services/api.js`:
   ```javascript
   import axios from 'axios';
   const api = axios.create({
     baseURL: 'http://localhost:5000',
     withCredentials: true
   });
   export default api;
   ```
3. **Fetch Data**: In `App.tsx`:
   ```javascript
   useEffect(() => {
     const fetchData = async () => {
       try {
         const response = await api.get('/api/logs');
         setLogs(response.data);
       } catch (err) {
         console.error("API Error:", err);
       }
     };
     fetchData();
   }, []);
   ```

## Final Step: Run It!
Terminal 1 (Backend): `cd server && node index.js`
Terminal 2 (Frontend): `npm run dev`
