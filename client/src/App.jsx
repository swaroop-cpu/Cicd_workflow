import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, CircularProgress } from '@mui/material';
import getDesignTokens from './theme';
import { loadUser } from './redux/slices/authSlice';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CourseListPage from './pages/CourseListPage';
import CourseDetailPage from './pages/CourseDetailPage';
import StudentDashboard from './pages/StudentDashboard';
import LearningPage from './pages/LearningPage';
import CertificatePage from './pages/CertificatePage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminCourseEditor from './pages/AdminCourseEditor';

// Simple Static Pages
const AboutPage = () => (
  <Box sx={{ p: 6, textAlign: 'center', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <h2>About SkillForge Academy</h2>
    <p style={{ maxWidth: 600, margin: '0 auto', color: '#666' }}>
      SkillForge Academy is a premier learning management solution built to master MERN, Python, DevOps, and more. 
      We offer interactive video tracking, progress saving, and verifiable certificates.
    </p>
  </Box>
);

const ContactPage = () => (
  <Box sx={{ p: 6, textAlign: 'center', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <h2>Contact Our Team</h2>
    <p style={{ color: '#666' }}>Email: support@skillforge.com | Phone: +1 (555) 019-2834</p>
    <p style={{ maxWidth: 500, margin: '10px auto 0 auto', color: '#888' }}>
      Feel free to reach out to us regarding course suggestions, instructor programs, or enterprise partnerships.
    </p>
  </Box>
);

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { darkMode } = useSelector((state) => state.ui);
  const { isLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  // Generate theme dynamically based on Redux state mode
  const theme = createTheme(getDesignTokens(darkMode ? 'dark' : 'light'));

  // Suppress default navbar on the full-screen interactive learning page
  const isLearningPage = location.pathname.startsWith('/learning');

  if (isLoading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: theme.palette.background.default }}>
          <CircularProgress color="primary" />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          background: theme.palette.background.default,
          color: theme.palette.text.primary,
          transition: 'background 0.3s, color 0.3s',
        }}
      >
        {!isLearningPage && <Navbar />}

        <Box sx={{ flexGrow: 1 }}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/courses" element={<CourseListPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Student routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning/:courseId"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <LearningPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificate/:certificateId"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <CertificatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/courses/new"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCourseEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/courses/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCourseEditor />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
