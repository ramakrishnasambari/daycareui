import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  AppBar,
  Toolbar,
  Avatar,
  Chip,
  CircularProgress,
  Snackbar,
  Alert,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Backdrop,
  Fade,
  Modal,
} from '@mui/material';
import {
  School,
  Logout,
  Search,
  Phone,
  Email,
  LocationOn,
  BookOnline,
  Dashboard,
  ChildCare,
  History,
  Schedule,
  Visibility,
  AccessTime,
  Event,
  Payment,
  Cancel,
  CheckCircle,
  Pending,
  Person,
  PhotoLibrary,
  Close,
  ArrowBack,
  ArrowForward,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { daycareAPI, bookingAPI } from '../utils/api';
import SlotBookingDialog from './SlotBookingDialog';

const ParentDashboard = () => {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [bookingHistory, setBookingHistory] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [selectedSchoolForBooking, setSelectedSchoolForBooking] = useState(null);
  
  // Gallery state
  const [showGallery, setShowGallery] = useState(false);
  const [selectedSchoolForGallery, setSelectedSchoolForGallery] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Dashboard /> },
    { id: 'bookings', label: 'My Bookings', icon: <ChildCare /> },
    { id: 'history', label: 'History', icon: <History /> },
  ];

  // Fetch schools on component mount
  useEffect(() => {
    const fetchSchools = async () => {
      try {
        setLoading(true);
        console.log('Fetching schools for parent...');
        
        const data = await daycareAPI.getAll();
        console.log('Schools fetched successfully:', data);
        setSchools(data);
      } catch (error) {
        console.error('Error fetching schools:', error);
        setSnackbar({ open: true, message: 'Error loading schools', severity: 'error' });
        setSchools([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, []);

  const handleBookSlot = (school) => {
    setSelectedSchoolForBooking(school);
    setShowBookingDialog(true);
  };

  const handleBookingSuccess = () => {
    setSnackbar({ 
      open: true, 
      message: 'Booking created successfully!', 
      severity: 'success' 
    });
    
    // Refresh bookings if we're on the bookings view
    if (currentView === 'bookings') {
      fetchUpcomingBookings();
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      setBookingsLoading(true);
      await bookingAPI.cancel(bookingId);
      
      setSnackbar({
        open: true,
        message: 'Booking cancelled successfully!',
        severity: 'success'
      });
      
      // Refresh bookings list
      if (currentView === 'bookings') {
        await fetchUpcomingBookings();
      } else if (currentView === 'history') {
        await fetchBookingHistory();
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      setSnackbar({
        open: true,
        message: 'Failed to cancel booking. Please try again.',
        severity: 'error'
      });
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleCloseBookingDialog = () => {
    setShowBookingDialog(false);
    setSelectedSchoolForBooking(null);
  };

  const handleOpenGallery = (school) => {
    setSelectedSchoolForGallery(school);
    setCurrentImageIndex(0);
    setShowGallery(true);
  };

  const handleCloseGallery = () => {
    setShowGallery(false);
    setSelectedSchoolForGallery(null);
    setCurrentImageIndex(0);
  };

  const handleNextImage = () => {
    if (selectedSchoolForGallery?.images?.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === selectedSchoolForGallery.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handlePrevImage = () => {
    if (selectedSchoolForGallery?.images?.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? selectedSchoolForGallery.images.length - 1 : prev - 1
      );
    }
  };

  const getTodayTiming = (school) => {
    const today = new Date();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayName = dayNames[today.getDay()];
    
    if (school.operations && school.operations.length > 0) {
      const todayOperation = school.operations.find(op => op.day.toLowerCase() === todayName);
      if (todayOperation) {
        return {
          isOpen: todayOperation.status,
          timing: todayOperation.status ? `${todayOperation.start} - ${todayOperation.end}` : 'Closed',
          day: todayName.charAt(0).toUpperCase() + todayName.slice(1)
        };
      }
    }
    
    return {
      isOpen: false,
      timing: 'No timing info',
      day: todayName.charAt(0).toUpperCase() + todayName.slice(1)
    };
  };

  const handleViewDetails = (school) => {
    setSelectedSchool(school);
    setShowDetailsDialog(true);
  };

  const handleCloseDetailsDialog = () => {
    setShowDetailsDialog(false);
    setSelectedSchool(null);
  };

  const fetchUpcomingBookings = async () => {
    try {
      setBookingsLoading(true);
      const bookings = await bookingAPI.getUpcomingBookings();
      setUpcomingBookings(bookings);
    } catch (error) {
      console.error('Error fetching upcoming bookings:', error);
      setSnackbar({ open: true, message: 'Error loading upcoming bookings', severity: 'error' });
    } finally {
      setBookingsLoading(false);
    }
  };

  const fetchBookingHistory = async () => {
    try {
      setBookingsLoading(true);
      const history = await bookingAPI.getBookingHistory();
      setBookingHistory(history);
    } catch (error) {
      console.error('Error fetching booking history:', error);
      setSnackbar({ open: true, message: 'Error loading booking history', severity: 'error' });
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (view === 'bookings') {
      fetchUpcomingBookings();
    } else if (view === 'history') {
      fetchBookingHistory();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const filteredSchools = schools.filter(school =>
    school.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    school.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress sx={{ color: '#038da9' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#FAF3E0', minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar position="fixed" elevation={0} sx={{ backgroundColor: '#78b242', color: 'white', zIndex: 1200 }}>
        <Toolbar sx={{ py: { xs: 1, sm: 0 } }}>
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <School sx={{ fontSize: 32, color: 'white', mr: 1 }} />
            <Typography variant="h6" component="h1" color="white" fontWeight="bold">
              Parent Dashboard
            </Typography>
          </Box>

          {/* Centered Menu - Desktop */}
          <Box sx={{ 
            display: { xs: 'none', sm: 'flex' }, 
            gap: 1, 
            flexGrow: 1,
            justifyContent: 'center'
          }}>
            {menuItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? 'contained' : 'text'}
                startIcon={item.icon}
                onClick={() => handleViewChange(item.id)}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  backgroundColor: currentView === item.id ? '#038da9' : 'transparent',
                  color: currentView === item.id ? 'white' : 'white',
                  '&:hover': {
                    backgroundColor: currentView === item.id ? '#027a8f' : 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* User Info and Logout */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: '#038da9', width: 32, height: 32, fontSize: '0.875rem' }}>
                {user?.name?.charAt(0) || 'P'}
              </Avatar>
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, color: 'white' }}>
                {user?.name || 'Parent'}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{ borderRadius: 2, color: 'white', borderColor: 'white', '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.1)' } }}
              size="small"
            >
              Logout
            </Button>
          </Box>

          {/* Mobile Menu - Bottom */}
          <Box sx={{ 
            display: { xs: 'flex', sm: 'none' }, 
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#78b242',
            borderTop: '1px solid #6ba03a',
            py: 1,
            px: 2,
            zIndex: 1000,
            justifyContent: 'space-around'
          }}>
            {menuItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? 'contained' : 'text'}
                onClick={() => handleViewChange(item.id)}
                sx={{
                  borderRadius: 1,
                  px: 1,
                  py: 0.5,
                  minWidth: 'auto',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: currentView === item.id ? '#038da9' : 'transparent',
                  color: currentView === item.id ? 'white' : 'white',
                  '&:hover': {
                    backgroundColor: currentView === item.id ? '#027a8f' : 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                  {item.icon}
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'white' }}>
                    {item.label}
                  </Typography>
                </Box>
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, pt: { xs: 8, sm: 9 } }}>
        <Container maxWidth="lg" sx={{ py: 3, pb: { xs: 8, sm: 3 } }}>
          {currentView === 'dashboard' && (
            <>


              {/* Search Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom fontWeight="600">
                  Search Daycare Centers
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 2,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    boxShadow: 1,
                  }}
                >
                  <Search sx={{ color: 'text.secondary' }} />
                  <input
                    type="text"
                    placeholder="Search by name or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      flex: 1,
                      fontSize: '1rem',
                      backgroundColor: 'transparent',
                    }}
                  />
                </Box>
              </Box>

              {/* Schools Grid */}
              <Grid container spacing={3}>
                {filteredSchools.map((school) => {
                  const todayTiming = getTodayTiming(school);
                  return (
                    <Grid item xs={12} sm={6} md={6} lg={4} key={school._id}>
                      <Card sx={{ 
                        height: 520, 
                        display: 'flex', 
                        flexDirection: 'column',
                        borderRadius: 3,
                        boxShadow: 3,
                        '&:hover': {
                          boxShadow: 6,
                          transform: 'translateY(-2px)',
                          transition: 'all 0.3s ease-in-out',
                        },
                      }}>
                        {/* School Image */}
                        <Box
                          sx={{
                            height: 160,
                            backgroundImage: school.image_url 
                              ? `url(${school.image_url})` 
                              : 'linear-gradient(135deg, #6BCB77 0%, #FF6F61 100%)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            borderRadius: '12px 12px 0 0',
                          }}
                        />

                        <CardContent sx={{ flexGrow: 1, p: 3 }}>
                          <Typography variant="h5" component="h3" gutterBottom fontWeight="600" sx={{ 
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: '1.25rem',
                            mb: 2
                          }}>
                            {school.name}
                          </Typography>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary" sx={{ 
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontSize: '0.9rem'
                            }}>
                              {school.address}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Phone sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
                              {school.phone}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                            <Email sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary" sx={{ 
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontSize: '0.9rem'
                            }}>
                              {school.email}
                            </Typography>
                          </Box>

                          {/* Today's Timing Section */}
                          <Box sx={{ 
                            backgroundColor: todayTiming.isOpen ? '#e8f5e8' : '#ffeaea', 
                            p: 2, 
                            borderRadius: 2, 
                            mb: 3,
                            border: `1px solid ${todayTiming.isOpen ? '#4caf50' : '#f44336'}20`
                          }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                              <AccessTime sx={{ 
                                fontSize: 18, 
                                color: todayTiming.isOpen ? '#4caf50' : '#f44336' 
                              }} />
                              <Typography variant="subtitle2" fontWeight="600" sx={{ 
                                color: todayTiming.isOpen ? '#2e7d32' : '#c62828',
                                fontSize: '0.9rem'
                              }}>
                                Today ({todayTiming.day})
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ 
                              color: todayTiming.isOpen ? '#2e7d32' : '#c62828',
                              fontWeight: 500,
                              fontSize: '0.85rem'
                            }}>
                              {todayTiming.timing}
                            </Typography>
                          </Box>

                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Chip 
                              label={`Capacity: ${school.capacity || 'N/A'}`} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                              sx={{ fontSize: '0.75rem' }}
                            />
                            <Chip 
                              label={`₹${school.hourly_rate || 'N/A'}/hour`} 
                              size="small" 
                              color="secondary" 
                              variant="outlined"
                              sx={{ fontSize: '0.75rem' }}
                            />
                          </Box>
                        </CardContent>

                        <CardActions sx={{ p: 3, pt: 0, gap: 1, flexDirection: 'column' }}>
                          <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                            <Button
                              variant="outlined"
                              startIcon={<Visibility />}
                              onClick={() => handleViewDetails(school)}
                              sx={{
                                borderColor: '#038da9',
                                color: '#038da9',
                                '&:hover': { 
                                  borderColor: '#027a8f',
                                  backgroundColor: 'rgba(3, 141, 169, 0.04)' 
                                },
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                flex: 1
                              }}
                            >
                              View Details
                            </Button>
                            <Button
                              variant="contained"
                              startIcon={<BookOnline />}
                              onClick={() => handleBookSlot(school)}
                              sx={{
                                backgroundColor: '#038da9',
                                '&:hover': { backgroundColor: '#027a8f' },
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                flex: 1
                              }}
                            >
                              Book Slot
                            </Button>
                          </Box>
                          
                          {/* Gallery Button */}
                          {school.images && school.images.length > 0 && (
                            <Button
                              variant="outlined"
                              startIcon={<PhotoLibrary />}
                              onClick={() => handleOpenGallery(school)}
                              sx={{
                                borderColor: '#9c27b0',
                                color: '#9c27b0',
                                '&:hover': { 
                                  borderColor: '#7b1fa2',
                                  backgroundColor: 'rgba(156, 39, 176, 0.04)' 
                                },
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                width: '100%',
                                mt: 1
                              }}
                            >
                              View Gallery ({school.images.length} photos)
                            </Button>
                          )}
                        </CardActions>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>

              {filteredSchools.length === 0 && !loading && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No daycare centers found
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Try adjusting your search terms
                  </Typography>
                </Box>
              )}
            </>
          )}

          {currentView === 'bookings' && (
            <Box>
              <Typography variant="h5" gutterBottom fontWeight="600" sx={{ mb: 3 }}>
                My Upcoming Bookings
              </Typography>
              
              {bookingsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#038da9' }} />
                </Box>
              ) : upcomingBookings.length > 0 ? (
                <Grid container spacing={3}>
                  {upcomingBookings.map((booking) => (
                    <Grid item xs={12} md={6} lg={4} key={booking._id}>
                      <Card sx={{ 
                        borderRadius: 3, 
                        boxShadow: booking.status === 'cancelled' ? 1 : 3,
                        border: booking.status === 'cancelled' ? '2px solid #e0e0e0' : '2px solid #e3f2fd',
                        backgroundColor: booking.status === 'cancelled' ? '#f5f5f5' : 'white',
                        opacity: booking.status === 'cancelled' ? 0.7 : 1,
                        '&:hover': {
                          boxShadow: booking.status === 'cancelled' ? 2 : 6,
                          transform: booking.status === 'cancelled' ? 'none' : 'translateY(-2px)',
                          transition: 'all 0.3s ease-in-out',
                        },
                      }}>
                        <CardContent sx={{ p: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Event sx={{ fontSize: 24, color: '#2196f3' }} />
                            <Typography variant="h6" fontWeight="600">
                              {new Date(booking.booking_date).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                              <School sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              {booking.school?.name || 'Daycare Center'}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              <Person sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Child:</strong> {booking.kid_name} ({booking.kid_age} years old)
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              <AccessTime sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Time:</strong> {booking.slot_start_time} - {booking.slot_end_time}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              <Phone sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Phone:</strong> {booking.phone}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 2 }}>
                              <Payment sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Total:</strong> ₹{booking.total_amount} ({booking.total_hours} hrs)
                            </Typography>
                            
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip 
                                  label={booking.payment_status === 'paid' ? 'Paid' : 
                                        booking.payment_status === 'pending' ? 'Payment Pending' : 'Unpaid'}
                                  color={booking.payment_status === 'paid' ? 'success' : 'warning'}
                                  size="small"
                                  icon={booking.payment_status === 'paid' ? <CheckCircle /> : <Pending />}
                                />
                                {booking.status === 'cancelled' && (
                                  <Chip 
                                    label="Cancelled"
                                    color="default"
                                    size="small"
                                    icon={<Cancel />}
                                    sx={{ backgroundColor: '#e0e0e0', color: '#757575' }}
                                  />
                                )}
                              </Box>
                              {booking.status !== 'cancelled' && (
                                <Button
                                  variant="outlined"
                                  size="small"
                                  color="error"
                                  startIcon={<Cancel />}
                                  sx={{ fontSize: '0.75rem' }}
                                  onClick={() => handleCancelBooking(booking._id)}
                                  disabled={bookingsLoading}
                                >
                                  Cancel
                                </Button>
                              )}
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <ChildCare sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h5" color="text.secondary" gutterBottom>
                    No Upcoming Bookings
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    You don't have any upcoming bookings. Start by booking a daycare slot!
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => handleViewChange('dashboard')}
                    sx={{
                      backgroundColor: '#038da9',
                      '&:hover': { backgroundColor: '#027a8f' },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Browse Daycare Centers
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {currentView === 'history' && (
            <Box>
              <Typography variant="h5" gutterBottom fontWeight="600" sx={{ mb: 3 }}>
                Booking History
              </Typography>
              
              {bookingsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress sx={{ color: '#038da9' }} />
                </Box>
              ) : bookingHistory.length > 0 ? (
                <Grid container spacing={3}>
                  {bookingHistory.map((booking) => (
                    <Grid item xs={12} md={6} lg={4} key={booking._id}>
                      <Card sx={{ 
                        borderRadius: 3, 
                        boxShadow: booking.status === 'cancelled' ? 1 : 2,
                        border: booking.status === 'cancelled' ? '2px solid #e0e0e0' : '1px solid #e0e0e0',
                        backgroundColor: booking.status === 'cancelled' ? '#f5f5f5' : 'white',
                        opacity: booking.status === 'cancelled' ? 0.7 : 0.9
                      }}>
                        <CardContent sx={{ p: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Event sx={{ fontSize: 24, color: 'text.secondary' }} />
                            <Typography variant="h6" fontWeight="600" color="text.secondary">
                              {new Date(booking.booking_date).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                              <School sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              {booking.school?.name || 'Daycare Center'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              <Person sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Child:</strong> {booking.kid_name} ({booking.kid_age} years old)
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              <AccessTime sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Time:</strong> {booking.slot_start_time} - {booking.slot_end_time}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              <Phone sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Phone:</strong> {booking.phone}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              <Payment sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                              <strong>Total:</strong> ₹{booking.total_amount} ({booking.total_hours} hrs)
                            </Typography>
                            
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Chip 
                                label={booking.status === 'completed' ? 'Completed' : 
                                      booking.status === 'cancelled' ? 'Cancelled' : 'Past'}
                                color={booking.status === 'completed' ? 'success' : 
                                      booking.status === 'cancelled' ? 'default' : 'default'}
                                size="small"
                                icon={booking.status === 'cancelled' ? <Cancel /> : undefined}
                                sx={booking.status === 'cancelled' ? { backgroundColor: '#e0e0e0', color: '#757575' } : {}}
                                variant="outlined"
                              />
                              <Chip 
                                label={booking.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                                color={booking.payment_status === 'paid' ? 'success' : 'error'}
                                size="small"
                                variant="outlined"
                              />
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <History sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h5" color="text.secondary" gutterBottom>
                    No Booking History
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    You haven't made any bookings yet.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => handleViewChange('dashboard')}
                    sx={{
                      backgroundColor: '#038da9',
                      '&:hover': { backgroundColor: '#027a8f' },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Make Your First Booking
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </Container>
      </Box>

      {/* School Details Dialog */}
      <Dialog 
        open={showDetailsDialog} 
        onClose={handleCloseDetailsDialog} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ 
          backgroundColor: '#78b242', 
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <School />
          {selectedSchool?.name} - Complete Schedule
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {selectedSchool && (
            <Box>
              {/* School Info */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight="600">
                  School Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">{selectedSchool.address}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Phone sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">{selectedSchool.phone}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Email sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2">{selectedSchool.email}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip label={`Capacity: ${selectedSchool.capacity || 'N/A'}`} size="small" color="primary" />
                      <Chip label={`₹${selectedSchool.hourly_rate || 'N/A'}/hour`} size="small" color="secondary" />
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Weekly Schedule */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Schedule />
                  Weekly Schedule
                </Typography>
                {selectedSchool.operations && selectedSchool.operations.length > 0 ? (
                  <List>
                    {selectedSchool.operations.map((operation, index) => {
                      const isToday = operation.day.toLowerCase() === new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                      return (
                        <ListItem 
                          key={index}
                          sx={{
                            backgroundColor: isToday ? '#e3f2fd' : 'transparent',
                            borderRadius: 2,
                            mb: 1,
                            border: isToday ? '1px solid #2196f3' : '1px solid transparent'
                          }}
                        >
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="subtitle1" fontWeight="600" sx={{ color: isToday ? '#1976d2' : 'inherit' }}>
                                  {operation.day} {isToday && '(Today)'}
                                </Typography>
                                <Chip
                                  label={operation.status ? `${operation.start} - ${operation.end}` : 'Closed'}
                                  color={operation.status ? 'success' : 'error'}
                                  variant="outlined"
                                  size="small"
                                />
                              </Box>
                            }
                          />
                        </ListItem>
                      );
                    })}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No schedule information available
                  </Typography>
                )}
              </Box>

              {/* Activities */}
              {selectedSchool.activities && selectedSchool.activities.length > 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ChildCare />
                    Activities
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selectedSchool.activities.map((activity, index) => (
                      <Chip 
                        key={index} 
                        label={activity} 
                        variant="outlined" 
                        color="primary"
                        size="small"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseDetailsDialog} sx={{ color: '#038da9' }}>
            Close
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              handleCloseDetailsDialog();
              handleBookSlot(selectedSchool);
            }}
            sx={{ 
              backgroundColor: '#038da9',
              '&:hover': { backgroundColor: '#027a8f' }
            }}
          >
            Book Slot
          </Button>
        </DialogActions>
      </Dialog>

      {/* Slot Booking Dialog */}
      <SlotBookingDialog
        open={showBookingDialog}
        onClose={handleCloseBookingDialog}
        school={selectedSchoolForBooking}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* Gallery Modal */}
      <Modal
        open={showGallery}
        onClose={handleCloseGallery}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
      >
        <Fade in={showGallery}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: '95%', sm: '80%', md: '70%', lg: '60%' },
              maxWidth: '900px',
              maxHeight: '90vh',
              bgcolor: 'background.paper',
              borderRadius: 3,
              boxShadow: 24,
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Gallery Header */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 2,
                borderBottom: '1px solid #e0e0e0',
              }}
            >
              <Typography variant="h6" fontWeight="600">
                {selectedSchoolForGallery?.name} - Gallery
              </Typography>
              <IconButton onClick={handleCloseGallery} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Main Image Display */}
            <Box
              sx={{
                position: 'relative',
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                minHeight: '400px',
                backgroundColor: '#f5f5f5',
              }}
            >
              {selectedSchoolForGallery?.images?.length > 0 ? (
                <>
                  {/* Previous Button */}
                  {selectedSchoolForGallery.images.length > 1 && (
                    <IconButton
                      onClick={handlePrevImage}
                      sx={{
                        position: 'absolute',
                        left: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
                        zIndex: 1,
                      }}
                    >
                      <ArrowBack />
                    </IconButton>
                  )}

                  {/* Current Image */}
                  <Box
                    component="img"
                    src={selectedSchoolForGallery.images[currentImageIndex]}
                    alt={`${selectedSchoolForGallery.name} - Image ${currentImageIndex + 1}`}
                    sx={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      borderRadius: 2,
                    }}
                  />

                  {/* Next Button */}
                  {selectedSchoolForGallery.images.length > 1 && (
                    <IconButton
                      onClick={handleNextImage}
                      sx={{
                        position: 'absolute',
                        right: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
                        zIndex: 1,
                      }}
                    >
                      <ArrowForward />
                    </IconButton>
                  )}

                  {/* Image Counter */}
                  {selectedSchoolForGallery.images.length > 1 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 16,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'rgba(0,0,0,0.7)',
                        color: 'white',
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        fontSize: '0.875rem',
                      }}
                    >
                      {currentImageIndex + 1} / {selectedSchoolForGallery.images.length}
                    </Box>
                  )}
                </>
              ) : (
                <Typography color="text.secondary">
                  No images available
                </Typography>
              )}
            </Box>

            {/* Thumbnail Strip */}
            {selectedSchoolForGallery?.images?.length > 1 && (
              <Box
                sx={{
                  p: 2,
                  borderTop: '1px solid #e0e0e0',
                  maxHeight: '120px',
                  overflowX: 'auto',
                }}
              >
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                  {selectedSchoolForGallery.images.map((image, index) => (
                    <Box
                      key={index}
                      component="img"
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      onClick={() => setCurrentImageIndex(index)}
                      sx={{
                        width: 80,
                        height: 60,
                        objectFit: 'cover',
                        borderRadius: 1,
                        cursor: 'pointer',
                        border: currentImageIndex === index ? '3px solid #9c27b0' : '1px solid #e0e0e0',
                        opacity: currentImageIndex === index ? 1 : 0.7,
                        '&:hover': {
                          opacity: 1,
                          borderColor: '#9c27b0',
                        },
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </Fade>
      </Modal>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ParentDashboard;
