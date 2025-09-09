import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Visibility, VisibilityOff, School, ArrowBack } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [formData, setFormData] = useState({
    password: '',
    phone: '',
    confirmPassword: '',
    role: 'parent',
    loginIdentifier: '', // For login: can be email or mobile
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { login, register, loading, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Handle redirection after successful authentication
  useEffect(() => {
    if (isAuthenticated && user) {
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        // Redirect based on user role
        if (user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else if (user.role === 'school') {
          navigate('/school', { replace: true });
        } else if (user.role === 'parent') {
          navigate('/parent', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      }
    }
  }, [isAuthenticated, user, navigate, location.state?.from?.pathname]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear errors when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (mode === 'login') {
        // Validate login identifier (email or mobile)
        if (!formData.loginIdentifier) {
          setError('Please enter your email or mobile number');
          return;
        }
        
        // Check if it's an email or mobile number
        const isEmail = formData.loginIdentifier.includes('@');
        if (isEmail) {
          // Validate email format
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(formData.loginIdentifier)) {
            setError('Please enter a valid email address');
            return;
          }
        } else {
          // Validate mobile number
          if (formData.loginIdentifier.length < 10) {
            setError('Please enter a valid mobile number (minimum 10 digits)');
            return;
          }
        }
        
        await login(formData.loginIdentifier, formData.password);
      } else {
        // Registration mode
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return;
        }
        
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          return;
        }

        // Validate mobile number for registration
        if (!formData.phone || formData.phone.length < 10) {
          setError('Please enter a valid mobile number (minimum 10 digits)');
          return;
        }

        await register({
          phone: formData.phone,
          role: formData.role,
          password: formData.password,
        });
        
        setSuccess('Registration successful! You are now logged in.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    }
  };

  const handleModeChange = (event, newMode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
    setFormData({
      password: '',
      phone: '',
      confirmPassword: '',
      role: 'parent', // Fixed to parent only
      loginIdentifier: '',
    });
  };

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: 'white', color: 'text.primary' }}>
        <Toolbar>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ mr: 2, color: 'text.primary' }}
          >
            Back
          </Button>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <School sx={{ fontSize: 32, color: 'primary.main', mr: 1 }} />
            <Typography variant="h6" component="h1" color="primary" fontWeight="bold">
              DayCare Connect
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          minHeight: 'calc(100vh - 64px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 2,
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={3}
            sx={{
              padding: { xs: 3, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              borderRadius: 3,
            }}
          >
            <Typography variant="h5" component="h2" gutterBottom color="primary" fontWeight="600">
              {mode === 'login' ? 'Welcome Back' : 'Create Parent Account'}
            </Typography>
            
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
              {mode === 'login' 
                ? 'Sign in with your username (email or mobile) and password to manage your child\'s daycare bookings'
                : 'Create a parent account with just your mobile number and password'
              }
            </Typography>

            {/* Mode Tabs */}
            <Box sx={{ width: '100%', mb: 3 }}>
              <Tabs 
                value={mode} 
                onChange={handleModeChange} 
                centered
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                  }
                }}
              >
                <Tab label="Sign In" value="login" />
                <Tab label="Register" value="register" />
              </Tabs>
            </Box>

            {error && (
              <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
                {success}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
              {mode === 'register' && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="phone"
                  label="Mobile Number"
                  name="phone"
                  autoComplete="tel"
                  autoFocus
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  sx={{ mb: 2 }}
                />
              )}

              {mode === 'login' && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="loginIdentifier"
                  label="Username (Email or Mobile)"
                  name="loginIdentifier"
                  autoComplete="username"
                  autoFocus
                  value={formData.loginIdentifier}
                  onChange={(e) => handleInputChange('loginIdentifier', e.target.value)}
                  placeholder="Enter your email or mobile number"
                  sx={{ mb: 2 }}
                />
              )}
              
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: mode === 'register' ? 2 : 3 }}
              />

              {mode === 'register' && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle confirm password visibility"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mb: 3 }}
                />
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                {loading 
                  ? (mode === 'login' ? 'Signing In...' : 'Creating Account...') 
                  : (mode === 'login' ? 'Sign In' : 'Create Account')
                }
              </Button>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {mode === 'login' 
                  ? 'Sign in with your username (email or mobile) and password'
                  : 'Create your parent account with mobile number and password'
                }
              </Typography>
            </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default LoginPage;
