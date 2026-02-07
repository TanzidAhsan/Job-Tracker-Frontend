# Job Tracker Frontend

A modern React frontend for Smart Internship & Job Application Tracker with support for Applicants, Job Providers, and Admins.

## 🎨 Features

### UI/UX
- ✨ Modern, responsive design
- 🌙 Dark mode support
- 📱 Mobile-friendly
- ⚡ Smooth animations and transitions
- 🎯 Intuitive user interface

### Functionality
- 🔐 Secure authentication with JWT
- 👤 Role-based dashboards
- 📊 Interactive statistics
- 🔍 Advanced search and filtering
- 📥 CSV export
- 🔔 Real-time status updates

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
REACT_APP_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
npm start
```

App will open at: `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── api/
│   ├── api.js                # Axios instance & interceptors
│   └── auth.api.js           # API endpoint functions
├── components/
│   ├── StatCard.js           # Statistics card component
│   ├── ApplicationList.js    # Application list display
│   ├── PrivateRoute.js       # Protected route component
│   └── Navbar.js             # Navigation bar
├── context/
│   └── AuthContext.js        # Authentication context & hooks
├── pages/
│   ├── Login.js              # Login page
│   ├── Register.js           # Registration page
│   ├── Dashboard.js          # Applicant dashboard
│   ├── ProviderDashboard.js  # Provider dashboard
│   ├── AdminDashboard.js     # Admin dashboard
│   ├── AddApplication.js     # Apply for job
│   └── CreateJob.js          # Post new job
├── styles/
│   ├── index.css             # Global styles
│   ├── auth.css              # Authentication pages
│   ├── dashboard.css         # Dashboard layouts
│   ├── components.css        # Component styles
│   └── form.css              # Form styles
├── App.js                    # Main app component & routing
└── index.js                  # React entry point
```

## 🔐 Authentication

The app uses JWT tokens for authentication:

1. User registers/logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. Token included in all API requests
5. Protected routes checked before rendering

### Authentication Flow
```
User Input → Login/Register → Backend Auth → Token Returned
→ Token Stored → Token Added to Headers → Protected Routes Accessible
```

## 🎯 Page Flow

### For Applicants
```
Login/Register → Dashboard 
  → View Statistics & Applications
  → Add Application
  → Filter/Search Applications
  → Export to CSV
```

### For Providers
```
Login/Register → Setup Company Profile → Dashboard
  → View Posted Jobs
  → View Applicants
  → Create New Job
  → Update Applicant Status
  → View Statistics
```

### For Admins
```
Login → Admin Dashboard
  → View All Users
  → Manage User Status
  → Verify Providers
  → View Platform Statistics
  → Moderate Jobs
```

## 🎨 Styling System

### Color Scheme
- Primary: `#667eea` (Blue)
- Secondary: `#764ba2` (Purple)
- Success: `#27ae60` (Green)
- Warning: `#f39c12` (Orange)
- Danger: `#e74c3c` (Red)
- Neutral: `#95a5a6` (Gray)

### Dark Mode
- Automatically detects user preference
- Can be toggled manually
- Preference saved to localStorage
- All components responsive to dark mode

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 📱 API Endpoints Used

### Authentication
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `PUT /auth/profile`

### Applications
- `POST /applications`
- `GET /applications`
- `GET /applications/:id`
- `PUT /applications/:id/status`
- `DELETE /applications/:id`
- `GET /applications/stats/user`

### Jobs
- `GET /jobs`
- `GET /jobs/:id`
- `POST /jobs`
- `GET /jobs/provider/jobs`
- `PUT /jobs/:id`
- `DELETE /jobs/:id`

### Provider
- `POST /provider/profile`
- `GET /provider/profile`
- `PUT /provider/profile`
- `GET /provider/applicants`
- `GET /provider/stats`

### Admin
- `GET /admin/users`
- `PUT /admin/users/:userId/status`
- `GET /admin/stats`
- `GET /admin/providers`
- `PUT /admin/providers/:providerId/verify`
- `GET /admin/jobs`
- `PUT /admin/jobs/:jobId/deactivate`

## 🌙 Dark Mode Implementation

```javascript
// Toggle dark mode
setDarkMode(!darkMode);

// Save to localStorage
localStorage.setItem('darkMode', darkMode);

// Apply to body
document.body.className = darkMode ? 'dark-mode' : 'light-mode';
```

## 📊 State Management

Using React Context API with custom hooks:

```javascript
// useAuth hook
const { user, token, isAuthenticated, login, logout } = useAuth();

// Login
await login(email, password);

// Logout
logout();
```

## 🔄 Data Flow

```
Component 
  → useAuth hook
  → AuthContext 
  → API call (api.js)
  → Axios instance with token
  → Backend API
  → Response handling
  → State update
  → Re-render
```

## 🧩 Component Structure

### StatCard
```javascript
<StatCard 
  title="Total Applied"
  value={10}
  color="#3498db"
/>
```

### ApplicationList
```javascript
<ApplicationList 
  applications={[...]}
/>
```

### PrivateRoute
```javascript
<Route
  path="/dashboard"
  element={
    <PrivateRoute>
      <Dashboard />
    </PrivateRoute>
  }
/>
```

## 📦 Dependencies

Main dependencies:
- **react** - UI library
- **react-router-dom** - Routing
- **axios** - HTTP client
- **react-icons** - Icon library

## 🚀 Build & Deployment

Build for production:
```bash
npm run build
```

Deploy to Vercel, Netlify, or any static host:
```bash
# Vercel
vercel deploy

# Netlify
netlify deploy --prod
```

## 🧪 Local Development

1. Ensure backend is running on `http://localhost:5000`
2. Frontend runs on `http://localhost:3000`
3. CORS is configured on backend to allow frontend requests

## 🐛 Debugging

Enable React Developer Tools:
- Install React Developer Tools browser extension
- Inspect component state and props
- Check network requests in DevTools

## 📝 Common Issues

### CORS Error
- Ensure backend has CORS enabled
- Check API_URL in .env matches backend URL

### Token Expiration
- Tokens expire after 7 days
- User needs to login again
- Implement token refresh for better UX

### Dark Mode Not Persisting
- Check if localStorage is enabled
- Clear browser cache and try again

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [React Router](https://reactrouter.com)
- [Axios](https://axios-http.com)
- [CSS Grid & Flexbox](https://web.dev/learn/css)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License

## 🆘 Support

For issues and questions, please open an issue in the repository.

---

For backend setup, see [../job-tracker-backend/README.md](../job-tracker-backend/README.md)
