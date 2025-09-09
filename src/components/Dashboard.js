import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Divider,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  Paper,
} from '@mui/material';
import {
  School,
  Event,
  Person,
  Logout,
  Add,
  Search,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const quickActions = [
    {
      title: 'Find Daycare',
      description: 'Browse and select from available daycare centers',
      icon: <Search sx={{ fontSize: { xs: 32, md: 40 }, color: 'primary.main' }} />,
      action: () => navigate('/'),
      color: '#e3f2fd',
    },
    {
      title: 'Book a Slot',
      description: 'Reserve a spot for your child',
      icon: <Add sx={{ fontSize: { xs: 32, md: 40 }, color: 'secondary.main' }} />,
      action: () => navigate('/'),
      color: '#fff3e0',
    },
    {
      title: 'My Bookings',
      description: 'View and manage your current bookings',
      icon: <Event sx={{ fontSize: { xs: 32, md: 40 }, color: 'success.main' }} />,
      action: () => navigate('/'),
      color: '#e8f5e8',
    },
  ];

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: 'white', color: 'text.primary' }}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <School sx={{ fontSize: 32, color: 'primary.main', mr: 1 }} />
            <Typography variant="h6" component="h1" color="primary" fontWeight="bold">
              DayCare Connect
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: { xs: 28, md: 32 }, height: { xs: 28, md: 32 } }}>
                <Person />
              </Avatar>
              <Typography variant="body2" fontWeight="medium" sx={{ display: { xs: 'none', sm: 'block' } }}>
                {user?.name || 'Parent'}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{ borderRadius: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              {isMobile ? 'Logout' : 'Logout'}
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* Quick Actions */}
        <Typography variant="h5" gutterBottom fontWeight="600" sx={{ mb: 3, fontSize: { xs: '1.5rem', md: '2rem' } }}>
          Quick Actions
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {quickActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  borderRadius: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 3 }, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>
                    {action.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom fontWeight="600" sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                    {action.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', md: '1rem' } }}>
                    {action.description}
                  </Typography>
                </CardContent>
                <Divider />
                <CardActions sx={{ p: { xs: 2, md: 2 }, justifyContent: 'center' }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={action.action}
                    sx={{ borderRadius: 2 }}
                  >
                    Get Started
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Recent Activity */}
        <Paper elevation={2} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3 }}>
          <Typography variant="h6" gutterBottom fontWeight="600" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
            Recent Activity
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', md: '1rem' } }}>
            No recent bookings. Start by finding a daycare center that fits your needs!
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Dashboard;
