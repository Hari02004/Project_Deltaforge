# Quick Reference - Key Code Snippets

## 1. How to Use AuthContext

```jsx
import { useAuth } from "../context/AuthContext";

function MyComponent() {
  const { isAuthenticated, user, login, logout, loading } = useAuth();

  // Use in your component
  if (loading) return <div>Loading...</div>;
  
  if (isAuthenticated) {
    return <div>Welcome {user.name}!</div>;
  }
  
  return <div>Please log in</div>;
}
```

---

## 2. The Three Main Pages

### PublicHome (`/`)
- **Who sees it:** Everyone
- **What shows:**
  - Login/Signup buttons (if not logged in)
  - "Go to Dashboard" button (if logged in)
  - Hero section
  - Features
  - "Get Started" button
- **Navigation:**
  - Get Started (not logged in) → `/register`
  - Get Started (logged in) → `/private-home`

### PrivateHome (`/private-home`)
- **Who sees it:** Only logged-in users
- **What shows:**
  - User greeting
  - Logout button
  - Quick access to Upload, Files
  - "Go to Dashboard" button → `/home`
- **Protected by:** ProtectedRoute

### Dashboard (`/home`)
- **Who sees it:** Only logged-in users
- **What shows:** Full app dashboard with sidebar
- **Protected by:** ProtectedRoute

---

## 3. Login Flow Code

**In login.jsx:**
```jsx
import { useAuth } from "../../context/AuthContext";

const handlesubmit = async (e) => {
  e.preventDefault();
  
  const response = await fetch('http://localhost:4000/login', {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(names)
  });
  
  const data = response.json();
  
  if (data.token) {
    // THIS IS THE KEY LINE - use context instead of localStorage
    login(data.token, data.user);
    
    // Then navigate based on role
    if (data.user.role === "admin") {
      navigate("/admindashboard");
    } else if (data.user.role === "authorized") {
      navigate("/userprofile");
    } else {
      // Regular students go to private home first
      navigate("/private-home");
    }
  }
};
```

---

## 4. Logout Flow

```jsx
const handleLogout = () => {
  logout(); // Clear everything
  navigate("/"); // Go to public home
};
```

---

## 5. Creating New Protected Components

```jsx
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./pages/login/register/protectedRoute";

// Option 1: Wrap the component
<Route path="/my-page" element={
  <ProtectedRoute>
    <MyProtectedComponent />
  </ProtectedRoute>
} />

// Option 2: Use hook inside component
function MyComponent() {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }
  
  return <div>Protected content</div>;
}
```

---

## 6. Check Authentication in JSX

```jsx
import { useAuth } from "../context/AuthContext";

function Navigation() {
  const { isAuthenticated, logout } = useAuth();
  
  return (
    <nav>
      {isAuthenticated ? (
        <button onClick={logout}>Logout</button>
      ) : (
        <>
          <a href="/login">Login</a>
          <a href="/register">Signup</a>
        </>
      )}
    </nav>
  );
}
```

---

## 7. ProtectedRoute How It Works

```jsx
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  // Show loading while checking auth
  if (loading) {
    return <div>Loading...</div>;
  }

  // Not authenticated? Go back to public home
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Render the protected component
  if (children) return children;
  return <Outlet />;
}
```

---

## 8. Route Configuration

In App.jsx:
```jsx
<BrowserRouter>
  <AuthProvider>  {/* IMPORTANT: Wrap routes with AuthProvider */}
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicHome />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Private Route */}
      <Route path="/private-home" element={
        <ProtectedRoute>
          <PrivateHome />
        </ProtectedRoute>
      } />

      {/* Other Protected Routes */}
      <Route path="/home" element={
        <ProtectedRoute>
          <HomePage />
        </ProtectedRoute>
      } />
    </Routes>
  </AuthProvider>
</BrowserRouter>
```

---

## 9. Get User Data Anywhere

```jsx
import { useAuth } from "../context/AuthContext";

function UserGreeting() {
  const { user } = useAuth();
  
  return <h1>Hello, {user?.name}!</h1>;
}
```

---

## 10. Common Patterns

### Check if user is logged in before navigating
```jsx
const { isAuthenticated } = useAuth();
const navigate = useNavigate();

const handleGetStarted = () => {
  if (isAuthenticated) {
    navigate("/private-home");
  } else {
    navigate("/register");
  }
};
```

### Show different content based on auth status
```jsx
const { isAuthenticated } = useAuth();

return (
  <>
    {isAuthenticated ? (
      <PrivateDashboard />
    ) : (
      <PublicLanding />
    )}
  </>
);
```

### Load user data after login
```jsx
useEffect(() => {
  loadProfile(); // Fetch from API
}, [isAuthenticated]);
```

---

## 11. localStorage Keys

The app uses these localStorage keys:
- `token` - JWT token for API requests
- `role` - User role (admin, authorized, student)

Both are set automatically by AuthContext.

---

## 12. Routes Summary

| Path | Component | Protected | Purpose |
|------|-----------|-----------|---------|
| `/` | PublicHome | ❌ | Landing page |
| `/login` | LoginPage | ❌ | Login form |
| `/register` | RegisterPage | ❌ | Signup form |
| `/private-home` | PrivateHome | ✅ | Post-login home |
| `/home` | HomePage | ✅ | Main dashboard |
| `/upload` | UploadPage | ✅ | Upload notes |
| `/files` | FilesPage | ✅ | View files |
| `/:id/ask` | AskPage | ✅ | Ask questions |
| `/:id/quiz` | QuizPage | ✅ | Take quiz |
| `/:id/summary` | SummaryPage | ✅ | View summary |

---

## 13. Debugging Tips

**Check if user is authenticated:**
```jsx
const { isAuthenticated, loading } = useAuth();
console.log("Authenticated:", isAuthenticated);
console.log("Loading:", loading);
console.log("Token:", localStorage.getItem("token"));
```

**Check what's in context:**
```jsx
const auth = useAuth();
console.log("Auth Context:", auth);
```

**Check navigation flow:**
- Add console.log in useEffect before navigate
- Check React Router DevTools
- Look at browser history

---

## 14. Styling

All CSS files are in the same folder as their components:
- `PublicHome.jsx` + `PublicHome.css` (in `src/pages/public/`)
- `PrivateHome.jsx` + `PrivateHome.css` (in `src/pages/private/`)

Colors used:
- Primary: `#3498db` (Blue)
- Secondary: `#2c3e50` (Dark)
- Success: `#27ae60` (Green)
- Error: `#e74c3c` (Red)

---

**Need more help?** Check the IMPLEMENTATION_GUIDE.md file!
