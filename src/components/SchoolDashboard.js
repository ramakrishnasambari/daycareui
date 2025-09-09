import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  Paper,
  Divider,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  Radio,
  FormLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import {
  School,
  Logout,
  Edit,
  Save,
  Add,
  Delete,
  Schedule,
  ChildCare,
  Work,
  Dashboard,
  BookOnline,
  Analytics,
  FilterList,
  DateRange,
  Payment,
  Cancel,
  CheckCircle,
  Pending,
  Person,
  Phone,
  AccessTime,
  Event,
  TrendingUp,
  PieChart,
  BarChart,
  CalendarToday,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { daycareAPI, bookingAPI } from '../utils/api';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const SchoolDashboard = () => {
  const [schoolData, setSchoolData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [newActivity, setNewActivity] = useState('');
  const [workingHours, setWorkingHours] = useState({
    monday: { open: true, start: '09:00', end: '21:00' },
    tuesday: { open: true, start: '09:00', end: '21:00' },
    wednesday: { open: true, start: '09:00', end: '21:00' },
    thursday: { open: true, start: '09:00', end: '21:00' },
    friday: { open: true, start: '09:00', end: '21:00' },
    saturday: { open: false, start: '09:00', end: '21:00' },
    sunday: { open: false, start: '09:00', end: '21:00' },
  });
  const [activities, setActivities] = useState([]);
  const [tomorrowNote, setTomorrowNote] = useState('');
  const [isTomorrowWorking, setIsTomorrowWorking] = useState(true);
  const [capacity, setCapacity] = useState(10);
  const [hourlyRate, setHourlyRate] = useState(20);
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingFilter, setBookingFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [quickDateFilter, setQuickDateFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Analytics state
  const [analyticsFilter, setAnalyticsFilter] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ start: null, end: null });

  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Dashboard /> },
    { id: 'bookings', label: 'Bookings', icon: <BookOnline /> },
    { id: 'analytics', label: 'Analytics', icon: <Analytics /> },
  ];

  // Listen for logout events from API calls
  useEffect(() => {
    const handleLogoutEvent = (event) => {
      console.log('SchoolDashboard received logout event:', event.detail);
      navigate('/login');
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    
    return () => {
      window.removeEventListener('auth:logout', handleLogoutEvent);
    };
  }, [navigate]);

  // Fetch school data on component mount
  useEffect(() => {
    const fetchSchoolData = async () => {
      try {
        setLoading(true);
        console.log('Fetching school data for user:', user?.email);
        
        // Get school by email using the new API
        const response = await fetch(`http://localhost:8000/api/v1/schools/email/${user?.email}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('School data fetched successfully:', data);
          setSchoolData(data);
          
          // Set working hours if available (convert from operations array)
          if (data.operations && data.operations.length > 0) {
            const convertedHours = {};
            data.operations.forEach(op => {
              const dayKey = op.day.toLowerCase();
              // Convert time format from "08:00AM" to "08:00" for HTML time input
              const convertTime = (timeStr) => {
                const time = timeStr.replace('AM', '').replace('PM', '');
                const [hours, minutes] = time.split(':');
                const hour = parseInt(hours);
                const isPM = timeStr.includes('PM');
                
                // Convert 12-hour to 24-hour format
                let hour24 = hour;
                if (isPM && hour !== 12) hour24 = hour + 12;
                if (!isPM && hour === 12) hour24 = 0;
                
                return `${hour24.toString().padStart(2, '0')}:${minutes}`;
              };
              
              convertedHours[dayKey] = {
                open: op.status,
                start: convertTime(op.start),
                end: convertTime(op.end)
              };
            });
            setWorkingHours(convertedHours);
          } else if (data.working_hours) {
            setWorkingHours(data.working_hours);
          } else {
            // Set default working hours if no operations data
            setWorkingHours({
              monday: { open: true, start: '09:00', end: '21:00' },
              tuesday: { open: true, start: '09:00', end: '21:00' },
              wednesday: { open: true, start: '09:00', end: '21:00' },
              thursday: { open: true, start: '09:00', end: '21:00' },
              friday: { open: true, start: '09:00', end: '21:00' },
              saturday: { open: false, start: '09:00', end: '21:00' },
              sunday: { open: false, start: '09:00', end: '21:00' },
            });
          }
          
          // Set activities if available
          if (data.activities) {
            setActivities(data.activities);
          }
          
          // Set capacity and hourly rate if available
          if (data.capacity !== undefined) {
            setCapacity(data.capacity);
          }
          if (data.hourly_rate !== undefined) {
            setHourlyRate(data.hourly_rate);
          }
          
          // Set tomorrow note if available (convert from tomorrow object)
          if (data.tomorrow) {
            setTomorrowNote(data.tomorrow.note || '');
            setIsTomorrowWorking(data.tomorrow.status);
          } else if (data.tomorrow_note) {
            setTomorrowNote(data.tomorrow_note);
          }
          
          if (data.is_tomorrow_working !== undefined && !data.tomorrow) {
            setIsTomorrowWorking(data.is_tomorrow_working);
          }
        } else if (response.status === 401) {
          // Handle 401 Unauthorized
          console.warn('401 Unauthorized - logging out user');
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_data');
          setSnackbar({ open: true, message: 'Session expired. Please login again.', severity: 'warning' });
          navigate('/login');
        } else if (response.status === 404) {
          console.log('School not found for email:', user?.email);
          setSnackbar({ open: true, message: 'School not found for this email', severity: 'warning' });
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        console.error('Error fetching school data:', error);
        if (error.message.includes('Session expired')) {
          navigate('/login');
        } else {
          setSnackbar({ open: true, message: 'Error loading school data', severity: 'error' });
        }
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user?.email) {
      fetchSchoolData();
    }
  }, [isAuthenticated, user, navigate]);

  // Fetch bookings for this school
  const fetchBookings = async () => {
    if (!schoolData?._id) return;
    
    try {
      setBookingsLoading(true);
      
      const response = await fetch(`http://localhost:8000/api/v1/bookings/school/${schoolData._id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setBookings(data || []);
      } else {
        console.error('Failed to fetch bookings:', response.status, response.statusText);
        setBookings([]);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Calculate analytics from bookings data
  const calculateAnalytics = () => {
    if (!bookings.length) {
      return {
        totalBookings: 0,
        totalRevenue: 0,
        uniqueChildren: 0,
        averageHours: 0,
        statusDistribution: {},
        paymentDistribution: {},
        revenueByDate: [],
        bookingsByDate: []
      };
    }

    // Filter bookings based on analytics filter
    let filteredBookings = [...bookings];
    
    if (analyticsFilter !== 'all') {
      const dateRange = getDateRange(analyticsFilter);
      if (dateRange) {
        filteredBookings = bookings.filter(booking => {
          const bookingDate = new Date(booking.booking_date);
          return bookingDate >= dateRange.start && bookingDate < dateRange.end;
        });
      } else if (analyticsFilter === 'custom' && customDateRange.start && customDateRange.end) {
        filteredBookings = bookings.filter(booking => {
          const bookingDate = new Date(booking.booking_date);
          return bookingDate >= customDateRange.start && bookingDate <= customDateRange.end;
        });
      }
    }

    // Calculate metrics
    const totalBookings = filteredBookings.length;
    const totalRevenue = filteredBookings.reduce((sum, booking) => sum + (booking.total_amount || 0), 0);
    const uniqueChildren = new Set(filteredBookings.map(booking => booking.kid_name)).size;
    const totalHours = filteredBookings.reduce((sum, booking) => sum + (booking.total_hours || 0), 0);
    const averageHours = totalBookings > 0 ? totalHours / totalBookings : 0;

    // Status distribution
    const statusDistribution = filteredBookings.reduce((acc, booking) => {
      acc[booking.status] = (acc[booking.status] || 0) + 1;
      return acc;
    }, {});

    // Payment distribution
    const paymentDistribution = filteredBookings.reduce((acc, booking) => {
      acc[booking.payment_status] = (acc[booking.payment_status] || 0) + 1;
      return acc;
    }, {});

    // Revenue by date (for charts)
    const revenueByDate = filteredBookings.reduce((acc, booking) => {
      const date = booking.booking_date;
      acc[date] = (acc[date] || 0) + (booking.total_amount || 0);
      return acc;
    }, {});

    // Bookings by date (for charts)
    const bookingsByDate = filteredBookings.reduce((acc, booking) => {
      const date = booking.booking_date;
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    return {
      totalBookings,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      uniqueChildren,
      averageHours: Math.round(averageHours * 100) / 100,
      statusDistribution,
      paymentDistribution,
      revenueByDate: Object.entries(revenueByDate).map(([date, amount]) => ({ date, amount })),
      bookingsByDate: Object.entries(bookingsByDate).map(([date, count]) => ({ date, count }))
    };
  };

  // Fetch bookings when view changes to bookings or analytics
  useEffect(() => {
    if ((currentView === 'bookings' || currentView === 'analytics') && schoolData?._id) {
      fetchBookings();
    }
  }, [currentView, schoolData?._id, quickDateFilter, bookingFilter, paymentStatusFilter]);

  // Calculate analytics when bookings or filter changes
  const [analyticsData, setAnalyticsData] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    uniqueChildren: 0,
    averageHours: 0,
    statusDistribution: {},
    paymentDistribution: {},
    revenueByDate: [],
    bookingsByDate: []
  });

  // Update analytics when bookings or filters change
  useEffect(() => {
    if (currentView === 'analytics') {
      const newAnalyticsData = calculateAnalytics();
      setAnalyticsData(newAnalyticsData);
    }
  }, [bookings, analyticsFilter, customDateRange, currentView]);

  // Utility functions for date filtering
  const getDateRange = (filter) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (filter) {
      case 'today':
        return { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
      case 'thisWeek':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);
        return { start: startOfWeek, end: endOfWeek };
      case 'thisMonth':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        return { start: startOfMonth, end: endOfMonth };
      case 'thisYear':
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
        return { start: startOfYear, end: endOfYear };
      default:
        return null;
    }
  };

  // Filter bookings based on current filters
  const getFilteredBookings = () => {
    if (!bookings.length) return [];
    
    let filtered = [...bookings];
    
    // Apply date filter
    if (quickDateFilter !== 'all') {
      const dateRange = getDateRange(quickDateFilter);
      if (dateRange) {
        filtered = filtered.filter(booking => {
          const bookingDate = new Date(booking.booking_date);
          return bookingDate >= dateRange.start && bookingDate < dateRange.end;
        });
      }
    }
    
    // Apply booking status filter
    if (bookingFilter !== 'all') {
      if (bookingFilter === 'upcoming') {
        const now = new Date();
        filtered = filtered.filter(booking => 
          new Date(booking.booking_date) >= now && booking.status !== 'cancelled'
        );
      } else {
        filtered = filtered.filter(booking => booking.status === bookingFilter);
      }
    }
    
    // Apply payment status filter
    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.payment_status === paymentStatusFilter);
    }
    
    // Sort by date (most recent first)
    filtered.sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
    
    return filtered;
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Convert working hours to operations array format
      const operations = Object.entries(workingHours).map(([day, hours]) => {
        // Convert 24-hour format to 12-hour format with AM/PM
        const formatTime = (time) => {
          const [hours, minutes] = time.split(':');
          const hour = parseInt(hours);
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
          return `${displayHour.toString().padStart(2, '0')}:${minutes}${ampm}`;
        };
        
        return {
          day: day.charAt(0).toUpperCase() + day.slice(1), // Capitalize first letter
          status: hours.open,
          start: formatTime(hours.start),
          end: formatTime(hours.end)
        };
      });
      
      // Create tomorrow object
      const tomorrow = {
        status: isTomorrowWorking,
        note: tomorrowNote
      };
      
      const updatedData = {
        ...schoolData,
        operations: operations,
        activities: activities,
        tomorrow: tomorrow,
        capacity: capacity,
        hourly_rate: hourlyRate,
        // Remove old format fields
        working_hours: undefined,
        tomorrow_note: undefined,
        is_tomorrow_working: undefined
      };
      
      if (!schoolData?._id) {
        throw new Error('School ID not found');
      }
      
      console.log('Saving updated school data:', updatedData);
      await daycareAPI.update(schoolData._id, updatedData);
      setSchoolData(updatedData);
      setSnackbar({ open: true, message: 'School information updated successfully!', severity: 'success' });
    } catch (error) {
      console.error('Error updating school data:', error);
      setSnackbar({ open: true, message: 'Error updating school information', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddActivity = () => {
    if (newActivity.trim()) {
      setActivities([...activities, newActivity.trim()]);
      setNewActivity('');
      setOpenDialog(false);
    }
  };

  const handleRemoveActivity = (index) => {
    setActivities(activities.filter((_, i) => i !== index));
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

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
               School Dashboard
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
                onClick={() => setCurrentView(item.id)}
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
                 {user?.name?.charAt(0) || 'S'}
               </Avatar>
               <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, color: 'white' }}>
                 {user?.name || 'School Admin'}
               </Typography>
             </Box>
             <Button
               variant="outlined"
               startIcon={<Logout />}
               onClick={() => {
                 logout();
                 navigate('/');
               }}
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
                onClick={() => setCurrentView(item.id)}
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
              

              <Grid container spacing={3}>
                {/* First Row: Tomorrow's Schedule, Activities, Key Information */}
                
                {/* Tomorrow's Schedule */}
                <Grid item xs={12} lg={2}>
                  <Card sx={{ borderRadius: 3, height: 'fit-content' }}>
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.9rem' }}>
                          <Work /> Tomorrow
                        </Typography>
                                                                            <Button
                             variant="contained"
                             size="small"
                             onClick={handleSave}
                             disabled={saving}
                             sx={{ 
                               borderRadius: 2, 
                               px: 1, 
                               py: 0.5, 
                               fontSize: '0.7rem', 
                               minWidth: 'auto',
                               backgroundColor: '#038da9',
                               '&:hover': { backgroundColor: '#027a8f' }
                             }}
                           >
                             {saving ? '...' : 'Save'}
                           </Button>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      
                      <FormControlLabel
                        control={
                          <Switch
                            checked={isTomorrowWorking}
                            onChange={(e) => setIsTomorrowWorking(e.target.checked)}
                            size="small"
                          />
                        }
                        label="Working Day"
                        sx={{ mb: 1 }}
                      />

                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Note"
                        value={tomorrowNote}
                        onChange={(e) => setTomorrowNote(e.target.value)}
                        placeholder="Special notes..."
                        sx={{ mb: 1 }}
                        size="small"
                      />

                      <Chip
                        label={isTomorrowWorking ? 'Open' : 'Closed'}
                        color={isTomorrowWorking ? 'success' : 'error'}
                        variant="outlined"
                        size="small"
                        sx={{ fontSize: '0.7rem' }}
                      />
                    </CardContent>
                  </Card>
                </Grid>

                {/* Activities */}
                <Grid item xs={12} lg={6}>
                  <Card sx={{ borderRadius: 3, height: 'fit-content' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="h6" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ChildCare /> Activities
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                                                     <Button
                             variant="outlined"
                             startIcon={<Add />}
                             onClick={() => setOpenDialog(true)}
                             size="small"
                             sx={{ 
                               borderColor: '#038da9', 
                               color: '#038da9',
                               '&:hover': { 
                                 borderColor: '#027a8f', 
                                 backgroundColor: 'rgba(3, 141, 169, 0.04)' 
                               }
                             }}
                           >
                             Add Activity
                           </Button>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={handleSave}
                            disabled={saving}
                            sx={{ 
                              borderRadius: 2, 
                              px: 2, 
                              py: 0.5, 
                              fontSize: '0.75rem',
                              backgroundColor: '#038da9',
                              '&:hover': { backgroundColor: '#027a8f' }
                            }}
                          >
                            {saving ? 'Saving...' : 'Save'}
                          </Button>
                        </Box>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      
                      {activities.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                          No activities added yet. Click "Add Activity" to get started.
                        </Typography>
                      ) : (
                        <List>
                          {activities.map((activity, index) => (
                            <ListItem key={index} sx={{ px: 0 }}>
                              <ListItemText primary={activity} />
                              <ListItemSecondaryAction>
                                <IconButton
                                  edge="end"
                                  onClick={() => handleRemoveActivity(index)}
                                  color="error"
                                >
                                  <Delete />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Key Information */}
                <Grid item xs={12} lg={4}>
                  <Card sx={{ borderRadius: 3, height: 'fit-content' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Work /> Key Information
                        </Typography>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleSave}
                          disabled={saving}
                          sx={{ 
                            borderRadius: 2, 
                            px: 2, 
                            py: 0.5, 
                            fontSize: '0.75rem',
                            backgroundColor: '#038da9',
                            '&:hover': { backgroundColor: '#027a8f' }
                          }}
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </Button>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                          type="number"
                          label="Capacity"
                          value={capacity}
                          onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
                          size="small"
                          fullWidth
                          InputProps={{
                            inputProps: { min: 0 }
                          }}
                        />
                        <TextField
                          type="number"
                          label="Hourly Rate (Rs)"
                          value={hourlyRate}
                          onChange={(e) => setHourlyRate(parseFloat(e.target.value) || 0)}
                          size="small"
                          fullWidth
                          InputProps={{
                            inputProps: { min: 0, step: 0.01 }
                          }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Second Row: Working Hours */}
                <Grid item xs={12}>
                  <Card sx={{ borderRadius: 3, height: 'fit-content' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Schedule /> Working Hours
                        </Typography>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleSave}
                          disabled={saving}
                          sx={{ 
                            borderRadius: 2, 
                            px: 2, 
                            py: 0.5, 
                            fontSize: '0.75rem',
                            backgroundColor: '#038da9',
                            '&:hover': { backgroundColor: '#027a8f' }
                          }}
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </Button>
                      </Box>
                      <Divider sx={{ mb: 2 }} />
                      
                      <Grid container spacing={2}>
                        {Object.entries(workingHours).map(([day, hours]) => (
                          <Grid item xs={12} sm={6} md={4} lg={3} key={day}>
                            <Box sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 2 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="subtitle1" sx={{ textTransform: 'capitalize', fontWeight: 600 }}>
                                  {day}
                                </Typography>
                                <FormControlLabel
                                  control={
                                    <Switch
                                      checked={hours.open}
                                      onChange={(e) => handleWorkingHoursChange(day, 'open', e.target.checked)}
                                    />
                                  }
                                  label=""
                                />
                              </Box>
                              
                              {hours.open && (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                  <TextField
                                    type="time"
                                    label="Start"
                                    value={hours.start}
                                    onChange={(e) => handleWorkingHoursChange(day, 'start', e.target.value)}
                                    size="small"
                                    fullWidth
                                  />
                                  <TextField
                                    type="time"
                                    label="End"
                                    value={hours.end}
                                    onChange={(e) => handleWorkingHoursChange(day, 'end', e.target.value)}
                                    size="small"
                                    fullWidth
                                  />
                                </Box>
                              )}
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}

          {currentView === 'bookings' && (
            <Box>
              {/* Bookings Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold" sx={{ color: '#038da9' }}>
                  School Bookings
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Button
                    variant="outlined"
                    onClick={fetchBookings}
                    disabled={!schoolData?._id || bookingsLoading}
                    size="small"
                  >
                    Refresh
                  </Button>
                  <Chip 
                    label={`${getFilteredBookings().length} bookings`}
                    color="primary"
                    icon={<BookOnline />}
                  />
                </Box>
              </Box>



              {/* Quick Date Filters */}
              <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarToday />
                  Quick Filters
                </Typography>
                <RadioGroup
                  row
                  value={quickDateFilter}
                  onChange={(e) => setQuickDateFilter(e.target.value)}
                  sx={{ flexWrap: 'wrap' }}
                >
                  <FormControlLabel value="all" control={<Radio />} label="All Time" />
                  <FormControlLabel value="today" control={<Radio />} label="Today" />
                  <FormControlLabel value="thisWeek" control={<Radio />} label="This Week" />
                  <FormControlLabel value="thisMonth" control={<Radio />} label="This Month" />
                  <FormControlLabel value="thisYear" control={<Radio />} label="This Year" />
                </RadioGroup>
              </Paper>

              {/* Filters */}
              <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FilterList />
                  Advanced Filters
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <InputLabel>Booking Status</InputLabel>
                      <Select
                        value={bookingFilter}
                        label="Booking Status"
                        onChange={(e) => setBookingFilter(e.target.value)}
                      >
                        <MenuItem value="all">All Bookings</MenuItem>
                        <MenuItem value="upcoming">Upcoming</MenuItem>
                        <MenuItem value="pending">Pending</MenuItem>
                        <MenuItem value="confirmed">Confirmed</MenuItem>
                        <MenuItem value="completed">Completed</MenuItem>
                        <MenuItem value="cancelled">Cancelled</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <InputLabel>Payment Status</InputLabel>
                      <Select
                        value={paymentStatusFilter}
                        label="Payment Status"
                        onChange={(e) => setPaymentStatusFilter(e.target.value)}
                      >
                        <MenuItem value="all">All Payments</MenuItem>
                        <MenuItem value="pending">Pending</MenuItem>
                        <MenuItem value="paid">Paid</MenuItem>
                        <MenuItem value="failed">Failed</MenuItem>
                        <MenuItem value="refunded">Refunded</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={() => {
                        setBookingFilter('all');
                        setPaymentStatusFilter('all');
                        setQuickDateFilter('all');
                      }}
                      sx={{ height: '56px' }}
                    >
                      Clear Filters
                    </Button>
                  </Grid>
                </Grid>
              </Paper>

              {/* Bookings Table */}
              <Paper sx={{ borderRadius: 3 }}>
                {bookingsLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : getFilteredBookings().length > 0 ? (
                  <>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                            <TableCell><strong>Date</strong></TableCell>
                            <TableCell><strong>Child</strong></TableCell>
                            <TableCell><strong>Time</strong></TableCell>
                            <TableCell><strong>Duration</strong></TableCell>
                            <TableCell><strong>Amount</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell><strong>Payment</strong></TableCell>
                            <TableCell><strong>Contact</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {getFilteredBookings()
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((booking) => (
                              <TableRow 
                                key={booking._id}
                                sx={{ 
                                  backgroundColor: booking.status === 'cancelled' ? '#f5f5f5' : 'white',
                                  opacity: booking.status === 'cancelled' ? 0.7 : 1
                                }}
                              >
                                <TableCell>
                                  <Typography variant="body2">
                                    {new Date(booking.booking_date).toLocaleDateString('en-US', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric'
                                    })}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontWeight="600">
                                    {booking.kid_name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {booking.kid_age} years old
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {booking.slot_start_time} - {booking.slot_end_time}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {booking.total_hours || 'N/A'} hrs
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontWeight="600">
                                    ₹{booking.total_amount || 'N/A'}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={booking.status}
                                    size="small"
                                    color={
                                      booking.status === 'confirmed' ? 'success' :
                                      booking.status === 'pending' ? 'warning' :
                                      booking.status === 'completed' ? 'success' :
                                      booking.status === 'cancelled' ? 'default' : 'default'
                                    }
                                    icon={
                                      booking.status === 'confirmed' ? <CheckCircle /> :
                                      booking.status === 'pending' ? <Pending /> :
                                      booking.status === 'cancelled' ? <Cancel /> : undefined
                                    }
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={booking.payment_status}
                                    size="small"
                                    color={
                                      booking.payment_status === 'paid' ? 'success' :
                                      booking.payment_status === 'pending' ? 'warning' : 'error'
                                    }
                                    icon={
                                      booking.payment_status === 'paid' ? <CheckCircle /> :
                                      booking.payment_status === 'pending' ? <Pending /> : <Payment />
                                    }
                                  />
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2">
                                    {booking.phone}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <TablePagination
                      component="div"
                      count={getFilteredBookings().length}
                      page={page}
                      onPageChange={(e, newPage) => setPage(newPage)}
                      rowsPerPage={rowsPerPage}
                      onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                      }}
                      rowsPerPageOptions={[5, 10, 25, 50]}
                    />
                  </>
                ) : (
            <Box sx={{ textAlign: 'center', py: 8 }}>
                    <BookOnline sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" color="text.secondary" gutterBottom>
                      No Bookings Found
              </Typography>
              <Typography variant="body1" color="text.secondary">
                      {quickDateFilter !== 'all' || bookingFilter !== 'all' || paymentStatusFilter !== 'all'
                        ? 'No bookings match your current filters'
                        : 'No bookings have been made yet'}
              </Typography>
                  </Box>
                )}
              </Paper>
            </Box>
          )}

          {currentView === 'analytics' && (
            <Box>
                            {/* Analytics Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold" sx={{ color: '#038da9' }}>
                  Booking Analytics
              </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <FormControl sx={{ minWidth: 200 }}>
                    <InputLabel>Time Period</InputLabel>
                    <Select
                      value={analyticsFilter}
                      label="Time Period"
                      onChange={(e) => setAnalyticsFilter(e.target.value)}
                    >
                      <MenuItem value="all">All Time</MenuItem>
                      <MenuItem value="today">Today</MenuItem>
                      <MenuItem value="thisWeek">This Week</MenuItem>
                      <MenuItem value="thisMonth">This Month</MenuItem>
                      <MenuItem value="thisYear">This Year</MenuItem>
                      <MenuItem value="custom">Custom Range</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              {/* Custom Date Range Picker */}
              {analyticsFilter === 'custom' && (
                <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DateRange />
                    Custom Date Range
              </Typography>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <DatePicker
                          label="Start Date"
                          value={customDateRange.start}
                          onChange={(newValue) => setCustomDateRange(prev => ({ ...prev, start: newValue }))}
                          renderInput={(params) => <TextField {...params} fullWidth />}
                          maxDate={customDateRange.end || new Date()}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <DatePicker
                          label="End Date"
                          value={customDateRange.end}
                          onChange={(newValue) => setCustomDateRange(prev => ({ ...prev, end: newValue }))}
                          renderInput={(params) => <TextField {...params} fullWidth />}
                          minDate={customDateRange.start}
                          maxDate={new Date()}
                        />
                      </Grid>
                    </Grid>
                  </LocalizationProvider>
                </Paper>
              )}



              {bookingsLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress size={60} />
                  <Typography sx={{ ml: 2 }}>Loading bookings data...</Typography>
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {/* Summary Cards */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                      <CardContent sx={{ color: 'white', textAlign: 'center' }}>
                        <BookOnline sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4" fontWeight="bold">
                          {analyticsData.totalBookings}
                        </Typography>
                        <Typography variant="body2">Total Bookings</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                      <CardContent sx={{ color: 'white', textAlign: 'center' }}>
                        <TrendingUp sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4" fontWeight="bold">
                          ₹{analyticsData.totalRevenue}
                        </Typography>
                        <Typography variant="body2">Total Revenue</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                      <CardContent sx={{ color: 'white', textAlign: 'center' }}>
                        <Person sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4" fontWeight="bold">
                          {analyticsData.uniqueChildren}
                        </Typography>
                        <Typography variant="body2">Unique Children</Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                      <CardContent sx={{ color: 'white', textAlign: 'center' }}>
                        <AccessTime sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h4" fontWeight="bold">
                          {analyticsData.averageHours}h
                        </Typography>
                        <Typography variant="body2">Avg. Hours/Booking</Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                                    {/* Status Distribution */}
                  <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 3, p: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PieChart />
                        Booking Status Distribution
                      </Typography>
                      <Box sx={{ p: 2 }}>
                        {Object.entries(analyticsData.statusDistribution).length > 0 ? (
                          Object.entries(analyticsData.statusDistribution).map(([status, count]) => (
                            <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  label={status}
                                  size="small"
                                  color={
                                    status === 'confirmed' ? 'success' :
                                    status === 'pending' ? 'warning' :
                                    status === 'completed' ? 'success' :
                                    status === 'cancelled' ? 'default' : 'default'
                                  }
                                />
                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                  {status}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="h6" fontWeight="bold">
                                  {count}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  ({Math.round((count / analyticsData.totalBookings) * 100)}%)
                                </Typography>
                              </Box>
                            </Box>
                          ))
                        ) : (
                          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No booking data available
                          </Typography>
                        )}
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 3, p: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Payment />
                        Payment Status Distribution
                      </Typography>
                      <Box sx={{ p: 2 }}>
                        {Object.entries(analyticsData.paymentDistribution).length > 0 ? (
                          Object.entries(analyticsData.paymentDistribution).map(([paymentStatus, count]) => (
                            <Box key={paymentStatus} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  label={paymentStatus}
                                  size="small"
                                  color={
                                    paymentStatus === 'paid' ? 'success' :
                                    paymentStatus === 'pending' ? 'warning' : 'error'
                                  }
                                  icon={
                                    paymentStatus === 'paid' ? <CheckCircle /> :
                                    paymentStatus === 'pending' ? <Pending /> : <Payment />
                                  }
                                />
                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                  {paymentStatus}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="h6" fontWeight="bold">
                                  {count}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  ({Math.round((count / analyticsData.totalBookings) * 100)}%)
                                </Typography>
                              </Box>
                            </Box>
                          ))
                        ) : (
                          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No payment data available
                          </Typography>
                        )}
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={12}>
                    <Card sx={{ borderRadius: 3, p: 3 }}>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrendingUp />
                        Revenue by Date
                      </Typography>
                      <Box sx={{ p: 2 }}>
                        {analyticsData.revenueByDate.length > 0 ? (
                          <Grid container spacing={2}>
                            {analyticsData.revenueByDate
                              .sort((a, b) => new Date(a.date) - new Date(b.date))
                              .map(({ date, amount }) => (
                                <Grid item xs={12} sm={6} md={4} key={date}>
                                  <Paper sx={{ p: 2, borderRadius: 2, backgroundColor: '#f8f9fa' }}>
                                    <Typography variant="subtitle2" fontWeight="600" color="primary">
                                      {new Date(date).toLocaleDateString('en-US', { 
                                        weekday: 'short', 
                                        month: 'short', 
                                        day: 'numeric' 
                                      })}
                                    </Typography>
                                    <Typography variant="h6" fontWeight="bold" color="success.main">
                                      ₹{amount}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {analyticsData.bookingsByDate.find(b => b.date === date)?.count || 0} booking(s)
                                    </Typography>
                                  </Paper>
                                </Grid>
                              ))}
                          </Grid>
                        ) : (
                          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No revenue data available for the selected period
                          </Typography>
                        )}
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              )}
            </Box>
          )}
        </Container>
      </Box>

      {/* Add Activity Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Activity</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Activity Name"
            fullWidth
            value={newActivity}
            onChange={(e) => setNewActivity(e.target.value)}
            placeholder="e.g., Arts & Crafts, Story Time, Outdoor Play..."
          />
        </DialogContent>
        <DialogActions>
                     <Button onClick={() => setOpenDialog(false)} sx={{ color: '#038da9' }}>Cancel</Button>
           <Button 
             onClick={handleAddActivity} 
             variant="contained" 
             disabled={!newActivity.trim()}
             sx={{ 
               backgroundColor: '#038da9',
               '&:hover': { backgroundColor: '#027a8f' }
             }}
           >
             Add Activity
           </Button>
        </DialogActions>
      </Dialog>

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

export default SchoolDashboard;
