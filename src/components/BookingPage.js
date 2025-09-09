import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Divider,
  Chip,
  AppBar,
  Toolbar,
  useTheme,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useAuth } from '../context/AuthContext';
import { daycareAPI, bookingAPI } from '../utils/api';
import {
  ArrowBack,
  CalendarToday,
  Child,
  Schedule,
  CheckCircle,
  School,
  Logout,
} from '@mui/icons-material';

const BookingPage = () => {
  const { daycareId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { logout } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [daycare, setDaycare] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    childName: '',
    childAge: '',
    bookingDate: null,
    timeSlot: '',
    startTime: '',
    endTime: '',
    hours: 1,
    specialNeeds: '',
    totalCharge: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fetch daycare data
  useEffect(() => {
    const fetchDaycare = async () => {
      try {
        setLoading(true);
        const data = await daycareAPI.getById(daycareId);
        setDaycare(data);
      } catch (error) {
        console.error('Error fetching daycare:', error);
        // Handle error - could redirect to home or show error message
      } finally {
        setLoading(false);
      }
    };

    if (daycareId) {
      fetchDaycare();
    }
  }, [daycareId]);

  const getAvailableTimeSlots = () => {
    if (!daycare || !bookingData.bookingDate) return [];
    
    const selectedDate = new Date(bookingData.bookingDate);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    
    if (daycare.operations && daycare.operations.length > 0) {
      const dayOperation = daycare.operations.find(op => op.day.toLowerCase() === dayName);
      if (dayOperation && dayOperation.status) {
        // Generate hourly slots based on operation hours
        const slots = [];
        const startHour = parseInt(dayOperation.start.split(':')[0]);
        const endHour = parseInt(dayOperation.end.split(':')[0]);
        
        for (let hour = startHour; hour < endHour; hour++) {
          const startTime = `${hour.toString().padStart(2, '0')}:00`;
          const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
          slots.push({
            label: `${startTime} - ${endTime}`,
            startTime,
            endTime,
            hours: 1
          });
        }
        
        // Add half-day and full-day options
        if (endHour - startHour >= 4) {
          const midHour = Math.floor((startHour + endHour) / 2);
          slots.push({
            label: `Half Day (${startHour.toString().padStart(2, '0')}:00 - ${midHour.toString().padStart(2, '0')}:00)`,
            startTime: `${startHour.toString().padStart(2, '0')}:00`,
            endTime: `${midHour.toString().padStart(2, '0')}:00`,
            hours: midHour - startHour
          });
        }
        
        if (endHour - startHour >= 6) {
          slots.push({
            label: `Full Day (${dayOperation.start} - ${dayOperation.end})`,
            startTime: dayOperation.start.split(':')[0] + ':00',
            endTime: dayOperation.end.split(':')[0] + ':00',
            hours: endHour - startHour
          });
        }
        
        return slots;
      }
    }
    
    return [];
  };

  const steps = ['Child Information', 'Select Date', 'Choose Time Slot', 'Confirmation'];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleInputChange = (field, value) => {
    setBookingData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Calculate total charge when hours or time slot changes
      if (field === 'hours' || field === 'timeSlot') {
        const hours = field === 'hours' ? value : updated.hours;
        updated.totalCharge = hours * (daycare?.hourly_rate || 0);
      }
      
      return updated;
    });
  };

  const handleTimeSlotSelect = (slot) => {
    setBookingData(prev => ({
      ...prev,
      timeSlot: slot.label,
      startTime: slot.startTime,
      endTime: slot.endTime,
      hours: slot.hours,
      totalCharge: slot.hours * (daycare?.hourly_rate || 0)
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const bookingPayload = {
        school_id: daycareId,
        booking_date: bookingData.bookingDate.toISOString().split('T')[0],
        start_time: bookingData.startTime,
        end_time: bookingData.endTime,
        hours: bookingData.hours,
        child_name: bookingData.childName,
        child_age: bookingData.childAge,
        special_needs: bookingData.specialNeeds,
        total_charge: bookingData.totalCharge,
        payment_status: 'pending'
      };
      
      await bookingAPI.create(bookingPayload);
      setSuccess(true);
      setActiveStep(3);
    } catch (error) {
      console.error('Booking error:', error);
      // Handle error - show snackbar or alert
    } finally {
      setSubmitting(false);
    }
  };

  const isStepValid = (step) => {
    switch (step) {
      case 0:
        return bookingData.childName && bookingData.childAge;
      case 1:
        return bookingData.bookingDate;
      case 2:
        return bookingData.timeSlot && bookingData.startTime && bookingData.endTime;
      default:
        return true;
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Child's Name"
                value={bookingData.childName}
                onChange={(e) => handleInputChange('childName', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Child's Age"
                value={bookingData.childAge}
                onChange={(e) => handleInputChange('childAge', e.target.value)}
                placeholder="e.g., 3 years"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Special Needs or Requirements"
                value={bookingData.specialNeeds}
                onChange={(e) => handleInputChange('specialNeeds', e.target.value)}
                multiline
                rows={3}
                placeholder="Any special dietary requirements, allergies, or other needs..."
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <DatePicker
                  label="Booking Date"
                  value={bookingData.bookingDate}
                  onChange={(newValue) => handleInputChange('bookingDate', newValue)}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                  minDate={new Date()}
                  maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} // 30 days from now
                />
              </Grid>
              {bookingData.bookingDate && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Selected date: {bookingData.bookingDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </LocalizationProvider>
        );

      case 2:
        const availableSlots = getAvailableTimeSlots();
        return (
          <Box>
            {availableSlots.length > 0 ? (
              <Grid container spacing={2}>
                {availableSlots.map((slot, index) => (
                  <Grid item xs={12} sm={6} key={index}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        border: bookingData.timeSlot === slot.label ? 2 : 1,
                        borderColor: bookingData.timeSlot === slot.label ? 'primary.main' : 'divider',
                        '&:hover': {
                          borderColor: 'primary.main',
                        },
                      }}
                      onClick={() => handleTimeSlotSelect(slot)}
                    >
                      <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, md: 2 } }}>
                        <Schedule sx={{ fontSize: { xs: 24, md: 32 }, color: 'primary.main', mb: 1 }} />
                        <Typography variant="h6" fontWeight="600" sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                          {slot.label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', md: '0.875rem' }, mb: 1 }}>
                          {slot.hours} hour{slot.hours !== 1 ? 's' : ''}
                        </Typography>
                        <Chip 
                          label={`₹${slot.hours * (daycare?.hourly_rate || 0)}`} 
                          color="secondary" 
                          size="small"
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No slots available
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {bookingData.bookingDate ? 
                    `The daycare is closed on ${bookingData.bookingDate.toLocaleDateString('en-US', { weekday: 'long' })}` :
                    'Please select a date first'
                  }
                </Typography>
              </Box>
            )}
          </Box>
        );

      case 3:
        return (
          <Box sx={{ textAlign: 'center' }}>
            {success ? (
              <>
                <CheckCircle sx={{ fontSize: { xs: 48, md: 64 }, color: 'success.main', mb: 2 }} />
                <Typography variant="h5" gutterBottom fontWeight="600">
                  Booking Confirmed!
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Your booking has been successfully created. You will receive a confirmation email shortly.
                </Typography>
                
                {/* Booking Summary */}
                <Card sx={{ maxWidth: 400, mx: 'auto', mb: 3, textAlign: 'left' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Booking Summary</Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Child:</strong> {bookingData.childName} ({bookingData.childAge})
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Date:</strong> {bookingData.bookingDate?.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Time:</strong> {bookingData.timeSlot}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Duration:</strong> {bookingData.hours} hour{bookingData.hours !== 1 ? 's' : ''}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Total Charge:</strong> ₹{bookingData.totalCharge}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Payment Status:</strong> <Chip label="Pending" color="warning" size="small" />
                    </Typography>
                  </CardContent>
                </Card>
                
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/parent-dashboard')}
                  sx={{ borderRadius: 2, px: 4 }}
                >
                  Back to Dashboard
                </Button>
              </>
            ) : (
              <>
                <CircularProgress sx={{ mb: 2 }} />
                <Typography>Processing your booking...</Typography>
              </>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ backgroundColor: '#FAF3E0', minHeight: '100vh' }}>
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
              Book a Slot
            </Typography>
          </Box>
          
          <Button
            variant="outlined"
            startIcon={<Logout />}
            onClick={() => {
              logout();
              navigate('/');
            }}
            sx={{ borderRadius: 2 }}
            size={isMobile ? 'small' : 'medium'}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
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
              <p style={{ color: '#666', margin: 0 }}>Loading daycare information...</p>
            </div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </Box>
        ) : daycare ? (
          <>
            {/* Daycare Info */}
            <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, mb: 4, borderRadius: 3 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={3}>
                  <Box
                    sx={{
                      height: { xs: 100, md: 120 },
                      backgroundImage: `url(${daycare.display_image || daycare.logo_image || 'https://via.placeholder.com/400x200?text=Daycare'})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      borderRadius: 2,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={9}>
                  <Typography variant="h5" fontWeight="600" gutterBottom sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
                    {daycare.name}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    {daycare.address}
                  </Typography>
                  <Chip label={`$${daycare.hourly_rate}/hour`} color="primary" />
                </Grid>
              </Grid>
            </Paper>

        {/* Stepper */}
        <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, mb: 4, borderRadius: 3 }}>
          <Stepper 
            activeStep={activeStep} 
            sx={{ mb: 4 }}
            orientation={isMobile ? 'vertical' : 'horizontal'}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Divider sx={{ mb: 3 }} />

          {/* Step Content */}
          <Box sx={{ minHeight: { xs: 200, md: 300 } }}>
            {renderStepContent(activeStep)}
          </Box>

          {/* Navigation Buttons */}
          {activeStep < 3 && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              mt: 4,
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: 0 }
            }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                sx={{ borderRadius: 2 }}
              >
                Back
              </Button>
              
              <Box>
                {activeStep === steps.length - 2 ? (
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!isStepValid(activeStep) || submitting}
                    sx={{ borderRadius: 2, px: 4 }}
                  >
                    {submitting ? 'Processing...' : 'Confirm Booking'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={!isStepValid(activeStep)}
                    sx={{ borderRadius: 2, px: 4 }}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Paper>
        </>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Daycare not found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                The daycare you're looking for doesn't exist or has been removed.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/')}
                sx={{ borderRadius: 2 }}
              >
                Back to Home
              </Button>
            </div>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default BookingPage;
