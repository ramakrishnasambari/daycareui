import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Paper,
  Divider,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  Fab,
} from '@mui/material';
import {
  Search,
  School,
  Login,
  Add,
  Logout,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { daycareAPI } from '../utils/api';

const DaycareSelection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [daycares, setDaycares] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Fetch daycares from API
  useEffect(() => {
    const fetchDaycares = async () => {
      try {
        setLoading(true);
        console.log('Fetching daycares from API...');
        
        // Don't fetch if authenticated user is logged in (they will be redirected)
        if (isAuthenticated && user) {
          console.log('Authenticated user logged in, skipping API call');
          setLoading(false);
          return;
        }
        
        // Fetch schools from public API
        const data = await daycareAPI.getAll();
        console.log('Schools fetched successfully from API:', data);
        setDaycares(data);
      } catch (error) {
        console.error('Error in fetchDaycares:', error);
        setDaycares([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDaycares();
  }, [isAuthenticated, user]);

  // Filter daycares based on search term
  const filteredDaycares = daycares.filter(daycare =>
    daycare.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    daycare.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    daycare.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Debug logging
  console.log('Current daycares state:', daycares);
  console.log('Filtered daycares:', filteredDaycares);
  console.log('Loading state:', loading);

  const handleBookSlot = (daycareId) => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate(`/book-slot/${daycareId}`);
    }
  };

  return (
    <Box sx={{ backgroundColor: '#FAF3E0', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#78b242', color: 'white' }}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <School sx={{ fontSize: 32, color: 'white', mr: 1 }} />
            <Typography variant="h6" component="h1" color="white" fontWeight="bold">
              DayCare Connect
            </Typography>
          </Box>
          
          {isAuthenticated ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ bgcolor: 'white', color: '#78b242', width: 32, height: 32, fontSize: '0.875rem' }}>
                  {user?.name?.charAt(0) || 'U'}
                </Avatar>
                <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, color: 'white' }}>
                  {user?.name || 'User'}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<Logout />}
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                sx={{ 
                  borderRadius: 2, 
                  color: 'white', 
                  borderColor: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  }
                }}
                size={isMobile ? 'small' : 'medium'}
              >
                Logout
              </Button>
            </Box>
          ) : (
            <Button
              variant="outlined"
              startIcon={<Login />}
              onClick={() => navigate('/login')}
              sx={{ 
                borderRadius: 2, 
                color: 'white', 
                borderColor: 'white',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              {isMobile ? 'Login' : 'Sign In'}
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* Hero Section */}
        <Paper 
          elevation={2} 
          sx={{ 
            p: { xs: 3, md: 4 }, 
            mb: 4, 
            borderRadius: 3,
            background: 'rgb(3, 141, 169)',
            color: 'white',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {/* Animated Background Elements */}
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 1
          }}>
            {/* Falling Balloons */}
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              left: '10%',
              animation: 'fallingBalloon 8s linear infinite',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              right: '20%',
              animation: 'fallingBalloon 10s linear infinite 2s',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              left: '60%',
              animation: 'fallingBalloon 12s linear infinite 4s',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              right: '50%',
              animation: 'fallingBalloon 9s linear infinite 1s',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              left: '80%',
              animation: 'fallingBalloon 11s linear infinite 3s',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            <Box sx={{
              position: 'absolute',
              top: '-30px',
              right: '10%',
              animation: 'fallingBalloon 7s linear infinite 5s',
              '@keyframes fallingBalloon': {
                '0%': { transform: 'translateY(-30px) rotate(0deg)', opacity: 0 },
                '10%': { opacity: 1 },
                '90%': { opacity: 1 },
                '100%': { transform: 'translateY(400px) rotate(360deg)', opacity: 0 }
              }
            }}>
              🎈
            </Box>
            
            {/* Cartoon Animals on Right Side */}
            {/* Lion */}
            <Box sx={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              fontSize: '80px',
              opacity: 0.6,
              transform: 'rotate(-15deg)',
              zIndex: 1
            }}>
              🦁
            </Box>
            
            {/* Cat */}
            <Box sx={{
              position: 'absolute',
              top: '120px',
              right: '40px',
              fontSize: '60px',
              opacity: 0.5,
              transform: 'rotate(10deg)',
              zIndex: 1
            }}>
              🐱
            </Box>
            
            {/* Elephant */}
            <Box sx={{
              position: 'absolute',
              bottom: '20px',
              right: '30px',
              fontSize: '100px',
              opacity: 0.4,
              transform: 'rotate(-5deg)',
              zIndex: 1
            }}>
              🐘
            </Box>
          </Box>

          <Grid container spacing={3} alignItems="center" sx={{ position: 'relative', zIndex: 2 }}>
            {/* Left Side - Features */}
            <Grid item xs={12} md={8}>
              <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                Find the Perfect Daycare for Your Child
              </Typography>
              <Typography variant="h6" sx={{ mb: 3, opacity: 0.9 }}>
                Discover trusted daycare centers in your area
              </Typography>
              
              {/* Features List */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: 'white',
                    flexShrink: 0
                  }} />
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    🎨 <strong>Engaging Activities:</strong> Creative arts, educational games, and fun learning experiences
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: 'white',
                    flexShrink: 0
                  }} />
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    ❤️ <strong>Loving Care:</strong> Experienced caregivers providing nurturing and safe environment
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: 'white',
                    flexShrink: 0
                  }} />
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    📹 <strong>Live Video Monitoring:</strong> Stay connected with real-time video feeds for peace of mind
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: 'white',
                    flexShrink: 0
                  }} />
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    🏆 <strong>Quality Standards:</strong> Licensed facilities with certified staff and safety protocols
                  </Typography>
                </Box>
              </Box>
            </Grid>
            
            {/* Right Side - Book Slot Button */}
            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Add />}
                  onClick={() => handleBookSlot(1)}
                  sx={{
                    borderRadius: 3,
                    px: 4,
                    py: 2,
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    backgroundColor: 'white',
                    color: 'rgb(3, 141, 169)',
                    minWidth: 200,
                    '&:hover': {
                      backgroundColor: '#f5f5f5',
                      transform: 'translateY(-2px)',
                      boxShadow: 4,
                    },
                    transition: 'all 0.3s ease-in-out',
                  }}
                >
                  Book a Slot Now
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Search Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom fontWeight="600">
            Search Daycare Centers
          </Typography>
          <TextField
            fullWidth
            placeholder="Search by name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: { xs: '100%', md: 500 } }}
          />
        </Box>

        {/* Results */}
        <Typography variant="h6" gutterBottom fontWeight="600" sx={{ mb: 3 }}>
          Available Daycare Centers ({filteredDaycares.length})
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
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
              <p style={{ color: '#666', margin: 0 }}>Loading daycares...</p>
            </div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </Box>
                                   ) : (
            <Grid 
              container 
              spacing={3} 
              sx={{ 
                width: '100%',
                '& .MuiGrid-item': {
                  display: 'flex',
                }
              }}
            >
              {filteredDaycares.map((daycare) => (
                                 <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={daycare._id} sx={{ display: 'flex', height: 400, width: 350 }}>
                                   <Card 
                    sx={{ 
                      height: 400,
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 3,
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                                       <Box
                      sx={{
                        height: 120,
                        backgroundImage: `url(${daycare.display_image || daycare.logo_image || 'https://via.placeholder.com/400x200?text=Daycare'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        borderRadius: '12px 12px 0 0',
                      }}
                    />
                   
                                                           <CardContent sx={{ p: { xs: 1, md: 2 }, height: 200, display: 'flex', flexDirection: 'column' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography 
                          variant="h6" 
                          fontWeight="600" 
                          sx={{ 
                            flex: 1, 
                            fontSize: { xs: '0.8rem', md: '1rem' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '70%'
                          }}
                        >
                          {daycare.name}
                        </Typography>
                       <Chip 
                         label={`$${daycare.hourly_rate}/hour`} 
                         color="primary" 
                         size="small"
                         sx={{ fontWeight: 600, fontSize: { xs: '0.65rem', md: '0.75rem' } }}
                       />
                     </Box>

                     <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                       <Box>
                         <Typography 
                           variant="body2" 
                           color="text.secondary" 
                           sx={{ 
                             fontSize: { xs: '0.7rem', md: '0.8rem' }, 
                             mb: 0.5,
                             overflow: 'hidden',
                             textOverflow: 'ellipsis',
                             whiteSpace: 'nowrap'
                           }}
                         >
                           {daycare.address}
                         </Typography>

                         <Typography 
                           variant="body2" 
                           color="text.secondary" 
                           sx={{ 
                             fontSize: { xs: '0.7rem', md: '0.8rem' }, 
                             mb: 0.5,
                             overflow: 'hidden',
                             textOverflow: 'ellipsis',
                             whiteSpace: 'nowrap'
                           }}
                         >
                           {daycare.phone}
                         </Typography>

                         <Typography 
                           variant="body2" 
                           color="text.secondary" 
                           sx={{ 
                             fontSize: { xs: '0.7rem', md: '0.8rem' }, 
                             mb: 0.5,
                             overflow: 'hidden',
                             textOverflow: 'ellipsis',
                             whiteSpace: 'nowrap'
                           }}
                         >
                           {daycare.email}
                         </Typography>
                       </Box>

                       <Box>
                         <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                           Capacity: {daycare.capacity}
                         </Typography>

                         <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' }, mb: 0.5 }}>
                           ${daycare.hourly_rate}/hour
                         </Typography>
                       </Box>
                     </Box>
                   </CardContent>

                   <Divider />

                                       <CardActions sx={{ p: { xs: 1, md: 2 }, justifyContent: 'center', height: 60 }}>
                     <Button
                       variant="contained"
                       fullWidth
                       size="small"
                       onClick={() => handleBookSlot(daycare._id)}
                       sx={{ 
                         borderRadius: 1.5,
                         fontSize: { xs: '0.7rem', md: '0.8rem' },
                         py: { xs: 0.5, md: 1 }
                       }}
                     >
                       Book a Slot
                     </Button>
                   </CardActions>
                 </Card>
               </Grid>
             ))}
           </Grid>
        )}

        {!loading && filteredDaycares.length === 0 && (
          <Paper elevation={2} sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h6" color="text.secondary">
              {searchTerm ? 'No daycare centers found matching your search.' : 'No daycare centers available.'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {searchTerm ? 'Try adjusting your search terms or browse all available centers.' : 'Check back later for new daycare centers.'}
            </Typography>
          </Paper>
        )}
      </Container>

      {/* Floating Action Button for Mobile */}
      {isMobile && (
        <Fab
          color="primary"
          aria-label="book slot"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            zIndex: 1000,
          }}
          onClick={() => handleBookSlot(1)}
        >
          <Add />
        </Fab>
      )}
    </Box>
  );
};

export default DaycareSelection;
