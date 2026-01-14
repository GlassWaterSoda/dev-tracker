
# DevMarathon Tracker: Backend Architecture & MERN Implementation

## 1. Mongoose Schemas

### User Schema (`models/User.js`)
```javascript
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  targetDate: { type: Date, default: () => new Date(Date.now() + 14 * 30 * 24 * 60 * 60 * 1000) },
  streakCount: { type: Number, default: 0 },
  lastLoggedAt: { type: Date }
}, { timestamps: true });
```

### Track Schema (`models/Track.js`)
```javascript
const trackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  color: { type: String, default: '#4F46E5' }
}, { timestamps: true });
```

### Log Schema (`models/Log.js`)
```javascript
const logSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trackId: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
  duration: { type: Number, required: true }, // Hours
  date: { type: Date, required: true },
  concepts: { type: String, required: true },
  difficulty: { type: Number, min: 1, max: 10 },
  resources: { type: String } // URL
}, { timestamps: true });
```

## 2. Implementation Steps

### Phase 1: Backend Setup
1. **Init:** `npm init`, install `express mongoose jsonwebtoken bcrypt cookie-parser cors dotenv`.
2. **Middleware:** Setup `auth.js` middleware to verify JWT from HttpOnly cookies.
3. **Auth Routes:** `POST /api/register`, `POST /api/login`, `POST /api/logout`.
4. **CRUD Routes:**
   - `GET /api/tracks` & `POST /api/tracks`
   - `GET /api/logs` (with date range query params)
   - `POST /api/logs`
   - `DELETE /api/logs/:id`

### Phase 2: Frontend Integration
1. **API Client:** Setup an Axios instance with `withCredentials: true`.
2. **Context:** Create an `AuthContext` to manage user sessions.
3. **Data Sync:** Implement React Query or simple `useEffect` hooks to fetch tracks/logs from the real API.
4. **Logic:** Migrate the LocalStorage logic in `App.tsx` to the API calls.

### Phase 3: Advanced Features
1. **AI Endpoint:** Create a `POST /api/report/generate` endpoint that uses the Google GenAI SDK to handle the "Saturday Report" logic on the server side to protect your API key.
2. **Streak Engine:** Create a background job (or update on log) to calculate the "Seinfeld Streak" accurately.
