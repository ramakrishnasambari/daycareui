import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import SchoolDashboard from './components/SchoolDashboard';
import ParentDashboard from './components/ParentDashboard';
import DaycareSelection from './components/DaycareSelection';
import BookingPage from './components/BookingPage';
import { AuthProvider, useAuth } from './context/AuthContext';

const theme = createTheme({
  palette: {
    primary: {
      main: '#038da9', // Primary Blue
    },
    secondary: {
      main: '#78b242', // Secondary Green
    },
    background: {
      default: '#FAF3E0', // Soft Beige
      paper: '#ffffff',
    },
    success: {
      main: '#78b242', // Green for success
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
  },
});

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  if (user?.role !== 'admin') {
    return <Navigate to="/" />;
  }
  return children;
}

function SchoolRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  if (user?.role !== 'school') {
    return <Navigate to="/" />;
  }
  return children;
}

function RedirectAuthenticatedUser({ children }) {
  const { isAuthenticated, user } = useAuth();
  
  // If user is logged in, redirect to appropriate dashboard
  if (isAuthenticated && user) {
    if (user.role === 'school') {
      return <Navigate to="/school" />;
    } else if (user.role === 'admin') {
      return <Navigate to="/admin" />;
    } else if (user.role === 'parent') {
      return <Navigate to="/parent" />;
    }
  }
  
  return children;
}

function AppContent() {
  const { checkAuthStatus, authChecked } = useAuth();

  useEffect(() => {
    // Check authentication status only once when component mounts
    const initAuth = async () => {
      try {
        await checkAuthStatus();
      } catch (error) {
        console.error('Error checking auth status:', error);
      }
    };
    initAuth();
  }, []); // Empty dependency array to run only once

  // Show loading spinner while checking authentication
  if (!authChecked) {
    return (
      <div style={{ 
        backgroundColor: '#FAF3E0', 
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
                            borderTop: '4px solid #6BCB77',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#666', margin: 0 }}>Loading...</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
              <div style={{ backgroundColor: '#FAF3E0', minHeight: '100vh' }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={
            <RedirectAuthenticatedUser>
              <DaycareSelection />
            </RedirectAuthenticatedUser>
          } />
          <Route path="/dashboard" element={
            <RedirectAuthenticatedUser>
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            </RedirectAuthenticatedUser>
          } />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          <Route path="/school" element={
            <SchoolRoute>
              <SchoolDashboard />
            </SchoolRoute>
          } />
          <Route path="/parent" element={
            <PrivateRoute>
              <ParentDashboard />
            </PrivateRoute>
          } />
          <Route path="/book-slot/:daycareId" element={
            <RedirectAuthenticatedUser>
              <PrivateRoute>
                <BookingPage />
              </PrivateRoute>
            </RedirectAuthenticatedUser>
          } />
          {/* Catch-all route - redirect to appropriate page based on user role */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
