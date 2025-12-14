import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Auth Pages
import LoginPage from "./pages/login/login";
import RegisterPage from "./pages/login/register/RegisterPage";
import ProtectedRoute from "./pages/login/register/protectedRoute";

// Public Pages
import PublicHome from "./pages/public/PublicHome";
import PrivateHome from "./pages/private/PrivateHome";

// Protected Pages
import HomePage from "./Rag/home/HomePage";
import UploadPage from "./Rag/uploadpage/UploadPage";
import FilesPage from "./Rag/files/FilesPage";
import AskPage from "./Rag/askpage/AskPage";
import SummaryPage from "./Rag/summary/SummaryPage";
import QuizPage from "./Rag/quiz/QuizPage";

// Other Pages
import User from "./pages/login/home/user";
import AdminProtected from "./pages/login/register/AdminProtected"
import Admindashboard from "./pages/login/Admindashboard";
import Thankyou from "./pages/login/home/Thankyou";
import Userprofile from "./pages/login/studentdetails/userProfile";
import Verifyauthorised from "./pages/login/register/Verifyauthorised"
import SidebarLayout from "./pages/login/register/Sidebarprotected";

function App(){
    return(
        <>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicHome />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Private Routes (Protected) */}
              <Route path="/private-home" element={
                <ProtectedRoute>
                  <PrivateHome />
                </ProtectedRoute>
              } />

              {/* Main Dashboard & Features */}
              <Route path="/home" element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              } />
              
              <Route path="/upload" element={
                <ProtectedRoute>
                  <UploadPage />
                </ProtectedRoute>
              } />
              
              <Route path="/files" element={
                <ProtectedRoute>
                  <FilesPage />
                </ProtectedRoute>
              } />

              {/* Sidebar Layout Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/:id" element={<SidebarLayout />}>
                  <Route path="ask" element={<AskPage />} />
                  <Route path="quiz" element={<QuizPage />} />
                  <Route path="summary" element={<SummaryPage />} />
                </Route>
              </Route>

              {/* Other Existing Routes */}
              <Route path="/user" element={
                <ProtectedRoute>
                  <User />
                </ProtectedRoute>
              } />

              <Route path="/admindashboard" element={
                <AdminProtected>
                  <Admindashboard />
                </AdminProtected>
              } />

              <Route path="/thankyou" element={
                <ProtectedRoute>
                  <Thankyou />
                </ProtectedRoute>
              } />

              <Route path="/userprofile" element={
                <Verifyauthorised>
                  <Userprofile />
                </Verifyauthorised>
              } />

              {/* Catch-all - Redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
        </>
    )
}

export default App;