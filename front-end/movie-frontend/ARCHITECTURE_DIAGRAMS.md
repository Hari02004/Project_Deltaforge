# Architecture & Flow Diagrams

## 1. Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      App.jsx                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ <BrowserRouter>                                      │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │ <AuthProvider>  ← Global Auth State             │ │   │
│  │  │  ┌──────────────────────────────────────────┐  │ │   │
│  │  │  │ <Routes>                                  │  │ │   │
│  │  │  │  ├─ / → PublicHome                       │  │ │   │
│  │  │  │  ├─ /login → LoginPage                   │  │ │   │
│  │  │  │  ├─ /register → RegisterPage             │  │ │   │
│  │  │  │  ├─ /private-home → PrivateHome [PROTECTED]       │ │   │
│  │  │  │  ├─ /home → HomePage [PROTECTED]        │  │ │   │
│  │  │  │  ├─ /upload → UploadPage [PROTECTED]    │  │ │   │
│  │  │  │  ├─ /files → FilesPage [PROTECTED]      │  │ │   │
│  │  │  │  └─ ... other routes [PROTECTED]        │  │ │   │
│  │  │  └──────────────────────────────────────────┘  │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. AuthContext Data Flow

```
┌─────────────────────────────────────────────────────┐
│           AuthContext (src/context/)                │
├─────────────────────────────────────────────────────┤
│                                                     │
│  State:                                            │
│  • isAuthenticated: boolean                        │
│  • user: { name, email, role, ... }              │
│  • loading: boolean                               │
│                                                     │
│  Methods:                                          │
│  • login(token, userData)                         │
│  • logout()                                        │
│                                                     │
│  Storage:                                          │
│  • localStorage.token                            │
│  • localStorage.role                             │
│                                                     │
└─────────────────────────────────────────────────────┘
         ↓ Provides via Provider
         │
    ┌────┴────┬────────┬─────────┐
    ↓         ↓        ↓         ↓
 PublicHome  Login  Register  PrivateHome
              ↓
            All Components via useAuth()
```

---

## 3. Login & Authentication Flow

```
User Action: Click Login Button on PublicHome
    ↓
Navigate to /login
    ↓
LoginPage renders
    ↓
User fills email & password
    ↓
User clicks "Login" button
    ↓
handlesubmit() called
    ├─ e.preventDefault()
    └─ POST /login with credentials
        ↓
    Backend validates
        ├─ Valid → Returns { token, user }
        └─ Invalid → Returns error message
        ↓
    if (data.token) {
        ├─ call login(data.token, data.user)
        │  from AuthContext
        │  ├─ localStorage.setItem("token", token)
        │  ├─ localStorage.setItem("role", user.role)
        │  ├─ setIsAuthenticated(true)
        │  └─ setUser(userData)
        │
        └─ Navigate based on role:
           ├─ role === "admin" → /admindashboard
           ├─ role === "authorized" → /userprofile
           └─ else → /private-home
    }
    else {
        └─ Show error message to user
    }
```

---

## 4. "Get Started" Button Logic

```
User on PublicHome clicks "Get Started"
    ↓
handleGetStarted() called
    ├─ Check: isAuthenticated = useAuth().isAuthenticated
    │
    ├─ if (isAuthenticated === true)
    │  └─ navigate("/private-home")
    │
    └─ else (isAuthenticated === false)
       └─ navigate("/register")
```

---

## 5. Protected Route Flow

```
User tries to visit protected route (e.g., /home)
    ↓
<ProtectedRoute> component loads
    ├─ const { isAuthenticated, loading } = useAuth()
    │
    ├─ if (loading) {
    │  └─ return <div>Loading...</div>
    │
    ├─ if (!isAuthenticated) {
    │  └─ return <Navigate to="/" />  ← Redirect to public home
    │
    └─ if (isAuthenticated) {
       └─ return children ← Render protected component
```

---

## 6. Complete User Session Journey

```
START: User on Public Internet
    ↓
Visit Website (http://localhost:5173/)
    ↓
Redirects to / (PublicHome)
    ├─ Check: localStorage.token exists?
    │  ├─ YES → AuthContext: isAuthenticated = true
    │  └─ NO → AuthContext: isAuthenticated = false
    ├─ If logged in: show "Go to Dashboard" button
    └─ If not logged in: show "Login" & "Signup" buttons
    ↓
User clicks "Get Started"
    ├─ If logged in → /private-home
    └─ If not logged in → /register
    ↓
    ┌─────────────────────────┐
    │ NOT LOGGED IN PATH      │
    │ User clicks Signup      │
    ├─────────────────────────┤
    │ /register               │
    │ ↓                       │
    │ Fill form              │
    │ ↓                       │
    │ POST /register         │
    │ ↓                       │
    │ Account created        │
    │ ↓                       │
    │ Navigate to /login     │
    │ (or auto-login)        │
    │ ↓                       │
    └─────────────────────────┘
                ↓
    ┌─────────────────────────┐
    │ LOGIN PATH              │
    ├─────────────────────────┤
    │ /login                  │
    │ ↓                       │
    │ Fill email & password   │
    │ ↓                       │
    │ Click Login             │
    │ ↓                       │
    │ POST /login             │
    │ ↓                       │
    │ Receive token           │
    │ ↓                       │
    │ login() called          │
    │ ├─ localStorage updated │
    │ └─ state updated        │
    │ ↓                       │
    │ Navigate based on role  │
    │ └─ /private-home        │
    └─────────────────────────┘
                ↓
    ┌─────────────────────────┐
    │ PRIVATE HOME            │
    ├─────────────────────────┤
    │ /private-home           │
    │ ✓ Only if logged in     │
    │ ✓ Shows user greeting   │
    │ ✓ Logout button         │
    │ ✓ Quick access buttons  │
    │ ↓                       │
    │ Click "Dashboard"       │
    │ ↓                       │
    │ /home                   │
    │ ├─ Upload notes         │
    │ ├─ View files           │
    │ ├─ Ask questions        │
    │ ├─ Take quiz            │
    │ └─ View summary         │
    │ ↓                       │
    │ Click Logout            │
    │ ↓                       │
    │ logout() called         │
    │ ├─ localStorage cleared │
    │ └─ state cleared        │
    │ ↓                       │
    │ Navigate to /           │
    └─────────────────────────┘
                ↓
    Back to PublicHome (/
)
    ↓
END: User logged out, can login again
```

---

## 7. Component Hierarchy

```
App
└── AuthProvider
    └── BrowserRouter
        └── Routes
            ├── / (PublicHome)
            │   └── Uses: isAuthenticated from useAuth()
            │
            ├── /login (LoginPage)
            │   └── Uses: login() from useAuth()
            │
            ├── /register (RegisterPage)
            │
            ├── /private-home (ProtectedRoute → PrivateHome)
            │   ├── Uses: isAuthenticated, user, logout
            │   └── Protected: redirects to / if not authenticated
            │
            ├── /home (ProtectedRoute → HomePage)
            │   ├── Uses: user data
            │   └── Protected: redirects to / if not authenticated
            │
            ├── /upload (ProtectedRoute → UploadPage)
            │   └── Protected
            │
            ├── /files (ProtectedRoute → FilesPage)
            │   └── Protected
            │
            ├── /:id/* (ProtectedRoute → SidebarLayout)
            │   ├── /ask (AskPage)
            │   ├── /quiz (QuizPage)
            │   └── /summary (SummaryPage)
            │
            └── ... other routes
```

---

## 8. API Integration Points

```
┌─────────────────────────────────────┐
│         Frontend (React)             │
├─────────────────────────────────────┤
│                                     │
│  Login Page                         │
│  ├─ POST /login                     │
│  │  ├─ Request: { email, password } │
│  │  └─ Response: { token, user }    │
│  │                                  │
│  Private Home / HomePage            │
│  ├─ GET /user/profile               │
│  │  ├─ Header: Authorization token  │
│  │  └─ Response: { user }           │
│  │                                  │
│  ├─ GET /files                      │
│  │  ├─ Header: Authorization token  │
│  │  └─ Response: files array        │
│  │                                  │
│  Upload Page                        │
│  ├─ POST /upload                    │
│  │  └─ Multipart form data          │
│  │                                  │
│  └─ Other pages...                  │
│                                     │
└────────────┬────────────────────────┘
             │ HTTP Requests
             ↓
┌─────────────────────────────────────┐
│        Backend (Node.js)            │
├─────────────────────────────────────┤
│ Port: 4000                          │
│ Routes:                             │
│ ├─ POST /login                      │
│ ├─ POST /register                   │
│ ├─ GET /user/profile                │
│ ├─ GET /files                       │
│ ├─ POST /upload                     │
│ └─ ... other routes                 │
└─────────────────────────────────────┘
```

---

## 9. State Management Flow

```
User Login
    ↓
localStorage.setItem("token", data.token)
    ↓
AuthContext.login() called
    ├─ setIsAuthenticated(true)
    ├─ setUser(userData)
    └─ localStorage also updated
    ↓
Components using useAuth() re-render
    ├─ PublicHome updates buttons
    ├─ ProtectedRoute allows access
    ├─ PrivateHome shows user data
    └─ All components see new state
```

---

## 10. Conditional Rendering Examples

```jsx
// PublicHome - show different buttons
const { isAuthenticated } = useAuth();

{isAuthenticated ? (
  <button onClick={() => navigate("/private-home")}>
    Go to Dashboard
  </button>
) : (
  <>
    <button onClick={() => navigate("/login")}>Login</button>
    <button onClick={() => navigate("/register")}>Signup</button>
  </>
)}

// ProtectedRoute - protect pages
const { isAuthenticated } = useAuth();

if (!isAuthenticated) {
  return <Navigate to="/" />;
}

// PrivateHome - show user info
const { user, logout } = useAuth();

<h1>Welcome, {user?.name}!</h1>
<button onClick={logout}>Logout</button>
```

---

## 11. Error Handling Flow

```
User submits login form
    ↓
POST /login request
    ├─ Network Error
    │  ├─ Catch block triggered
    │  └─ Show: "Login failed. Please try again."
    │
    ├─ 401 Unauthorized (wrong password)
    │  ├─ Response: { message: "Invalid credentials" }
    │  └─ Show: data.message to user
    │
    └─ 200 OK (success)
       ├─ Response: { token, user }
       ├─ login() called
       └─ Navigate to appropriate page
```

---

## 12. Page Load Sequence

```
1. Browser loads http://localhost:5173/

2. App.jsx renders
   └─ AuthProvider mounts
      ├─ useEffect checks localStorage
      ├─ If token exists: setIsAuthenticated(true)
      └─ If no token: setIsAuthenticated(false)

3. BrowserRouter renders based on URL

4. If URL is /:
   └─ PublicHome renders
      └─ Uses isAuthenticated to show buttons

5. If URL is /private-home (protected):
   └─ ProtectedRoute checks authentication
      ├─ If authenticated: PrivateHome renders
      └─ If not: Redirect to /

6. Page displays and is interactive
```

---

## 13. Token & Session Management

```
Login Success:
├─ Token received from API
├─ Token stored in localStorage
├─ Token stored in React state
└─ Token sent with every API request

During Session:
├─ LocalStorage persists across page refresh
├─ AuthContext state persists during navigation
└─ Token sent as: Authorization: Bearer {token}

Logout:
├─ localStorage.removeItem("token")
├─ localStorage.removeItem("role")
├─ setIsAuthenticated(false)
├─ setUser(null)
└─ Navigate to public home

Page Refresh:
├─ App.jsx loads
├─ AuthContext useEffect runs
├─ Checks localStorage.token
├─ If exists: setIsAuthenticated(true)
└─ Session restored
```

---

## 14. Feature Access Control

```
                  Public Access   Private Access
                  (Not Logged In) (Logged In)
┌─────────────────┬──────────────┬──────────────┐
│ Page/Feature    │ Can Access?  │ Can Access?  │
├─────────────────┼──────────────┼──────────────┤
│ /               │ ✅ Yes       │ ✅ Yes       │
│ /login          │ ✅ Yes       │ ✅ Yes       │
│ /register       │ ✅ Yes       │ ✅ Yes       │
│ /private-home   │ ❌ Redirect  │ ✅ Yes       │
│ /home           │ ❌ Redirect  │ ✅ Yes       │
│ /upload         │ ❌ Redirect  │ ✅ Yes       │
│ /files          │ ❌ Redirect  │ ✅ Yes       │
│ /ask            │ ❌ Redirect  │ ✅ Yes       │
│ /quiz           │ ❌ Redirect  │ ✅ Yes       │
│ /summary        │ ❌ Redirect  │ ✅ Yes       │
└─────────────────┴──────────────┴──────────────┘

Redirect Destination:
└─ All protected routes → / (PublicHome)
```

---

## 15. Quick Reference Visual

```
┌────────────────────────────────────────────────────┐
│            Student Notes App Flow                   │
├────────────────────────────────────────────────────┤
│                                                    │
│  START → PublicHome (/)                           │
│  │                                                │
│  ├─ Get Started (Logged Out) → Signup             │
│  │                        → Login                 │
│  │                        → PrivateHome           │
│  │                        → Dashboard             │
│  │                        → Features              │
│  │                        → Logout → Start        │
│  │                                                │
│  ├─ Get Started (Logged In) → PrivateHome         │
│  │                         → Dashboard            │
│  │                         → Features             │
│  │                         → Logout → Start       │
│  │                                                │
│  └─ Protected Routes (No Token) → Redirect to /   │
│                                                    │
│  AuthContext manages:                            │
│  ├─ isAuthenticated boolean                       │
│  ├─ user object                                   │
│  ├─ login() function                              │
│  └─ logout() function                             │
│                                                    │
│  Every component has access via useAuth()        │
│                                                    │
└────────────────────────────────────────────────────┘
```

---

These diagrams cover all major flows and interactions in your Student Notes App!
